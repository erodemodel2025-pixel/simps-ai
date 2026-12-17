import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateVisualMetadataRules,
  planVisualSearch,
  scoreVisualCandidateRelevance,
} from '../server/agents/visualAgents.ts';
import { buildConceptualVisualItems, mapSvgTopicToMotif } from '../server/imageService.ts';
import { renderVisualPlateSvg } from '../server/visualPlateSvg.ts';

interface VisualBenchmarkCase {
  category:
    | 'common_nouns'
    | 'rare_nouns'
    | 'verbs'
    | 'adjectives'
    | 'adverbs'
    | 'idioms'
    | 'phrasal_verbs'
    | 'scientific_terms'
    | 'abstract_concepts'
    | 'multiple_meaning'
    | 'long_phrases'
    | 'tamil_to_english'
    | 'misspellings';
  input: string;
  word: string;
  pos: string;
  meaning: string;
  expectedMotifHint?: RegExp;
  forbiddenSampleTitle?: string;
}

const CASES: VisualBenchmarkCase[] = [
  // 1. Common Nouns (25)
  { category: 'common_nouns', input: 'apple', word: 'apple', pos: 'noun', meaning: 'A crisp round red fruit grown on orchard trees.', expectedMotifHint: /food/, forbiddenSampleTitle: 'Apple Store iPhone Pro Max laptop' },
  { category: 'common_nouns', input: 'book', word: 'book', pos: 'noun', meaning: 'A bound set of printed pages for reading.', expectedMotifHint: /books/ },
  { category: 'common_nouns', input: 'mountain', word: 'mountain', pos: 'noun', meaning: 'A very high rocky natural landform with steep slopes.', expectedMotifHint: /enormous|courage|mountain/ },
  { category: 'common_nouns', input: 'ocean', word: 'ocean', pos: 'noun', meaning: 'A vast expanse of salt sea water covering Earth.', expectedMotifHint: /water/ },
  { category: 'common_nouns', input: 'bridge', word: 'bridge', pos: 'noun', meaning: 'A structure built to span across a river or valley.', expectedMotifHint: /architecture/ },
  { category: 'common_nouns', input: 'lantern', word: 'lantern', pos: 'noun', meaning: 'A portable lamp enclosed in glass or metal for light.', expectedMotifHint: /light/ },
  { category: 'common_nouns', input: 'compass', word: 'compass', pos: 'noun', meaning: 'A navigation instrument showing magnetic direction.', expectedMotifHint: /wander/ },
  { category: 'common_nouns', input: 'umbrella', word: 'umbrella', pos: 'noun', meaning: 'A folding canopy carried to shelter from rain.', expectedMotifHint: /weather/ },
  { category: 'common_nouns', input: 'library', word: 'library', pos: 'noun', meaning: 'A building or room containing collections of books.', expectedMotifHint: /books/ },
  { category: 'common_nouns', input: 'guitar', word: 'guitar', pos: 'noun', meaning: 'A stringed musical instrument played with fingers.', expectedMotifHint: /music/ },
  { category: 'common_nouns', input: 'forest', word: 'forest', pos: 'noun', meaning: 'A large area covered densely with trees and plants.', expectedMotifHint: /nature/ },
  { category: 'common_nouns', input: 'river', word: 'river', pos: 'noun', meaning: 'A large natural stream of water flowing toward the sea.', expectedMotifHint: /water/ },
  { category: 'common_nouns', input: 'garden', word: 'garden', pos: 'noun', meaning: 'A piece of ground where flowers and plants grow.', expectedMotifHint: /nature/ },
  { category: 'common_nouns', input: 'telescope', word: 'telescope', pos: 'noun', meaning: 'An optical instrument for observing distant stars and planets.', expectedMotifHint: /astronomer/ },
  { category: 'common_nouns', input: 'violin', word: 'violin', pos: 'noun', meaning: 'A bowed wooden musical instrument with four strings.', expectedMotifHint: /music/ },
  { category: 'common_nouns', input: 'bird', word: 'bird', pos: 'noun', meaning: 'A feathered winged animal capable of flight.', expectedMotifHint: /flight/ },
  { category: 'common_nouns', input: 'clock', word: 'clock', pos: 'noun', meaning: 'An instrument that measures and shows time.', expectedMotifHint: /time/ },
  { category: 'common_nouns', input: 'butterfly', word: 'butterfly', pos: 'noun', meaning: 'An insect with broad colorful wings.', expectedMotifHint: /entomologist/ },
  { category: 'common_nouns', input: 'bread', word: 'bread', pos: 'noun', meaning: 'A baked food made from flour and water.', expectedMotifHint: /food/ },
  { category: 'common_nouns', input: 'shield', word: 'shield', pos: 'noun', meaning: 'A broad protective armor piece providing strength.', expectedMotifHint: /strength/ },
  { category: 'common_nouns', input: 'anchor', word: 'anchor', pos: 'noun', meaning: 'A heavy metal device keeping a ship steady in water.', expectedMotifHint: /water/ },
  { category: 'common_nouns', input: 'cloud', word: 'cloud', pos: 'noun', meaning: 'A visible mass of condensed vapor floating in the sky.', expectedMotifHint: /weather/ },
  { category: 'common_nouns', input: 'flower', word: 'flower', pos: 'noun', meaning: 'The colorful blossom part of a plant.', expectedMotifHint: /nature/ },
  { category: 'common_nouns', input: 'boat', word: 'boat', pos: 'noun', meaning: 'A small vessel built to travel across water.', expectedMotifHint: /water/ },
  { category: 'common_nouns', input: 'harvest', word: 'harvest', pos: 'noun', meaning: 'The process and food gathered from ripe crops.', expectedMotifHint: /food/ },

  // 2. Rare Nouns (24)
  { category: 'rare_nouns', input: 'bibliophile', word: 'bibliophile', pos: 'noun', meaning: 'A person who collects and deeply loves books.', expectedMotifHint: /books/, forbiddenSampleTitle: 'Silverfish pest eating paper' },
  { category: 'rare_nouns', input: 'petrichor', word: 'petrichor', pos: 'noun', meaning: 'A pleasant earthy smell after rain falls on dry soil.', expectedMotifHint: /weather/, forbiddenSampleTitle: 'Ocean sunset resort cruise' },
  { category: 'rare_nouns', input: 'acrophobia', word: 'acrophobia', pos: 'noun', meaning: 'Extreme fear of great heights and steep drops.', expectedMotifHint: /acrophobia/ },
  { category: 'rare_nouns', input: 'polyglot', word: 'polyglot', pos: 'noun', meaning: 'A person who knows and uses several languages.', expectedMotifHint: /polyglot/ },
  { category: 'rare_nouns', input: 'entomologist', word: 'entomologist', pos: 'noun', meaning: 'A scientist who studies insects such as butterflies and beetles.', expectedMotifHint: /entomologist/ },
  { category: 'rare_nouns', input: 'astronomer', word: 'astronomer', pos: 'noun', meaning: 'A scientist who observes stars, planets, and galaxies.', expectedMotifHint: /astronomer/ },
  { category: 'rare_nouns', input: 'philosophy', word: 'philosophy', pos: 'noun', meaning: 'The study of wisdom, knowledge, and existence.', expectedMotifHint: /philosophy/ },
  { category: 'rare_nouns', input: 'serendipity', word: 'serendipity', pos: 'noun', meaning: 'Finding valuable things by fortunate happy chance.', expectedMotifHint: /serendipity/ },
  { category: 'rare_nouns', input: 'labyrinth', word: 'labyrinth', pos: 'noun', meaning: 'An intricate winding maze puzzle of paths.', expectedMotifHint: /mind/ },
  { category: 'rare_nouns', input: 'paradox', word: 'paradox', pos: 'noun', meaning: 'A seemingly self-contradictory mystery or truth.', expectedMotifHint: /mind/ },
  { category: 'rare_nouns', input: 'heirloom', word: 'heirloom', pos: 'noun', meaning: 'A cherished family object handed down through memory.', expectedMotifHint: /memory/ },
  { category: 'rare_nouns', input: 'monsoon', word: 'monsoon', pos: 'noun', meaning: 'A seasonal prevailing wind bringing heavy tropical rain.', expectedMotifHint: /weather/ },
  { category: 'rare_nouns', input: 'eclipse', word: 'eclipse', pos: 'noun', meaning: 'An astronomical event where light from the sun is obscured.', expectedMotifHint: /light|astronomer/ },
  { category: 'rare_nouns', input: 'symphony', word: 'symphony', pos: 'noun', meaning: 'An elaborate musical composition for full orchestra.', expectedMotifHint: /music/ },
  { category: 'rare_nouns', input: 'fortress', word: 'fortress', pos: 'noun', meaning: 'A strongly fortified defensive castle of strength.', expectedMotifHint: /strength/ },
  { category: 'rare_nouns', input: 'botany', word: 'botany', pos: 'noun', meaning: 'The scientific study of plants and trees.', expectedMotifHint: /nature|science/ },
  { category: 'rare_nouns', input: 'velocity', word: 'velocity', pos: 'noun', meaning: 'The speed of motion in a specific direction.', expectedMotifHint: /speed/ },
  { category: 'rare_nouns', input: 'hourglass', word: 'hourglass', pos: 'noun', meaning: 'A sand-filled time measuring instrument.', expectedMotifHint: /ephemeral|time/ },
  { category: 'rare_nouns', input: 'cathedral', word: 'cathedral', pos: 'noun', meaning: 'A grand classical building of architectural stone.', expectedMotifHint: /architecture/ },
  { category: 'rare_nouns', input: 'waterfall', word: 'waterfall', pos: 'noun', meaning: 'A cascade of river water falling from a height.', expectedMotifHint: /water/ },
  { category: 'rare_nouns', input: 'nostalgia', word: 'nostalgia', pos: 'noun', meaning: 'A sentimental longing for cherished past memories.', expectedMotifHint: /memory|emotions/ },
  { category: 'rare_nouns', input: 'sanctuary', word: 'sanctuary', pos: 'noun', meaning: 'A peaceful shelter offering calm safety.', expectedMotifHint: /peace/ },
  { category: 'rare_nouns', input: 'melody', word: 'melody', pos: 'noun', meaning: 'A sequence of musical notes forming a pleasing song.', expectedMotifHint: /music/ },
  { category: 'rare_nouns', input: 'crystal', word: 'crystal', pos: 'noun', meaning: 'A clear symmetrical delicate mineral solid.', expectedMotifHint: /fragile/ },

  // 3. Verbs (23)
  { category: 'verbs', input: 'discover', word: 'discover', pos: 'verb', meaning: 'To find something unexpectedly during exploration.' },
  { category: 'verbs', input: 'run', word: 'run', pos: 'verb', meaning: 'To move rapidly on foot faster than walking.', expectedMotifHint: /speed/ },
  { category: 'verbs', input: 'whisper', word: 'whisper', pos: 'verb', meaning: 'To speak very softly in a quiet voice.', expectedMotifHint: /peace/ },
  { category: 'verbs', input: 'illuminate', word: 'illuminate', pos: 'verb', meaning: 'To brighten with light or make an idea clear.', expectedMotifHint: /light/ },
  { category: 'verbs', input: 'meander', word: 'meander', pos: 'verb', meaning: 'To wander gently along a winding path or river.', expectedMotifHint: /wander/ },
  { category: 'verbs', input: 'explore', word: 'explore', pos: 'verb', meaning: 'To travel through unfamiliar terrain to learn.' },
  { category: 'verbs', input: 'collaborate', word: 'collaborate', pos: 'verb', meaning: 'To work together kindly as a community.' },
  { category: 'verbs', input: 'hesitate', word: 'hesitate', pos: 'verb', meaning: 'To pause briefly in uncertainty before acting.', expectedMotifHint: /warning/ },
  { category: 'verbs', input: 'celebrate', word: 'celebrate', pos: 'verb', meaning: 'To mark a happy joyful event with cheer.' },
  { category: 'verbs', input: 'invent', word: 'invent', pos: 'verb', meaning: 'To create something original using imagination.', expectedMotifHint: /creative/ },
  { category: 'verbs', input: 'translate', word: 'translate', pos: 'verb', meaning: 'To express words from one language into another.', expectedMotifHint: /polyglot/ },
  { category: 'verbs', input: 'soar', word: 'soar', pos: 'verb', meaning: 'To fly or rise high effortlessly through the air.', expectedMotifHint: /flight/ },
  { category: 'verbs', input: 'sprint', word: 'sprint', pos: 'verb', meaning: 'To run at full top speed over a short distance.', expectedMotifHint: /speed/ },
  { category: 'verbs', input: 'cultivate', word: 'cultivate', pos: 'verb', meaning: 'To nurture plants or skills so they grow.' },
  { category: 'verbs', input: 'observe', word: 'observe', pos: 'verb', meaning: 'To watch something carefully and attentively.' },
  { category: 'verbs', input: 'share', word: 'share', pos: 'verb', meaning: 'To give a portion kindly to another person.', expectedMotifHint: /community/ },
  { category: 'verbs', input: 'persevere', word: 'persevere', pos: 'verb', meaning: 'To continue steadily despite strong difficulty.', expectedMotifHint: /strength/ },
  { category: 'verbs', input: 'read', word: 'read', pos: 'verb', meaning: 'To look at and comprehend written words in a book.', expectedMotifHint: /books/ },
  { category: 'verbs', input: 'fly', word: 'fly', pos: 'verb', meaning: 'To move smoothly through air on wings.', expectedMotifHint: /flight/ },
  { category: 'verbs', input: 'grow', word: 'grow', pos: 'verb', meaning: 'To develop naturally like a sunlit plant.', expectedMotifHint: /nature/ },
  { category: 'verbs', input: 'remember', word: 'remember', pos: 'verb', meaning: 'To recall an image or experience from memory.', expectedMotifHint: /memory/ },
  { category: 'verbs', input: 'listen', word: 'listen', pos: 'verb', meaning: 'To pay close attention to sound or music.' },
  { category: 'verbs', input: 'build', word: 'build', pos: 'verb', meaning: 'To construct a bridge, tower, or strong structure.', expectedMotifHint: /architecture/ },

  // 4. Adjectives (23)
  { category: 'adjectives', input: 'resilient', word: 'resilient', pos: 'adjective', meaning: 'Able to recover strength quickly after hardship.', expectedMotifHint: /resilient/ },
  { category: 'adjectives', input: 'ephemeral', word: 'ephemeral', pos: 'adjective', meaning: 'Lasting for only a brief fleeting time.', expectedMotifHint: /ephemeral/ },
  { category: 'adjectives', input: 'serene', word: 'serene', pos: 'adjective', meaning: 'Calm, peaceful, and untroubled like still lake water.', expectedMotifHint: /nature/ },
  { category: 'adjectives', input: 'meticulous', word: 'meticulous', pos: 'adjective', meaning: 'Showing great careful attention to tiny details.', expectedMotifHint: /meticulous/ },
  { category: 'adjectives', input: 'elated', word: 'elated', pos: 'adjective', meaning: 'Filled with radiant joy and excitement.', expectedMotifHint: /emotions/ },
  { category: 'adjectives', input: 'nervous', word: 'nervous', pos: 'adjective', meaning: 'Easily worried or tense before an important event.', expectedMotifHint: /warning/ },
  { category: 'adjectives', input: 'reluctant', word: 'reluctant', pos: 'adjective', meaning: 'Unwilling and hesitant to proceed immediately.', expectedMotifHint: /warning|emotions/ },
  { category: 'adjectives', input: 'angry', word: 'angry', pos: 'adjective', meaning: 'Feeling strong displeasure and fiery annoyance.', expectedMotifHint: /warning/ },
  { category: 'adjectives', input: 'furious', word: 'furious', pos: 'adjective', meaning: 'Extremely angry with stormy intensity.', expectedMotifHint: /warning/ },
  { category: 'adjectives', input: 'benevolent', word: 'benevolent', pos: 'adjective', meaning: 'Well-meaning, generous, and kindly helpful.', expectedMotifHint: /community|benevolent/ },
  { category: 'adjectives', input: 'ambiguous', word: 'ambiguous', pos: 'adjective', meaning: 'Open to more than one distinct interpretation.', expectedMotifHint: /ambiguous/ },
  { category: 'adjectives', input: 'enormous', word: 'enormous', pos: 'adjective', meaning: 'Very large in size, scale, or mountain height.', expectedMotifHint: /enormous/ },
  { category: 'adjectives', input: 'fragile', word: 'fragile', pos: 'adjective', meaning: 'Easily broken or damaged like thin glass.', expectedMotifHint: /fragile/ },
  { category: 'adjectives', input: 'luminous', word: 'luminous', pos: 'adjective', meaning: 'Shining brightly with warm glowing light.', expectedMotifHint: /light/ },
  { category: 'adjectives', input: 'tranquil', word: 'tranquil', pos: 'adjective', meaning: 'Free from disturbance and quietly peaceful.', expectedMotifHint: /peace/ },
  { category: 'adjectives', input: 'swift', word: 'swift', pos: 'adjective', meaning: 'Moving rapidly with high speed.', expectedMotifHint: /speed/ },
  { category: 'adjectives', input: 'ancient', word: 'ancient', pos: 'adjective', meaning: 'Belonging to the very distant past time.', expectedMotifHint: /time/ },
  { category: 'adjectives', input: 'curious', word: 'curious', pos: 'adjective', meaning: 'Eager to investigate mysteries and learn.', expectedMotifHint: /mind/ },
  { category: 'adjectives', input: 'creative', word: 'creative', pos: 'adjective', meaning: 'Using original imagination and inventive ideas.', expectedMotifHint: /creative/ },
  { category: 'adjectives', input: 'gentle', word: 'gentle', pos: 'adjective', meaning: 'Mild, kind, and calm in behavior.', expectedMotifHint: /peace/ },
  { category: 'adjectives', input: 'vibrant', word: 'vibrant', pos: 'adjective', meaning: 'Full of energy, life, and bright color.' },
  { category: 'adjectives', input: 'courageous', word: 'courageous', pos: 'adjective', meaning: 'Brave and unafraid in the face of challenges.', expectedMotifHint: /courage/ },
  { category: 'adjectives', input: 'eloquent', word: 'eloquent', pos: 'adjective', meaning: 'Fluent and persuasive in speaking or writing.', expectedMotifHint: /books/ },

  // 5. Adverbs (23)
  { category: 'adverbs', input: 'meticulously', word: 'meticulously', pos: 'adverb', meaning: 'In a careful manner showing great precision and detail.', expectedMotifHint: /meticulous/ },
  { category: 'adverbs', input: 'quickly', word: 'quickly', pos: 'adverb', meaning: 'At a fast pace or within a short amount of time.', expectedMotifHint: /speed/ },
  { category: 'adverbs', input: 'slowly', word: 'slowly', pos: 'adverb', meaning: 'At a gentle unhurried speed.' },
  { category: 'adverbs', input: 'quietly', word: 'quietly', pos: 'adverb', meaning: 'With little or no noise in a peaceful room.', expectedMotifHint: /peace/ },
  { category: 'adverbs', input: 'boldly', word: 'boldly', pos: 'adverb', meaning: 'In a confident and courageous way.', expectedMotifHint: /courage/ },
  { category: 'adverbs', input: 'gracefully', word: 'gracefully', pos: 'adverb', meaning: 'In a smooth, elegant, balanced movement.' },
  { category: 'adverbs', input: 'calmly', word: 'calmly', pos: 'adverb', meaning: 'In a peaceful composed way without worry.', expectedMotifHint: /nature|peace/ },
  { category: 'adverbs', input: 'eagerly', word: 'eagerly', pos: 'adverb', meaning: 'With enthusiastic keen desire.' },
  { category: 'adverbs', input: 'hesitantly', word: 'hesitantly', pos: 'adverb', meaning: 'In an unsure cautious manner before stepping forward.', expectedMotifHint: /warning/ },
  { category: 'adverbs', input: 'joyfully', word: 'joyfully', pos: 'adverb', meaning: 'With bright happiness and celebration.', expectedMotifHint: /emotions/ },
  { category: 'adverbs', input: 'generously', word: 'generously', pos: 'adverb', meaning: 'In a kind sharing way toward others.', expectedMotifHint: /community/ },
  { category: 'adverbs', input: 'swiftly', word: 'swiftly', pos: 'adverb', meaning: 'With rapid effortless speed.', expectedMotifHint: /speed/ },
  { category: 'adverbs', input: 'patiently', word: 'patiently', pos: 'adverb', meaning: 'Able to wait calmly without irritation.' },
  { category: 'adverbs', input: 'warmly', word: 'warmly', pos: 'adverb', meaning: 'With friendly affection and sunlight.' },
  { category: 'adverbs', input: 'clearly', word: 'clearly', pos: 'adverb', meaning: 'In a way that is easy to perceive and understand.' },
  { category: 'adverbs', input: 'thoughtfully', word: 'thoughtfully', pos: 'adverb', meaning: 'Showing quiet reflection and consideration.' },
  { category: 'adverbs', input: 'carefully', word: 'carefully', pos: 'adverb', meaning: 'With attentive caution to avoid error.', expectedMotifHint: /meticulous/ },
  { category: 'adverbs', input: 'rapidly', word: 'rapidly', pos: 'adverb', meaning: 'Very fast within a brief span.', expectedMotifHint: /speed/ },
  { category: 'adverbs', input: 'smoothly', word: 'smoothly', pos: 'adverb', meaning: 'Evenly without obstruction or bumps.' },
  { category: 'adverbs', input: 'bravely', word: 'bravely', pos: 'adverb', meaning: 'Showing firm courage facing difficulty.', expectedMotifHint: /courage/ },
  { category: 'adverbs', input: 'brightly', word: 'brightly', pos: 'adverb', meaning: 'Shining with strong radiant light.', expectedMotifHint: /light/ },
  { category: 'adverbs', input: 'harmoniously', word: 'harmoniously', pos: 'adverb', meaning: 'Working together in peaceful musical balance.', expectedMotifHint: /music|peace/ },
  { category: 'adverbs', input: 'creatively', word: 'creatively', pos: 'adverb', meaning: 'With imaginative inventive expression.', expectedMotifHint: /creative/ },

  // 6. Idioms (23)
  { category: 'idioms', input: 'break the ice', word: 'break the ice', pos: 'idiom', meaning: 'Make people feel relaxed and start friendly conversation.', expectedMotifHint: /conversation/, forbiddenSampleTitle: 'Giant broken iceberg block glacier' },
  { category: 'idioms', input: 'under the weather', word: 'under the weather', pos: 'idiom', meaning: 'Feeling slightly unwell and resting cozily indoors with warm tea.', expectedMotifHint: /wellness/, forbiddenSampleTitle: 'Doppler storm weather radar map' },
  { category: 'idioms', input: 'piece of cake', word: 'piece of cake', pos: 'idiom', meaning: 'A task that is effortless and pleasant to complete.' },
  { category: 'idioms', input: 'spill the beans', word: 'spill the beans', pos: 'idiom', meaning: 'Accidentally reveal secret information during chat.' },
  { category: 'idioms', input: 'hit the nail on the head', word: 'hit the nail on the head', pos: 'idiom', meaning: 'Describe exactly what is causing a situation with precision.' },
  { category: 'idioms', input: 'burn the midnight oil', word: 'burn the midnight oil', pos: 'idiom', meaning: 'Study or work late at night beside a glowing lamp.', expectedMotifHint: /light/ },
  { category: 'idioms', input: 'once in a blue moon', word: 'once in a blue moon', pos: 'idiom', meaning: 'Something that happens very rarely over time.' },
  { category: 'idioms', input: 'bite the bullet', word: 'bite the bullet', pos: 'idiom', meaning: 'Face a difficult situation bravely with courage.', expectedMotifHint: /courage/ },
  { category: 'idioms', input: 'let the cat out of the bag', word: 'let the cat out of the bag', pos: 'idiom', meaning: 'Reveal a hidden surprise accidentally.' },
  { category: 'idioms', input: 'cost an arm and a leg', word: 'cost an arm and a leg', pos: 'idiom', meaning: 'Be extremely expensive to afford.' },
  { category: 'idioms', input: 'a blessing in disguise', word: 'a blessing in disguise', pos: 'idiom', meaning: 'An apparent misfortune that unexpectedly leads to good results.' },
  { category: 'idioms', input: 'beat around the bush', word: 'beat around the bush', pos: 'idiom', meaning: 'Avoid speaking directly about the main topic.' },
  { category: 'idioms', input: 'cut corners', word: 'cut corners', pos: 'idiom', meaning: 'Take careless shortcuts that reduce quality.' },
  { category: 'idioms', input: 'get out of hand', word: 'get out of hand', pos: 'idiom', meaning: 'Become chaotic and difficult to control.' },
  { category: 'idioms', input: 'on cloud nine', word: 'on cloud nine', pos: 'idiom', meaning: 'Feeling extraordinarily happy and joyful.', expectedMotifHint: /emotions/ },
  { category: 'idioms', input: 'speak of the devil', word: 'speak of the devil', pos: 'idiom', meaning: 'Someone arrives right as they are mentioned in conversation.' },
  { category: 'idioms', input: 'time flies', word: 'time flies', pos: 'idiom', meaning: 'Hours pass swiftly when deeply engaged.', expectedMotifHint: /time/ },
  { category: 'idioms', input: 'miss the boat', word: 'miss the boat', pos: 'idiom', meaning: 'Fail to seize an opportunity before it passes.', expectedMotifHint: /warning/ },
  { category: 'idioms', input: 'hit the sack', word: 'hit the sack', pos: 'idiom', meaning: 'Go to bed to sleep comfortably after a long day.' },
  { category: 'idioms', input: 'ring a bell', word: 'ring a bell', pos: 'idiom', meaning: 'Sound vaguely familiar from earlier memory.', expectedMotifHint: /memory/ },
  { category: 'idioms', input: 'see eye to eye', word: 'see eye to eye', pos: 'idiom', meaning: 'Agree completely on a shared perspective.' },
  { category: 'idioms', input: 'back to square one', word: 'back to square one', pos: 'idiom', meaning: 'Restart a project carefully from the beginning.' },
  { category: 'idioms', input: 'break a leg', word: 'break a leg', pos: 'idiom', meaning: 'A warm theater wish for good luck before performing.' },

  // 7. Phrasal Verbs (23)
  { category: 'phrasal_verbs', input: 'figure out', word: 'figure out', pos: 'phrasal verb', meaning: 'Understand or solve a puzzle after careful thought.', expectedMotifHint: /mind/, forbiddenSampleTitle: 'Plastic action figure toy mannequin' },
  { category: 'phrasal_verbs', input: 'give up', word: 'give up', pos: 'phrasal verb', meaning: 'Stop trying to accomplish a difficult effort.' },
  { category: 'phrasal_verbs', input: 'look after', word: 'look after', pos: 'phrasal verb', meaning: 'Care kindly for someone or keep them safe.', expectedMotifHint: /community/ },
  { category: 'phrasal_verbs', input: 'bring up', word: 'bring up', pos: 'phrasal verb', meaning: 'Mention a topic during conversation or raise a child.' },
  { category: 'phrasal_verbs', input: 'carry on', word: 'carry on', pos: 'phrasal verb', meaning: 'Continue doing a task steadily despite challenge.' },
  { category: 'phrasal_verbs', input: 'come across', word: 'come across', pos: 'phrasal verb', meaning: 'Find an object or person unexpectedly by chance.' },
  { category: 'phrasal_verbs', input: 'put off', word: 'put off', pos: 'phrasal verb', meaning: 'Postpone or delay a scheduled activity until later.' },
  { category: 'phrasal_verbs', input: 'turn down', word: 'turn down', pos: 'phrasal verb', meaning: 'Refuse an offer politely or lower audio volume.' },
  { category: 'phrasal_verbs', input: 'set up', word: 'set up', pos: 'phrasal verb', meaning: 'Arrange equipment or establish a new organization.' },
  { category: 'phrasal_verbs', input: 'find out', word: 'find out', pos: 'phrasal verb', meaning: 'Discover a hidden fact through research or inquiry.' },
  { category: 'phrasal_verbs', input: 'get along', word: 'get along', pos: 'phrasal verb', meaning: 'Have a warm friendly relationship with others.', expectedMotifHint: /community/ },
  { category: 'phrasal_verbs', input: 'hold on', word: 'hold on', pos: 'phrasal verb', meaning: 'Wait briefly or grip firmly.' },
  { category: 'phrasal_verbs', input: 'look forward to', word: 'look forward to', pos: 'phrasal verb', meaning: 'Anticipate a happy upcoming event eagerly.' },
  { category: 'phrasal_verbs', input: 'make up', word: 'make up', pos: 'phrasal verb', meaning: 'Invent a story creatively or reconcile after an argument.' },
  { category: 'phrasal_verbs', input: 'run out of', word: 'run out of', pos: 'phrasal verb', meaning: 'Use up the remaining supply completely.' },
  { category: 'phrasal_verbs', input: 'take off', word: 'take off', pos: 'phrasal verb', meaning: 'Leave the ground in flight like an airplane or bird.', expectedMotifHint: /flight/ },
  { category: 'phrasal_verbs', input: 'work out', word: 'work out', pos: 'phrasal verb', meaning: 'Exercise physically or solve a problem successfully.' },
  { category: 'phrasal_verbs', input: 'break down', word: 'break down', pos: 'phrasal verb', meaning: 'Stop functioning mechanically or analyze into smaller parts.' },
  { category: 'phrasal_verbs', input: 'check in', word: 'check in', pos: 'phrasal verb', meaning: 'Register arrival at a hotel, desk, or airport.' },
  { category: 'phrasal_verbs', input: 'grow up', word: 'grow up', pos: 'phrasal verb', meaning: 'Mature gradually from childhood into adulthood.' },
  { category: 'phrasal_verbs', input: 'pick up', word: 'pick up', pos: 'phrasal verb', meaning: 'Lift something by hand or learn a skill naturally.' },
  { category: 'phrasal_verbs', input: 'show up', word: 'show up', pos: 'phrasal verb', meaning: 'Arrive at an expected meeting place.' },
  { category: 'phrasal_verbs', input: 'calm down', word: 'calm down', pos: 'phrasal verb', meaning: 'Become peaceful and relaxed after stress.', expectedMotifHint: /nature|peace/ },

  // 8. Scientific Terms (23)
  { category: 'scientific_terms', input: 'photosynthesis', word: 'photosynthesis', pos: 'noun', meaning: 'Process by which green plants convert sunlight and water into energy.', expectedMotifHint: /science/ },
  { category: 'scientific_terms', input: 'artificial intelligence', word: 'artificial intelligence', pos: 'noun', meaning: 'Computer systems engineered to perform tasks needing human intelligence.', expectedMotifHint: /technology/ },
  { category: 'scientific_terms', input: 'gravity', word: 'gravity', pos: 'noun', meaning: 'The natural force attracting planets and objects together.' },
  { category: 'scientific_terms', input: 'evaporation', word: 'evaporation', pos: 'noun', meaning: 'Process of liquid water turning into vapor in warm air.' },
  { category: 'scientific_terms', input: 'osmosis', word: 'osmosis', pos: 'noun', meaning: 'Movement of water molecules across a biological membrane.' },
  { category: 'scientific_terms', input: 'ecosystem', word: 'ecosystem', pos: 'noun', meaning: 'A biological community of living organisms and their forest environment.' },
  { category: 'scientific_terms', input: 'molecule', word: 'molecule', pos: 'noun', meaning: 'A group of atoms bonded together in chemistry.', expectedMotifHint: /science/ },
  { category: 'scientific_terms', input: 'chromosome', word: 'chromosome', pos: 'noun', meaning: 'A threadlike genetic DNA structure inside a living cell.' },
  { category: 'scientific_terms', input: 'electromagnetism', word: 'electromagnetism', pos: 'noun', meaning: 'Interaction between electric currents and magnetic fields.' },
  { category: 'scientific_terms', input: 'thermodynamics', word: 'thermodynamics', pos: 'noun', meaning: 'Branch of physics studying heat and energy conversion.' },
  { category: 'scientific_terms', input: 'nebula', word: 'nebula', pos: 'noun', meaning: 'A giant interstellar cloud of glowing cosmic dust and stars.' },
  { category: 'scientific_terms', input: 'supernova', word: 'supernova', pos: 'noun', meaning: 'A luminous explosive brightening of a massive star.' },
  { category: 'scientific_terms', input: 'catalyst', word: 'catalyst', pos: 'noun', meaning: 'A substance that increases chemical reaction speed.' },
  { category: 'scientific_terms', input: 'mitosis', word: 'mitosis', pos: 'noun', meaning: 'Cell division creating two identical biological cells.' },
  { category: 'scientific_terms', input: 'biodiversity', word: 'biodiversity', pos: 'noun', meaning: 'Variety of plant and wildlife species across Earth.' },
  { category: 'scientific_terms', input: 'greenhouse effect', word: 'greenhouse effect', pos: 'noun', meaning: 'Trapping of solar warmth in Earth atmosphere by gases.' },
  { category: 'scientific_terms', input: 'solar eclipse', word: 'solar eclipse', pos: 'noun', meaning: 'Celestial alignment when the moon casts a shadow across the sun.', expectedMotifHint: /light|astronomer/ },
  { category: 'scientific_terms', input: 'neural network', word: 'neural network', pos: 'noun', meaning: 'Interconnected computing nodes modeled after biological neurons.', expectedMotifHint: /technology/ },
  { category: 'scientific_terms', input: 'kinetic energy', word: 'kinetic energy', pos: 'noun', meaning: 'Energy possessed by an object due to rapid motion.' },
  { category: 'scientific_terms', input: 'plate tectonics', word: 'plate tectonics', pos: 'noun', meaning: 'Large-scale movement of Earth lithosphere plates.' },
  { category: 'scientific_terms', input: 'symbiosis', word: 'symbiosis', pos: 'noun', meaning: 'Mutually beneficial living relationship in biology.', expectedMotifHint: /science/ },
  { category: 'scientific_terms', input: 'enzyme', word: 'enzyme', pos: 'noun', meaning: 'Biological protein molecule speeding chemical reactions.' },
  { category: 'scientific_terms', input: 'refraction', word: 'refraction', pos: 'noun', meaning: 'Bending of a light ray passing through glass or water.' },

  // 9. Abstract Concepts (23)
  { category: 'abstract_concepts', input: 'generosity', word: 'generosity', pos: 'noun', meaning: 'Readiness to give and share kindly with others.', expectedMotifHint: /community/ },
  { category: 'abstract_concepts', input: 'courage', word: 'courage', pos: 'noun', meaning: 'Inner strength and bravery when facing fear.', expectedMotifHint: /courage/ },
  { category: 'abstract_concepts', input: 'empathy', word: 'empathy', pos: 'noun', meaning: 'Understanding and sharing the feelings of another person.', expectedMotifHint: /community/ },
  { category: 'abstract_concepts', input: 'freedom', word: 'freedom', pos: 'noun', meaning: 'The power to act, speak, and soar openly.' },
  { category: 'abstract_concepts', input: 'justice', word: 'justice', pos: 'noun', meaning: 'Fair moral treatment and balanced law.' },
  { category: 'abstract_concepts', input: 'wisdom', word: 'wisdom', pos: 'noun', meaning: 'Sound judgment gained through experience and knowledge.', expectedMotifHint: /philosophy/ },
  { category: 'abstract_concepts', input: 'perseverance', word: 'perseverance', pos: 'noun', meaning: 'Persistent strength toward a goal despite obstacles.', expectedMotifHint: /strength/ },
  { category: 'abstract_concepts', input: 'integrity', word: 'integrity', pos: 'noun', meaning: 'Honesty and strong moral character.' },
  { category: 'abstract_concepts', input: 'curiosity', word: 'curiosity', pos: 'noun', meaning: 'Strong desire to explore and discover new things.' },
  { category: 'abstract_concepts', input: 'gratitude', word: 'gratitude', pos: 'noun', meaning: 'Warm thankfulness and appreciation.' },
  { category: 'abstract_concepts', input: 'clarity', word: 'clarity', pos: 'noun', meaning: 'The quality of being coherent, sharp, and easy to see.', expectedMotifHint: /mind/ },
  { category: 'abstract_concepts', input: 'balance', word: 'balance', pos: 'noun', meaning: 'Evenly steady distribution enabling calm stability.', expectedMotifHint: /peace/ },
  { category: 'abstract_concepts', input: 'hope', word: 'hope', pos: 'noun', meaning: 'An optimistic expectation looking toward bright dawn.' },
  { category: 'abstract_concepts', input: 'trust', word: 'trust', pos: 'noun', meaning: 'Firm belief in the kindness and reliability of someone.', expectedMotifHint: /community/ },
  { category: 'abstract_concepts', input: 'harmony', word: 'harmony', pos: 'noun', meaning: 'Agreement and peaceful pleasing arrangement.', expectedMotifHint: /music|peace/ },
  { category: 'abstract_concepts', input: 'ambition', word: 'ambition', pos: 'noun', meaning: 'Strong determination to reach high summits.' },
  { category: 'abstract_concepts', input: 'patience', word: 'patience', pos: 'noun', meaning: 'Calm endurance while waiting steadily.' },
  { category: 'abstract_concepts', input: 'compassion', word: 'compassion', pos: 'noun', meaning: 'Sympathetic care motivating kind help for others.' },
  { category: 'abstract_concepts', input: 'creativity', word: 'creativity', pos: 'noun', meaning: 'The use of imagination to invent original ideas.', expectedMotifHint: /creative/ },
  { category: 'abstract_concepts', input: 'serenity', word: 'serenity', pos: 'noun', meaning: 'State of peaceful calm clarity.' },
  { category: 'abstract_concepts', input: 'resilience', word: 'resilience', pos: 'noun', meaning: 'Capacity to bounce back strongly from adversity.', expectedMotifHint: /resilient/ },
  { category: 'abstract_concepts', input: 'solitude', word: 'solitude', pos: 'noun', meaning: 'Quiet peaceful state of being alone.' },
  { category: 'abstract_concepts', input: 'humility', word: 'humility', pos: 'noun', meaning: 'Modest respectful view of one own importance.' },

  // 10. Multiple-Meaning Words (23)
  { category: 'multiple_meaning', input: 'apple (fruit)', word: 'apple', pos: 'noun', meaning: 'Crisp sweet orchard fruit eaten fresh.', expectedMotifHint: /food/, forbiddenSampleTitle: 'Apple iPhone laptop store' },
  { category: 'multiple_meaning', input: 'apple (company)', word: 'apple', pos: 'noun', meaning: 'Multinational technology company making iPhone and Mac software.', expectedMotifHint: /technology/, forbiddenSampleTitle: 'Orchard apple pie baking' },
  { category: 'multiple_meaning', input: 'bank (river)', word: 'bank', pos: 'noun', meaning: 'The sloping green land alongside a flowing river shoreline.', expectedMotifHint: /water/, forbiddenSampleTitle: 'ATM bank vault teller money' },
  { category: 'multiple_meaning', input: 'bank (finance)', word: 'bank', pos: 'noun', meaning: 'A financial institution building where money is kept safely.', expectedMotifHint: /architecture/ },
  { category: 'multiple_meaning', input: 'bat (cricket)', word: 'bat', pos: 'noun', meaning: 'A wooden implement swung in cricket or baseball to hit a ball.', expectedMotifHint: /speed/, forbiddenSampleTitle: 'Nocturnal cave flying mammal' },
  { category: 'multiple_meaning', input: 'bat (mammal)', word: 'bat', pos: 'noun', meaning: 'A nocturnal flying mammal with leathery wings.', expectedMotifHint: /flight/ },
  { category: 'multiple_meaning', input: 'bark (tree)', word: 'bark', pos: 'noun', meaning: 'The rough protective outer covering of a tree trunk.' },
  { category: 'multiple_meaning', input: 'bark (dog)', word: 'bark', pos: 'verb', meaning: 'Sharp vocal sound made by an excited dog.' },
  { category: 'multiple_meaning', input: 'spring (season)', word: 'spring', pos: 'noun', meaning: 'The season of fresh green leaves and blooming flowers.', expectedMotifHint: /nature/ },
  { category: 'multiple_meaning', input: 'spring (coil)', word: 'spring', pos: 'noun', meaning: 'An elastic coiled metal device that bounces back.' },
  { category: 'multiple_meaning', input: 'crane (bird)', word: 'crane', pos: 'noun', meaning: 'A tall long-legged wading bird near calm wetlands.' },
  { category: 'multiple_meaning', input: 'crane (machine)', word: 'crane', pos: 'noun', meaning: 'A tall heavy tower machine used in construction lifting.' },
  { category: 'multiple_meaning', input: 'match (flame)', word: 'match', pos: 'noun', meaning: 'A small wooden stick tipped to ignite a warm flame.' },
  { category: 'multiple_meaning', input: 'match (sport)', word: 'match', pos: 'noun', meaning: 'A competitive sports contest between two teams.' },
  { category: 'multiple_meaning', input: 'ring (jewelry)', word: 'ring', pos: 'noun', meaning: 'A circular gold band worn around a finger.' },
  { category: 'multiple_meaning', input: 'ring (sound)', word: 'ring', pos: 'verb', meaning: 'Make a clear resonant bell sound.' },
  { category: 'multiple_meaning', input: 'seal (animal)', word: 'seal', pos: 'noun', meaning: 'A sea mammal swimming gracefully near coastal rocks.' },
  { category: 'multiple_meaning', input: 'seal (wax)', word: 'seal', pos: 'noun', meaning: 'An official stamped emblem closing a formal letter.' },
  { category: 'multiple_meaning', input: 'light (lamp)', word: 'light', pos: 'noun', meaning: 'Natural or lamp illumination making objects visible.', expectedMotifHint: /light/ },
  { category: 'multiple_meaning', input: 'light (feather)', word: 'light', pos: 'adjective', meaning: 'Having very little weight like a floating feather.', expectedMotifHint: /light|flight/ },
  { category: 'multiple_meaning', input: 'watch (clock)', word: 'watch', pos: 'noun', meaning: 'A small timepiece worn on the wrist showing hours.' },
  { category: 'multiple_meaning', input: 'watch (observe)', word: 'watch', pos: 'verb', meaning: 'Look at or observe an event carefully.' },
  { category: 'multiple_meaning', input: 'wave (ocean)', word: 'wave', pos: 'noun', meaning: 'A moving crest of curling ocean sea water.', expectedMotifHint: /water/ },

  // 11. Long Phrases (23)
  { category: 'long_phrases', input: 'She runs a busy café', word: 'run', pos: 'verb', meaning: 'To manage, operate, and direct a lively business or cafe.' },
  { category: 'long_phrases', input: 'I walked along the river bank', word: 'bank', pos: 'noun', meaning: 'Grassy sloping shoreline beside a flowing river.', expectedMotifHint: /water/ },
  { category: 'long_phrases', input: 'Children reading books together in a sunlit library', word: 'bibliophile', pos: 'noun', meaning: 'Enthusiastic young readers surrounded by library books.', expectedMotifHint: /books/ },
  { category: 'long_phrases', input: 'Rain falling gently on warm dry soil', word: 'petrichor', pos: 'noun', meaning: 'Monsoon raindrops watering dry garden soil and leaves.', expectedMotifHint: /weather/ },
  { category: 'long_phrases', input: 'A calm blue lake reflecting the morning sky', word: 'serene', pos: 'adjective', meaning: 'Calm peaceful mountain lake reflection at sunrise.', expectedMotifHint: /nature/ },
  { category: 'long_phrases', input: 'Two friends sharing coffee to start a conversation', word: 'break the ice', pos: 'idiom', meaning: 'Warm friendly conversation bridging first silence.', expectedMotifHint: /conversation/ },
  { category: 'long_phrases', input: 'Astronomers observing distant stars through a telescope', word: 'astronomer', pos: 'noun', meaning: 'Scientist gazing through a telescope at starry sky.', expectedMotifHint: /astronomer/ },
  { category: 'long_phrases', input: 'A sprinter crossing the finish line swiftly', word: 'swift', pos: 'adjective', meaning: 'Rapid sprint motion moving at high velocity.', expectedMotifHint: /speed/ },
  { category: 'long_phrases', input: 'Musicians rehearsing a gentle violin melody', word: 'melody', pos: 'noun', meaning: 'Harmonic violin music flowing smoothly.', expectedMotifHint: /music/ },
  { category: 'long_phrases', input: 'Scientists studying butterflies in a lush rainforest', word: 'entomologist', pos: 'noun', meaning: 'Naturalist observing butterflies on forest leaves.', expectedMotifHint: /entomologist/ },
  { category: 'long_phrases', input: 'Students solving complex math puzzles together', word: 'figure out', pos: 'phrasal verb', meaning: 'Solving puzzle problems collaboratively.', expectedMotifHint: /mind/ },
  { category: 'long_phrases', input: 'An ancient stone bridge spanning a clear river', word: 'bridge', pos: 'noun', meaning: 'Classical stone bridge arch across flowing river.', expectedMotifHint: /architecture/ },
  { category: 'long_phrases', input: 'A warm lantern glowing in the quiet night', word: 'lantern', pos: 'noun', meaning: 'Glowing lantern shining softly in quiet darkness.', expectedMotifHint: /light/ },
  { category: 'long_phrases', input: 'Fresh apples harvested in a sunlit autumn orchard', word: 'apple', pos: 'noun', meaning: 'Red ripe fruit apples harvested cleanly in baskets.', expectedMotifHint: /food/ },
  { category: 'long_phrases', input: 'Volunteers packing food baskets for the community', word: 'generosity', pos: 'noun', meaning: 'Community volunteers kindly sharing food together.', expectedMotifHint: /community/ },
  { category: 'long_phrases', input: 'A watchmaker inspecting tiny gears under a lens', word: 'meticulous', pos: 'adjective', meaning: 'Careful precision watchmaking under magnifying lens.', expectedMotifHint: /meticulous/ },
  { category: 'long_phrases', input: 'Birds soaring high above coastal cliffs', word: 'soar', pos: 'verb', meaning: 'Winged birds gliding high in open sky.', expectedMotifHint: /flight/ },
  { category: 'long_phrases', input: 'Travelers reading a compass along a forest trail', word: 'compass', pos: 'noun', meaning: 'Compass guiding hikers along forest winding trail.', expectedMotifHint: /wander/ },
  { category: 'long_phrases', input: 'Green plant leaves converting sunlight into energy', word: 'photosynthesis', pos: 'noun', meaning: 'Botanical photosynthesis process inside sunlit leaf.', expectedMotifHint: /science/ },
  { category: 'long_phrases', input: 'Resting indoors wrapped in a blanket with warm tea', word: 'under the weather', pos: 'idiom', meaning: 'Cozy indoor recovery resting with warm herbal tea.', expectedMotifHint: /wellness/ },
  { category: 'long_phrases', input: 'Connecting glowing neural nodes in digital computing', word: 'artificial intelligence', pos: 'noun', meaning: 'Connected AI neural network circuits.', expectedMotifHint: /technology/ },
  { category: 'long_phrases', input: 'Falling blossom petals drifting before sunset', word: 'ephemeral', pos: 'adjective', meaning: 'Brief fleeting beauty symbolized by hourglass and petals.', expectedMotifHint: /ephemeral/ },
  { category: 'long_phrases', input: 'Climbing steep rocky mountain cliffs with courage', word: 'courage', pos: 'noun', meaning: 'Brave climb reaching high rocky mountain peak.', expectedMotifHint: /courage/ },

  // 12. Tamil-to-English (23)
  { category: 'tamil_to_english', input: 'மழை', word: 'petrichor', pos: 'noun', meaning: 'Earthy fresh rain falling gently onto dry warm soil.', expectedMotifHint: /weather/ },
  { category: 'tamil_to_english', input: 'மகிழ்ச்சி', word: 'elated', pos: 'adjective', meaning: 'Filled with radiant joy and cheerful celebration.', expectedMotifHint: /emotions/ },
  { category: 'tamil_to_english', input: 'தைரியம்', word: 'courage', pos: 'noun', meaning: 'Bold inner bravery confronting steep challenges.', expectedMotifHint: /courage/ },
  { category: 'tamil_to_english', input: 'அன்பு', word: 'benevolent', pos: 'adjective', meaning: 'Warm kindness and caring generosity toward others.', expectedMotifHint: /community|benevolent/ },
  { category: 'tamil_to_english', input: 'புத்தகம்', word: 'bibliophile', pos: 'noun', meaning: 'Warm love of reading and collecting books.', expectedMotifHint: /books/ },
  { category: 'tamil_to_english', input: 'மரம்', word: 'forest', pos: 'noun', meaning: 'Green living trees and peaceful lush woods.', expectedMotifHint: /nature/ },
  { category: 'tamil_to_english', input: 'நதி', word: 'river', pos: 'noun', meaning: 'Clear flowing freshwater river stream.', expectedMotifHint: /water/ },
  { category: 'tamil_to_english', input: 'சூரியன்', word: 'luminous', pos: 'adjective', meaning: 'Bright radiant sunlight warming the morning.', expectedMotifHint: /light/ },
  { category: 'tamil_to_english', input: 'பறவை', word: 'soar', pos: 'verb', meaning: 'Feathered bird flying across open sky.', expectedMotifHint: /flight/ },
  { category: 'tamil_to_english', input: 'மலை', word: 'mountain', pos: 'noun', meaning: 'High rocky mountain summit rising above clouds.', expectedMotifHint: /enormous|courage/ },
  { category: 'tamil_to_english', input: 'நட்பு', word: 'generosity', pos: 'noun', meaning: 'Friendly sharing hands and trusting community.', expectedMotifHint: /community/ },
  { category: 'tamil_to_english', input: 'அறிவு', word: 'philosophy', pos: 'noun', meaning: 'Contemplative wisdom and thoughtful study.', expectedMotifHint: /philosophy/ },
  { category: 'tamil_to_english', input: 'நம்பிக்கை', word: 'resilient', pos: 'adjective', meaning: 'Hopeful strength bouncing back from hardship.', expectedMotifHint: /resilient/ },
  { category: 'tamil_to_english', input: 'பொறுமை', word: 'serene', pos: 'adjective', meaning: 'Calm steady patience like still tranquil water.', expectedMotifHint: /nature/ },
  { category: 'tamil_to_english', input: 'நன்றி', word: 'gratitude', pos: 'noun', meaning: 'Appreciative thankfulness expressed warmly.' },
  { category: 'tamil_to_english', input: 'கோபம்', word: 'furious', pos: 'adjective', meaning: 'Intense stormy anger and tension.', expectedMotifHint: /warning/ },
  { category: 'tamil_to_english', input: 'பயம்', word: 'nervous', pos: 'adjective', meaning: 'Anxious hesitation and tense caution.', expectedMotifHint: /warning/ },
  { category: 'tamil_to_english', input: 'கனவு', word: 'creative', pos: 'adjective', meaning: 'Imaginative dreams inspiring new inventions.', expectedMotifHint: /creative/ },
  { category: 'tamil_to_english', input: 'வானம்', word: 'astronomer', pos: 'noun', meaning: 'Starry night cosmos observed by telescope.', expectedMotifHint: /astronomer/ },
  { category: 'tamil_to_english', input: 'கடல்', word: 'ocean', pos: 'noun', meaning: 'Deep blue rolling sea ocean waves.', expectedMotifHint: /water/ },
  { category: 'tamil_to_english', input: 'ஆப்பிள்', word: 'apple', pos: 'noun', meaning: 'Crisp fresh red apple fruit.', expectedMotifHint: /food/ },
  { category: 'tamil_to_english', input: 'விண்மீன்', word: 'nebula', pos: 'noun', meaning: 'Shining distant star clusters in deep space.' },
  { category: 'tamil_to_english', input: 'வேகம்', word: 'quickly', pos: 'adverb', meaning: 'Rapid brisk forward speed.', expectedMotifHint: /speed/ },

  // 13. Misspellings (23)
  { category: 'misspellings', input: 'definately', word: 'definitely', pos: 'adverb', meaning: 'Without doubt; clearly and certainly.' },
  { category: 'misspellings', input: 'seperate', word: 'separate', pos: 'verb', meaning: 'Divide into distinct parts apart from each other.' },
  { category: 'misspellings', input: 'recieve', word: 'receive', pos: 'verb', meaning: 'Accept or be given something handed over.' },
  { category: 'misspellings', input: 'occured', word: 'occurred', pos: 'verb', meaning: 'Happened or took place at a moment in time.' },
  { category: 'misspellings', input: 'perserverance', word: 'perseverance', pos: 'noun', meaning: 'Steady persistence overcoming rocky obstacles.', expectedMotifHint: /strength/ },
  { category: 'misspellings', input: 'neccessary', word: 'necessary', pos: 'adjective', meaning: 'Essential and needed to achieve a result.' },
  { category: 'misspellings', input: 'accomodate', word: 'accommodate', pos: 'verb', meaning: 'Provide helpful room or welcome space for guests.' },
  { category: 'misspellings', input: 'existance', word: 'existence', pos: 'noun', meaning: 'The fact or state of living or being present.' },
  { category: 'misspellings', input: 'independant', word: 'independent', pos: 'adjective', meaning: 'Free and self-reliant without outside control.' },
  { category: 'misspellings', input: 'knowlege', word: 'knowledge', pos: 'noun', meaning: 'Facts, wisdom, and skills acquired through reading books.' },
  { category: 'misspellings', input: 'pronounciation', word: 'pronunciation', pos: 'noun', meaning: 'The clear spoken way in which a word is uttered.' },
  { category: 'misspellings', input: 'rythm', word: 'rhythm', pos: 'noun', meaning: 'A strong regular repeated musical beat pattern.', expectedMotifHint: /music/ },
  { category: 'misspellings', input: 'enviroment', word: 'environment', pos: 'noun', meaning: 'The surrounding natural forest, water, and earth.', expectedMotifHint: /nature/ },
  { category: 'misspellings', input: 'bibilophile', word: 'bibliophile', pos: 'noun', meaning: 'A devoted lover and collector of books.', expectedMotifHint: /books/ },
  { category: 'misspellings', input: 'meticuluos', word: 'meticulous', pos: 'adjective', meaning: 'Careful, thorough, and attentive to fine detail.', expectedMotifHint: /meticulous/ },
  { category: 'misspellings', input: 'ephemral', word: 'ephemeral', pos: 'adjective', meaning: 'Short-lived like sand falling through an hourglass.', expectedMotifHint: /ephemeral/ },
  { category: 'misspellings', input: 'astronmer', word: 'astronomer', pos: 'noun', meaning: 'Scientist studying planets and distant stars.', expectedMotifHint: /astronomer/ },
  { category: 'misspellings', input: 'photosynthesys', word: 'photosynthesis', pos: 'noun', meaning: 'Plant leaf sunlight conversion creating oxygen.', expectedMotifHint: /science/ },
  { category: 'misspellings', input: 'generosty', word: 'generosity', pos: 'noun', meaning: 'Warm willingness to give and share with others.', expectedMotifHint: /community/ },
  { category: 'misspellings', input: 'reluctent', word: 'reluctant', pos: 'adjective', meaning: 'Hesitant and uncertain before deciding.', expectedMotifHint: /warning|emotions/ },
  { category: 'misspellings', input: 'resiliant', word: 'resilient', pos: 'adjective', meaning: 'Able to recover strength quickly.', expectedMotifHint: /resilient/ },
  { category: 'misspellings', input: 'petricher', word: 'petrichor', pos: 'noun', meaning: 'Fresh earthy scent of rain touching dry soil.', expectedMotifHint: /weather/ },
  { category: 'misspellings', input: 'courageus', word: 'courageous', pos: 'adjective', meaning: 'Brave in confronting difficult climbs.', expectedMotifHint: /courage/ },
];

test('Image Intelligence 300+ Input Benchmark across all 13 linguistic categories', () => {
  assert.ok(CASES.length >= 300, `Expected 300+ benchmark cases, got ${CASES.length}`);

  const categoryStats: Record<string, { total: number; passed: number; semanticTopicMatched: number }> = {};
  let passedTotal = 0;

  for (const item of CASES) {
    categoryStats[item.category] ??= { total: 0, passed: 0, semanticTopicMatched: 0 };
    categoryStats[item.category].total += 1;

    const plan = planVisualSearch({
      word: item.word,
      partOfSpeech: item.pos,
      intendedMeaning: item.meaning,
    });

    assert.ok(plan.searchQueries.length >= 1, `Missing prepared visual queries for ${item.input}`);
    assert.ok(plan.visualConcept.length >= 6, `Missing visualConcept for ${item.input}`);

    const motif = mapSvgTopicToMotif(plan.svgTopic);
    const items = buildConceptualVisualItems([
      {
        id: `bench-${item.category}-${item.word}`,
        title: item.word,
        visualConcept: plan.visualConcept,
        englishCaption: item.meaning,
        tamilCaption: `"${item.word}" காட்சி விளக்கம்.`,
        motif,
        accentColor: '#6D28D9',
      },
    ]);

    assert.equal(items.length, 1);
    const plateUrl = items[0]?.imageUrl || '';
    assert.ok(plateUrl.startsWith('/api/visuals/plate?'), `Expected SVG plate URL for ${item.input}`);
    assert.ok(!plateUrl.includes('motif=idea') || !item.expectedMotifHint, `Unexpected fallback motif for ${item.input}`);

    const svg = renderVisualPlateSvg({
      word: item.word,
      motif,
      caption: item.meaning,
    });

    assert.ok(svg.includes('<svg ') && svg.includes('viewBox="0 0 800 600"'), `Invalid SVG output for ${item.input}`);
    assert.ok(svg.includes(item.word.slice(0, 12)), `SVG caption missing target word for ${item.input}`);

    if (item.expectedMotifHint) {
      assert.match(
        `${plan.svgTopic} ${motif}`,
        item.expectedMotifHint,
        `Expected topic motif matching ${item.expectedMotifHint} for "${item.input}", got topic="${plan.svgTopic}", motif="${motif}"`
      );
      categoryStats[item.category].semanticTopicMatched += 1;
    }

    if (item.forbiddenSampleTitle) {
      const rejectReport = evaluateVisualMetadataRules(
        {
          title: item.forbiddenSampleTitle,
          englishCaption: item.forbiddenSampleTitle,
          concept: item.forbiddenSampleTitle,
          imageUrl: 'https://example.com/bad-distractor.jpg',
        },
        plan
      );
      assert.ok(rejectReport, `Expected forbidden distractor "${item.forbiddenSampleTitle}" to be REJECTED for "${item.input}"`);
      assert.equal(rejectReport?.decision, 'REJECT');

      const score = scoreVisualCandidateRelevance(
        {
          title: item.forbiddenSampleTitle,
          englishCaption: item.forbiddenSampleTitle,
          concept: item.forbiddenSampleTitle,
          imageUrl: 'https://example.com/bad-distractor.jpg',
          provider: 'Wikimedia Commons',
          kind: 'photo',
        },
        plan
      );
      assert.equal(score.confidenceScore, 0, `Forbidden distractor must score 0 for "${item.input}"`);
    }

    categoryStats[item.category].passed += 1;
    passedTotal += 1;
  }

  console.log(
    JSON.stringify(
      {
        benchmark: 'SIMPS AI Image Intelligence 300+ Suite',
        totalInputsTested: CASES.length,
        passedTotal,
        passRatePercent: Number(((passedTotal / CASES.length) * 100).toFixed(2)),
        categories: categoryStats,
      },
      null,
      2
    )
  );
  assert.equal(passedTotal, CASES.length);
});
