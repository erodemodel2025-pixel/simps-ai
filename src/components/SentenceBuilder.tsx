import React, { useState } from 'react';
import { ArrowRight, Layers, Loader2, Sparkles, Volume2 } from 'lucide-react';
import { buildSentenceApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { SentenceBuilderResult, StudentLevel } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsEmptyState, SimpsLoadingState } from './AnimeEnvironments';
import { MascotTeachingPanel } from './AnimeMascotSystem';

interface SentenceBuilderProps {
  level: StudentLevel;
}

const PRESET_OPTIONS = {
  subjects: ['The teacher', 'The curious student', 'My friend', 'The scientist', 'Birds'],
  verbs: ['explains', 'writes', 'discovers', 'practices', 'builds'],
  objects: ['the lesson', 'an essay', 'a new idea', 'English grammar', 'a science model'],
  adjectives: ['', 'patient', 'creative', 'important', 'fascinating'],
  adverbs: ['', 'clearly', 'carefully', 'enthusiastically', 'quietly'],
  places: ['', 'in the classroom', 'at the library', 'in the garden', 'on stage'],
  times: ['', 'every morning', 'during lunch', 'yesterday', 'before the exam'],
};

export const SentenceBuilder: React.FC<SentenceBuilderProps> = ({ level }) => {
  const [mode, setMode] = useState<'parts' | 'free'>('parts');
  const [subject, setSubject] = useState('The teacher');
  const [verb, setVerb] = useState('explains');
  const [object, setObject] = useState('the lesson');
  const [adjective, setAdjective] = useState('patient');
  const [adverb, setAdverb] = useState('clearly');
  const [place, setPlace] = useState('in the classroom');
  const [time, setTime] = useState('every morning');
  const [freeText, setFreeText] = useState('');

  const [result, setResult] = useState<SentenceBuilderResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBuild = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (mode === 'free' && !freeText.trim()) {
      setError('Please write a sentence draft to analyze and expand.');
      playSoundCue('error');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await buildSentenceApi(
        mode === 'free'
          ? { freeText: freeText.trim(), level }
          : { subject, verb, object, adjective, adverb, place, time, level }
      );
      setResult(data);
      playSoundCue('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to build sentence right now.');
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <AnimeEnvironmentLayer environment="grammar" />
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[var(--cat-grammar)] dark:text-[#C4B5FD]">
                <Layers className="h-4 w-4" />
                <span>Syntax Assembly Studio</span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Interactive Sentence Builder
              </h1>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Arrange sentence parts in crisp English word order and watch basic ideas grow step by step.
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[var(--bg-subtle)] p-1 border border-[var(--border-subtle)] self-start">
              <button
                type="button"
                onClick={() => setMode('parts')}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'parts'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Word-by-Word Builder
              </button>
              <button
                type="button"
                onClick={() => setMode('free')}
                className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'free'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Free-Text Builder
              </button>
            </div>
          </div>

          {mode === 'parts' && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2.5">
                Live Word-Order Path
              </p>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="rounded-lg bg-[#6D28D9]/12 border border-[#6D28D9]/35 px-3 py-1 font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                  {adjective ? `${subject} (${adjective})` : subject}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span className="rounded-lg bg-[#2563EB]/12 border border-[#2563EB]/35 px-3 py-1 font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                  {adverb ? `${verb} ${adverb}` : verb}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <span className="rounded-lg bg-[#10B981]/12 border border-[#10B981]/35 px-3 py-1 font-semibold text-[#047857] dark:text-[#6EE7B7]">
                  {object}
                </span>
                {(place || time) && (
                  <>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span className="rounded-lg bg-[#D97706]/12 border border-[#D97706]/35 px-3 py-1 font-semibold text-[#B45309] dark:text-[#FCD34D]">
                      {[place, time].filter(Boolean).join(' · ')}
                    </span>
                  </>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleBuild} className="space-y-5">
            {mode === 'parts' ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Subject', value: subject, set: setSubject, options: PRESET_OPTIONS.subjects, emptyLabel: '' },
                  { label: 'Verb', value: verb, set: setVerb, options: PRESET_OPTIONS.verbs, emptyLabel: '' },
                  { label: 'Object', value: object, set: setObject, options: PRESET_OPTIONS.objects, emptyLabel: '' },
                  { label: 'Adjective', value: adjective, set: setAdjective, options: PRESET_OPTIONS.adjectives, emptyLabel: '(None)' },
                  { label: 'Adverb', value: adverb, set: setAdverb, options: PRESET_OPTIONS.adverbs, emptyLabel: '(None)' },
                  { label: 'Place Expression', value: place, set: setPlace, options: PRESET_OPTIONS.places, emptyLabel: '(None)' },
                  { label: 'Time Expression', value: time, set: setTime, options: PRESET_OPTIONS.times, emptyLabel: '(None)' },
                ].map((field) => (
                  <div key={field.label}>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      {field.label}
                    </label>
                    <select
                      value={field.value}
                      onChange={(e) => field.set(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-2.5 text-sm text-[var(--text-primary)]"
                    >
                      {field.options.map((opt) => (
                        <option key={opt || 'none'} value={opt}>
                          {opt || field.emptyLabel}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            ) : (
              <div>
                <label
                  htmlFor="free-sentence-input"
                  className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5"
                >
                  Write your sentence words or idea
                </label>
                <input
                  id="free-sentence-input"
                  type="text"
                  value={freeText}
                  onChange={(e) => setFreeText(e.target.value)}
                  placeholder="e.g., library student morning study quietly exam"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-base text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                <span>{loading ? 'Building...' : 'Build & Expand Sentence'}</span>
              </button>
            </div>
            {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-300">{error}</p>}
          </form>
        </div>
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="grammar_guardian"
          accentHex="#6D28D9"
          headline="Expanding sentence variations..."
          subtitle="Composing Basic, Expanded, and Advanced sentences with bilingual Tamil guidance."
        />
      )}

      {!result && !loading && (
        <SimpsEmptyState
          variant="begin_journey"
          title="Watch a sentence grow in three stages"
          description="Combine your chosen Subject, Verb, Object, and modifiers above to see Basic, Expanded, and Advanced versions side by side."
          action={
            <button
              type="button"
              onClick={() => void handleBuild()}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              <span>Build Example Sentence</span>
            </button>
          }
        />
      )}

      {result && !loading && (
        <section className="space-y-6">
          {/* 3-Stage Progression Comparison */}
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { stage: '01 · Basic', text: result.basicSentence, color: '#2563EB' },
              { stage: '02 · Expanded', text: result.expandedSentence, color: '#6D28D9' },
              { stage: '03 · Fluent', text: result.advancedSentence, color: '#10B981' },
            ].map((card) => (
              <div
                key={card.stage}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider" style={{ color: card.color }}>
                    {card.stage}
                  </p>
                  <p className="mt-2 text-base font-semibold text-[var(--text-primary)] leading-relaxed">
                    {card.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(card.text, { rate: 'normal' })}
                  disabled={!isSpeechSupported()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cat-speaking)] hover:underline self-start disabled:opacity-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                தமிழ் மொழிபெயர்ப்பு &amp; ஒழுங்கு
              </p>
              <p className="font-tamil text-base font-semibold text-[var(--text-primary)]">
                {result.tamilTranslation}
              </p>
              <p className="font-tamil text-xs text-[var(--text-secondary)] leading-relaxed">
                {result.tamilWordOrderNote}
              </p>
            </div>
            <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] dark:text-[#93C5FD]">
                Why Word Order Matters
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-relaxed">{result.wordOrderNote}</p>
              <p className="text-xs text-[var(--text-secondary)]">{result.grammarAnalysis}</p>
            </div>
          </div>

          <MascotTeachingPanel
            character="tamil_bridge"
            animationState="explain"
            compact
            headline="Word Order Bridge"
            message={result.wordOrderNote}
            tamilNote={result.tamilWordOrderNote}
          />
        </section>
      )}
    </div>
  );
};
