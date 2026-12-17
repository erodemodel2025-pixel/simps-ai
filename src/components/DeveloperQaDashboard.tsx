import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import type {
  QaCategoryId,
  QaCheckStatus,
  QaRunReport,
  QaSummaryResponse,
} from '../shared/types';

type StatusFilter = 'all' | QaCheckStatus;

const STATUS_LABEL: Record<QaCheckStatus, string> = {
  pass: 'Passed',
  fail: 'Failed',
  warning: 'Warning',
  manual: 'Manual Test',
  not_implemented: 'Not Implemented',
  skipped: 'Skipped',
};

const STATUS_TEXT_CLASS: Record<QaCheckStatus, string> = {
  pass: 'text-emerald-700 dark:text-emerald-400',
  fail: 'text-rose-700 dark:text-rose-400',
  warning: 'text-amber-700 dark:text-amber-400',
  manual: 'text-amber-700 dark:text-amber-300',
  not_implemented: 'text-[var(--text-muted)]',
  skipped: 'text-[var(--text-muted)]',
};

export const DeveloperQaDashboard: React.FC = () => {
  const [summary, setSummary] = useState<QaSummaryResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [running, setRunning] = useState<boolean>(false);
  const [runningLabel, setRunningLabel] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'all' | QaCategoryId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/qa/summary');
      const data = (await res.json()) as QaSummaryResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load QA summary.');
      }
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach QA summary endpoint.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const executeRun = async (opts: { category?: QaCategoryId; failedOnly?: boolean; label: string }) => {
    if (running) return;
    setRunning(true);
    setRunningLabel(opts.label);
    setError(null);
    try {
      const res = await fetch('/api/qa/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: opts.category,
          failedOnly: opts.failedOnly,
        }),
      });
      const data = (await res.json()) as QaRunReport & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'QA suite execution failed.');
      }
      setSummary((prev) => ({
        latest: data,
        previous: prev?.latest
          ? {
              runId: prev.latest.runId,
              finishedAt: prev.latest.finishedAt,
              totals: prev.latest.totals,
            }
          : prev?.previous || null,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to run QA suite.');
    } finally {
      setRunning(false);
      setRunningLabel('');
    }
  };

  const handleDownloadJson = () => {
    if (!summary?.latest) return;
    const blob = new Blob([JSON.stringify(summary.latest, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `simps-ai-qa-${summary.latest.runId}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const report = summary?.latest || null;

  const filteredChecks = useMemo(() => {
    if (!report) return [];
    const q = searchQuery.trim().toLowerCase();
    return report.checks.filter((c) => {
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.expected || '').toLowerCase().includes(q) ||
        (c.actual || '').toLowerCase().includes(q) ||
        (c.reason || '').toLowerCase().includes(q) ||
        (c.manualNote || '').toLowerCase().includes(q)
      );
    });
  }, [report, categoryFilter, statusFilter, searchQuery]);

  const visibleChecks = showAllRows ? filteredChecks : filteredChecks.slice(0, 60);

  return (
    <section aria-label="Developer QA Suite Console" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-subtle)] pb-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Developer Tools · Internal Verification Console
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight mt-1">
            SIMPS AI Verification Suite
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            Live verification runner for dictionary lookups, visual matching, polysemy, synonyms, Tamil translations, grammar, reverse discovery, daily rollover, and endpoint security.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={running}
            onClick={() => executeRun({ label: 'Running full verification suite...' })}
            className="theme-control inline-flex items-center gap-2 bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap shrink-0"
          >
            {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            <span>{running ? runningLabel || 'Running...' : 'Run Full QA Suite'}</span>
          </button>

          {report && report.totals.failed > 0 && (
            <button
              type="button"
              disabled={running}
              onClick={() => executeRun({ failedOnly: true, label: 'Retrying failed categories...' })}
              className="theme-control inline-flex items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry Failed ({report.totals.failed})</span>
            </button>
          )}

          {report && (
            <button
              type="button"
              onClick={handleDownloadJson}
              className="theme-control inline-flex items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download JSON</span>
            </button>
          )}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="theme-card border border-rose-500/40 bg-rose-500/10 px-4 py-3 flex items-center justify-between gap-4"
        >
          <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => void loadSummary()}
            className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Reload Summary
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && !report && (
        <div className="space-y-4" aria-busy="true">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] animate-pulse"
              />
            ))}
          </div>
          <div className="h-64 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] animate-pulse" />
        </div>
      )}

      {/* Empty State */}
      {!loading && !report && (
        <div className="theme-card border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-10 text-center space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            No QA run recorded yet
          </h2>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            Run the verification suite to execute real checks across dictionary records, visuals, grammar rules, reverse clues, daily word storage, and security boundaries.
          </p>
          <button
            type="button"
            disabled={running}
            onClick={() => executeRun({ label: 'Running initial QA suite...' })}
            className="theme-control inline-flex items-center gap-2 bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            <span>Run Full QA Suite</span>
          </button>
        </div>
      )}

      {/* Populated Report */}
      {report && (
        <>
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Total Checks</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {report.totals.total}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Passed</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                {report.totals.passed}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Failed</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-rose-700 dark:text-rose-400">
                {report.totals.failed}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Manual Needed</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {report.totals.manual}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Not Implemented</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-secondary)]">
                {report.totals.notImplemented}
              </p>
            </div>
            <div className="p-4">
              <p className="text-xs text-[var(--text-muted)]">Suite Duration</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {Math.round(report.durationMs)} ms
              </p>
            </div>
          </div>

          {/* Run Metadata & Diff from Previous Run */}
          <div className="flex flex-col gap-2 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>
                Run <span className="font-mono font-semibold text-[var(--text-primary)]">{report.runId}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Finished {new Date(report.finishedAt).toLocaleString()}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Latency avg {report.overallLatency.avgMs} ms / p95 {report.overallLatency.p95Ms} ms / max {report.overallLatency.maxMs} ms
              </span>
            </div>

            {report.diffFromPrevious && (
              <div className="font-mono tabular-nums">
                vs {report.diffFromPrevious.previousRunId}:{' '}
                <span>
                  {report.diffFromPrevious.deltaPassed >= 0 ? `+${report.diffFromPrevious.deltaPassed}` : report.diffFromPrevious.deltaPassed} passed
                </span>
                {' · '}
                <span>
                  {report.diffFromPrevious.deltaFailed >= 0 ? `+${report.diffFromPrevious.deltaFailed}` : report.diffFromPrevious.deltaFailed} failed
                </span>
                {report.diffFromPrevious.newlyFailingIds.length > 0 && (
                  <span className="text-rose-700 dark:text-rose-400">
                    {' · '}new failures: {report.diffFromPrevious.newlyFailingIds.join(', ')}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Category Breakdown Table */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--text-muted)]">
                  <th className="px-4 py-2.5">Domain Category</th>
                  <th className="px-3 py-2.5 text-right">Total</th>
                  <th className="px-3 py-2.5 text-right">Passed</th>
                  <th className="px-3 py-2.5 text-right">Failed</th>
                  <th className="px-3 py-2.5 text-right">Manual</th>
                  <th className="px-3 py-2.5 text-right">Avg (ms)</th>
                  <th className="px-3 py-2.5 text-right">P95 (ms)</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {report.categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className={`hover:bg-[var(--bg-subtle)]/60 transition-colors ${
                      categoryFilter === cat.id ? 'bg-[var(--accent-soft)]/40' : ''
                    }`}
                  >
                    <td className="px-4 py-2.5 font-medium text-[var(--text-primary)]">
                      <button
                        type="button"
                        onClick={() =>
                          setCategoryFilter((prev) => (prev === cat.id ? 'all' : cat.id))
                        }
                        className="text-left hover:underline"
                      >
                        {cat.label}
                      </button>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {cat.total}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                      {cat.passed}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400">
                      {cat.failed}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-amber-700 dark:text-amber-300">
                      {cat.manual + cat.notImplemented}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {cat.latency.avgMs}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono tabular-nums text-[var(--text-secondary)]">
                      {cat.latency.p95Ms}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        disabled={running}
                        onClick={() =>
                          executeRun({
                            category: cat.id,
                            label: `Running ${cat.label}...`,
                          })
                        }
                        className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50 whitespace-nowrap shrink-0"
                      >
                        Run
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowAllRows(false);
                }}
                placeholder="Filter checks by word, ID, expected, or output..."
                aria-label="Filter QA checks"
                className="theme-control w-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value as 'all' | QaCategoryId);
                  setShowAllRows(false);
                }}
                aria-label="Filter by QA category"
                className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="all">All Categories ({report.checks.length})</option>
                {report.categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label} ({cat.total})
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'fail', label: 'Failed' },
                    { id: 'pass', label: 'Passed' },
                    { id: 'manual', label: 'Manual' },
                    { id: 'not_implemented', label: 'Not Implemented' },
                  ] as { id: StatusFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStatusFilter(tab.id);
                      setShowAllRows(false);
                    }}
                    className={`theme-control px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      statusFilter === tab.id
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Checks Inspection Table */}
          <div className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-2.5 text-xs text-[var(--text-muted)]">
              <span className="font-mono tabular-nums">
                Showing {visibleChecks.length} of {filteredChecks.length} matching checks
              </span>
              {filteredChecks.length > 60 && (
                <button
                  type="button"
                  onClick={() => setShowAllRows((prev) => !prev)}
                  className="font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
                >
                  {showAllRows ? 'Show first 60' : `Show all ${filteredChecks.length}`}
                </button>
              )}
            </div>

            {filteredChecks.length === 0 ? (
              <div className="p-8 text-center text-sm text-[var(--text-muted)]">
                No QA checks match the current filter criteria.
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {visibleChecks.map((item) => {
                  const isExpanded = expandedIds.has(item.id);
                  return (
                    <div key={item.id} className="text-sm">
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.id)}
                        aria-expanded={isExpanded}
                        className="w-full px-4 py-2.5 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-subtle)]/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                          )}
                          <span className="font-medium text-[var(--text-primary)] truncate">
                            {item.name}
                          </span>
                          <span className="hidden sm:inline text-xs text-[var(--text-muted)] whitespace-nowrap">
                            · {item.category}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <span className={`text-xs font-semibold whitespace-nowrap ${STATUS_TEXT_CLASS[item.status]}`}>
                            {STATUS_LABEL[item.status]}
                          </span>
                          <span className="w-16 text-right font-mono text-xs tabular-nums text-[var(--text-muted)]">
                            {item.latencyMs.toFixed(1)} ms
                          </span>
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 px-10 py-3 space-y-1.5 text-xs">
                          <p className="text-[var(--text-muted)]">
                            Check ID: <span className="font-mono text-[var(--text-primary)]">{item.id}</span>
                          </p>
                          {item.expected && (
                            <p className="text-[var(--text-secondary)]">
                              Expected: <span className="text-[var(--text-primary)]">{item.expected}</span>
                            </p>
                          )}
                          {item.actual && (
                            <p className="text-[var(--text-secondary)]">
                              Actual: <span className="font-mono text-[var(--text-primary)]">{item.actual}</span>
                            </p>
                          )}
                          {item.reason && (
                            <p className="text-rose-700 dark:text-rose-300">
                              Detail: {item.reason}
                            </p>
                          )}
                          {item.manualNote && (
                            <p className="text-amber-700 dark:text-amber-300">
                              Verification Note: {item.manualNote}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
