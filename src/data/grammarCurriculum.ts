export interface GrammarLessonItem {
  id: string;
  section: 'basic' | 'sentence' | 'tenses' | 'advanced';
  title: string;
  tamilTitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  formula?: string;
  englishExplanation: string;
  tamilExplanation: string;
  positiveForm?: string;
  negativeForm?: string;
  questionForm?: string;
  examples: string[];
  commonMistake: { wrong: string; right: string; reason: string };
  exercise: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export const GRAMMAR_CURRICULUM: GrammarLessonItem[] = [
  // BASIC GRAMMAR
  {
    id: 'parts-of-speech',
    section: 'basic',
    title: 'Parts of Speech (8 Core + Articles)',
    tamilTitle: 'சொற்களின் வகைகள்',
    level: 'Beginner',
    englishExplanation:
      'Every word in an English sentence has a grammatical job: nouns name, pronouns replace nouns, verbs show action or state, adjectives describe nouns, adverbs describe verbs/adjectives, prepositions show relationships, conjunctions join, and interjections express emotion.',
    tamilExplanation:
      'ஆங்கில வாக்கியத்தில் உள்ள ஒவ்வொரு சொல்லுக்கும் ஒரு இலக்கணப் பணி உண்டு: Noun (பெயர்ச்சொல்), Pronoun (பிரதிப்பெயர்ச்சொல்), Verb (வினைச்சொல்), Adjective (பெயரடை), Adverb (வினையடை), Preposition (முன்னிடைச்சொல்), Conjunction (இணைப்புச்சொல்), Interjection (வியப்பிடைச்சொல்).',
    examples: [
      'The curious student carefully read an interesting book.',
      'She smiled warmly because her friend arrived on time.',
      'Wow! That tall bridge crosses the wide river.',
    ],
    commonMistake: {
      wrong: 'She speaks English very good.',
      right: 'She speaks English very well.',
      reason: '"Good" is an adjective; "well" is the adverb needed to describe the verb "speaks".',
    },
    exercise: {
      question: 'In "The quick fox jumped gracefully," what part of speech is "gracefully"?',
      options: ['Adjective', 'Adverb', 'Preposition', 'Conjunction'],
      correctIndex: 1,
      explanation: '"Gracefully" describes how the fox jumped (a verb), so it is an adverb.',
    },
  },
  {
    id: 'articles',
    section: 'basic',
    title: 'Articles (a, an, the)',
    tamilTitle: 'சுட்டுச் சொற்கள் (a, an, the)',
    level: 'Beginner',
    formula: 'a + consonant sound | an + vowel sound | the + specific noun',
    englishExplanation:
      'Use "a" before consonant sounds ("a university"), "an" before vowel sounds ("an hour"), and "the" when referring to a specific or already-known noun.',
    tamilExplanation:
      'மெய்யொலிக்கு முன் "a", உயிரொலிக்கு முன் "an", குறிப்பிட்ட அல்லது ஏற்கனவே அறிந்த பெயர்ச்சொல்லுக்கு முன் "the" பயன்படுத்தப்படுகிறது.',
    examples: [
      'He waited for an hour outside the library.',
      'Meera bought a notebook and an umbrella.',
      'The sun rises in the east.',
    ],
    commonMistake: {
      wrong: 'She is an university student.',
      right: 'She is a university student.',
      reason: '"University" starts with a "yoo" consonant sound, so we use "a".',
    },
    exercise: {
      question: 'Choose the correct article: "Ravi is ___ honest leader."',
      options: ['a', 'an', 'the', 'no article'],
      correctIndex: 1,
      explanation: '"Honest" begins with a silent "h" and a vowel sound ("on-est"), so it takes "an".',
    },
  },
  {
    id: 'prepositions-conjunctions',
    section: 'basic',
    title: 'Prepositions & Conjunctions',
    tamilTitle: 'முன்னிடை மற்றும் இணைப்புச் சொற்கள்',
    level: 'Beginner',
    englishExplanation:
      'Prepositions (in, on, at, between, through) connect nouns to time, place, or direction. Conjunctions (and, but, because, although) link words, phrases, or clauses.',
    tamilExplanation:
      'Prepositions இடம், நேரம் மற்றும் திசையைக் காட்டுகின்றன. Conjunctions சொற்களையும் வாக்கியங்களையும் இணைக்கின்றன.',
    examples: [
      'Our class starts at 9:00 a.m. on Monday.',
      'We studied together in the library because the exam was near.',
      'Although it rained, the match continued.',
    ],
    commonMistake: {
      wrong: 'Although he was tired, but he finished his homework.',
      right: 'Although he was tired, he finished his homework.',
      reason: 'Do not use both "although" and "but" for the same contrast clause.',
    },
    exercise: {
      question: 'Choose the right preposition: "The library meeting is ___ Friday morning."',
      options: ['in', 'on', 'at', 'by'],
      correctIndex: 1,
      explanation: 'Days of the week and specific day-parts like "Friday morning" use "on".',
    },
  },

  // SENTENCE GRAMMAR
  {
    id: 'svo-and-patterns',
    section: 'sentence',
    title: 'Subject, Predicate & Sentence Patterns',
    tamilTitle: 'எழுவாய், பயனிலை & வாக்கிய அமைப்புகள்',
    level: 'Beginner',
    formula: 'SV | SVO | SVC | SVOO | SVOC',
    englishExplanation:
      'A complete sentence needs a Subject (who/what) and a Predicate (verb + rest). Patterns vary: SV ("Birds fly"), SVO ("She reads books"), SVC ("They are happy"), SVOO ("He gave me a pen").',
    tamilExplanation:
      'ஒரு முழுமையான வாக்கியத்திற்கு எழுவாய் (Subject) மற்றும் வினைப் பகுதி (Predicate) தேவை. எல்லா வாக்கியங்களிலும் Object இருக்க வேண்டும் என்ற அவசியமில்லை.',
    examples: [
      'Birds fly. (SV — no object needed)',
      'The teacher praised the students. (SVO)',
      'The sky looks bright. (SVC — "bright" is a complement)',
    ],
    commonMistake: {
      wrong: 'Because I missed the bus.',
      right: 'I arrived late because I missed the bus.',
      reason: 'A dependent clause alone is a sentence fragment, not a complete sentence.',
    },
    exercise: {
      question: 'Which sentence follows the SVC (Subject + Linking Verb + Complement) pattern?',
      options: [
        'Arjun kicked the ball.',
        'The soup tastes delicious.',
        'Children laughed loudly.',
        'Open the window.',
      ],
      correctIndex: 1,
      explanation: '"Tastes" links the subject "The soup" to the adjective complement "delicious".',
    },
  },
  {
    id: 'subject-verb-agreement',
    section: 'sentence',
    title: 'Subject–Verb Agreement & Singular/Plural',
    tamilTitle: 'எழுவாய்–வினைப் பொருத்தம்',
    level: 'Intermediate',
    formula: 'Singular Subject → Singular Verb (-s/-es in Present) | Plural Subject → Plural Verb',
    englishExplanation:
      'A singular subject takes a singular verb ("The boy runs"), while a plural subject takes a plural verb ("The boys run"). Watch out for collective nouns and words like "everyone" or "each", which take singular verbs.',
    tamilExplanation:
      'ஒருமை எழுவாய்க்கு ஒருமை வினைச்சொல்லும், பன்மை எழுவாய்க்குப் பன்மை வினைச்சொல்லும் வர வேண்டும். "Everyone", "Each" போன்றவை ஒருமை வினைச்சொல்லையே ஏற்கும்.',
    examples: [
      'Every student in the classroom brings a notebook.',
      'The players are practicing on the field.',
      'Neither Ravi nor his friends know the answer.',
    ],
    commonMistake: {
      wrong: 'Everyone in the class are excited.',
      right: 'Everyone in the class is excited.',
      reason: '"Everyone" is grammatically singular and always takes "is" or a singular verb.',
    },
    exercise: {
      question: 'Select the correct verb: "Each of the books ___ on the shelf."',
      options: ['are', 'were', 'is', 'have'],
      correctIndex: 2,
      explanation: '"Each" is singular, even though "books" is plural, so "is" is correct.',
    },
  },
  {
    id: 'clauses-fragments-runons',
    section: 'sentence',
    title: 'Clauses, Phrases, Fragments & Run-ons',
    tamilTitle: 'வாக்கியப் பிரிவுகள் மற்றும் பிழைத் தவிர்ப்பு',
    level: 'Intermediate',
    englishExplanation:
      'A phrase lacks a subject-verb pair ("in the morning"). A clause has a subject and verb. Joining two independent clauses without punctuation or a connector creates a run-on sentence.',
    tamilExplanation:
      'Phrase-ல் Subject+Verb இணை இருக்காது. இரண்டு முழு வாக்கியங்களை இணைப்புச்சொல் அல்லது நிறுத்தக்குறி இல்லாமல் சேர்த்தால் அது Run-on பிழையாகும்.',
    examples: [
      'I finished my project, and I submitted it early. (Correct compound)',
      'When the bell rang, the students lined up. (Complex sentence)',
      'After the heavy rain, the garden looked fresh. (Introductory phrase + clause)',
    ],
    commonMistake: {
      wrong: 'I love reading I go to the library every week.',
      right: 'I love reading, so I go to the library every week.',
      reason: 'Two independent clauses need a comma + coordinating conjunction, semicolon, or period.',
    },
    exercise: {
      question: 'Which option fixes the run-on: "The bell rang the class began"?',
      options: [
        'The bell rang, the class began.',
        'The bell rang, and the class began.',
        'The bell rang class began.',
        'Because the bell rang, and the class began.',
      ],
      correctIndex: 1,
      explanation: 'Adding a comma and coordinating conjunction ("and") properly joins the two independent clauses.',
    },
  },

  // ALL 12 TENSES
  {
    id: 'simple-present',
    section: 'tenses',
    title: '1. Simple Present Tense',
    tamilTitle: 'சாதாரண நிகழ்காலம்',
    level: 'Beginner',
    formula: 'Subject + V1 (add -s/-es for he, she, it)',
    englishExplanation: 'Used for daily habits, routines, general truths, and permanent facts.',
    tamilExplanation: 'தினசரி பழக்கவழக்கங்கள், பொதுவான உண்மைகள் மற்றும் வழக்கமான செயல்களைக் கூறப் பயன்படுகிறது.',
    positiveForm: 'She reads every morning.',
    negativeForm: 'She does not read at night.',
    questionForm: 'Does she read every morning?',
    examples: [
      'Water boils at 100 degrees Celsius.',
      'My father walks to the station every day.',
      'The school library opens at eight o’clock.',
    ],
    commonMistake: {
      wrong: 'He go to school every day.',
      right: 'He goes to school every day.',
      reason: 'Third-person singular subjects (he/she/it) require -s or -es on the base verb.',
    },
    exercise: {
      question: 'Choose the correct form: "Kavya ___ Tamil and English fluently."',
      options: ['speak', 'speaks', 'speaking', 'is speak'],
      correctIndex: 1,
      explanation: '"Kavya" is third-person singular, so Simple Present takes "speaks".',
    },
  },
  {
    id: 'present-continuous',
    section: 'tenses',
    title: '2. Present Continuous Tense',
    tamilTitle: 'தொடர் நிகழ்காலம்',
    level: 'Beginner',
    formula: 'Subject + am/is/are + Verb-ing',
    englishExplanation: 'Describes actions happening right now or temporary ongoing situations.',
    tamilExplanation: 'இப்போது இந்த நொடியில் நடந்துகொண்டிருக்கும் செயல்களைக் குறிக்கப் பயன்படுகிறது.',
    positiveForm: 'They are studying science right now.',
    negativeForm: 'They are not watching television.',
    questionForm: 'Are they studying science right now?',
    examples: [
      'I am writing an essay about renewable energy.',
      'Look! The rain is stopping now.',
      'We are preparing for next week’s debate.',
    ],
    commonMistake: {
      wrong: 'She is knowing the answer.',
      right: 'She knows the answer.',
      reason: 'Stative verbs like "know", "believe", and "love" normally do not take -ing.',
    },
    exercise: {
      question: 'Complete: "Listen! Someone ___ the violin."',
      options: ['plays', 'is playing', 'played', 'will playing'],
      correctIndex: 1,
      explanation: '"Listen!" signals an action happening right at this moment.',
    },
  },
  {
    id: 'present-perfect',
    section: 'tenses',
    title: '3. Present Perfect Tense',
    tamilTitle: 'முற்று நிகழ்காலம்',
    level: 'Intermediate',
    formula: 'Subject + have/has + V3 (past participle)',
    englishExplanation:
      'Connects a past action to the present—used for completed actions with present results or life experiences without a specific past timestamp.',
    tamilExplanation: 'கடந்த காலத்தில் தொடங்கி அல்லது முடிந்து, அதன் விளைவு தற்போது வரை இருக்கும் செயல்களைக் குறிக்கும்.',
    positiveForm: 'He has completed his homework.',
    negativeForm: 'He has not completed his homework yet.',
    questionForm: 'Has he completed his homework?',
    examples: [
      'I have visited Madurai twice.',
      'She has lost her notebook, so she cannot find her notes.',
      'We have already learned ten new words today.',
    ],
    commonMistake: {
      wrong: 'I have seen that movie yesterday.',
      right: 'I saw that movie yesterday.',
      reason: 'Finished past time expressions like "yesterday" require Simple Past, not Present Perfect.',
    },
    exercise: {
      question: 'Fill in: "He ___ completed his work."',
      options: ['have', 'has', 'is', 'was'],
      correctIndex: 1,
      explanation: 'Singular "He" pairs with "has" + past participle "completed".',
    },
  },
  {
    id: 'present-perfect-continuous',
    section: 'tenses',
    title: '4. Present Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் நிகழ்காலம்',
    level: 'Intermediate',
    formula: 'Subject + have/has + been + Verb-ing (+ since/for)',
    englishExplanation: 'Shows an action that started in the past and is still continuing now.',
    tamilExplanation: 'கடந்த காலத்தில் தொடங்கி இப்போது வரை தொடர்ந்து நடைபெற்றுக் கொண்டிருக்கும் செயலைக் குறிக்கும்.',
    positiveForm: 'She has been practicing for two hours.',
    negativeForm: 'She has not been resting since noon.',
    questionForm: 'How long has she been practicing?',
    examples: [
      'They have been building the science model since morning.',
      'I have been learning English vocabulary for six months.',
      'It has been raining steadily all afternoon.',
    ],
    commonMistake: {
      wrong: 'I am living here since 2020.',
      right: 'I have been living here since 2020.',
      reason: 'With "since" or "for" showing duration up to now, use Present Perfect Continuous.',
    },
    exercise: {
      question: 'Choose the right form: "We ___ for the bus for twenty minutes."',
      options: ['are waiting', 'have been waiting', 'waited', 'wait'],
      correctIndex: 1,
      explanation: 'Duration up to the present ("for twenty minutes") uses "have been waiting".',
    },
  },
  {
    id: 'simple-past',
    section: 'tenses',
    title: '5. Simple Past Tense',
    tamilTitle: 'சாதாரண இறந்தகாலம்',
    level: 'Beginner',
    formula: 'Subject + V2 (past form) | Negative/Question: did + V1',
    englishExplanation: 'Describes actions completed at a definite time in the past.',
    tamilExplanation: 'கடந்த காலத்தில் குறிப்பிட்ட நேரத்தில் நடந்து முடிந்த செயல்களைக் குறிக்கும்.',
    positiveForm: 'We visited the museum yesterday.',
    negativeForm: 'We did not visit the park yesterday.',
    questionForm: 'Did you visit the museum yesterday?',
    examples: [
      'A.P.J. Abdul Kalam inspired millions of students.',
      'The train arrived five minutes early.',
      'Did you finish the reading passage last night?',
    ],
    commonMistake: {
      wrong: 'Did she went to school?',
      right: 'Did she go to school?',
      reason: 'After "did", always use the base verb (V1: "go"), not V2 ("went").',
    },
    exercise: {
      question: 'Fix the sentence: "Did Ravi ___ his bicycle yesterday?"',
      options: ['repaired', 'repair', 'repairs', 'repairing'],
      correctIndex: 1,
      explanation: 'Questions with "Did" always take the base verb "repair".',
    },
  },
  {
    id: 'past-continuous',
    section: 'tenses',
    title: '6. Past Continuous Tense',
    tamilTitle: 'தொடர் இறந்தகாலம்',
    level: 'Beginner',
    formula: 'Subject + was/were + Verb-ing',
    englishExplanation: 'Describes an ongoing action in the past, often interrupted by a shorter past event.',
    tamilExplanation: 'கடந்த காலத்தில் ஒரு குறிப்பிட்ட நேரத்தில் நடந்து கொண்டிருந்த செயலைக் குறிக்கும்.',
    positiveForm: 'They were playing cricket at 5 p.m.',
    negativeForm: 'They were not making noise.',
    questionForm: 'Were they playing cricket when it rained?',
    examples: [
      'They were playing cricket when the rain began.',
      'I was reading a book while my brother was drawing.',
      'The teacher was explaining the rule to the class.',
    ],
    commonMistake: {
      wrong: 'They was playing cricket.',
      right: 'They were playing cricket.',
      reason: 'Plural subject "They" must take "were", never "was".',
    },
    exercise: {
      question: 'Complete: "While I ___ dinner, the phone rang."',
      options: ['cooked', 'was cooking', 'were cooking', 'am cooking'],
      correctIndex: 1,
      explanation: 'An ongoing past background action with "I" uses "was cooking".',
    },
  },
  {
    id: 'past-perfect',
    section: 'tenses',
    title: '7. Past Perfect Tense',
    tamilTitle: 'முற்று இறந்தகாலம்',
    level: 'Intermediate',
    formula: 'Subject + had + V3',
    englishExplanation: 'Shows which of two past actions happened earlier ("the past before the past").',
    tamilExplanation: 'கடந்த காலத்தில் நடந்த இரண்டு செயல்களில் முதலாவதாக நடந்து முடிந்த செயலைக் குறிக்கும்.',
    positiveForm: 'The train had left before we reached the station.',
    negativeForm: 'We had not seen that word before yesterday.',
    questionForm: 'Had the train left before you arrived?',
    examples: [
      'By the time Priya arrived, the ceremony had started.',
      'He felt confident because he had practiced carefully.',
      'She had never tasted mango ice cream before that summer.',
    ],
    commonMistake: {
      wrong: 'Before I reached home, the rain started already.',
      right: 'Before I reached home, the rain had already started.',
      reason: 'Use "had + V3" for the earlier of two past events.',
    },
    exercise: {
      question: 'Choose the earlier past action: "When we arrived at the hall, the speaker ___."',
      options: ['already speaks', 'had already spoken', 'was already speak', 'has already spoken'],
      correctIndex: 1,
      explanation: 'Past Perfect ("had already spoken") indicates it occurred before "we arrived".',
    },
  },
  {
    id: 'past-perfect-continuous',
    section: 'tenses',
    title: '8. Past Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் இறந்தகாலம்',
    level: 'Advanced',
    formula: 'Subject + had + been + Verb-ing',
    englishExplanation: 'Emphasizes the duration of an activity that continued up until another moment in the past.',
    tamilExplanation: 'கடந்த காலத்தில் ஒரு நிகழ்வு நடப்பதற்கு முன்பு வரை தொடர்ந்து நடந்துகொண்டிருந்த செயலைக் குறிக்கும்.',
    positiveForm: 'She had been studying for three hours before dinner.',
    negativeForm: 'They had not been waiting long when the bus came.',
    questionForm: 'Had you been working long before the power went out?',
    examples: [
      'The athletes were tired because they had been running for an hour.',
      'We had been searching for the key before we found it under the desk.',
      'He had been learning Tamil for a year when he moved to Chennai.',
    ],
    commonMistake: {
      wrong: 'She was tired because she had ran for an hour.',
      right: 'She was tired because she had been running for an hour.',
      reason: 'Continuous duration before a past point takes "had been + -ing" (and V3 of run is "run", not "ran").',
    },
    exercise: {
      question: 'Complete: "Her eyes were tired because she ___ for hours."',
      options: ['has been reading', 'had been reading', 'is reading', 'reads'],
      correctIndex: 1,
      explanation: 'Duration leading up to a past state ("were tired") uses Past Perfect Continuous.',
    },
  },
  {
    id: 'simple-future',
    section: 'tenses',
    title: '9. Simple Future Tense',
    tamilTitle: 'சாதாரண எதிர்காலம்',
    level: 'Beginner',
    formula: 'Subject + will + V1 (or am/is/are going to + V1)',
    englishExplanation: 'Used for predictions, promises, quick decisions, and future plans.',
    tamilExplanation: 'எதிர்காலத்தில் நடக்கப்போகும் செயல்கள், வாக்குறுதிகள் மற்றும் திட்டங்களைக் கூறப் பயன்படுகிறது.',
    positiveForm: 'I will help you with grammar tomorrow.',
    negativeForm: 'I will not forget your advice.',
    questionForm: 'Will you join the reading club?',
    examples: [
      'Our school will organize a science exhibition next month.',
      'I will call you as soon as I reach home.',
      'She is going to practice speaking English daily.',
    ],
    commonMistake: {
      wrong: 'She will goes to college next year.',
      right: 'She will go to college next year.',
      reason: 'Modal "will" is always followed by the base verb ("go"), never -s or -ed.',
    },
    exercise: {
      question: 'Choose the right sentence:',
      options: [
        'We will celebrates Pongal next week.',
        'We will celebrate Pongal next week.',
        'We will celebrated Pongal next week.',
        'We celebrating Pongal next week.',
      ],
      correctIndex: 1,
      explanation: '"Will" must be followed by the base form "celebrate".',
    },
  },
  {
    id: 'future-continuous',
    section: 'tenses',
    title: '10. Future Continuous Tense',
    tamilTitle: 'தொடர் எதிர்காலம்',
    level: 'Intermediate',
    formula: 'Subject + will + be + Verb-ing',
    englishExplanation: 'Describes an action that will be in progress at a particular moment in the future.',
    tamilExplanation: 'எதிர்காலத்தில் ஒரு குறிப்பிட்ட நேரத்தில் நடந்து கொண்டிருக்கும் செயலைக் குறிக்கும்.',
    positiveForm: 'At 8 p.m. tonight, I will be reading.',
    negativeForm: 'We will not be traveling during exam week.',
    questionForm: 'Will you be attending the workshop tomorrow?',
    examples: [
      'This time next week, we will be presenting our project.',
      'The students will be writing their essays at 10 a.m.',
      'Will she be staying in Coimbatore next summer?',
    ],
    commonMistake: {
      wrong: 'Tomorrow at 9 a.m., I will studying.',
      right: 'Tomorrow at 9 a.m., I will be studying.',
      reason: 'Future Continuous requires "be" between "will" and the -ing verb.',
    },
    exercise: {
      question: 'Fill in: "At 6 p.m. tomorrow, Ananya ___ her piano lesson."',
      options: ['will taking', 'will be taking', 'takes', 'was taking'],
      correctIndex: 1,
      explanation: 'An action in progress at a specific future time takes "will be taking".',
    },
  },
  {
    id: 'future-perfect',
    section: 'tenses',
    title: '11. Future Perfect Tense',
    tamilTitle: 'முற்று எதிர்காலம்',
    level: 'Advanced',
    formula: 'Subject + will + have + V3',
    englishExplanation: 'Describes an action that will already be finished before a certain time in the future.',
    tamilExplanation: 'எதிர்காலத்தில் ஒரு குறிப்பிட்ட நேரத்திற்கு முன்னதாகவே முடிந்திருக்கும் செயலைக் குறிக்கும்.',
    positiveForm: 'By Friday, I will have finished this book.',
    negativeForm: 'They will not have arrived before sunset.',
    questionForm: 'Will you have completed the syllabus by March?',
    examples: [
      'By 2028, she will have graduated from university.',
      'We will have learned fifty new words by the end of this month.',
      'The train will have departed before we finish lunch.',
    ],
    commonMistake: {
      wrong: 'By tomorrow, I will finished the report.',
      right: 'By tomorrow, I will have finished the report.',
      reason: 'Future Perfect requires "will have + V3".',
    },
    exercise: {
      question: 'Complete: "By next Monday, Karthik ___ all ten chapters."',
      options: ['will read', 'will have read', 'is reading', 'has read'],
      correctIndex: 1,
      explanation: '"By next Monday" points to completion before a future deadline → "will have read".',
    },
  },
  {
    id: 'future-perfect-continuous',
    section: 'tenses',
    title: '12. Future Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் எதிர்காலம்',
    level: 'Advanced',
    formula: 'Subject + will + have + been + Verb-ing',
    englishExplanation: 'Shows how long an action will have been continuing up to a future point.',
    tamilExplanation: 'எதிர்காலத்தில் ஒரு குறிப்பிட்ட நேரம் வரை ஒரு செயல் எவ்வளவு காலமாகத் தொடர்ந்து கொண்டிருக்கும் என்பதைக் குறிக்கும்.',
    positiveForm: 'By December, I will have been learning English here for two years.',
    negativeForm: 'She will not have been working long enough to retire.',
    questionForm: 'How long will you have been studying by June?',
    examples: [
      'Next month, my teacher will have been teaching for twenty years.',
      'By 5 p.m., we will have been practicing for three hours.',
      'They will have been living in Trichy for a decade this August.',
    ],
    commonMistake: {
      wrong: 'By June, I will been studying here for a year.',
      right: 'By June, I will have been studying here for a year.',
      reason: 'Include "have" before "been" in Future Perfect Continuous.',
    },
    exercise: {
      question: 'Choose the correct form: "By 4 p.m., they ___ for five hours."',
      options: [
        'will have been working',
        'will working',
        'have been working',
        'are working',
      ],
      correctIndex: 0,
      explanation: 'Duration measured up to a future time ("By 4 p.m.") takes "will have been working".',
    },
  },

  // ADVANCED GRAMMAR
  {
    id: 'active-passive-voice',
    section: 'advanced',
    title: 'Active & Passive Voice',
    tamilTitle: 'செய்வினை மற்றும் செயப்பாட்டுவினை',
    level: 'Intermediate',
    formula: 'Active: S + V + O | Passive: O + be (tense) + V3 (+ by S)',
    englishExplanation:
      'Active voice focuses on who does the action ("The student wrote the essay"). Passive voice focuses on the receiver of the action ("The essay was written by the student").',
    tamilExplanation:
      'Active voice செயலைச் செய்பவருக்கு முக்கியத்துவம் தருகிறது; Passive voice செயலால் பாதிக்கப்படும் பொருளுக்கு முக்கியத்துவம் தருகிறது.',
    examples: [
      'Active: The chef prepared a delicious meal.',
      'Passive: A delicious meal was prepared by the chef.',
      'Passive: English is spoken in many countries.',
    ],
    commonMistake: {
      wrong: 'The letter was wrote by Arun.',
      right: 'The letter was written by Arun.',
      reason: 'Passive voice always requires the past participle (V3: "written"), not V2 ("wrote").',
    },
    exercise: {
      question: 'Convert to passive: "The team won the trophy."',
      options: [
        'The trophy is won by the team.',
        'The trophy was won by the team.',
        'The trophy had win by the team.',
        'The team was won the trophy.',
      ],
      correctIndex: 1,
      explanation: 'Simple Past active ("won") becomes Simple Past passive ("was won").',
    },
  },
  {
    id: 'direct-indirect-speech',
    section: 'advanced',
    title: 'Direct & Indirect (Reported) Speech',
    tamilTitle: 'நேர்க்கூற்று மற்றும் அயற்கூற்று',
    level: 'Intermediate',
    englishExplanation:
      'Direct speech quotes exact words inside quotation marks. Indirect speech reports what someone said, usually shifting pronouns and moving the tense one step back.',
    tamilExplanation:
      'Direct speech என்பது ஒருவரின் சொற்களை அப்படியே மேற்கோள் குறியில் கூறுவது; Indirect speech என்பது அவர் கூறியதை நம் சொற்களில் மாற்றி உரைப்பதாகும்.',
    examples: [
      'Direct: Meena said, "I am happy."',
      'Indirect: Meena said that she was happy.',
      'Indirect question: He asked where I lived.',
    ],
    commonMistake: {
      wrong: 'He asked me where did I live.',
      right: 'He asked me where I lived.',
      reason: 'Indirect questions use statement word order (subject before verb), not question inversion.',
    },
    exercise: {
      question: 'Change to indirect speech: Ravi said, "I like music."',
      options: [
        'Ravi said that he likes music.',
        'Ravi said that he liked music.',
        'Ravi said that I liked music.',
        'Ravi says he was like music.',
      ],
      correctIndex: 1,
      explanation: 'Pronoun "I" becomes "he" and Simple Present "like" shifts back to "liked".',
    },
  },
  {
    id: 'conditionals-modals',
    section: 'advanced',
    title: 'Conditional Sentences & Modal Verbs',
    tamilTitle: 'நிபந்தனை வாக்கியங்கள் & துணை வினைகள்',
    level: 'Advanced',
    formula: 'Zero: If+V1, V1 | First: If+V1, will+V1 | Second: If+V2, would+V1 | Third: If+had+V3, would have+V3',
    englishExplanation:
      'Conditionals express cause and result under real or imaginary conditions. Modals (can, could, may, might, must, should) express ability, permission, possibility, and obligation.',
    tamilExplanation:
      '"ஒருவேளை இப்படி நடந்தால்..." என்ற நிபந்தனைகளை Conditionals கூறுகின்றன. திறன், அனுமதி, கடமை ஆகியவற்றை Modal verbs காட்டுகின்றன.',
    examples: [
      'First Conditional: If you practice daily, your fluency will grow.',
      'Second Conditional: If I had wings, I would travel across oceans.',
      'Modal: Students should check their spelling before submitting.',
    ],
    commonMistake: {
      wrong: 'If I will study hard, I will pass.',
      right: 'If I study hard, I will pass.',
      reason: 'In First Conditional, do not put "will" inside the "if" clause.',
    },
    exercise: {
      question: 'Complete the Second Conditional: "If I ___ more time, I would learn calligraphy."',
      options: ['have', 'had', 'will have', 'having'],
      correctIndex: 1,
      explanation: 'Second Conditional uses Simple Past ("had") in the if-clause paired with "would + V1".',
    },
  },
  {
    id: 'verbals-parallel-punctuation',
    section: 'advanced',
    title: 'Gerunds, Infinitives, Relative Clauses & Parallelism',
    tamilTitle: 'தொழிற்பெயர், சார்பு வாக்கியம் & இணை அமைப்பு',
    level: 'Advanced',
    englishExplanation:
      'Gerunds (-ing nouns like "Reading helps") and infinitives ("to learn") act as nouns or modifiers. Relative clauses ("who", "which", "that") add detail, while parallel structure keeps list forms balanced.',
    tamilExplanation:
      'Gerund (Verb+ing பெயர்ச்சொல்லாக), Infinitive (to+Verb), Relative Clause (who/which/that) மற்றும் Parallelism (சீரான இலக்கண அமைப்பு) ஆகியவை உயர்நிலை ஆங்கிலத்திற்கு மிகவும் அவசியம்.',
    examples: [
      'Reading every day improves your vocabulary. (Gerund)',
      'The book that you lent me was inspiring. (Relative clause)',
      'She enjoys reading, writing, and sketching. (Parallel structure)',
    ],
    commonMistake: {
      wrong: 'He likes swimming, running, and to cycle.',
      right: 'He likes swimming, running, and cycling.',
      reason: 'Items in a list should match grammatically (all gerunds: -ing).',
    },
    exercise: {
      question: 'Choose the sentence with proper parallel structure:',
      options: [
        'We need to plan, organize, and executing the event.',
        'We need to plan, to organize, and execution of the event.',
        'We need to plan, organize, and execute the event.',
        'We need planning, to organize, and execute the event.',
      ],
      correctIndex: 2,
      explanation: '"Plan, organize, and execute" uses three matching base verbs cleanly.',
    },
  },
];
