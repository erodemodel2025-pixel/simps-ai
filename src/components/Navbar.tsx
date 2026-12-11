import React, { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../shared/types';
import type { AppRoute } from './Footer';
import { SimpsLogo } from './SimpsLogo';

interface NavbarProps {
  currentRoute: AppRoute;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  theme,
  onToggleTheme,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks: { id: AppRoute; label: string }[] = [
    { id: 'home', label: 'Discover' },
    { id: 'explore', label: 'Word Explorer' },
    { id: 'assistant', label: 'Learning Assistant' },
    { id: 'story', label: 'Story Lab' },
    { id: 'wordlab', label: 'Word Lab' },
  ];

  const go = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7]/92 dark:bg-[#0F1221]/92 backdrop-blur-md text-[#141933] dark:text-slate-100">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-[#6D28D9]"
          aria-label="SIMPS AI Home"
        >
          <SimpsLogo size="md" />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-300"
        >
          {navLinks.map((item) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'border-[#6D28D9] dark:border-[#A78BFA] text-[#141933] dark:text-white'
                    : 'border-transparent hover:text-[#141933] dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] text-[#141933] dark:text-slate-200 hover:border-[#6D28D9] transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => go('explore')}
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] px-4 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0"
          >
            Explore Words
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] text-[#141933] dark:text-slate-100"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] px-4 py-3 space-y-1">
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                currentRoute === item.id
                  ? 'bg-[#EDE9FE] dark:bg-[#6D28D9]/25 text-[#6D28D9] dark:text-[#A78BFA]'
                  : 'text-[#141933] dark:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
