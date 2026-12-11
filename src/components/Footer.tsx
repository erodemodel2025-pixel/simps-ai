import React from 'react';
import { SimpsLogo } from './SimpsLogo';

export type AppRoute =
  | 'home'
  | 'explore'
  | 'assistant'
  | 'story'
  | 'reverse'
  | 'wordlab'
  | 'about'
  | 'privacy'
  | 'contact';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const linkClass =
    'text-left text-xs font-medium text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap';

  return (
    <footer className="mt-12 pb-20 lg:pb-8 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <SimpsLogo size="sm" />
            <span className="text-xs text-[var(--text-muted)] hidden sm:inline">
              · Anime-Inspired Visual Vocabulary Academy
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="button" onClick={() => onNavigate('explore')} className={linkClass}>
              Word Explorer
            </button>
            <button type="button" onClick={() => onNavigate('assistant')} className={linkClass}>
              Learning Assistant
            </button>
            <button type="button" onClick={() => onNavigate('story')} className={linkClass}>
              Story Lab
            </button>
            <button type="button" onClick={() => onNavigate('reverse')} className={linkClass}>
              Reverse Dictionary
            </button>
            <button type="button" onClick={() => onNavigate('wordlab')} className={linkClass}>
              Word Lab
            </button>
            <button type="button" onClick={() => onNavigate('privacy')} className={linkClass}>
              Privacy
            </button>
            <button type="button" onClick={() => onNavigate('about')} className={linkClass}>
              About
            </button>
            <button type="button" onClick={() => onNavigate('contact')} className={linkClass}>
              Contact
            </button>
          </nav>
        </div>

        <div className="mt-4 border-t border-[var(--border-subtle)] pt-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between text-[11px] text-[var(--text-muted)]">
          <p>
            © 2026 SIMPS AI · Created by{' '}
            <span className="font-bold text-[var(--text-primary)]">SHARAN V</span>
          </p>
          <p className="font-editorial italic text-sm text-[var(--accent-primary)]">
            Find it. Understand it. See it.
          </p>
        </div>
      </div>
    </footer>
  );
};
