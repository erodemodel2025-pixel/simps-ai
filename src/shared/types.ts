export type StudentLevel =
  | 'beginner'
  | 'elementary'
  | 'intermediate'
  | 'upper-intermediate'
  | 'advanced';

export type ThemeMode = 'oxford' | 'neon' | 'swiss';
export type DictionarySourceTier = 'oxford_verified' | 'verified_dictionary' | 'simps_ai';
export type AudioSourceTier = 'oxford_verified' | 'verified_dictionary' | 'synthesized' | 'unavailable';
export type MascotVisibility = 'full' | 'compact' | 'hidden';
export type AnimationIntensity = 'rich' | 'reduced' | 'off';
export type FontScale = 'compact' | 'standard' | 'large';
export type AccentPreference = 'violet' | 'coral' | 'cyan' | 'pink';

export interface SynonymItem {
  word: string;
  englishMeaning: string;
  tamilMeaning: string;
  usageDifference: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
}

export interface AntonymItem {
  word: string;
  englishMeaning: string;
  tamilMeaning: string;
  differenceNote: string;
}

export interface WordFamilyItem {
  form: string;
  partOfSpeech: string;
  meaning: string;
  tamilMeaning: string;
  example: string;
}

export interface ExampleSentenceItem {
  sentence: string;
  tamilTranslation: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  usageExplanation: string;
  grammarChecked: boolean;
  validationNote: string;
}

export type ContextDomainOption =
  | 'Everyday conversation'
  | 'Academic writing'
  | 'Formal communication'
  | 'Informal communication'
  | 'Academic English'
  | 'Conversational English'
  | 'Business English'
  | 'Scientific English'
  | 'Literary English'
  | 'Internet slang'
  | 'Professional communication';

export interface ContextualMeaningItem {
  context: ContextDomainOption;
  explanation: string;
  tamilExplanation: string;
  samplePhrase: string;
}

export interface MultipleMeaningItem {
  senseLabel: string;
  partOfSpeech: string;
  englishMeaning: string;
  tamilMeaning: string;
  example: string;
}

export interface VisualSceneConcept {
  id: string;
  title: string;
  visualConcept: string;
  englishCaption: string;
  tamilCaption: string;
  motif:
    | 'laughter'
    | 'focus'
    | 'kindness'
    | 'strength'
    | 'balance'
    | 'motion'
    | 'light'
    | 'growth'
    | 'communication'
    | 'idea'
    | 'food'
    | 'conversation'
    | 'wellness'
    | 'technology'
    | 'science'
    | 'books'
    | 'weather'
    | 'nature'
    | 'time'
    | 'music'
    | 'water'
    | 'flight'
    | 'courage'
    | 'warning'
    | 'architecture'
    | 'emotions'
    | 'community'
    | 'mind'
    | 'speed'
    | 'astronomer'
    | 'entomologist'
    | (string & {});
  accentColor: string;
}

export type ImageProviderName =
  | 'Wikipedia'
  | 'Wikimedia Commons'
  | 'Openverse'
  | 'Unsplash'
  | 'Pexels'
  | 'Pixabay'
  | 'Nano Banana AI'
  | 'Google Flow'
  | 'SIMPS AI Concept Studio';

export type VisualDecision = 'APPROVE' | 'REJECT' | 'REVIEW';

export interface VisualRubricBreakdown {
  subjectMatch: number; // /35
  meaningMatch: number; // /25
  contextMatch: number; // /15
  metadataConsistency: number; // /10
  visualClarity: number; // /10
  educationalValue: number; // /5
  totalScore: number; // /100
  threshold: number; // 70
  passed: boolean;
}

export interface VisualVerificationReport {
  target_word: string;
  intended_meaning: string;
  visual_description: string;
  detected_objects: string[];
  semantic_match: boolean;
  directness_of_match: 'direct' | 'metaphorical' | 'weak' | 'none';
  misleading_content: boolean;
  decision: VisualDecision;
  rejection_reason?: string;
  confidenceScore?: number;
  relevanceReason?: string;
  rubric?: VisualRubricBreakdown;
  verifiedBy: 'gemini-vision' | 'curated-svg' | 'curated-anime' | 'metadata-filter' | 'safety-block';
}

export interface VisualResearchPlan {
  word: string;
  partOfSpeech: string;
  intendedMeaning: string;
  visualConcept: string;
  searchQueries: string[];
  requiredVisualElements: string[];
  forbiddenVisualElements: string[];
  illustratorFamily:
    | 'Language'
    | 'Nature'
    | 'Human behaviour'
    | 'Emotions'
    | 'Science'
    | 'Linguistics';
  svgTopic: string;
}

export interface ImageDiagnosticsInfo {
  modelConfigured: string;
  modelUsed?: string;
  status: 'generated' | 'verified' | 'fallback_svg' | 'paid_key_required' | 'quota_exhausted' | 'model_not_found' | 'error';
  httpStatus?: number;
  reason?: string;
  flowCreditsNotice?: string;
}

export interface VisualImageItem {
  id: string;
  title: string;
  imageUrl?: string;
  sourcePageUrl?: string;
  attribution: string;
  license?: string;
  provider?: ImageProviderName;
  concept: string;
  englishCaption: string;
  tamilCaption: string;
  kind: 'photo' | 'diagram' | 'ai' | 'conceptual';
  isAiGenerated?: boolean;
  motif?: VisualSceneConcept['motif'];
  accentColor?: string;
  verification?: VisualVerificationReport;
}

export interface TamilTranslationResult {
  word: string;
  tamilMeaning: string;
  tamilSimpleExplanation: string;
  contextNote?: string;
  senses?: {
    senseLabel: string;
    partOfSpeech: string;
    tamilMeaning: string;
    context: string;
  }[];
  sourceAttribution: string;
  verified: boolean;
  needsReview: boolean;
}

export interface QualityAssuranceReport {
  englishDefinitionOk: boolean;
  tamilNaturalnessOk: boolean;
  exampleCount: number;
  examplesVerifiedOk: boolean;
  visualDecision: VisualDecision | 'CURATED_SVG';
  noMisleadingVisuals: boolean;
  issues: string[];
}

export interface PosDefinitionGroup {
  partOfSpeech: string;
  definitions: {
    definition: string;
    example?: string;
    synonyms?: string[];
    antonyms?: string[];
  }[];
}

export interface WordFrequencyInfo {
  perMillion?: number;
  band: 'Very Common' | 'Common' | 'Moderate' | 'Uncommon' | 'Rare' | 'Unavailable';
  note: string;
}

export interface WordExplorationResult {
  word: string;
  correctSpelling: string;
  phonetic: string;
  ipa: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  ipaVariants?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  inflections?: string[];
  usageLabels?: string[];
  regionalVariations?: { region: string; note: string; term?: string }[];
  sourceTiers?: {
    providerTier: DictionarySourceTier;
    definitionTier: DictionarySourceTier;
    examplesTier: DictionarySourceTier;
    tamilTier: DictionarySourceTier;
    audioTier: AudioSourceTier;
    providerId: string;
    attributionText: string;
    licenseNote?: string;
  };
  contextualMatchReason?: string;
  syllables: string;
  partOfSpeech: string;
  partOfSpeechReason: string;
  sentenceFunctionExample: string;
  cefrLevel: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  usageContext: string;
  englishMeaning: string;
  difficultWordsExplained: { term: string; simpleMeaning: string }[];
  tamilMeaning: string;
  tamilSimpleExplanation: string;
  tamilSourceAttribution?: string;
  tamilNeedsReview?: boolean;
  isAmbiguous: boolean;
  ambiguousNote: string;
  multipleMeanings: MultipleMeaningItem[];
  allPartsOfSpeech?: PosDefinitionGroup[];
  contextualMeanings: ContextualMeaningItem[];
  synonyms: SynonymItem[];
  synonymsNote: string;
  hasDirectAntonyms: boolean;
  antonymsNote: string;
  antonyms: AntonymItem[];
  relatedWords?: string[];
  wordFamily: WordFamilyItem[];
  examples: ExampleSentenceItem[];
  etymology?: string;
  wordRoots?: string[];
  prefixesAndSuffixes?: {
    prefixes: string[];
    suffixes: string[];
  };
  usageNotes?: string;
  commonMistakes?: string;
  registerInfo?: {
    formal: string;
    informal: string;
  };
  collocations?: string[];
  idiomsAndExpressions?: {
    phrase: string;
    meaning: string;
  }[];
  frequencyData?: WordFrequencyInfo;
  verifiedSources?: string[];
  isAbstractConcept: boolean;
  imageSearchConcepts: string[];
  visualPlan?: VisualResearchPlan;
  visualScenes: VisualSceneConcept[];
  images: VisualImageItem[];
  imageDiagnostics?: ImageDiagnosticsInfo;
  qaReport?: QualityAssuranceReport;
  uncertaintyNote?: string;
  pronunciation?: PronunciationDossier;
  connotation?: 'positive' | 'negative' | 'neutral';
  registerContexts?: string[];
  moreToKnow?: MoreToKnowInsight | null;
  matchReason?: string;
  confusedWords?: { word: string; difference: string; example: string }[];
  commonSpellingMistakes?: string[];
  derivedWords?: string[];
  prefixVariations?: string[];
  suffixVariations?: string[];
  detectedContextDomain?: string;
  dataSourceAttribution?: {
    definition: 'verified' | 'ai';
    ipa: 'verified' | 'estimated';
    etymology: 'verified' | 'ai' | 'unavailable';
    examples: 'verified' | 'ai';
  };
}

export type MoreToKnowCategory =
  | 'etymology'
  | 'historical_origin'
  | 'linguistic_structure'
  | 'root_connection'
  | 'common_misunderstanding'
  | 'cultural_significance'
  | 'word_distinction'
  | 'unusual_grammar'
  | 'unusual_pronunciation'
  | 'semantic_shift';

export interface MoreToKnowInsight {
  visible: boolean;
  title: 'Did you know?' | 'More to discover';
  category: MoreToKnowCategory;
  summary: string;
  tamilSummary?: string;
  detailPoints?: string[];
}

export type VisualAgentState = 'searching' | 'creating' | 'ready' | 'fallback';

export type SearchErrorCategory =
  | 'invalid_word'
  | 'ambiguous'
  | 'no_match'
  | 'dictionary_unavailable'
  | 'reverse_unavailable'
  | 'translation_unavailable'
  | 'pronunciation_unavailable'
  | 'image_unavailable'
  | 'network_timeout'
  | 'rate_limited';

export interface StageEnrichmentResult {
  word: string;
  examples: ExampleSentenceItem[];
  etymology?: string;
  wordRoots?: string[];
  prefixesAndSuffixes?: {
    prefixes: string[];
    suffixes: string[];
  };
  wordFamily?: WordFamilyItem[];
  collocations?: string[];
  commonMistakes?: string;
  usageNotes?: string;
  relatedWords?: string[];
  synonyms?: SynonymItem[];
  antonyms?: AntonymItem[];
  moreToKnow: MoreToKnowInsight | null;
  enrichmentMs: number;
  contextualMeanings?: ContextualMeaningItem[];
  confusedWords?: { word: string; difference: string; example: string }[];
  commonSpellingMistakes?: string[];
  derivedWords?: string[];
  prefixVariations?: string[];
  suffixVariations?: string[];
  registerInfo?: { formal: string; informal: string };
}

export interface VisualDebugReport {
  word: string;
  partOfSpeech: string;
  senseSummary: string;
  senseHash: string;
  queries: string[];
  providersChecked: string[];
  candidatesFetched: number;
  rejectedReasons: string[];
  chosenProvider: string;
  decision: string;
  rubric?: VisualRubricBreakdown;
  cacheLayer: 'disk-library' | 'live-verified' | 'ai-generated' | 'conceptual-fallback';
  timingMs: number;
  errorSummary?: string;
}

export interface StageVisualsResult {
  word: string;
  status: VisualAgentState;
  heroImage: VisualImageItem | null;
  images: VisualImageItem[];
  recommendedMascot: MascotCharacterId;
  providerUsed: string;
  flowSupported: boolean;
  debugReport?: VisualDebugReport;
  timingMs: {
    retrievalMs: number;
    generationMs: number;
    verificationMs: number;
    totalMs: number;
  };
}

export type WordAssistantStyle =
  | 'professor'
  | 'simple'
  | 'tamil'
  | 'tanglish'
  | 'funny'
  | 'real_life'
  | 'origin'
  | 'compare_similar';

export interface WordAssistantResponse {
  word: string;
  style: WordAssistantStyle;
  title: string;
  content: string;
  simpleMeaning?: string;
  tamilExplanation?: string;
  memoryTrick?: string;
  examples: string[];
  relatedDistinctions?: { word: string; difference: string }[];
  groundedInSources: string[];
  disclaimer: string;
}

export type ResearchCategory =
  | 'dictionary'
  | 'reverse'
  | 'synonyms'
  | 'antonyms'
  | 'related'
  | 'wildcard'
  | 'rhyme'
  | 'anagram'
  | 'palindrome'
  | 'patterns'
  | 'roots'
  | 'etymology'
  | 'idioms'
  | 'phrasal_verbs'
  | 'collocations'
  | 'homophones'
  | 'homonyms'
  | 'contronyms'
  | 'pangram'
  | 'unusual';

export interface ResearchSpecialEntry {
  term: string;
  category: ResearchCategory;
  summary: string;
  detail: string;
  example?: string;
  tamilMeaning?: string;
  metaTag?: string;
}

export interface ResearchSpecialResponse {
  category: ResearchCategory;
  query: string;
  heading: string;
  description: string;
  entries: ResearchSpecialEntry[];
  candidates?: DiscoveryWordCandidate[];
  analyzerNote?: string;
  sources: string[];
}

export type GrammarCorrectionMode = 'correct' | 'explain' | 'improve';

export type ErrorCategory =
  | 'Spelling'
  | 'Grammar'
  | 'Tense'
  | 'Subject-verb agreement'
  | 'Punctuation'
  | 'Word choice'
  | 'Sentence structure'
  | 'Capitalisation';

export interface GrammarErrorDetail {
  originalSegment: string;
  correctedSegment: string;
  category: ErrorCategory;
  rule: string;
  englishExplanation: string;
  tamilExplanation: string;
}

export interface GrammarCorrectionResult {
  original: string;
  corrected: string;
  mode: GrammarCorrectionMode;
  hasErrors: boolean;
  errors: GrammarErrorDetail[];
  overallSummary: string;
  overallTamilExplanation: string;
  additionalExample: string;
  meaningPreservedNote: string;
}

export type SentencePattern =
  | 'SVO'
  | 'SV'
  | 'SVC'
  | 'SVOO'
  | 'SVOC'
  | 'Passive'
  | 'Question'
  | 'Imperative'
  | 'Compound'
  | 'Complex';

export type TokenRole =
  | 'subject'
  | 'helping_verb'
  | 'main_verb'
  | 'object'
  | 'complement'
  | 'adjective'
  | 'adverb'
  | 'preposition'
  | 'conjunction'
  | 'determiner'
  | 'other';

export interface SVOToken {
  text: string;
  role: TokenRole;
  label: string;
  tamilLabel: string;
}

export interface SVOAnalysisResult {
  sentence: string;
  pattern: SentencePattern;
  patternDescription: string;
  hasObject: boolean;
  noObjectReason: string;
  tense: string;
  sentenceType: string;
  tokens: SVOToken[];
  components: {
    subject: string;
    helpingVerb: string;
    mainVerb: string;
    object: string;
    complement: string;
    adjectives: string[];
    adverbs: string[];
    prepositions: string[];
    conjunctions: string[];
  };
  tamilBreakdown: {
    subjectTamil: string;
    verbTamil: string;
    objectOrComplementTamil: string;
    fullMeaningTamil: string;
  };
  structureExplanation: string;
  predicate?: string;
  directObject?: string;
  indirectObject?: string;
  clauses?: { type: string; text: string }[];
  phrases?: { type: string; text: string }[];
  grammarMistakes?: { issue: string; correction: string; explanation: string }[];
  correctedSentence?: string;
  isAlreadyCorrect?: boolean;
  alternatives?: {
    simpler: string;
    advanced: string;
    conversational: string;
    formal: string;
  };
  advancedVocabularyAlternatives?: {
    original: string;
    upgraded: string;
    nuance: string;
    tamilMeaning: string;
  }[];
}

export type QuestionCategory =
  | 'Main idea'
  | 'Supporting details'
  | 'Vocabulary in context'
  | 'Inference'
  | "Author's purpose"
  | 'Tone and mood'
  | 'Logical reasoning'
  | 'Conclusion'
  | 'Critical thinking';

export interface ReadingQuestion {
  id: string;
  category: QuestionCategory;
  question: string;
  options: string[];
  correctIndex: number;
  correctExplanation: string;
  incorrectReasons: string[];
  tamilExplanation: string;
}

export interface ReadingPassageResult {
  title: string;
  level: StudentLevel;
  genre: string;
  passage: string;
  wordCount: number;
  readingTimeMinutes: number;
  keyVocabulary: { word: string; meaning: string; tamilMeaning: string }[];
  questions: ReadingQuestion[];
}

export interface DecodedSentence {
  index: number;
  original: string;
  simpleEnglish: string;
  tamilMeaning: string;
  difficultVocabulary: { word: string; meaning: string; tamilMeaning: string }[];
  grammarStructure: string;
  sentencePattern: string;
  mainIdea: string;
  connectors: string[];
  contextualInterpretation: string;
}

export interface ParagraphDecodeResult {
  summary: string;
  tamilSummary: string;
  centralTheme: string;
  keyArguments: string[];
  importantFacts: string[];
  authorIntention: string;
  inference: string;
  difficultExpressions: { expression: string; meaning: string; tamilMeaning: string }[];
  sentences: DecodedSentence[];
}

export interface SentenceBuilderResult {
  basicSentence: string;
  expandedSentence: string;
  advancedSentence: string;
  tamilTranslation: string;
  grammarAnalysis: string;
  wordOrderNote: string;
  tamilWordOrderNote: string;
  isGrammaticalInput: boolean;
  inputFeedback: string;
}

export type WritingMode =
  | 'ideas'
  | 'outline'
  | 'improve'
  | 'mistakes'
  | 'vocabulary'
  | 'next_sentence'
  | 'paragraph_correct'
  | 'essay_improve'
  | 'email_write'
  | 'formal_letter'
  | 'informal_message'
  | 'summarize'
  | 'simplify'
  | 'tone_adjust'
  | 'grammar_check';

export type WritingTone = 'Neutral' | 'Formal' | 'Academic' | 'Conversational' | 'Polite' | 'Concise';

export interface CreativeWritingResult {
  mode: WritingMode;
  title: string;
  guidance: string;
  tamilTip: string;
  outline: string[];
  vocabularySuggestions: { original: string; upgraded: string; meaning: string; tamilMeaning: string }[];
  improvedDraft: string;
  originalDraft?: string;
  toneApplied?: WritingTone;
  changesSummary?: string[];
  mistakeNotes: string[];
  nextSentenceOptions: string[];
  encouragement: string;
}

export type TrainerCategory =
  | 'word_of_day'
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'academic'
  | 'professional'
  | 'scientific'
  | 'literary'
  | 'everyday'
  | 'daily_use'
  | 'formal_informal'
  | 'confused_words'
  | 'idioms'
  | 'phrasal_verbs'
  | 'slang'
  | 'descriptive_adjectives'
  | 'powerful_verbs'
  | 'collocations'
  | 'affixes_roots';

export interface TrainerItem {
  title: string;
  subtitle: string;
  phonetic?: string;
  partOfSpeech?: string;
  difficulty?: 'Beginner' | 'Intermediate' | 'Advanced';
  englishMeaning: string;
  tamilMeaning: string;
  usageComparison?: string;
  examples: string[];
  practicePrompt: string;
  practiceAnswer: string;
}

export interface TrainerCollectionResult {
  category: TrainerCategory;
  heading: string;
  description: string;
  items: TrainerItem[];
}

export interface LearningProfile {
  level: StudentLevel;
  preferredLanguage: 'bilingual' | 'english' | 'tamil';
  preferredAccent: 'en-US' | 'en-GB' | 'en-IN';
  preferredVoiceURI?: string;
  complexity: AssistantDepth;
  goals: string[];
  interests: string[];
  trackingEnabled: boolean;
}

export interface VocabularyCollection {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: string;
}

export interface SpacedReviewCard {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  tamilMeaning: string;
  ipa: string;
  exampleSentence?: string;
  pronunciation?: string;
  category?: string;
  collectionIds?: string[];
  dateSaved?: string;
  personalNotes?: string;
  lastReviewedAt: string;
  nextReviewAt: string;
  intervalDays: number;
  difficultyFeedback: 'easy' | 'moderate' | 'challenging';
  confidence: 1 | 2 | 3 | 4 | 5;
  reviewCount: number;
}

export interface PronunciationHistoryItem {
  word: string;
  accent: 'en-US' | 'en-GB' | 'en-IN';
  practicedAt: string;
  spokenTranscript?: string;
  matchStatus?: 'close_match' | 'partial_match' | 'needs_practice' | 'listened';
}

export interface QuizResultSummary {
  id: string;
  date: string;
  topic: string;
  difficulty: 'all' | 'Beginner' | 'Intermediate' | 'Advanced';
  totalQuestions: number;
  correctCount: number;
  weakAreas: string[];
}

export interface UserPreferences {
  level: StudentLevel;
  theme: ThemeMode;
  mascotVisibility?: MascotVisibility;
  animationIntensity?: AnimationIntensity;
  fontScale?: FontScale;
  accentPreference?: AccentPreference;
  soundEnabled?: boolean;
  soundVolume?: number;
  wordsExplored: string[];
  grammarTopicsCompleted: string[];
  readingCompleted: number;
  searchHistory: string[];
  searchCounts?: Record<string, number>;
  grammarMistakeAreas?: Record<string, number>;
  quizHistory?: QuizResultSummary[];
  pronunciationHistory?: PronunciationHistoryItem[];
  personalPronunciationWords?: string[];
  learningProfile?: LearningProfile;
  savedReviewCards?: SpacedReviewCard[];
  vocabularyCollections?: VocabularyCollection[];
  pronunciationSessionsCompleted?: number;
}

export type MascotCharacterId =
  | 'simps_sensei'
  | 'word_explorer'
  | 'grammar_guardian'
  | 'pronunciation_master'
  | 'story_weaver'
  | 'tamil_bridge'
  | 'curious_scholar';

export type MascotExpression =
  | 'happy'
  | 'thinking'
  | 'explaining'
  | 'surprised'
  | 'excited'
  | 'confused';

export type MascotPose =
  | 'standing'
  | 'pointing'
  | 'reading'
  | 'teaching'
  | 'celebrating'
  | 'holding_book'
  | 'holding_card';

export interface SyllableUnit {
  text: string;
  phonetic: string;
  stressed: boolean;
}

export type MouthDiagramType =
  | 'th_dental'
  | 'r_retroflex_glide'
  | 'v_labiodental'
  | 'w_bilabial'
  | 'sh_palatal'
  | 'silent_letter'
  | 'consonant_cluster'
  | 'final_stop'
  | 'schwa_relaxed';

export interface DifficultSoundGuide {
  soundLabel: string;
  pattern: string;
  diagramType: MouthDiagramType;
  mouthTip: string;
  tongueTip: string;
  tamilComparison: string;
  commonMistake: string;
  practicePair: string;
}

export interface PronunciationDossier {
  word: string;
  ipa: string;
  ukIpa: string;
  usIpa: string;
  ukPronunciation: string;
  usPronunciation: string;
  simplePhoneticGuide: string;
  syllableDisplay: string;
  syllables: SyllableUnit[];
  stressedSyllableIndex: number;
  stressExplanation: string;
  soundBreakdown: { segment: string; sound: string; tip: string }[];
  difficultSounds: DifficultSoundGuide[];
  tamilApproximation: string;
  tamilDisclaimer: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
}

export type StoryFormat =
  | 'short'
  | 'dialogue'
  | 'adventure'
  | 'mystery'
  | 'science'
  | 'everyday'
  | 'school'
  | 'fantasy';

export interface StoryWordHighlight {
  word: string;
  meaning: string;
  tamilMeaning: string;
  partOfSpeech: string;
}

export interface StoryDifficultPhrase {
  phrase: string;
  meaning: string;
  tamilMeaning: string;
}

export interface StoryScene {
  sceneNumber: number;
  title: string;
  narrator: MascotCharacterId;
  narratorExpression: MascotExpression;
  narratorPose: MascotPose;
  companion?: MascotCharacterId;
  companionPose?: MascotPose;
  narration: string;
  dialogueSpeaker?: string;
  dialogueLine?: string;
  tamilTranslation: string;
  highlightedWords: StoryWordHighlight[];
  difficultPhrases: StoryDifficultPhrase[];
  visualTopic: string;
  sceneCaption: string;
}

export interface StoryWeaverResult {
  title: string;
  format: StoryFormat;
  targetWords: string[];
  summary: string;
  tamilSummary: string;
  scenes: StoryScene[];
  takeawayTip: string;
  mascotNote: string;
}

export type AssistantDepth = 'simple' | 'detailed' | 'advanced';

export type AssistantIntent =
  | 'vocabulary'
  | 'pronunciation'
  | 'tamil'
  | 'comparison'
  | 'grammar'
  | 'sentence_analysis'
  | 'writing_upgrade'
  | 'story'
  | 'recommendations';

export interface LearningRecommendation {
  title: string;
  reason: string;
  actionQuery: string;
  category: 'vocabulary' | 'pronunciation' | 'grammar' | 'story' | 'tamil';
}

export interface LearningAssistantResponse {
  query: string;
  intent: AssistantIntent;
  depth: AssistantDepth;
  leadMascot: MascotCharacterId;
  leadExpression: MascotExpression;
  leadPose: MascotPose;
  mascotHeadline: string;
  mascotIntro: string;
  directAnswer: string;
  tamilSummary: string;
  quickExamples?: { english: string; tamil: string }[];
  vocabularyCard?: WordExplorationResult;
  pronunciationCard?: PronunciationDossier;
  comparisonCard?: WordComparisonResult;
  grammarCard?: GrammarCorrectionResult;
  sentenceAnalysisCard?: SVOAnalysisResult;
  writingUpgradeCard?: {
    original: string;
    improved: string;
    alternatives: { wordOrPhrase: string; nuance: string; tamilMeaning: string; example: string }[];
    grammarNote: string;
  };
  storyCard?: StoryWeaverResult;
  recommendations: LearningRecommendation[];
  followUpPrompts: string[];
}

export type SearchMode = 'auto' | 'word' | 'meaning' | 'pattern';
export type ThesaurusPosTab = 'all' | 'verb' | 'adverb' | 'adjective' | 'noun' | 'idiom' | 'phrase';
export type ThesaurusSort =
  | 'similar'
  | 'alpha'
  | 'shortest'
  | 'longest'
  | 'common'
  | 'unusual'
  | 'formal'
  | 'informal';

export interface DiscoveryFilters {
  startsWith?: string;
  endsWith?: string;
  contains?: string;
  exactLength?: number;
  excludeLetters?: string;
  syllables?: number;
  rhyme?: string;
  soundsLike?: string;
  sentiment?: 'all' | 'positive' | 'negative' | 'neutral';
  formality?: 'all' | 'formal' | 'informal' | 'academic';
}

export interface PatternParseResult {
  valid: boolean;
  isPatternQuery: boolean;
  kind: 'wildcard' | 'anagram' | 'pattern_meaning' | 'letter_filter' | 'standard';
  datamuseSp?: string;
  datamuseMl?: string;
  anagramLetters?: string;
  excludeLetters: string;
  restrictLetters: string;
  regexSource?: string;
  errorMessage?: string;
  suggestion?: string;
  summary: string;
}

export type CandidateRelation =
  | 'exact_synonym'
  | 'near_synonym'
  | 'related'
  | 'antonym'
  | 'pattern_match'
  | 'rhyme'
  | 'homophone'
  | 'reverse_match';

export interface DiscoveryWordCandidate {
  word: string;
  score: number;
  pos: string[];
  shortDef: string;
  syllables: number;
  frequency: number;
  relation: CandidateRelation;
  isPhrase: boolean;
  isBestMatch?: boolean;
}

export interface DiscoverySearchResult {
  query: string;
  resolvedMode: 'word' | 'meaning' | 'pattern';
  detectedIntent: string;
  bestMatch?: string;
  candidates: DiscoveryWordCandidate[];
  patternInfo?: PatternParseResult;
  groupedRelated: {
    synonyms: string[];
    nearSynonyms: string[];
    antonyms: string[];
    relatedConcepts: string[];
    idiomsAndPhrases: string[];
    rhymes: string[];
  };
  dictionarySnapshot?: QuickDefinitionResult;
  sources: string[];
}

export interface QuickDefinitionResult {
  word: string;
  phonetic: string;
  ipa: string;
  audioUrl?: string;
  audioUrls?: {
    us?: string;
    uk?: string;
    in?: string;
  };
  partOfSpeech: string;
  allPartsOfSpeech?: PosDefinitionGroup[];
  shortDefinition: string;
  tamilMeaning: string;
  example: string;
  relatedWords: string[];
  synonyms: string[];
  antonyms: string[];
  syllables?: number;
  origin?: string;
  wordForms?: string[];
  collocations?: string[];
  idioms?: { phrase: string; meaning: string }[];
  frequency?: WordFrequencyInfo;
  sourceLabel: string;
  sourceTier?: DictionarySourceTier;
}

export interface WordConnectionNode {
  id: string;
  word: string;
  relation: 'synonym' | 'antonym' | 'family' | 'concept' | 'root' | 'derived' | 'prefix' | 'suffix' | 'related';
  tamil: string;
  note: string;
}

export interface WordConnectionGraph {
  centerWord: string;
  centerTamil: string;
  centerMeaning: string;
  rootInfo: string;
  nodes: WordConnectionNode[];
}

export interface WordComparisonItem {
  word: string;
  phonetic: string;
  intensity: string;
  formality: string;
  bestContext: string;
  tamilMeaning: string;
  nuance: string;
  example: string;
}

export interface WordComparisonResult {
  words: string[];
  areExactSynonyms: boolean;
  overview: string;
  tamilExplanation: string;
  comparisonTable: WordComparisonItem[];
  similarities: string[];
  keyDifferences: string[];
}

export type WordEnhanceMode =
  | 'personality'
  | 'upgrade'
  | 'perfect'
  | 'dna'
  | 'context'
  | 'sound_better';

export interface WordEnhanceResult {
  mode: WordEnhanceMode;
  title: string;
  summary: string;
  tamilSummary: string;
  personalityTraits?: { trait: string; reason: string }[];
  wordDna?: {
    root: string;
    prefix: string;
    suffix: string;
    origin: string;
    family: string[];
  };
  alternatives?: {
    word: string;
    intensity: string;
    tone: string;
    tamilMeaning: string;
    whenToUse: string;
    example: string;
  }[];
  contextShifts?: {
    context: string;
    meaning: string;
    tamilMeaning: string;
    sentence: string;
  }[];
  rewrittenSentence?: string;
}

export interface AnniyanTranslationItem {
  language: 'English' | 'தமிழ்' | 'Tanglish';
  translation: string;
  context: string;
}

export interface AnniyanInvestigationResult {
  caseNumber: string;
  query: string;
  detectedLanguage?: 'English' | 'Tamil' | 'Tanglish' | 'Mixed';
  bestMatch: string;
  confidence: 'high' | 'medium' | 'exploratory';
  phonetic: string;
  ipa: string;
  partOfSpeech: string;
  englishDefinition: string;
  exactMeaning?: string;
  contextualMeaning?: string;
  tamilMeaning: string;
  multipleTranslations?: AnniyanTranslationItem[];
  usageDifferences?: string;
  whyItMatches: string;
  evidenceClues: string[];
  examples: ExampleSentenceItem[];
  alternateSuspects: {
    word: string;
    partOfSpeech: string;
    nuance: string;
    tamilMeaning: string;
  }[];
  wordConnections: string[];
  uncertaintyNote?: string;
}

export interface AnniyanCaseRecord {
  id: string;
  caseNumber: string;
  word: string;
  description: string;
  date: string;
  englishDefinition: string;
  tamilMeaning: string;
}

export type SmartSearchIntent =
  | 'word_lookup'
  | 'reverse_meaning'
  | 'tamil_to_english'
  | 'tanglish_to_english'
  | 'phrase_idiom'
  | 'comparison'
  | 'spelling_suggestion'
  | 'multiple_meanings'
  | 'concept_extraction'
  | 'grammar_check'
  | 'phrase_alternatives';

export type SmartRelevanceLabel =
  | 'Best match'
  | 'Very close match'
  | 'Strong match'
  | 'Possible match';

export interface SmartAlternativeWord {
  word: string;
  partOfSpeech?: string;
  tamilMeaning?: string;
  differenceNote: string;
}

export interface QueryUnderstandingResult {
  rawQuery: string;
  normalizedQuery: string;
  intent: SmartSearchIntent;
  language: 'English' | 'Tamil' | 'Tanglish' | 'Mixed';
  targetConcept: string;
  comparisonWords: string[];
  isSingleWord: boolean;
  ambiguous: boolean;
}

export interface SmartSearchResult {
  query: string;
  intent: SmartSearchIntent;
  intentSummary: string;
  relevanceLabel: SmartRelevanceLabel;
  primaryWord: WordExplorationResult | null;
  alternatives: SmartAlternativeWord[];
  comparison?: WordComparisonResult;
  grammarCorrection?: GrammarCorrectionResult;
  phraseAlternatives?: WordEnhanceResult;
  spellingSuggestions?: { word: string; hint: string }[];
  clarificationNote?: string;
  usedFallbackNotice?: string;
  understanding?: QueryUnderstandingResult;
  stage?: 'essential' | 'complete';
  enrichmentPending?: boolean;
  visualsPending?: boolean;
  recommendedMascot?: MascotCharacterId;
  timingMs?: {
    queryMs: number;
    cacheMs: number;
    dictionaryMs: number;
    reverseMs: number;
    tamilMs: number;
    exampleMs: number;
    pronunciationMs: number;
    initialResponseMs: number;
    cacheHit: boolean;
  };
}

export interface AutocompleteSuggestionItem {
  word: string;
  partOfSpeech?: string;
  shortMeaning?: string;
  tamilMeaning?: string;
  matchType?: 'spelling' | 'meaning' | 'synonym' | 'ipa' | 'example' | 'tamil';
  ipa?: string;
}

export type QuizQuestionType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'sentence_correction'
  | 'word_matching'
  | 'synonym_id'
  | 'antonym_id'
  | 'grammar_correction'
  | 'contextual_vocab'
  | 'pronunciation_id'
  | 'sentence_construction';

export interface QuizQuestionItem {
  id: string;
  type: QuizQuestionType;
  topic: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  prompt: string;
  tamilHint?: string;
  contextSentence?: string;
  audioWord?: string;
  options?: string[];
  correctAnswer: string;
  wordTiles?: string[];
  matchingPairs?: { left: string; right: string }[];
  explanation: string;
  tamilExplanation: string;
}

export type VisualGenerationStyle =
  | 'educational'
  | 'realistic'
  | 'vector'
  | '3d'
  | 'watercolor'
  | 'editorial'
  | 'minimalist'
  | 'anime';

export type QaCategoryId =
  | 'dictionary'
  | 'visuals'
  | 'synonyms'
  | 'tamil'
  | 'grammar'
  | 'reverse'
  | 'reading_writing'
  | 'pronunciation'
  | 'daily_word'
  | 'api_security'
  | 'performance'
  | 'feature_inventory';

export type QaCheckStatus =
  | 'pass'
  | 'fail'
  | 'warning'
  | 'manual'
  | 'not_implemented'
  | 'skipped';

export interface QaCheckItem {
  id: string;
  category: QaCategoryId;
  name: string;
  status: QaCheckStatus;
  latencyMs: number;
  expected?: string;
  actual?: string;
  reason?: string;
  manualNote?: string;
}

export interface QaLatencyMetrics {
  sampleCount: number;
  minMs: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
}

export interface QaCategorySummary {
  id: QaCategoryId;
  label: string;
  total: number;
  passed: number;
  failed: number;
  warnings: number;
  manual: number;
  notImplemented: number;
  skipped: number;
  latency: QaLatencyMetrics;
}

export interface QaRunDiff {
  previousRunId: string;
  previousTimestamp: string;
  deltaPassed: number;
  deltaFailed: number;
  newlyFailingIds: string[];
  newlyPassingIds: string[];
}

export interface QaRunReport {
  runId: string;
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  mode: 'full' | 'category' | 'retry_failed';
  requestedCategory?: QaCategoryId;
  totals: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
    manual: number;
    notImplemented: number;
    skipped: number;
  };
  overallLatency: QaLatencyMetrics;
  categories: QaCategorySummary[];
  checks: QaCheckItem[];
  diffFromPrevious: QaRunDiff | null;
}

export interface QaSummaryResponse {
  latest: QaRunReport | null;
  previous: {
    runId: string;
    finishedAt: string;
    totals: QaRunReport['totals'];
  } | null;
}

