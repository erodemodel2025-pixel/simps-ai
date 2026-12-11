import type { VisualImageItem } from './types';

export interface SemanticVisualEntry {
  word: string;
  svgTopic: string;
  visualConcept: string;
  caption: string;
  tamilCaption: string;
  hasGeneratedHero?: boolean;
}

export const SEMANTIC_VISUAL_GUIDE: Record<string, SemanticVisualEntry> = {
  creative: {
    word: 'creative',
    svgTopic: 'creative',
    visualConcept: 'Sunlit studio desk with sketchbooks, colorful pencils, origami models, and a glowing lightbulb.',
    caption: 'Original sketches, art tools, and a warm glowing bulb illustrating imagination turning into new ideas.',
    tamilCaption: 'கற்பனையும் புதிய சிந்தனையும் உருவாகும் படைப்பாற்றல் காட்சி.',
    hasGeneratedHero: true,
  },
  fragile: {
    word: 'fragile',
    svgTopic: 'fragile',
    visualConcept: 'Delicate hand-blown crystal vase holding one tiny flower beside soft cushioned tissue.',
    caption: 'Thin transparent glass resting on soft linen shows something delicate and easily broken.',
    tamilCaption: 'எளிதில் உடையக்கூடிய மென்மையான கண்ணாடிப் பொருள்.',
    hasGeneratedHero: true,
  },
  courage: {
    word: 'courage',
    svgTopic: 'courage',
    visualConcept: 'Lone climber standing bravely on a high mountain ridge overlooking misty sunrise peaks.',
    caption: 'Standing steady at the edge of high peaks shows the inner strength to face daunting horizons.',
    tamilCaption: 'அச்சத்தைத் தாண்டி உயரங்களை நோக்கி நிற்கும் துணிவு.',
    hasGeneratedHero: true,
  },
  ephemeral: {
    word: 'ephemeral',
    svgTopic: 'ephemeral',
    visualConcept: 'Drifting cherry blossom petals, morning dewdrops on a leaf, and sand slipping through an hourglass.',
    caption: 'Blossoms, morning dew, and flowing hourglass sand capture beauty that lasts only briefly.',
    tamilCaption: 'கண் இமைக்கும் நேரத்தில் கடந்து செல்லும் நிலையற்ற அழகு.',
    hasGeneratedHero: true,
  },
  ambiguous: {
    word: 'ambiguous',
    svgTopic: 'ambiguous',
    visualConcept: 'Forked forest path with two opposite sign arrows beneath clouds suggesting dual shapes.',
    caption: 'Diverging trails and dual-shape clouds capture how one clue can point to more than one meaning.',
    tamilCaption: 'இருவேறு திசைகளையும் அர்த்தங்களையும் காட்டும் தெளிவற்ற நிலை.',
    hasGeneratedHero: true,
  },
  serendipity: {
    word: 'serendipity',
    svgTopic: 'serendipity',
    visualConcept: 'Brass compass on an antique map opening unexpectedly into a glowing hidden greenhouse garden.',
    caption: 'Following an old map and stumbling upon a luminous secret garden depicts joyful unexpected discovery.',
    tamilCaption: 'தேடாதபோது எதிர்பாராமல் கிடைக்கும் இனிய நல்வாய்ப்பு.',
    hasGeneratedHero: true,
  },
  metaphor: {
    word: 'metaphor',
    svgTopic: 'metaphor',
    visualConcept: 'A poetic bridge uniting two distinct concepts directly under starlit illumination.',
    caption: 'A glowing symbolic bridge linking two different ideas directly without "like" or "as".',
    tamilCaption: 'இரு வேறு கருத்துகளை நேரடியாக இணைக்கும் உருவகப் பாலம்.',
  },
  resilient: {
    word: 'resilient',
    svgTopic: 'resilient',
    visualConcept: 'A vibrant green sapling thriving strongly upward through cracked gray rock.',
    caption: 'Fresh life springing firmly upward through split stone shows strength recovering after hardship.',
    tamilCaption: 'கடினமான தடைகளையும் தாண்டி மீண்டும் துளிர்த்து எழுந்து நிற்கும் வலிமை.',
  },
  wander: {
    word: 'wander',
    svgTopic: 'wander',
    visualConcept: 'A winding sunlit path curving gently around trees with an unhurried traveler compass.',
    caption: 'A meandering forest trail shows unhurried exploration without a strict destination.',
    tamilCaption: 'அவசரமின்றி இயற்கை வழியே மெல்ல உலாவிச் செல்லும் பயணம்.',
  },
  benevolent: {
    word: 'benevolent',
    svgTopic: 'benevolent',
    visualConcept: 'Warm helping hands gently nurturing a growing green sapling beneath soft golden light.',
    caption: 'Caring hands offering quiet generosity and support show genuine kindness toward others.',
    tamilCaption: 'பிறருக்கு நன்மை செய்யத் துடிக்கும் அன்பும் கருணையும்.',
  },
};

/**
 * Ranks visuals strictly by semantic relevance and clarity rather than generic anime portraits.
 * Higher score = more educationally faithful to the target word's meaning.
 */
export function scoreVisualRelevance(
  item: VisualImageItem,
  context: { word: string; englishMeaning?: string }
): number {
  const hay = `${item.title || ''} ${item.concept || ''} ${item.englishCaption || ''}`.toLowerCase();
  const wordLower = context.word.trim().toLowerCase();

  let score = 0;
  if (item.isAiGenerated) score += 120;
  if (item.provider === 'SIMPS AI Concept Studio' && item.imageUrl) score += 100;
  if (item.verification?.verifiedBy === 'gemini-vision' && item.verification.decision === 'APPROVE') {
    score += item.verification.directness_of_match === 'direct' ? 90 : 72;
  }
  if (item.verification?.verifiedBy === 'curated-anime') {
    score += item.verification.directness_of_match === 'direct' ? 35 : 5;
  }
  if (hay.includes(wordLower)) score += 15;
  if (item.kind === 'photo' || item.kind === 'diagram') score += 10;
  return score;
}
