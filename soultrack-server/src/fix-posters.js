import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { loadConfig } from './config.js'
import { createPool } from './db.js'
import { lookupVerifiedItunesArtwork } from './itunes-artwork.js'
import { createMediaTools } from './media.js'
import { createPgRepository } from './repository.js'
import { createStorage } from './storage.js'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const confirm = process.argv.includes('--confirm')
const forceAll = process.argv.includes('--force')
const limitArg = process.argv.find(a => a.startsWith('--limit='))
const maxSongs = limitArg ? Math.max(1, Number(limitArg.split('=')[1]) || 25) : Infinity

const config = loadConfig()
if (!config.databaseUrl) {
  console.error('DATABASE_URL is not configured in .env.')
  process.exit(1)
}

const pool = createPool(config.databaseUrl)
const repo = createPgRepository(pool)
const storage = createStorage(config)
const media = createMediaTools(config)

try {
  const allSongs = await repo.listAllSongs()
  const targets = allSongs
    .filter(s => s.status === 'READY' && (forceAll || !String(s.thumbnail_key || '').includes('-itunes.')))
    .slice(0, maxSongs)

  console.log(`🔍 Checking strict 5-point iTunes 1000x1000 HD posters for ${targets.length} song(s)...\n`)

  let matchedCount = 0
  let updatedCount = 0
  let keptYtCount = 0

  for (let i = 0; i < targets.length; i += 1) {
    const song = targets[i]
    const prefix = `[${i + 1}/${targets.length}]`

    const match = await lookupVerifiedItunesArtwork({
      title: song.title,
      artist: song.artist,
      album: song.album,
      language: song.language,
      durationSeconds: song.duration_seconds,
    })

    if (!match) {
      keptYtCount += 1
      console.log(`${prefix} KEEP YT : "${song.title}" (${song.artist}) — no strict iTunes match`)
      await sleep(700)
      continue
    }

    matchedCount += 1
    if (!confirm) {
      console.log(`${prefix} MATCH   : "${song.title}" -> [${match.collectionName}] by ${match.artistName} (score=${match.score})`)
      await sleep(700)
      continue
    }

    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'soultrack-poster-'))
    try {
      const cover = await media.downloadImageFile(match.artworkUrl, tmpDir)
      if (!cover) {
        keptYtCount += 1
        console.log(`${prefix} SKIP    : "${song.title}" — could not download HD image`)
        continue
      }
      const stat = await fs.stat(cover.filePath)
      if (stat.size < 5_000) {
        keptYtCount += 1
        console.log(`${prefix} SKIP    : "${song.title}" — image too small (${stat.size}B)`)
        continue
      }

      // Cache-busting key ensures Cloudflare R2 & Android Coil immediately display new 1000x1000 cover
      const newKey = `covers/${song.id}-itunes.${cover.ext}`
      const uploadedUrl = await storage.putFile({
        key: newKey,
        filePath: cover.filePath,
        contentType: cover.contentType,
      })

      const oldKey = song.thumbnail_key
      await repo.updateSong(song.id, {
        thumbnail_url: uploadedUrl,
        thumbnail_key: newKey,
      })
      if (oldKey && oldKey !== newKey) {
        await storage.deleteKeys([oldKey]).catch(() => {})
      }

      updatedCount += 1
      console.log(`${prefix} UPDATED : "${song.title}" -> 1000x1000 [${match.collectionName}]`)
    } catch (err) {
      keptYtCount += 1
      console.log(`${prefix} ERROR   : "${song.title}" — ${err?.message || 'failed'}`)
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
    }

    // Polite delay so Apple iTunes Search API doesn't rate-limit
    await sleep(1_100)
  }

  console.log('\n--------------------------------------------')
  if (confirm) {
    console.log(`✅ Done! Upgraded ${updatedCount} song(s) to 1000x1000 iTunes HD posters (${keptYtCount} safely kept YouTube cover).`)
  } else {
    console.log(`✅ Dry run complete: ${matchedCount} strict HD match(es), ${keptYtCount} safely kept YouTube cover.`)
    console.log('To apply live to Neon DB & R2, run: npm run fix-posters -- --confirm')
  }
} finally {
  await pool.end()
}