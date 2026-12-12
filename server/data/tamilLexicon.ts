import type {
  ExampleSentenceItem,
  MultipleMeaningItem,
  VisualResearchPlan,
  WordFamilyItem,
} from '../../src/shared/types.ts';

export interface CuratedBilingualLexiconEntry {
  word: string;
  pos: string;
  phonetic?: string;
  ipa?: string;
  def: string;
  tamil: string;
  tamilSimpleExplanation: string;
  tamilSenses?: {
    senseLabel: string;
    partOfSpeech: string;
    tamilMeaning: string;
    context: string;
  }[];
  multipleMeanings?: MultipleMeaningItem[];
  etymology: string;
  wordRoots?: string[];
  prefixes?: string[];
  suffixes?: string[];
  wordFamily?: WordFamilyItem[];
  collocations?: string[];
  commonMistakes?: string;
  examples: ExampleSentenceItem[];
  syns: string[];
  ants: string[];
  visualPlan: {
    visualConcept: string;
    searchQueries: string[];
    requiredVisualElements: string[];
    forbiddenVisualElements: string[];
    illustratorFamily: VisualResearchPlan['illustratorFamily'];
    svgTopic: string;
  };
}

function ex(
  sentence: string,
  tamilTranslation: string,
  difficulty: ExampleSentenceItem['difficulty'],
  usageExplanation: string
): ExampleSentenceItem {
  return {
    sentence,
    tamilTranslation,
    difficulty,
    usageExplanation,
    grammarChecked: true,
    validationNote: 'Verified SIMPS AI bilingual sentence pair.',
  };
}

export const CURATED_BILINGUAL_LEXICON: CuratedBilingualLexiconEntry[] = [
  {
    word: 'bibliophile',
    pos: 'noun',
    phonetic: 'BIB-lee-uh-fyl',
    ipa: '/ˈbɪbliəfaɪl/',
    def: 'A person who collects or has a deep love and admiration for books.',
    tamil: 'புத்தகங்களை மிகவும் விரும்புபவர்.',
    tamilSimpleExplanation: 'நூல்களை ஆர்வத்துடன் வாசிப்பவரும், அன்புடன் சேகரிப்பவரும் புத்தகப் பிரியர் (bibliophile) எனப்படுவர்.',
    etymology: 'Formed from Ancient Greek "biblion" (book) + "philos" (loving, dear).',
    wordRoots: ['biblio- (book)', '-phile (lover of)'],
    prefixes: ['biblio-'],
    suffixes: ['-phile'],
    collocations: ['lifelong bibliophile', 'devoted bibliophile', 'quiet corner for a bibliophile'],
    commonMistakes: 'Do not confuse "bibliophile" with "bibliophobe" (one who fears or dislikes books) or literary critics who judge books professionally without collecting them.',
    wordFamily: [
      {
        form: 'bibliophilia',
        partOfSpeech: 'noun',
        meaning: 'Deep love of books and reading.',
        tamilMeaning: 'புத்தகங்களின் மீதான ஆழ்ந்த காதல்',
        example: 'Her bibliophilia filled every shelf in the house.',
      },
      {
        form: 'bibliophilic',
        partOfSpeech: 'adjective',
        meaning: 'Relating to or characteristic of a book lover.',
        tamilMeaning: 'புத்தக நேசம் சார்ந்த',
        example: 'He spent Sunday in a bibliophilic reverie inside the archive.',
      },
    ],
    examples: [
      ex(
        'As a devoted bibliophile, Ananya spends every Saturday afternoon exploring quiet secondhand bookshops.',
        'புத்தகங்களின் மீது ஆழ்ந்த அன்பு கொண்ட அனன்யா, ஒவ்வொரு சனிக்கிழமை மதியத்தையும் அமைதியான பழைய புத்தகக் கடைகளைச் சுற்றிப் பார்ப்பதில் கழிக்கிறாள்.',
        'intermediate',
        'Uses bibliophile as a countable noun describing someone fond of books and bookstores.'
      ),
      ex(
        'The bibliophile carefully catalogued every first-edition novel on her teakwood shelf.',
        'அந்தப் புத்தகப் பிரியர் தனது தேக்கு மர அலமாரியில் இருந்த ஒவ்வொரு முதல் பதிப்பு நாவலையும் மிகக் கவனமாகப் பட்டியலிட்டார்.',
        'intermediate',
        'Shows a collector’s care toward physical books.'
      ),
      ex(
        'Visiting the century-old library felt like stepping into paradise for any true bibliophile.',
        'நூற்றாண்டு பழமையான அந்த நூலகத்திற்குச் சென்றது, எந்தவொரு உண்மையான புத்தக நேசருக்கும் சொர்க்கத்திற்குள் நுழைந்தது போல் இருந்தது.',
        'easy',
        'Everyday narrative use emphasizing joy around books.'
      ),
    ],
    syns: ['bookworm', 'book-lover', 'avid reader', 'book collector'],
    ants: ['bibliophobe'],
    visualPlan: {
      visualConcept: 'A warm cozy person happily reading surrounded by sunlit bookshelves and stacks of hardcover books.',
      searchQueries: [
        'person enthusiastically reading books in library',
        'cozy reader holding book surrounded by bookshelf',
        'stacked hardcover books warm library reading',
      ],
      requiredVisualElements: ['books', 'person reading or cozy library shelves'],
      forbiddenVisualElements: [
        'insect',
        'silverfish',
        'bug',
        'larva',
        'pest',
        'beetle',
        'mildew',
        'worm',
        'cockroach',
      ],
      illustratorFamily: 'Language',
      svgTopic: 'books',
    },
  },
  {
    word: 'polyglot',
    pos: 'noun',
    phonetic: 'POL-ee-glot',
    ipa: '/ˈpɒlɪɡlɒt/',
    def: 'A person who knows, speaks, reads, or writes several languages with ease.',
    tamil: 'பல மொழிகள் அறிந்தவர்; பன்மொழிப் புலவர்.',
    tamilSimpleExplanation: 'தமிழ், ஆங்கிலம், பிரெஞ்சு எனப் பல மொழிகளில் சரளமாகப் பேசவும் எழுதவும் தெரிந்தவர்.',
    etymology: 'From Greek "polyglōttos" — "polys" (many) + "glōtta" (tongue, language).',
    wordRoots: ['poly- (many)', 'glot (tongue, language)'],
    prefixes: ['poly-'],
    suffixes: ['-glot'],
    collocations: ['gifted polyglot', 'fluent polyglot', 'polyglot translator'],
    commonMistakes: 'A "polyglot" speaks multiple languages; a "linguist" studies how languages work scientifically, even if they only speak one or two.',
    examples: [
      ex(
        'Because she grew up speaking Tamil, English, and Hindi while studying French, Kavya became a confident polyglot.',
        'தமிழ், ஆங்கிலம், இந்தி பேசி வளர்ந்து பிரெஞ்சு மொழியையும் கற்றதால், காவியா தன்னம்பிக்கையுள்ள பன்மொழிப் புலவராகத் திகழ்ந்தார்.',
        'intermediate',
        'Noun usage describing a multilingual individual.'
      ),
      ex(
        'At the international conference, the polyglot switched effortlessly from Japanese to Spanish during dinner.',
        'பன்னாட்டு மாநாட்டில், அந்தப் பன்மொழி அறிஞர் இரவு உணவின்போது ஜப்பானிய மொழியிலிருந்து ஸ்பானிஷ் மொழிக்குச் சிரமமின்றி மாறிப் பேசினார்.',
        'advanced',
        'Highlights switching naturally between distinct languages.'
      ),
      ex(
        'Our neighborhood bookstore is run by a friendly polyglot who greets every visitor in their mother tongue.',
        'எங்கள் பகுதிப் புத்தகக் கடையை நடத்தும் இனிமையான பன்மொழி அறிஞர், ஒவ்வொரு வாசகரையும் அவரவர் தாய்மொழியில் வரவேற்கிறார்.',
        'easy',
        'Accessible social example.'
      ),
    ],
    syns: ['multilingual speaker', 'linguist'],
    ants: ['monolingual'],
    visualPlan: {
      visualConcept: 'Speech bubbles carrying diverse world scripts around an engaged speaker or globe.',
      searchQueries: [
        'people conversing multicultural communication globe',
        'different language dictionaries stacked',
        'speech bubbles multilingual communication',
      ],
      requiredVisualElements: ['people communicating or language books or multilingual symbols'],
      forbiddenVisualElements: ['single blank wall', 'barcode', 'error icon'],
      illustratorFamily: 'Language',
      svgTopic: 'polyglot',
    },
  },
  {
    word: 'petrichor',
    pos: 'noun',
    phonetic: 'PET-ri-kor',
    ipa: '/ˈpɛtrɪkɔːr/',
    def: 'The pleasant, fresh earthy scent produced when rain falls on dry soil after warm weather.',
    tamil: 'மழைக்குப் பிறகு ஈரமான மண்ணிலிருந்து வீசும் இனிய மணம்.',
    tamilSimpleExplanation: 'கோடை வெப்பத்திற்குப் பிறகு முதல் மழைத்துளிகள் காய்ந்த மண்ணில் படும்போது எழும் இயற்கையான மண் வாசனை.',
    etymology: 'Coined in 1964 by CSIRO researchers Isabel Joy Bear and Richard G. Thomas from Greek "petra" (stone) + "ichor" (golden fluid of Greek myth).',
    wordRoots: ['petr- (rock, stone)', 'ichor (ethereal fluid)'],
    collocations: ['warm petrichor', 'scent of petrichor', 'summer petrichor'],
    commonMistakes: 'Petrichor specifically describes the earthy aroma when rain wets dry ground — not ocean spray or perfume.',
    examples: [
      ex(
        'We opened all the windows to breathe in the sweet petrichor rising from the thirsty garden soil.',
        'தாகத்துடன் இருந்த தோட்டத்து மண்ணிலிருந்து எழுந்த இனிய முதல் மழை மணத்தைச் சுவாசிக்க நாங்கள் எல்லா ஜன்னல்களையும் திறந்தோம்.',
        'intermediate',
        'Classic sensory usage connected to rain falling on dry garden earth.'
      ),
      ex(
        'After months of summer heat, the evening shower filled the courtyard with unforgettable petrichor.',
        'பல மாதக் கோடை வெயிலுக்குப் பிறகு பெய்த மாலை மழை, முற்றம் முழுவதும் மறக்க முடியாத மண் வாசனையைப் பரப்பியது.',
        'intermediate',
        'Natural everyday description.'
      ),
      ex(
        'Poets often mention petrichor because one gentle raindrop on dry dust evokes vivid childhood memories.',
        'காய்ந்த மண்ணில் விழும் ஒரு மழைத்துளி இளமைக்கால நினைவுகளை எழுப்புவதால், கவிஞர்கள் மழை மண் மணத்தை அடிக்கடி பாடுகிறார்கள்.',
        'advanced',
        'Connects sensory meaning with literary imagery.'
      ),
    ],
    syns: ['rain scent', 'earthy aroma', 'after-rain freshness'],
    ants: [],
    visualPlan: {
      visualConcept: 'Raindrops splashing onto dry warm earth and green leaves releasing gentle mist.',
      searchQueries: [
        'raindrops falling on dry soil wet leaves',
        'rain on earth garden droplets soil',
        'monsoon rain droplets splashing ground soil',
      ],
      requiredVisualElements: ['raindrops', 'soil or wet leaves or falling rain'],
      forbiddenVisualElements: ['ocean sunset', 'calm beach horizon', 'desert without rain', 'cruise ship', 'swimming pool'],
      illustratorFamily: 'Nature',
      svgTopic: 'weather',
    },
  },
  {
    word: 'acrophobia',
    pos: 'noun',
    phonetic: 'ak-ruh-FOH-bee-uh',
    ipa: '/ˌækrəˈfəʊbiə/',
    def: 'An intense, persistent fear of high places or great heights.',
    tamil: 'உயரமான இடங்களைப் பார்க்கும்போது ஏற்படும் அதீத அச்சம்.',
    tamilSimpleExplanation: 'மாடி, மலை உச்சி அல்லது உயரமான பாலத்தில் நிற்கும்போது தோன்றும் பயம் (உயர அச்சம்).',
    etymology: 'From Ancient Greek "akron" (peak, summit, edge) + "phobos" (fear, dread).',
    wordRoots: ['acro- (high, summit)', '-phobia (fear of)'],
    prefixes: ['acro-'],
    suffixes: ['-phobia'],
    collocations: ['mild acrophobia', 'overcome acrophobia', 'trigger acrophobia'],
    commonMistakes: 'Acrophobia is fear of heights; vertigo is the physical spinning dizziness you might feel while looking down.',
    examples: [
      ex(
        'Because of his acrophobia, Karthik gripped the handrail tightly while crossing the glass skybridge.',
        'உயர அச்சம் இருந்ததால், கண்ணாடி ஆகாயப் பாலத்தைக் கடக்கும்போது கார்த்திக் கைப்பிடியை இறுக்கமாகப் பிடித்துக்கொண்டார்.',
        'intermediate',
        'Shows realistic physical reaction to high elevation.'
      ),
      ex(
        'Even looking out from a tenth-floor balcony can trigger acrophobia for some visitors.',
        'பத்தாவது மாடி பால்கனியில் இருந்து கீழே பார்ப்பது கூட சிலருக்கு உயர பயத்தைத் தூண்டிவிடும்.',
        'easy',
        'Everyday architectural context.'
      ),
      ex(
        'Gradual practice helped Maya manage her acrophobia well enough to enjoy mountain cable cars.',
        'படிப்படியான பயிற்சி மாயாவின் உயர அச்சத்தைக் குறைத்து, மலைத் தொங்கு வண்டியில் பயணித்து மகிழ உதவியது.',
        'intermediate',
        'Demonstrates overcoming the phobia steadily.'
      ),
    ],
    syns: ['fear of heights', 'hypsiphobia'],
    ants: [],
    visualPlan: {
      visualConcept: 'Dramatic downward view from a high mountain cliff or tall balcony overlooking a deep valley.',
      searchQueries: [
        'high mountain cliff edge overlooking deep valley',
        'tall skyscraper glass observation deck looking down',
        'high suspension bridge canyon view',
      ],
      requiredVisualElements: ['height', 'cliff or tall building looking down'],
      forbiddenVisualElements: ['spider', 'crowd', 'underground cave', 'insect'],
      illustratorFamily: 'Emotions',
      svgTopic: 'acrophobia',
    },
  },
  {
    word: 'ephemeral',
    pos: 'adjective',
    phonetic: 'ih-FEM-er-uhl',
    ipa: '/ɪˈfɛmərəl/',
    def: 'Lasting for only a very short time; fleeting or temporary.',
    tamil: 'மிகக் குறுகிய காலம் மட்டுமே நீடிக்கும்.',
    tamilSimpleExplanation: 'பனித்துளி அல்லது வானவில் போலச் சிறிது நேரத்தில் தோன்றி மறைந்துவிடும் நிலையற்ற தன்மை.',
    etymology: 'From Ancient Greek "ephēmeros" ("lasting but a day"), from "epi-" (upon) + "hēmera" (day).',
    wordRoots: ['epi- (for, upon)', 'hemera (day)'],
    collocations: ['ephemeral beauty', 'ephemeral nature', 'ephemeral moment'],
    commonMistakes: 'Do not confuse "ephemeral" (lasting a very short time) with "ethereal" (delicate and heavenly).',
    examples: [
      ex(
        'Morning dew on banana leaves is ephemeral, shimmering for an hour before vanishing in the sun.',
        'வாழை இலைகளில் உள்ள காலைப் பனி மிகக் குறுகிய நேரம் மட்டுமே நீடிக்கும்; வெயில் வந்ததும் மினுமினுத்து மறைந்துவிடும்.',
        'intermediate',
        'Uses an image from nature to show brief duration.'
      ),
      ex(
        'Cherry blossoms draw crowds precisely because their pink bloom is so ephemeral.',
        'செர்ரி மலர்களின் இளஞ்சிவப்பு அழகு சில நாட்களே நீடிக்கும் நிலையற்ற தன்மை கொண்டதால் தான் மக்கள் ஆவலோடு கூடுகிறார்கள்.',
        'intermediate',
        'Classic literary and natural usage.'
      ),
      ex(
        'Online trends are often ephemeral, trending brightly for two days and disappearing by Monday.',
        'இணையப் போக்குகள் பெரும்பாலும் குறுகிய காலமே நீடிப்பவை; இரண்டு நாட்கள் பிரபலமாகித் திங்கட்கிழமைக்குள் மறைந்துவிடும்.',
        'easy',
        'Modern digital-age example students relate to immediately.'
      ),
    ],
    syns: ['fleeting', 'transient', 'brief', 'momentary', 'short-lived'],
    ants: ['permanent', 'enduring', 'lasting', 'eternal'],
    visualPlan: {
      visualConcept: 'Falling cherry blossom petals, sand slipping through an hourglass, or morning dew evaporating.',
      searchQueries: [
        'cherry blossom petals falling sunlight',
        'hourglass sand flowing time passing',
        'morning dewdrop leaf sunrise',
      ],
      requiredVisualElements: ['hourglass or falling blossoms or vanishing dew'],
      forbiddenVisualElements: ['stone monument', 'brick fortress'],
      illustratorFamily: 'Science',
      svgTopic: 'ephemeral',
    },
  },
  {
    word: 'serene',
    pos: 'adjective',
    phonetic: 'suh-REEN',
    ipa: '/səˈriːn/',
    def: 'Deeply calm, peaceful, clear, and untroubled.',
    tamil: 'அமைதியான; மன அமைதியைத் தரும்.',
    tamilSimpleExplanation: 'சலசலப்போ பதற்றமோ இன்றித் தெளிவாகவும் அமைதியாகவும் இருக்கும் நிலை.',
    etymology: 'From Latin "serēnus" ("clear, calm, fair" — originally used of cloudless skies).',
    wordFamily: [
      {
        form: 'serenity',
        partOfSpeech: 'noun',
        meaning: 'State of being calm, peaceful, and untroubled.',
        tamilMeaning: 'மன அமைதி; சலனமற்ற நிலை',
        example: 'She admired the quiet serenity of the lotus pond.',
      },
      {
        form: 'serenely',
        partOfSpeech: 'adverb',
        meaning: 'In a calm, peaceful manner.',
        tamilMeaning: 'அமைதியுடன்; நிதானமாக',
        example: 'The boat glided serenely across the lagoon.',
      },
    ],
    collocations: ['serene smile', 'serene lake', 'serene atmosphere'],
    examples: [
      ex(
        'Before dawn, the mountain lake looked completely serene, mirroring every pine tree along its shore.',
        'விடியலுக்கு முன் அந்த மலை ஏரி முற்றிலும் அமைதியாகக் காட்சியளித்தது; கரையோரப் பைன் மரங்களைத் தெளிவாகப் பிரதிபலித்தது.',
        'intermediate',
        'Describes calm natural scenery.'
      ),
      ex(
        'Even during final exam week, Arun kept a serene smile and organized his notes steadily.',
        'இறுதித் தேர்வு வாரத்திலும் கூட, அருண் அமைதியான புன்னகையுடன் தன் குறிப்புகளை நிதானமாகத் தயார் செய்தார்.',
        'easy',
        'Shows serene describing calm human temperament.'
      ),
      ex(
        'Stepping into the temple courtyard brought a serene stillness after the noisy city street.',
        'இரைச்சலான நகரச் சாலையிலிருந்து கோவில் முற்றத்திற்குள் நுழைந்ததும் மன அமைதியைத் தரும் ஒரு பேரமைதி கிடைத்தது.',
        'intermediate',
        'Contrasts peaceful calm against noise.'
      ),
    ],
    syns: ['tranquil', 'peaceful', 'placid', 'calm', 'untroubled'],
    ants: ['chaotic', 'turbulent', 'anxious', 'agitated'],
    visualPlan: {
      visualConcept: 'Still glassy mountain lake at sunrise reflecting soft clouds with zero ripples.',
      searchQueries: [
        'calm mirror lake reflection mountain sunrise',
        'peaceful misty quiet water nature sunrise',
      ],
      requiredVisualElements: ['calm water lake', 'peaceful nature'],
      forbiddenVisualElements: ['storm', 'crowd', 'traffic', 'shouting'],
      illustratorFamily: 'Emotions',
      svgTopic: 'nature',
    },
  },
  {
    word: 'meticulous',
    pos: 'adjective',
    phonetic: 'muh-TIK-yoo-luhs',
    ipa: '/məˈtɪkjʊləs/',
    def: 'Showing extreme care and precision about every tiny detail; very thorough.',
    tamil: 'மிகவும் கவனமாகவும் நுணுக்கமாகவும் செயல்படும் தன்மை.',
    tamilSimpleExplanation: 'சிறிய விவரத்தைக் கூடத் தவறவிடாமல் மிகத் துல்லியமாகவும் ஒழுங்காகவும் செய்யும் பண்பு.',
    etymology: 'From Latin "meticulōsus" ("timid, fearful", from "metus" fear), shifting in modern English to positive painstaking care.',
    wordFamily: [
      {
        form: 'meticulously',
        partOfSpeech: 'adverb',
        meaning: 'With extreme attention to tiny details.',
        tamilMeaning: 'மிக நுணுக்கமாக; மிகக் கவனமாக',
        example: 'She meticulously proofread every line of the essay.',
      },
      {
        form: 'meticulousness',
        partOfSpeech: 'noun',
        meaning: 'The quality of paying close attention to detail.',
        tamilMeaning: 'நுணுக்கமான கவனம்',
        example: 'His meticulousness saved the team from costly errors.',
      },
    ],
    collocations: ['meticulous attention to detail', 'meticulous planning', 'meticulous craftsmanship'],
    commonMistakes: 'Meticulous carries a positive sense of careful accuracy—not obsessive anxiety.',
    examples: [
      ex(
        'The watchmaker was so meticulous that she inspected every tiny gear under a magnifying lamp.',
        'அந்தக் கடிகாரக் கலைஞர் மிகவும் நுணுக்கமாகச் செயல்பட்டதால், ஒவ்வொரு சிறிய சக்கரத்தையும் பூதக்கண்ணாடி விளக்கின் கீழ் சோதித்தார்.',
        'intermediate',
        'Highlights precision with miniature details.'
      ),
      ex(
        'Thanks to his meticulous lab notebook, every teammate could reproduce the experiment accurately.',
        'அவரது மிகக் கவனமான ஆய்வகக் குறிப்பேட்டால், குழுவிலுள்ள அனைவரும் அந்தச் சோதனையைத் துல்லியமாக மீண்டும் செய்ய முடிந்தது.',
        'advanced',
        'Academic/research context.'
      ),
      ex(
        'Before sending invitations, Meera did a meticulous check of every guest name and street spelling.',
        'அழைப்பிதழ்களை அனுப்புவதற்கு முன், மீரா ஒவ்வொரு விருந்தினரின் பெயரையும் முகவரி எழுத்துக்களையும் மிகவும் கவனமாகச் சரிபார்த்தார்.',
        'easy',
        'Practical everyday situation.'
      ),
    ],
    syns: ['thorough', 'precise', 'scrupulous', 'exacting', 'attentive'],
    ants: ['careless', 'sloppy', 'negligent', 'haphazard'],
    visualPlan: {
      visualConcept: 'A watchmaker or scientist inspecting delicate precision details through a magnifying lens.',
      searchQueries: [
        'watchmaker magnifying glass precision gears repair',
        'calligraphy pen fine detail desk work',
        'scientist inspecting precision details microscope',
      ],
      requiredVisualElements: ['magnifying lens or fine craft tools or precision inspection'],
      forbiddenVisualElements: ['messy junk', 'broken trash'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'meticulous',
    },
  },
  {
    word: 'astronomer',
    pos: 'noun',
    phonetic: 'uh-STRON-uh-mer',
    ipa: '/əˈstrɒnəmər/',
    def: 'A scientist who observes and studies stars, planets, moons, galaxies, and the universe.',
    tamil: 'வானியலாளர்; விண்மீன்கள் மற்றும் கோள்களை ஆராய்பவர்.',
    tamilSimpleExplanation: 'தொலைநோக்கி மற்றும் அறிவியல் கருவிகள் மூலம் நட்சத்திரங்கள், கிரகங்கள் மற்றும் விண்வெளியை ஆராயும் விஞ்ஞானி.',
    etymology: 'From Greek "astron" (star) + "nomos" (law, arranging), later shaped through Latin "astronomus".',
    wordRoots: ['astro- (star)', '-nom- (law, arrangement)'],
    wordFamily: [
      {
        form: 'astronomy',
        partOfSpeech: 'noun',
        meaning: 'The scientific study of celestial objects and space.',
        tamilMeaning: 'வானியல்',
        example: 'She fell in love with astronomy during an eclipse.',
      },
      {
        form: 'astronomical',
        partOfSpeech: 'adjective',
        meaning: 'Relating to astronomy, or unimaginably vast in scale.',
        tamilMeaning: 'வானியல் சார்ந்த; மிகப் பிரம்மாண்டமான',
        example: 'Distances between galaxies are truly astronomical.',
      },
    ],
    collocations: ['amateur astronomer', 'observatory astronomer', 'planetary astronomer'],
    commonMistakes: 'Never confuse "astronomer" (scientist of space) with "astrologer" (someone predicting horoscopes from star positions).',
    examples: [
      ex(
        'The astronomer calibrated the hilltop telescope hours before midnight to track Saturn’s icy rings.',
        'சனி கோளின் பனி வளையங்களைக் கண்காணிக்க, அந்த வானியலாளர் நள்ளிரவுக்கு முன்பே மலை உச்சித் தொலைநோக்கியைச் சீரமைத்தார்.',
        'intermediate',
        'Shows real scientific work at an observatory.'
      ),
      ex(
        'As an amateur astronomer, Dev sketches lunar craters from his rooftop every clear Friday night.',
        'ஆர்வமுள்ள வானியலாளரான தேவ், தெளிவான வெள்ளிக்கிழமை இரவுகளில் தன் மொட்டை மாடியில் இருந்து நிலவின் பள்ளங்களை வரைகிறார்.',
        'easy',
        'Distinguishes hobby observation.'
      ),
      ex(
        'Indian astronomer M. K. Vainu Bappu founded key modern observatories that inspire students today.',
        'இந்திய வானியலாளர் எம். கே. வைணு பாப்பு நிறுவிய நவீன வானாய்வகங்கள் இன்றும் மாணவர்களுக்கு ஊக்கமளிக்கின்றன.',
        'advanced',
        'Cultural/scientific factual context.'
      ),
    ],
    syns: ['astrophysicist', 'cosmologist', 'celestial observer'],
    ants: [],
    visualPlan: {
      visualConcept: 'Scientist looking through a telescope under a deep starry sky toward glowing planets.',
      searchQueries: [
        'person looking through telescope starry night sky',
        'observatory telescope dome milky way night',
      ],
      requiredVisualElements: ['telescope', 'stars or night sky observatory'],
      forbiddenVisualElements: ['horoscope zodiac wheel', 'tarot'],
      illustratorFamily: 'Science',
      svgTopic: 'astronomer',
    },
  },
  {
    word: 'philosophy',
    pos: 'noun',
    phonetic: 'fih-LOS-uh-fee',
    ipa: '/fɪˈlɒsəfi/',
    def: 'The study of fundamental questions about existence, knowledge, truth, values, and human reasoning.',
    tamil: 'மெய்யியல்; வாழ்க்கை மற்றும் அறிவின் அடிப்படைகளை ஆராயும் துறை.',
    tamilSimpleExplanation: 'நாம் யார், உண்மை என்றால் என்ன, எது அறம் போன்ற ஆழமான கேள்விகளைச் சிந்தித்து ஆராயும் அறிவுத் துறை.',
    etymology: 'From Ancient Greek "philosophia" — literally "love of wisdom" ("philos" loving + "sophia" wisdom).',
    wordRoots: ['philo- (love)', 'soph- (wisdom)'],
    wordFamily: [
      {
        form: 'philosopher',
        partOfSpeech: 'noun',
        meaning: 'A thinker who studies fundamental ideas about life and knowledge.',
        tamilMeaning: 'மெய்யியலாளர்; தத்துவஞானி',
        example: 'Thiruvalluvar is revered as a timeless poet-philosopher.',
      },
      {
        form: 'philosophical',
        partOfSpeech: 'adjective',
        meaning: 'Relating to deep inquiry, or calm in facing difficulties.',
        tamilMeaning: 'மெய்யியல் சார்ந்த; நிதானமான',
        example: 'They took a philosophical view after losing the close match.',
      },
    ],
    collocations: ['moral philosophy', 'personal philosophy', 'ancient philosophy'],
    examples: [
      ex(
        'Her college philosophy seminar began with a simple question: how do we know what is fair?',
        'அவரது கல்லூரி மெய்யியல் வகுப்பு, எது நியாயம் என்பதை நாம் எப்படி அறிகிறோம் என்ற எளிய கேள்வியுடன் தொடங்கியது.',
        'intermediate',
        'Academic study of reasoning and ethics.'
      ),
      ex(
        'My grandfather’s everyday philosophy is simple: listen patiently before speaking.',
        'என் தாத்தாவின் வாழ்க்கைத் தத்துவம் எளிமையானது: பேசுவதற்கு முன் பொறுமையாகக் கேளுங்கள்.',
        'easy',
        'Everyday sense meaning guiding personal principle.'
      ),
      ex(
        'Classical Tamil philosophy emphasizes harmony between inner virtue and public kindness.',
        'பழந்தமிழ் மெய்யியல் அக ஒழுக்கத்திற்கும் புற அன்பிற்கும் இடையிலான இணக்கத்தை வலியுறுத்துகிறது.',
        'advanced',
        'Bilingual cultural resonance.'
      ),
    ],
    syns: ['wisdom inquiry', 'worldview', 'ethics', 'metaphysics'],
    ants: [],
    visualPlan: {
      visualConcept: 'A contemplative thinker surrounded by warm lanterns, classical columns, and open books of wisdom.',
      searchQueries: [
        'classical library statues wisdom books thinking',
        'thoughtful student reading philosophy notebook',
      ],
      requiredVisualElements: ['thinking person or classical books/columns'],
      forbiddenVisualElements: ['cartoon brain explosion meme', 'neon casino'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'philosophy',
    },
  },
  {
    word: 'entomologist',
    pos: 'noun',
    phonetic: 'en-tuh-MOL-uh-jist',
    ipa: '/ˌɛntəˈmɒlədʒɪst/',
    def: 'A zoologist or scientist who studies insects, their behavior, life cycles, and ecosystems.',
    tamil: 'பூச்சியியலாளர்; பூச்சிகளை அறிவியல் முறையில் ஆராய்பவர்.',
    tamilSimpleExplanation: 'வண்ணத்துப்பூச்சி, தேனீ, வண்டு போன்ற பூச்சிகளின் வாழ்க்கை முறை மற்றும் சூழலியல் பங்கை ஆய்வு செய்யும் விஞ்ஞானி.',
    etymology: 'From Greek "entomon" (insect — literally "notched/segmented creature") + "-logist" (student/specialist of).',
    wordRoots: ['entom- (insect, segmented)', '-ologist (specialist)'],
    wordFamily: [
      {
        form: 'entomology',
        partOfSpeech: 'noun',
        meaning: 'The scientific study of insects.',
        tamilMeaning: 'பூச்சியியல்',
        example: 'Entomology plays a vital role in protecting pollinators and crops.',
      },
    ],
    collocations: ['field entomologist', 'agricultural entomologist'],
    commonMistakes: 'Do not confuse "entomology" (study of insects) with "etymology" (study of word origins)!',
    examples: [
      ex(
        'The field entomologist photographed the monarch butterfly quietly without disturbing its milkweed leaf.',
        'களப் பூச்சியியலாளர் அந்த வண்ணத்துப்பூச்சியின் இலைக்கு இடையூறு செய்யாமல் அமைதியாகப் புகைப்படம் எடுத்தார்.',
        'intermediate',
        'Shows gentle scientific observation of insects.'
      ),
      ex(
        'Farmers invited an entomologist to explain how ladybugs naturally protect vegetable gardens.',
        'பொன்வண்டுகள் எவ்வாறு இயற்கையாகத் தோட்டப் பயிர்களைப் பாதுகாக்கின்றன என்பதை விளக்க விவசாயிகள் ஒரு பூச்சியியலாளரை அழைத்தனர்.',
        'easy',
        'Practical agricultural benefit.'
      ),
      ex(
        'Students often mix up entomology with etymology until they remember that entomologists study butterflies and bees.',
        'பூச்சியியலாளர்கள் வண்ணத்துப்பூச்சிகளையும் தேனீக்களையும் ஆராய்கிறார்கள் என்பதை நினைவில் வைக்கும் வரை மாணவர்கள் "entomology" மற்றும் "etymology" சொற்களைக் குழப்பிக்கொள்வதுண்டு.',
        'advanced',
        'Directly teaches the common confusion!'
      ),
    ],
    syns: ['insect scientist', 'lepidopterist'],
    ants: [],
    visualPlan: {
      visualConcept: 'Field scientist holding a magnifying glass examining a colorful butterfly or beetle on a leaf.',
      searchQueries: [
        'scientist examining butterfly leaf magnifying glass',
        'entomologist studying insect nature field',
      ],
      requiredVisualElements: ['scientist or magnifying glass', 'butterfly or beetle insect'],
      forbiddenVisualElements: ['pest spray bottle', 'dirty garbage'],
      illustratorFamily: 'Science',
      svgTopic: 'entomologist',
    },
  },
  {
    word: 'elated',
    pos: 'adjective',
    phonetic: 'ih-LAY-tid',
    ipa: '/ɪˈleɪtɪd/',
    def: 'Extremely happy, proud, and filled with joyful excitement after success or wonderful news.',
    tamil: 'மிகுந்த மகிழ்ச்சியும் உற்சாகமும் அடைந்த.',
    tamilSimpleExplanation: 'நல்ல செய்தி அல்லது வெற்றியைக் கேட்டதும் உள்ளம் துள்ளிக் குதிக்கும் அளவிற்குப் பெருமகிழ்ச்சி அடைந்த நிலை.',
    etymology: 'From Latin "ēlātus" ("lifted up in spirit"), past participle of "efferre".',
    collocations: ['feel elated', 'elated crowd', 'elated smile'],
    examples: [
      ex(
        'The robotics team felt elated when their solar rover crossed the finish ramp cleanly.',
        'தங்கள் சூரிய சக்தி ஊர்தி இலக்கைச் சரியாகக் கடந்ததும் அந்த ரோபோட்டிக்ஸ் குழு மிகுந்த மகிழ்ச்சியும் உற்சாகமும் அடைந்தது.',
        'intermediate',
        'Celebratory happiness after hard work.'
      ),
      ex(
        'Grandmother looked elated as the whole family surprised her at the train station.',
        'குடும்பமே ரயில் நிலையத்தில் இன்ப அதிர்ச்சி கொடுத்தபோது பாட்டி பெருமகிழ்ச்சியுடன் காணப்பட்டார்.',
        'easy',
        'Warm family emotion.'
      ),
      ex(
        'Rather than boasting loudly, he stayed elated and thanked every teacher who mentored him.',
        'பெருமை பேசுவதை விட, அவர் உள்ளம் பூரித்துத் தனக்கு வழிகாட்டிய எல்லா ஆசிரியர்களுக்கும் நன்றி கூறினார்.',
        'advanced',
        'Nuanced joyful gratitude.'
      ),
    ],
    syns: ['ecstatic', 'overjoyed', 'thrilled', 'delighted', 'jubilant'],
    ants: ['dejected', 'crestfallen', 'despondent', 'gloomy'],
    visualPlan: {
      visualConcept: 'Radiant joyful celebration with confetti, raised arms, and warm sunlight.',
      searchQueries: [
        'happy smiling student celebrating achievement sunlight',
        'joyful friends celebrating confetti bright',
      ],
      requiredVisualElements: ['happy smiling celebration', 'bright uplifting energy'],
      forbiddenVisualElements: ['crying', 'gloomy rain', 'empty room'],
      illustratorFamily: 'Emotions',
      svgTopic: 'emotions',
    },
  },
  // Additional rich core & polysemous words for comprehensive offline & online quality
  {
    word: 'ubiquitous',
    pos: 'adjective',
    phonetic: 'yoo-BIK-wi-tuhs',
    ipa: '/juːˈbɪkwɪtəs/',
    def: 'Present, appearing, or found everywhere at the same time.',
    tamil: 'எங்கும் காணப்படும்; எங்கும் நிறைந்த.',
    tamilSimpleExplanation: 'ஒரு நகரம் அல்லது உலகம் முழுவதும் எல்லா இடங்களிலும் சாதாரணமாகக் காணப்படும் நிலை.',
    etymology: 'From Modern Latin "ubīquitās" (Latin "ubīque" everywhere) + "-ous".',
    wordRoots: ['ubique (everywhere)'],
    examples: [
      ex('QR code payment stickers have become ubiquitous across small tea stalls and bookstores.', 'சிறிய தேநீர்க் கடைகள் முதல் புத்தகக் கடைகள் வரை கியூஆர் குறியீடு கட்டண ஸ்டிக்கர்கள் எங்கும் காணப்படுகின்றன.', 'easy', 'Everyday modern example.'),
      ex('Smartphones feel so ubiquitous today that it is hard to imagine travel without digital maps.', 'இன்று திறன்பேசிகள் எங்கும் நிறைந்திருப்பதால், டிஜிட்டல் வரைபடம் இல்லாத பயணத்தைக் கற்பனை செய்வது கடினமாக உள்ளது.', 'intermediate', 'Shows widespread presence.'),
      ex('Notice how the motif of water remains ubiquitous across classical Sangam poetry.', 'பழந்தமிழ் சங்க இலக்கியம் முழுவதும் நீரின் படிமம் எங்கும் நிறைந்திருப்பதைக் கவனியுங்கள்.', 'advanced', 'Academic literary usage.'),
    ],
    syns: ['omnipresent', 'pervasive', 'universal', 'widespread'],
    ants: ['rare', 'scarce', 'uncommon'],
    visualPlan: {
      visualConcept: 'Glowing connected landmarks and people carrying everyday devices across a bustling cityscape.',
      searchQueries: [
        'bustling city street pedestrians smartphones everywhere',
        'global connected city skyline',
        'sunlight shining across open valley clouds',
      ],
      requiredVisualElements: ['multiple instances across a wide scene'],
      forbiddenVisualElements: ['single isolated object'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'abstract',
    },
  },
  {
    word: 'resilient',
    pos: 'adjective',
    phonetic: 'ri-ZIL-yuhnt',
    ipa: '/rɪˈzɪljənt/',
    def: 'Able to recover strength, spirit, or original shape quickly after difficulties.',
    tamil: 'சவால்களிலிருந்து விரைவில் மீளும் திறனுள்ள.',
    tamilSimpleExplanation: 'தடைகளோ கஷ்டங்களோ வந்தாலும் உடையாமல் வளைந்து கொடுத்து மீண்டும் உறுதியாக எழுந்து நிற்கும் குணம்.',
    etymology: 'From Latin "resilīre" ("to leap back, recoil").',
    examples: [
      ex('Bamboo stays resilient in heavy monsoon winds by bending gracefully instead of snapping.', 'பலத்த பருவமழைக் காற்றிலும் மூங்கில் முறிந்து விடாமல் வளைந்து கொடுத்து மீளும் திறனுடன் நிற்கிறது.', 'intermediate', 'Physical & metaphorical elasticity.'),
      ex('Resilient learners treat tough spelling mistakes as helpful clues rather than reasons to quit.', 'மீள்திறன் கொண்ட மாணவர்கள் எழுத்துப் பிழைகளைத் தோல்வியாகப் பார்க்காமல் கற்றலுக்கான வழிகாட்டியாகப் பார்ப்பார்கள்.', 'easy', 'Learner mindset example.'),
      ex('Coastal mangrove forests build resilient shorelines that cushion villages against storm surges.', 'கடலோர அலையாத்திக் காடுகள் புயல் அலைகளிலிருந்து கிராமங்களைக் காக்கும் உறுதியான கரைகளை உருவாக்குகின்றன.', 'advanced', 'Ecological resilience.'),
    ],
    syns: ['adaptable', 'tough', 'buoyant', 'hardy', 'enduring'],
    ants: ['fragile', 'brittle', 'vulnerable'],
    visualPlan: {
      visualConcept: 'Green plant sprout growing bravely upward through cracked sunlit stone.',
      searchQueries: ['green plant sprout growing through crack rock', 'bamboo bending wind strength'],
      requiredVisualElements: ['plant sprouting through rock or resilient nature'],
      forbiddenVisualElements: ['broken glass'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'resilient',
    },
  },
  {
    word: 'benevolent',
    pos: 'adjective',
    phonetic: 'buh-NEV-uh-luhnt',
    ipa: '/bəˈnɛvələnt/',
    def: 'Well-meaning, kind-hearted, and genuinely desiring good for others.',
    tamil: 'பரோபகாரமுள்ள; நல்மனம் கொண்ட.',
    tamilSimpleExplanation: 'மற்றவர்களுக்கு நன்மை செய்ய வேண்டும் என்ற உயர்ந்த அன்பும் உதவும் மனமும் கொண்ட குணம்.',
    etymology: 'From Latin "bene" (well) + "volēns" (wishing).',
    wordRoots: ['bene- (good, well)', 'vol- (wish, will)'],
    examples: [
      ex('A benevolent neighbor left baskets of fresh mangoes at every doorstep on the street.', 'நல்மனம் கொண்ட அண்டை வீட்டார் தெருவிலுள்ள ஒவ்வொரு வீட்டு வாசலிலும் புதிய மாம்பழக் கூடைகளை வைத்தார்.', 'easy', 'Warm everyday generosity.'),
      ex('Under the benevolent guidance of her coach, the nervous sprinter found steady confidence.', 'பயிற்சியாளரின் அன்பான நல்வழிகாட்டுதலால், பதற்றத்துடன் இருந்த ஓட்டப்பந்தய வீரர் உறுதியான தன்னம்பிக்கையைப் பெற்றார்.', 'intermediate', 'Supportive mentorship.'),
      ex('Historians praise the benevolent civic trusts that funded free public libraries across small towns.', 'சிறு நகரங்களில் இலவசப் பொது நூலகங்களை அமைக்க உதவிய பரோபகார அறக்கட்டளைகளை வரலாற்றாசிரியர்கள் போற்றுகிறார்கள்.', 'advanced', 'Formal philanthropic usage.'),
    ],
    syns: ['kind', 'generous', 'compassionate', 'charitable', 'humane'],
    ants: ['malevolent', 'cruel', 'selfish'],
    visualPlan: {
      visualConcept: 'Warm helping hands offering support, warmth, and generous kindness.',
      searchQueries: ['helping hands community kindness sunlight', 'volunteers planting trees care'],
      requiredVisualElements: ['helping hands or caring gesture'],
      forbiddenVisualElements: ['anger', 'weapon'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'benevolent',
    },
  },
  {
    word: 'eloquent',
    pos: 'adjective',
    phonetic: 'EL-uh-kwuhnt',
    ipa: '/ˈɛləkwənt/',
    def: 'Fluent, expressive, and deeply persuasive in speaking or writing.',
    tamil: 'சொல்வளம் மிக்க; ஆற்றலோடு பேசும்.',
    tamilSimpleExplanation: 'தெளிவான சொற்களாலும் உணர்வுபூர்வமான நடையாலும் கேட்பவர்களின் மனதைத் தொடும் வகையில் பேசும் அல்லது எழுதும் திறன்.',
    etymology: 'From Latin "ēloqui" ("to speak out cleanly").',
    examples: [
      ex('Her eloquent speech about protecting riverbirds moved the entire school assembly to applause.', 'ஆற்றுப் பறவைகளைப் பாதுகாப்பது குறித்த அவரது சொல்வளம் மிக்க உரை பள்ளி மாணவர்கள் அனைவரையும் கரவொலி எழுப்பச் செய்தது.', 'intermediate', 'Public speaking eloquence.'),
      ex('Sometimes a quiet, eloquent photograph says more than ten pages of commentary.', 'சில நேரங்களில் பத்துப் பக்க விளக்கத்தை விட, ஆழமான ஒரு புகைப்படம் அதிகக் கருத்துகளைச் சொல்லிவிடும்.', 'advanced', 'Extended metaphorical use.'),
      ex('He wrote an eloquent thank-you letter to the librarian who recommended his favorite novel.', 'தனக்குப் பிடித்த நாவலைப் பரிந்துரைத்த நூலகருக்கு அவர் அழகான சொல்நயத்துடன் நன்றி கடிதம் எழுதினார்.', 'easy', 'Written eloquence.'),
    ],
    syns: ['articulate', 'expressive', 'fluent', 'persuasive'],
    ants: ['inarticulate', 'halting'],
    visualPlan: {
      visualConcept: 'Graceful speaker sharing clear glowing words from a stage or open notebook.',
      searchQueries: ['confident speaker stage lecture microphone', 'handwriting fountain pen poetry'],
      requiredVisualElements: ['speaker or expressive writing'],
      forbiddenVisualElements: ['mute sign'],
      illustratorFamily: 'Language',
      svgTopic: 'books',
    },
  },
  {
    word: 'bat',
    pos: 'noun',
    phonetic: 'bat',
    ipa: '/bæt/',
    def: 'A nocturnal flying mammal with leathery wings that navigates by echolocation.',
    tamil: 'வௌவால் (இரவில் பறக்கும் பாலூட்டி).',
    tamilSimpleExplanation: 'இரவில் பறந்து செல்லும் வௌவால் இதன் முதன்மைப் பொருள்; கிரிக்கெட் மட்டை (cricket bat) என்ற இரண்டாவது பொருளும் உள்ளது.',
    multipleMeanings: [
      { senseLabel: 'Animal sense (Noun)', partOfSpeech: 'noun', englishMeaning: 'A nocturnal flying mammal that navigates by echolocation.', tamilMeaning: 'வௌவால் (இரவில் பறக்கும் பாலூட்டி)', example: 'A fruit bat glided silently over the banyan tree at dusk.' },
      { senseLabel: 'Sports equipment (Noun)', partOfSpeech: 'noun', englishMeaning: 'A solid wooden club used for hitting a ball in cricket or baseball.', tamilMeaning: 'மட்டை (கிரிக்கெட் விளையாட்டு மட்டை)', example: 'He oiled his willow cricket bat before the weekend tournament.' },
      { senseLabel: 'Action (Verb)', partOfSpeech: 'verb', englishMeaning: 'To take a turn hitting the ball, or flutter eyelashes quickly.', tamilMeaning: 'மட்டையால் அடித்தல் / கண் இமைத்தல்', example: 'She stepped onto the pitch ready to bat calmly.' },
    ],
    etymology: 'Two unrelated origins merged in spelling: "bat" (mammal) from Scandinavian/Middle English "bakke"; "bat" (stick) from Old English "batt" (cudgel).',
    examples: [
      ex('As twilight settled over the mango orchard, a fruit bat swooped silently overhead.', 'மாந்தோப்பில் மாலை மயங்கத் தொடங்கியபோது, ஒரு பழ வௌவால் அமைதியாக மேலே பறந்து சென்றது.', 'easy', 'Animal noun sense.'),
      ex('She gripped her willow cricket bat firmly and watched the bowler’s wrist.', 'அவர் தனது கிரிக்கெட் மட்டையை உறுதியாகப் பிடித்துக்கொண்டு பந்துவீச்சாளரின் கையைக் கூர்ந்து கவனித்தார்.', 'easy', 'Sports equipment sense.'),
      ex('Our team chose to bat first on the dry pitch while morning clouds drifted past.', 'காலை மேகங்கள் நகர்ந்து கொண்டிருந்தபோது, எங்கள் அணி காய்ந்த ஆடுகளத்தில் முதலில் மட்டையாட முடிவு செய்தது.', 'intermediate', 'Verb sense in cricket.'),
    ],
    syns: ['club', 'racket', 'nocturnal mammal'],
    ants: [],
    visualPlan: {
      visualConcept: 'A wooden cricket bat resting beside a red ball on bright green turf (or flying nocturnal bat in twilight depending on sense).',
      searchQueries: ['cricket bat ball grass pitch', 'fruit bat flying twilight'],
      requiredVisualElements: ['cricket bat or flying bat mammal'],
      forbiddenVisualElements: ['metal hammer'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'linguistics',
    },
  },
  {
    word: 'bank',
    pos: 'noun',
    phonetic: 'bangk',
    ipa: '/bæŋk/',
    def: 'A licensed financial institution where people safely deposit, borrow, or manage money.',
    tamil: 'வங்கி (பணப் பரிவர்த்தனை நிறுவனம்).',
    tamilSimpleExplanation: 'பணம் சேமிக்கும் வங்கி இதன் முதன்மைப் பொருள்; ஆற்றங்கரை (river bank) என்ற மற்றொரு பொருளும் உள்ளது.',
    multipleMeanings: [
      { senseLabel: 'Finance (Noun)', partOfSpeech: 'noun', englishMeaning: 'A licensed institution that safeguards money and makes loans.', tamilMeaning: 'வங்கி', example: 'We visited the bank to open a student savings account.' },
      { senseLabel: 'Geography (Noun)', partOfSpeech: 'noun', englishMeaning: 'The raised earthen slope along the edge of a river or canal.', tamilMeaning: 'ஆற்றங்கரை / நதிக்கரை', example: 'Herons rested quietly along the shady river bank.' },
    ],
    etymology: 'Finance sense from Italian "banco" (moneychanger’s table); riverbank sense from Old Norse "bakki" (ridge/slope).',
    examples: [
      ex('Rohan opened his first student savings account at the local cooperative bank.', 'ரோஹன் உள்ளூர் கூட்டுறவு வங்கியில் தனது முதல் மாணவர் சேமிப்புக் கணக்கைத் தொடங்கினார்.', 'easy', 'Financial institution sense.'),
      ex('Tall reed grasses swayed gently along the muddy bank of the Kaveri River.', 'காவிரி ஆற்றின் ஈரமான கரையோரத்தில் உயரமான நாணல் புற்கள் மென்மையாக அசைந்தன.', 'intermediate', 'Riverbank geography sense.'),
      ex('You can bank on Priya whenever the team needs reliable research before Friday.', 'வெள்ளிக்கிழமைக்குள் நம்பகமான ஆய்வு தேவைப்படும்போதெல்லாம் நீங்கள் பிரியாவை நம்பி இருக்கலாம்.', 'advanced', 'Idiomatic phrasal verb usage ("depend on").'),
    ],
    syns: ['financial institution', 'shore', 'embankment', 'rely on'],
    ants: [],
    visualPlan: {
      visualConcept: 'Split visual between a welcoming stone bank building and a peaceful green riverbank.',
      searchQueries: ['peaceful river bank green trees water', 'classic bank building columns'],
      requiredVisualElements: ['riverbank or bank building'],
      forbiddenVisualElements: ['casino slot'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'linguistics',
    },
  },
  {
    word: 'run',
    pos: 'verb',
    phonetic: 'ruhn',
    ipa: '/rʌn/',
    def: 'Move at a speed faster than walking, never having both feet on the ground at once.',
    tamil: 'ஓடுதல்; வேகமாகச் செல்லுதல்.',
    tamilSimpleExplanation: 'கால்களால் வேகமாக ஓடுதல் இதன் அடிப்படைப் பொருள்; ஒரு தொழிலை நடத்துதல் (manage a business) மற்றும் இயந்திரத்தை இயக்குதல் (operate a machine) ஆகிய தனித்தனிப் பொருள்களும் இதற்கு உண்டு.',
    multipleMeanings: [
      { senseLabel: 'Physical movement (Verb)', partOfSpeech: 'verb', englishMeaning: 'Move quickly on foot faster than a walk.', tamilMeaning: 'வேகமாக ஓடுதல்', example: 'They run five miles along the beach track every morning.' },
      { senseLabel: 'Manage a business (Verb)', partOfSpeech: 'verb', englishMeaning: 'Be in charge of, manage, or direct a business, organization, or team.', tamilMeaning: 'நிறுவனம் அல்லது தொழிலை நிர்வகித்து நடத்துதல்', example: 'He runs a small neighborhood bakery with his sister.' },
      { senseLabel: 'Operate a machine (Verb)', partOfSpeech: 'verb', englishMeaning: 'Operate, execute, or cause a machine or computer program to function.', tamilMeaning: 'இயந்திரம் அல்லது மென்பொருளை இயக்குதல்', example: 'Run the diagnostic software before restarting the server.' },
      { senseLabel: 'Continuous stretch (Noun)', partOfSpeech: 'noun', englishMeaning: 'A continuous spell, journey, or sequence of events.', tamilMeaning: 'தொடர் ஓட்டம் / தொடர்ச்சி', example: 'The play enjoyed a successful six-month run.' },
    ],
    etymology: 'From Old English "rinnan" / "iernan" (to flow, run swiftly).',
    collocations: ['run fast', 'run a business', 'run software', 'in the long run'],
    examples: [
      ex('They run five miles around the lake before sunrise.', 'அவர்கள் சூரிய உதயத்திற்கு முன் ஏரியைச் சுற்றி ஐந்து மைல் ஓடுகிறார்கள்.', 'easy', 'Physical sprint/movement sense.'),
      ex('Meera runs a thriving independent bookstore in Madurai.', 'மீரா மதுரையில் ஒரு செழிப்பான சுயாதீன புத்தகக் கடையை நடத்தி வருகிறார்.', 'intermediate', 'Manage a business sense.'),
      ex('Let the technician run the engine test before signing off.', 'ஒப்புதல் அளிப்பதற்கு முன் தொழில்நுட்ப வல்லுநர் இயந்திரச் சோதனையை இயக்கட்டும்.', 'intermediate', 'Operate a machine sense.'),
    ],
    syns: ['sprint', 'dash', 'manage', 'direct', 'operate', 'execute'],
    ants: ['walk', 'halt', 'stop'],
    visualPlan: {
      visualConcept: 'Clear action representing movement, organization leadership, or operating machinery.',
      searchQueries: ['runner morning park', 'bakery owner shop'],
      requiredVisualElements: ['runner or operator'],
      forbiddenVisualElements: ['blurry clip art'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'linguistics',
    },
  },
  {
    word: 'light',
    pos: 'noun',
    phonetic: 'lyt',
    ipa: '/laɪt/',
    def: 'The natural agent or electromagnetic radiation that stimulates sight and makes things visible.',
    tamil: 'ஒளி; வெளிச்சம்.',
    tamilSimpleExplanation: 'பொருட்களைப் பார்க்க உதவும் வெளிச்சம் (பெயர்ச்சொல்); எடை குறைவான (அடைமொழி); விளக்கு ஏற்றுதல் (வினைச்சொல்).',
    multipleMeanings: [
      { senseLabel: 'Illumination (Noun)', partOfSpeech: 'noun', englishMeaning: 'Natural or artificial brightness that makes things visible.', tamilMeaning: 'ஒளி / வெளிச்சம்', example: 'Morning sunlight streamed through the tall library window.' },
      { senseLabel: 'Low weight (Adjective)', partOfSpeech: 'adjective', englishMeaning: 'Having little weight; easy to lift or carry.', tamilMeaning: 'எடை குறைவான; இலேசான', example: 'Pack a light suitcase for the short weekend train trip.' },
      { senseLabel: 'Ignite (Verb)', partOfSpeech: 'verb', englishMeaning: 'Make something start burning or illuminate an area.', tamilMeaning: 'பற்றவைத்தல் / ஒளிரச் செய்தல்', example: 'She used a match to light the brass oil lamp.' },
    ],
    etymology: 'From Old English "lēoht" (brightness; also "not heavy" from Proto-Germanic *lihtaz).',
    collocations: ['natural light', 'shed light on', 'light breeze', 'travel light'],
    examples: [
      ex('Warm golden light filled the courtyard after the rain stopped.', 'மழை நின்றதும் முற்றம் முழுவதும் வெதுவெதுப்பான பொன்னிற வெளிச்சம் நிரம்பியது.', 'easy', 'Illumination noun sense.'),
      ex('Carry a light backpack so walking uphill stays comfortable.', 'மலை ஏறும்போது எளிதாக இருக்க எடை குறைவான பையை எடுத்துச் செல்லுங்கள்.', 'easy', 'Low-weight adjective sense.'),
      ex('They lit clay lamps along the veranda at dusk.', 'அந்தி சாய்ந்ததும் தாழ்வாரத்தில் மண் விளக்குகளை ஏற்றினார்கள்.', 'intermediate', 'Ignite verb sense.'),
    ],
    syns: ['illumination', 'radiance', 'glow', 'lightweight', 'portable'],
    ants: ['darkness', 'shadow', 'heavy'],
    visualPlan: {
      visualConcept: 'Warm morning sunlight through glass windows or a lightweight feather.',
      searchQueries: ['warm sunlight window', 'feather light weight'],
      requiredVisualElements: ['sunbeam or lamp'],
      forbiddenVisualElements: ['neon strobe'],
      illustratorFamily: 'Science',
      svgTopic: 'science',
    },
  },
  {
    word: 'spring',
    pos: 'noun',
    phonetic: 'spring',
    ipa: '/sprɪŋ/',
    def: 'The season between winter and summer when vegetation begins to grow and blossom.',
    tamil: 'வசந்த காலம்; சுருள் வில்; நீரூற்று.',
    tamilSimpleExplanation: 'வசந்த காலம், உலோகச் சுருள் வில் (coil), மற்றும் இயற்கை நீரூற்று ஆகிய மூன்று தனித்தனிப் பொருள்களைக் குறிக்கும் சொல்.',
    multipleMeanings: [
      { senseLabel: 'Season (Noun)', partOfSpeech: 'noun', englishMeaning: 'The season after winter and before summer when trees bloom.', tamilMeaning: 'வசந்த காலம்', example: 'Fresh mango blossoms appear across orchards in spring.' },
      { senseLabel: 'Elastic coil (Noun)', partOfSpeech: 'noun', englishMeaning: 'A resilient spiral coil of metal that bounces back when pressed.', tamilMeaning: 'சுருள் வில் (உலோகக் சுருள்)', example: 'The watchmaker replaced the tiny steel spring inside the clock.' },
      { senseLabel: 'Water source (Noun)', partOfSpeech: 'noun', englishMeaning: 'A place where fresh underground water flows naturally to the surface.', tamilMeaning: 'நீரூற்று', example: 'Cold mineral water bubbled up from a mountain spring.' },
      { senseLabel: 'Leap suddenly (Verb)', partOfSpeech: 'verb', englishMeaning: 'Move or jump suddenly upward or forward.', tamilMeaning: 'திடீரெனத் துள்ளிக் குதித்தல்', example: 'The cat sprang smoothly onto the garden wall.' },
    ],
    etymology: 'From Old English "springan" (to leap, burst forth, rise up).',
    collocations: ['early spring', 'coil spring', 'natural spring', 'spring into action'],
    examples: [
      ex('Wildflowers cover the hillside meadows every spring.', 'ஒவ்வொரு வசந்த காலத்திலும் மலைச்சரிவுப் புல்வெளிகளில் காட்டுப் பூக்கள் பூத்துக் குலுங்கும்.', 'easy', 'Season sense.'),
      ex('A strong coil spring keeps the mechanical door latch closed.', 'உறுதியான சுருள் வில் கதவின் தாழ்ப்பாளை சரியாக மூடிய நிலையில் வைத்திருக்கிறது.', 'intermediate', 'Elastic coil sense.'),
      ex('Hikers refilled their bottles at a clear mountain spring.', 'மலையேற்றப் பயணிகள் தெளிந்த மலை நீரூற்றில் தங்கள் குடுவைகளை நிரப்பினர்.', 'intermediate', 'Water source sense.'),
    ],
    syns: ['blossom season', 'coil', 'water source', 'leap', 'bound'],
    ants: ['autumn', 'collapse'],
    visualPlan: {
      visualConcept: 'Blooming spring trees or a mountain spring.',
      searchQueries: ['spring blossoms meadow', 'mountain water spring'],
      requiredVisualElements: ['flowers or natural spring'],
      forbiddenVisualElements: ['clutter'],
      illustratorFamily: 'Nature',
      svgTopic: 'nature',
    },
  },
  {
    word: 'match',
    pos: 'noun',
    phonetic: 'mach',
    ipa: '/mætʃ/',
    def: 'A formal sports contest or game in which two teams or players compete against each other.',
    tamil: 'விளையாட்டுப் போட்டி; தீக்குச்சி; பொருத்தம்.',
    tamilSimpleExplanation: 'விளையாட்டுப் போட்டி, தீக்குச்சி, மற்றும் இரு பொருட்களின் பொருத்தம் எனச் சூழலுக்கு ஏற்பப் பொருள் மாறும்.',
    multipleMeanings: [
      { senseLabel: 'Sports contest (Noun)', partOfSpeech: 'noun', englishMeaning: 'A game or contest in which individuals or teams compete.', tamilMeaning: 'விளையாட்டுப் போட்டி', example: 'Our school won the district cricket match in the final over.' },
      { senseLabel: 'Fire stick (Noun)', partOfSpeech: 'noun', englishMeaning: 'A short slender piece of wood tipped with chemicals that ignite when struck.', tamilMeaning: 'தீக்குச்சி', example: 'Strike a wooden match carefully to light the stove.' },
      { senseLabel: 'Correspond well (Verb)', partOfSpeech: 'verb', englishMeaning: 'Be equal or harmonious with another item in pattern, color, or quality.', tamilMeaning: 'பொருந்தி இருத்தல்', example: 'Her deep indigo scarf matches the border of her notebook.' },
    ],
    etymology: 'Two Old English/French streams: "gemæcca" (companion/equal) and Old French "mesche" (wick of a candle).',
    collocations: ['cricket match', 'strike a match', 'perfect match'],
    examples: [
      ex('The tennis match lasted nearly three intense hours.', 'டென்னிஸ் போட்டி கிட்டத்தட்ட மூன்று விறுவிறுப்பான மணிநேரங்கள் நீடித்தது.', 'easy', 'Sports contest sense.'),
      ex('Always keep a box of dry matches ready during a power cut.', 'மின்சாரம் துண்டிக்கப்படும் நேரங்களில் உலர்ந்த தீக்குச்சிப் பெட்டியை அருகில் வைத்திருங்கள்.', 'easy', 'Fire stick sense.'),
      ex('Does this translation accurately match the author’s original tone?', 'இந்த மொழிபெயர்ப்பு ஆசிரியரின் மூல உணர்வுடன் துல்லியமாகப் பொருந்துகிறதா?', 'intermediate', 'Verb correspondence sense.'),
    ],
    syns: ['contest', 'tournament', 'fixture', 'equal', 'correspond'],
    ants: ['mismatch', 'clash'],
    visualPlan: {
      visualConcept: 'Sports scoreboard or wooden matchstick.',
      searchQueries: ['cricket match stadium', 'wooden match flame'],
      requiredVisualElements: ['match contest or matchstick'],
      forbiddenVisualElements: ['clutter'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'linguistics',
    },
  },
  {
    word: 'conscientious',
    pos: 'adjective',
    phonetic: 'kon-shee-EN-shuhs',
    ipa: '/ˌkɒnʃiˈɛnʃəs/',
    def: 'Guided by careful thought, thoroughness, and a strong wish to do one’s work or duty well and honestly.',
    tamil: 'மனசாட்சிப்படி நேர்மையுடனும் மிகுந்த பொறுப்புணர்வுடனும் செயல்படும்.',
    tamilSimpleExplanation: 'தன் கடமையையும் வேலையையும் அலட்சியமில்லாமல் கவனத்துடனும் நேர்மையுடனும் சிறப்பாகச் செய்யும் குணம்.',
    etymology: 'From Latin "conscientia" ("inner awareness, conscience", from "con-" together + "scīre" to know) + "-ous".',
    wordRoots: ['con- (together)', 'sci- (to know)', '-ous (full of)'],
    prefixes: ['con-'],
    suffixes: ['-ous'],
    wordFamily: [
      {
        form: 'conscientiously',
        partOfSpeech: 'adverb',
        meaning: 'In a thorough, responsible, and careful manner.',
        tamilMeaning: 'மிகுந்த பொறுப்புணர்வுடனும் கவனத்துடனும்',
        example: 'She conscientiously double-checked every laboratory measurement.',
      },
      {
        form: 'conscience',
        partOfSpeech: 'noun',
        meaning: 'An inner moral sense of right and wrong.',
        tamilMeaning: 'மனசாட்சி',
        example: 'He followed his conscience when returning the lost wallet.',
      },
    ],
    collocations: ['conscientious student', 'conscientious effort', 'conscientious approach'],
    commonMistakes: 'Do not confuse "conscientious" (diligent and responsible) with "conscious" (awake and aware). Also watch the spelling: c-o-n-s-c-i-e-n-t-i-o-u-s.',
    examples: [
      ex(
        'As a conscientious student, Divya organized her revision notes two weeks before the exam.',
        'மிகுந்த பொறுப்புணர்வுள்ள மாணவியான திவ்யா, தேர்வுக்கு இரண்டு வாரங்களுக்கு முன்பே தன் திருப்புதல் குறிப்புகளை ஒழுங்குபடுத்தினார்.',
        'intermediate',
        'Describes steady, dependable academic effort.'
      ),
      ex(
        'A conscientious editor reads every citation twice before approving an article.',
        'ஒரு நேர்மையான மற்றும் கவனமான பதிப்பாசிரியர் கட்டுரையை வெளியிடும் முன் ஒவ்வொரு மேற்கோளையும் இருமுறை சரிபார்ப்பார்.',
        'advanced',
        'Professional thoroughness.'
      ),
      ex(
        'Even small chores deserve conscientious care so teammates can rely on your work.',
        'குழுவினர் உங்கள் பணியை நம்பியிருக்க, சிறிய வேலைகளைக் கூட மிகுந்த பொறுப்புணர்வுடன் செய்ய வேண்டும்.',
        'easy',
        'Everyday teamwork value.'
      ),
    ],
    syns: ['diligent', 'thorough', 'scrupulous', 'attentive', 'responsible'],
    ants: ['careless', 'negligent', 'irresponsible'],
    visualPlan: {
      visualConcept: 'Focused student organizing neat study notes carefully beside an hourglass and lamp.',
      searchQueries: ['student carefully writing study checklist desk lamp', 'organized desk notebook pen'],
      requiredVisualElements: ['careful notebook study or checklist'],
      forbiddenVisualElements: ['messy desk', 'sleeping'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'meticulous',
    },
  },
  {
    word: 'ambiguous',
    pos: 'adjective',
    phonetic: 'am-BIG-yoo-uhs',
    ipa: '/æmˈbɪɡjuəs/',
    def: 'Open to more than one interpretation; unclear or having a double meaning.',
    tamil: 'இருபொருள்படும்; தெளிவற்ற; பலவிதமாகப் பொருள் கொள்ளக்கூடிய.',
    tamilSimpleExplanation: 'ஒரு சொல் அல்லது வாக்கியம் ஒரே நேரத்தில் ஒன்றுக்கு மேற்பட்ட அர்த்தங்களைத் தந்து குழப்பத்தை ஏற்படுத்தும்போது ambiguous எனப்படும்.',
    etymology: 'From Latin "ambiguitās" / "ambigere" ("to wander about, waver"), from "ambi-" (both ways) + "agere" (to drive).',
    wordRoots: ['ambi- (both ways)', 'agere (to drive / act)'],
    prefixes: ['ambi-'],
    suffixes: ['-ous'],
    collocations: ['ambiguous answer', 'deliberately ambiguous', 'grammatically ambiguous'],
    commonMistakes: 'Do not confuse "ambiguous" (unclear with multiple meanings) with "ambivalent" (having mixed, conflicting emotions toward something).',
    examples: [
      ex(
        'The sign at the fork in the trail was ambiguous, so the hikers checked their compass carefully.',
        'பாதைப் பிரிவில் இருந்த அறிவிப்புப் பலகை தெளிவற்றதாக இருந்ததால், மலையேறுபவர்கள் தங்கள் திசைகாட்டியைக் கவனமாகச் சரிபார்த்தனர்.',
        'intermediate',
        'Describes unclear direction open to two interpretations.'
      ),
      ex(
        'Legal contracts avoid ambiguous phrasing so every agreement remains unmistakable.',
        'சட்ட ஒப்பந்தங்கள் இருபொருள்படும் சொற்றொடர்களைத் தவிர்த்து தெளிவான நடையைக் கையாள்கின்றன.',
        'advanced',
        'Formal writing precision.'
      ),
      ex(
        'Her short reply sounded slightly ambiguous until she added a smiley note.',
        'அவள் புன்னகைக் குறிப்பைச் சேர்க்கும் வரை அவளுடைய குறுகிய பதில் சற்று இருபொருள்படுவதாகத் தோன்றியது.',
        'easy',
        'Everyday conversation nuance.'
      ),
    ],
    syns: ['unclear', 'vague', 'equivocal', 'cryptic', 'open-ended'],
    ants: ['clear', 'explicit', 'unambiguous', 'definite'],
    visualPlan: {
      visualConcept: 'A misty forest fork sign pointing in two directions beneath clouds suggesting two shapes at once.',
      searchQueries: ['forest trail fork two signs mist', 'crossroads signpost choice'],
      requiredVisualElements: ['crossroads or two-way signpost'],
      forbiddenVisualElements: ['traffic crash', 'warning poison'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'ambiguous',
    },
  },
  {
    word: 'melancholy',
    pos: 'noun',
    phonetic: 'MEL-uhn-kol-ee',
    ipa: '/ˈmɛlənkɒli/',
    def: 'A deep, quiet, thoughtful sadness or gentle pensive sorrow, often without one sharp cause.',
    tamil: 'ஆழ்ந்த சோக உணர்வு; அமைதியான மனவருத்தம்.',
    tamilSimpleExplanation: 'திடீர் கோபமோ அழுகையோ இன்றி, மனதிற்குள் அமைதியாகப் படரும் ஆழ்ந்த சோகமும் சிந்தனையும் melancholy எனப்படும்.',
    etymology: 'From Greek "melankholia" ("sadness"), literally "black bile" ("melas" black + "kholē" bile) from ancient Greek medical theory of humors.',
    wordRoots: ['melan- (black / dark)', 'chole (bile)'],
    prefixes: ['melan-'],
    suffixes: ['-y'],
    collocations: ['gentle melancholy', 'autumn melancholy', 'melancholy melody'],
    commonMistakes: 'Unlike "angry" or "panicked", melancholy describes a quiet, reflective, literary sadness; it functions as both a noun and an adjective.',
    examples: [
      ex(
        'A gentle sense of melancholy drifted across the empty classroom after graduation day.',
        'பட்டமளிப்பு நாளுக்குப் பிறகு காலியான வகுப்பறையில் ஒரு அமைதியான சோக உணர்வு படர்ந்தது.',
        'intermediate',
        'Poetic emotional noun usage.'
      ),
      ex(
        'The violin solo carried a melancholy tune that moved the entire audience.',
        'வயலின் தனி இசை, பார்வையாளர்கள் அனைவரையும் நெகிழவைக்கும் ஆழ்ந்த சோக மெட்டைத் தாங்கி வந்தது.',
        'easy',
        'Adjective use describing music.'
      ),
      ex(
        'Even in melancholy autumn poetry, golden leaves hint at quieter renewal.',
        'சோகம் கலந்த இலையுதிர்காலக் கவிதைகளில் கூட, பொன்னிற இலைகள் அமைதியான புதிய தொடக்கத்தை உணர்த்துகின்றன.',
        'advanced',
        'Literary register usage.'
      ),
    ],
    syns: ['wistfulness', 'sorrow', 'pensiveness', 'gloom'],
    ants: ['joy', 'elation', 'cheerfulness'],
    visualPlan: {
      visualConcept: 'Quiet rainy autumn window overlooking golden leaves and warm lamplight.',
      searchQueries: ['rainy window autumn leaves peaceful pensive', 'violin dusk window calm'],
      requiredVisualElements: ['rainy window or autumn leaves calm mood'],
      forbiddenVisualElements: ['violence', 'horror'],
      illustratorFamily: 'Emotions',
      svgTopic: 'emotions',
    },
  },
  {
    word: 'metaphor',
    pos: 'noun',
    phonetic: 'MET-uh-for',
    ipa: '/ˈmɛtəfɔːr/',
    def: 'A figure of speech that compares two different things directly by saying one thing IS another, without using "like" or "as".',
    tamil: 'உருவகம்; ஒன்றை மற்றொன்றாக நேரடியாக ஒப்பிட்டுக் கூறும் அணி.',
    tamilSimpleExplanation: '"Like" அல்லது "as" பயன்படுத்தாமல், "காலம் ஒரு திருடன்" அல்லது "மனம் ஒரு கடல்" என்பது போல ஒன்றை மற்றொன்றாக நேரடியாகக் கூறுவது.',
    etymology: 'From Greek "metaphora" ("carrying across, transfer"), from "meta-" (across) + "pherein" (to carry).',
    wordRoots: ['meta- (across, change)', 'pher- (to carry / bear)'],
    prefixes: ['meta-'],
    wordFamily: [
      {
        form: 'metaphorical',
        partOfSpeech: 'adjective',
        meaning: 'Used symbolically rather than literally.',
        tamilMeaning: 'உருவகப் பொருளிலான',
        example: 'She described the exam marathon in a metaphorical sense.',
      },
      {
        form: 'metaphorically',
        partOfSpeech: 'adverb',
        meaning: 'In a symbolic, non-literal manner.',
        tamilMeaning: 'உருவகமாக',
        example: 'Metaphorically speaking, patience is a quiet bridge.',
      },
    ],
    collocations: ['extended metaphor', 'vivid metaphor', 'mixed metaphor'],
    commonMistakes: 'A metaphor equates two things directly ("Time is a river"), whereas a simile uses "like" or "as" ("Time flows like a river").',
    examples: [
      ex(
        'Calling a busy classroom a beehive is an energetic metaphor everyone pictures right away.',
        'சுறுசுறுப்பான வகுப்பறையைத் தேன்கூடு என்று அழைப்பது அனைவருக்கும் உடனே புரியும் துடிப்பான உருவகமாகும்.',
        'easy',
        'Everyday classroom example showing direct comparison without "like" or "as".'
      ),
      ex(
        'In her poem, the lighthouse served as a metaphor for steady hope during uncertain storms.',
        'அவளுடைய கவிதையில், கலங்கரை விளக்கம் நிலையற்ற புயல்களிலும் தளராத நம்பிக்கையின் உருவகமாக அமைந்தது.',
        'intermediate',
        'Literary figurative noun usage.'
      ),
      ex(
        'Writers weave an extended metaphor across several paragraphs to deepen a story’s emotional echo.',
        'எழுத்தாளர்கள் கதையின் உணர்வு ஆழத்தைக் கூட்டப் பல பத்திகளிலும் ஒரு விரிவான உருவகத்தை இழையோடச் செய்கிறார்கள்.',
        'advanced',
        'Academic writing craft analysis.'
      ),
    ],
    syns: ['figure of speech', 'trope', 'analogy', 'allegory', 'symbol'],
    ants: ['literal statement', 'fact'],
    visualPlan: {
      visualConcept: 'Symbolic visual bridge linking two different ideas with glowing light.',
      searchQueries: ['fountain pen open poetry notebook sunlight', 'symbolic bridge light art'],
      requiredVisualElements: ['poetry notebook or symbolic comparison'],
      forbiddenVisualElements: ['spreadsheet', 'calculator'],
      illustratorFamily: 'Linguistics',
      svgTopic: 'metaphor',
    },
  },
  {
    word: 'serendipity',
    pos: 'noun',
    phonetic: 'ser-uhn-DIP-uh-tee',
    ipa: '/ˌsɛrənˈdɪpɪti/',
    def: 'The pleasant occurrence of discovering valuable or joyful things unexpectedly by happy chance.',
    tamil: 'தற்செயலாகக் கிடைக்கும் இனிய நல்வாய்ப்பு.',
    tamilSimpleExplanation: 'நாம் தேடிக் கொண்டிருக்காத நேரத்தில் எதிர்பாராமல் கிடைக்கும் மகிழ்ச்சியான நல்ல சந்திப்பு அல்லது கண்டுபிடிப்பு.',
    etymology: 'Coined by Horace Walpole in 1754 from "Serendip" (an old Persian name for Sri Lanka) in the tale "The Three Princes of Serendip".',
    wordRoots: ['Serendip (old name for Sri Lanka)'],
    wordFamily: [
      {
        form: 'serendipitous',
        partOfSpeech: 'adjective',
        meaning: 'Occurring or discovered by fortunate accident.',
        tamilMeaning: 'தற்செயலான நல்வாய்ப்பு சார்ந்த',
        example: 'They enjoyed a serendipitous reunion at the bookshop.',
      },
      {
        form: 'serendipitously',
        partOfSpeech: 'adverb',
        meaning: 'In a lucky, unplanned way.',
        tamilMeaning: 'எதிர்பாராத நல்வாய்ப்பால்',
        example: 'She serendipitously found the exact reference map inside an attic box.',
      },
    ],
    collocations: ['pure serendipity', 'moment of serendipity', 'happy serendipity'],
    commonMistakes: 'Do not use "serendipity" for ordinary planned success or bad accidents; it applies specifically to welcome surprises discovered by chance.',
    examples: [
      ex(
        'Finding a rare out-of-print comic on the lowest shelf was pure serendipity.',
        'அடிப்பகுதி அலமாரியில் அரிய பழைய படக்கதைப் புத்தகம் கிடைத்தது உண்மையிலேயே எதிர்பாராத நல்வாய்ப்பாகும்.',
        'easy',
        'Everyday fortunate discovery.'
      ),
      ex(
        'Scientists trace penicillin’s breakthrough to observant serendipity inside Alexander Fleming’s laboratory.',
        'அலெக்சாண்டர் ஃபிளெமிங்கின் ஆய்வகத்தில் ஏற்பட்ட கூர்மையான தற்செயல் கண்டுபிடிப்பே பென்சிலினின் வெற்றிக்கு வழிவகுத்தது.',
        'intermediate',
        'Real scientific discovery example.'
      ),
      ex(
        'Their serendipity began when a sudden rainstorm led both travelers into the same quiet tea stall.',
        'திடீர் மழையால் இரு பயணிகளும் ஒரே அமைதியான தேநீர்க்கடையில் ஒதுங்கியபோது அவர்களின் இனிய தற்செயல் சந்திப்பு தொடங்கியது.',
        'advanced',
        'Narrative storytelling context.'
      ),
    ],
    syns: ['happy accident', 'fortuity', 'providence', 'good fortune'],
    ants: ['misfortune', 'calamity', 'mishap'],
    visualPlan: {
      visualConcept: 'Unexpectedly discovering a hidden sunlit garden while following an old compass map.',
      searchQueries: ['hidden garden compass discovery twilight', 'happy chance surprise sunbeam'],
      requiredVisualElements: ['unexpected joyful discovery scene'],
      forbiddenVisualElements: ['traffic collision', 'storm wreckage'],
      illustratorFamily: 'Emotions',
      svgTopic: 'serendipity',
    },
  },
  {
    word: 'courage',
    pos: 'noun',
    phonetic: 'KUR-ij',
    ipa: '/ˈkʌrɪdʒ/',
    def: 'Mental or moral strength to face fear, danger, or difficulty bravely and do what is right.',
    tamil: 'தைரியம்; அச்சமின்றித் துணிந்து செயல்படும் மனவலிமை.',
    tamilSimpleExplanation: 'பயம் அல்லது சிரமம் இருந்தாலும் தயங்காமல் நல்லதையும் சரியானதையும் துணிச்சலோடு செய்யும் உள்ள உறுதி.',
    etymology: 'From Old French "corage" ("heart, innermost feelings"), from Latin "cor" ("heart").',
    wordRoots: ['cor- (heart)'],
    wordFamily: [
      {
        form: 'courageous',
        partOfSpeech: 'adjective',
        meaning: 'Brave and resolute in facing fear or hardship.',
        tamilMeaning: 'துணிச்சலான; வீரமுள்ள',
        example: 'It took a courageous voice to defend the younger student.',
      },
      {
        form: 'encourage',
        partOfSpeech: 'verb',
        meaning: 'To give someone confidence, hope, and support.',
        tamilMeaning: 'ஊக்கப்படுத்துதல்',
        example: 'Good mentors encourage learners after difficult tests.',
      },
    ],
    collocations: ['moral courage', 'gather courage', 'courage of conviction'],
    commonMistakes: 'Courage does not mean feeling zero fear; it means choosing to act thoughtfully even when fear is present.',
    examples: [
      ex(
        'Standing up on stage for her first Tamil speech required real courage.',
        'தன் முதல் தமிழ் உரைக்காக மேடையில் ஏறி நின்றதற்கு உண்மையான தைரியம் தேவைப்பட்டது.',
        'easy',
        'Relatable school confidence moment.'
      ),
      ex(
        'Rescuers showed extraordinary courage while guiding families across the flooded bridge.',
        'வெள்ளம் சூழ்ந்த பாலத்தைக் கடக்கக் குடும்பங்களுக்கு உதவிய மீட்பர்கள் அளப்பரிய துணிச்சலைக் காட்டினர்.',
        'intermediate',
        'Physical bravery in action.'
      ),
      ex(
        'Speaking honestly when the room stays silent is one of the quietest forms of moral courage.',
        'அனைவரும் அமைதியாக இருக்கும்போது நேர்மையாகப் பேசுவது அறத்துணிவின் மிக அமைதியான வடிவமாகும்.',
        'advanced',
        'Ethical / moral courage sense.'
      ),
    ],
    syns: ['bravery', 'valor', 'nerve', 'boldness', 'grit'],
    ants: ['cowardice', 'timidity', 'fearfulness'],
    visualPlan: {
      visualConcept: 'Lone climber standing bravely on a sunlit mountain ridge facing a vast sunrise horizon.',
      searchQueries: ['determined climber mountain sunrise resolve', 'brave hiker summit horizon'],
      requiredVisualElements: ['upright brave posture', 'mountain ridge or sunrise'],
      forbiddenVisualElements: ['defeat', 'darkness'],
      illustratorFamily: 'Emotions',
      svgTopic: 'courage',
    },
  },
  {
    word: 'fragile',
    pos: 'adjective',
    phonetic: 'FRAJ-uhl',
    ipa: '/ˈfrædʒaɪl/',
    def: 'Easily broken, cracked, shattered, or damaged; delicate and needing gentle care.',
    tamil: 'எளிதில் உடையக்கூடிய; மென்மையான.',
    tamilSimpleExplanation: 'சிறு அதிர்ச்சியிலோ அழுத்தத்திலோ உடனே உடைந்துவிடும் அல்லது சேதமடையும் மென்மையான தன்மை.',
    etymology: 'From Latin "fragilis" ("easily broken"), from "frangere" ("to break", same root as "fraction" and "fracture").',
    wordRoots: ['frag- (break)'],
    wordFamily: [
      {
        form: 'fragility',
        partOfSpeech: 'noun',
        meaning: 'The quality of being delicate and easily damaged.',
        tamilMeaning: 'உடையக்கூடிய மென்மைத் தன்மை',
        example: 'Scientists highlighted the fragility of coral reefs.',
      },
      {
        form: 'fragilely',
        partOfSpeech: 'adverb',
        meaning: 'In a delicate or easily broken manner.',
        tamilMeaning: 'மென்மையாக',
        example: 'Frost rested fragilely on the morning windowpane.',
      },
    ],
    collocations: ['fragile glass', 'fragile ecosystem', 'fragile peace'],
    commonMistakes: 'Note two distinct pronunciations: American English says "FRAJ-uhl", while British English often says "FRAJ-yl". Both are standard.',
    examples: [
      ex(
        'Pack each fragile clay lamp inside soft newspaper before closing the wooden crate.',
        'மரப்பெட்டியை மூடுவதற்கு முன் எளிதில் உடையக்கூடிய ஒவ்வொரு மண் அகல் விளக்கையும் மென்மையான தாளில் சுற்றி வையுங்கள்.',
        'easy',
        'Literal physical fragility.'
      ),
      ex(
        'Fresh butterfly wings look fragile, yet they carry monarchs thousands of miles across continents.',
        'புதிய வண்ணத்துப்பூச்சி சிறகுகள் மென்மையாகத் தோன்றினாலும், அவை பல்லாயிரம் மைல்கள் தாண்டிப் பறக்க உதவுகின்றன.',
        'intermediate',
        'Natural contrast example.'
      ),
      ex(
        'Highland wetland ecosystems are fragile, responding sharply to even small shifts in rainfall.',
        'மலைப்பகுதி ஈரநிலச் சூழல் மிகவும் மென்மையானது; மழையளவில் ஏற்படும் சிறிய மாற்றத்திற்குக் கூட விரைவில் பாதிக்கப்படும்.',
        'advanced',
        'Ecological/metaphorical sense.'
      ),
    ],
    syns: ['delicate', 'brittle', 'frail', 'breakable'],
    ants: ['sturdy', 'durable', 'resilient', 'tough'],
    visualPlan: {
      visualConcept: 'Delicate hand-blown thin glass vase resting gently on soft linen beside protective tissue paper.',
      searchQueries: ['delicate crystal glass vase soft linen', 'fragile thin glass window sunlight'],
      requiredVisualElements: ['thin delicate glass or porcelain'],
      forbiddenVisualElements: ['heavy anvil', 'steel hammer'],
      illustratorFamily: 'Nature',
      svgTopic: 'fragile',
    },
  },
  {
    word: 'wander',
    pos: 'verb',
    phonetic: 'WON-der',
    ipa: '/ˈwɒndər/',
    def: 'To walk or travel slowly around in an unhurried way without a fixed destination or strict route.',
    tamil: 'இலக்கின்றி உலாவுதல்; மெல்லச் சுற்றித் திரிதல்.',
    tamilSimpleExplanation: 'அவசரமோ குறிப்பிட்ட திட்டமோ இல்லாமல், இயற்கையை ரசித்தபடி மெதுவாக நடந்து சுற்றிப் பார்த்தல்.',
    etymology: 'From Old English "wandrian" ("to move about, roam, stray"), closely linked to "wind" (to turn or curve).',
    wordFamily: [
      {
        form: 'wanderer',
        partOfSpeech: 'noun',
        meaning: 'A person who travels leisurely from place to place.',
        tamilMeaning: 'சுற்றித் திரியும் பயணி',
        example: 'An inquisitive wanderer sketched every temple doorway she passed.',
      },
      {
        form: 'wandering',
        partOfSpeech: 'adjective',
        meaning: 'Moving gently from place to place without a fixed course.',
        tamilMeaning: 'உலாவும்; திசை மாறிச் செல்லும்',
        example: 'She paused to refocus her wandering attention on the book.',
      },
    ],
    collocations: ['wander through', 'wander aimlessly', 'mind begins to wander'],
    commonMistakes: 'Carefully distinguish "wander" (/ˈwɒndər/, walk slowly) from "wonder" (/ˈwʌndər/, feel curious or amazed)!',
    examples: [
      ex(
        'Every Sunday morning, we wander quietly through the botanical garden listening to sunbirds.',
        'ஒவ்வொரு ஞாயிற்றுக்கிழமை காலையிலும் நாங்கள் தேன்சிட்டுகளின் ஓசையைக் கேட்டபடி தாவரவியல் பூங்காவில் அமைதியாக உலாவுவோம்.',
        'easy',
        'Unhurried outdoor walk.'
      ),
      ex(
        'Tourists often put away their phones and wander along old lantern-lit alleys after dusk.',
        'சுற்றுலாப் பயணிகள் மாலை நேரத்திற்குப் பிறகு கைபேசிகளை ஒதுக்கி வைத்துவிட்டு விளக்கொளி வீசும் பழைய தெருக்களில் உலாவுவார்கள்.',
        'intermediate',
        'Travel & exploration.'
      ),
      ex(
        'Whenever long lectures lose vivid examples, even keen minds can start to wander.',
        'நீண்ட உரைகளில் சுவையான எடுத்துக்காட்டுகள் இல்லாவிட்டால், ஆர்வமுள்ள மனமும் திசை மாறிச் சிந்திக்கத் தொடங்கிவிடும்.',
        'advanced',
        'Figurative use meaning attention drifting.'
      ),
    ],
    syns: ['roam', 'stroll', 'meander', 'ramble', 'drift'],
    ants: ['hurry', 'sprint', 'march', 'dash'],
    visualPlan: {
      visualConcept: 'Calm traveler walking unhurriedly along a sun-dappled forest path.',
      searchQueries: ['traveler walking quiet sunlit forest trail', 'person strolling peaceful path nature'],
      requiredVisualElements: ['quiet path or traveler exploring'],
      forbiddenVisualElements: ['highway traffic jam', 'crowd running'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'wander',
    },
  },
  {
    word: 'reluctant',
    pos: 'adjective',
    phonetic: 'ri-LUK-tuhnt',
    ipa: '/rɪˈlʌktənt/',
    def: 'Unwilling and hesitant to do something, often feeling doubtful or needing persuasion.',
    tamil: 'தயக்கமுள்ள; விருப்பமில்லாமல் பின்வாங்கும்.',
    tamilSimpleExplanation: 'ஒரு செயலைச் செய்ய மனம் இசையாமல் தயங்குவதும், சிறிது ஊக்கம் தேவைப்படும் மனநிலையும்.',
    etymology: 'From Latin "reluctāns" ("struggling against"), from "re-" (back) + "luctārī" ("to wrestle, struggle").',
    wordRoots: ['re- (back, against)', 'luct- (struggle)'],
    wordFamily: [
      {
        form: 'reluctance',
        partOfSpeech: 'noun',
        meaning: 'Unwillingness or hesitation to act.',
        tamilMeaning: 'தயக்கம்; விருப்பமின்மை',
        example: 'She agreed with understandable reluctance.',
      },
      {
        form: 'reluctantly',
        partOfSpeech: 'adverb',
        meaning: 'With visible hesitation or unwillingness.',
        tamilMeaning: 'தயக்கத்துடன்',
        example: 'He reluctantly closed the fascinating novel at midnight.',
      },
    ],
    collocations: ['reluctant to admit', 'reluctant hero', 'initially reluctant'],
    commonMistakes: 'Follow "reluctant" with an infinitive verb using "to" ("reluctant to speak"), not "-ing" ("reluctant speaking").',
    examples: [
      ex(
        'At first, the shy puppy was reluctant to step onto the wet grass outside.',
        'தொடக்கத்தில் அந்தக் கூச்ச சுபாவமுள்ள நாய்க்குட்டி ஈரமான புல்லில் கால் வைக்கத் தயங்கியது.',
        'easy',
        'Simple reluctance before something unfamiliar.'
      ),
      ex(
        'Many new speakers feel reluctant to ask questions in class until teachers warmly welcome mistakes.',
        'ஆசிரியர்கள் தவறுகளை அன்புடன் வரவேற்கும் வரை பல புதிய மாணவர்கள் வகுப்பில் கேள்வி கேட்கத் தயங்குகிறார்கள்.',
        'intermediate',
        'Educational classroom context ("reluctant to + verb").'
      ),
      ex(
        'Even the reluctant witness eventually stepped forward once reassured of complete fairness.',
        'முழுமையான நியாயம் கிடைக்கும் என்ற உறுதி கிடைத்ததும் தயங்கிக்கொண்டிருந்த சாட்சியும் முன்வந்து பேசினார்.',
        'advanced',
        'Formal narrative usage.'
      ),
    ],
    syns: ['hesitant', 'unwilling', 'disinclined', 'loath', 'tentative'],
    ants: ['eager', 'enthusiastic', 'willing', 'keen'],
    visualPlan: {
      visualConcept: 'Shy student pausing thoughtfully at an open doorway before stepping forward.',
      searchQueries: ['shy student hesitating doorway stage', 'person pausing thoughtfully door'],
      requiredVisualElements: ['hesitant pause or thoughtful expression'],
      forbiddenVisualElements: ['angry fight'],
      illustratorFamily: 'Emotions',
      svgTopic: 'emotions',
    },
  },
  {
    word: 'creative',
    pos: 'adjective',
    phonetic: 'kree-AY-tiv',
    ipa: '/kriˈeɪtɪv/',
    def: 'Using imagination and original ideas to make, design, or express something new.',
    tamil: 'படைப்பாற்றல் மிக்க; புதிய மற்றும் தனித்துவமான யோசனைகளை உருவாக்கும்.',
    tamilSimpleExplanation: 'மற்றவர்களைப் போலச் செய்யாமல், கற்பனையோடு புதிய சிந்தனை, கலை அல்லது தீர்வுகளை உருவாக்கும் திறன் கொண்ட.',
    multipleMeanings: [
      {
        senseLabel: 'General quality (Adjective)',
        partOfSpeech: 'adjective',
        englishMeaning: 'Using imagination and original ideas to make, design, or express something new.',
        tamilMeaning: 'படைப்பாற்றல் மிக்க; புதிய யோசனைகளை உருவாக்கும் திறன் கொண்ட',
        example: 'She proposed a creative solution to organize our school science fair.',
      },
      {
        senseLabel: 'Advertising & media role (Noun)',
        partOfSpeech: 'noun',
        englishMeaning: 'A person who works professionally generating original artwork, copy, or campaigns in advertising or media.',
        tamilMeaning: 'விளம்பரம் அல்லது ஊடகத் துறையில் படைப்புகளை உருவாக்கும் கலைஞர்',
        example: 'Two agency creatives pitched the poster design.',
      },
    ],
    etymology: 'From Latin "creātīvus", from "creāre" ("to bring forth, produce, create").',
    wordRoots: ['cre- (make, grow, bring forth)', '-ative (tending to)'],
    prefixes: [],
    suffixes: ['-ive'],
    wordFamily: [
      {
        form: 'create',
        partOfSpeech: 'verb',
        meaning: 'To bring something new into existence.',
        tamilMeaning: 'உருவாக்குதல்',
        example: 'Students can create a bilingual glossary together.',
      },
      {
        form: 'creativity',
        partOfSpeech: 'noun',
        meaning: 'The ability to generate original and imaginative ideas.',
        tamilMeaning: 'படைப்பாற்றல்',
        example: 'Reading widely nurtures natural creativity.',
      },
      {
        form: 'creatively',
        partOfSpeech: 'adverb',
        meaning: 'In an imaginative, original way.',
        tamilMeaning: 'படைப்பாற்றலுடன்',
        example: 'They reused cardboard boxes creatively to build solar ovens.',
      },
    ],
    collocations: ['creative thinking', 'creative problem solving', 'creative writing'],
    commonMistakes: 'In everyday English, "creative" is almost always an adjective ("a creative artist", "creative ideas"). The noun meaning ("an advertising creative") is a specialized workplace term.',
    examples: [
      ex(
        'She came up with a creative design that turned empty glass jars into glowing garden lanterns.',
        'காலி கண்ணாடி ஜாடிகளை ஒளிரும் தோட்ட விளக்குகளாக மாற்றும் படைப்பாற்றல் மிக்க வடிவமைப்பை அவள் உருவாக்கினாள்.',
        'easy',
        'Everyday adjective use describing imaginative making.'
      ),
      ex(
        'Creative problem-solving helps engineers build quieter, energy-saving schools.',
        'படைப்பாற்றல் மிக்க சிக்கல் தீர்க்கும் சிந்தனை, அமைதியான மற்றும் ஆற்றல் சேமிக்கும் பள்ளிகளைக் கட்டப் பொறியாளர்களுக்கு உதவுகிறது.',
        'intermediate',
        'Describes original thinking in problem solving.'
      ),
      ex(
        'Every student is capable of creative expression when given curiosity and room to experiment.',
        'ஆர்வமும் முயற்சி செய்வதற்கான வாய்ப்பும் கிடைக்கும்போது ஒவ்வொரு மாணவராலும் புதிய படைப்புகளை வெளிப்படுத்த முடியும்.',
        'advanced',
        'Broader educational usage.'
      ),
    ],
    syns: ['imaginative', 'inventive', 'original', 'innovative', 'resourceful'],
    ants: ['unimaginative', 'conventional', 'derivative'],
    visualPlan: {
      visualConcept: 'Sunlit artist workbench with colorful pencils, architectural sketches, origami, and a warm glowing lightbulb.',
      searchQueries: ['artist design desk sketchbooks colorful pencils glowing lightbulb', 'creative workspace sketches paintbrushes'],
      requiredVisualElements: ['sketches, art tools, or lightbulb representing original ideas'],
      forbiddenVisualElements: ['anime character portrait', 'corporate suit stock'],
      illustratorFamily: 'Human behaviour',
      svgTopic: 'creative',
    },
  },
];

export const TAMIL_LEXICON_MAP = new Map<string, CuratedBilingualLexiconEntry>(
  CURATED_BILINGUAL_LEXICON.map((entry) => [entry.word.toLowerCase(), entry])
);

