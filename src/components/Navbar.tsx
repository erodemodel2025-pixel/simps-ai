import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  FlaskConical,
  Menu,
  Moon,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '../shared/types';
import { playSoundCue } from '../lib/soundFeedback';
import type { AppRoute } from './Footer';
import { SimpsLogo } from './SimpsLogo';

interface NavbarProps {
  currentRoute: AppRoute;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenPreferences: () => void;
  onNavigate: (route: AppRoute) => void;
}

const NAV_LINKS: { id: AppRoute; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Discover', shortLabel: 'Discover', icon: Compass },
  { id: 'explore', label: 'Word Explorer', shortLabel: 'Explorer', icon: BookOpen },
  { id: 'assistant', label: 'Learning Assistant', shortLabel: 'Assistant', icon: Sparkles },
  { id: 'story', label: 'Story Lab', shortLabel: 'Story', icon: BookOpen },
  { id: 'wordlab', label: 'Word Lab', shortLabel: 'Lab', icon: FlaskConical },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  theme,
  onToggleTheme,
  onOpenPreferences,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDarkTheme = theme === 'dark' || theme === 'anime';

  const go = (route: AppRoute) => {
    playSoundCue('navigate');
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md text-[var(--text-primary)]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]"
          aria-label="SIMPS AI Home"
        >
          <SimpsLogo size="md" />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[var(--text-secondary)]"
        >
          {NAV_LINKS.map((item) => {
            const active = currentRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors ${
                  active
                    ? 'text-[var(--text-primary)]'
                    : 'hover:text-[var(--text-primary)]'
                }`}
              >
                <span>{item.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[var(--accent-primary)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              onToggleTheme();
            }}
            aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
          >
            {isDarkTheme ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              playSoundCue('tap');
              onOpenPreferences();
            }}
            aria-label="Customize visual theme and reading settings"
            title="Customize theme, mascots, sound & reading size"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => go('explore')}
            className="hidden sm:inline-flex items-center justify-center rounded-xl bg-[var(--accent-primary)] hover:opacity-92 px-4 py-2 text-xs font-bold text-white transition-all whitespace-nowrap shrink-0"
          >
            Explore Words
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => go(item.id)}
              className={`block w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${
                currentRoute === item.id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-primary)]'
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

export const MobileBottomNav: React.FC<{
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}> = ({ currentRoute, onNavigate }) => {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-30 lg:hidden border-t border-[var(--border-subtle)] bg-[var(--bg-glass)] backdrop-blur-md"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {NAV_LINKS.map((item) => {
          const Icon = item.icon;
          const active = currentRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playSoundCue('navigate');
                onNavigate(item.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 min-h-[52px] text-[10px] font-semibold transition-colors ${
                active
                  ? 'text-[var(--accent-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[60px]">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
