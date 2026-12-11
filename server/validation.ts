import type { ExampleSentenceItem, StudentLevel, WordExplorationResult } from '../src/shared/types.ts';

const VALID_LEVELS: StudentLevel[] = [
  'beginner',
  'elementary',
  'intermediate',
  'upper-intermediate',
  'advanced',
];

export function normalizeLevel(level: unknown): StudentLevel {
  if (typeof level === 'string' && VALID_LEVELS.includes(level as StudentLevel)) {
    return level as StudentLevel;
  }
  return 'intermediate';
}

export function sanitizeInputText(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function sanitizeWordQuery(input: unknown): string {
  const cleaned = sanitizeInputText(input, 80);
  return cleaned.replace(/[^a-zA-Z\s'-]/g, '').replace(/\s+/g, ' ').trim();
}

export function sanitizeDiscoveryQuery(input: unknown): string {
  const cleaned = sanitizeInputText(input, 220);
  return cleaned.replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim();
}

export function wrapUntrustedStudentText(text: string): string {
  const safe = text.replace(/<\/?student_input>/gi, '');
  return `<student_input>\n${safe}\n</student_input>`;
}

export function hasTamilCharacters(text: string): boolean {
  return /[\u0B80-\u0BFF]/.test(text);
}

export function validateSentenceQuality(
  sentence: string,
  requiredWord?: string
): { valid: boolean; reason: string } {
  const trimmed = sentence.trim();
  if (trimmed.length < 8) {
    return { valid: false, reason: 'Sentence is too short.' };
  }
  if (!/^[A-Z"“]/.test(trimmed)) {
    return { valid: false, reason: 'Sentence should begin with a capital letter.' };
  }
  if (!/[.!?]["”]?$/.test(trimmed)) {
    return { valid: false, reason: 'Sentence should end with proper punctuation.' };
  }
  if (/\s{2,}/.test(trimmed)) {
    return { valid: false, reason: 'Sentence contains irregular spacing.' };
  }
  if (requiredWord) {
    const stem = requiredWord.toLowerCase().trim().replace(/[^a-z]/g, '');
    const stemPrefix = stem.length > 4 ? stem.slice(0, Math.max(4, stem.length - 2)) : stem;
    const lower = trimmed.toLowerCase();
    if (stemPrefix && !lower.includes(stemPrefix)) {
      return { valid: false, reason: `Sentence does not naturally include "${requiredWord}".` };
    }
  }
  return { valid: true, reason: 'Passed structural, punctuation, and target-word checks.' };
}

export function validateAndAnnotateExamples(
  examples: ExampleSentenceItem[],
  targetWord: string
): { examples: ExampleSentenceItem[]; allPassed: boolean } {
  let allPassed = Array.isArray(examples) && examples.length === 3;
  const annotated = (examples || []).slice(0, 3).map((item) => {
    const check = validateSentenceQuality(item.sentence || '', targetWord);
    const tamilOk = hasTamilCharacters(item.tamilTranslation || '');
    const passed = check.valid && tamilOk;
    if (!passed) allPassed = false;
    return {
      ...item,
      grammarChecked: passed,
      validationNote: passed
        ? 'Verified for capitalization, punctuation, target-word usage, and Tamil pairing.'
        : !check.valid
          ? check.reason
          : 'Tamil translation check incomplete.',
    };
  });
  return { examples: annotated, allPassed };
}

export function validateWordExplorationPayload(
  payload: Omit<WordExplorationResult, 'images'>,
  requestedWord: string
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  if (!payload.englishMeaning || payload.englishMeaning.trim().length < 5) {
    issues.push('Missing English meaning.');
  }
  if (!payload.tamilMeaning || !hasTamilCharacters(payload.tamilMeaning)) {
    issues.push('Missing natural Tamil meaning.');
  }
  if (!payload.partOfSpeech) {
    issues.push('Missing part of speech.');
  }
  if (!Array.isArray(payload.examples) || payload.examples.length !== 3) {
    issues.push('Expected exactly 3 example sentences.');
  } else {
    const { allPassed } = validateAndAnnotateExamples(payload.examples, requestedWord);
    if (!allPassed) {
      issues.push('One or more example sentences failed structural or Tamil validation.');
    }
  }
  return { valid: issues.length === 0, issues };
}

export function extractSafeJson<T>(rawText: string | undefined): T {
  if (!rawText) {
    throw new Error('Empty AI response received.');
  }
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}
