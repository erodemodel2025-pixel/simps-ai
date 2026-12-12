export interface GrammarPracticeQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface GrammarLessonItem {
  id: string;
  section: 'basic' | 'sentence' | 'tenses' | 'advanced' | 'vocabulary';
  title: string;
  tamilTitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  simpleDefinition?: string;
  formula?: string;
  englishExplanation: string;
  tamilExplanation: string;
  positiveForm?: string;
  negativeForm?: string;
  questionForm?: string;
  examples: string[];
  commonMistake: { wrong: string; right: string; reason: string };
  realWorldApplication?: string;
  exercise: GrammarPracticeQuestion;
  practiceQuestions?: GrammarPracticeQuestion[];
}

export const GRAMMAR_CURRICULUM: GrammarLessonItem[] = [
  // BASIC GRAMMAR
  {
    id: 'parts-of-speech',
    section: 'basic',
    title: 'Parts of Speech (8 Core Word Roles)',
    tamilTitle: 'சொற்களின் வகைகள்',
    level: 'Beginner',
    simpleDefinition: 'The eight functional roles every word plays inside an English sentence.',
    formula: 'Noun | Pronoun | Verb | Adjective | Adverb | Preposition | Conjunction | Interjection',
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
    realWorldApplication:
      'Knowing word roles helps you spot why "quickly" fits after a verb while "quick" fits before a noun in emails and essays.',
    exercise: {
      question: 'In "The quick fox jumped gracefully," what part of speech is "gracefully"?',
      options: ['Adjective', 'Adverb', 'Preposition', 'Conjunction'],
      correctIndex: 1,
      explanation: '"Gracefully" describes how the fox jumped (a verb), so it is an adverb.',
    },
    practiceQuestions: [
      {
        question: 'In "The quick fox jumped gracefully," what part of speech is "gracefully"?',
        options: ['Adjective', 'Adverb', 'Preposition', 'Conjunction'],
        correctIndex: 1,
        explanation: '"Gracefully" describes how the fox jumped (a verb), so it is an adverb.',
      },
      {
        question: 'Which word in "Wow, the old bridge stood over the river" is a preposition?',
        options: ['Wow', 'old', 'over', 'stood'],
        correctIndex: 2,
        explanation: '"Over" shows the spatial relationship between "stood" and "the river".',
      },
    ],
  },
  {
    id: 'articles',
    section: 'basic',
    title: 'Articles (a, an, the)',
    tamilTitle: 'சுட்டுச் சொற்கள் (a, an, the)',
    level: 'Beginner',
    simpleDefinition: 'Small determiners placed before nouns to show whether a noun is general or specific.',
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
    realWorldApplication:
      'Correct articles make introductions sound natural: "I work at a school" (first mention) vs "The school is nearby" (already mentioned).',
    exercise: {
      question: 'Choose the correct article: "Ravi is ___ honest leader."',
      options: ['a', 'an', 'the', 'no article'],
      correctIndex: 1,
      explanation: '"Honest" begins with a silent "h" and a vowel sound ("on-est"), so it takes "an".',
    },
    practiceQuestions: [
      {
        question: 'Choose the correct article: "Ravi is ___ honest leader."',
        options: ['a', 'an', 'the', 'no article'],
        correctIndex: 1,
        explanation: '"Honest" begins with a silent "h" and a vowel sound ("on-est"), so it takes "an".',
      },
      {
        question: 'Pick the best article: "Please pass me ___ pen lying on your desk."',
        options: ['a', 'an', 'the', 'no article'],
        correctIndex: 2,
        explanation: 'It refers to a specific pen visible to both speaker and listener, so use "the".',
      },
    ],
  },
  {
    id: 'prepositions-conjunctions',
    section: 'basic',
    title: 'Prepositions (Time, Place & Direction)',
    tamilTitle: 'முன்னிடைச் சொற்கள் (Prepositions)',
    level: 'Beginner',
    simpleDefinition: 'Words like in, on, at, between, and through that link nouns to time, place, or movement.',
    formula: 'at (exact time/point) | on (days/surfaces) | in (months/years/enclosed spaces)',
    englishExplanation:
      'Prepositions show exact relationships of time, location, and movement. Remember the precision triangle: "at" for exact clock time or point, "on" for days/dates/surfaces, and "in" for months, seasons, years, or enclosed spaces.',
    tamilExplanation:
      'Prepositions இடம், நேரம் மற்றும் திசையைக் காட்டுகின்றன: குறிப்பிட்ட நேரத்திற்கு "at", நாட்கள் மற்றும் தேதிகளுக்கு "on", மாதங்கள்/ஆண்டுகள்/உள்ளிடங்களுக்கு "in" பயன்படுத்தப்படுகிறது.',
    examples: [
      'Our class starts at 9:00 a.m. on Monday.',
      'We studied together in the library in July.',
      'The train passed through the long tunnel.',
    ],
    commonMistake: {
      wrong: 'Let us discuss about the project on tomorrow.',
      right: 'Let us discuss the project tomorrow.',
      reason: '"Discuss" does not take "about", and time words like "tomorrow" never take "on".',
    },
    realWorldApplication:
      'Essential for scheduling meetings ("at 3 p.m. on Tuesday in Room 4") and giving clear travel directions.',
    exercise: {
      question: 'Choose the right preposition: "The library meeting is ___ Friday morning."',
      options: ['in', 'on', 'at', 'by'],
      correctIndex: 1,
      explanation: 'Days of the week and specific day-parts like "Friday morning" use "on".',
    },
    practiceQuestions: [
      {
        question: 'Choose the right preposition: "The library meeting is ___ Friday morning."',
        options: ['in', 'on', 'at', 'by'],
        correctIndex: 1,
        explanation: 'Days of the week and specific day-parts like "Friday morning" use "on".',
      },
      {
        question: 'Select the correct preposition: "My birthday falls ___ October."',
        options: ['at', 'on', 'in', 'to'],
        correctIndex: 2,
        explanation: 'Months without a specific date always use "in".',
      },
    ],
  },
  {
    id: 'conjunctions',
    section: 'basic',
    title: 'Conjunctions & Connectors',
    tamilTitle: 'இணைப்புச் சொற்கள் (Conjunctions)',
    level: 'Beginner',
    simpleDefinition: 'Linking words (and, but, so, because, although) that join words, ideas, and clauses smoothly.',
    formula: 'Coordinating: FANBOYS (for, and, nor, but, or, yet, so) | Subordinating: because, although, while, since',
    englishExplanation:
      'Coordinating conjunctions join equal parts ("and", "but", "so"). Subordinating conjunctions link a cause, condition, or contrast ("because", "although", "unless") to a main idea.',
    tamilExplanation:
      'சொற்களையும் வாக்கியங்களையும் தர்க்கரீதியாக இணைக்க Conjunctions உதவுகின்றன. காரணம் கூற "because", முரண்பாடு காட்ட "although/but" பயன்படுகிறது.',
    examples: [
      'She prepared carefully, so she spoke with confidence.',
      'Although it rained heavily, the team finished the match.',
      'You can bring either a notebook or a tablet.',
    ],
    commonMistake: {
      wrong: 'Although he was tired, but he finished his homework.',
      right: 'Although he was tired, he finished his homework.',
      reason: 'Do not use both "although" and "but" together for the same contrast.',
    },
    realWorldApplication:
      'Turns choppy short sentences into smooth, persuasive arguments in essays and interviews.',
    exercise: {
      question: 'Choose the correct sentence without double contrast:',
      options: [
        'Although it was late, but we kept practicing.',
        'Though it was late, yet we kept practicing.',
        'Although it was late, we kept practicing.',
        'Because it was late, but we stopped.',
      ],
      correctIndex: 2,
      explanation: '"Although" already introduces contrast, so do not add "but" after it.',
    },
    practiceQuestions: [
      {
        question: 'Choose the correct sentence without double contrast:',
        options: [
          'Although it was late, but we kept practicing.',
          'Though it was late, yet we kept practicing.',
          'Although it was late, we kept practicing.',
          'Because it was late, but we stopped.',
        ],
        correctIndex: 2,
        explanation: '"Although" already introduces contrast, so do not add "but" after it.',
      },
      {
        question: 'Pick the best connector: "Bring an umbrella ___ it starts raining."',
        options: ['in case', 'but', 'despite', 'nor'],
        correctIndex: 0,
        explanation: '"In case" shows preparation for a possible future event.',
      },
    ],
  },

  // SENTENCE GRAMMAR
  {
    id: 'svo-and-patterns',
    section: 'sentence',
    title: 'Subject, Predicate & Sentence Patterns',
    tamilTitle: 'எழுவாய், பயனிலை & வாக்கிய அமைப்புகள்',
    level: 'Beginner',
    simpleDefinition: 'How English sentences organize Subject, Verb, Object, and Complement roles.',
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
    realWorldApplication:
      'Helps Tamil speakers shift smoothly from Tamil S-O-V order to clear English S-V-O order.',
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
    practiceQuestions: [
      {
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
      {
        question: 'In "My mentor gave me useful advice," what is "me"?',
        options: ['Subject', 'Indirect Object', 'Direct Object', 'Predicate Verb'],
        correctIndex: 1,
        explanation: '"Me" receives the direct object ("useful advice"), making it the Indirect Object (SVOO).',
      },
    ],
  },
  {
    id: 'subject-verb-agreement',
    section: 'sentence',
    title: 'Subject–Verb Agreement & Singular/Plural',
    tamilTitle: 'எழுவாய்–வினைப் பொருத்தம்',
    level: 'Intermediate',
    simpleDefinition: 'Matching singular subjects with singular verbs and plural subjects with plural verbs.',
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
    realWorldApplication:
      'One of the highest-impact grammar checks for resumes, academic papers, and formal presentations.',
    exercise: {
      question: 'Select the correct verb: "Each of the books ___ on the shelf."',
      options: ['are', 'were', 'is', 'have'],
      correctIndex: 2,
      explanation: '"Each" is singular, even though "books" is plural, so "is" is correct.',
    },
    practiceQuestions: [
      {
        question: 'Select the correct verb: "Each of the books ___ on the shelf."',
        options: ['are', 'were', 'is', 'have'],
        correctIndex: 2,
        explanation: '"Each" is singular, even though "books" is plural, so "is" is correct.',
      },
      {
        question: 'Pick the correct verb: "Neither the teacher nor the students ___ late today."',
        options: ['is', 'was', 'are', 'has been'],
        correctIndex: 2,
        explanation: 'With "neither...nor", the verb agrees with the closer subject ("students" -> plural "are").',
      },
    ],
  },
  {
    id: 'sentence-structures',
    section: 'sentence',
    title: 'Sentence Structures (Simple, Compound, Complex)',
    tamilTitle: 'வாக்கிய அமைப்பு வகைகள்',
    level: 'Intermediate',
    simpleDefinition: 'Four ways to build sentences by combining independent and dependent clauses.',
    formula: 'Simple: 1 IC | Compound: IC + FANBOYS + IC | Complex: IC + DC | Compound-Complex: 2+ IC + 1+ DC',
    englishExplanation:
      'Simple sentences express one complete thought. Compound sentences join two equal independent clauses ("and", "but", "so"). Complex sentences combine a main clause with a dependent clause ("because", "when", "although").',
    tamilExplanation:
      'Simple (ஒரு முழுக் கருத்து), Compound (இரண்டு சம கருத்துகளை இணைப்பது), Complex (முதன்மை வாக்கியத்துடன் சார்பு வாக்கியத்தைச் சேர்ப்பது).',
    examples: [
      'Simple: The bell rang at noon.',
      'Compound: The bell rang, and the students entered the hall.',
      'Complex: When the bell rang, the students entered the hall.',
    ],
    commonMistake: {
      wrong: 'I finished early, I went to the library.',
      right: 'I finished early, so I went to the library.',
      reason: 'A comma alone cannot join two independent clauses (comma splice error).',
    },
    realWorldApplication:
      'Mixing short simple sentences with complex ones makes stories and essays engaging to read.',
    exercise: {
      question: 'Identify the sentence type: "Although it rained, we completed the walk."',
      options: ['Simple', 'Compound', 'Complex', 'Fragment'],
      correctIndex: 2,
      explanation: 'It combines a dependent clause ("Although it rained") with an independent clause ("we completed the walk").',
    },
    practiceQuestions: [
      {
        question: 'Identify the sentence type: "Although it rained, we completed the walk."',
        options: ['Simple', 'Compound', 'Complex', 'Fragment'],
        correctIndex: 2,
        explanation: 'It combines a dependent clause ("Although it rained") with an independent clause ("we completed the walk").',
      },
      {
        question: 'Which sentence is Compound?',
        options: [
          'She opened the book carefully.',
          'When she opened the book, a note fell out.',
          'She opened the book, and she smiled at the note.',
          'Opening the book slowly.',
        ],
        correctIndex: 2,
        explanation: 'Two independent clauses are joined by ", and".',
      },
    ],
  },
  {
    id: 'clauses-fragments-runons',
    section: 'sentence',
    title: 'Phrases, Clauses, Fragments & Run-ons',
    tamilTitle: 'சொற்றொடர்கள் மற்றும் பிழைத் தவிர்ப்பு',
    level: 'Intermediate',
    simpleDefinition: 'Spotting the difference between phrases (no subject+verb) and clauses, while avoiding broken or fused sentences.',
    formula: 'Phrase (no S+V) vs Clause (has S+V) | Avoid Fragment (incomplete) & Run-on (no punctuation)',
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
    realWorldApplication:
      'Eliminating run-ons and fragments is one of the fastest ways to boost school and exam writing scores.',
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
    practiceQuestions: [
      {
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
      {
        question: 'Which of these is a phrase (not a full clause)?',
        options: [
          'Because she smiled',
          'Under the tall banyan tree',
          'The birds sang',
          'When night fell',
        ],
        correctIndex: 1,
        explanation: '"Under the tall banyan tree" is a prepositional phrase with no verb.',
      },
    ],
  },
  {
    id: 'question-tags',
    section: 'sentence',
    title: 'Question Tags & Polite Confirmation',
    tamilTitle: 'கேள்வி இணைப்புகள் (Question Tags)',
    level: 'Intermediate',
    simpleDefinition: 'Short mini-questions added to the end of a statement to check agreement or confirm a fact.',
    formula: 'Positive statement → Negative tag? | Negative statement → Positive tag?',
    englishExplanation:
      'Match the helping verb and pronoun of the main sentence. Positive statements take negative tags ("You are ready, aren\'t you?"), and negative statements take positive tags ("He didn\'t call, did he?"). Note: "I am" uses "aren\'t I?".',
    tamilExplanation:
      'நேர்மறை வாக்கியத்திற்கு எதிர்மறை tag-ம், எதிர்மறை வாக்கியத்திற்கு நேர்மறை tag-ம் வரும் ("அப்படித்தானே?").',
    examples: [
      'She speaks Tamil fluently, doesn’t she?',
      'They haven’t arrived yet, have they?',
      'I am on time today, aren’t I?',
    ],
    commonMistake: {
      wrong: 'She completed the work, isn’t it?',
      right: 'She completed the work, didn’t she?',
      reason: 'Always reuse the sentence’s tense auxiliary ("did" for Simple Past) and subject pronoun ("she"), not "isn’t it?".',
    },
    realWorldApplication:
      'Makes everyday conversation polite and friendly ("The weather is lovely today, isn’t it?").',
    exercise: {
      question: 'Add the right question tag: "Arjun can swim well, ___?"',
      options: ['isn’t he', 'can’t he', 'doesn’t he', 'can he'],
      correctIndex: 1,
      explanation: 'Modal "can" in a positive statement mirrors as negative "can’t he".',
    },
    practiceQuestions: [
      {
        question: 'Add the right question tag: "Arjun can swim well, ___?"',
        options: ['isn’t he', 'can’t he', 'doesn’t he', 'can he'],
        correctIndex: 1,
        explanation: 'Modal "can" in a positive statement mirrors as negative "can’t he".',
      },
      {
        question: 'Choose the right tag: "I am invited to the workshop, ___?"',
        options: ['amn’t I', 'aren’t I', 'isn’t I', 'don’t I'],
        correctIndex: 1,
        explanation: 'Standard English always uses "aren’t I?" for positive "I am".',
      },
    ],
  },

  // ALL 12 TENSES
  {
    id: 'simple-present',
    section: 'tenses',
    title: '1. Simple Present Tense',
    tamilTitle: 'சாதாரண நிகழ்காலம்',
    level: 'Beginner',
    simpleDefinition: 'Tense for routines, permanent truths, schedules, and regular habits.',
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
    realWorldApplication: 'Used whenever introducing yourself, describing daily routines, or stating scientific facts.',
    exercise: {
      question: 'Choose the correct form: "Kavya ___ Tamil and English fluently."',
      options: ['speak', 'speaks', 'speaking', 'is speak'],
      correctIndex: 1,
      explanation: '"Kavya" is third-person singular, so Simple Present takes "speaks".',
    },
    practiceQuestions: [
      {
        question: 'Choose the correct form: "Kavya ___ Tamil and English fluently."',
        options: ['speak', 'speaks', 'speaking', 'is speak'],
        correctIndex: 1,
        explanation: '"Kavya" is third-person singular, so Simple Present takes "speaks".',
      },
      {
        question: 'Pick the correct negative: "My brother ___ coffee in the evening."',
        options: ['do not drinks', 'does not drink', 'does not drinks', 'not drink'],
        correctIndex: 1,
        explanation: 'Use "does not + base verb (drink)" for singular "My brother".',
      },
    ],
  },
  {
    id: 'present-continuous',
    section: 'tenses',
    title: '2. Present Continuous Tense',
    tamilTitle: 'தொடர் நிகழ்காலம்',
    level: 'Beginner',
    simpleDefinition: 'Tense for actions unfolding right now or temporary projects in progress.',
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
    realWorldApplication: 'Great for phone updates ("I am waiting outside") and reporting current progress at school or work.',
    exercise: {
      question: 'Complete: "Listen! Someone ___ the violin."',
      options: ['plays', 'is playing', 'played', 'will playing'],
      correctIndex: 1,
      explanation: '"Listen!" signals an action happening right at this moment.',
    },
    practiceQuestions: [
      {
        question: 'Complete: "Listen! Someone ___ the violin."',
        options: ['plays', 'is playing', 'played', 'will playing'],
        correctIndex: 1,
        explanation: '"Listen!" signals an action happening right at this moment.',
      },
      {
        question: 'Which sentence is grammatically accurate?',
        options: [
          'I am remembering her name now.',
          'She is understanding the rule.',
          'They are rehearsing on stage right now.',
          'We is learning grammar.',
        ],
        correctIndex: 2,
        explanation: '"Rehearsing" is an active ongoing action paired cleanly with plural "are".',
      },
    ],
  },
  {
    id: 'present-perfect',
    section: 'tenses',
    title: '3. Present Perfect Tense',
    tamilTitle: 'முற்று நிகழ்காலம்',
    level: 'Intermediate',
    simpleDefinition: 'Bridges past actions to present results or life experiences without a finished past timestamp.',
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
    realWorldApplication: 'Ideal for highlighting accomplishments ("I have led three science teams") and updates ("I have sent the email").',
    exercise: {
      question: 'Fill in: "He ___ completed his work."',
      options: ['have', 'has', 'is', 'was'],
      correctIndex: 1,
      explanation: 'Singular "He" pairs with "has" + past participle "completed".',
    },
    practiceQuestions: [
      {
        question: 'Fill in: "He ___ completed his work."',
        options: ['have', 'has', 'is', 'was'],
        correctIndex: 1,
        explanation: 'Singular "He" pairs with "has" + past participle "completed".',
      },
      {
        question: 'Which sentence uses Present Perfect accurately?',
        options: [
          'She has arrived at 8 a.m. yesterday.',
          'We have never visited Kanyakumari before.',
          'They has finished dinner.',
          'I have wrote a poem.',
        ],
        correctIndex: 1,
        explanation: 'Life experience without a finished past timestamp takes "have never visited".',
      },
    ],
  },
  {
    id: 'present-perfect-continuous',
    section: 'tenses',
    title: '4. Present Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் நிகழ்காலம்',
    level: 'Intermediate',
    simpleDefinition: 'Shows how long an action that began earlier has kept going up to this moment.',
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
    realWorldApplication: 'Use when explaining duration with "since" (start point) or "for" (length of time).',
    exercise: {
      question: 'Choose the right form: "We ___ for the bus for twenty minutes."',
      options: ['are waiting', 'have been waiting', 'waited', 'wait'],
      correctIndex: 1,
      explanation: 'Duration up to the present ("for twenty minutes") uses "have been waiting".',
    },
    practiceQuestions: [
      {
        question: 'Choose the right form: "We ___ for the bus for twenty minutes."',
        options: ['are waiting', 'have been waiting', 'waited', 'wait'],
        correctIndex: 1,
        explanation: 'Duration up to the present ("for twenty minutes") uses "have been waiting".',
      },
      {
        question: 'Choose "since" or "for": "She has been painting ___ 7 a.m."',
        options: ['for', 'since', 'from', 'during'],
        correctIndex: 1,
        explanation: '"Since" marks a specific starting time (7 a.m.); "for" marks total duration.',
      },
    ],
  },
  {
    id: 'simple-past',
    section: 'tenses',
    title: '5. Simple Past Tense',
    tamilTitle: 'சாதாரண இறந்தகாலம்',
    level: 'Beginner',
    simpleDefinition: 'Describes finished events that happened at a specific moment in the past.',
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
    realWorldApplication: 'The primary storytelling tense for recalling yesterday, biographies, and news reports.',
    exercise: {
      question: 'Fix the sentence: "Did Ravi ___ his bicycle yesterday?"',
      options: ['repaired', 'repair', 'repairs', 'repairing'],
      correctIndex: 1,
      explanation: 'Questions with "Did" always take the base verb "repair".',
    },
    practiceQuestions: [
      {
        question: 'Fix the sentence: "Did Ravi ___ his bicycle yesterday?"',
        options: ['repaired', 'repair', 'repairs', 'repairing'],
        correctIndex: 1,
        explanation: 'Questions with "Did" always take the base verb "repair".',
      },
      {
        question: 'Choose the right past negative:',
        options: [
          'They did not went to the library.',
          'They did not go to the library.',
          'They not went to the library.',
          'They did not going to the library.',
        ],
        correctIndex: 1,
        explanation: '"did not" is always followed by base verb V1 ("go").',
      },
    ],
  },
  {
    id: 'past-continuous',
    section: 'tenses',
    title: '6. Past Continuous Tense',
    tamilTitle: 'தொடர் இறந்தகாலம்',
    level: 'Beginner',
    simpleDefinition: 'Captures an ongoing background action happening at a moment in the past.',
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
    realWorldApplication: 'Sets the scene in stories before a sudden plot event happens ("While we were walking...").',
    exercise: {
      question: 'Complete: "While I ___ dinner, the phone rang."',
      options: ['cooked', 'was cooking', 'were cooking', 'am cooking'],
      correctIndex: 1,
      explanation: 'An ongoing past background action with "I" uses "was cooking".',
    },
    practiceQuestions: [
      {
        question: 'Complete: "While I ___ dinner, the phone rang."',
        options: ['cooked', 'was cooking', 'were cooking', 'am cooking'],
        correctIndex: 1,
        explanation: 'An ongoing past background action with "I" uses "was cooking".',
      },
      {
        question: 'Fix the plural agreement: "The lanterns ___ glowing in the courtyard."',
        options: ['was', 'were', 'is', 'has'],
        correctIndex: 1,
        explanation: 'Plural "The lanterns" takes "were".',
      },
    ],
  },
  {
    id: 'past-perfect',
    section: 'tenses',
    title: '7. Past Perfect Tense',
    tamilTitle: 'முற்று இறந்தகாலம்',
    level: 'Intermediate',
    simpleDefinition: 'Shows which of two past events occurred first ("the past before the past").',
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
    realWorldApplication: 'Clarifies timelines in stories and incident reports without confusing listeners.',
    exercise: {
      question: 'Choose the earlier past action: "When we arrived at the hall, the speaker ___."',
      options: ['already speaks', 'had already spoken', 'was already speak', 'has already spoken'],
      correctIndex: 1,
      explanation: 'Past Perfect ("had already spoken") indicates it occurred before "we arrived".',
    },
    practiceQuestions: [
      {
        question: 'Choose the earlier past action: "When we arrived at the hall, the speaker ___."',
        options: ['already speaks', 'had already spoken', 'was already speak', 'has already spoken'],
        correctIndex: 1,
        explanation: 'Past Perfect ("had already spoken") indicates it occurred before "we arrived".',
      },
      {
        question: 'Select the correct Past Perfect form: "They ___ never ___ snow before their trip."',
        options: ['have / seen', 'had / seen', 'had / saw', 'was / seeing'],
        correctIndex: 1,
        explanation: 'Past Perfect uses "had + past participle (V3: seen)".',
      },
    ],
  },
  {
    id: 'past-perfect-continuous',
    section: 'tenses',
    title: '8. Past Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் இறந்தகாலம்',
    level: 'Advanced',
    simpleDefinition: 'Highlights how long a continuous activity had lasted before another past moment.',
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
    realWorldApplication: 'Explains the visible cause behind a past state ("The ground was wet because it had been raining").',
    exercise: {
      question: 'Complete: "Her eyes were tired because she ___ for hours."',
      options: ['has been reading', 'had been reading', 'is reading', 'reads'],
      correctIndex: 1,
      explanation: 'Duration leading up to a past state ("were tired") uses Past Perfect Continuous.',
    },
    practiceQuestions: [
      {
        question: 'Complete: "Her eyes were tired because she ___ for hours."',
        options: ['has been reading', 'had been reading', 'is reading', 'reads'],
        correctIndex: 1,
        explanation: 'Duration leading up to a past state ("were tired") uses Past Perfect Continuous.',
      },
      {
        question: 'Pick the correct structure:',
        options: [
          'They had been wait for an hour.',
          'They had been waiting for an hour before the gate opened.',
          'They were been waiting before the gate opened.',
          'They have been waiting before the gate opened yesterday.',
        ],
        correctIndex: 1,
        explanation: 'Requires "had been + verb-ing".',
      },
    ],
  },
  {
    id: 'simple-future',
    section: 'tenses',
    title: '9. Simple Future Tense',
    tamilTitle: 'சாதாரண எதிர்காலம்',
    level: 'Beginner',
    simpleDefinition: 'Expresses upcoming plans, promises, spontaneous decisions, and predictions.',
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
    realWorldApplication: 'Used daily for commitments ("I will send the notes tonight") and goals.',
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
    practiceQuestions: [
      {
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
      {
        question: 'Complete: "I am sure Divya ___ a great presentation tomorrow."',
        options: ['will give', 'will gives', 'will gave', 'giving'],
        correctIndex: 0,
        explanation: '"will + base verb (give)" forms Simple Future.',
      },
    ],
  },
  {
    id: 'future-continuous',
    section: 'tenses',
    title: '10. Future Continuous Tense',
    tamilTitle: 'தொடர் எதிர்காலம்',
    level: 'Intermediate',
    simpleDefinition: 'Describes an action that will be actively happening at a future time.',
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
    realWorldApplication: 'Polite way to ask about someone’s schedule ("Will you be using the projector later?").',
    exercise: {
      question: 'Fill in: "At 6 p.m. tomorrow, Ananya ___ her piano lesson."',
      options: ['will taking', 'will be taking', 'takes', 'was taking'],
      correctIndex: 1,
      explanation: 'An action in progress at a specific future time takes "will be taking".',
    },
    practiceQuestions: [
      {
        question: 'Fill in: "At 6 p.m. tomorrow, Ananya ___ her piano lesson."',
        options: ['will taking', 'will be taking', 'takes', 'was taking'],
        correctIndex: 1,
        explanation: 'An action in progress at a specific future time takes "will be taking".',
      },
      {
        question: 'Which sentence uses Future Continuous properly?',
        options: [
          'This time tomorrow, we will be flying over Chennai.',
          'This time tomorrow, we will flying over Chennai.',
          'This time tomorrow, we are will flying.',
          'This time tomorrow, we flown.',
        ],
        correctIndex: 0,
        explanation: 'Uses "will be + verb-ing".',
      },
    ],
  },
  {
    id: 'future-perfect',
    section: 'tenses',
    title: '11. Future Perfect Tense',
    tamilTitle: 'முற்று எதிர்காலம்',
    level: 'Advanced',
    simpleDefinition: 'Projects forward to look back at an action completed before a future deadline.',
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
    realWorldApplication: 'Great for project milestones and goal setting ("By May, I will have completed the course").',
    exercise: {
      question: 'Complete: "By next Monday, Karthik ___ all ten chapters."',
      options: ['will read', 'will have read', 'is reading', 'has read'],
      correctIndex: 1,
      explanation: '"By next Monday" points to completion before a future deadline -> "will have read".',
    },
    practiceQuestions: [
      {
        question: 'Complete: "By next Monday, Karthik ___ all ten chapters."',
        options: ['will read', 'will have read', 'is reading', 'has read'],
        correctIndex: 1,
        explanation: '"By next Monday" points to completion before a future deadline -> "will have read".',
      },
      {
        question: 'Complete: "Before the guests arrive, we ___ the decorations."',
        options: ['will finished', 'will have finished', 'have finish', 'finished'],
        correctIndex: 1,
        explanation: '"will have + V3 (finished)" shows completion prior to another future event.',
      },
    ],
  },
  {
    id: 'future-perfect-continuous',
    section: 'tenses',
    title: '12. Future Perfect Continuous Tense',
    tamilTitle: 'முற்றுத் தொடர் எதிர்காலம்',
    level: 'Advanced',
    simpleDefinition: 'Measures total ongoing duration up to a milestone moment in the future.',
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
    realWorldApplication: 'Celebrates anniversaries and long-term dedication ("Next week, I will have been coding for five years").',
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
    practiceQuestions: [
      {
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
      {
        question: 'Select the accurate milestone sentence:',
        options: [
          'By July, she will have been teaching for ten years.',
          'By July, she will been teaching for ten years.',
          'By July, she will has been teaching for ten years.',
          'By July, she has teaching for ten years.',
        ],
        correctIndex: 0,
        explanation: 'Always keep "will have been + -ing" regardless of subject.',
      },
    ],
  },

  // ADVANCED GRAMMAR
  {
    id: 'active-passive-voice',
    section: 'advanced',
    title: 'Active & Passive Voice',
    tamilTitle: 'செய்வினை மற்றும் செயப்பாட்டுவினை',
    level: 'Intermediate',
    simpleDefinition: 'Two ways to frame an action: spotlighting who performs it (Active) or who receives it (Passive).',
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
    realWorldApplication:
      'Active voice makes emails direct and energetic; Passive voice suits science lab reports ("The solution was heated to 80°C").',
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
    practiceQuestions: [
      {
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
      {
        question: 'Choose the right passive form for: "The librarian organizes the shelves."',
        options: [
          'The shelves is organized by the librarian.',
          'The shelves are organized by the librarian.',
          'The shelves were organize by the librarian.',
          'The shelves organized by the librarian.',
        ],
        correctIndex: 1,
        explanation: 'Plural object "shelves" becomes plural subject -> "are organized".',
      },
    ],
  },
  {
    id: 'direct-indirect-speech',
    section: 'advanced',
    title: 'Direct & Indirect (Reported) Speech',
    tamilTitle: 'நேர்க்கூற்று மற்றும் அயற்கூற்று',
    level: 'Intermediate',
    simpleDefinition: 'Quoting exact spoken words directly versus reporting what someone said later.',
    formula: 'Direct: S said, "..." | Indirect: S said that + shifted pronoun + backshifted tense',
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
    realWorldApplication:
      'Crucial when summarizing what a teacher, manager, or friend told you in conversation.',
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
    practiceQuestions: [
      {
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
      {
        question: 'Report this question: She asked, "Where are you going?"',
        options: [
          'She asked where was I going.',
          'She asked where I was going.',
          'She asked where am I going.',
          'She asked that where I went.',
        ],
        correctIndex: 1,
        explanation: 'Reported questions put the subject ("I") before the verb ("was going").',
      },
    ],
  },
  {
    id: 'conditionals-modals',
    section: 'advanced',
    title: 'Conditional Clauses (Zero, First, Second, Third)',
    tamilTitle: 'நிபந்தனை வாக்கியங்கள் (Conditional Clauses)',
    level: 'Advanced',
    simpleDefinition: 'If-statements showing facts, likely future outcomes, imaginary scenarios, and past hypotheticals.',
    formula: 'Zero: If+V1, V1 | First: If+V1, will+V1 | Second: If+V2, would+V1 | Third: If+had+V3, would have+V3',
    englishExplanation:
      'Conditionals express cause and result under real or imaginary conditions: Zero for facts, First for real possibilities, Second for imaginary situations now, and Third for unreal past reflections.',
    tamilExplanation:
      '"ஒருவேளை இப்படி நடந்தால்..." என்ற நிபந்தனைகளை Conditionals கூறுகின்றன. உண்மை, சாத்தியம் மற்றும் கற்பனை நிலைகளுக்குத் தனித்தனி அமைப்புகள் உள்ளன.',
    examples: [
      'Zero: If you heat ice, it melts.',
      'First: If you practice daily, your fluency will grow.',
      'Second: If I had wings, I would travel across oceans.',
      'Third: If we had left earlier, we would have caught the bus.',
    ],
    commonMistake: {
      wrong: 'If I will study hard, I will pass.',
      right: 'If I study hard, I will pass.',
      reason: 'In First Conditional, do not put "will" inside the "if" clause.',
    },
    realWorldApplication:
      'Used in science explanations, negotiation ("If we ship today, you will receive it Friday"), and polite advice ("If I were you...").',
    exercise: {
      question: 'Complete the Second Conditional: "If I ___ more time, I would learn calligraphy."',
      options: ['have', 'had', 'will have', 'having'],
      correctIndex: 1,
      explanation: 'Second Conditional uses Simple Past ("had") in the if-clause paired with "would + V1".',
    },
    practiceQuestions: [
      {
        question: 'Complete the Second Conditional: "If I ___ more time, I would learn calligraphy."',
        options: ['have', 'had', 'will have', 'having'],
        correctIndex: 1,
        explanation: 'Second Conditional uses Simple Past ("had") in the if-clause paired with "would + V1".',
      },
      {
        question: 'Complete the First Conditional: "If the rain stops, we ___ outside."',
        options: ['will go', 'would go', 'went', 'had gone'],
        correctIndex: 0,
        explanation: 'Real future possibility ("stops" -> Present) pairs with "will + V1".',
      },
    ],
  },
  {
    id: 'modal-verbs',
    section: 'advanced',
    title: 'Modal Verbs (Ability, Permission & Obligation)',
    tamilTitle: 'துணை வினைச்சொற்கள் (Modal Verbs)',
    level: 'Intermediate',
    simpleDefinition: 'Special helping verbs (can, could, may, might, must, should) that add attitude without changing for he/she/it.',
    formula: 'Subject + Modal + Base Verb (V1 — never add -s or "to")',
    englishExplanation:
      'Modals express ability (can/could), possibility (may/might), advice (should), or strong obligation (must/have to). Never place "to" or add "-s" after a modal.',
    tamilExplanation:
      'திறன் (can), அனுமதி (may/could), அறிவுரை (should), கட்டாயம் (must) ஆகியவற்றை Modal verbs காட்டுகின்றன. இவற்றுக்குப் பின் எப்போதும் V1 வினைச்சொல்லே வரும்.',
    examples: [
      'Could you explain this rule once more? (Polite request)',
      'Students must wear ID cards inside the campus. (Obligation)',
      'It might rain later this evening. (Possibility)',
    ],
    commonMistake: {
      wrong: 'She must to study before the exam.',
      right: 'She must study before the exam.',
      reason: 'Do not put "to" after modal verbs like "must", "can", or "should".',
    },
    realWorldApplication:
      'Turns blunt commands ("Give me the book") into courteous requests ("Could you lend me that book?").',
    exercise: {
      question: 'Choose the right modal form:',
      options: [
        'He cans solve the puzzle.',
        'He can solves the puzzle.',
        'He can to solve the puzzle.',
        'He can solve the puzzle.',
      ],
      correctIndex: 3,
      explanation: 'Modals never take -s and always connect directly to the base verb ("solve").',
    },
    practiceQuestions: [
      {
        question: 'Choose the right modal form:',
        options: [
          'He cans solve the puzzle.',
          'He can solves the puzzle.',
          'He can to solve the puzzle.',
          'He can solve the puzzle.',
        ],
        correctIndex: 3,
        explanation: 'Modals never take -s and always connect directly to the base verb ("solve").',
      },
      {
        question: 'Which modal expresses gentle advice?',
        options: ['should', 'must', 'might', 'shall'],
        correctIndex: 0,
        explanation: '"Should" recommends what is wise or helpful.',
      },
    ],
  },
  {
    id: 'relative-noun-adverb-clauses',
    section: 'advanced',
    title: 'Relative, Noun, Adjective & Adverb Clauses',
    tamilTitle: 'சார்பு வாக்கிய வகைகள் (Clauses)',
    level: 'Advanced',
    simpleDefinition: 'Three dependent clause types that act like a noun, an adjective (describing a noun), or an adverb (time/reason/place).',
    formula: 'Relative/Adjective: who/which/that + V | Noun: what/that/whether... | Adverb: when/because/although...',
    englishExplanation:
      'Adjective (relative) clauses use "who", "whom", "whose", "which", or "that" to describe a noun. Noun clauses act as a subject or object ("What she said is true"). Adverb clauses tell when, why, where, or under what condition an action happens.',
    tamilExplanation:
      'Noun clause பெயர்ச்சொல் போலவும், Adjective/Relative clause பெயரடை போலவும், Adverb clause நேரம்/காரணம்/விதம் காட்டும் வினையடை போலவும் செயல்படுகின்றன.',
    examples: [
      'Adjective/Relative Clause: The scientist who discovered this star received an award.',
      'Noun Clause: What she suggested helped the entire class.',
      'Adverb Clause: We stayed indoors until the storm passed.',
    ],
    commonMistake: {
      wrong: 'The boy which won the race is my friend.',
      right: 'The boy who won the race is my friend.',
      reason: 'Use "who" or "that" for people; use "which" or "that" for things and animals.',
    },
    realWorldApplication:
      'Lets you combine two short ideas neatly ("I met a teacher. She taught Tamil." -> "I met a teacher who taught Tamil.").',
    exercise: {
      question: 'In "The book that rests on the table belongs to Priya," what type is "that rests on the table"?',
      options: ['Noun clause', 'Adjective (Relative) clause', 'Adverb clause', 'Main clause'],
      correctIndex: 1,
      explanation: 'It begins with relative pronoun "that" and modifies the noun "book".',
    },
    practiceQuestions: [
      {
        question: 'In "The book that rests on the table belongs to Priya," what type is "that rests on the table"?',
        options: ['Noun clause', 'Adjective (Relative) clause', 'Adverb clause', 'Main clause'],
        correctIndex: 1,
        explanation: 'It begins with relative pronoun "that" and modifies the noun "book".',
      },
      {
        question: 'Choose the Noun Clause:',
        options: [
          'who lives next door',
          'because it rained',
          'that honesty matters most',
          'when the train arrived',
        ],
        correctIndex: 2,
        explanation: '"that honesty matters most" can act as a direct object ("I know that honesty matters most").',
      },
    ],
  },
  {
    id: 'verbals-parallel-punctuation',
    section: 'advanced',
    title: 'Gerunds, Infinitives, Participles & Parallelism',
    tamilTitle: 'தொழிற்பெயர், Participle & இணை அமைப்பு',
    level: 'Advanced',
    simpleDefinition: 'Verb forms acting as nouns (Gerunds: -ing), goals (Infinitives: to+V1), or adjectives (Participles), plus balanced list symmetry.',
    formula: 'Gerund: V-ing as Noun | Infinitive: to + V1 | Participle: V-ing / V3 as Adjective',
    englishExplanation:
      'Gerunds (-ing nouns like "Reading helps") and infinitives ("to learn") act as nouns or goals. Participles ("the glowing lantern", "the broken cup") describe nouns as adjectives, while parallel structure keeps list items balanced.',
    tamilExplanation:
      'Gerund (Verb+ing பெயர்ச்சொல்லாக), Infinitive (to+Verb), Participle (வினை வடிவப் பெயரடை) மற்றும் Parallelism (சீரான இலக்கண அமைப்பு) ஆகியவை உயர்நிலை ஆங்கிலத்திற்கு மிகவும் அவசியம்.',
    examples: [
      'Swimming builds stamina. (Gerund)',
      'She hopes to publish her short story. (Infinitive)',
      'The glowing lantern lit the quiet path. (Present Participle)',
      'She enjoys reading, writing, and sketching. (Parallel structure)',
    ],
    commonMistake: {
      wrong: 'He likes swimming, running, and to cycle.',
      right: 'He likes swimming, running, and cycling.',
      reason: 'Items in a list should match grammatically (all gerunds: -ing).',
    },
    realWorldApplication:
      'Parallel verbs give speeches rhythm and make resume bullet points crisp ("Designed, tested, and launched").',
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
    practiceQuestions: [
      {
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
      {
        question: 'In "The smiling child waved goodbye," what is "smiling"?',
        options: ['Gerund', 'Present Participle', 'Infinitive', 'Finite main verb'],
        correctIndex: 1,
        explanation: '"Smiling" ends in -ing and describes the noun "child", so it is a present participle.',
      },
    ],
  },
  {
    id: 'punctuation-mastery',
    section: 'sentence',
    title: 'Punctuation Mastery (Comma, Semicolon, Colon, Apostrophe)',
    tamilTitle: 'நிறுத்தக்குறிகள் (Punctuation)',
    level: 'Intermediate',
    simpleDefinition: 'Visual marks that guide breathing, clarify pauses, show ownership, and separate ideas cleanly.',
    formula: 'Comma (pause/lists) | Semicolon (links 2 ICs) | Colon (introduces list/explanation) | Apostrophe (possession/contraction)',
    englishExplanation:
      'Commas separate list items and introductory phrases. Semicolons join two closely related complete sentences without "and". Colons introduce a list or explanation after a complete sentence. Apostrophes show possession ("Maya\'s book") or missing letters ("don\'t"), never plural nouns.',
    tamilExplanation:
      'வாக்கியத்தின் பொருள் தெளிவாக இருக்க Comma (,), Semicolon (;), Colon (:), Apostrophe (\') ஆகியவை சரியான இடத்தில் பயன்பட வேண்டும்.',
    examples: [
      'Bring three items: a notebook, a pen, and a dictionary.',
      'The rain stopped; the streets sparkled in the sun.',
      'That is Aarav’s guitar, and it sounds warm.',
    ],
    commonMistake: {
      wrong: 'The dog wagged it’s tail at the student’s.',
      right: 'The dog wagged its tail at the students.',
      reason: '"Its" shows possession (no apostrophe; "it\'s" means "it is"), and plural nouns like "students" never take an apostrophe.',
    },
    realWorldApplication:
      'Small punctuation details protect clarity in business emails, dates, lists, and academic citations.',
    exercise: {
      question: 'Pick the sentence with correct apostrophe and possession usage:',
      options: [
        'The book lost it’s cover.',
        'The book lost its cover.',
        'All student’s arrived on time.',
        'She bought three apple’s.',
      ],
      correctIndex: 1,
      explanation: 'Possessive determiner "its" takes no apostrophe.',
    },
    practiceQuestions: [
      {
        question: 'Pick the sentence with correct apostrophe and possession usage:',
        options: [
          'The book lost it’s cover.',
          'The book lost its cover.',
          'All student’s arrived on time.',
          'She bought three apple’s.',
        ],
        correctIndex: 1,
        explanation: 'Possessive determiner "its" takes no apostrophe.',
      },
      {
        question: 'Which punctuation correctly joins two closely related complete sentences without "and"?',
        options: ['A comma', 'A semicolon (;)', 'A colon (:)', 'An apostrophe'],
        correctIndex: 1,
        explanation: 'A semicolon cleanly links two related independent clauses.',
      },
    ],
  },
  {
    id: 'common-grammar-mistakes',
    section: 'basic',
    title: 'Common Grammar Mistakes & Clean Fixes',
    tamilTitle: 'பொதுவான இலக்கணப் பிழைகளும் திருத்தங்களும்',
    level: 'Beginner',
    simpleDefinition: 'High-frequency grammar traps Tamil and English learners encounter daily—and how to avoid them.',
    formula: 'didn’t + V1 | return (not return back) | discuss (not discuss about) | information (uncountable)',
    englishExplanation:
      'Watch out for redundant expressions ("revert back", "repeat again"), uncountable nouns treated as plural ("informations", "advices", "furnitures"), and double past forms ("did went").',
    tamilExplanation:
      '"discuss about", "return back", "informations", "more better" போன்ற அடிக்கடி நிகழும் பிழைகளைத் தவிர்த்துத் தூய ஆங்கிலத்தில் எழுதப் பழகுங்கள்.',
    examples: [
      'Incorrect: Please give me some advices. -> Correct: Please give me some advice.',
      'Incorrect: Let us discuss about the exam. -> Correct: Let us discuss the exam.',
      'Incorrect: This book is more better. -> Correct: This book is much better.',
    ],
    commonMistake: {
      wrong: 'She gave me many useful informations.',
      right: 'She gave me a lot of useful information.',
      reason: '"Information" and "advice" are uncountable in English and do not take -s.',
    },
    realWorldApplication:
      'Polishes workplace emails ("revert" -> "reply", "prepone" -> "bring forward") and academic writing instantly.',
    exercise: {
      question: 'Choose the cleanest, mistake-free sentence:',
      options: [
        'We discussed about the science fair yesterday.',
        'Please return back the library book on Monday.',
        'Could you share some helpful advice with me?',
        'He is more taller than his brother.',
      ],
      correctIndex: 2,
      explanation: '"Advice" is correctly uncountable without -s, and no redundant prepositions are used.',
    },
    practiceQuestions: [
      {
        question: 'Choose the cleanest, mistake-free sentence:',
        options: [
          'We discussed about the science fair yesterday.',
          'Please return back the library book on Monday.',
          'Could you share some helpful advice with me?',
          'He is more taller than his brother.',
        ],
        correctIndex: 2,
        explanation: '"Advice" is correctly uncountable without -s, and no redundant prepositions are used.',
      },
      {
        question: 'Fix the double past error: "Why did you ___ so early?"',
        options: ['left', 'leave', 'leaving', 'leaves'],
        correctIndex: 1,
        explanation: 'Whenever "did" appears in a past question or negative, always use base verb V1 ("leave").',
      },
    ],
  },
  // IDIOMS, PHRASAL VERBS & ADVANCED VOCABULARY
  {
    id: 'english-idioms',
    section: 'vocabulary',
    title: 'Idioms & Figurative Expressions',
    tamilTitle: 'மரபுத்தொடர்கள் (English Idioms)',
    level: 'Intermediate',
    simpleDefinition: 'Fixed natural expressions whose figurative meaning differs from the literal words inside them.',
    formula: 'Fixed expression = Cultural / Figurative Meaning (never alter core words)',
    englishExplanation:
      'An idiom communicates an idea vividly in a fixed phrase—for instance, "break the ice" means starting a friendly conversation, not breaking frozen water.',
    tamilExplanation:
      'Idiom என்பது சொற்களின் நேரடிப் பொருளைத் தாண்டி, ஒரு மரபார்ந்த கருத்தை அழகாக வெளிப்படுத்தும் நிலைத்த சொற்றொடராகும்.',
    examples: [
      'A warm smile helped break the ice at the start of the meeting. (Ease tension)',
      'Getting this scholarship was a blessing in disguise after missing the earlier trip. (Hidden good)',
      'She always goes the extra mile to help younger students. (Makes extra effort)',
    ],
    commonMistake: {
      wrong: 'Let us break the cold ice before the interview.',
      right: 'Let us break the ice before the interview.',
      reason: 'Idioms are fixed expressions; adding or swapping words like "cold" breaks the idiom.',
    },
    realWorldApplication:
      'Makes spoken conversations, presentations, and IELTS speaking responses sound natural and fluent when used sparingly in the right context.',
    exercise: {
      question: 'What does "once in a blue moon" mean?',
      options: [
        'Happening very rarely',
        'Happening every night',
        'Happening on Mondays',
        'Happening under water',
      ],
      correctIndex: 0,
      explanation: '"Once in a blue moon" means something happens very rarely.',
    },
    practiceQuestions: [
      {
        question: 'What does "once in a blue moon" mean?',
        options: [
          'Happening very rarely',
          'Happening every night',
          'Happening on Mondays',
          'Happening under water',
        ],
        correctIndex: 0,
        explanation: '"Once in a blue moon" means something happens very rarely.',
      },
      {
        question: 'In "After months of hard work, they decided to call it a day," what does "call it a day" mean?',
        options: [
          'Stop working for the day',
          'Check the calendar',
          'Start a brand-new project',
          'Celebrate a birthday',
        ],
        correctIndex: 0,
        explanation: '"Call it a day" means deciding to stop working on something because you have done enough.',
      },
    ],
  },
  {
    id: 'phrasal-verbs',
    section: 'vocabulary',
    title: 'Phrasal Verbs (Verb + Particle Combinations)',
    tamilTitle: 'கூட்டு வினைச்சொற்கள் (Phrasal Verbs)',
    level: 'Intermediate',
    simpleDefinition: 'Verb + preposition/adverb combinations that create a fresh everyday meaning together.',
    formula: 'Base Verb + Particle (up / out / off / on / into) -> New Idiomatic Meaning',
    englishExplanation:
      'Phrasal verbs combine a common verb with a particle ("give up", "look up", "put off") to express an action naturally. Some are separable ("turn the light off"), while pronouns always sit in the middle ("turn it off").',
    tamilExplanation:
      'ஒரு வினைச்சொல்லும் (Verb) முன்னிடைச்சொல்லும் (Particle) இணைந்து புதிய பொருளைத் தருவது Phrasal Verb ஆகும். எ.கா: give up (விட்டுவிடு), put off (தள்ளிப்போடு).',
    examples: [
      'Please look up the unfamiliar word in the dictionary. (Search for information)',
      'We had to put off the outdoor picnic because of heavy rain. (Postpone)',
      'Never give up when a concept feels difficult at first. (Quit trying)',
    ],
    commonMistake: {
      wrong: 'Please turn off it before leaving the lab.',
      right: 'Please turn it off before leaving the lab.',
      reason: 'With separable phrasal verbs, pronoun objects ("it", "them") must come between the verb and particle.',
    },
    realWorldApplication:
      'Essential for natural spoken English ("bring up a point", "follow up on an email", "run out of time").',
    exercise: {
      question: 'Choose the sentence with correct pronoun placement:',
      options: [
        'She picked up it carefully.',
        'She picked it up carefully.',
        'She it picked up carefully.',
        'She picked carefully it up.',
      ],
      correctIndex: 1,
      explanation: 'Pronouns ("it") go between "picked" and "up" in separable phrasal verbs.',
    },
    practiceQuestions: [
      {
        question: 'Choose the sentence with correct pronoun placement:',
        options: [
          'She picked up it carefully.',
          'She picked it up carefully.',
          'She it picked up carefully.',
          'She picked carefully it up.',
        ],
        correctIndex: 1,
        explanation: 'Pronouns ("it") go between "picked" and "up" in separable phrasal verbs.',
      },
      {
        question: 'Which phrasal verb means "to investigate or examine carefully"?',
        options: ['look into', 'look after', 'run into', 'call off'],
        correctIndex: 0,
        explanation: '"Look into" means to investigate; "call off" means cancel; "look after" means care for.',
      },
    ],
  },
  {
    id: 'advanced-vocabulary',
    section: 'vocabulary',
    title: 'Advanced Vocabulary & Precision Word Choice',
    tamilTitle: 'உயர்நிலைச் சொற்களஞ்சியம் (Advanced Vocabulary)',
    level: 'Advanced',
    simpleDefinition: 'Replacing vague modifiers ("very good", "big problem") with precise, high-impact vocabulary.',
    formula: 'Vague Word + "very" -> Single Precise Word (e.g., very clear -> lucid / explicit)',
    englishExplanation:
      'Strong writers choose exact verbs and adjectives that carry clear tone and nuance ("mitigate" instead of "make less bad", "pragmatic" instead of "practical in a realistic way"). Always match register to your audience.',
    tamilExplanation:
      '"Very good", "big" போன்ற பொதுவான சொற்களுக்குப் பதிலாகத் துல்லியமான உயர்நிலைச் சொற்களைத் (Precision Words) தேர்ந்தெடுப்பது எழுத்து மற்றும் பேச்சுத் திறனை உயர்த்தும்.',
    examples: [
      'Instead of "very careful", use "meticulous" (நுணுக்கமான கவனம் கொண்ட).',
      'Instead of "short-lasting", use "ephemeral" (குறுகிய காலமே நீடிக்கும்).',
      'Instead of "make a problem smaller", use "mitigate" (தீவிரத்தைக் குறை).',
    ],
    commonMistake: {
      wrong: 'We should utilize this very unique opportunity to ameliorate the snacks.',
      right: 'We should seize this rare opportunity to improve the refreshments.',
      reason: 'Avoid forcing ornate words unnaturally or adding "very" before absolute words like "unique"; match precision with natural clarity.',
    },
    realWorldApplication:
      'Elevates essays, research summaries, and executive reports when every verb carries exact meaning without clutter.',
    exercise: {
      question: 'Which precise word best replaces "make a harsh situation less severe"?',
      options: ['Mitigate', 'Exaggerate', 'Postpone', 'Hesitate'],
      correctIndex: 0,
      explanation: '"Mitigate" means to make something harmful, unpleasant, or severe less intense.',
    },
    practiceQuestions: [
      {
        question: 'Which precise word best replaces "make a harsh situation less severe"?',
        options: ['Mitigate', 'Exaggerate', 'Postpone', 'Hesitate'],
        correctIndex: 0,
        explanation: '"Mitigate" means to make something harmful, unpleasant, or severe less intense.',
      },
      {
        question: 'Which sentence uses an advanced vocabulary upgrade naturally?',
        options: [
          'Her meticulous notes made the complex chapter easy to revise.',
          'Her meticulous notes were very much bigly helpful.',
          'She ephemeralized her coffee before studying.',
          'The pragmatic rock danced happily.',
        ],
        correctIndex: 0,
        explanation: '"Meticulous" accurately describes careful, thorough study notes.',
      },
    ],
  },
];
