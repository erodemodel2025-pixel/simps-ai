export interface AnimeVisualAsset {
  id: string;
  imageUrl: string;
  series: string;
  character: string;
  moodLabel: string;
  sceneCaption: string;
  tamilCaption: string;
  alt: string;
  sourcePageUrl: string;
  attribution: string;
  license: string;
  layoutHint: 'portrait' | 'landscape';
  primaryWords: string[];
  conceptTags: string[];
  accentColor: string;
}

export const ANIME_ASSET_MANIFEST: AnimeVisualAsset[] = [
  {
    id: 'ephemeral-frieren',
    imageUrl: '/assets/anime/ephemeral-frieren.jpg',
    series: "Frieren: Beyond Journey's End",
    character: 'Frieren',
    moodLabel: 'Fleeting Beauty',
    sceneCaption: 'Blooming meadow petals drifting in passing wind — symbolizing brief, precious moments.',
    tamilCaption: 'காற்றில் மெல்ல உதிரும் மலர்களைப் போலக் குறுகிய கால அழகு.',
    alt: "Frieren standing in a sunlit flower meadow symbolizing ephemeral moments",
    sourcePageUrl: 'https://anilist.co/anime/154587',
    attribution: 'AniList Visual Archive · Sousou no Frieren',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'landscape',
    primaryWords: ['ephemeral', 'fleeting', 'transient', 'temporary', 'brief', 'momentary', 'melancholy', 'nostalgia', 'ethereal'],
    conceptTags: ['time', 'petals', 'flowers', 'memory', 'dew', 'sunset', 'season', 'passing', 'short-lived'],
    accentColor: '#7C3AED',
  },
  {
    id: 'metaphor-violet',
    imageUrl: '/assets/anime/metaphor-violet.png',
    series: 'Violet Evergarden',
    character: 'Violet Evergarden',
    moodLabel: 'Poetic Expression',
    sceneCaption: 'Choosing tender words and imagery to carry deeper meaning beyond literal speech.',
    tamilCaption: 'உணர்வுகளை ஆழமான உவமைகள் வழியாக அழகாக வெளிப்படுத்தும் காட்சி.',
    alt: 'Violet Evergarden representing poetic metaphor and expressive language',
    sourcePageUrl: 'https://anilist.co/character/90169',
    attribution: 'AniList Character Archive · Violet Evergarden',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['metaphor', 'eloquent', 'simile', 'allegory', 'poetic', 'expressive', 'articulate', 'literary', 'rhetoric'],
    conceptTags: ['letter', 'writing', 'poetry', 'symbol', 'figurative', 'comparison', 'language', 'speech', 'prose'],
    accentColor: '#6D28D9',
  },
  {
    id: 'resilient-tanjiro',
    imageUrl: '/assets/anime/resilient-tanjiro.png',
    series: 'Demon Slayer: Kimetsu no Yaiba',
    character: 'Tanjiro Kamado',
    moodLabel: 'Unbroken Spirit',
    sceneCaption: 'Rising again with calm resolve after every hardship and storm.',
    tamilCaption: 'கடும் சவால்களுக்குப் பிறகும் தளராமல் மீண்டு எழும் மன உறுதி.',
    alt: 'Tanjiro Kamado representing resilience and steady determination',
    sourcePageUrl: 'https://anilist.co/character/126071',
    attribution: 'AniList Character Archive · Kimetsu no Yaiba',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['resilient', 'resilience', 'persevere', 'perseverance', 'endure', 'tenacious', 'steadfast', 'tough', 'hardy'],
    conceptTags: ['recover', 'strength', 'difficulty', 'struggle', 'bouncing back', 'overcome', 'grit', 'resolve'],
    accentColor: '#059669',
  },
  {
    id: 'courage-deku',
    imageUrl: '/assets/anime/courage-deku.png',
    series: 'My Hero Academia',
    character: 'Izuku Midoriya (Deku)',
    moodLabel: 'Steady Bravery',
    sceneCaption: 'Stepping forward to act rightly even when facing fear or uncertainty.',
    tamilCaption: 'அச்சம் இருந்தாலும் தயங்காமல் துணிந்து முன்னேறும் வீரம்.',
    alt: 'Izuku Midoriya symbolizing courage and brave action',
    sourcePageUrl: 'https://anilist.co/character/89028',
    attribution: 'AniList Character Archive · My Hero Academia',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['courage', 'courageous', 'brave', 'bravery', 'valiant', 'fearless', 'bold', 'heroic', 'gallant'],
    conceptTags: ['fear', 'danger', 'rescue', 'hero', 'protect', 'stand up', 'daring', 'confidence'],
    accentColor: '#10B981',
  },
  {
    id: 'serendipity-yourname',
    imageUrl: '/assets/anime/serendipity-yourname.jpg',
    series: 'Your Name. (Kimi no Na wa)',
    character: 'Taki & Mitsuha Twilight Sky',
    moodLabel: 'Happy Chance',
    sceneCaption: 'An unexpected golden-hour encounter connecting two worlds by happy fortune.',
    tamilCaption: 'எதிர்பாராத தருணத்தில் நிகழும் இனிய நல்வாய்ப்பும் சந்திப்பும்.',
    alt: 'Twilight comet sky from Your Name symbolizing serendipity and happy fortune',
    sourcePageUrl: 'https://anilist.co/anime/21519',
    attribution: 'AniList Visual Archive · Your Name.',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'landscape',
    primaryWords: ['serendipity', 'serendipitous', 'fortuity', 'providence', 'astronomer', 'astronomy', 'celestial', 'destiny', 'wonder'],
    conceptTags: ['lucky', 'chance', 'discovery', 'fortune', 'unexpected', 'coincidence', 'stars', 'comet', 'twilight'],
    accentColor: '#2563EB',
  },
  {
    id: 'ambiguous-gojo',
    imageUrl: '/assets/anime/ambiguous-gojo.png',
    series: 'Jujutsu Kaisen',
    character: 'Satoru Gojo',
    moodLabel: 'Dual Meaning',
    sceneCaption: 'Calm intrigue where one expression or clue hints at multiple interpretations.',
    tamilCaption: 'ஒன்றுக்கும் மேற்பட்ட அர்த்தங்களைத் தரும் ஆழமான மற்றும் தெளிவற்ற நிலை.',
    alt: 'Satoru Gojo representing ambiguity and multifaceted meaning',
    sourcePageUrl: 'https://anilist.co/character/127691',
    attribution: 'AniList Character Archive · Jujutsu Kaisen',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['ambiguous', 'ambiguity', 'equivocal', 'cryptic', 'vague', 'enigma', 'paradox', 'bat', 'bank', 'polyglot'],
    conceptTags: ['unclear', 'double meaning', 'interpretation', 'mystery', 'riddle', 'complex', 'two senses', 'uncertain'],
    accentColor: '#4F46E5',
  },
  {
    id: 'fragile-weathering',
    imageUrl: '/assets/anime/fragile-weathering.jpg',
    series: 'Weathering With You (Tenki no Ko)',
    character: 'Sunlit Rain Sky',
    moodLabel: 'Delicate Balance',
    sceneCaption: 'Sunlight breaking through delicate rain clouds — capturing fragility and after-rain freshness.',
    tamilCaption: 'மென்மையான மழைத்துளிகளும் கண்ணாடி போன்ற நுட்பமான சமநிலையும்.',
    alt: 'Delicate sunlit rain clouds from Weathering With You symbolizing fragile beauty and petrichor',
    sourcePageUrl: 'https://anilist.co/anime/106286',
    attribution: 'AniList Visual Archive · Weathering With You',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'landscape',
    primaryWords: ['fragile', 'delicate', 'brittle', 'frail', 'breakable', 'petrichor', 'rain', 'monsoon', 'acrophobia'],
    conceptTags: ['glass', 'delicate', 'shatter', 'gentle', 'weather', 'sky', 'clouds', 'raindrop', 'height', 'tender'],
    accentColor: '#0284C7',
  },
  {
    id: 'wander-frieren-char',
    imageUrl: '/assets/anime/wander-frieren-char.png',
    series: "Frieren: Beyond Journey's End",
    character: 'Frieren',
    moodLabel: 'Unhurried Journey',
    sceneCaption: 'Travelling calmly across lands, collecting stories, wisdom, and quiet memories.',
    tamilCaption: 'அவசரமின்றி புதிய இடங்களையும் அறிவையும் தேடிப் பயணிக்கும் அமைதியான உலா.',
    alt: 'Frieren the traveler representing wandering and lifelong study of lore',
    sourcePageUrl: 'https://anilist.co/character/176754',
    attribution: 'AniList Character Archive · Frieren',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['wander', 'roam', 'meander', 'stroll', 'bibliophile', 'philosophy', 'nomad', 'journey', 'drift'],
    conceptTags: ['travel', 'book', 'books', 'wisdom', 'walk', 'explore', 'unhurried', 'path', 'forest'],
    accentColor: '#7C3AED',
  },
  {
    id: 'benevolent-tohru',
    imageUrl: '/assets/anime/benevolent-tohru.png',
    series: 'Fruits Basket',
    character: 'Tohru Honda',
    moodLabel: 'Warm Kindness',
    sceneCaption: 'Open-hearted goodwill that welcomes and uplifts everyone with genuine care.',
    tamilCaption: 'அனைவரிடமும் அன்பும் உதவும் மனமும் காட்டும் உயர்ந்த நற்குணம்.',
    alt: 'Tohru Honda representing benevolence, warmth, and compassion',
    sourcePageUrl: 'https://anilist.co/character/207',
    attribution: 'AniList Character Archive · Fruits Basket',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['benevolent', 'benevolence', 'kind', 'generous', 'compassionate', 'charitable', 'humane', 'empathy', 'altruistic'],
    conceptTags: ['help', 'care', 'goodness', 'smile', 'gentleness', 'sharing', 'support', 'hospitality'],
    accentColor: '#EC4899',
  },
  {
    id: 'reluctant-bocchi',
    imageUrl: '/assets/anime/reluctant-bocchi.png',
    series: 'Bocchi the Rock!',
    character: 'Hitori Gotoh (Bocchi)',
    moodLabel: 'Quiet Hesitation',
    sceneCaption: 'Holding back nervously at first before taking a hesitant step forward.',
    tamilCaption: 'தயக்கத்துடனும் கூச்சத்துடனும் ஒரு செயலைச் செய்யத் தயங்கும் மனநிலை.',
    alt: 'Hitori Gotoh symbolizing reluctance and shy hesitation',
    sourcePageUrl: 'https://anilist.co/character/257562',
    attribution: 'AniList Character Archive · Bocchi the Rock!',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['reluctant', 'reluctance', 'hesitant', 'unwilling', 'shy', 'timid', 'diffident', 'bashful'],
    conceptTags: ['hesitate', 'awkward', 'nervous', 'uncertain', 'pause', 'doubt', 'stage fright', 'hold back'],
    accentColor: '#DB2777',
  },
  {
    id: 'meticulous-senku',
    imageUrl: '/assets/anime/meticulous-senku.png',
    series: 'Dr. Stone',
    character: 'Senku Ishigami',
    moodLabel: 'Exact Precision',
    sceneCaption: 'Checking every formula, measurement, and tiny detail with scientific rigor.',
    tamilCaption: 'ஒவ்வொரு சிறிய விவரத்தையும் துல்லியமாகவும் அறிவியல் நோக்குடனும் ஆராயும் நுட்பம்.',
    alt: 'Senku Ishigami symbolizing meticulous precision and scientific inquiry',
    sourcePageUrl: 'https://anilist.co/character/124142',
    attribution: 'AniList Character Archive · Dr. Stone',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['meticulous', 'conscientious', 'precise', 'thorough', 'scrupulous', 'exacting', 'entomologist', 'photosynthesis', 'rhythm'],
    conceptTags: ['science', 'experiment', 'careful', 'detail', 'observe', 'logic', 'formula', 'analyze', 'craft'],
    accentColor: '#0D9488',
  },
  {
    id: 'elated-hinata',
    imageUrl: '/assets/anime/elated-hinata.png',
    series: 'Haikyuu!!',
    character: 'Shoyo Hinata',
    moodLabel: 'Soaring Joy',
    sceneCaption: 'Bursting with bright excitement and pure delight after overcoming a challenge.',
    tamilCaption: 'வெற்றியும் மகிழ்ச்சியும் தரும் எல்லையில்லா உற்சாகம்.',
    alt: 'Shoyo Hinata representing elated excitement and bright joy',
    sourcePageUrl: 'https://anilist.co/character/64769',
    attribution: 'AniList Character Archive · Haikyuu!!',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['elated', 'ecstatic', 'happy', 'joyful', 'overjoyed', 'thrilled', 'jubilant', 'delighted', 'enthusiastic'],
    conceptTags: ['celebrate', 'joy', 'smile', 'cheer', 'energy', 'victory', 'passion', 'excited'],
    accentColor: '#EA580C',
  },
  {
    id: 'adventure-luffy',
    imageUrl: '/assets/anime/adventure-luffy.png',
    series: 'One Piece',
    character: 'Monkey D. Luffy',
    moodLabel: 'Bold Horizon',
    sceneCaption: 'Gazing fearlessly toward uncharted oceans, freedom, and grand discovery.',
    tamilCaption: 'புதிய எல்லைகளையும் சாகசங்களையும் நோக்கித் துணிச்சலாகச் செல்லும் உத்வேகம்.',
    alt: 'Monkey D. Luffy symbolizing grand adventure, ambition, and enormous spirit',
    sourcePageUrl: 'https://anilist.co/character/40',
    attribution: 'AniList Character Archive · One Piece',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['enormous', 'colossal', 'adventure', 'freedom', 'ambition', 'voyage', 'democracy', 'vast'],
    conceptTags: ['ocean', 'huge', 'scale', 'horizon', 'sail', 'crew', 'explore', 'free'],
    accentColor: '#DC2626',
  },
  {
    id: 'serene-yurucamp',
    imageUrl: '/assets/anime/serene-yurucamp.jpg',
    series: 'Laid-Back Camp (Yuru Camp)',
    character: 'Lakeside Mountain Camp',
    moodLabel: 'Deep Calm',
    sceneCaption: 'A tranquil lakeside view facing Mount Fuji — stillness free from rush or noise.',
    tamilCaption: 'எவ்வித இரைச்சலும் இன்றி மனதிற்குப் பேரமைதி தரும் இயற்கைக் காட்சி.',
    alt: 'Peaceful lakeside camp from Laid-Back Camp symbolizing serene stillness',
    sourcePageUrl: 'https://anilist.co/anime/98444',
    attribution: 'AniList Visual Archive · Laid-Back Camp',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'landscape',
    primaryWords: ['serene', 'tranquil', 'peaceful', 'calm', 'placid', 'silent', 'quiet', 'content', 'stillness'],
    conceptTags: ['lake', 'mountain', 'nature', 'rest', 'peace', 'relax', 'calmness', 'harmony'],
    accentColor: '#0284C7',
  },
  {
    id: 'curious-anya',
    imageUrl: '/assets/anime/curious-anya.png',
    series: 'Spy x Family',
    character: 'Anya Forger',
    moodLabel: 'Curious Wonder',
    sceneCaption: 'Eyes sparkling with curiosity while learning something surprising for the first time.',
    tamilCaption: 'புதிய விஷயங்களை ஆர்வத்துடனும் வியப்புடனும் கற்றுக்கொள்ளும் துள்ளல்.',
    alt: 'Anya Forger symbolizing curiosity, learning, and playful attention',
    sourcePageUrl: 'https://anilist.co/character/138100',
    attribution: 'AniList Character Archive · Spy x Family',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['curious', 'inquisitive', 'ubiquitous', 'listen', 'study', 'discover', 'astound', 'remarkable'],
    conceptTags: ['school', 'question', 'learn', 'curiosity', 'surprise', 'attention', 'clever'],
    accentColor: '#E11D48',
  },
  {
    id: 'humor-gintoki',
    imageUrl: '/assets/anime/humor-gintoki.png',
    series: 'Gintama',
    character: 'Gintoki Sakata',
    moodLabel: 'Playful Wit',
    sceneCaption: 'Lighthearted humor, sharp wordplay, and witty expressions that brighten a mood.',
    tamilCaption: 'நகைச்சுவையும் புத்திசாலித்தனமான சொல் விளையாட்டும் நிறைந்த மனநிலை.',
    alt: 'Gintoki Sakata representing humor, wit, and hilarious expressions',
    sourcePageUrl: 'https://anilist.co/character/672',
    attribution: 'AniList Character Archive · Gintama',
    license: 'Editorial Anime Visual Reference',
    layoutHint: 'portrait',
    primaryWords: ['hilarious', 'witty', 'comical', 'loquacious', 'amusing', 'irony', 'sarcasm', 'humorous'],
    conceptTags: ['funny', 'laugh', 'joke', 'comedy', 'talkative', 'banter', 'quirky'],
    accentColor: '#0EA5E9',
  },
];

export function matchAnimeAssetForWord(params: {
  word: string;
  partOfSpeech?: string;
  definition?: string;
  topic?: string;
  synonyms?: string[];
}): AnimeVisualAsset {
  const cleanWord = params.word.trim().toLowerCase();

  // 1. Exact primary word match
  const exactHit = ANIME_ASSET_MANIFEST.find((item) => item.primaryWords.includes(cleanWord));
  if (exactHit) return exactHit;

  // 2. Prefix / synonym overlap check
  const synSet = new Set((params.synonyms || []).map((s) => s.toLowerCase()));
  for (const item of ANIME_ASSET_MANIFEST) {
    if (item.primaryWords.some((pw) => synSet.has(pw) || cleanWord.startsWith(pw))) {
      return item;
    }
  }

  // 3. Semantic scoring against definition, topic, and synonyms
  const haystack = `${cleanWord} ${params.definition || ''} ${params.topic || ''} ${(params.synonyms || []).join(' ')}`.toLowerCase();
  let bestItem: AnimeVisualAsset | null = null;
  let bestScore = 0;

  for (const item of ANIME_ASSET_MANIFEST) {
    let score = 0;
    for (const tag of item.conceptTags) {
      if (haystack.includes(tag)) score += 3;
    }
    for (const pw of item.primaryWords) {
      if (haystack.includes(pw)) score += 2;
    }
    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  if (bestItem && bestScore > 0) return bestItem;

  // 4. Gentle deterministic POS/word selection so contrasting words stay visually distinct
  const pos = (params.partOfSpeech || '').toLowerCase();
  const pool =
    pos.includes('verb')
      ? ANIME_ASSET_MANIFEST.filter((a) => ['wander-frieren-char', 'courage-deku', 'resilient-tanjiro', 'adventure-luffy'].includes(a.id))
      : pos.includes('adjective')
        ? ANIME_ASSET_MANIFEST.filter((a) => ['ephemeral-frieren', 'metaphor-violet', 'serene-yurucamp', 'benevolent-tohru', 'reluctant-bocchi'].includes(a.id))
        : ANIME_ASSET_MANIFEST.filter((a) => ['curious-anya', 'meticulous-senku', 'serendipity-yourname', 'wander-frieren-char'].includes(a.id));

  let hash = 0;
  for (let i = 0; i < cleanWord.length; i++) {
    hash = (hash * 31 + cleanWord.charCodeAt(i)) >>> 0;
  }
  const list = pool.length > 0 ? pool : ANIME_ASSET_MANIFEST;
  return list[hash % list.length];
}
