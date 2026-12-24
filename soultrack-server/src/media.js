import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { promisify } from 'node:util'
import { lookupVerifiedItunesArtwork } from './itunes-artwork.js'

const execFileAsync = promisify(execFile)

function cleanExecError(err, fallback) {
  const detail = (err?.stderr || err?.message || '').toString().trim()
  if (!detail) return fallback
  const lines = detail
    .split(/\r?\n|\r/)
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('size=') && !l.startsWith('frame=') && !l.startsWith('[download]'))
  const lastLine = (lines[lines.length - 1] || '').slice(0, 260)
  if (/Failed to extract any player response|Sign in to confirm/i.test(lastLine)) {
    return `${lastLine} (Tip: YouTube may be blocking this server IP — check Render logs or configure YTDLP_COOKIES_B64 / YTDLP_PROXY, or use Upload Audio.)`
  }
  return lastLine || fallback
}

export function normalizeCookiesText(rawText) {
  return String(rawText || '')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .trim()
}

function toCanonicalPlaylistUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim()
  if (/music\.youtube\.com\/browse\//i.test(trimmed)) return trimmed
  try {
    const parsed = new URL(trimmed)
    const listId = parsed.searchParams.get('list')
    if (listId && /^[a-zA-Z0-9_-]+$/.test(listId)) {
      return `https://www.youtube.com/playlist?list=${listId}`
    }
  } catch {
    // keep trimmed
  }
  return trimmed
}

export function createMediaTools(config) {
  let cachedCookiesPath = null

  async function resolveCookiesPath() {
    if (config.ytDlpCookiesFile) return config.ytDlpCookiesFile
    if (!config.ytDlpCookiesB64) return null
    if (cachedCookiesPath) return cachedCookiesPath

    const input = config.ytDlpCookiesB64.trim()
    const decoded = /^#\s*(Netscape|HTTP) Cookie File/i.test(input)
      ? input
      : Buffer.from(input, 'base64').toString('utf8')
    const normalized = normalizeCookiesText(decoded)
    if (!normalized) return null
    const target = path.join(os.tmpdir(), 'soultrack-yt-cookies.txt')
    await fs.writeFile(target, `${normalized}\n`, { encoding: 'utf8', mode: 0o600 })
    const lineCount = normalized.split('\n').filter(l => l && !l.startsWith('#')).length
    console.log(`[yt-dlp] Loaded cookies file (${lineCount} cookie entries)`)
    cachedCookiesPath = target
    return target
  }

  async function runBin(bin, args, timeoutMs = 120_000) {
    return execFileAsync(bin, args, { timeout: timeoutMs, maxBuffer: 10 * 1024 * 1024 })
  }

  async function runYtDlp(args, timeoutMs, { allowPlaylist = false } = {}) {
    const baseArgs = [
      ...(allowPlaylist ? [] : ['--no-playlist']),
      '--force-ipv4',
      '--retries', '5',
      '--fragment-retries', '5',
    ]
    if (config.ytDlpJsRuntime) {
      baseArgs.push('--js-runtimes', config.ytDlpJsRuntime, '--remote-components', 'ejs:github')
    }
    const cookiesPath = await resolveCookiesPath()
    if (cookiesPath) baseArgs.push('--cookies', cookiesPath)
    if (config.ytDlpProxy) baseArgs.push('--proxy', config.ytDlpProxy)
    try {
      return await runBin(config.ytDlpBin, [...baseArgs, ...args], timeoutMs)
    } catch (err) {
      const stderrText = (err?.stderr || '').toString().trim()
      if (stderrText) console.error(`[yt-dlp stderr]\n${stderrText}`)
      throw err
    }
  }

  async function queryItunesStore(cleanQuery, country) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(cleanQuery)}&country=${country}&entity=song&limit=8`
    const res = await fetch(url, { signal: AbortSignal.timeout(6_000) })
    if (!res.ok) return null
    const json = await res.json()
    const results = Array.isArray(json?.results) ? json.results : []
    if (!results.length) return null

    const stopWords = new Set(['song', 'songs', 'official', 'audio', 'video', 'tamil', 'hindi', 'telugu', 'malayalam', 'from', 'the', 'and', 'with'])
    const queryTokens = cleanQuery
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 3 && !stopWords.has(w))

    let bestMatch = null
    let bestScore = 0

    for (const item of results) {
      const track = String(item?.trackName || '').toLowerCase()
      const artist = String(item?.artistName || '').toLowerCase()
      const album = String(item?.collectionName || '').toLowerCase()
      const combined = `${track} ${artist} ${album}`

      let trackMatches = 0
      let totalMatches = 0
      for (const token of queryTokens) {
        if (track.includes(token)) trackMatches += 1
        if (combined.includes(token)) totalMatches += 1
      }

      if (queryTokens.length > 0 && trackMatches === 0) continue

      const score = trackMatches * 3 + totalMatches
      if (score > bestScore) {
        bestScore = score
        bestMatch = item
      }
    }

    if (!bestMatch) return null
    const rawArtwork = bestMatch.artworkUrl100 || bestMatch.artworkUrl60 || null
    const highResArtwork = rawArtwork
      ? rawArtwork.replace(/100x100[a-z0-9_-]*\./i, '1000x1000bb.')
      : null
    return {
      title: bestMatch.trackName || null,
      artist: bestMatch.artistName || null,
      album: bestMatch.collectionName || null,
      genre: bestMatch.primaryGenreName || null,
      releaseDate: bestMatch.releaseDate || null,
      artworkUrl: highResArtwork || (rawArtwork ? rawArtwork.replace('100x100', '600x600') : null),
      lookupVerifiedItunesArtwork,
    }
  }

  return {
    async fetchYoutubeInfo(canonicalUrl) {
      try {
        const { stdout } = await runYtDlp([
          '-f', 'bestaudio/best',
          '--dump-single-json',
          canonicalUrl,
        ], 60_000)
        const info = JSON.parse(stdout)
        const ytmArtists = Array.isArray(info.artists) && info.artists.length
          ? info.artists.filter(Boolean).join(', ')
          : ''
        return {
          title: (info.track || info.title || 'Untitled Track').trim().slice(0, 200),
          artist: (ytmArtists || info.artist || info.creator || info.uploader || info.channel || 'Unknown Artist').trim().slice(0, 200),
          durationSeconds: Math.max(0, Math.round(Number(info.duration) || 0)),
          thumbnailUrl: info.thumbnail || null,
          album: (info.album || '').trim().slice(0, 140),
          genre: (Array.isArray(info.categories) ? info.categories[0] : info.genre || '').trim().slice(0, 80),
          releaseYear: String(info.release_year || '').trim().slice(0, 10),
          description: (info.description || '').trim().slice(0, 2500),
          rawTags: [
            ...(Array.isArray(info.tags) ? info.tags : []),
            ...(Array.isArray(info.categories) ? info.categories : []),
          ],
        }
      } catch (err) {
        throw new Error(`yt-dlp metadata failed: ${cleanExecError(err, 'Could not fetch video info')}`)
      }
    },

    async downloadYoutubeAudio(canonicalUrl, outDir) {
      const template = path.join(outDir, 'source.%(ext)s')
      try {
        // Prefer native m4a (AAC) so ffmpeg can fast-remux without slow re-encoding
        await runYtDlp([
          '-f', 'bestaudio[ext=m4a]/bestaudio/best',
          '-o', template,
          canonicalUrl,
        ], 180_000)
      } catch (err) {
        throw new Error(`yt-dlp download failed: ${cleanExecError(err, 'Could not download audio stream')}`)
      }

      const entries = await fs.readdir(outDir)
      const audioName = entries.find(name => name.startsWith('source.') && !name.endsWith('.part'))
      if (!audioName) throw new Error('yt-dlp finished but produced no audio file.')
      return path.join(outDir, audioName)
    },

    async transcodeFaststartM4a(inputPath, outputPath) {
      const ext = path.extname(inputPath).toLowerCase()
      // Fast stream-copy remux (~0.2s, zero quality loss) when input is already m4a/mp4
      if (ext === '.m4a' || ext === '.mp4') {
        try {
          await runBin(config.ffmpegBin, [
            '-y',
            '-i', inputPath,
            '-vn',
            '-c:a', 'copy',
            '-movflags', '+faststart',
            outputPath,
          ], 60_000)
          return
        } catch {
          // Fall through to full AAC transcode if stream copy fails
        }
      }

      try {
        await runBin(config.ffmpegBin, [
          '-y',
          '-i', inputPath,
          '-vn',
          '-c:a', 'aac',
          '-b:a', '128k',
          '-movflags', '+faststart',
          outputPath,
        ], 180_000)
      } catch (err) {
        throw new Error(`ffmpeg transcode failed: ${cleanExecError(err, 'Audio conversion failed')}`)
      }
    },

    async probeDurationSeconds(filePath) {
      const meta = await this.probeAudioMetadata(filePath)
      return meta.durationSeconds
    },

    async probeAudioMetadata(filePath) {
      try {
        const { stdout } = await runBin(config.ffprobeBin, [
          '-v', 'quiet',
          '-print_format', 'json',
          '-show_format',
          filePath,
        ], 15_000)
        const parsed = JSON.parse(stdout || '{}')
        const fmt = parsed.format || {}
        const tags = fmt.tags || {}
        const pickTag = (...keys) => {
          for (const k of keys) {
            const match = tags[k] ?? tags[k.toUpperCase()] ?? tags[k.toLowerCase()]
            if (match && String(match).trim()) return String(match).trim()
          }
          return ''
        }
        return {
          durationSeconds: Math.max(0, Math.round(Number.parseFloat(fmt.duration) || 0)),
          title: pickTag('title', 'TITLE'),
          artist: pickTag('artist', 'album_artist', 'ARTIST', 'composer'),
          album: pickTag('album', 'ALBUM'),
          genre: pickTag('genre', 'GENRE'),
          language: pickTag('language', 'LANGUAGE'),
        }
      } catch {
        return { durationSeconds: 0, title: '', artist: '', album: '', genre: '', language: '' }
      }
    },

    async downloadImageFile(imageUrl, outDir) {
      if (!imageUrl) return null
      try {
        const res = await fetch(imageUrl, { signal: AbortSignal.timeout(15_000) })
        if (!res.ok) return null
        const contentType = res.headers.get('content-type') || 'image/jpeg'
        if (!contentType.startsWith('image/')) return null
        const ext = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg'
        const filePath = path.join(outDir, `cover.${ext}`)
        const buf = Buffer.from(await res.arrayBuffer())
        if (!buf.length) return null
        await fs.writeFile(filePath, buf)
        return { filePath, contentType, ext }
      } catch {
        return null
      }
    },

    async lookupItunesMetadata(query) {
      if (!query?.trim()) return null
      const cleanQuery = query.trim()
      try {
        // Search India store first for accurate Tamil/Indian catalog, fallback to US for global tracks
        const inMatch = await queryItunesStore(cleanQuery, 'IN')
        if (inMatch) return inMatch
        return await queryItunesStore(cleanQuery, 'US')
      } catch {
        return null
      }
    },

    async fetchYoutubePlaylistEntries(playlistUrl, maxEntries = 100) {
      const targetUrl = toCanonicalPlaylistUrl(playlistUrl)
      try {
        const { stdout } = await runYtDlp([
          '--flat-playlist',
          '--dump-single-json',
          '--playlist-end', String(maxEntries),
          targetUrl,
        ], 60_000, { allowPlaylist: true })
        const info = JSON.parse(stdout)
        const entries = Array.isArray(info?.entries) ? info.entries : []
        return entries
          .map(entry => {
            const id = entry?.id || entry?.url
            if (!id || typeof id !== 'string') return null
            const cleanId = id.replace(/^https?:\/\/.*v=/i, '').slice(0, 32)
            if (!/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) return null
            const thumb = Array.isArray(entry?.thumbnails) && entry.thumbnails.length
              ? entry.thumbnails[entry.thumbnails.length - 1]?.url
              : null
            return {
              id: cleanId,
              title: (entry.title || 'Untitled Track').trim().slice(0, 200),
              channel: (entry.channel || entry.uploader || '').trim().slice(0, 120),
              durationSeconds: Math.max(0, Math.round(Number(entry.duration) || 0)),
              thumbnailUrl: thumb || `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg`,
              url: `https://www.youtube.com/watch?v=${cleanId}`,
            }
          })
          .filter(Boolean)
          .filter(item =>
            Boolean(item) &&
            item.title !== '[Private video]' &&
            item.title !== '[Deleted video]' &&
            !(item.durationSeconds > 0 && item.durationSeconds < 75)
          )
      } catch (err) {
        throw new Error(`yt-dlp playlist failed: ${cleanExecError(err, 'Could not inspect playlist')}`)
      }
    },

    async searchYoutubeSongs(query, maxResults = 50) {
      const cleanQuery = String(query || '').trim()
      if (!cleanQuery) {
        throw new Error('Search query is required.')
      }
      const safeLimit = Math.min(Math.max(Number(maxResults) || 50, 1), 100)
      const isPlaylistUrl = /[?&]list=([a-zA-Z0-9_-]+)/i.test(cleanQuery) && /youtu(\.be|be\.com)/i.test(cleanQuery)

      const mapEntries = entries => (Array.isArray(entries) ? entries : [])
        .map(entry => {
          if (entry?.ie_key === 'YoutubeTab' || String(entry?.url || '').includes('/browse/')) return null
          const id = entry?.id || entry?.url
          if (!id || typeof id !== 'string' || id.length > 32) return null
          const cleanId = id.replace(/^https?:\/\/.*v=/i, '').slice(0, 32)
          if (!/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) return null
          const thumb = Array.isArray(entry?.thumbnails) && entry.thumbnails.length
            ? entry.thumbnails[entry.thumbnails.length - 1]?.url
            : null
          return {
            id: cleanId,
            title: (entry.title || 'Untitled Track').trim().slice(0, 200),
            channel: (entry.channel || entry.uploader || '').trim().slice(0, 120),
            durationSeconds: Math.max(0, Math.round(Number(entry.duration) || 0)),
            thumbnailUrl: thumb || `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg`,
            url: `https://www.youtube.com/watch?v=${cleanId}`,
          }
        })
        .filter(Boolean)

      let rawEntries = []
      if (isPlaylistUrl) {
        rawEntries = await this.fetchYoutubePlaylistEntries(cleanQuery, safeLimit)
      } else {
        // 1. Primary: YouTube Music search (returns real official music tracks, avoids vlogs/news)
        try {
          const ytMusicUrl = `https://music.youtube.com/search?q=${encodeURIComponent(cleanQuery)}`
          const { stdout } = await runYtDlp([
            '--flat-playlist',
            '--dump-single-json',
            '--no-warnings',
            ytMusicUrl,
          ], 45_000, { allowPlaylist: true })
          const info = JSON.parse(stdout)
          rawEntries.push(...mapEntries(info?.entries))
        } catch {
          // Fall back to ytsearch below if YT Music search fails
        }

        // 2. Supplement with strict "official audio song" ytsearch if we need more items
        if (rawEntries.length < safeLimit) {
          try {
            const searchQuery = /\b(song|songs|audio|music|hits)\b/i.test(cleanQuery)
              ? cleanQuery
              : `${cleanQuery} official audio song`
            const { stdout } = await runYtDlp([
              '--flat-playlist',
              '--dump-single-json',
              '--no-warnings',
              `ytsearch${Math.min(safeLimit, 60)}:${searchQuery}`,
            ], 60_000, { allowPlaylist: true })
            const info = JSON.parse(stdout)
            rawEntries.push(...mapEntries(info?.entries))
          } catch (err) {
            if (!rawEntries.length) {
              throw new Error(`yt-dlp search failed: ${cleanExecError(err, 'Could not search YouTube')}`)
            }
          }
        }
      }

      const noiseRegex = /\b(reaction|review|whatsapp\s*status|status\s*video|making\s*video|interview|teaser|trailer|shorts?|full\s*movie|jukebox|1\s*hour|non[\s-]*stop|announcement|podcast|vlog|episode|biriyani|recipe|unboxing|prank|comedy|news|speech|mashup|medley|hits\s*vol|evergreen\s*songs|back\s*to\s*back|collection|8d\s*audio|instrumental|karaoke|cover|live\s+stage|live\s+performance|concert|ringtone|bgm|slowed|reverb|lofi)\b/i
      const seenIds = new Set()
      return rawEntries.filter(item => {
        if (!item?.id || !item?.title || seenIds.has(item.id)) return false
        seenIds.add(item.id)
        if (item.title === '[Private video]' || item.title === '[Deleted video]') return false
        if (item.durationSeconds > 0 && (item.durationSeconds < 90 || item.durationSeconds > 540)) return false
        if (noiseRegex.test(item.title) || noiseRegex.test(item.channel)) return false
        return true
      }).slice(0, safeLimit)
    },

    /** Resolves a plain song name (e.g. "Hey Minnale - Amaran") to its best YouTube Music track. */
    async resolveSongNameToYoutube(songName) {
      const cleaned = String(songName || '')
        .replace(/^\s*\d+[\.\)\-:]\s*/, '') // Strip leading numbering like "1. " or "51) "
        .replace(/[*_`]/g, '')
        .trim()
      if (cleaned.length < 2) return null
      try {
        const matches = await this.searchYoutubeSongs(cleaned, 5)
        return matches[0] || null
      } catch {
        return null
      }
    },

    async extractAiMetadata({ title = '', artist = '', album = '', cleanQuery = '', description = '', itunes = null } = {}) {
      if (!config.enableAi) return null
      const itunesHint = itunes
        ? `iTunes India match: title="${itunes.title || ''}", artist="${itunes.artist || ''}", album="${itunes.album || ''}", rawGenre="${itunes.genre || ''}"`
        : 'iTunes India match: none'

      const prompt = [
        'You are an expert Indian & global music metadata tagger. Return ONLY valid JSON with keys: title, artist, album, genre, mood, language, tags.',
        'Strict Rules:',
        '- title: clean song title ONLY (remove Official Video, Lyrical Video, 4K, movie name, actor names). Keep style tag like (Lofi) or (Remix) if it is a remix/lofi.',
        '- artist: comma-separated REAL Music Composer and Playback Singers (max 3 names, e.g., "G.V. Prakash Kumar, Haricharan, Shweta Mohan"). NEVER include record labels (Sony Music, Think Music, Sun TV, T-Series, Saregama), production houses, directors, or non-singing actors/actresses. Only include an actor (like Vijay or Dhanush) if they actually sang the song.',
        '- album: exact Movie or Album name only, or empty string if single.',
        '- genre: MUST be EXACTLY ONE from ["Melody", "Rock", "Mass", "Lofi", "Remix", "Instrumental", "Acoustic", "Hip-Hop", "Devotional", "Classical", "Pop"]. Use "Rock" for rock/electric-guitar/anthem/high-energy rock songs, "Mass" for kuthu/folk/party-mass dance tracks, "Melody" for soulful/romantic/soft film songs.',
        '- mood: MUST be EXACTLY ONE from ["Romantic", "Chill", "Emotional", "Energetic", "Party", "Focus", "Feel Good", "Devotional"].',
        '- language: MUST be EXACTLY ONE from ["Tamil", "Hindi", "Telugu", "Malayalam", "Kannada", "English", "Instrumental"]. Identify carefully from song title, movie name, composer, and singers (do NOT default Indian songs written in English script to English!).',
        '- tags: array of 3-6 short lowercase tags (era like 90s/2020s, vibe, instruments, style).',
        `Raw title: ${title}`,
        `Clean query: ${cleanQuery}`,
        `Known album hint: ${album}`,
        `Channel/uploader: ${artist}`,
        itunesHint,
        `Description excerpt: ${String(description || '').slice(0, 1400)}`,
      ].join('\n')

      // 1. Primary AI: Groq (Ultra-fast LPU inference)
      if (config.groqApiKey) {
        const groqCandidateModels = [
          config.groqModel,
          'llama-3.3-70b-versatile',
          'openai/gpt-oss-120b',
          'openai/gpt-oss-20b',
          'llama-3.1-8b-instant',
        ].filter(Boolean)

        const uniqueGroqModels = [...new Set(groqCandidateModels)]

        for (const groqModel of uniqueGroqModels) {
          try {
            const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.groqApiKey}`,
              },
              body: JSON.stringify({
                model: groqModel,
                messages: [
                  {
                    role: 'system',
                    content: 'You are an expert music metadata classifier specializing in Tamil, Indian, and global music. Return only a valid JSON object matching the exact schema and allowed enum values.',
                  },
                  {
                    role: 'user',
                    content: prompt,
                  },
                ],
                response_format: { type: 'json_object' },
                temperature: 0.1,
                max_tokens: 512,
              }),
              signal: AbortSignal.timeout(12_000),
            })

            if (res.ok) {
              const json = await res.json()
              const rawContent = json?.choices?.[0]?.message?.content
              if (rawContent) {
                const parsed = JSON.parse(rawContent)
                if (parsed && typeof parsed === 'object') {
                  return parsed
                }
              }
            } else {
              const errBody = await res.text().catch(() => '')
              console.warn(`[groq] Model ${groqModel} returned HTTP ${res.status}: ${errBody.slice(0, 160)}`)
            }
          } catch (groqErr) {
            console.warn(`[groq] Model ${groqModel} failed: ${groqErr.message}`)
          }
        }
        console.warn('[groq] All Groq candidate models failed. Falling back to Gemini...')
      }

      // 2. Fallback AI: Google Gemini
      if (!config.geminiApiKey) return null
      try {
        const candidateModels = [
          config.geminiModel,
          'gemini-2.5-flash',
          'gemini-2.5-flash-lite',
          'gemini-2.0-flash',
        ].filter(Boolean)

        const uniqueModels = [...new Set(candidateModels)]

        for (const model of uniqueModels) {
          try {
            const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                  temperature: 0.1,
                  responseMimeType: 'application/json',
                },
              }),
              signal: AbortSignal.timeout(12_000),
            })
            if (!res.ok) {
              const errBody = await res.text().catch(() => '')
              console.warn(`[gemini] Model ${model} returned HTTP ${res.status}: ${errBody.slice(0, 160)}`)
              continue
            }
            const json = await res.json()
            const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text
            if (!rawText) continue
            const parsed = JSON.parse(rawText)
            if (parsed && typeof parsed === 'object') {
              return parsed
            }
          } catch (modelErr) {
            console.warn(`[gemini] Model ${model} failed: ${modelErr.message}`)
          }
        }
        return null
      } catch (err) {
        console.warn(`[gemini] extractAiMetadata failed: ${err.message}`)
        return null
      }
    },
  }
}