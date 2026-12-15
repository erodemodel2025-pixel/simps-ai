import React from 'react';
import { Check, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import type {
  AccentPreference,
  AnimationIntensity,
  FontScale,
  MascotVisibility,
  ThemeMode,
  UserPreferences,
} from '../shared/types';
import { playSoundCue } from '../lib/soundFeedback';

interface PersonalizationDrawerProps {
  open: boolean;
  prefs: UserPreferences;
  onClose: () => void;
  onUpdatePrefs: (patch: Partial<UserPreferences>) => void;
}

const THEME_SYSTEMS: {
  id: ThemeMode;
  label: string;
  tagline: string;
  desc: string;
  previewBg: string;
  previewSurface: string;
  previewBorder: string;
  previewText: string;
  previewAccent: string;
  previewFontClass: string;
  previewRadiusClass: string;
}[] = [
  {
    id: 'oxford',
    label: 'Oxford Editorial',
    tagline: 'Ivory · Fraunces Optical Serif · Editorial Rules',
    desc: 'Warm manuscript paper, sculptural Fraunces serif headwords, and refined purple editorial accents.',
    previewBg: '#FAF7F0',
    previewSurface: '#FFFDF9',
    previewBorder: '#DFD6C5',
    previewText: '#191615',
    previewAccent: '#5B21B6',
    previewFontClass: 'font-editorial font-bold',
    previewRadiusClass: 'rounded-md',
  },
  {
    id: 'neon',
    label: 'Neon Intelligence',
    tagline: 'Obsidian · Syne Geometric Display · Electric Violet',
    desc: 'Deep charcoal dark surfaces, wide architectural Syne headlines, and precision audio styling.',
    previewBg: '#0B0D14',
    previewSurface: '#131725',
    previewBorder: '#242B45',
    previewText: '#F3F5FD',
    previewAccent: '#8B5CF6',
    previewFontClass: 'font-syne font-extrabold',
    previewRadiusClass: 'rounded-lg',
  },
  {
    id: 'swiss',
    label: 'Swiss Minimal',
    tagline: 'Pure White · Bricolage Grotesque · Hairline Grid',
    desc: 'Clean white canvas, expressive Bricolage Grotesque typography, and crisp tabular alignment.',
    previewBg: '#FFFFFF',
    previewSurface: '#F4F4F5',
    previewBorder: '#D4D4D8',
    previewText: '#09090B',
    previewAccent: '#4338CA',
    previewFontClass: 'font-bricolage font-extrabold tracking-tight',
    previewRadiusClass: 'rounded-xs',
  },
];

const ACCENT_OPTIONS: { id: AccentPreference; label: string; hex: string }[] = [
  { id: 'violet', label: 'Violet', hex: '#6D28D9' },
  { id: 'coral', label: 'Coral', hex: '#DC2626' },
  { id: 'cyan', label: 'Teal / Cyan', hex: '#0891B2' },
  { id: 'pink', label: 'Rose', hex: '#DB2777' },
];

export const PersonalizationDrawer: React.FC<PersonalizationDrawerProps> = ({
  open,
  prefs,
  onClose,
  onUpdatePrefs,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="SIMPS AI Theme and Reading Settings"
    >
      <div className="h-full w-full max-w-md overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-[var(--text-primary)] shadow-2xl space-y-7">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-display text-lg font-bold">Theme &amp; Platform Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="theme-control inline-flex h-9 w-9 items-center justify-center border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 1. Three Design Systems with Live Visual Preview */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Design System Theme
            </h3>
            <span className="text-[11px] font-medium text-[var(--text-muted)]">
              Instant live switching
            </span>
          </div>

          <div className="space-y-3">
            {THEME_SYSTEMS.map((opt) => {
              const active = prefs.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playSoundCue('tap');
                    onUpdatePrefs({ theme: opt.id });
                  }}
                  aria-pressed={active}
                  className={`theme-control w-full border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20 bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  {/* Live Miniature UI Card Preview */}
                  <div
                    className={`mb-3 border p-3 ${opt.previewRadiusClass}`}
                    style={{
                      backgroundColor: opt.previewBg,
                      borderColor: opt.previewBorder,
                      color: opt.previewText,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className={`text-base leading-none ${opt.previewFontClass}`}>
                          eloquent
                        </div>
                        <div className="mt-1 font-mono text-[10px] opacity-75">
                          /ˈɛləkwənt/ · adjective
                        </div>
                      </div>
                      <span
                        className={`inline-flex h-6 items-center px-2 text-[10px] font-bold text-white ${opt.previewRadiusClass}`}
                        style={{ backgroundColor: opt.previewAccent }}
                      >
                        {opt.id === 'neon' ? 'Audio HD' : 'Listen'}
                      </span>
                    </div>
                    <div
                      className="mt-2 border-t pt-1.5 text-[10px] leading-snug opacity-85"
                      style={{ borderColor: opt.previewBorder }}
                    >
                      Fluent or persuasive in speaking and writing.
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-display text-sm font-bold flex items-center gap-2">
                        <span>{opt.label}</span>
                        {active && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)]">
                            <Check className="h-3 w-3" />
                            <span>Selected</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-semibold text-[var(--accent-primary)] mt-0.5">
                        {opt.tagline}
                      </p>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Accent Highlight */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Accent Highlight
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {ACCENT_OPTIONS.map((acc) => {
              const active = (prefs.accentPreference || 'violet') === acc.id;
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => {
                    playSoundCue('tap');
                    onUpdatePrefs({ accentPreference: acc.id });
                  }}
                  className={`theme-control border px-2 py-2 text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="h-4 w-4 rounded-xs" style={{ backgroundColor: acc.hex }} />
                  <span>{acc.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Mascot Companions */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Studio Mascots
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'full', label: 'Full' },
                { id: 'compact', label: 'Compact' },
                { id: 'hidden', label: 'Hidden' },
              ] as { id: MascotVisibility; label: string }[]
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  playSoundCue('tap');
                  onUpdatePrefs({ mascotVisibility: m.id });
                }}
                className={`theme-control border py-2 text-xs font-semibold transition-colors ${
                  (prefs.mascotVisibility || 'compact') === m.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* 4. Motion Intensity */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Motion &amp; Transitions
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'rich', label: 'Smooth' },
                { id: 'reduced', label: 'Calm' },
                { id: 'off', label: 'Off' },
              ] as { id: AnimationIntensity; label: string }[]
            ).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdatePrefs({ animationIntensity: a.id })}
                className={`theme-control border py-2 text-xs font-semibold transition-colors ${
                  (prefs.animationIntensity || 'rich') === a.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </section>

        {/* 5. Reading Font Size */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Reading Comfort Size
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'compact', label: 'Compact' },
                { id: 'standard', label: 'Standard' },
                { id: 'large', label: 'Large' },
              ] as { id: FontScale; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onUpdatePrefs({ fontScale: f.id })}
                className={`theme-control border py-2 text-xs font-semibold transition-colors ${
                  (prefs.fontScale || 'standard') === f.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </section>

        {/* 6. Sound Effects */}
        <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Interface Chimes
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Optional gentle acoustic feedback on clicks
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
              aria-pressed={Boolean(prefs.soundEnabled)}
              className={`theme-control inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border ${
                prefs.soundEnabled
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
              }`}
            >
              {prefs.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              <span>{prefs.soundEnabled ? 'On' : 'Quiet'}</span>
            </button>
          </div>

          {prefs.soundEnabled && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--text-muted)]">Volume</span>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                value={prefs.soundVolume ?? 0.45}
                onChange={(e) => onUpdatePrefs({ soundVolume: Number(e.target.value) })}
                aria-label="Interface chime volume"
                className="flex-1 accent-[var(--accent-primary)]"
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
