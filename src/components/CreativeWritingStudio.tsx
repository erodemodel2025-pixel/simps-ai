import React, { useState } from 'react';
import { Loader2, PenTool, Sparkles } from 'lucide-react';
import { assistWritingApi } from '../lib/api';
import type { CreativeWritingResult, StudentLevel, WritingMode } from '../shared/types';

interface CreativeWritingStudioProps {
  level: StudentLevel;
}

const GENRES = [
  'Story writing',
  'Paragraph writing',
  'Essay writing',
  'Letter writing',
  'Descriptive writing',
  'Dialogue writing',
];

const WRITING_MODES: { id: WritingMode; label: string }[] = [
  { id: 'ideas', label: 'Give me ideas' },
  { id: 'outline', label: 'Give me an outline' },
  { id: 'improve', label: 'Improve my draft' },
  { id: 'mistakes', label: 'Explain my mistakes' },
  { id: 'vocabulary', label: 'Suggest better vocabulary' },
  { id: 'next_sentence', label: 'Help me write the next sentence' },
];

export const CreativeWritingStudio: React.FC<CreativeWritingStudioProps> = ({ level }) => {
  const [genre, setGenre] = useState('Story writing');
  const [topic, setTopic] = useState('A rainy evening that led to an unexpected friendship');
  const [studentDraft, setStudentDraft] = useState(
    'Last Friday, heavy rain stopped all the buses outside our school gate. I stood under a small shelter holding my wet umbrella.'
  );
  const [mode, setMode] = useState<WritingMode>('ideas');
  const [result, setResult] = useState<CreativeWritingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAssist = async (selectedMode = mode) => {
    if (!topic.trim() && !studentDraft.trim()) {
      setError('Please enter a topic or write a short draft first.');
      return;
    }
    setMode(selectedMode);
    setError('');
    setLoading(true);
    try {
      const data = await assistWritingApi({
        mode: selectedMode,
        genre,
        topic: topic.trim(),
        studentDraft: studentDraft.trim(),
        level,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate writing guidance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8 space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <PenTool className="h-5 w-5 text-[#6246EA]" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
              Creative Writing Studio
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Develop your own voice with guided brainstorming, outlines, vocabulary upgrades, and gentle draft feedback.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Writing Format</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-3 py-2.5 text-sm text-[#161E35]"
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Topic or Prompt</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter your story, essay, or letter topic..."
              className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-2.5 text-sm text-[#161E35]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="student-draft-box" className="block text-xs font-semibold text-slate-600 mb-1">
            Your Draft (Your ideas stay yours)
          </label>
          <textarea
            id="student-draft-box"
            rows={5}
            value={studentDraft}
            onChange={(e) => setStudentDraft(e.target.value)}
            placeholder="Write your sentences or paragraph here..."
            className="w-full rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] p-4 text-base text-[#161E35] focus:border-[#6246EA] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {WRITING_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              disabled={loading}
              onClick={() => void handleAssist(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                mode === m.id && result
                  ? 'bg-[#6246EA] text-white'
                  : 'border border-[#E6E2D8] bg-[#FAF8F4] text-[#161E35] hover:border-[#6246EA] hover:text-[#6246EA]'
              }`}
            >
              {loading && mode === m.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      </section>

      {result && (
        <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#161E35]">{result.title}</h2>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">{result.guidance}</p>
            <p className="mt-2 text-sm font-medium text-[#6246EA]">{result.tamilTip}</p>
          </div>

          {result.outline?.length > 0 && (
            <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-4">
              <h3 className="text-xs font-bold text-[#3977FF] mb-2">Suggested Outline</h3>
              <ol className="list-decimal pl-5 space-y-1 text-sm text-[#161E35]">
                {result.outline.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          )}

          {result.vocabularySuggestions?.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-[#161E35] mb-2">Vocabulary Upgrades</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {result.vocabularySuggestions.map((vs, i) => (
                  <div key={i} className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-3.5 text-xs">
                    <p className="font-semibold text-[#161E35]">
                      {vs.original} → <span className="text-[#6246EA]">{vs.upgraded}</span>
                    </p>
                    <p className="mt-1 text-slate-600">{vs.meaning}</p>
                    <p className="mt-0.5 font-medium text-slate-800">{vs.tamilMeaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.improvedDraft && mode === 'improve' && (
            <div className="rounded-xl bg-[#F0EDFF]/50 border border-[#6246EA]/20 p-4">
              <h3 className="text-xs font-bold text-[#6246EA] mb-1.5">Polished Draft (Voice Preserved)</h3>
              <p className="text-sm text-[#161E35] leading-relaxed whitespace-pre-line">
                {result.improvedDraft}
              </p>
            </div>
          )}

          {result.mistakeNotes?.length > 0 && (
            <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-4">
              <h3 className="text-xs font-bold text-[#161E35] mb-2">Grammar &amp; Clarity Notes</h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
                {result.mistakeNotes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          {result.nextSentenceOptions?.length > 0 && (
            <div className="rounded-xl bg-[#FAF8F4] border border-[#E6E2D8] p-4">
              <h3 className="text-xs font-bold text-[#0e8f7c] mb-2">
                Possible Next Sentences (Click to add to your draft)
              </h3>
              <div className="space-y-2">
                {result.nextSentenceOptions.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      setStudentDraft((prev) => `${prev.trim()} ${opt}`.trim())
                    }
                    className="block w-full rounded-xl border border-[#E6E2D8] bg-white px-4 py-2.5 text-left text-sm text-[#161E35] hover:border-[#20C9B0] transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs font-medium text-[#0e8f7c]">{result.encouragement}</p>
        </section>
      )}
    </div>
  );
};
