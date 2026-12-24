const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'song', 'songs', 'official', 'audio', 'video',
  'tamil', 'hindi', 'telugu', 'malayalam', 'kannada', 'punjabi', 'english',
  'feat', 'ft', 'featuring', 'version', 'single', 'original', 'motion', 'picture', 'soundtrack',
])

const GENERIC_ALBUMS = new Set([
  '', 'single', 'think indie', 'tamil', 'hindi', 'telugu', 'malayalam', 'kannada',
  'english', 'punjabi', 'arabic', 'scene', 'unknown', 'soundtrack', 'other',
])

const COMPILATION_REGEX = /\b(best\s+of|greatest\s+hits|top\s+\d+|super\s*hits|evergreen|collection|anthology|compilation|non[\s-]*stop|jukebox|vibration|voltage|love\s+hits|party\s+hits|dj\s+hits|all\s+time\s+hits|romantic\s+hits|essentials?|mashup|hits\s+of|mega\s+hits)\b/i

const INDIAN_LANGUAGES = new Set(['tamil', 'hindi', 'telugu', 'malayalam', 'kannada', 'punjabi'])

function tamilFold(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/th/g, 't')
    .replace(/dh/g, 'd')
    .replace(/zh/g, 'l')
    .replace(/sh/g, 's')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function tokenize(raw, minLen = 2) {
  return tamilFold(raw)
    .split(' ')
    .filter(w => w.length >= minLen && !STOP_WORDS.has(w))
}

function tokenMatchesList(token, list) {
  if (!token || !list.length) return false
  for (const other of list) {
    if (token === other) return true
    if (token.length >= 4 && other.length >= 4) {
      if (other.startsWith(token) || token.startsWith(other)) return true
      if (token.length >= 6 && other.length >= 6 && token.slice(0, 5) === other.slice(0, 5)) return true
    }
  }
  return false
}

function cleanQueryPart(raw) {
  return String(raw || '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[-–—:|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchItunesResults(term, country) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=${country}&entity=song&limit=10`
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(8_000) })
      if (res.status === 403 || res.status === 429) {
        if (attempt === 0) {
          console.warn(`[itunes] Rate limited (${res.status}), pausing 15s...`)
          await sleep(15_000)
          continue
        }
        return []
      }
      if (!res.ok) return []
      const json = await res.json()
      return Array.isArray(json?.results) ? json.results : []
    } catch {
      return []
    }
  }
  return []
}

function scoreCandidate(item, { titleTokens, artistTokens, albumTokens, durationSeconds }) {
  const trackName = String(item?.trackName || '')
  const artistName = String(item?.artistName || '')
  const collectionName = String(item?.collectionName || '')
  const rawArtwork = item?.artworkUrl100 || item?.artworkUrl60 || ''
  if (!trackName || !rawArtwork) return -1

  // Gate 1: Strict Title Match (at least 60% of meaningful title tokens must match)
  const candTitleTokens = tokenize(trackName, 2)
  if (!titleTokens.length || !candTitleTokens.length) return -1
  const titleHits = titleTokens.filter(t => tokenMatchesList(t, candTitleTokens)).length
  const titleRatio = titleHits / titleTokens.length
  if (titleHits === 0 || titleRatio < 0.6) return -1

  // Gate 2: Mandatory Artist OR Album Match (blocks Lana Del Rey / Deftones / UB40 / Andrew Bird!)
  const candArtistTokens = tokenize(artistName, 3)
  const candAlbumTokens = tokenize(collectionName, 3)
  const artistHits = artistTokens.filter(t => tokenMatchesList(t, candArtistTokens)).length
  const albumHits = albumTokens.filter(t => tokenMatchesList(t, candAlbumTokens)).length

  if (artistHits === 0 && albumHits === 0) return -1

  // Gate 3: Duration Cross-Check (rejects totally different songs with same name)
  let durationBonus = 0
  const itunesSec = item?.trackTimeMillis ? Math.round(item.trackTimeMillis / 1000) : 0
  if (durationSeconds > 0 && itunesSec > 0) {
    const diff = Math.abs(durationSeconds - itunesSec)
    if (diff > 35) return -1
    if (diff <= 10) durationBonus = 12
    else if (diff <= 20) durationBonus = 6
  }

  // Gate 4: Reject / Penalize Ugly Compilation Covers ("Best Of", "Hits", "Love Voltage")
  const isCompilation = COMPILATION_REGEX.test(collectionName)
  if (isCompilation && albumHits === 0) return -1

  let score = titleRatio * 30 + artistHits * 18 + albumHits * 20 + durationBonus
  if (/original motion picture soundtrack/i.test(collectionName)) score += 10
  if (isCompilation) score -= 25

  return score
}

/**
 * Finds a 1000x1000 HD iTunes square cover ONLY when Title + (Artist OR Album) + Duration
 * all strictly verify. Returns null if uncertain so caller safely keeps YouTube thumbnail.
 */
export async function lookupVerifiedItunesArtwork({
  title = '',
  artist = '',
  album = '',
  language = '',
  durationSeconds = 0,
} = {}) {
  const cleanTitle = cleanQueryPart(title)
  if (cleanTitle.length < 2) return null

  const cleanAlbum = cleanQueryPart(album)
  const albumLower = cleanAlbum.toLowerCase()
  const isRealAlbum =
    Boolean(cleanAlbum) &&
    !GENERIC_ALBUMS.has(albumLower) &&
    tamilFold(cleanAlbum) !== tamilFold(cleanTitle)

  const primaryArtist = cleanQueryPart(String(artist || '').split(',')[0] || '')
  const titleTokens = tokenize(cleanTitle, 2)
  const artistTokens = tokenize(artist, 3).filter(t => t !== 'unknown' && t !== 'traditional' && t !== 'various')
  const albumTokens = isRealAlbum ? tokenize(cleanAlbum, 3) : []

  // Require at least one verifiable artist or album token
  if (!artistTokens.length && !albumTokens.length) return null

  const langLower = String(language || '').trim().toLowerCase()
  const countries = !langLower || INDIAN_LANGUAGES.has(langLower) ? ['IN'] : ['IN', 'US']

  const queries = []
  if (isRealAlbum) queries.push(`${cleanTitle} ${cleanAlbum}`)
  if (primaryArtist && !/unknown|traditional/i.test(primaryArtist)) {
    queries.push(`${cleanTitle} ${primaryArtist}`)
  }
  const uniqueQueries = [...new Set(queries.map(q => q.trim()).filter(Boolean))]
  if (!uniqueQueries.length) return null

  let best = null
  let bestScore = 0

  for (const country of countries) {
    for (const term of uniqueQueries) {
      const results = await fetchItunesResults(term, country)
      for (const item of results) {
        const s = scoreCandidate(item, { titleTokens, artistTokens, albumTokens, durationSeconds })
        if (s > bestScore) {
          bestScore = s
          best = item
        }
      }
      if (bestScore >= 55) break
    }
    if (bestScore >= 55) break
  }

  if (!best || bestScore < 36) return null

  const rawArtwork = best.artworkUrl100 || best.artworkUrl60
  const hdArtworkUrl = rawArtwork.replace(/100x100[a-z0-9_-]*\./i, '1000x1000bb.')
  return {
    artworkUrl: hdArtworkUrl,
    trackName: best.trackName || '',
    artistName: best.artistName || '',
    collectionName: best.collectionName || '',
    durationSeconds: best.trackTimeMillis ? Math.round(best.trackTimeMillis / 1000) : 0,
    score: Math.round(bestScore),
  }
}