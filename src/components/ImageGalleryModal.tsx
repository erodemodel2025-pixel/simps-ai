import React, { useEffect } from 'react';
import { BookOpen, ExternalLink, X } from 'lucide-react';
import type { VisualImageItem } from '../shared/types';
import { WordConceptIllustrationSVG, resolveConceptTopic } from './WordIllustrationsLibrary';

interface ImageGalleryModalProps {
  item: VisualImageItem | null;
  failed: boolean;
  onClose: () => void;
}

export const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({
  item,
  failed,
  onClose,
}) => {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;
  const showImage = Boolean(item.imageUrl) && !failed;
  const topic = resolveConceptTopic(item.concept || item.title, item.englishCaption);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-[var(--theme-radius-card)] border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {item.isAiGenerated ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  <BookOpen className="h-3.5 w-3.5" />
                  SIMPS Studio Plate
                </span>
              ) : (
                item.provider && (
                  <span className="text-[11px] font-mono font-semibold text-[var(--text-muted)]">
                    {item.provider}
                  </span>
                )
              )}
            </div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)] truncate mt-0.5">
              {item.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="theme-control p-2 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-[var(--bg-subtle)] flex items-center justify-center max-h-[65vh] overflow-hidden">
          {showImage ? (
            <img
              src={item.imageUrl}
              alt={item.englishCaption || item.title}
              referrerPolicy="no-referrer"
              className="max-h-[60vh] w-auto object-contain"
            />
          ) : (
            <div className="w-full p-6 flex items-center justify-center">
              <WordConceptIllustrationSVG topic={topic} className="w-full max-w-sm h-auto" />
            </div>
          )}
        </div>

        <div className="p-5 space-y-2 text-xs">
          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
            {item.englishCaption}
          </p>
          {item.tamilCaption && (
            <p className="font-tamil font-medium text-[var(--accent-primary)]">{item.tamilCaption}</p>
          )}
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[var(--text-muted)]">
            <span>
              {item.attribution}
              {item.license ? ` · ${item.license}` : ''}
            </span>
            {item.sourcePageUrl && (
              <a
                href={item.sourcePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <span>Open Original Source</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

