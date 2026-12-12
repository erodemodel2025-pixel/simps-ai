import React, { useEffect, useState } from 'react';
import { Network, Search, Volume2 } from 'lucide-react';
import { ApiRequestError, wordConnectionsApi } from '../lib/api';
import { playSoundCue } from '../lib/soundFeedback';
import { isSpeechSupported, playAudioOrSpeak } from '../lib/speech';
import type { WordConnectionGraph, WordConnectionNode } from '../shared/types';
import { AnimeEnvironmentLayer, SimpsLoadingState } from './AnimeEnvironments';

interface WordConnectionMapProps {
  initialWord?: string;
  onExploreFullWord: (word: string) => void;
}

const RELATION_COLORS: Record<
  WordConnectionNode['relation'],
  { bg: string; border: string; line: string; label: string }
> = {
  synonym: { bg: '#EDE9FE', border: '#6D28D9', line: '#6D28D9', label: 'Synonym' },
  antonym: { bg: '#FEE2E2', border: '#FF5A5F', line: '#FF5A5F', label: 'Antonym' },
  family: { bg: '#D1FAE5', border: '#10B981', line: '#10B981', label: 'Word Family' },
  concept: { bg: '#CFFAFE', border: '#06B6D4', line: '#06B6D4', label: 'Concept' },
  root: { bg: '#FEF3C7', border: '#FFB703', line: '#FFB703', label: 'Root Link' },
  derived: { bg: '#FCE7F3', border: '#DB2777', line: '#DB2777', label: 'Derived Form' },
  prefix: { bg: '#E0E7FF', border: '#4F46E5', line: '#4F46E5', label: 'Prefix Form' },
  suffix: { bg: '#DCFCE7', border: '#16A34A', line: '#16A34A', label: 'Suffix Form' },
  related: { bg: '#F1F5F9', border: '#475569', line: '#64748B', label: 'Related' },
};

export const WordConnectionMap: React.FC<WordConnectionMapProps> = ({
  initialWord = 'Happy',
  onExploreFullWord,
}) => {
  const [query, setQuery] = useState(initialWord);
  const [graph, setGraph] = useState<WordConnectionGraph | null>(null);
  const [selectedNode, setSelectedNode] = useState<WordConnectionNode | null>(null);
  const [journeyTrail, setJourneyTrail] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadGraph = async (targetWord: string) => {
    const clean = targetWord.trim();
    if (!clean) {
      setError('Enter a word to explore its connections.');
      playSoundCue('error');
      return;
    }
    setError('');
    setLoading(true);
    setSelectedNode(null);
    try {
      const data = await wordConnectionsApi(clean);
      setGraph(data);
      setQuery(data.centerWord || clean);
      setJourneyTrail((prev) => {
        const w = data.centerWord || clean;
        return prev[prev.length - 1]?.toLowerCase() === w.toLowerCase()
          ? prev
          : [...prev.slice(-7), w];
      });
    } catch (err) {
      if (err instanceof ApiRequestError && (err.status === 429 || err.status === 503)) {
        setError('Live connection mapping is resting due to API quota. Click any word to open its full Word Explorer view.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to map word connections right now.');
      }
      playSoundCue('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadGraph(initialWord || 'Happy');
  }, [initialWord]);

  const nodes = graph?.nodes?.slice(0, 12) || [];

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-4">
        <AnimeEnvironmentLayer environment="dictionary" />
        <div className="relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Network className="h-5 w-5 text-[var(--accent-primary)] dark:text-[#C4B5FD]" />
                <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  Word Connection Explorer
                </h2>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Click any connected node to reveal its own relationships and trace a Word Journey.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {['Happy', 'Create', 'Courage', 'Light'].map((seed) => (
                <button
                  key={seed}
                  type="button"
                  onClick={() => void loadGraph(seed)}
                  className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
                >
                  {seed}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadGraph(query);
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Map connections for a word (e.g., Happy, Create, Wander)..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {loading ? 'Mapping...' : 'Map Word'}
            </button>
          </form>

          {journeyTrail.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--text-primary)]">Word Journey:</span>
              {journeyTrail.map((w, idx) => (
                <React.Fragment key={`${w}-${idx}`}>
                  {idx > 0 && <span aria-hidden="true">→</span>}
                  <button
                    type="button"
                    onClick={() => void loadGraph(w)}
                    className="font-medium text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
                  >
                    {w}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>
      </section>

      {loading && (
        <SimpsLoadingState
          mascot="word_explorer"
          accentHex="#6D28D9"
          headline="Mapping relationship network..."
          subtitle="Connecting synonyms, antonyms, word roots, and Tamil meanings."
        />
      )}

      {graph && !loading && (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Interactive Clean Radial Map */}
          <section className="lg:col-span-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                {Object.entries(RELATION_COLORS).map(([key, cfg]) => (
                  <span key={key} className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-xs"
                      style={{ backgroundColor: cfg.border }}
                    />
                    <span>{cfg.label}</span>
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onExploreFullWord(graph.centerWord)}
                className="font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] hover:underline"
              >
                Open &ldquo;{graph.centerWord}&rdquo; Dossier →
              </button>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
              <svg
                viewBox="0 0 680 460"
                className="w-full h-auto"
                role="img"
                aria-label={`Word relationship map centered on ${graph.centerWord}`}
              >
                {/* Radial Connectors */}
                {nodes.map((node, idx) => {
                  const angle = (idx / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
                  const rx = idx % 2 === 0 ? 225 : 185;
                  const ry = idx % 2 === 0 ? 170 : 145;
                  const cx = 340 + Math.cos(angle) * rx;
                  const cy = 230 + Math.sin(angle) * ry;
                  const palette = RELATION_COLORS[node.relation] || RELATION_COLORS.concept;
                  return (
                    <line
                      key={`line-${node.id}`}
                      x1="340"
                      y1="230"
                      x2={cx}
                      y2={cy}
                      stroke={palette.line}
                      strokeOpacity="0.45"
                      strokeWidth="2"
                      strokeDasharray={node.relation === 'antonym' ? '5 4' : undefined}
                    />
                  );
                })}

                {/* Center Hub */}
                <g>
                  <circle cx="340" cy="230" r="54" fill="#161E35" />
                  <text
                    x="340"
                    y="226"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="700"
                  >
                    {graph.centerWord}
                  </text>
                  <text
                    x="340"
                    y="246"
                    textAnchor="middle"
                    fill="#C4B5FD"
                    fontSize="11"
                    fontWeight="500"
                  >
                    {graph.centerTamil.slice(0, 18)}
                  </text>
                </g>

                {/* Connected Nodes */}
                {nodes.map((node, idx) => {
                  const angle = (idx / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
                  const rx = idx % 2 === 0 ? 225 : 185;
                  const ry = idx % 2 === 0 ? 170 : 145;
                  const cx = 340 + Math.cos(angle) * rx;
                  const cy = 230 + Math.sin(angle) * ry;
                  const palette = RELATION_COLORS[node.relation] || RELATION_COLORS.concept;
                  const isSelected = selectedNode?.id === node.id;
                  const width = Math.max(92, Math.min(138, node.word.length * 8 + 26));

                  return (
                    <g
                      key={node.id}
                      className="cursor-pointer"
                      onClick={() => {
                        playSoundCue('tap');
                        setSelectedNode(node);
                      }}
                    >
                      <rect
                        x={cx - width / 2}
                        y={cy - 18}
                        width={width}
                        height={36}
                        rx="12"
                        fill={palette.bg}
                        stroke={palette.border}
                        strokeWidth={isSelected ? '3' : '1.5'}
                      />
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        fill="#161E35"
                        fontSize="12.5"
                        fontWeight="700"
                      >
                        {node.word}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </section>

          {/* Inspector Card */}
          <aside className="lg:col-span-4 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Center Word</p>
                <h3 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
                  {graph.centerWord}
                </h3>
                <p className="font-tamil text-sm font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD] mt-0.5">
                  {graph.centerTamil}
                </p>
              </div>
              {isSpeechSupported() && (
                <button
                  type="button"
                  onClick={() => void playAudioOrSpeak(graph.centerWord, undefined, { rate: 'normal' })}
                  aria-label={`Hear pronunciation for ${graph.centerWord}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--cat-speaking)] hover:border-[var(--accent-primary)] shrink-0"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Hear</span>
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">{graph.centerMeaning}</p>

            <div className="rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Root / Origin Link: </strong>
              {graph.rootInfo}
            </div>

            {selectedNode ? (
              <div className="rounded-2xl border border-[var(--accent-primary)]/35 bg-[var(--accent-soft)] p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-bold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
                    {RELATION_COLORS[selectedNode.relation]?.label || selectedNode.relation}
                  </p>
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      onClick={() => void playAudioOrSpeak(selectedNode.word, undefined, { rate: 'normal' })}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--cat-speaking)] hover:underline"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Hear</span>
                    </button>
                  )}
                </div>
                <h4 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {selectedNode.word}
                </h4>
                <p className="font-tamil text-xs font-semibold text-[var(--text-primary)]">{selectedNode.tamil}</p>
                <p className="text-xs text-[var(--text-secondary)]">{selectedNode.note}</p>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => void loadGraph(selectedNode.word)}
                    className="rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                  >
                    Expand Connections
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreFullWord(selectedNode.word)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    Open Word
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                Click any word node in the map to inspect its Tamil gloss, nuance, and expand its connections.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
