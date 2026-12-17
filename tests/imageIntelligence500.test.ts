import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../server.ts';
import {
  evaluateVisualMetadataRules,
  evaluateVisualRubric,
  planVisualSearch,
  scoreVisualCandidateRelevance,
} from '../server/agents/visualAgents.ts';
import {
  computeVisualSenseHash,
  resolveVisualIntelligence,
} from '../server/agents/visualIntelligenceAgent.ts';
import {
  getCachedVocabularyEntry,
  invalidateVocabularyCacheEntry,
  normalizeWordCacheKey,
  setCachedVocabularyDossier,
} from '../server/cache/vocabularyCache.ts';
import { getOrCreateDailyWord } from '../server/dailyWordService.ts';
import { filterCleanSynonyms } from '../server/dictionaryService.ts';
import { mapSvgTopicToMotif } from '../server/imageService.ts';
import { runSmartExploreSearch, runStageBVisuals } from '../server/smartExplorerService.ts';
import { hasTamilCharacters } from '../server/validation.ts';
import { renderVisualPlateSvg } from '../server/visualPlateSvg.ts';
import type { VisualImageItem } from '../src/shared/types.ts';

interface CaseSpec {
  category: string;
  word: string;
  pos: string;
  meaning: string;
  forbiddenTitle?: string;
}

const CONCRETE_SEED: Array<[string, string, string, string?]> = [
  ['dog', 'noun', 'A domesticated furry four-legged mammal commonly kept as a loyal pet.', 'butterfly'],
  ['cat', 'noun', 'A small domesticated furry mammal with soft fur and whiskers.', 'truck'],
  ['apple', 'noun', 'A crisp round red or green edible fruit grown on orchard trees.', 'iPhone Pro Max laptop'],
  ['banana', 'noun', 'A long curved tropical fruit with bright yellow skin and soft sweet flesh.', 'submarine'],
  ['elephant', 'noun', 'A huge grey land mammal with a long trunk, curved tusks, and large ears.', 'bicycle'],
  ['tiger', 'noun', 'A large wild striped orange and black feline predator.', 'airplane'],
  ['butterfly', 'noun', 'An insect with two pairs of large colorful patterned wings.', 'bulldog'],
  ['school', 'noun', 'An educational institution where teachers instruct students.', 'highway traffic'],
  ['book', 'noun', 'A bound printed volume of pages filled with stories or facts.', 'hammer'],
  ['chair', 'noun', 'A piece of furniture with a seat and back for one person to sit on.', 'mountain'],
  ['bicycle', 'noun', 'A human-powered two-wheeled vehicle with handlebars and pedals.', 'skyscraper'],
  ['ocean', 'noun', 'A vast continuous expanse of salt sea water covering Earth.', 'desert cactus'],
  ['mountain', 'noun', 'A massive towering rocky landform rising high above surrounding hills.', 'kitchen sink'],
  ['doctor', 'noun', 'A trained medical physician who examines and treats sick patients.', 'basketball'],
  ['teacher', 'noun', 'An educator who guides and instructs learners in a classroom.', 'freight train'],
  ['hospital', 'noun', 'A medical center providing clinical care and surgery for patients.', 'amusement park'],
  ['flower', 'noun', 'The colorful blooming blossom part of a plant.', 'concrete highway'],
  ['river', 'noun', 'A large natural flowing stream of fresh water moving toward the sea.', 'keyboard'],
  ['computer', 'noun', 'An electronic computing machine with a screen and keyboard.', 'waterfall'],
  ['airplane', 'noun', 'A powered fixed-wing aircraft designed for flight through the sky.', 'pineapple'],
  ['mouse', 'noun', 'A tiny furry rodent with round ears, whiskers, and a long thin tail.', 'laser printer'],
  ['lion', 'noun', 'A large tawny wild cat living in prides on open savanna grasslands.', 'coffee mug'],
  ['horse', 'noun', 'A large swift hoofed four-legged mammal used for riding.', 'television'],
  ['dolphin', 'noun', 'An intelligent marine mammal swimming gracefully in ocean waves.', 'desert'],
  ['eagle', 'noun', 'A large bird of prey soaring high with wide powerful wings.', 'toaster'],
  ['tree', 'noun', 'A tall woody perennial plant with trunk, branches, and green leaves.', 'skyscraper'],
  ['rain', 'noun', 'Liquid water drops falling down from dark storm clouds.', 'volcano'],
  ['sun', 'noun', 'The bright glowing star at the center of our solar system.', 'snowflake'],
  ['moon', 'noun', 'The natural rocky satellite glowing in the night sky around Earth.', 'sandwich'],
  ['train', 'noun', 'A series of connected railway carriages moving along steel tracks.', 'cactus'],
  ['ship', 'noun', 'A large oceangoing vessel built to sail across seas.', 'piano'],
  ['bridge', 'noun', 'A strong engineering structure spanning across a river or valley.', 'salad'],
  ['clock', 'noun', 'A mechanical or digital timepiece measuring hours and minutes.', 'elephant'],
  ['guitar', 'noun', 'A stringed acoustic or electric musical instrument played by plucking.', 'ambulance'],
  ['violin', 'noun', 'A wooden four-stringed instrument played gracefully with a bow.', 'submarine'],
  ['library', 'noun', 'A quiet building filled with shelves of books for reading and study.', 'stadium'],
  ['umbrella', 'noun', 'A folding canopy carried outdoors for shelter from falling rain.', 'volcano'],
  ['compass', 'noun', 'A magnetic navigation instrument indicating north, south, east, and west.', 'hamburger'],
  ['telescope', 'noun', 'An optical lens instrument used by astronomers to view distant stars.', 'suitcase'],
  ['microscope', 'noun', 'A scientific optical instrument used to magnify tiny cells.', 'sailboat'],
  ['lighthouse', 'noun', 'A tall coastal beacon tower shining warning light to ships at sea.', 'classroom'],
  ['windmill', 'noun', 'A tall rural structure with rotating blades turned by wind energy.', 'subway'],
  ['waterfall', 'noun', 'A dramatic cascade of river water plunging over steep rocks.', 'laptop'],
  ['desert', 'noun', 'An arid sandy region of dry dunes with scarce rainfall.', 'glacier'],
  ['glacier', 'noun', 'A slow-moving dense river of frozen mountain ice.', 'campfire'],
  ['volcano', 'noun', 'A geological mountain vent erupting molten lava and ash.', 'swimming pool'],
  ['rainbow', 'noun', 'A multicolored arc of light appearing in the sky after rain.', 'concrete'],
  ['candle', 'noun', 'A cylinder of wax with a glowing flame wick giving warm light.', 'blizzard'],
  ['lantern', 'noun', 'A portable protective lamp carrying light outdoors.', 'tractor'],
  ['Bread', 'noun', 'A staple baked food loaf made from flour, water, and yeast.', 'rocket'],
];

const ADJECTIVE_ADVERB_VERB_SEED: Array<[string, string, string, string?]> = [
  ['angry', 'adjective', 'Feeling strong irritation, displeasure, or frustration.', 'peaceful spa'],
  ['furious', 'adjective', 'Extremely angry and filled with intense rage.', 'calm sleeping puppy'],
  ['beautiful', 'adjective', 'Visually pleasing, graceful, and attractive to look at.', 'trash dump'],
  ['generous', 'adjective', 'Willingly giving and sharing kindness, food, or help with others.', 'locked safe greed'],
  ['bright', 'adjective', 'Giving out or reflecting much vivid shining light.', 'pitch black cave'],
  ['resilient', 'adjective', 'Able to recover strength quickly after hardship or difficulty.', 'shattered glass'],
  ['fragile', 'adjective', 'Delicate and easily broken or damaged.', 'steel anvil'],
  ['courageous', 'adjective', 'Brave and willing to face fear or challenge.', 'hiding coward'],
  ['serene', 'adjective', 'Calm, peaceful, and undisturbed.', 'traffic jam'],
  ['meticulous', 'adjective', 'Showing extreme care and precision about fine details.', 'messy spill'],
  ['creative', 'adjective', 'Using imagination and original ideas to invent something new.', 'marketing agency process'],
  ['benevolent', 'adjective', 'Kind, compassionate, and eager to help others.', 'cruel fight'],
  ['reluctant', 'adjective', 'Hesitant and unwilling to act without careful thought.', 'sprint finish'],
  ['elated', 'adjective', 'Filled with joyful excitement and celebratory happiness.', 'weeping'],
  ['ephemeral', 'adjective', 'Lasting for only a brief passing moment in time.', 'granite monument'],
  ['ambiguous', 'adjective', 'Open to multiple unclear interpretations or meanings.', 'single traffic sign'],
  ['nervous', 'adjective', 'Feeling anxious anticipation before a stage or test.', 'relaxed beach vacation'],
  ['abundant', 'adjective', 'Existing in plentiful overflowing quantity.', 'empty bowl'],
  ['tranquil', 'adjective', 'Quiet, still, and deeply restful.', 'thunderstorm siren'],
  ['vibrant', 'adjective', 'Full of bright energy, vivid color, and life.', 'monochrome ash'],
  ['run', 'verb', 'To move rapidly forward on foot faster than walking.', 'sleeping couch'],
  ['discover', 'verb', 'To find something hidden or unexpected during exploration.', 'blank wall'],
  ['share', 'verb', 'To give part of something warmheartedly with another person.', 'hoarding'],
  ['illuminate', 'verb', 'To shine light upon a dark room or explain clearly.', 'darkness'],
  ['build', 'verb', 'To construct a house or project by joining materials.', 'demolition'],
  ['whisper', 'verb', 'To speak very softly using breath instead of loud voice.', 'megaphone'],
  ['soar', 'verb', 'To fly high gracefully into the sky.', 'anchor underwater'],
  ['wander', 'verb', 'To walk slowly without a fixed hurried destination.', 'race track'],
  ['quickly', 'adverb', 'Happening at high speed within a short time.', 'sleeping turtle'],
  ['gracefully', 'adverb', 'Moving in a smooth, poised, balanced way.', 'clumsy fall'],
  ['carefully', 'adverb', 'Acting with steady attention to avoid mistakes.', 'reckless crash'],
  ['quietly', 'adverb', 'Happening calmly with little or no sound.', 'rock concert'],
];

const IDIOM_PHRASE_POLYSEMY_SEED: Array<[string, string, string, string?]> = [
  ['break the ice', 'idiom', 'To start friendly warm conversation so strangers feel relaxed.', 'broken ice cube glacier'],
  ['under the weather', 'idiom', 'Feeling mildly unwell and resting quietly indoors.', 'weather radar hurricane'],
  ['piece of cake', 'idiom', 'A task that is remarkably easy and simple to accomplish.', 'bakery wedding menu'],
  ['figure out', 'phrasal verb', 'To solve or understand a problem through thoughtful reasoning.', 'plastic action figure'],
  ['give up', 'phrasal verb', 'To stop trying at a task or surrender effort.', 'gift box'],
  ['look after', 'phrasal verb', 'To take caring responsibility for someone or a pet.', 'binoculars'],
  ['bibliophile', 'noun', 'A person who collects and deeply loves reading books.', 'silverfish insect'],
  ['petrichor', 'noun', 'A pleasant earthy scent after rain falls on dry ground.', 'tropical cruise'],
  ['acrophobia', 'noun', 'Extreme fear of great heights and steep cliff edges.', 'underground tunnel'],
  ['polyglot', 'noun', 'A person who speaks and reads many different languages.', 'silent wall'],
  ['astronomer', 'noun', 'A scientist who studies stars, planets, and galaxies with telescopes.', 'ocean diver'],
  ['entomologist', 'noun', 'A biologist who studies butterflies, beetles, and other insects.', 'bulldozer'],
  ['photosynthesis', 'noun', 'Biological process by which green leaves turn sunlight into plant food.', 'welders'],
  ['velocity', 'noun', 'Speed of motion measured in a specific direction.', 'stationary stone'],
  ['bank', 'noun', 'A financial institution where people deposit and save money.', 'canoe river'],
  ['bank', 'noun', 'The grassy sloping edge of land alongside a flowing river.', 'atm vault'],
  ['apple', 'noun', 'A crisp round orchard fruit.', 'iPhone Pro Max laptop'],
  ['apple', 'noun', 'American technology company making smartphones and personal computers.', 'orchard harvest pie'],
  ['mouse', 'noun', 'A small furry rodent mammal with whiskers.', 'usb wireless mouse'],
  ['mouse', 'noun', 'A handheld computer pointing device moved on a desk.', 'cheese trap'],
  ['light', 'noun', 'Visible brightness emitted by a glowing lamp or the sun.', 'heavy barbell'],
  ['light', 'adjective', 'Having very low weight; easy to lift like a feather.', 'floodlight'],
  ['bat', 'noun', 'A nocturnal winged mammal that flies in night caves.', 'cricket pitch'],
  ['bat', 'noun', 'A solid wooden sports club used to strike a baseball or cricket ball.', 'cave vampire'],
];

const EXTRA_VOCAB_DOMAINS: string[] = [
  'architecture', 'symphony', 'democracy', 'hospitality', 'persistence', 'clarity', 'harmony',
  'curiosity', 'adventure', 'ecosystem', 'gravity', 'molecule', 'galaxy', 'horizon', 'meadow',
  'canyon', 'lagoon', 'harbor', 'orchard', 'vineyard', 'bakery', 'pharmacy', 'museum', 'gallery',
  'theater', 'orchestra', 'journal', 'manuscript', 'encyclopedia', 'dictionary', 'atlas', 'globe',
  'satellite', 'observatory', 'laboratory', 'chemistry', 'biology', 'geology', 'botany', 'ecology',
  'nutrition', 'vitamin', 'exercise', 'marathon', 'swimming', 'cycling', 'gardening', 'painting',
  'sculpture', 'pottery', 'weaving', 'carpentry', 'photography', 'cinema', 'poetry', 'sonnet',
  'fable', 'folklore', 'mythology', 'tradition', 'festival', 'lanterns', 'fireworks', 'gratitude',
  'empathy', 'patience', 'honesty', 'wisdom', 'mentor', 'student', 'scholar', 'scientist',
  'engineer', 'architect', 'musician', 'painter', 'baker', 'farmer', 'sailor', 'pilot',
  'astronaut', 'firefighter', 'gardener', 'librarian', 'journalist', 'historian', 'diplomat', 'volunteer',
  'compassion', 'teamwork', 'friendship', 'family', 'neighborhood', 'community', 'village', 'city',
  'subway', 'highway', 'crosswalk', 'bicycle lane', 'train station', 'airport', 'lighthouse', 'pier',
  'island', 'peninsula', 'archipelago', 'savanna', 'rainforest', 'tundra', 'wetland', 'coral reef',
  'penguin', 'giraffe', 'zebra', 'kangaroo', 'koala', 'panda', 'cheetah', 'falcon',
  'sparrow', 'owl', 'peacock', 'flamingo', 'swan', 'turtle', 'octopus', 'whale',
  'mango', 'orange', 'pineapple', 'strawberry', 'watermelon', 'coconut', 'carrot', 'tomato',
  'spinach', 'rice', 'wheat', 'honey', 'cinnamon', 'coffee', 'tea', 'lemonade',
  'notebook', 'pencil', 'fountain pen', 'backpack', 'desk', 'chalkboard', 'projector', 'headphones',
  'camera', 'piano', 'flute', 'drum', 'trumpet', 'cello', 'harp', 'harmonica',
  'sunrise', 'sunset', 'twilight', 'dawn', 'aurora', 'thunderstorm', 'breeze', 'fog',
  'frost', 'dewdrop', 'snowflake', 'drizzle', 'flood', 'drought', 'earthquake', 'avalanche',
  'catalyst', 'algorithm', 'spectrum', 'prism', 'magnet', 'battery', 'circuit', 'turbine',
  'solar panel', 'wind turbine', 'recycling', 'conservation', 'sustainability', 'biodiversity', 'pollination', 'germination',
  'blossom', 'sprout', 'sapling', 'acorn', 'pinecone', 'fern', 'moss', 'bamboo',
  'cactus', 'lotus', 'rose', 'jasmine', 'sunflower', 'tulip', 'orchid', 'lavender',
  'courage', 'hope', 'joy', 'wonder', 'serenity', 'tranquility', 'confidence', 'humility',
  'diligence', 'integrity', 'perseverance', 'mindfulness', 'resilience', 'eloquence', 'fluency', 'literacy',
  'pronunciation', 'intonation', 'vocabulary', 'grammar', 'syntax', 'semantics', 'metaphor', 'simile',
  'alliteration', 'paradox', 'epilogue', 'prologue', 'biography', 'memoir', 'chronicle', 'chronology',
  'calendar', 'hourglass', 'stopwatch', 'sundial', 'pendulum', 'thermometer', 'barometer', 'stethoscope',
  'scalpel', 'bandage', 'medicine', 'vaccine', 'ambulance', 'clinic', 'wellness', 'recovery',
  'celebration', 'ceremony', 'graduation', 'scholarship', 'achievement', 'milestone', 'victory', 'trophy',
  'blueprint', 'blueprint plan', 'sketchbook', 'watercolor', 'easel', 'palette', 'origami', 'calligraphy',
  'bridge span', 'archway', 'courtyard', 'pavilion', 'fountain', 'monument', 'castle', 'fortress',
  'temple', 'sanctuary', 'cathedral', 'observatory dome', 'greenhouse', 'terrarium', 'aquarium', 'planetarium',
  'submarine', 'hovercraft', 'canoe', 'kayak', 'sailboat', 'ferry', 'locomotive', 'tractor',
  'harvester', 'plough', 'windmill', 'waterwheel', 'anvil', 'chisel', 'wrench', 'ladder',
  'lantern', 'torch', 'beacon', 'campfire', 'fireplace', 'hearth', 'chimney', 'cottage',
  'cabin', 'tent', 'hammock', 'sleeping bag', 'trailhead', 'summit', 'glacier peak', 'cliff',
  'valley', 'gorge', 'plateau', 'oasis', 'estuary', 'delta', 'stream', 'creek',
  'brook', 'pond', 'lake', 'reservoir', 'canal', 'waterfall mist', 'tide', 'wave',
  'surf', 'foam', 'pebble', 'boulder', 'granite', 'marble', 'crystal', 'quartz',
  'emerald', 'sapphire', 'amber', 'pearl', 'seashell', 'starfish', 'crab', 'lobster',
  'seahorse', 'jellyfish', 'stingray', 'salmon', 'trout', 'heron', 'pelican', 'seagull',
  'albatross', 'hummingbird', 'woodpecker', 'robin', 'cardinal', 'bluejay', 'nightingale', 'swan',
  'deer', 'fox', 'wolf', 'bear', 'squirrel', 'rabbit', 'hedgehog', 'otter',
  'beaver', 'badger', 'camel', 'llama', 'alpaca', 'yak', 'bison', 'moose',
  'gazelle', 'antelope', 'rhino', 'hippo', 'chimpanzee', 'orangutan', 'sloth', 'meerkat',
  'honeybee', 'bumblebee', 'dragonfly', 'ladybug', 'firefly', 'grasshopper', 'cicada', 'beetle',
  'sprouting seed', 'autumn leaf', 'cherry blossom', 'raindrop', 'hailstone', 'icicle', 'frost crystal', 'mist',
  'halo', 'eclipse', 'comet', 'meteor', 'nebula', 'supernova', 'constellation', 'orbit',
  'astronomy', 'navigation', 'cartography', 'exploration', 'expedition', 'voyage', 'odyssey', 'pilgrimage',
  'dialogue', 'debate', 'lecture', 'seminar', 'workshop', 'mentorship', 'collaboration', 'cooperation',
  'negotiation', 'consensus', 'hospitality', 'welcoming', 'generosity', 'altruism', 'philanthropy', 'charity',
  'justice', 'equality', 'liberty', 'heritage', 'diversity', 'unity', 'peacekeeping', 'diplomacy',
  'innovation', 'invention', 'discovery', 'breakthrough', 'prototype', 'engineering', 'automation', 'robotics',
  'microchip', 'fiber optics', 'telescope mirror', 'spectroscope', 'centrifuge', 'petri dish', 'beaker', 'flask',
];

function buildFiveHundredCases(): CaseSpec[] {
  const cases: CaseSpec[] = [];

  for (const [word, pos, meaning, forbiddenTitle] of CONCRETE_SEED) {
    cases.push({
      category: 'concrete',
      word: word.toLowerCase(),
      pos,
      meaning,
      forbiddenTitle,
    });
  }

  for (const [word, pos, meaning, forbiddenTitle] of ADJECTIVE_ADVERB_VERB_SEED) {
    cases.push({
      category: pos,
      word: word.toLowerCase(),
      pos,
      meaning,
      forbiddenTitle,
    });
  }

  for (const [word, pos, meaning, forbiddenTitle] of IDIOM_PHRASE_POLYSEMY_SEED) {
    cases.push({
      category: 'polysemy_or_idiom',
      word: word.toLowerCase(),
      pos,
      meaning,
      forbiddenTitle,
    });
  }

  for (const term of EXTRA_VOCAB_DOMAINS) {
    cases.push({
      category: 'domain_lexicon',
      word: term.toLowerCase(),
      pos: 'noun',
      meaning: `A clear visual concept representing ${term} in everyday or academic context.`,
    });
  }

  return cases;
}

const ALL_CASES = buildFiveHundredCases();

test(`Visual Intelligence 500+ Benchmark Suite evaluates ${ALL_CASES.length} concepts under SVIA 2.0 rubric & SVG guard`, () => {
  assert.ok(ALL_CASES.length >= 500, `Expected at least 500 benchmark cases, got ${ALL_CASES.length}`);

  const senseHashes = new Set<string>();

  for (const spec of ALL_CASES) {
    const plan = planVisualSearch({
      word: spec.word,
      partOfSpeech: spec.pos,
      intendedMeaning: spec.meaning,
    });

    assert.ok(plan.searchQueries.length >= 1, `Missing search queries for ${spec.word}`);
    assert.ok(plan.visualConcept.length > 5, `Missing visualConcept for ${spec.word}`);
    assert.ok(plan.svgTopic.length > 1, `Missing svgTopic for ${spec.word}`);

    // Valid semantic candidate must score >= 70 threshold on 100-point rubric
    const goodCandidate: VisualImageItem = {
      id: `good-${spec.word}-${senseHashes.size}`,
      title: `${spec.word} (${spec.pos})`,
      imageUrl: `https://upload.wikimedia.org/wikipedia/commons/sample-${encodeURIComponent(spec.word)}.jpg`,
      attribution: 'Wikimedia Commons',
      provider: 'Wikimedia Commons',
      concept: plan.visualConcept,
      englishCaption: `${spec.meaning} ${plan.requiredVisualElements.join(' ')}`,
      tamilCaption: '',
      kind: 'photo',
      verification: {
        target_word: spec.word,
        intended_meaning: spec.meaning,
        visual_description: spec.meaning,
        detected_objects: [spec.word, ...plan.requiredVisualElements],
        semantic_match: true,
        directness_of_match: 'direct',
        misleading_content: false,
        decision: 'APPROVE',
        verifiedBy: 'metadata-filter',
      },
    };

    const rubric = evaluateVisualRubric(goodCandidate, plan);
    assert.ok(
      rubric.totalScore >= 70 && rubric.passed,
      `Expected rubric >= 70 for valid candidate of "${spec.word}" (${spec.meaning}), got ${rubric.totalScore}`
    );

    // Forbidden element check
    if (spec.forbiddenTitle) {
      const badCandidate: VisualImageItem = {
        id: `bad-${spec.word}`,
        title: spec.forbiddenTitle,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/mismatch.jpg',
        attribution: 'Openverse',
        provider: 'Openverse',
        concept: spec.forbiddenTitle,
        englishCaption: spec.forbiddenTitle,
        tamilCaption: '',
        kind: 'photo',
      };
      const metaReject = evaluateVisualMetadataRules(badCandidate, plan);
      const badRubric = evaluateVisualRubric(badCandidate, plan);
      const relevance = scoreVisualCandidateRelevance(badCandidate, plan);
      assert.ok(
        metaReject?.decision === 'REJECT' || !badRubric.passed || relevance.confidenceScore < 50,
        `Expected forbidden sample "${spec.forbiddenTitle}" to be rejected or fail rubric for "${spec.word}"`
      );
    }

    // Concept plate SVG must render cleanly with no empty output
    const motif = mapSvgTopicToMotif(plan.svgTopic);
    const svg = renderVisualPlateSvg({
      word: spec.word,
      motif,
      caption: spec.meaning.slice(0, 72),
    });
    assert.ok(svg.includes('<svg') && svg.includes('</svg>'), `Invalid SVG plate for ${spec.word}`);
    assert.equal(svg.includes('<script'), false, `Unsafe tag in SVG plate for ${spec.word}`);

    senseHashes.add(computeVisualSenseHash(spec.word, spec.pos, spec.meaning));
  }

  assert.ok(senseHashes.size >= 500, 'Expected unique sense hashes across distinct cases');
});

test('Regression guard: "dog" resolves common animal noun & Tamil நாய் with clean pet synonyms (never annoying-follow verb)', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    invalidateVocabularyCacheEntry('dog');
    const res = await runSmartExploreSearch('dog', 'intermediate');
    assert.ok(res.primaryWord, 'Expected primaryWord for "dog"');
    const pw = res.primaryWord;

    assert.equal(pw.word.toLowerCase(), 'dog');
    assert.equal(pw.partOfSpeech.toLowerCase(), 'noun', 'Expected "dog" primary POS to be noun');
    assert.equal(
      /annoying/i.test(pw.englishMeaning),
      false,
      'Must NOT pick rare verb "follow in an annoying way" as primary definition of dog'
    );
    assert.ok(
      /mammal|pet|barks|domesticated|animal/i.test(pw.englishMeaning),
      `Expected common domesticated animal definition for dog, got: ${pw.englishMeaning}`
    );
    assert.ok(pw.tamilMeaning.includes('நாய்'), `Expected Tamil meaning நாய் for dog, got: ${pw.tamilMeaning}`);
    assert.equal(pw.examples.length >= 3, true);
    assert.equal(pw.visualPlan?.svgTopic, 'animal');
    assert.ok(pw.visualPlan?.forbiddenVisualElements.includes('butterfly'));

    // Verify clean synonym filtering drops pursue/chase/dogging for noun "dog"
    const cleanSyns = filterCleanSynonyms(
      ['hound', 'canine', 'puppy', 'pursue', 'chase', 'dogs', 'dog', 'a person who does bad things'],
      'dog',
      'noun',
      pw.englishMeaning
    );
    assert.ok(cleanSyns.includes('hound') && cleanSyns.includes('canine'));
    assert.equal(cleanSyns.includes('pursue'), false);
    assert.equal(cleanSyns.includes('dogs'), false);
    assert.equal(cleanSyns.includes('dog'), false);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Rapid search sequence & strict sense cache isolation prevent butterfly/cross-sense contamination', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';

  try {
    // 1. Rapid sequence 1: dog -> cat -> apple -> butterfly -> dog
    const seq1 = ['dog', 'cat', 'apple', 'butterfly', 'dog'];
    const results1 = [];
    for (const q of seq1) {
      results1.push(await runSmartExploreSearch(q, 'intermediate'));
    }
    const finalDog1 = results1[results1.length - 1].primaryWord!;
    assert.equal(finalDog1.word.toLowerCase(), 'dog');
    assert.equal(finalDog1.partOfSpeech.toLowerCase(), 'noun');
    assert.equal(finalDog1.visualPlan?.svgTopic, 'animal');
    assert.notEqual(finalDog1.visualPlan?.svgTopic, 'entomologist');

    // 2. Rapid sequence 2 (9 words + case variation)
    const seq2 = ['DOG', 'CAT', 'BUTTERFLY', 'APPLE', 'BANANA', 'ELEPHANT', 'GENEROUS', 'BREAK THE ICE', 'DOG'];
    const results2 = await Promise.all(seq2.map((q) => runSmartExploreSearch(q, 'intermediate')));
    const finalDog2 = results2[results2.length - 1].primaryWord!;
    assert.equal(finalDog2.word.toLowerCase(), 'dog');
    assert.equal(finalDog2.visualPlan?.svgTopic, 'animal');

    // 3. Sense-isolated memory cache check: two senses of "apple" never overwrite each other
    const fruitDossier = (await runSmartExploreSearch('apple', 'intermediate', 'fruit orchard')).primaryWord!;
    const techKey = normalizeWordCacheKey('apple', 'technology company');
    setCachedVocabularyDossier({
      word: 'apple',
      contextKey: 'technology company',
      dossier: {
        ...fruitDossier,
        englishMeaning: 'A multinational technology company known for consumer electronics.',
      },
      enrichmentComplete: true,
    });
    const fruitEntry = getCachedVocabularyEntry(normalizeWordCacheKey('apple', 'fruit orchard'));
    const techEntry = getCachedVocabularyEntry(techKey);
    assert.ok(fruitEntry && techEntry);
    assert.notEqual(
      fruitEntry.dossier?.englishMeaning,
      techEntry.dossier?.englishMeaning,
      'Sense-isolated cache must prevent cross-sense overwrites'
    );

    // 4. Visual Intelligence Agent debugReport traces sense hash strictly without leaking secrets
    const visFruit = await resolveVisualIntelligence({
      word: 'apple',
      partOfSpeech: 'noun',
      definition: 'A crisp round edible fruit.',
      allowAiGeneration: false,
    });
    const visCompany = await resolveVisualIntelligence({
      word: 'apple',
      partOfSpeech: 'noun',
      definition: 'American technology corporation making computers and smartphones.',
      allowAiGeneration: false,
    });
    assert.ok(visFruit.debugReport && visCompany.debugReport);
    assert.notEqual(visFruit.debugReport.senseHash, visCompany.debugReport.senseHash);
    assert.equal(/AIza|GEMINI_API_KEY/i.test(JSON.stringify(visFruit.debugReport)), false);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
  }
});

test('Persistent Daily Word selects distinct non-repeating words per date & HTTP endpoints return valid payloads', async () => {
  const prevKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = '';
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  try {
    // Same date returns same persisted word; consecutive unique dates never repeat
    const d1First = getOrCreateDailyWord('2026-12-17');
    const d1Second = getOrCreateDailyWord('2026-12-17');
    assert.equal(d1First.entry.word, d1Second.entry.word, 'Same date must return identical persisted Daily Word');
    assert.ok(hasTamilCharacters(d1First.entry.tamilMeaning));

    const d2 = getOrCreateDailyWord('2026-12-18');
    const d3 = getOrCreateDailyWord('2026-12-19');
    assert.notEqual(d1First.entry.word.toLowerCase(), d2.entry.word.toLowerCase());
    assert.notEqual(d2.entry.word.toLowerCase(), d3.entry.word.toLowerCase());
    assert.notEqual(d1First.entry.word.toLowerCase(), d3.entry.word.toLowerCase());

    const stageVisuals = await runStageBVisuals({
      word: 'dog',
      partOfSpeech: 'noun',
      definition: 'Domesticated pet animal',
      contextKey: 'pet animal',
    });
    assert.ok(stageVisuals.debugReport?.senseHash);

    const addr = server.address();
    assert.ok(addr && typeof addr === 'object');
    const base = `http://127.0.0.1:${addr.port}`;

    // GET /api/daily-word & /api/daily-word/history
    const dailyRes = await fetch(`${base}/api/daily-word?date=2026-12-17`);
    assert.equal(dailyRes.status, 200);
    const dailyBody = (await dailyRes.json()) as { entry?: { word: string }; history?: unknown[] };
    assert.equal(dailyBody.entry?.word, d1First.entry.word);
    assert.ok(Array.isArray(dailyBody.history) && dailyBody.history.length >= 1);

    const histRes = await fetch(`${base}/api/daily-word/history`);
    assert.equal(histRes.status, 200);

    // POST /api/explorer/visuals returns debugReport & conceptual fallback safely
    const visRes = await fetch(`${base}/api/explorer/visuals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word: 'dog',
        partOfSpeech: 'noun',
        definition: 'A domesticated four-legged pet mammal.',
        contextKey: 'dog-noun-pet',
      }),
    });
    assert.equal(visRes.status, 200);
    const visBody = (await visRes.json()) as { debugReport?: { senseHash?: string }; images?: unknown[] };
    assert.ok(visBody.debugReport?.senseHash);
    assert.ok(Array.isArray(visBody.images) && visBody.images.length >= 1);

    // POST /api/visuals/report records user feedback
    const reportRes = await fetch(`${base}/api/visuals/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        word: 'apple',
        senseKey: 'fruit',
        reason: 'Wrong meaning or homonym',
      }),
    });
    assert.equal(reportRes.status, 200);
    const reportBody = (await reportRes.json()) as { ok?: boolean };
    assert.equal(reportBody.ok, true);
  } finally {
    process.env.GEMINI_API_KEY = prevKey;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
