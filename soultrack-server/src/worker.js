import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { cleanYoutubeDisplayTitle, enrichSongWithMetadata, eraTagFromYear, normalizeTagsInput } from './metadata.js'
import { canonicalYoutubeUrl } from './youtube.js'

export function createIngestionWorker({
  repo,
  storage,
  media,
  concurrency = Number(process.env.WORKER_CONCURRENCY) || 3,
  minDurationSeconds = 0,
}) {
  const queue = []
  let activeCount = 0

  async function processJob({ songId, youtubeId, playlistId, overrides = null }) {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'soultrack-ingest-'))
    try {
      const url = canonicalYoutubeUrl(youtubeId)
      const info = await media.fetchYoutubeInfo(url)

      if (minDurationSeconds > 0 && info.durationSeconds > 0 && info.durationSeconds < minDurationSeconds) {
        throw new Error(`Track too short (${info.durationSeconds}s). Skipped short/ringtone.`)
      }

      const overrideTitle = String(overrides?.title || '').trim().slice(0, 200)
      const overrideArtist = String(overrides?.artist || '').trim().slice(0, 200)
      const overrideGenre = String(overrides?.genre || '').trim().slice(0, 80)
      const overrideMood = String(overrides?.mood || '').trim().slice(0, 80)
      const overrideLanguage = String(overrides?.language || '').trim().slice(0, 60)
      const overrideAlbum = String(overrides?.album || '').trim().slice(0, 140)
      const overrideTags = Array.isArray(overrides?.tags) ? normalizeTagsInput(overrides.tags) : []

      const meta = await enrichSongWithMetadata({
        title: overrideTitle || info.title,
        artist: overrideArtist || info.artist,
        album: overrideAlbum || info.album || '',
        genre: overrideGenre || info.genre || '',
        mood: overrideMood,
        language: overrideLanguage,
        description: info.description || '',
        releaseYear: info.releaseYear || '',
        rawTags: overrideTags,
        lookupItunes: media.lookupItunesMetadata?.bind(media),
        extractWithAi: media.extractAiMetadata?.bind(media),
      })

      const finalTitle = overrideTitle || meta.title || cleanYoutubeDisplayTitle(info.title) || info.title
      const finalArtist = overrideArtist || meta.artist || info.artist
      const finalAlbum = overrideAlbum || meta.album || ''
      const finalLanguage = overrideLanguage || meta.language || ''
      // Avoid fake Melody/Romantic defaults when AI is disabled & no manual Genre/Mood was provided
      const finalGenre = overrideGenre || (meta.aiUsed ? meta.genre : '')
      const finalMood = overrideMood || (meta.aiUsed ? meta.mood : '')
      const era = meta.era || eraTagFromYear(info.releaseYear)
      const finalTags = overrideTags.length
        ? overrideTags
        : normalizeTagsInput([finalLanguage, finalAlbum, era, finalGenre, finalMood])

      if (typeof repo.findSongByTitle === 'function' && finalTitle) {
        const dup = await repo.findSongByTitle(finalTitle, songId)
        if (dup) {
          throw new Error(`Song with title "${dup.title}" already exists in catalog.`)
        }
      }

      await repo.updateSong(songId, {
        title: finalTitle,
        artist: finalArtist,
        genre: finalGenre,
        mood: finalMood,
        language: finalLanguage,
        album: finalAlbum,
        tags: finalTags,
        duration_seconds: info.durationSeconds,
      })

      const rawAudioPath = await media.downloadYoutubeAudio(url, tmpDir)
      const faststartPath = path.join(tmpDir, `${songId}.m4a`)
      await media.transcodeFaststartM4a(rawAudioPath, faststartPath)

      const probedDuration = await media.probeDurationSeconds(faststartPath)
      const durationSeconds = probedDuration || info.durationSeconds

      if (minDurationSeconds > 0 && durationSeconds > 0 && durationSeconds < minDurationSeconds) {
        throw new Error(`Audio too short (${durationSeconds}s). Skipped short/ringtone.`)
      }

      const audioKey = `songs/${songId}.m4a`

      const downloadCover = async () => {
        const verifiedItunes = typeof media.lookupVerifiedItunesArtwork === 'function'
          ? await media.lookupVerifiedItunesArtwork({
              title: finalTitle,
              artist: finalArtist,
              album: finalAlbum,
              language: finalLanguage,
              durationSeconds,
            }).catch(() => null)
          : null

        const candidates = [
          verifiedItunes ? { url: verifiedItunes.artworkUrl, isItunes: true } : null,
          info.thumbnailUrl ? { url: info.thumbnailUrl, isItunes: false } : null,
          { url: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`, isItunes: false },
          { url: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`, isItunes: false },
        ].filter(Boolean)

        const seen = new Set()
        for (const candidate of candidates) {
          if (seen.has(candidate.url)) continue
          seen.add(candidate.url)
          const cover = await media.downloadImageFile(candidate.url, tmpDir).catch(() => null)
          if (cover) return { cover, fallbackUrl: candidate.url, isItunes: candidate.isItunes }
        }
        return { cover: null, fallbackUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`, isItunes: false }
      }

      const [audioUrl, coverResult] = await Promise.all([
        storage.putFile({
          key: audioKey,
          filePath: faststartPath,
          contentType: 'audio/mp4',
        }),
        downloadCover(),
      ])

      let thumbnailUrl = coverResult.fallbackUrl
      let thumbnailKey = null
      if (coverResult.cover) {
        const suffix = coverResult.isItunes ? '-itunes' : ''
        thumbnailKey = `covers/${songId}${suffix}.${coverResult.cover.ext}`
        thumbnailUrl = await storage.putFile({
          key: thumbnailKey,
          filePath: coverResult.cover.filePath,
          contentType: coverResult.cover.contentType,
        })
      }

      await repo.updateSong(songId, {
        title: finalTitle,
        artist: finalArtist,
        duration_seconds: durationSeconds,
        genre: finalGenre,
        mood: finalMood,
        language: finalLanguage,
        album: finalAlbum,
        tags: finalTags,
        audio_url: audioUrl,
        audio_key: audioKey,
        thumbnail_url: thumbnailUrl,
        thumbnail_key: thumbnailKey,
        status: 'READY',
        error_message: null,
      })

      if (playlistId) {
        await repo.addSongToPlaylist(playlistId, songId)
      }
    } catch (err) {
      console.error(`Ingestion failed for song ${songId}:`, err)
      await repo.updateSong(songId, {
        status: 'FAILED',
        error_message: (err?.message || 'Ingestion failed').slice(0, 500),
      }).catch(console.error)
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    }
  }

  function pump() {
    while (activeCount < concurrency && queue.length > 0) {
      const job = queue.shift()
      activeCount += 1
      processJob(job).finally(() => {
        activeCount -= 1
        pump()
      })
    }
  }

  return {
    enqueue(job) {
      queue.push(job)
      pump()
    },
    stats() {
      return { active: activeCount, queued: queue.length }
    },
  }
}