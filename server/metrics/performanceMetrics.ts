export interface StageTimingRecord {
  queryType: string;
  queryMs: number;
  cacheMs: number;
  dictionaryMs: number;
  reverseMs: number;
  tamilMs: number;
  exampleMs: number;
  pronunciationMs: number;
  initialResponseMs: number;
  imageRetrievalMs?: number;
  imageVerificationMs?: number;
  totalEnrichmentMs?: number;
  cacheHit: boolean;
  providerTimeout: boolean;
  hasEmptyCoreField: boolean;
  failed: boolean;
  timestamp: number;
}

const MAX_TIMING_SAMPLES = 300;
const samples: StageTimingRecord[] = [];
const stageHistograms = new Map<string, number[]>();

function recordHistogram(name: string, ms: number): void {
  if (!Number.isFinite(ms) || ms < 0) return;
  const list = stageHistograms.get(name) || [];
  list.push(Math.round(ms));
  if (list.length > MAX_TIMING_SAMPLES) list.shift();
  stageHistograms.set(name, list);
}

function percentile(values: number[], p: number): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return sorted[idx];
}

export function recordSearchTiming(entry: Omit<StageTimingRecord, 'timestamp'>): void {
  const full: StageTimingRecord = { ...entry, timestamp: Date.now() };
  samples.push(full);
  if (samples.length > MAX_TIMING_SAMPLES) samples.shift();

  recordHistogram('query', entry.queryMs);
  recordHistogram('cache', entry.cacheMs);
  recordHistogram('dictionary', entry.dictionaryMs);
  recordHistogram('reverse', entry.reverseMs);
  recordHistogram('tamil', entry.tamilMs);
  recordHistogram('example', entry.exampleMs);
  recordHistogram('pronunciation', entry.pronunciationMs);
  recordHistogram('initialResponse', entry.initialResponseMs);
}

export function recordEnrichmentTiming(opts: {
  imageRetrievalMs?: number;
  imageVerificationMs?: number;
  totalEnrichmentMs?: number;
  providerTimeout?: boolean;
}): void {
  if (opts.imageRetrievalMs !== undefined) recordHistogram('imageRetrieval', opts.imageRetrievalMs);
  if (opts.imageVerificationMs !== undefined) recordHistogram('imageVerification', opts.imageVerificationMs);
  if (opts.totalEnrichmentMs !== undefined) recordHistogram('totalEnrichment', opts.totalEnrichmentMs);
  if (opts.providerTimeout && samples.length > 0) {
    samples[samples.length - 1].providerTimeout = true;
  }
}

export function getPerformanceMetricsSummary() {
  const total = samples.length || 1;
  const initialTimes = samples.map((s) => s.initialResponseMs);
  const cacheHits = samples.filter((s) => s.cacheHit).length;
  const timeouts = samples.filter((s) => s.providerTimeout).length;
  const emptyFields = samples.filter((s) => s.hasEmptyCoreField).length;
  const failures = samples.filter((s) => s.failed).length;

  const byStage: Record<string, { p50Ms: number; p95Ms: number; count: number }> = {};
  for (const [stage, list] of stageHistograms.entries()) {
    byStage[stage] = {
      p50Ms: percentile(list, 50),
      p95Ms: percentile(list, 95),
      count: list.length,
    };
  }

  return {
    sampleCount: samples.length,
    p50InitialMs: percentile(initialTimes, 50),
    p95InitialMs: percentile(initialTimes, 95),
    cacheHitRatio: Number((cacheHits / total).toFixed(3)),
    providerTimeoutRate: Number((timeouts / total).toFixed(3)),
    emptyFieldRate: Number((emptyFields / total).toFixed(3)),
    failureRate: Number((failures / total).toFixed(3)),
    targets: {
      cachedWordMs: 1000,
      commonWordMs: 3000,
      reverseDictionaryMs: 5000,
    },
    stages: byStage,
  };
}

export function resetPerformanceMetricsForTests(): void {
  samples.length = 0;
  stageHistograms.clear();
}
