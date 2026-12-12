import React, { useMemo, useState } from 'react';
import { ImagePlus, Loader2, Maximize2, RefreshCw } from 'lucide-react';
import { resolveCuratedSemanticAsset } from '../../lib/semanticImageAssets';
import { SEMANTIC_VISUAL_GUIDE, scoreVisualRelevance } from '../../shared/semanticVisualManifest';
import type { VisualAgentState, VisualGenerationStyle, VisualImageItem } from '../../shared/types';
import {
  type ConceptIllustrationTopic,
  WordConceptIllustrationSVG,
} from '../WordIllustrationsLibrary';

interface AnimeIllustrationProps {
  word: string;
  partOfSpeech: string;
  englishMeaning: string;
  visualConcept?: string;
  heroTopic: ConceptIllustrationTopic;
  synonyms?: string[];
  verifiedPhotos: VisualImageItem[];
  generatedVisual: VisualImageItem | null;
  failedImageUrls: Set<string>;
  visualAgentState: VisualAgentState;
  visualLoading: boolean;
  moreImagesLoading: boolean;
  visualNotice: string;
  onImageError: (url?: string) => void;
  onInspectImage: (item: VisualImageItem) => void;
  onGenerateVisual: (regenerate: boolean, style?: VisualGenerationStyle) => void;
  onLoadMorePhotos: () => void;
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
  onImageError,
  onInspectImage,
  onGenerateVisual,
  onLoadMorePhotos,
}) => {
  const [selectedStyle, setSelectedStyle] = useState<VisualGenerationStyle>('educational');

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

  // Strict Semantic Priority Order:
  // 1. User-generated custom AI visual (in chosen style)
  // 2. Curated semantic generated asset matching the word's core meaning
  // 3. Highest-ranked verified photograph / diagram
  // 4. Dedicated Concept SVG scene fallback
  const activeHero: VisualImageItem | null = useMemo(() => {
    if (generatedVisual?.imageUrl && !failedImageUrls.has(generatedVisual.imageUrl)) {
      return generatedVisual;
    }
    if (curatedSemantic?.imageUrl && !failedImageUrls.has(curatedSemantic.imageUrl)) {
      return curatedSemantic;
    }
    return rankedVerifiedPhotos[0] || null;
  }, [generatedVisual, failedImageUrls, curatedSemantic, rankedVerifiedPhotos]);

  const secondaryVisuals = useMemo(() => {
    const pool = [...rankedVerifiedPhotos];
    if (
      curatedSemantic?.imageUrl &&
      !failedImageUrls.has(curatedSemantic.imageUrl) &&
      activeHero?.id !== curatedSemantic.id
    ) {
      pool.unshift(curatedSemantic);
    }
    return pool.filter((img) => img.id !== activeHero?.id).slice(0, 3);
  }, [rankedVerifiedPhotos, curatedSemantic, failedImageUrls, activeHero]);

  const guideEntry = SEMANTIC_VISUAL_GUIDE[word.trim().toLowerCase()];
  const heroCaption =
    activeHero?.englishCaption ||
    guideEntry?.caption ||
    visualConcept ||
    `Visual plate illustrating "${word}".`;

  const isDiagramHero = activeHero?.kind === 'diagram';

  return (
    <figure className="space-y-3">
      <div className="theme-surface-card overflow-hidden">
        {activeHero?.imageUrl ? (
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
                className="theme-control absolute right-2.5 top-2.5 bg-black/70 p-1.5 text-white hover:bg-black transition-colors"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <figcaption className="space-y-1 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--accent-primary)]">
                <span className="truncate">
                  {activeHero.isAiGenerated
                    ? `Visual Plate · ${selectedStyle}`
                    : activeHero.attribution || 'Visual Context'}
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
            </figcaption>
          </div>
        ) : (
          <div className="p-3.5 space-y-2.5">
            <WordConceptIllustrationSVG topic={heroTopic} className="w-full aspect-[4/3]" />
            <figcaption className="space-y-0.5 border-t border-[var(--border-subtle)] pt-2">
              <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                Concept Diagram
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {guideEntry?.caption || visualConcept || `Visual concept illustrating "${word}".`}
              </p>
            </figcaption>
          </div>
        )}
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
          className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-60"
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
          className="theme-control flex-1 inline-flex items-center justify-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors disabled:opacity-60 whitespace-nowrap"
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
          className="theme-control inline-flex items-center justify-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] disabled:opacity-60 whitespace-nowrap"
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
    </figure>
  );
};

export const SemanticVisualCard = AnimeIllustration;

