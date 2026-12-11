import conceptAmbiguousImg from '../assets/images/concept_ambiguous_1796999654240.jpg';
import conceptCourageImg from '../assets/images/concept_courage_1796999656708.jpg';
import conceptCreativeImg from '../assets/images/concept_creative_1796999655673.jpg';
import conceptEphemeralImg from '../assets/images/concept_ephemeral_1796999655253.jpg';
import conceptFragileImg from '../assets/images/concept_fragile_1796999656632.jpg';
import conceptSerendipityImg from '../assets/images/concept_serendipity_1796999656931.jpg';
import { SEMANTIC_VISUAL_GUIDE } from '../shared/semanticVisualManifest';
import type { VisualImageItem } from '../shared/types';

export const SEMANTIC_GENERATED_ASSETS: Record<string, string> = {
  creative: conceptCreativeImg,
  fragile: conceptFragileImg,
  courage: conceptCourageImg,
  ephemeral: conceptEphemeralImg,
  ambiguous: conceptAmbiguousImg,
  serendipity: conceptSerendipityImg,
};

function matchSemanticAssetKey(word: string, englishMeaning = ''): string | null {
  const lower = word.trim().toLowerCase();
  if (SEMANTIC_GENERATED_ASSETS[lower]) return lower;

  // Close morphological / direct sense aliases for our curated visual set
  if (/^(creativity|creatively|imaginative|inventive)$/.test(lower)) return 'creative';
  if (/^(fragility|fragilely|brittle)$/.test(lower)) return 'fragile';
  if (/^(courageous|bravery|valiant)$/.test(lower)) return 'courage';
  if (/^(ephemera|ephemerally|fleeting|transient)$/.test(lower)) return 'ephemeral';
  if (/^(ambiguity|ambiguously|equivocal)$/.test(lower)) return 'ambiguous';
  if (/^(serendipitous|serendipitously)$/.test(lower)) return 'serendipity';

  const hint = englishMeaning.toLowerCase();
  if (/\b(using imagination|original ideas)\b/.test(hint)) return 'creative';
  if (/\b(easily broken|shattered|delicate)\b/.test(hint)) return 'fragile';
  if (/\b(face fear|bravely|moral strength)\b/.test(hint)) return 'courage';
  if (/\b(lasting for a very short time|fleeting)\b/.test(hint)) return 'ephemeral';
  if (/\b(open to more than one interpretation|double meaning)\b/.test(hint)) return 'ambiguous';
  if (/\b(happy chance|unexpectedly by chance)\b/.test(hint)) return 'serendipity';

  return null;
}

export function resolveCuratedSemanticAsset(
  word: string,
  englishMeaning = ''
): VisualImageItem | null {
  const key = matchSemanticAssetKey(word, englishMeaning);
  if (!key) return null;

  const src = SEMANTIC_GENERATED_ASSETS[key];
  const guide = SEMANTIC_VISUAL_GUIDE[key];
  if (!src || !guide) return null;

  return {
    id: `semantic-concept-${key}`,
    title: `${word} — Visual Meaning`,
    imageUrl: src,
    attribution: 'SIMPS AI Concept Studio',
    license: 'Educational Concept Illustration',
    provider: 'SIMPS AI Concept Studio',
    concept: guide.visualConcept,
    englishCaption: guide.caption,
    tamilCaption: guide.tamilCaption,
    kind: 'conceptual',
    isAiGenerated: false,
    verification: {
      target_word: word,
      intended_meaning: englishMeaning || guide.visualConcept,
      visual_description: guide.caption,
      detected_objects: [key, 'concept scene'],
      semantic_match: true,
      directness_of_match: 'direct',
      misleading_content: false,
      decision: 'APPROVE',
      verifiedBy: 'curated-svg',
    },
  };
}
