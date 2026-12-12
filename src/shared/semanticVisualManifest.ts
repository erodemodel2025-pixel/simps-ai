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
    visualConcept: 'Luminous arched bridge linking a starry night world directly to a sunlit meadow.',
    caption: 'A glowing bridge uniting two contrasting worlds illustrates how a metaphor links two distinct ideas directly.',
    tamilCaption: 'இரு வேறு கருத்துகளை நேரடியாக இணைக்கும் உருவகப் பாலம்.',
    hasGeneratedHero: true,
  },
  resilient: {
    word: 'resilient',
    svgTopic: 'resilient',
    visualConcept: 'A vibrant green oak sapling thriving strongly upward through split weathered stone.',
    caption: 'A young oak springing upward through cracked stone shows strength recovering after hardship.',
    tamilCaption: 'கடினமான தடைகளையும் தாண்டி மீண்டும் துளிர்த்து எழுந்து நிற்கும் வலிமை.',
    hasGeneratedHero: true,
  },
  wander: {
    word: 'wander',
    svgTopic: 'wander',
    visualConcept: 'Winding meadow footpath curving toward misty hills with a brass compass resting on a post.',
    caption: 'A meandering wildflower trail and brass compass evoke unhurried wandering without a rigid destination.',
    tamilCaption: 'அவசரமின்றி இயற்கை வழியே மெல்ல உலாவிச் செல்லும் பயணம்.',
    hasGeneratedHero: true,
  },
  benevolent: {
    word: 'benevolent',
    svgTopic: 'benevolent',
    visualConcept: 'Warm helping hands planting a flowering sapling beside a community garden bench.',
    caption: 'Caring hands planting a blooming tree reflect genuine kindness and goodwill toward others.',
    tamilCaption: 'பிறருக்கு நன்மை செய்யத் துடிக்கும் அன்பும் கருணையும்.',
    hasGeneratedHero: true,
  },
  reluctant: {
    word: 'reluctant',
    svgTopic: 'emotions',
    visualConcept: 'Hesitant traveler pausing at an open doorway holding a satchel before stepping into a misty lane.',
    caption: 'Pausing thoughtfully at the doorway captures unwillingness and hesitation before taking a step.',
    tamilCaption: 'முன்செல்லத் தயங்கி நிற்கும் மனநிலை.',
    hasGeneratedHero: true,
  },
  bibliophile: {
    word: 'bibliophile',
    svgTopic: 'books',
    visualConcept: 'Warm sunlit library filled with wooden bookshelves, open hardcover books, and a brass reading lamp.',
    caption: 'Floor-to-ceiling bookshelves and stacked open volumes celebrate a deep love of books and reading.',
    tamilCaption: 'புத்தகங்களின் மீது ஆழமான காதல் கொண்ட வாசகர் உலகம்.',
    hasGeneratedHero: true,
  },
  petrichor: {
    word: 'petrichor',
    svgTopic: 'weather',
    visualConcept: 'Fresh raindrops splashing onto warm terracotta soil and vibrant green garden leaves.',
    caption: 'Silver raindrops striking dry earth as cool mist rises capture the fresh scent of rain on soil.',
    tamilCaption: 'முதல் மழைத்துளி காய்ந்த மண்ணில் படும் போது எழும் மண் வாசனை.',
    hasGeneratedHero: true,
  },
  serene: {
    word: 'serene',
    svgTopic: 'nature',
    visualConcept: 'Mirror-still mountain lake at early dawn reflecting soft pastel clouds and quiet mist.',
    caption: 'A calm mountain lake at sunrise reflects peaceful stillness free from disturbance.',
    tamilCaption: 'சலனமற்ற அமைதியும் மனச்சாந்தியும் நிறைந்த இயற்கைக் காட்சி.',
    hasGeneratedHero: true,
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
  const meaningLower = (context.englishMeaning || '').toLowerCase();

  let score = 0;
  if (item.isAiGenerated) score += 130;
  if (item.provider === 'SIMPS AI Concept Studio' && item.imageUrl) score += 110;
  if (item.provider === 'Wikipedia') score += 98;
  if (item.verification?.verifiedBy === 'gemini-vision' && item.verification.decision === 'APPROVE') {
    score += item.verification.directness_of_match === 'direct' ? 92 : 74;
  } else if (item.verification?.verifiedBy === 'metadata-filter' && item.verification.decision === 'APPROVE') {
    score += item.verification.directness_of_match === 'direct' ? 76 : 58;
  }
  if (item.verification?.verifiedBy === 'curated-anime') {
    score += item.verification.directness_of_match === 'direct' ? 35 : 5;
  }

  // Direct title match & meaning keyword overlap
  if ((item.title || '').trim().toLowerCase() === wordLower) score += 35;
  else if (hay.includes(wordLower)) score += 15;

  const meaningTokens = meaningLower
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 4);
  const overlapHits = meaningTokens.filter((t) => hay.includes(t)).length;
  score += Math.min(25, overlapHits * 8);

  // Downrank computer/building homonyms when meaning is natural/fruit/non-tech
  if (
    /\b(apple ii|macintosh|headquarters|campus|apple park|iphone|logo)\b/.test(hay) &&
    !/\b(computer|company|technology|device)\b/.test(meaningLower)
  ) {
    score -= 90;
  }

  if (item.kind === 'photo' || item.kind === 'diagram') score += 10;
  return score;
}
