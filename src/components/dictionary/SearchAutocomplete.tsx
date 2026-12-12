import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Loader2, Search } from 'lucide-react';
import type { AutocompleteSuggestionItem } from '../../shared/types';

interface SearchAutocompleteProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  open: boolean;
  query: string;
  items: AutocompleteSuggestionItem[];
  loading: boolean;
  activeIndex: number;
  onHoverIndex: (index: number) => void;
  onSelect: (word: string) => void;
  onClose: () => void;
}

interface DropdownLayout {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

function renderHighlightedPrefix(word: string, query: string): React.ReactNode {
  const cleanQuery = query.trim();
  if (!cleanQuery) return word;
  const lowerWord = word.toLowerCase();
  const lowerQuery = cleanQuery.toLowerCase();
  const matchIdx = lowerWord.indexOf(lowerQuery);
  if (matchIdx === -1) return word;

  const before = word.slice(0, matchIdx);
  const match = word.slice(matchIdx, matchIdx + cleanQuery.length);
  const after = word.slice(matchIdx + cleanQuery.length);

  return (
    <>
      {before}
      <span className="font-bold text-[var(--accent-primary)]">{match}</span>
      {after}
    </>
  );
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  anchorRef,
  open,
  query,
  items,
  loading,
  activeIndex,
  onHoverIndex,
  onSelect,
  onClose,
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<DropdownLayout | null>(null);

  const hasVisibleContent = query.trim().length >= 2 && (loading || items.length > 0);

  const updatePosition = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUpward = spaceBelow < 240 && spaceAbove > spaceBelow;
    const available = openUpward ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(160, Math.min(360, available));

    const clampedLeft = Math.max(8, Math.min(rect.left, viewportWidth - rect.width - 8));
    const clampedWidth = Math.min(rect.width, viewportWidth - 16);

    if (openUpward) {
      setLayout({
        left: clampedLeft,
        width: clampedWidth,
        bottom: viewportHeight - rect.top + 8,
        maxHeight,
      });
    } else {
      setLayout({
        left: clampedLeft,
        width: clampedWidth,
        top: rect.bottom + 8,
        maxHeight,
      });
    }
  }, [anchorRef]);

  useLayoutEffect(() => {
    if (!open || !hasVisibleContent) return;
    updatePosition();
  }, [open, hasVisibleContent, items.length, loading, updatePosition]);

  useEffect(() => {
    if (!open) return;

    const handleReposition = () => updatePosition();
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && anchorRef.current) {
      observer = new ResizeObserver(handleReposition);
      observer.observe(anchorRef.current);
    }

    const handlePointerDownOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      onClose();
    };

    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside);

    return () => {
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
      observer?.disconnect();
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
    };
  }, [open, anchorRef, onClose, updatePosition]);

  if (typeof document === 'undefined' || !open || !hasVisibleContent || !layout) {
    return null;
  }

  return createPortal(
    <div
      ref={dropdownRef}
      style={{
        position: 'fixed',
        left: `${layout.left}px`,
        width: `${layout.width}px`,
        top: layout.top !== undefined ? `${layout.top}px` : undefined,
        bottom: layout.bottom !== undefined ? `${layout.bottom}px` : undefined,
        maxHeight: `${layout.maxHeight}px`,
      }}
      className="z-[9999] pointer-events-auto overflow-y-auto rounded-[var(--theme-radius-card)] border border-[var(--border-strong)] bg-[var(--bg-elevated)]"
    >
      {loading && items.length === 0 ? (
        <div className="flex items-center gap-2.5 px-4 py-3 text-xs font-medium text-[var(--text-muted)]">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
          <span>Finding dictionary matches...</span>
        </div>
      ) : (
        <ul role="listbox" aria-label="Dictionary suggestions" className="divide-y divide-[var(--border-subtle)] py-1">
          {items.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <li key={item.word} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onMouseEnter={() => onHoverIndex(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelect(item.word);
                  }}
                  className={`flex w-full min-h-[44px] items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                      : 'hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-baseline gap-2">
                      <Search className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0 self-center" />
                      <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {renderHighlightedPrefix(item.word, query)}
                      </span>
                      {item.partOfSpeech && (
                        <span className="text-[11px] font-medium lowercase text-[var(--text-muted)] shrink-0">
                          {item.partOfSpeech}
                        </span>
                      )}
                      {item.matchType && item.matchType !== 'spelling' && (
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-primary)] shrink-0">
                          {item.matchType}
                        </span>
                      )}
                      {item.ipa && (
                        <span className="hidden sm:inline font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                          {item.ipa}
                        </span>
                      )}
                    </div>
                    {item.shortMeaning && (
                      <p className="pl-5.5 text-xs text-[var(--text-secondary)] line-clamp-1">
                        {item.shortMeaning}
                      </p>
                    )}
                  </div>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 transition-opacity ${
                      isActive ? 'text-[var(--accent-primary)] opacity-100' : 'text-[var(--text-muted)] opacity-60'
                    }`}
                  />
                </button>
              </li>
            );
          })}
          {loading && items.length > 0 && (
            <li className="flex items-center gap-2 px-4 py-1.5 text-[11px] text-[var(--text-muted)]">
              <Loader2 className="h-3 w-3 animate-spin text-[var(--accent-primary)]" />
              <span>Updating matches...</span>
            </li>
          )}
        </ul>
      )}
    </div>,
    document.body
  );
};

