import React, { useState } from 'react';
import { GitBranch, Loader2, Sparkles } from 'lucide-react';
import { analyzeSVOApi } from '../lib/api';
import type { StudentLevel, SVOAnalysisResult, TokenRole } from '../shared/types';

interface SVODecoderProps {
  level: StudentLevel;
}

const SAMPLE_SENTENCES = [
  'The student reads a book.',
  'The children are happy.',
  'Close the door.',
  'My sister gave her friend a helpful gift yesterday.',
  'The letter was written by the teacher.',
];

const ROLE_STYLES: Record<TokenRole, { bg: string; border: string; text: string }> = {
  subject: { bg: 'bg-[#6246EA]/10', border: 'border-[#6246EA]/40', text: 'text-[#6246EA]' },
  helping_verb: { bg: 'bg-[#3977FF]/10', border: 'border-[#3977FF]/40', text: 'text-[#3977FF]' },
  main_verb: { bg: 'bg-[#3977FF]/15', border: 'border-[#3977FF]/50', text: 'text-[#1c56d9]' },
  object: { bg: 'bg-[#20C9B0]/15', border: 'border-[#20C9B0]/50', text: 'text-[#0e8f7c]' },
  complement: { bg: 'bg-[#FFD166]/25', border: 'border-[#FFD166]/70', text: 'text-[#946600]' },
  adjective: { bg: 'bg-indigo-50', border: 'border-indigo-200', text: 'text-indigo-700' },
  adverb: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800' },
  preposition: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700' },
  conjunction: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700' },
  determiner: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600' },
  other: { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-600' },
};

export const SVODecoder: React.FC<SVODecoderProps> = ({ level }) => {
  const [sentence, setSentence] = useState('The student reads a book.');
  const [result, setResult] = useState<SVOAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (targetSentence = sentence) => {
    const cleaned = targetSentence.trim();
    if (!cleaned) {
      setError('Please enter a sentence to decode.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await analyzeSVOApi(cleaned, level);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze this sentence.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-2">
          <GitBranch className="h-5 w-5 text-[#20C9B0]" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#161E35]">
            SVO Sentence Decoder
          </h1>
        </div>
        <p className="text-sm text-slate-600">
          Break down any English sentence into Subject, Verb, Object, complements, modifiers, tense, and Tamil roles.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAnalyze();
          }}
          className="mt-5 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            placeholder="Enter a sentence (e.g., The student reads a book.)"
            className="flex-1 rounded-xl border border-[#E6E2D8] bg-[#FAF8F4] px-4 py-3 text-base text-[#161E35] focus:border-[#6246EA] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6246EA] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5237d4] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            <span>{loading ? 'Decoding...' : 'Decode Sentence'}</span>
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
          <span>Try examples:</span>
          {SAMPLE_SENTENCES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setSentence(sample);
                void handleAnalyze(sample);
              }}
              className="font-medium text-[#3977FF] hover:underline"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}
      </section>

      {result && (
        <div className="space-y-6">
          {/* Pattern Overview & Color-Coded Token Diagram */}
          <section className="rounded-2xl border border-[#E6E2D8] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Pattern: <strong className="text-[#6246EA]">{result.pattern}</strong> · {result.tense} ·{' '}
                  {result.sentenceType}
                </p>
                <h2 className="font-display text-xl font-bold text-[#161E35] mt-1">
                  Interactive Sentence Structure Diagram
                </h2>
              </div>
            </div>

            {/* Color-coded Token Blocks */}
            <div className="flex flex-wrap gap-3 rounded-2xl bg-[#FAF8F4] border border-[#E6E2D8] p-5">
              {result.tokens.map((tok, i) => {
                const style = ROLE_STYLES[tok.role] || ROLE_STYLES.other;
                return (
                  <div
                    key={i}
                    className={`rounded-xl border px-3.5 py-2.5 ${style.bg} ${style.border}`}
                  >
                    <p className={`text-base font-bold ${style.text}`}>{tok.text}</p>
                    <p className="mt-1 text-[11px] font-semibold text-slate-700">{tok.label}</p>
                    <p className="text-[11px] text-slate-500">{tok.tamilLabel}</p>
                  </div>
                );
              })}
            </div>

            {!result.hasObject && result.noObjectReason && (
              <div className="mt-4 rounded-xl border border-[#FFD166]/60 bg-[#FFD166]/15 p-4 text-sm text-[#161E35]">
                <strong className="font-semibold">Why there is no direct object:</strong>{' '}
                {result.noObjectReason}
              </div>
            )}

            <p className="mt-4 text-sm text-slate-700 leading-relaxed">
              {result.structureExplanation}
            </p>
          </section>

          {/* SVO Core + Grammar Parts + Tamil Breakdown */}
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#E6E2D8] bg-white p-6">
              <h3 className="font-display text-lg font-bold text-[#161E35] mb-4">
                Detected Sentence Components
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Subject</dt>
                  <dd className="font-semibold text-[#6246EA] text-right">
                    {result.components.subject || 'Implied (You)'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Helping Verb</dt>
                  <dd className="font-semibold text-[#3977FF] text-right">
                    {result.components.helpingVerb || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Main Verb</dt>
                  <dd className="font-semibold text-[#1c56d9] text-right">
                    {result.components.mainVerb || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Object</dt>
                  <dd className="font-semibold text-[#0e8f7c] text-right">
                    {result.components.object || 'No direct object'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Complement</dt>
                  <dd className="font-semibold text-[#946600] text-right">
                    {result.components.complement || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E6E2D8] pb-2">
                  <dt className="text-slate-500">Adjectives / Adverbs</dt>
                  <dd className="text-slate-700 text-right">
                    {[...result.components.adjectives, ...result.components.adverbs].join(', ') || 'None'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Prepositions / Conjunctions</dt>
                  <dd className="text-slate-700 text-right">
                    {[...result.components.prepositions, ...result.components.conjunctions].join(', ') || 'None'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-2xl border border-[#E6E2D8] bg-[#F0EDFF]/50 p-6">
              <h3 className="font-display text-lg font-bold text-[#161E35] mb-4">
                தமிழ் விளக்கம் (Tamil SVO Guide)
              </h3>
              <div className="space-y-3 text-sm text-[#161E35]">
                <div className="rounded-xl bg-white p-3.5 border border-[#E6E2D8]">
                  <p className="text-xs font-semibold text-[#6246EA]">Subject (செயலைச் செய்பவர்)</p>
                  <p className="mt-1 font-medium">{result.tamilBreakdown.subjectTamil}</p>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-[#E6E2D8]">
                  <p className="text-xs font-semibold text-[#3977FF]">Verb (செயலைக் குறிக்கும் சொல்)</p>
                  <p className="mt-1 font-medium">{result.tamilBreakdown.verbTamil}</p>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-[#E6E2D8]">
                  <p className="text-xs font-semibold text-[#0e8f7c]">
                    Object / Complement (செயலால் பாதிக்கப்படும் பொருள் / நிலை)
                  </p>
                  <p className="mt-1 font-medium">{result.tamilBreakdown.objectOrComplementTamil}</p>
                </div>
                <div className="rounded-xl bg-white p-3.5 border border-[#6246EA]/25">
                  <p className="text-xs font-semibold text-slate-500">முழு வாக்கியப் பொருள்</p>
                  <p className="mt-1 font-semibold">{result.tamilBreakdown.fullMeaningTamil}</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
