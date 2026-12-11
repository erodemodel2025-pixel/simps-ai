import type {
  QualityAssuranceReport,
  WordExplorationResult,
} from '../../src/shared/types.ts';
import { TAMIL_LEXICON_MAP } from '../data/tamilLexicon.ts';
import { hasTamilCharacters, validateAndAnnotateExamples } from '../validation.ts';
import { buildPronunciationDossier } from './pronunciationAgent.ts';

function inferWordConnotation(word: string, def: string, antonymsCount: number): 'positive' | 'negative' | 'neutral' {
  const text = `${word} ${def}`.toLowerCase();
  if (/(fear|dread|cruel|sloppy|harm|sad|miserable|destroy|toxic|pain|phobia|careless|angry)/.test(text)) {
    return 'negative';
  }
  if (/(joy|calm|kind|benevolent|peaceful|love|happy|gentle|careful|precision|honest|bright|pleasant|resilient|eloquent|elated|serene)/.test(text)) {
    return 'positive';
  }
  return antonymsCount > 0 ? 'neutral' : 'neutral';
}

function inferRegisterContexts(dossier: WordExplorationResult): string[] {
  const contexts = new Set<string>();
  const band = dossier.frequencyData?.band;
  if (band === 'Very Common' || band === 'Common' || dossier.difficulty === 'Beginner') {
    contexts.add('Everyday Conversation');
  }
  if (dossier.difficulty === 'Advanced' || /C1|C2|B2/.test(dossier.cefrLevel)) {
    contexts.add('Academic & Essays');
  }
  if (dossier.registerInfo?.formal) contexts.add('Formal Communication');
  if (dossier.registerInfo?.informal) contexts.add('Casual Speech');
  if (contexts.size === 0) {
    contexts.add('General English');
    contexts.add('Written Composition');
  }
  return Array.from(contexts).slice(0, 4);
}

/**
 * Agent 8 (EducationalPresentationAgent) & Agent 9 (QualityAssuranceAgent)
 * Shapes the final student-facing dossier cleanly and enforces strict accuracy,
 * Tamil naturalness, 3-example completeness, pronunciation dossier, and visual safety.
 */
export function finalizeAndAuditDossier(
  rawDossier: WordExplorationResult
): WordExplorationResult {
  const cleanWord = (rawDossier.correctSpelling || rawDossier.word).trim();
  const curated = TAMIL_LEXICON_MAP.get(cleanWord.toLowerCase());

  // 1. Validate English definition & strip fake percentage / meta chatter
  const englishMeaning = rawDossier.englishMeaning.trim();
  const englishDefinitionOk = englishMeaning.length >= 5 && !/\bundefined\b/i.test(englishMeaning);

  // 2. Validate Tamil naturalness & remove stale internal key instructions
  const rawTamil = (rawDossier.tamilMeaning || '').trim();
  const rawTamilNote = (rawDossier.tamilSimpleExplanation || '')
    .replace(/Configure server AI key.*$/i, '')
    .trim();
  const tamilNaturalnessOk = hasTamilCharacters(rawTamil);

  // 3. Validate 3 bilingual examples
  const { examples: auditedExamples, allPassed: examplesPassed } = validateAndAnnotateExamples(
    rawDossier.examples || [],
    cleanWord
  );

  // 4. Filter visuals strictly: keep ONLY verified <APPROVE> photos/AI art OR SIMPS AI Conceptual SVG studio items!
  const safeImages = (rawDossier.images || []).filter((img) => {
    if (img.kind === 'conceptual') return true;
    return img.verification?.decision === 'APPROVE';
  });

  const heroApproved = safeImages.find((img) => img.imageUrl && img.verification?.decision === 'APPROVE');
  const visualDecision = heroApproved
    ? heroApproved.verification!.decision
    : 'CURATED_SVG';

  const issues: string[] = [];
  if (!englishDefinitionOk) issues.push('English definition missing or incomplete.');
  if (!tamilNaturalnessOk) issues.push('Tamil translation missing natural Tamil Unicode text.');
  if (auditedExamples.length < 3) issues.push(`Expected 3 examples, got ${auditedExamples.length}.`);
  if (!examplesPassed) issues.push('One or more example sentences need grammar or Tamil review.');

  const qaReport: QualityAssuranceReport = {
    englishDefinitionOk,
    tamilNaturalnessOk,
    exampleCount: auditedExamples.length,
    examplesVerifiedOk: auditedExamples.length >= 3 && examplesPassed,
    visualDecision,
    noMisleadingVisuals: safeImages.every(
      (img) => img.kind === 'conceptual' || img.verification?.misleading_content !== true
    ),
    issues,
  };

  const pronunciation =
    rawDossier.pronunciation ||
    buildPronunciationDossier({
      word: cleanWord,
      ipa: rawDossier.ipa,
      phonetic: rawDossier.phonetic,
      audioUrl: rawDossier.audioUrl,
    });

  // Merge rich verified linguistic metadata from curated lexicon when missing
  return {
    ...rawDossier,
    word: cleanWord,
    correctSpelling: cleanWord,
    phonetic: rawDossier.phonetic || pronunciation.simplePhoneticGuide,
    ipa: rawDossier.ipa || pronunciation.ipa,
    syllables: rawDossier.syllables || pronunciation.syllableDisplay,
    tamilMeaning: rawTamil,
    tamilSimpleExplanation: rawTamilNote || curated?.tamilSimpleExplanation || '',
    examples: auditedExamples,
    images: safeImages,
    wordRoots:
      rawDossier.wordRoots && rawDossier.wordRoots.length > 0
        ? rawDossier.wordRoots
        : curated?.wordRoots,
    prefixesAndSuffixes:
      rawDossier.prefixesAndSuffixes ||
      (curated && (curated.prefixes || curated.suffixes)
        ? {
            prefixes: curated.prefixes || [],
            suffixes: curated.suffixes || [],
          }
        : undefined),
    wordFamily:
      rawDossier.wordFamily && rawDossier.wordFamily.length > 0
        ? rawDossier.wordFamily
        : curated?.wordFamily || [],
    collocations:
      rawDossier.collocations && rawDossier.collocations.length > 0
        ? rawDossier.collocations
        : curated?.collocations,
    commonMistakes: rawDossier.commonMistakes || curated?.commonMistakes,
    etymology:
      rawDossier.etymology && !/unavailable|not retrieved/i.test(rawDossier.etymology)
        ? rawDossier.etymology
        : curated?.etymology || '',
    pronunciation,
    connotation:
      rawDossier.connotation ||
      inferWordConnotation(cleanWord, englishMeaning, rawDossier.antonyms?.length || 0),
    registerContexts: rawDossier.registerContexts || inferRegisterContexts(rawDossier),
    qaReport,
  };
}

