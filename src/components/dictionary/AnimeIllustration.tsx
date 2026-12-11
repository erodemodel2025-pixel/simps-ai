import React from 'react';
import { ImagePlus, Loader2, Maximize2, RefreshCw } from 'lucide-react';
import { matchAnimeAssetForWord } from '../../shared/animeAssetManifest';
import type { VisualAgentState, VisualImageItem } from '../../shared/types';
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
  onGenerateVisual: (regenerate: boolean) => void;
  onLoadMorePhotos: () => void;
}

export const AnimeIllustration: React.FC<AnimeIllustrationProps> = ({
  word,
  partOfSpeech,
  englishMeaning,
  visualConcept,
  heroTopic,
  synonyms = [],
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
  const curatedAnime = matchAnimeAssetForWord({
    word,
    partOfSpeech,
    definition: englishMeaning,
    topic: heroTopic,
    synonyms,
  });

  const curatedAnimeItem: VisualImageItem = {
    id: `anime-${curatedAnime.id}`,
    title: `${word} · ${curatedAnime.character}`,
    imageUrl: curatedAnime.imageUrl,
    sourcePageUrl: curatedAnime.sourcePageUrl,
    attribution: curatedAnime.attribution,
    license: curatedAnime.license,
    concept: curatedAnime.sceneCaption,
    englishCaption: curatedAnime.sceneCaption,
    tamilCaption: curatedAnime.tamilCaption,
    kind: 'ai',
    isAiGenerated: false,
    accentColor: curatedAnime.accentColor,
    verification: {
      target_word: word,
      intended_meaning: englishMeaning,
      visual_description: curatedAnime.alt,
      detected_objects: [curatedAnime.character, curatedAnime.series],
      semantic_match: true,
      directness_of_match: 'metaphorical',
      misleading_content: false,
      decision: 'APPROVE',
      verifiedBy: 'curated-anime',
    },
  };

  // Prefer user-triggered generated art if created; otherwise show curated verified anime scene first
  const activeHero =
    generatedVisual && !failedImageUrls.has(generatedVisual.imageUrl || '')
      ? generatedVisual
      : !failedImageUrls.has(curatedAnime.imageUrl)
        ? curatedAnimeItem
        : verifiedPhotos.find((img) => img.imageUrl && !failedImageUrls.has(img.imageUrl)) || null;

  const isPortraitAnime =
    activeHero?.id === curatedAnimeItem.id && curatedAnime.layoutHint === 'portrait';

  const secondaryVisuals = verifiedPhotos
    .filter((img) => img.imageUrl && !failedImageUrls.has(img.imageUrl) && img.id !== activeHero?.id)
    .slice(0, 3);

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xs">
        {activeHero?.imageUrl ? (
          <div className="group relative">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-subtle)]">
              <img
                src={activeHero.imageUrl}
                alt={activeHero.englishCaption || curatedAnime.alt || word}
                referrerPolicy="no-referrer"
                loading="eager"
                onError={() => onImageError(activeHero.imageUrl)}
                onClick={() => onInspectImage(activeHero)}
                className={`h-full w-full cursor-pointer object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                  isPortraitAnime ? 'object-top' : 'object-center'
                }`}
              />
              <button
                type="button"
                onClick={() => onInspectImage(activeHero)}
                aria-label={`Inspect visual for ${word}`}
                className="absolute right-2.5 top-2.5 rounded-xl bg-[#141933]/75 p-2 text-white opacity-90 hover:bg-[#141933] transition-opacity"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--accent-primary)]">
                <span className="truncate">
                  {activeHero.id === curatedAnimeItem.id
                    ? `${curatedAnime.moodLabel} · ${curatedAnime.series}`
                    : activeHero.isAiGenerated
                      ? 'SIMPS AI Custom Illustration'
                      : activeHero.attribution}
                </span>
                {activeHero.sourcePageUrl && (
                  <a
                    href={activeHero.sourcePageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary)] hover:underline shrink-0"
                  >
                    Credit
                  </a>
                )}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {activeHero.id === curatedAnimeItem.id
                  ? curatedAnime.sceneCaption
                  : activeHero.englishCaption || visualConcept}
              </p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-2.5">
            <WordConceptIllustrationSVG topic={heroTopic} className="w-full aspect-[4/3]" />
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed px-1">
              {visualConcept || `Concept illustration for ${word}`}
            </p>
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
              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent-primary)] transition-colors"
            >
              <img
                src={img.imageUrl}
                alt={img.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => onImageError(img.imageUrl)}
                className="aspect-[4/3] w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={visualLoading}
          onClick={() => onGenerateVisual(Boolean(generatedVisual))}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-xs font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white transition-colors disabled:opacity-60 whitespace-nowrap"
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
                ? 'Refresh AI Art'
                : 'Generate Custom Art'}
          </span>
        </button>

        <button
          type="button"
          disabled={moreImagesLoading}
          onClick={onLoadMorePhotos}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-primary)] disabled:opacity-60 whitespace-nowrap"
        >
          {moreImagesLoading ? 'Searching...' : 'More Visuals'}
        </button>
      </div>

      {visualNotice && (
        <p className="text-[11px] text-[var(--text-muted)] leading-snug">{visualNotice}</p>
      )}
      {!visualNotice && visualAgentState === 'searching' && (
        <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Checking supplementary visual references...</span>
        </p>
      )}
    </div>
  );
};
