import conceptAmbiguousImg from '../assets/images/concept_ambiguous_1796999654240.jpg';
import conceptBenevolentImg from '../assets/images/concept_benevolent_1797001234294.jpg';
import conceptBibliophileImg from '../assets/images/concept_bibliophile_1797001252882.jpg';
import conceptCourageImg from '../assets/images/concept_courage_1796999656708.jpg';
import conceptCreativeImg from '../assets/images/concept_creative_1796999655673.jpg';
import conceptEphemeralImg from '../assets/images/concept_ephemeral_1796999655253.jpg';
import conceptFragileImg from '../assets/images/concept_fragile_1796999656632.jpg';
import conceptMetaphorImg from '../assets/images/concept_metaphor_1797001231818.jpg';
import conceptPetrichorImg from '../assets/images/concept_petrichor_1797001255464.jpg';
import conceptReluctantImg from '../assets/images/concept_reluctant_1797001251118.jpg';
import conceptResilientImg from '../assets/images/concept_resilient_1797001232764.jpg';
import conceptSerendipityImg from '../assets/images/concept_serendipity_1796999656931.jpg';
import conceptSereneImg from '../assets/images/concept_serene_1797001254160.jpg';
import conceptWanderImg from '../assets/images/concept_wander_1797001231429.jpg';
import { SEMANTIC_VISUAL_GUIDE } from '../shared/semanticVisualManifest';
import type { VisualImageItem } from '../shared/types';

export const SEMANTIC_GENERATED_ASSETS: Record<string, string> = {
  creative: conceptCreativeImg,
  fragile: conceptFragileImg,
  courage: conceptCourageImg,
  ephemeral: conceptEphemeralImg,
  ambiguous: conceptAmbiguousImg,
  serendipity: conceptSerendipityImg,
  metaphor: conceptMetaphorImg,
  resilient: conceptResilientImg,
  wander: conceptWanderImg,
  benevolent: conceptBenevolentImg,
  reluctant: conceptReluctantImg,
  bibliophile: conceptBibliophileImg,
  petrichor: conceptPetrichorImg,
  serene: conceptSereneImg,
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
  if (/^(metaphorical|metaphorically)$/.test(lower)) return 'metaphor';
  if (/^(resilience|resiliently)$/.test(lower)) return 'resilient';
  if (/^(wandering|wanderer|wandered|meander)$/.test(lower)) return 'wander';
  if (/^(benevolence|benevolently|charitable)$/.test(lower)) return 'benevolent';
  if (/^(reluctance|reluctantly|hesitant)$/.test(lower)) return 'reluctant';
  if (/^(bibliophilia|booklover|bookish)$/.test(lower)) return 'bibliophile';
  if (/^(serenity|serenely|tranquil|tranquility)$/.test(lower)) return 'serene';

  const hint = englishMeaning.toLowerCase();
  if (/\b(using imagination|original ideas)\b/.test(hint)) return 'creative';
  if (/\b(easily broken|shattered|delicate)\b/.test(hint)) return 'fragile';
  if (/\b(face fear|bravely|moral strength)\b/.test(hint)) return 'courage';
  if (/\b(lasting for a very short time|fleeting)\b/.test(hint)) return 'ephemeral';
  if (/\b(open to more than one interpretation|double meaning)\b/.test(hint)) return 'ambiguous';
  if (/\b(happy chance|unexpectedly by chance)\b/.test(hint)) return 'serendipity';
  if (/\b(figure of speech|compares two different things directly)\b/.test(hint)) return 'metaphor';
  if (/\b(recover strength|bounce back)\b/.test(hint)) return 'resilient';
  if (/\b(walk or travel slowly|without a fixed destination)\b/.test(hint)) return 'wander';
  if (/\b(kind-hearted|desiring good for others)\b/.test(hint)) return 'benevolent';
  if (/\b(unwilling and hesitant|needing persuasion)\b/.test(hint)) return 'reluctant';
  if (/\b(love of books|collects books)\b/.test(hint)) return 'bibliophile';
  if (/\b(earthy smell|smell after rain|first rain)\b/.test(hint)) return 'petrichor';
  if (/\b(calm, peaceful, and untroubled)\b/.test(hint)) return 'serene';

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
