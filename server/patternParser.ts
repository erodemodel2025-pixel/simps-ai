import type { PatternParseResult } from '../src/shared/types.ts';

const VOWELS = 'aeiouy';
const CONSONANTS = 'bcdfghjklmnpqrstvwxyz';

export function hasPatternSyntax(rawQuery: string): boolean {
  const q = rawQuery.trim();
  if (!q) return false;
  if (q.startsWith('//')) return true;
  if (/[?*#@]/.test(q)) return true;
  if (/(?:^|\s)[+-][a-zA-Z]{1,26}(?:\s|$)/.test(q)) return true;
  if (/^[a-zA-Z?*#@'-]+:.+/.test(q)) return true;
  return false;
}

function patternTokenToRegexSource(token: string): string {
  let out = '^';
  for (const ch of token.toLowerCase()) {
    if (ch === '?') {
      out += '[a-z]';
    } else if (ch === '*') {
      out += '[a-z]*';
    } else if (ch === '#') {
      out += `[${CONSONANTS}]`;
    } else if (ch === '@') {
      out += `[${VOWELS}]`;
    } else if (/[a-z]/.test(ch)) {
      out += ch;
    } else if (ch === '-' || ch === "'") {
      out += ch;
    }
  }
  out += '$';
  return out;
}

function patternTokenToDatamuseSp(token: string): string {
  // Datamuse supports ? (1 char), * (0+ chars), # (consonant), @ (vowel) cleanly in sp=
  // We map # and @ to ? for Datamuse fetch so local regex enforces strict consonant/vowel rules accurately.
  return token
    .toLowerCase()
    .replace(/[#@]/g, '?')
    .replace(/[^a-z?*-]/g, '');
}

export function isValidAnagramOf(candidate: string, suppliedLetters: string): boolean {
  const cleanCandidate = candidate.toLowerCase().replace(/[^a-z]/g, '');
  const cleanSupplied = suppliedLetters.toLowerCase().replace(/[^a-z]/g, '');
  if (!cleanCandidate || cleanCandidate.length !== cleanSupplied.length) return false;

  const counts = new Map<string, number>();
  for (const ch of cleanSupplied) {
    counts.set(ch, (counts.get(ch) || 0) + 1);
  }
  for (const ch of cleanCandidate) {
    const remaining = counts.get(ch) || 0;
    if (remaining <= 0) return false;
    counts.set(ch, remaining - 1);
  }
  return true;
}

export function parseDiscoveryPattern(rawQuery: string): PatternParseResult {
  const q = rawQuery.trim();
  if (!q) {
    return {
      valid: false,
      isPatternQuery: false,
      kind: 'standard',
      excludeLetters: '',
      restrictLetters: '',
      errorMessage: 'Please enter a word, meaning description, or pattern.',
      summary: 'Empty query',
    };
  }

  // 1. Anagram syntax: //listen
  if (q.startsWith('//')) {
    const letters = q.slice(2).trim().toLowerCase().replace(/\s+/g, '');
    if (!letters || !/^[a-z]+$/.test(letters)) {
      return {
        valid: false,
        isPatternQuery: true,
        kind: 'anagram',
        excludeLetters: '',
        restrictLetters: '',
        errorMessage: 'Anagram searches use letters only after "//".',
        suggestion: 'Try "//listen" or "//earth" to discover anagrams.',
        summary: 'Invalid anagram syntax',
      };
    }
    if (letters.length < 2 || letters.length > 18) {
      return {
        valid: false,
        isPatternQuery: true,
        kind: 'anagram',
        excludeLetters: '',
        restrictLetters: '',
        errorMessage: 'Anagram input must be between 2 and 18 letters.',
        suggestion: 'Try "//silent" or "//heart".',
        summary: 'Invalid anagram length',
      };
    }
    return {
      valid: true,
      isPatternQuery: true,
      kind: 'anagram',
      anagramLetters: letters,
      datamuseSp: '?'.repeat(letters.length),
      excludeLetters: '',
      restrictLetters: '',
      summary: `Anagrams of "${letters}" (${letters.length} letters)`,
    };
  }

  // 2. Combined pattern:meaning syntax, e.g. s????:a type of flower
  const colonIdx = q.indexOf(':');
  if (colonIdx > 0 && /^[a-zA-Z?*#@+\-\s']+$/.test(q.slice(0, colonIdx))) {
    const leftRaw = q.slice(0, colonIdx).trim();
    const meaningPart = q.slice(colonIdx + 1).trim();
    if (!meaningPart) {
      return {
        valid: false,
        isPatternQuery: true,
        kind: 'pattern_meaning',
        excludeLetters: '',
        restrictLetters: '',
        errorMessage: 'Add a meaning after ":" to combine pattern + meaning search.',
        suggestion: 'Example: "s????:a type of flower" or "p*e:careful".',
        summary: 'Missing meaning after colon',
      };
    }
    const nested = parseDiscoveryPattern(leftRaw);
    if (!nested.valid) return nested;
    return {
      ...nested,
      kind: 'pattern_meaning',
      datamuseMl: meaningPart,
      summary: `${nested.summary} matching meaning "${meaningPart}"`,
    };
  }

  // 3. Tokenize wildcard pattern + optional -exclude / +restrict modifiers
  const parts = q.split(/\s+/).filter(Boolean);
  let mainPattern = '';
  let excludeLetters = '';
  let restrictLetters = '';

  for (const part of parts) {
    if (part.startsWith('-') && part.length > 1) {
      const letters = part.slice(1).toLowerCase().replace(/[^a-z]/g, '');
      if (!letters) {
        return {
          valid: false,
          isPatternQuery: true,
          kind: 'wildcard',
          excludeLetters: '',
          restrictLetters: '',
          errorMessage: `Invalid exclusion modifier "${part}".`,
          suggestion: 'Use "-aeiou" to exclude specific letters.',
          summary: 'Invalid exclusion modifier',
        };
      }
      excludeLetters += letters;
    } else if (part.startsWith('+') && part.length > 1) {
      const letters = part.slice(1).toLowerCase().replace(/[^a-z]/g, '');
      if (!letters) {
        return {
          valid: false,
          isPatternQuery: true,
          kind: 'wildcard',
          excludeLetters: '',
          restrictLetters: '',
          errorMessage: `Invalid restriction modifier "${part}".`,
          suggestion: 'Use "+rstlnae" to restrict letters to a set.',
          summary: 'Invalid restriction modifier',
        };
      }
      restrictLetters += letters;
    } else if (!mainPattern && /^[a-zA-Z?*#@'-]+$/.test(part)) {
      mainPattern = part;
    } else if (mainPattern && !/[?*#@]/.test(q)) {
      // Natural multi-word phrase rather than pattern
      return {
        valid: true,
        isPatternQuery: false,
        kind: 'standard',
        excludeLetters: '',
        restrictLetters: '',
        summary: 'Natural query',
      };
    } else {
      return {
        valid: false,
        isPatternQuery: true,
        kind: 'wildcard',
        excludeLetters: '',
        restrictLetters: '',
        errorMessage: `Unrecognized pattern segment "${part}".`,
        suggestion: 'Supported tokens: ? (1 letter), * (any letters), # (consonant), @ (vowel), -abc (exclude), +abc (only letters), //word (anagram).',
        summary: 'Invalid pattern token',
      };
    }
  }

  // Check conflicting + and - letters
  if (excludeLetters && restrictLetters) {
    const restrictedRemaining = restrictLetters
      .split('')
      .filter((c) => !excludeLetters.includes(c));
    if (restrictedRemaining.length === 0) {
      return {
        valid: false,
        isPatternQuery: true,
        kind: 'letter_filter',
        excludeLetters,
        restrictLetters,
        errorMessage: 'Excluded letters (-...) cancel out all allowed letters (+...).',
        suggestion: 'Remove overlapping letters between your "+" and "-" filters.',
        summary: 'Conflicting letter filters',
      };
    }
  }

  if (!mainPattern && (excludeLetters || restrictLetters)) {
    mainPattern = '*';
  }

  if (!mainPattern || mainPattern === '-') {
    return {
      valid: false,
      isPatternQuery: true,
      kind: 'wildcard',
      excludeLetters,
      restrictLetters,
      errorMessage: 'Pattern cannot be empty.',
      suggestion: 'Try "c?t", "happ*", "*ology", "tra#t", or "abo@t".',
      summary: 'Empty pattern',
    };
  }

  const hasWildcardChars = /[?*#@]/.test(mainPattern) || Boolean(excludeLetters || restrictLetters);
  if (!hasWildcardChars) {
    return {
      valid: true,
      isPatternQuery: false,
      kind: 'standard',
      excludeLetters: '',
      restrictLetters: '',
      summary: 'Standard word lookup',
    };
  }

  const regexSource = patternTokenToRegexSource(mainPattern);
  const datamuseSp = patternTokenToDatamuseSp(mainPattern) || '*';

  return {
    valid: true,
    isPatternQuery: true,
    kind: mainPattern === '*' ? 'letter_filter' : 'wildcard',
    datamuseSp,
    excludeLetters,
    restrictLetters,
    regexSource,
    summary: `Pattern "${mainPattern}"${excludeLetters ? ` excluding [${excludeLetters}]` : ''}${restrictLetters ? ` using only [${restrictLetters}]` : ''}`,
  };
}

export function matchesParsedPattern(word: string, parsed: PatternParseResult): boolean {
  const clean = word.toLowerCase().trim();
  if (!clean || !/^[a-z\s'-]+$/.test(clean)) return false;

  if (parsed.kind === 'anagram' && parsed.anagramLetters) {
    return isValidAnagramOf(clean, parsed.anagramLetters) && clean !== parsed.anagramLetters;
  }

  const alphaOnly = clean.replace(/[^a-z]/g, '');
  if (parsed.excludeLetters) {
    for (const ch of parsed.excludeLetters) {
      if (alphaOnly.includes(ch)) return false;
    }
  }
  if (parsed.restrictLetters) {
    for (const ch of alphaOnly) {
      if (!parsed.restrictLetters.includes(ch)) return false;
    }
  }
  if (parsed.regexSource) {
    const regex = new RegExp(parsed.regexSource);
    return regex.test(clean);
  }
  return true;
}
