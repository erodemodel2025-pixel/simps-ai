import React, { useEffect } from 'react';
import { ExternalLink, Sparkles, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1221]/80 backdrop-blur-xs p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#EAE4D7] dark:border-[#242B47] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {item.isAiGenerated && (
                <span className="inline-flex items-center gap-1 rounded-md bg-violet-100 dark:bg-violet-950/70 px-2 py-0.5 text-[11px] font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
                  <Sparkles className="h-3 w-3" />
                  SIMPS AI Illustration
                </span>
              )}
              {item.provider && !item.isAiGenerated && (
                <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                  {item.provider}
                </span>
              )}
            </div>
            <h3 className="font-display text-base font-bold text-[#141933] dark:text-white truncate mt-0.5">
              {item.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="rounded-xl p-2 text-slate-500 hover:bg-[#FFFDF7] dark:hover:bg-slate-800 hover:text-[#141933] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="bg-[#FFFDF7] dark:bg-[#0F1221] flex items-center justify-center max-h-[65vh] overflow-hidden">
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
          <p className="text-sm text-[#141933] dark:text-slate-100 leading-relaxed">
            {item.englishCaption}
          </p>
          {item.tamilCaption && (
            <p className="font-medium text-[#6D28D9] dark:text-[#A78BFA]">{item.tamilCaption}</p>
          )}
          <div className="pt-2 border-t border-[#EAE4D7] dark:border-[#242B47] flex flex-wrap items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
            <span>
              {item.attribution}
              {item.license ? ` · ${item.license}` : ''}
            </span>
            {item.sourcePageUrl && (
              <a
                href={item.sourcePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#6D28D9] dark:text-[#A78BFA] hover:underline"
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
