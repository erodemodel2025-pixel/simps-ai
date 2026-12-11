import React, { useState } from 'react';
import { Layers, Loader2, Volume2 } from 'lucide-react';
import { buildSentenceApi } from '../lib/api';
import { isSpeechSupported, speakText } from '../lib/speech';
import type { SentenceBuilderResult, StudentLevel } from '../shared/types';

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

  const handleBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'free' && !freeText.trim()) {
      setError('Please write a sentence draft to analyze and expand.');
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
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to build sentence right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#6246EA]" />
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
                Interactive Sentence Builder
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Arrange sentence parts in proper English word order and transform basic ideas into fluent writing.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-[#FAF8F4] p-1 border border-[#E6E2D8] self-start">
            <button
              type="button"
              onClick={() => setMode('parts')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                mode === 'parts' ? 'bg-[#6246EA] text-white' : 'text-slate-600'
              }`}
            >
              Word-by-Word Builder
            </button>
            <button
              type="button"
              onClick={() => setMode('free')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                mode === 'free' ? 'bg-[#6246EA] text-white' : 'text-slate-600'
              }`}
            >
              Free-Text Builder
            </button>
          </div>
        </div>

        <form onSubmit={handleBuild} className="space-y-5">
          {mode === 'parts' ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.subjects.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Verb</label>
                <select
                  value={verb}
                  onChange={(e) => setVerb(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.verbs.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Object</label>
                <select
                  value={object}
                  onChange={(e) => setObject(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.objects.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Adjective</label>
                <select
                  value={adjective}
                  onChange={(e) => setAdjective(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.adjectives.map((a) => (
                    <option key={a} value={a}>{a || '(None)'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Adverb</label>
                <select
                  value={adverb}
                  onChange={(e) => setAdverb(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.adverbs.map((a) => (
                    <option key={a} value={a}>{a || '(None)'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Place Expression</label>
                <select
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.places.map((p) => (
                    <option key={p} value={p}>{p || '(None)'}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Time Expression</label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
                >
                  {PRESET_OPTIONS.times.map((t) => (
                    <option key={t} value={t}>{t || '(None)'}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="free-sentence-input" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Write your sentence words or idea
              </label>
              <input
                id="free-sentence-input"
                type="text"
                value={freeText}
                onChange={(e) => setFreeText(e.target.value)}
                placeholder="e.g., library student morning study quietly exam"
                className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-3 text-base text-[#161E35] focus:border-[#6246EA] focus:bg-white focus:outline-none"
              />
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#6246EA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? 'Building...' : 'Build & Expand Sentence'}</span>
            </button>
          </div>
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
        </form>
      </section>

      {result && (
        <section className="space-y-5">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: 'Basic Version', text: result.basicSentence, color: 'text-[#3977FF]' },
              { label: 'Expanded Version', text: result.expandedSentence, color: 'text-[#6246EA]' },
              { label: 'Advanced Version', text: result.advancedSentence, color: 'text-[#0e8f7c]' },
            ].map((card, i) => (
              <div key={i} className="rounded-2xl border border-[#E6E2D8] bg-white p-5 flex flex-col justify-between">
                <div>
                  <p className={`text-xs font-bold ${card.color}`}>{card.label}</p>
                  <p className="mt-2 text-base font-semibold text-[#161E35] leading-relaxed">
                    {card.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(card.text, { rate: 'normal' })}
                  disabled={!isSpeechSupported()}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3977FF] hover:underline self-start disabled:opacity-50"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
              </div>
            ))}
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E2D8] bg-[#F0EDFF]/60 p-6">
              <p className="text-xs font-semibold text-[#6246EA]">தமிழ் மொழிபெயர்ப்பு</p>
              <p className="mt-2 text-base font-semibold text-[#161E35]">{result.tamilTranslation}</p>
              <p className="mt-3 text-xs text-slate-700 leading-relaxed">{result.tamilWordOrderNote}</p>
            </div>
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6">
              <p className="text-xs font-semibold text-[#3977FF]">Why Word Order Matters</p>
              <p className="mt-2 text-sm text-[#161E35] leading-relaxed">{result.wordOrderNote}</p>
              <p className="mt-2 text-xs text-slate-600">{result.grammarAnalysis}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
