export const STANDARD_GENRES = [
  'Melody',
  'Rock',
  'Mass',
  'Lofi',
  'Remix',
  'Instrumental',
  'Acoustic',
  'Hip-Hop',
  'Devotional',
  'Classical',
  'Pop',
]

export const STANDARD_MOODS = [
  'Romantic',
  'Chill',
  'Emotional',
  'Energetic',
  'Party',
  'Focus',
  'Feel Good',
  'Devotional',
]

export const STANDARD_LANGUAGES = [
  'Tamil',
  'Hindi',
  'Telugu',
  'Malayalam',
  'Kannada',
  'English',
  'Instrumental',
]

const GENRE_RULES = [
  { label: 'Lofi', patterns: ['lofi', 'lo-fi', 'slowed', 'reverb', 'chillhop'] },
  { label: 'Remix', patterns: ['remix', 'mashup', 'dj mix', 'dj', 'bass boosted', 'phonk', 'club mix', 'edm', 'electronic'] },
  { label: 'Instrumental', patterns: ['instrumental', 'bgm', 'ost', 'theme music', 'karaoke', 'score'] },
  { label: 'Acoustic', patterns: ['acoustic', 'unplugged', 'live session', 'piano cover', 'guitar cover', 'unplug'] },
  { label: 'Hip-Hop', patterns: ['hip hop', 'hip-hop', 'rap', 'trap', 'freestyle', 'cypher'] },
  { label: 'Rock', patterns: ['rock', 'metal', 'grunge', 'punk', 'hard rock', 'alt rock', 'indie rock', 'electric guitar', 'powerhouse', 'anthem'] },
  { label: 'Mass', patterns: ['mass', 'kuthu', 'item song', 'folk beat', 'dappankuthu', 'gaana', 'gana', 'thara local', 'folk'] },
  { label: 'Devotional', patterns: ['devotional', 'bhakti', 'mantra', 'sloka', 'kirtan', 'qawwali', 'sufi'] },
  { label: 'Classical', patterns: ['classical', 'carnatic', 'hindustani', 'raga', 'symphony'] },
  { label: 'Melody', patterns: ['melody', 'melodic', 'romantic', 'love song', 'kadhal', 'ishq', 'pyaar', 'duet', 'ballad'] },
  { label: 'Pop', patterns: ['pop', 'synthpop', 'indie', 'dance pop'] },
]

const MOOD_RULES = [
  { label: 'Chill', patterns: ['lofi', 'lo-fi', 'slowed', 'reverb', 'chill', 'ambient', 'rain', 'sleep', 'night', 'study', 'relax', 'calm', 'breeze', 'drive', 'soothing', 'peaceful'] },
  { label: 'Romantic', patterns: ['love', 'romantic', 'romance', 'melody', 'heart', 'kadhal', 'ishq', 'pyaar', 'mohabbat', 'valentine', 'soulful', 'duet'] },
  { label: 'Emotional', patterns: ['sad', 'pain', 'broken', 'alone', 'tears', 'cry', 'miss you', 'heartbreak', 'emotional', 'lonely', 'melancholic', 'sogam', 'sogamaana', 'vali', 'pirivu', 'breakup', 'thaalattu', 'thalattu', 'amma'] },
  { label: 'Energetic', patterns: ['mass', 'kuthu', 'rock', 'workout', 'gym', 'hype', 'trap', 'rap', 'phonk', 'fire', 'rage', 'energetic', 'intense', 'powerful', 'beast', 'dappankuthu', 'gaana', 'gana', 'thara local', 'verithanam', 'alappara', 'hukum', 'badass'] },
  { label: 'Party', patterns: ['party', 'dance', 'club', 'dj', 'remix', 'mashup', 'edm', 'festival', 'celebration'] },
  { label: 'Focus', patterns: ['instrumental', 'bgm', 'theme', 'score', 'piano', 'focus', 'coding', 'lofi'] },
  { label: 'Devotional', patterns: ['devotional', 'bhakti', 'mantra', 'sloka', 'prayer', 'god', 'sufi', 'spiritual'] },
  { label: 'Feel Good', patterns: ['feel good', 'feel-good', 'happy', 'uplifting', 'cheerful', 'nostalgic', 'evergreen', 'vibe'] },
]

const LANGUAGE_PATTERNS = [
  {
    label: 'Tamil',
    regex: /[\u0B80-\u0BFF]|\b(tamil|kollywood|kuthu|kadhal|uyire|mazhai|nanba|thala|thalapathy|vijay|ajith|suriya|rajini|rajinikanth|kamal haasan|sarathkumar|dhanush|sivakarthikeyan|karthi|vikram|simbu|silambarasan|natpukkaga|vidaamuyarchi|jailer|amaran|vettaiyan|coolie|kanguva|raayan|vaazhai|thangalaan|lubber pandhu|meiyazhagan|thug life|thiruchitrambalam|ponniyin selvan|maamannan|chithha|jigarthanda|anirudh|yuvan|ilaiyaraaja|a\.?r\.?\s*rahman|harris jayaraj|gv prakash|g\.?\s*v\.?\s*prakash|santhosh narayanan|hiphop tamizha|vidyasagar|deva|sirpy|sa rajkumar|s\.?\s*a\.?\s*rajkumar|imman|sai abhyankkar|leon james|sean roldan|siddhu kumar|govind vasantha|dhibu ninan thomas|stephen zechariah|paal dabba|asal kolaar|sam c\.?s\.?|justin prabhakaran|darbuka siva|ghibran|nivas k\.?\s*prasanna|bharath sankar|spb|s\.?\s*p\.?\s*balasubrahmanyam|janaki|chitra|swarnalatha|harish raghavendra|haricharan|pradeep kumar|sid sriram|jonita gandhi|shakthisree|chinmayi|saindhavi|yesudas|think music|sun tv|sony music south|saregama tamil)\b/i,
  },
  {
    label: 'Hindi',
    regex: /[\u0900-\u097F]|\b(hindi|bollywood|ishq|pyaar|mohabbat|arijit|pritam|shreya ghoshal|atif aslam|jubin|vishal dadlani|vishal mishra|shankar ehsaan loy|sonu nigam|udit narayan|alka yagnik|kumar sanu|mithoon|amit trivedi|sachin jigar|sachet parampara|anuv jain|shilpa rao|sunidhi chauhan|t-series|yrf|zee music)\b/i,
  },
  {
    label: 'Telugu',
    regex: /[\u0C00-\u0C7F]|\b(telugu|tollywood|devi sri prasad|dsp|thaman|mm keeravani|mickey j meyer|aditya music|pushpa|devara|kalki|sita ramam)\b/i,
  },
  {
    label: 'Malayalam',
    regex: /[\u0D00-\u0D7F]|\b(malayalam|mollywood|muzik247|sushin shyam|vineeth sreenivasan|hesham abdul wahab|vishnu vijay|jakes bejoy|shaan rahman|gopi sundar|aavesham|premalu|manjummel)\b/i,
  },
  {
    label: 'Kannada',
    regex: /[\u0C80-\u0CFF]|\b(kannada|sandalwood|ravi basrur|ajaneesh loknath|charan raj|ananda audio|lahari kannada)\b/i,
  },
  {
    label: 'English',
    regex: /\b(english|vevo|billboard|ed sheeran|the weeknd|taylor swift|coldplay|imagine dragons|linkin park|billie eilish|dua lipa|eminem|bruno mars|adele|lana del rey|arctic monkeys|charlie puth|justin bieber|shawn mendes|post malone|travis scott|kendrick lamar|drake|maroon 5|one direction|alan walker|marshmello)\b/i,
  },
]

const RECORD_LABEL_PATTERNS = [
  /\buniversal music/i,
  /\bsony music/i,
  /\bthink music/i,
  /\baditya music/i,
  /\blahari music/i,
  /\bt-?series\b/i,
  /\bsaregama\b/i,
  /\bsun tv\b/i,
  /\bsun pictures\b/i,
  /\blyca productions?\b/i,
  /\bred giant\b/i,
  /\bseven screen studio\b/i,
  /\bags entertainment\b/i,
  /\braaj kamal\b/i,
  /\bmythri movie/i,
  /\bhombale films?\b/i,
  /\bzee music/i,
  /\btips official\b/i,
  /\byrf\b/i,
  /\bmuzik\s?247\b/i,
  /\bstar music\b/i,
  /\bjunglee music\b/i,
  /\btimes music\b/i,
  /\beros now\b/i,
  /\bmusic south\b/i,
  /\bmusic india\b/i,
  /\bvevo\b/i,
  /\b-\s*topic\b/i,
  /\bofficial channel\b/i,
  /\bunknown artist\b/i,
  /\bprocessing\b/i,
  /\bsoultrack\b/i,
  /\bgemini (?:audio|music)\b/i,
  /\b(?:audio|audios|records|recordings|jukebox|cassettes?|studios?|productions?|entertainment|pictures)\b/i,
  /\b(?:music|media)\s*(?:south|india|tamil|telugu|malayalam|kannada|hindi|official|company|hub|world)?\b/i,
  /\b(ayngaran|divo|pyramid|ap international|five star|speed audio|ananda audio|trendmusic|trend music|noise and grains|mass audios?|satyam audios?|millennium audios?)\b/i,
]

const KNOWN_ARTIST_REGEX = /\b(a\.?\s*r\.?\s*rahman|anirudh(?:\s+ravichander)?|yuvan(?:\s+shankar\s+raja)?|ilaiyaraaja|harris jayaraj|g\.?\s*v\.?\s*prakash(?:\s+kumar)?|santhosh narayanan|vidyasagar|deva|d\.?\s*imman|hiphop tamizha|sai abhyankkar|leon james|sean roldan|siddhu kumar|govind vasantha|dhibu ninan thomas|stephen zechariah|sam c\.?\s*s\.?|darbuka siva|ghibran|s\.?\s*a\.?\s*rajkumar|sa rajkumar|s\.?\s*p\.?\s*balasubrahmanyam|spb|shreya ghoshal|arijit singh|pritam|devi sri prasad|s\.?\s*thaman|sushin shyam|hesham abdul wahab|sid sriram|pradeep kumar|shakthisree gopalan|jonita gandhi|haricharan|kapil kapilan|chinmayi|s\.?\s*janaki|k\.?\s*s\.?\s*chithra|chitra|swarnalatha|harish raghavendra|karthik|unnikrishnan|sonu nigam|udit narayan|alka yagnik|kumar sanu|vishal mishra|atif aslam|k\.?\s*j\.?\s*yesudas|yesudas|sujatha)\b/i

const VIDEO_NOISE_REGEX = /\b(official\s+(?:music\s+|lyric(?:al)?\s+|video\s+|audio\s+)?(?:video|audio|song|track|teaser|trailer)|lyric(?:al)?\s*(?:video|song)?|full\s+(?:video|audio)\s*(?:song)?|video\s+song|audio\s+song|jukebox|4k|8k|hd|1080p|uhd|hq|with lyrics|lyrics|whatsapp status|status)\b/gi

const GENERIC_ALBUM_REGEX = /^(lyrical|lyric|video|audio|song|songs|official|4k|8k|hd|uhd|full|tamil|hindi|telugu|malayalam|kannada|music|soundtrack|theme|other)$/i

const KEEP_STYLE_PAREN_REGEX = /\b(lofi|lo-fi|slowed|reverb|acoustic|unplugged|remix|mashup|bgm|instrumental|live|cover|version|mix)\b/i

const GENERIC_CATEGORY_SET = new Set([
  '',
  'other',
  'unknown',
  'music',
  'entertainment',
  'people & blogs',
  'film & animation',
  'news & politics',
  'comedy',
  'education',
  'how-to & style',
  'gaming',
  'indian',
  'indian pop',
  'regional indian',
  'tamil',
  'hindi',
  'telugu',
  'malayalam',
  'kannada',
  'bollywood',
  'kollywood',
  'tollywood',
  'soundtrack',
  'film',
  'movie',
  'world',
  'worldwide',
  'asia',
  'singer/songwriter',
])

function cleanText(value, maxLen = 120) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen)
}

export function isRecordLabelChannel(artist) {
  const cleaned = cleanText(artist, 200)
  if (!cleaned) return true
  return RECORD_LABEL_PATTERNS.some(rx => rx.test(cleaned))
}

export function isGenericCategory(genreStr) {
  const lower = String(genreStr || '').trim().toLowerCase()
  return GENERIC_CATEGORY_SET.has(lower)
}

export function canonicalizeGenre(raw) {
  const cleaned = cleanText(raw, 80)
  if (!cleaned || isGenericCategory(cleaned)) return ''
  const exact = STANDARD_GENRES.find(g => g.toLowerCase() === cleaned.toLowerCase())
  if (exact) return exact
  const lower = cleaned.toLowerCase()
  return matchRule(GENRE_RULES, lower) || ''
}

export function canonicalizeMood(raw) {
  const cleaned = cleanText(raw, 80)
  if (!cleaned || cleaned.toLowerCase() === 'other' || cleaned.toLowerCase() === 'unknown') return ''
  const exact = STANDARD_MOODS.find(m => m.toLowerCase() === cleaned.toLowerCase())
  if (exact) return exact
  const lower = cleaned.toLowerCase()
  return matchRule(MOOD_RULES, lower) || ''
}

export function canonicalizeLanguage(raw) {
  const cleaned = cleanText(raw, 60)
  if (!cleaned || cleaned.toLowerCase() === 'other' || cleaned.toLowerCase() === 'unknown') return ''
  const exact = STANDARD_LANGUAGES.find(l => l.toLowerCase() === cleaned.toLowerCase())
  if (exact) return exact
  const lower = cleaned.toLowerCase()
  if (lower.includes('tamil')) return 'Tamil'
  if (lower.includes('hindi')) return 'Hindi'
  if (lower.includes('telugu')) return 'Telugu'
  if (lower.includes('malayalam')) return 'Malayalam'
  if (lower.includes('kannada')) return 'Kannada'
  if (lower.includes('english')) return 'English'
  if (lower.includes('instrumental')) return 'Instrumental'
  return ''
}

function stripVideoNoise(segment) {
  return String(segment || '')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(VIDEO_NOISE_REGEX, ' ')
    .replace(/[-–—:|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function cleanYoutubeDisplayTitle(rawTitle = '') {
  const titleText = cleanText(rawTitle, 220)
  if (!titleText) return ''

  const firstPipe = titleText.split(/\s*\|\s*/)[0] || titleText
  const cleanedParens = firstPipe
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\(([^)]*)\)/g, (full, inner) => (
      KEEP_STYLE_PAREN_REGEX.test(inner) ? ` (${cleanText(inner, 60)})` : ' '
    ))

  const parts = cleanedParens.split(/\s+[–—-]\s+/)
  const keptParts = []
  for (let i = 0; i < parts.length; i += 1) {
    const part = cleanText(parts[i], 140)
    if (!part) continue
    if (i === 0) {
      keptParts.push(part)
      continue
    }
    const withoutNoise = cleanText(part.replace(VIDEO_NOISE_REGEX, ' '), 120)
    if (withoutNoise && !GENERIC_ALBUM_REGEX.test(withoutNoise) && i === 1 && keptParts[0].length < 40) {
      keptParts.push(withoutNoise)
    } else {
      break
    }
  }

  const candidate = cleanText(keptParts.join(' - ').replace(VIDEO_NOISE_REGEX, ' '), 200)
    .replace(/\s+\b(?:video|audio|lyrical|lyric|promo|teaser)\b$/i, '')
    .replace(/[-–—:|]+\s*$/, '')
    .trim()

  return candidate || cleanText(stripVideoNoise(firstPipe) || titleText, 200)
}

function extractDescriptionCredits(rawDescription = '') {
  const lines = String(rawDescription || '')
    .slice(0, 2600)
    .split(/[\r\n|]+/)
    .map(l => l.trim())
    .filter(Boolean)

  let composer = ''
  let singers = ''
  let album = ''
  let year = ''
  let fallbackArtist = ''

  for (const line of lines) {
    if (!composer) {
      const m = line.match(/^(?:music(?:\s+(?:by|director))?|composed\s+by|composer)(?:\s*[:\-–]\s*|\s+)(.+)$/i)
      if (m?.[1] && /^(?:music\s+by|composed\s+by|.*[:\-–])/.test(line.toLowerCase())) {
        composer = cleanText(m[1], 100)
      }
    }
    if (!singers) {
      const m = line.match(/^(?:singer(?:s)?|vocals?|sung\s+by)(?:\s*[:\-–]\s*|\s+)(.+)$/i)
      if (m?.[1] && /^(?:sung\s+by|.*[:\-–])/.test(line.toLowerCase())) {
        singers = cleanText(m[1], 120)
      }
    }
    if (!album) {
      const m = line.match(/^(?:movie|film|album)\s*[:\-–]\s*(.+)$/i)
      if (m?.[1]) album = cleanText(m[1], 120)
    }
    if (!fallbackArtist) {
      const m = line.match(/^(?:artist(?:s)?)\s*[:\-–]\s*(.+)$/i)
      if (m?.[1]) fallbackArtist = cleanText(m[1], 140)
    }
    if (!year) {
      const ym = line.match(/(?:year|released?)\s*[:\-–]?\s*((?:19|20)\d{2})\b/i)
      if (ym?.[1]) year = ym[1]
    }
  }

  const combinedArtists = []
  const seen = new Set()
  const addArtistTokens = raw => {
    for (const part of String(raw || '').split(/\s*(?:,|&|\/|;|\band\b)\s*/i)) {
      const token = cleanText(part, 80)
      const lower = token.toLowerCase()
      if (token.length >= 2 && !isRecordLabelChannel(token) && !seen.has(lower)) {
        seen.add(lower)
        combinedArtists.push(token)
      }
    }
  }
  addArtistTokens(composer)
  addArtistTokens(singers)
  if (!combinedArtists.length) addArtistTokens(fallbackArtist)

  return {
    artist: cleanText(combinedArtists.join(', '), 200),
    album: GENERIC_ALBUM_REGEX.test(album) ? '' : album,
    year,
  }
}

export function eraTagFromYear(rawYearOrDate) {
  const match = String(rawYearOrDate || '').match(/\b(19\d{2}|20\d{2})\b/)
  if (!match) return ''
  const year = Number(match[1])
  if (year >= 1980 && year < 1990) return '80s'
  if (year >= 1990 && year < 2000) return '90s'
  if (year >= 2000 && year < 2010) return '2000s'
  if (year >= 2010 && year < 2020) return '2010s'
  if (year >= 2020 && year < 2030) return '2020s'
  return ''
}

export function parseYoutubeTitleMetadata(rawTitle = '', rawArtist = '', description = '') {
  const titleText = cleanText(rawTitle, 220)
  const credits = extractDescriptionCredits(description)
  const descFlat = cleanText(description, 2600)

  let extractedAlbum = credits.album || ''
  const fromMatch = titleText.match(/\(\s*from\s+["'“”]?([^)"'“”]+)["'“”]?\s*\)/i)
  if (fromMatch?.[1]) {
    extractedAlbum = cleanText(fromMatch[1], 120)
  }

  const pipeSegments = titleText
    .split(/\s*\|\s*|\s+[–—-]\s+/)
    .map(stripVideoNoise)
    .filter(s => s.length >= 2)

  const cleanTitle = cleanYoutubeDisplayTitle(titleText)
  const cleanSongQuery = cleanText(
    pipeSegments[0] || cleanTitle || stripVideoNoise(titleText),
    120
  )

  if (!extractedAlbum && pipeSegments.length >= 2) {
    const candidate = pipeSegments.find((seg, idx) =>
      idx > 0 && !GENERIC_ALBUM_REGEX.test(seg) && !KNOWN_ARTIST_REGEX.test(seg)
    )
    if (candidate && candidate.toLowerCase() !== cleanSongQuery.toLowerCase()) {
      extractedAlbum = cleanText(candidate, 120)
    }
  }

  let extractedArtist = cleanText(rawArtist, 200)
  if (isRecordLabelChannel(extractedArtist)) {
    const knownInTitle = titleText.match(KNOWN_ARTIST_REGEX)?.[1]
    const knownInDesc = descFlat.match(KNOWN_ARTIST_REGEX)?.[1]
    if (credits.artist) {
      extractedArtist = credits.artist
    } else if (knownInTitle) {
      extractedArtist = cleanText(knownInTitle, 120)
    } else if (knownInDesc) {
      extractedArtist = cleanText(knownInDesc, 120)
    } else {
      extractedArtist = ''
    }
  }

  return {
    cleanTitle: cleanTitle || titleText,
    cleanSongQuery: cleanSongQuery || titleText,
    artist: extractedArtist,
    album: extractedAlbum,
    year: credits.year,
  }
}

export function normalizeTagsInput(raw) {
  const list = Array.isArray(raw)
    ? raw
    : String(raw || '')
        .split(',')
        .map(s => s.trim())
  const seen = new Set()
  const out = []
  for (const item of list) {
    const cleaned = String(item || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 32)
    if (cleaned.length >= 2 && !seen.has(cleaned)) {
      seen.add(cleaned)
      out.push(cleaned)
    }
    if (out.length >= 12) break
  }
  return out
}

function matchRule(rules, haystack) {
  for (const rule of rules) {
    if (rule.patterns.some(p => haystack.includes(p))) {
      return rule.label
    }
  }
  return ''
}

function detectLanguage(haystack, explicitLanguage) {
  const canonical = canonicalizeLanguage(explicitLanguage)
  if (canonical) return canonical
  for (const entry of LANGUAGE_PATTERNS) {
    if (entry.regex.test(haystack)) {
      return entry.label
    }
  }
  return ''
}

function cleanArtistList(rawArtist) {
  const cleaned = cleanText(rawArtist, 200)
  if (!cleaned) return ''
  const parts = cleaned
    .split(/\s*(?:,|&|\/|;|\bfeat\.?\b|\bft\.?\b)\s*/i)
    .map(p => cleanText(p, 80))
    .filter(p => p.length >= 2 && !isRecordLabelChannel(p))
  const seen = new Set()
  const unique = []
  for (const p of parts) {
    const k = p.toLowerCase()
    if (!seen.has(k)) {
      seen.add(k)
      unique.push(p)
    }
  }
  return cleanText(unique.slice(0, 4).join(', '), 200)
}

/**
 * Infers structured music metadata strictly aligned to STANDARD_GENRES, STANDARD_MOODS,
 * and STANDARD_LANGUAGES so Mobile SmartQueueEngine & Filter Chips match 100%.
 */
export function inferSongMetadata({
  title = '',
  artist = '',
  album = '',
  genre = '',
  mood = '',
  language = '',
  description = '',
  releaseYear = '',
  rawTags = [],
} = {}) {
  const parsed = parseYoutubeTitleMetadata(title, artist, description)
  const cleanTitle = cleanText(title, 200)
  const cleanArtist = cleanArtistList(parsed.artist || artist) || cleanText(artist, 200)
  const cleanAlbum = cleanText(album || parsed.album, 140)
  const tagText = Array.isArray(rawTags) ? rawTags.join(' ') : String(rawTags || '')
  const haystack = `${cleanTitle} ${cleanArtist} ${artist} ${cleanAlbum} ${genre} ${mood} ${tagText} ${cleanText(description, 600)}`.toLowerCase()

  const resolvedGenre =
    canonicalizeGenre(genre) ||
    matchRule(GENRE_RULES, haystack) ||
    (cleanAlbum ? 'Melody' : 'Pop')

  let resolvedMood = canonicalizeMood(mood) || matchRule(MOOD_RULES, haystack)
  if (!resolvedMood) {
    resolvedMood = resolvedGenre === 'Lofi' || resolvedGenre === 'Acoustic'
      ? 'Chill'
      : resolvedGenre === 'Mass' || resolvedGenre === 'Rock' || resolvedGenre === 'Remix' || resolvedGenre === 'Hip-Hop'
        ? 'Energetic'
        : resolvedGenre === 'Melody'
          ? 'Romantic'
          : resolvedGenre === 'Devotional'
            ? 'Devotional'
            : 'Feel Good'
  }

  let resolvedLanguage = detectLanguage(haystack, language)
  if (!resolvedLanguage && resolvedGenre === 'Instrumental') {
    resolvedLanguage = 'Instrumental'
  }

  const era = eraTagFromYear(releaseYear || parsed.year || title)
  const combinedTags = normalizeTagsInput([
    ...(Array.isArray(rawTags) ? rawTags : normalizeTagsInput(rawTags)),
    resolvedGenre,
    resolvedMood,
    resolvedLanguage,
    cleanAlbum,
    era,
  ])

  return {
    title: parsed.cleanTitle || cleanTitle,
    artist: cleanArtist,
    genre: resolvedGenre,
    mood: resolvedMood,
    language: resolvedLanguage,
    album: cleanAlbum,
    tags: combinedTags,
  }
}

export async function enrichSongWithMetadata({
  title = '',
  artist = '',
  album = '',
  genre = '',
  mood = '',
  language = '',
  description = '',
  releaseYear = '',
  rawTags = [],
  lookupItunes = null,
  extractWithAi = null,
  forceAi = false,
} = {}) {
  const parsed = parseYoutubeTitleMetadata(title, artist, description)
  let itunes = null

  const canonicalExplicitGenre = canonicalizeGenre(genre)
  const canonicalExplicitMood = canonicalizeMood(mood)
  const canonicalExplicitLang = canonicalizeLanguage(language)

  const needsItunes = forceAi ||
    isRecordLabelChannel(parsed.artist || artist) ||
    (!album && !parsed.album) ||
    !canonicalExplicitGenre

  if (typeof lookupItunes === 'function' && needsItunes) {
    const queryParts = [parsed.cleanSongQuery, album || parsed.album].filter(Boolean)
    try {
      itunes = await lookupItunes(queryParts.join(' '))
      if (!itunes && (album || parsed.album) && parsed.cleanSongQuery) {
        itunes = await lookupItunes(parsed.cleanSongQuery)
      }
    } catch {
      itunes = null
    }
  }

  let aiMeta = null
  const stillNeedsHelp =
    forceAi ||
    isRecordLabelChannel(itunes?.artist || parsed.artist || artist) ||
    (!album && !itunes?.album && !parsed.album) ||
    !canonicalExplicitGenre ||
    !canonicalExplicitMood ||
    !canonicalExplicitLang

  if (typeof extractWithAi === 'function' && stillNeedsHelp) {
    try {
      aiMeta = await extractWithAi({
        title,
        artist,
        album: album || itunes?.album || parsed.album || '',
        cleanQuery: parsed.cleanSongQuery,
        description,
        itunes,
      })
    } catch {
      aiMeta = null
    }
  }

  const cleanAiArtist = cleanArtistList(aiMeta?.artist)
  const cleanItunesArtist = cleanArtistList(itunes?.artist)
  const cleanParsedArtist = cleanArtistList(parsed.artist)
  const cleanPassedArtist = cleanArtistList(artist)

  const resolvedArtist =
    cleanAiArtist ||
    cleanItunesArtist ||
    cleanParsedArtist ||
    cleanPassedArtist ||
    cleanText(artist, 200)

  const cleanAiGenre = canonicalizeGenre(aiMeta?.genre)
  const cleanItunesGenre = canonicalizeGenre(itunes?.genre)
  const resolvedGenreInput = forceAi
    ? (cleanAiGenre || cleanItunesGenre || canonicalExplicitGenre)
    : (canonicalExplicitGenre || cleanAiGenre || cleanItunesGenre)

  const cleanAiMood = canonicalizeMood(aiMeta?.mood)
  const resolvedMoodInput = forceAi
    ? (cleanAiMood || canonicalExplicitMood)
    : (canonicalExplicitMood || cleanAiMood)

  const cleanAiLang = canonicalizeLanguage(aiMeta?.language)
  const resolvedLangInput = forceAi
    ? (cleanAiLang || canonicalExplicitLang)
    : (canonicalExplicitLang || cleanAiLang)

  const cleanExplicitAlbum = cleanText(album, 140)
  const cleanAiAlbum = cleanText(aiMeta?.album, 140)
  const cleanItunesAlbum = cleanText(itunes?.album, 140)
  const cleanParsedAlbum = cleanText(parsed.album, 140)
  const resolvedAlbumInput = forceAi
    ? (cleanAiAlbum || cleanItunesAlbum || cleanExplicitAlbum || cleanParsedAlbum)
    : (cleanExplicitAlbum || cleanAiAlbum || cleanItunesAlbum || cleanParsedAlbum)

  const cleanExplicitTitle =
    cleanText(aiMeta?.title, 200) ||
    parsed.cleanTitle ||
    cleanText(title, 200)

  const era = eraTagFromYear(releaseYear || itunes?.releaseDate || parsed.year || '')

  const inferred = inferSongMetadata({
    title: cleanExplicitTitle,
    artist: resolvedArtist,
    album: resolvedAlbumInput,
    genre: resolvedGenreInput,
    mood: resolvedMoodInput,
    language: resolvedLangInput,
    description,
    releaseYear: releaseYear || itunes?.releaseDate || parsed.year || '',
    rawTags: [
      ...(Array.isArray(rawTags) ? rawTags : normalizeTagsInput(rawTags)),
      ...(Array.isArray(aiMeta?.tags) ? aiMeta.tags : normalizeTagsInput(aiMeta?.tags)),
    ],
  })

  return {
    title: cleanExplicitTitle,
    artist: resolvedArtist || inferred.artist,
    genre: inferred.genre,
    mood: inferred.mood,
    language: inferred.language,
    album: inferred.album,
    tags: inferred.tags,
    artworkUrl: itunes?.artworkUrl || null,
    era,
    aiUsed: Boolean(aiMeta),
  }
}