import type {
  AssistantIntent,
  LearningProfile,
  LearningRecommendation,
} from '../../src/shared/types.ts';

export function generateLearningRecommendations(input: {
  profile?: LearningProfile;
  recentWords?: string[];
  recentQuestions?: string[];
  intent?: AssistantIntent;
  currentWord?: string;
}): LearningRecommendation[] {
  const recs: LearningRecommendation[] = [];
  const profile = input.profile;
  const exploredLower = new Set((input.recentWords || []).map((w) => w.toLowerCase()));

  if (input.currentWord) {
    recs.push({
      title: `Practice speaking "${input.currentWord}"`,
      reason: 'Hearing slow syllables and checking stress locks the word into spoken memory.',
      actionQuery: `How do I pronounce ${input.currentWord}?`,
      category: 'pronunciation',
    });
    recs.push({
      title: `Learn "${input.currentWord}" inside a story`,
      reason: 'Seeing target words in dialogue makes recall three times easier.',
      actionQuery: `Teach me ${input.currentWord} in a short story`,
      category: 'story',
    });
  }

  if (profile?.preferredLanguage === 'tamil' || input.intent === 'tamil') {
    if (!exploredLower.has('petrichor')) {
      recs.push({
        title: 'Explore Tamil-rich word: petrichor',
        reason: 'Connects vivid English vocabulary with the familiar Tamil concept of முதல் மழை மண் வாசனை.',
        actionQuery: 'Explain petrichor with Tamil meaning',
        category: 'tamil',
      });
    }
  }

  if (profile?.level === 'advanced' || profile?.complexity === 'advanced') {
    const candidate = ['conscientious', 'ephemeral', 'meticulous', 'ubiquitous'].find(
      (w) => !exploredLower.has(w)
    );
    if (candidate) {
      recs.push({
        title: `Master C1 academic word: ${candidate}`,
        reason: 'Frequently appears in formal essays, interviews, and advanced reading passages.',
        actionQuery: `Explain ${candidate} with pronunciation and usage`,
        category: 'vocabulary',
      });
    }
  } else {
    const starter = ['resilient', 'serene', 'eloquent', 'benevolent'].find(
      (w) => !exploredLower.has(w)
    );
    if (starter) {
      recs.push({
        title: `Discover expressive word: ${starter}`,
        reason: 'High-impact everyday word you can immediately use in speaking and writing.',
        actionQuery: `What does ${starter} mean?`,
        category: 'vocabulary',
      });
    }
  }

  if (input.intent !== 'comparison') {
    recs.push({
      title: 'Compare tricky look-alikes: affect vs effect',
      reason: 'Clear up one of the most common grammar and writing confusions in seconds.',
      actionQuery: 'Compare affect vs effect',
      category: 'grammar',
    });
  }

  if (input.intent !== 'pronunciation' && !input.currentWord) {
    recs.push({
      title: 'Pronunciation focus: conscientious',
      reason: 'Practice the "-sci-" and "-tious" soft /sh/ sounds with Tamil audio notes.',
      actionQuery: 'How do you pronounce conscientious?',
      category: 'pronunciation',
    });
  }

  return recs.slice(0, 3);
}
