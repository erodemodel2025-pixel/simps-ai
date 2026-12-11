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
    'text-left text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-[#6D28D9] dark:hover:text-[#A78BFA] transition-colors whitespace-nowrap';

  return (
    <footer className="mt-16 border-t border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#14182B] text-slate-600 dark:text-slate-400">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <SimpsLogo size="sm" />
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Words worth discovering.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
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
              About the Developer
            </button>
          </nav>
        </div>

        <div className="mt-6 border-t border-[#EAE4D7] dark:border-[#242B47] pt-5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 dark:text-slate-400">
          <p>
            © 2026 SIMPS AI · Created &amp; Developed by{' '}
            <span className="font-bold text-[#141933] dark:text-white">SHARAN V</span>
          </p>
          <p className="font-editorial italic text-sm text-[#6D28D9] dark:text-[#A78BFA]">
            Find it. Understand it. See it.
          </p>
        </div>
      </div>
    </footer>
  );
};
