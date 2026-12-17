import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Flag,
  ImagePlus,
  Loader2,
  Maximize2,
  RefreshCw,
} from 'lucide-react';
import { resolveCuratedSemanticAsset } from '../../lib/semanticImageAssets';
import { SEMANTIC_VISUAL_GUIDE, scoreVisualRelevance } from '../../shared/semanticVisualManifest';
import type {
  VisualAgentState,
  VisualDebugReport,
  VisualGenerationStyle,
  VisualImageItem,
} from '../../shared/types';
import { type ConceptIllustrationTopic } from '../WordIllustrationsLibrary';

interface AnimeIllustrationProps {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  visualConcept?: string;
  heroTopic: ConceptIllustrationTopic | (string & {});
  synonyms?: string[];
  verifiedPhotos: VisualImageItem[];
  generatedVisual: VisualImageItem | null;
  failedImageUrls: Set<string>;
  visualAgentState: VisualAgentState;
  visualLoading: boolean;
  moreImagesLoading: boolean;
  visualNotice: string;
  debugReport?: VisualDebugReport | null;
  onImageError: (url?: string) => void;
  onInspectImage: (item: VisualImageItem) => void;
  onGenerateVisual: (regenerate: boolean, style?: VisualGenerationStyle) => void;
  onLoadMorePhotos: () => void;
  onRetryImage?: () => void;
  onReportImage?: (item: VisualImageItem, reason: string) => Promise<void> | void;
}

const VISUAL_STYLE_OPTIONS: Array<{ value: VisualGenerationStyle; label: string }> = [
  { value: 'educational', label: 'Educational' },
  { value: 'realistic', label: 'Realistic' },
  { value: 'vector', label: 'Vector' },
  { value: '3d', label: '3D Concept' },
  { value: 'watercolor', label: 'Watercolor' },
  { value: 'editorial', label: 'Editorial' },
  { value: 'minimalist', label: 'Minimalist' },
  { value: 'anime', label: 'Anime Scene' },
];

const REPORT_REASONS = [
  'Wrong meaning or homonym',
  'Unrelated subject or animal',
  'Text overlay / watermark / unclear',
  'Low quality or misleading scene',
];

function escapeSvgText(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildClientConceptPlateDataUrl(
  word: string,
  topic: string,
  caption: string
): string {
  const safeWord = escapeSvgText((word || 'Word').slice(0, 44));
  const safeTopic = escapeSvgText((topic || 'concept').toUpperCase().slice(0, 28));
  const safeCaption = escapeSvgText((caption || `Visual concept illustrating "${word}"`).slice(0, 92));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#F6F3FC"/>
      <stop offset="100%" stop-color="#EAE3F8"/>
    </linearGradient>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <rect x="24" y="24" width="752" height="552" rx="16" fill="none" stroke="#5B21B6" stroke-opacity="0.22" stroke-width="2"/>
  <rect x="48" y="48" width="180" height="30" rx="6" fill="#5B21B6" fill-opacity="0.12" stroke="#5B21B6" stroke-opacity="0.32" stroke-width="1.5"/>
  <text x="138" y="68" text-anchor="middle" fill="#5B21B6" font-family="system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1.6">${safeTopic}</text>
  <rect x="220" y="135" width="360" height="245" rx="18" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="4"/>
  <rect x="220" y="135" width="360" height="44" rx="18" fill="#5B21B6"/>
  <circle cx="400" cy="272" r="58" fill="#5B21B6" fill-opacity="0.12" stroke="#5B21B6" stroke-width="4"/>
  <path d="M400 230L417 272L400 314L383 272Z" fill="#5B21B6"/>
  <path d="M358 272L400 255L442 272L400 289Z" fill="#9333EA" fill-opacity="0.65"/>
  <circle cx="400" cy="272" r="8" fill="#FFFFFF" stroke="#1E1B4B" stroke-width="3"/>
  <rect x="48" y="456" width="704" height="96" rx="12" fill="#FFFFFF" fill-opacity="0.96" stroke="#5B21B6" stroke-opacity="0.22" stroke-width="1.5"/>
  <text x="72" y="497" fill="#1E1B4B" font-family="Georgia, serif" font-size="32" font-weight="700">${safeWord}</text>
  <text x="72" y="528" fill="#475569" font-family="system-ui, sans-serif" font-size="15" font-weight="500">${safeCaption}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const AnimeIllustration: React.FC<AnimeIllustrationProps> = ({
  word,
  partOfSpeech: _partOfSpeech,
  englishMeaning,
  visualConcept,
  heroTopic,
  verifiedPhotos,
  generatedVisual,
  failedImageUrls,
  visualAgentState,
  visualLoading,
  moreImagesLoading,
  visualNotice,
  debugReport,
  onImageError,
  onInspectImage,
  onGenerateVisual,
  onLoadMorePhotos,
  onRetryImage,
  onReportImage,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<VisualGenerationStyle>('educational');
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reporting, setReporting] = useState(false);

  const curatedSemantic = useMemo(
    () => resolveCuratedSemanticAsset(word, englishMeaning),
    [word, englishMeaning]
  );

  const rankedVerifiedPhotos = useMemo(() => {
    const candidates = verifiedPhotos.filter(
      (img) =>
        img.imageUrl &&
        !failedImageUrls.has(img.imageUrl) &&
        img.verification?.verifiedBy !== 'curated-anime'
    );
    return [...candidates].sort(
      (a, b) =>
        scoreVisualRelevance(b, { word, englishMeaning }) -
        scoreVisualRelevance(a, { word, englishMeaning })
    );
  }, [verifiedPhotos, failedImageUrls, word, englishMeaning]);

  const approvedRealHero = useMemo(
    () =>
      rankedVerifiedPhotos.find(
        (img) => img.kind !== 'conceptual' && img.verification?.decision === 'APPROVE'
      ) || null,
    [rankedVerifiedPhotos]
  );

  const guideEntry = SEMANTIC_VISUAL_GUIDE[word.trim().toLowerCase()];

  // Universal SVG / API Plate Guarantee:
  // Every word ALWAYS resolves to a genuine <img> element, even during initial load or if network images fail.
  const guaranteePlateUrl = useMemo(() => {
    const apiPlateUrl = `/api/visuals/plate?word=${encodeURIComponent(word)}&motif=${encodeURIComponent(heroTopic)}&caption=${encodeURIComponent((guideEntry?.caption || visualConcept || englishMeaning || '').slice(0, 96))}`;
    if (!failedImageUrls.has(apiPlateUrl)) {
      return apiPlateUrl;
    }
    return buildClientConceptPlateDataUrl(
      word,
      heroTopic,
      guideEntry?.caption || visualConcept || englishMeaning
    );
  }, [word, heroTopic, guideEntry?.caption, visualConcept, englishMeaning, failedImageUrls]);

  // Hero Priority:
  // 1. User-requested custom generated visual
  // 2. Live SVIA-approved real photo (kind !== 'conceptual' & decision === 'APPROVE')
  // 3. Curated offline semantic illustration asset
  // 4. Context-specific SVG concept plate
  const activeHero: VisualImageItem = useMemo(() => {
    if (generatedVisual?.imageUrl && !failedImageUrls.has(generatedVisual.imageUrl)) {
      return generatedVisual;
    }
    if (approvedRealHero) {
      return approvedRealHero;
    }
    if (curatedSemantic?.imageUrl && !failedImageUrls.has(curatedSemantic.imageUrl)) {
      return curatedSemantic;
    }
    if (rankedVerifiedPhotos[0]) {
      return rankedVerifiedPhotos[0];
    }
    return {
      id: `plate-${word.toLowerCase()}`,
      title: word,
      imageUrl: guaranteePlateUrl,
      attribution: 'SIMPS AI Illustrated Concept Studio',
      license: 'Original Educational Vector Art',
      provider: 'SIMPS AI Concept Studio',
      concept: visualConcept || englishMeaning || word,
      englishCaption:
        guideEntry?.caption ||
        visualConcept ||
        `Visual concept plate illustrating "${word}".`,
      tamilCaption: `"${word}" கருத்திற்கான காட்சிப் படம்.`,
      kind: 'conceptual',
    };
  }, [
    generatedVisual,
    failedImageUrls,
    approvedRealHero,
    curatedSemantic,
    rankedVerifiedPhotos,
    word,
    guaranteePlateUrl,
    visualConcept,
    englishMeaning,
    guideEntry?.caption,
  ]);

  const secondaryVisuals = useMemo(() => {
    const pool = [...rankedVerifiedPhotos];
    if (
      curatedSemantic?.imageUrl &&
      !failedImageUrls.has(curatedSemantic.imageUrl) &&
      activeHero.id !== curatedSemantic.id
    ) {
      pool.push(curatedSemantic);
    }
    return pool.filter((img) => img.id !== activeHero.id).slice(0, 3);
  }, [rankedVerifiedPhotos, curatedSemantic, failedImageUrls, activeHero.id]);

  const heroCaption =
    activeHero.englishCaption ||
    guideEntry?.caption ||
    visualConcept ||
    `Visual plate illustrating "${word}".`;

  const isDiagramHero = activeHero.kind === 'diagram';
  const rubricScore =
    activeHero.verification?.rubric?.totalScore ??
    debugReport?.rubric?.totalScore ??
    activeHero.verification?.confidenceScore;

  const handleSubmitReport = async () => {
    if (!onReportImage || reporting) return;
    setReporting(true);
    try {
      await onReportImage(activeHero, reportReason);
      setReportOpen(false);
    } finally {
      setReporting(false);
    }
  };

  return (
    <figure className="space-y-3">
      <div className="theme-surface-card overflow-hidden">
        <div className="group relative">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
            <img
              key={activeHero.imageUrl}
              src={activeHero.imageUrl}
              alt={activeHero.englishCaption || `Visual illustration for ${word}`}
              referrerPolicy="no-referrer"
              loading="eager"
              onError={() => onImageError(activeHero.imageUrl)}
              onClick={() => onInspectImage(activeHero)}
              className={`h-full w-full cursor-pointer transition-transform duration-300 ${
                isDiagramHero
                  ? 'object-contain p-2'
                  : 'object-cover object-center group-hover:scale-[1.02]'
              }`}
            />
            <button
              type="button"
              onClick={() => onInspectImage(activeHero)}
              aria-label={`Inspect visual for ${word}`}
              className="theme-control absolute right-2.5 top-2.5 bg-black/70 p-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-white hover:bg-black transition-colors"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <figcaption className="space-y-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--accent-primary)]">
              <span className="truncate">
                {activeHero.isAiGenerated
                  ? `Visual Plate · ${selectedStyle}`
                  : activeHero.attribution || 'Visual Context'}
                {typeof rubricScore === 'number' && rubricScore > 0
                  ? ` · Fit ${Math.round(rubricScore)}%`
                  : ''}
              </span>
              {activeHero.sourcePageUrl && (
                <a
                  href={activeHero.sourcePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:underline shrink-0"
                >
                  Source
                </a>
              )}
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{heroCaption}</p>

            {(onRetryImage || onReportImage) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--border-subtle)]">
                {onRetryImage && (
                  <button
                    type="button"
                    onClick={onRetryImage}
                    disabled={visualAgentState === 'searching' || visualLoading}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${visualAgentState === 'searching' ? 'animate-spin' : ''}`}
                    />
                    <span>Retry image</span>
                  </button>
                )}
                {onReportImage && (
                  <button
                    type="button"
                    onClick={() => setReportOpen((v) => !v)}
                    aria-expanded={reportOpen}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-rose-600 dark:hover:text-rose-400"
                  >
                    <Flag className="h-3 w-3" />
                    <span>Report mismatch</span>
                  </button>
                )}
              </div>
            )}

            {reportOpen && onReportImage && (
              <div className="pt-2 space-y-2 border-t border-[var(--border-subtle)]">
                <label
                  htmlFor="visual-report-reason"
                  className="block text-[11px] font-semibold text-[var(--text-primary)]"
                >
                  What doesn&apos;t match &ldquo;{word}&rdquo;?
                </label>
                <select
                  id="visual-report-reason"
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="theme-control w-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs text-[var(--text-primary)]"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReportOpen(false)}
                    className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={reporting}
                    onClick={() => void handleSubmitReport()}
                    className="theme-control bg-rose-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-rose-700 disabled:opacity-60"
                  >
                    {reporting ? 'Sending...' : 'Submit & Refresh'}
                  </button>
                </div>
              </div>
            )}
          </figcaption>
        </div>
      </div>

      {secondaryVisuals.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {secondaryVisuals.map((img) => (
            <button
              key={img.id}
              type="button"
              onClick={() => onInspectImage(img)}
              className="theme-control overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] transition-colors"
            >
              <img
                src={img.imageUrl}
                alt={img.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => onImageError(img.imageUrl)}
                className="aspect-[4/3] w-full object-cover object-center"
              />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Visual illustration style"
          value={selectedStyle}
          onChange={(e) => setSelectedStyle(e.target.value as VisualGenerationStyle)}
          disabled={visualLoading}
          className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 min-h-[40px] text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-60"
        >
          {VISUAL_STYLE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={visualLoading}
          onClick={() => onGenerateVisual(Boolean(generatedVisual), selectedStyle)}
          className="theme-control flex-1 inline-flex items-center justify-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-3 py-2 min-h-[40px] text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors disabled:opacity-60 whitespace-nowrap"
        >
          {visualLoading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : generatedVisual ? (
            <RefreshCw className="h-3.5 w-3.5" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          <span>
            {visualLoading
              ? 'Illustrating...'
              : generatedVisual
                ? 'Regenerate Art'
                : 'Generate Art'}
          </span>
        </button>

        <button
          type="button"
          disabled={moreImagesLoading}
          onClick={onLoadMorePhotos}
          className="theme-control inline-flex items-center justify-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 min-h-[40px] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] disabled:opacity-60 whitespace-nowrap"
        >
          {moreImagesLoading ? 'Searching...' : 'More'}
        </button>
      </div>

      {visualNotice && (
        <p className="text-[11px] text-[var(--text-muted)] leading-snug">{visualNotice}</p>
      )}
      {!visualNotice && visualAgentState === 'searching' && (
        <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Finding verified visual references...</span>
        </p>
      )}
      {!visualNotice && visualAgentState === 'fallback' && activeHero.kind === 'conceptual' && (
        <p className="text-[11px] text-[var(--text-muted)] leading-snug">
          Showing an illustrated concept plate matching this sense.
        </p>
      )}

      {debugReport && (
        <details className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <span>Visual Match Inspector</span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
          </summary>
          <div className="border-t border-[var(--border-subtle)] px-3 py-2.5 space-y-1.5 text-[var(--text-secondary)]">
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              <span>
                <strong className="text-[var(--text-primary)]">Sense:</strong> {debugReport.partOfSpeech} ({debugReport.senseHash})
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Cache:</strong> {debugReport.cacheLayer}
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Decision:</strong> {debugReport.decision}
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Source:</strong> {debugReport.chosenProvider}
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Candidates:</strong> {debugReport.candidatesFetched}
              </span>
              <span>
                <strong className="text-[var(--text-primary)]">Time:</strong> {debugReport.timingMs}ms
              </span>
            </div>

            {debugReport.rubric && (
              <div className="border-t border-[var(--border-subtle)] pt-1.5 space-y-0.5">
                <p className="font-semibold text-[var(--text-primary)]">
                  Rubric Score: {debugReport.rubric.totalScore}/100 (Threshold {debugReport.rubric.threshold})
                </p>
                <p className="font-mono text-[10px] text-[var(--text-muted)]">
                  Subject {debugReport.rubric.subjectMatch}/35 · Meaning {debugReport.rubric.meaningMatch}/25 · Context {debugReport.rubric.contextMatch}/15 · Meta {debugReport.rubric.metadataConsistency}/10 · Clarity {debugReport.rubric.visualClarity}/10 · Edu {debugReport.rubric.educationalValue}/5
                </p>
              </div>
            )}

            {debugReport.queries.length > 0 && (
              <p>
                <strong className="text-[var(--text-primary)]">Queries:</strong>{' '}
                {debugReport.queries.join(' · ')}
              </p>
            )}
            {debugReport.providersChecked.length > 0 && (
              <p>
                <strong className="text-[var(--text-primary)]">Providers:</strong>{' '}
                {debugReport.providersChecked.join(', ')}
              </p>
            )}
            {debugReport.rejectedReasons.length > 0 && (
              <p className="text-rose-700 dark:text-rose-300">
                <strong>Filtered:</strong> {debugReport.rejectedReasons.slice(0, 3).join(' | ')}
              </p>
            )}
            {debugReport.errorSummary && (
              <p className="text-[var(--text-muted)]">
                <strong className="text-[var(--text-primary)]">Note:</strong> {debugReport.errorSummary}
              </p>
            )}
          </div>
        </details>
      )}
    </figure>
  );
};

export const SemanticVisualCard = AnimeIllustration;
