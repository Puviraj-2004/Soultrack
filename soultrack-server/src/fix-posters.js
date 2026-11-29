import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { loadConfig } from './config.js'
import { createPool } from './db.js'
import { createMediaTools } from './media.js'
import { createPgRepository } from './repository.js'
import { createStorage } from './storage.js'

const confirm = process.argv.includes('--confirm')
const config = loadConfig()
if (!config.databaseUrl) {
  console.error('DATABASE_URL is not configured in .env.')
  process.exit(1)
}

const pool = createPool(config.databaseUrl)
const repo = createPgRepository(pool)
const storage = createStorage(config)
const media = createMediaTools(config)

async function downloadBestYoutubeThumb(youtubeId, tmpDir) {
  const candidates = [
    { url: `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`, label: 'YouTube HD (maxres)' },
    { url: `https://i.ytimg.com/vi/${youtubeId}/sddefault.jpg`, label: 'YouTube SD (640x480)' },
    { url: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`, label: 'YouTube HQ (480x360)' },
  ]
  for (const candidate of candidates) {
    const cover = await media.downloadImageFile(candidate.url, tmpDir).catch(() => null)
    if (cover) {
      return { cover, label: candidate.label, url: candidate.url }
    }
  }
  return null
}

try {
  const allSongs = await repo.listAllSongs()
  const targets = allSongs.filter(s => s.status === 'READY' && s.source_type === 'youtube' && s.youtube_id)

  console.log(`Switching posters to YouTube Thumbnail for ${targets.length} READY YouTube song(s)...\n`)

  let updatedCount = 0
  let skipped = 0

  for (const song of targets) {
    if (!confirm) {
      updatedCount += 1
      console.log(`PREVIEW: "${song.title}" -> https://i.ytimg.com/vi/${song.youtube_id}/hqdefault.jpg`)
      continue
    }

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'soultrack-poster-'))
    try {
      const result = await downloadBestYoutubeThumb(song.youtube_id, tmpDir)
      if (!result) {
        skipped += 1
        console.log(`SKIP:    "${song.title}" — YouTube thumbnail unavailable`)
        continue
      }
      const key = `covers/${song.id}.${result.cover.ext}`
      const uploadedUrl = await storage.putFile({
        key,
        filePath: result.cover.filePath,
        contentType: result.cover.contentType,
      })
      await repo.updateSong(song.id, {
        thumbnail_url: uploadedUrl,
        thumbnail_key: key,
      })
      updatedCount += 1
      console.log(`UPDATED: "${song.title}" -> ${result.label}`)
    } catch (err) {
      skipped += 1
      console.log(`SKIP:    "${song.title}" — ${err?.message || 'network error'}`)
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    }
  }

  console.log('')
  if (confirm) {
    console.log(`Done! Updated ${updatedCount} poster(s) to YouTube thumbnails (${skipped} skipped).`)
  } else {
    console.log(`Dry run complete: ${updatedCount} song(s) ready to switch to YouTube thumbnails.`)
    console.log('To apply these poster updates safely, run: npm run fix-posters -- --confirm')
  }
} finally {
  await pool.end()
}
