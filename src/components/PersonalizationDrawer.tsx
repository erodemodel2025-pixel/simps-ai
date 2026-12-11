import React from 'react';
import { SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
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

const THEME_OPTIONS: { id: ThemeMode; label: string; desc: string; swatch: string }[] = [
  { id: 'light', label: 'Warm Cream', desc: 'Sunlit Sakura Academy paper feel', swatch: '#FFFDF7' },
  { id: 'dark', label: 'Midnight', desc: 'Calm indigo night study environment', swatch: '#0F1221' },
  { id: 'anime', label: 'Anime Twilight', desc: 'Rich twilight violet academy glow', swatch: '#1B1838' },
  { id: 'minimal', label: 'Minimal Focus', desc: 'Distraction-free ultra crisp reading', swatch: '#FAFAF9' },
];

const ACCENT_OPTIONS: { id: AccentPreference; label: string; hex: string }[] = [
  { id: 'violet', label: 'Violet', hex: '#6D28D9' },
  { id: 'coral', label: 'Coral', hex: '#FF5A5F' },
  { id: 'cyan', label: 'Cyan', hex: '#0891B2' },
  { id: 'pink', label: 'Pink', hex: '#DB2777' },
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
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="SIMPS AI Visual & Reading Preferences"
    >
      <div className="h-full w-full max-w-md overflow-y-auto border-l border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 text-[var(--text-primary)] shadow-2xl space-y-7">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" />
            <h2 className="font-display text-lg font-bold">Universe Preferences</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 1. Theme Selector */}
        <section className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Atmosphere Theme
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {THEME_OPTIONS.map((opt) => {
              const active = prefs.theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playSoundCue('tap');
                    onUpdatePrefs({ theme: opt.id });
                  }}
                  className={`rounded-2xl border p-3 text-left transition-all ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-[var(--accent-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full border border-slate-400/40 shrink-0"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="font-display text-sm font-bold">{opt.label}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)] leading-snug">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2. Accent Color */}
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
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold flex flex-col items-center gap-1.5 transition-colors ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: acc.hex }} />
                  <span>{acc.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Mascot Companions */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Anime Companions
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'full', label: 'Full Guides' },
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
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                  (prefs.mascotVisibility || 'full') === m.id
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </section>

        {/* 4. Animation Intensity */}
        <section className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Motion &amp; Particles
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
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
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
                className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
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

        {/* 6. Sound Effects & Volume */}
        <section className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Subtle Interface Chimes
              </h3>
              <p className="text-[11px] text-[var(--text-muted)]">
                Optional gentle acoustic feedback on taps &amp; milestones
              </p>
            </div>
            <button
              type="button"
              onClick={() => onUpdatePrefs({ soundEnabled: !prefs.soundEnabled })}
              aria-pressed={Boolean(prefs.soundEnabled)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border ${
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
