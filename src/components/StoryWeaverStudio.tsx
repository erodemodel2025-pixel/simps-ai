import React, { useEffect, useState } from 'react';
import { BookOpen, Loader2, Sparkles, Volume2, X } from 'lucide-react';
import type {
  AssistantDepth,
  StoryFormat,
  StoryWeaverResult,
  StoryWordHighlight,
  StudentLevel,
} from '../shared/types';
import { weaveStoryApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { speakText } from '../lib/speech';
import { AnimeEnvironmentLayer, SimpsLoadingState } from './AnimeEnvironments';
import { MascotSpeechBubble, MascotSprite } from './AnimeMascotSystem';
import { resolveConceptTopic, WordConceptIllustrationSVG } from './WordIllustrationsLibrary';

interface StoryWeaverStudioProps {
  level: StudentLevel;
  accent?: 'en-US' | 'en-GB';
  initialWords?: string[];
  onExploreWord: (word: string) => void;
}

const FORMAT_OPTIONS: { id: StoryFormat | 'auto'; label: string }[] = [
  { id: 'auto', label: 'Auto Best Fit' },
  { id: 'short', label: 'Short Story' },
  { id: 'dialogue', label: 'Dialogue' },
  { id: 'science', label: 'Science Discovery' },
  { id: 'mystery', label: 'Mystery' },
  { id: 'adventure', label: 'Adventure' },
  { id: 'school', label: 'School Life' },
  { id: 'everyday', label: 'Everyday' },
  { id: 'fantasy', label: 'Fantasy' },
];

const QUICK_STORY_SETS: { label: string; words: string[]; format: StoryFormat | 'auto' }[] = [
  {
    label: 'Rain & Precision',
    words: ['petrichor', 'meticulous', 'ephemeral', 'serene'],
    format: 'science',
  },
  {
    label: 'Bookshop Mystery',
    words: ['bibliophile', 'polyglot', 'eloquent'],
    format: 'mystery',
  },
  {
    label: 'Courage & Kindness',
    words: ['resilient', 'benevolent', 'conscientious'],
    format: 'school',
  },
];

function renderHighlightedNarration(
  text: string,
  highlights: StoryWordHighlight[],
  selectedWord: StoryWordHighlight | null,
  onSelectWord: (item: StoryWordHighlight) => void
) {
  if (!highlights || highlights.length === 0) return text;
  const wordMap = new Map<string, StoryWordHighlight>(
    highlights.map((h) => [h.word.toLowerCase(), h])
  );
  const escaped = highlights
    .map((h) => h.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter(Boolean);
  if (escaped.length === 0) return text;

  const rx = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = text.split(rx);

  return parts.map((part, idx) => {
    const match = wordMap.get(part.toLowerCase());
    if (!match) return <React.Fragment key={idx}>{part}</React.Fragment>;
    const isActive = selectedWord?.word.toLowerCase() === match.word.toLowerCase();
    return (
      <button
        key={`${part}-${idx}`}
        type="button"
        onClick={() => onSelectWord(match)}
        className={`inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded-md font-bold underline decoration-2 underline-offset-4 transition-colors ${
          isActive
            ? 'bg-[#6D28D9] text-white decoration-transparent'
            : 'bg-[#FFB703]/25 text-[var(--text-primary)] decoration-[#6D28D9] hover:bg-[#6D28D9]/15'
        }`}
        title={`${match.word} — click for English & Tamil meaning`}
      >
        {part}
      </button>
    );
  });
}

export const StoryWeaverStudio: React.FC<StoryWeaverStudioProps> = ({
  level,
  accent = 'en-US',
  initialWords,
  onExploreWord,
}) => {
  const [wordsInput, setWordsInput] = useState(
    initialWords && initialWords.length > 0
      ? initialWords.join(', ')
      : 'petrichor, meticulous, ephemeral, serene'
  );
  const [format, setFormat] = useState<StoryFormat | 'auto'>('auto');
  const [depth, setDepth] = useState<AssistantDepth>('detailed');
  const [topic, setTopic] = useState('');
  const [story, setStory] = useState<StoryWeaverResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedWord, setSelectedWord] = useState<StoryWordHighlight | null>(null);

  const generateStory = async (customWords?: string[], customFormat?: StoryFormat | 'auto') => {
    const rawList = customWords
      ? customWords
      : wordsInput
          .split(/[,;\n]+/)
          .map((w) => w.trim())
          .filter(Boolean);

    if (rawList.length === 0 && !topic.trim()) {
      setError('Enter 1 to 6 words separated by commas, or describe a topic for your story.');
      return;
    }

    setLoading(true);
    setError(null);
    setSelectedWord(null);
    try {
      const res = await weaveStoryApi({
        words: rawList.slice(0, 6),
        format: customFormat || format,
        topic: topic.trim() || undefined,
        depth,
        level,
      });
      setStory(res);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to weave story right now.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialWords && initialWords.length > 0) {
      setWordsInput(initialWords.join(', '));
      void generateStory(initialWords, 'auto');
    } else if (!story) {
      void generateStory(['petrichor', 'meticulous', 'ephemeral', 'serene'], 'science');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialWords?.join(',')]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void generateStory();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      {/* Studio Header & Story Weaver Mascot */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="writing" />
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <MascotSprite
            character="story_weaver"
            expression={loading ? 'thinking' : 'happy'}
            pose={loading ? 'reading' : 'celebrating'}
            animationState={loading ? 'think' : 'wave'}
            className="w-28 h-32 sm:w-32 sm:h-36"
          />
          <div className="flex-1 text-center md:text-left">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-writing)] dark:text-pink-300">
              SIMPS AI · Story Lab
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight mt-1">
              Learn words inside living anime-style stories
            </h1>
            <p className="text-[var(--text-secondary)] text-base sm:text-lg mt-2 max-w-2xl">
              Enter up to six vocabulary words and Story Weaver places them into multi-scene adventures with Tamil translations and clickable word cards.
            </p>
          </div>
        </div>
      </section>

      {/* Clean Story Prompt Bar */}
      <section className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-7">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Target Words (1–6 words, comma-separated)
              </label>
              <input
                type="text"
                value={wordsInput}
                onChange={(e) => setWordsInput(e.target.value)}
                placeholder="e.g., petrichor, meticulous, ephemeral, serene"
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-3 text-sm sm:text-base text-[var(--text-primary)] focus:outline-none focus:border-[#6D28D9]"
              />
            </div>

            <div className="md:col-span-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Optional Setting or Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., mountain observatory or school science fair"
                className="w-full rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-4 py-3 text-sm sm:text-base text-[var(--text-primary)] focus:outline-none focus:border-[#6D28D9]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--text-muted)]">Style:</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as StoryFormat | 'auto')}
                  className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  {FORMAT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--text-muted)]">Depth:</span>
                <select
                  value={depth}
                  onChange={(e) => setDepth(e.target.value as AssistantDepth)}
                  className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <option value="simple">Simple</option>
                  <option value="detailed">Detailed</option>
                  <option value="advanced">Rich Academic</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] disabled:opacity-60 text-white text-sm font-bold transition-colors shadow-sm"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? 'Weaving Story...' : 'Create Illustrated Story'}
            </button>
          </div>
        </form>

        {/* Quick Story Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Try a set:</span>
          {QUICK_STORY_SETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setWordsInput(preset.words.join(', '));
                setFormat(preset.format);
                void generateStory(preset.words, preset.format);
              }}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] hover:bg-[#6D28D9]/12 text-[var(--text-secondary)] hover:text-[#6D28D9] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="text-sm font-medium text-[#FF5A5F] bg-[#FF5A5F]/10 px-4 py-2.5 rounded-xl">
            {error}
          </p>
        )}
      </section>

      {/* Quick Popover Inspector for Highlighted Target Words */}
      {selectedWord && (
        <div className="rounded-2xl border-2 border-[#6D28D9] bg-[var(--bg-elevated)] p-4 sm:p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="font-display text-xl font-bold text-[#6D28D9] dark:text-[#C4B5FD]">
                {selectedWord.word}
              </span>
              <span className="text-xs font-semibold text-[var(--text-muted)]">
                ({selectedWord.partOfSpeech})
              </span>
              <button
                type="button"
                onClick={() => speakText(selectedWord.word, { accent })}
                className="p-1.5 rounded-lg bg-[#06B6D4]/15 text-[#0E7490] dark:text-[#67E8F9]"
                title={`Listen to ${selectedWord.word}`}
              >
                <Volume2 className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-sm text-[var(--text-primary)]">{selectedWord.meaning}</p>
            <p className="font-tamil text-sm text-[var(--text-secondary)]">{selectedWord.tamilMeaning}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onExploreWord(selectedWord.word)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-bold"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Full Word View
            </button>
            <button
              type="button"
              onClick={() => setSelectedWord(null)}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Close quick meaning"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {loading && (
        <SimpsLoadingState
          mascot="story_weaver"
          accentHex="#DB2777"
          headline="Story Weaver is illustrating your scenes..."
          subtitle="Placing your target vocabulary into engaging bilingual dialogue and story beats."
        />
      )}

      {/* Multi-Scene Illustrated Magazine Story */}
      {story && !loading && (
        <article className="space-y-8">
          <header className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
            <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#06B6D4]">
              {story.format} edition · Target words: {story.targetWords.join(' · ')}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              {story.title}
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)]">{story.summary}</p>
            <p className="font-tamil text-sm text-[var(--text-muted)]">{story.tamilSummary}</p>
          </header>

          <div className="space-y-8">
            {story.scenes.map((scene) => {
              const svgTopic = resolveConceptTopic(scene.visualTopic, scene.title);
              return (
                <section
                  key={scene.sceneNumber}
                  className="rounded-3xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-5 sm:p-7 shadow-sm space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                      {scene.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        speakText(`${scene.narration} ${scene.dialogueLine || ''}`, { accent })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[#6D28D9]/12 text-xs font-bold text-[var(--text-primary)] transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#6D28D9]" />
                      Read Scene Aloud
                    </button>
                  </div>

                  {/* Magazine Split: Scene Illustration + Transparent Character + Dialogue/Narration */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-5 relative rounded-2xl bg-[var(--bg-subtle)]/70 p-4 flex items-center justify-center overflow-hidden border border-[var(--border-subtle)]">
                      <WordConceptIllustrationSVG topic={svgTopic} className="w-48 h-48 opacity-95" />
                      <div className=" -ml-8 self-end">
                        <MascotSprite
                          character={scene.narrator}
                          expression={scene.narratorExpression}
                          pose={scene.narratorPose}
                          className="w-24 h-28"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      <p className="text-base sm:text-[17px] leading-relaxed text-[var(--text-primary)]">
                        {renderHighlightedNarration(
                          scene.narration,
                          scene.highlightedWords,
                          selectedWord,
                          setSelectedWord
                        )}
                      </p>

                      {scene.dialogueLine && (
                        <MascotSpeechBubble
                          speakerName={scene.dialogueSpeaker || 'Companion'}
                          accentHex="#FFB703"
                        >
                          <p className="italic text-[var(--text-primary)]">
                            {renderHighlightedNarration(
                              scene.dialogueLine,
                              scene.highlightedWords,
                              selectedWord,
                              setSelectedWord
                            )}
                          </p>
                        </MascotSpeechBubble>
                      )}

                      <div className="pt-2 border-t border-[var(--border-subtle)]">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1">
                          Tamil Scene Meaning
                        </div>
                        <p className="font-tamil text-sm text-[var(--text-secondary)] leading-relaxed">
                          {scene.tamilTranslation}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <footer className="rounded-2xl bg-[#6D28D9]/8 dark:bg-[#6D28D9]/18 border border-[#6D28D9]/25 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                Memory Takeaway
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">{story.takeawayTip}</p>
              <p className="text-xs text-[var(--text-muted)]">{story.mascotNote}</p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {story.targetWords.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => onExploreWord(w)}
                  className="text-xs font-bold px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[#6D28D9] text-[var(--text-primary)]"
                >
                  Explore {w}
                </button>
              ))}
            </div>
          </footer>
        </article>
      )}
    </div>
  );
};
