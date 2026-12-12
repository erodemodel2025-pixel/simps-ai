import type { QuizQuestionItem, QuizQuestionType, SpacedReviewCard } from '../shared/types';
import { GRAMMAR_CURRICULUM } from './grammarCurriculum';

export const CORE_QUIZ_BANK: QuizQuestionItem[] = [
  {
    id: 'qz-mcq-meticulous',
    type: 'multiple_choice',
    topic: 'Vocabulary',
    difficulty: 'Intermediate',
    prompt: 'Which word best describes a watchmaker checking every tiny gear carefully?',
    tamilHint: 'மிக நுணுக்கமான கவனம் கொண்ட',
    options: ['Meticulous', 'Careless', 'Ephemeral', 'Boisterous'],
    correctAnswer: 'Meticulous',
    explanation: 'Meticulous means showing great attention to precision and detail.',
    tamilExplanation: 'Meticulous என்றால் சிறிய விவரங்களிலும் மிகக் கவனமாக இருத்தல்.',
  },
  {
    id: 'qz-fill-petrichor',
    type: 'fill_blank',
    topic: 'Vocabulary',
    difficulty: 'Intermediate',
    prompt: 'Fill in the blank: "Stepping outside after the summer shower, we breathed in the warm ___."',
    options: ['petrichor', 'acronym', 'velocity', 'antonym'],
    correctAnswer: 'petrichor',
    explanation: 'Petrichor is the earthy scent produced when rain falls on dry soil.',
    tamilExplanation: 'வறண்ட மண்ணில் முதல் மழை விழும்போது எழும் மண் வாசனை Petrichor.',
  },
  {
    id: 'qz-corr-did',
    type: 'sentence_correction',
    topic: 'Simple Past Tense',
    difficulty: 'Beginner',
    prompt: 'Choose the grammatically correct sentence:',
    options: [
      'Did she went to the library yesterday?',
      'Did she go to the library yesterday?',
      'Was she go to the library yesterday?',
      'Does she went to the library yesterday?',
    ],
    correctAnswer: 'Did she go to the library yesterday?',
    explanation: 'After auxiliary "Did", always use the base verb V1 ("go").',
    tamilExplanation: '"Did" வந்தால் எப்போதும் வினைச்சொல்லின் அடிப்படை வடிவம் (go) மட்டுமே வர வேண்டும்.',
  },
  {
    id: 'qz-match-synonym-set',
    type: 'word_matching',
    topic: 'Vocabulary',
    difficulty: 'Beginner',
    prompt: 'Match each English word to its right meaning/Tamil clue by picking the correct pair summary:',
    matchingPairs: [
      { left: 'Serene', right: 'Calm and peaceful (அமைதியான)' },
      { left: 'Ephemeral', right: 'Lasting a short time (நொடிப்பொழுதான)' },
      { left: 'Eloquent', right: 'Fluent and persuasive (சொல்வளம் மிக்க)' },
    ],
    options: [
      'Serene = Calm; Ephemeral = Short-lived; Eloquent = Fluent',
      'Serene = Loud; Ephemeral = Permanent; Eloquent = Silent',
      'Serene = Brief; Ephemeral = Calm; Eloquent = Angry',
      'Serene = Careless; Ephemeral = Fluent; Eloquent = Temporary',
    ],
    correctAnswer: 'Serene = Calm; Ephemeral = Short-lived; Eloquent = Fluent',
    explanation: 'Serene means calm; ephemeral means short-lived; eloquent means expressive.',
    tamilExplanation: 'Serene = அமைதியான, Ephemeral = தற்காலிகமான, Eloquent = தெளிவான பேச்சுத் திறன்.',
  },
  {
    id: 'qz-syn-resilient',
    type: 'synonym_id',
    topic: 'Synonyms',
    difficulty: 'Intermediate',
    prompt: 'Select the closest synonym for "Resilient":',
    options: ['Adaptable & strong', 'Fragile', 'Indifferent', 'Hesitant'],
    correctAnswer: 'Adaptable & strong',
    explanation: 'Resilient describes recovering quickly and staying strong after difficulty.',
    tamilExplanation: 'சவால்களிலிருந்து விரைவில் மீண்டு எழும் வலிமையைக் குறிக்கும்.',
  },
  {
    id: 'qz-ant-abundant',
    type: 'antonym_id',
    topic: 'Antonyms',
    difficulty: 'Beginner',
    prompt: 'Choose the clearest antonym (opposite) of "Abundant":',
    options: ['Plentiful', 'Scarce', 'Cheerful', 'Vivid'],
    correctAnswer: 'Scarce',
    explanation: 'Abundant means plentiful; scarce means very rare or insufficient.',
    tamilExplanation: 'Abundant (நிறைவான) என்பதன் எதிர்ச்சொல் Scarce (அரிதான / பற்றாக்குறையான).',
  },
  {
    id: 'qz-gram-sva',
    type: 'grammar_correction',
    topic: 'Subject-Verb Agreement',
    difficulty: 'Intermediate',
    prompt: 'Fix the subject–verb agreement error in: "Everyone in both classes are ready for the debate."',
    options: [
      'Everyone in both classes is ready for the debate.',
      'Everyone in both classes were ready for the debate.',
      'Everyone in both classes am ready for the debate.',
      'Everyone in both class are ready for the debate.',
    ],
    correctAnswer: 'Everyone in both classes is ready for the debate.',
    explanation: '"Everyone" is an indefinite singular pronoun and takes "is".',
    tamilExplanation: '"Everyone" ஒருமைச் சொல்லாகக் கருதப்படுவதால் "is" பயன்படுத்த வேண்டும்.',
  },
  {
    id: 'qz-ctx-bank',
    type: 'contextual_vocab',
    topic: 'Contextual Meaning',
    difficulty: 'Intermediate',
    prompt: 'In "The hikers rested on the grassy bank before crossing," what does "bank" mean?',
    contextSentence: 'The hikers rested on the grassy bank before crossing.',
    options: [
      'A financial institution',
      'Sloping ground alongside a river',
      'A row of switches',
      'To tilt an airplane',
    ],
    correctAnswer: 'Sloping ground alongside a river',
    explanation: 'Words like "hikers", "grassy", and "crossing" point to the riverside meaning of "bank".',
    tamilExplanation: 'இங்கு "bank" என்பது ஆற்றங்கரை (நதிக்கரையின் மேடு) என்ற பொருளில் வந்துள்ளது.',
  },
  {
    id: 'qz-pron-honest',
    type: 'pronunciation_id',
    topic: 'Pronunciation',
    difficulty: 'Beginner',
    prompt: 'Listen or check the spelling of "Honest" — which letter is silent when spoken aloud?',
    audioWord: 'honest',
    options: ['Silent "h" (/ˈɒn.ɪst/)', 'Silent "n"', 'Silent "s"', 'Silent "t"'],
    correctAnswer: 'Silent "h" (/ˈɒn.ɪst/)',
    explanation: '"Honest" begins with a vowel sound because the initial "h" is silent—so we say "an honest answer".',
    tamilExplanation: '"Honest" என்ற சொல்லில் முதல் எழுத்தான "h" உச்சரிக்கப்படுவதில்லை (/ஆனஸ்ட்/).',
  },
  {
    id: 'qz-construct-order',
    type: 'sentence_construction',
    topic: 'Sentence Structure',
    difficulty: 'Beginner',
    prompt: 'Arrange these word tiles into a natural English sentence (Subject -> Verb -> Object):',
    wordTiles: ['reads', 'quietly.', 'Ananya', 'books', 'science'],
    correctAnswer: 'Ananya reads science books quietly.',
    explanation: 'English places the Subject ("Ananya") first, followed by the Verb ("reads"), Object ("science books"), and Adverb ("quietly.").',
    tamilExplanation: 'ஆங்கிலத்தில் முதலில் Subject (Ananya), அடுத்து Verb (reads), பிறகு Object (science books) வரும்.',
  },
  {
    id: 'qz-pron-conscientious',
    type: 'pronunciation_id',
    topic: 'Pronunciation',
    difficulty: 'Advanced',
    prompt: 'Which syllable carries primary stress in "Conscientious"?',
    audioWord: 'conscientious',
    options: ['con – sci – EN – tious', 'CON – sci – en – tious', 'con – SCI – en – tious', 'con – sci – en – TIOUS'],
    correctAnswer: 'con – sci – EN – tious',
    explanation: 'The main stress falls on the third syllable: "EN" (/ˌkɒn.ʃiˈen.ʃəs/).',
    tamilExplanation: 'மூன்றாவது அசையான "EN" மீது முதன்மை அழுத்தம் விழுகிறது.',
  },
  {
    id: 'qz-gram-conditional',
    type: 'grammar_correction',
    topic: 'Conditional Clauses',
    difficulty: 'Advanced',
    prompt: 'Pick the correct First Conditional sentence:',
    options: [
      'If she will practice daily, she improves.',
      'If she practices daily, she will improve.',
      'If she practiced daily, she will improve.',
      'If she had practiced daily, she will improve.',
    ],
    correctAnswer: 'If she practices daily, she will improve.',
    explanation: 'First Conditional pairs Simple Present in the if-clause with "will + base verb" in the result clause.',
    tamilExplanation: 'First Conditional-ல் If பகுதியில் Simple Present-ம், முடிவுப் பகுதியில் "will + V1"-ம் வரும்.',
  },
];

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildUniqueQuizSession(options: {
  difficulty: 'all' | 'Beginner' | 'Intermediate' | 'Advanced';
  topicFilter: string;
  savedCards: SpacedReviewCard[];
  count?: number;
}): QuizQuestionItem[] {
  const pool: QuizQuestionItem[] = [...CORE_QUIZ_BANK];

  for (const lesson of GRAMMAR_CURRICULUM) {
    const q = lesson.exercise;
    pool.push({
      id: `qz-curr-${lesson.id}`,
      type:
        lesson.section === 'sentence'
          ? 'grammar_correction'
          : lesson.section === 'vocabulary'
            ? 'contextual_vocab'
            : 'multiple_choice',
      topic:
        lesson.section === 'vocabulary' ? `Vocabulary · ${lesson.title}` : lesson.title,
      difficulty: lesson.level,
      prompt: q.question,
      options: q.options,
      correctAnswer: q.options[q.correctIndex],
      explanation: q.explanation,
      tamilExplanation: lesson.tamilTitle,
    });
  }

  for (const card of options.savedCards.slice(0, 5)) {
    const distractors = [
      'A sudden coastal windstorm',
      'To arrange numbers in descending order',
      'Relating to ancient stone tools',
    ].filter((d) => d.toLowerCase() !== card.englishMeaning.toLowerCase());
    pool.push({
      id: `qz-saved-${card.word.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      type: 'contextual_vocab',
      topic: 'Personal Dictionary',
      difficulty: 'Intermediate',
      prompt: `What is the meaning of your saved word "${card.word}"?`,
      tamilHint: card.tamilMeaning,
      options: shuffleArray([card.englishMeaning, ...distractors.slice(0, 3)]),
      correctAnswer: card.englishMeaning,
      explanation: `"${card.word}" (${card.partOfSpeech}) means: ${card.englishMeaning}`,
      tamilExplanation: card.tamilMeaning,
    });
  }

  const seenIds = new Set<string>();
  const seenPrompts = new Set<string>();
  const uniquePool = pool.filter((q) => {
    const normPrompt = q.prompt.trim().toLowerCase();
    if (seenIds.has(q.id) || seenPrompts.has(normPrompt)) return false;
    seenIds.add(q.id);
    seenPrompts.add(normPrompt);
    return true;
  });

  const filtered = uniquePool.filter((q) => {
    if (options.difficulty !== 'all' && q.difficulty !== options.difficulty) return false;
    if (options.topicFilter !== 'all') {
      const needle = options.topicFilter.toLowerCase();
      return (
        q.topic.toLowerCase().includes(needle) ||
        q.type.toLowerCase().includes(needle)
      );
    }
    return true;
  });

  const targetCount = options.count || 10;
  const sourceList = filtered.length >= 4 ? filtered : uniquePool;
  const shuffledSource = shuffleArray(sourceList);
  const pickedIds = new Set<string>();
  const diverseFirst: QuizQuestionItem[] = [];

  for (const item of shuffledSource) {
    if (diverseFirst.length >= targetCount) break;
    if (!diverseFirst.some((d) => d.type === item.type)) {
      diverseFirst.push(item);
      pickedIds.add(item.id);
    }
  }

  const remaining = shuffledSource.filter((item) => !pickedIds.has(item.id));
  const combined = [
    ...diverseFirst,
    ...remaining.slice(0, Math.max(0, targetCount - diverseFirst.length)),
  ];
  return shuffleArray(combined);
}

export const ALL_QUIZ_QUESTION_TYPES: QuizQuestionType[] = [
  'multiple_choice',
  'fill_blank',
  'sentence_correction',
  'word_matching',
  'synonym_id',
  'antonym_id',
  'grammar_correction',
  'contextual_vocab',
  'pronunciation_id',
  'sentence_construction',
];
