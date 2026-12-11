import React, { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';

interface PrivacyPageProps {
  onClearAllData: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onClearAllData }) => {
  const [cleared, setCleared] = useState(false);

  const handleClear = () => {
    onClearAllData();
    setCleared(true);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-10">
        <AnimeEnvironmentLayer environment="discover" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-[var(--accent-primary)] dark:text-[#C4B5FD] mb-4">
            <ShieldCheck className="h-6 w-6" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Privacy &amp; Safety
            </h1>
          </div>

          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
            SIMPS AI is built for students, writers, and language explorers with privacy-first defaults.
          </p>

          <div className="mt-6 space-y-4 text-sm text-[var(--text-secondary)] leading-relaxed">
            <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
              <h2 className="font-semibold text-[var(--text-primary)]">No Unnecessary Personal Details</h2>
              <p className="mt-1 text-[var(--text-muted)]">
                You do not need an account, phone number, email address, or personal identifier to
                discover words, explore Tamil meanings, or practice writing.
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
              <h2 className="font-semibold text-[var(--text-primary)]">
                Local Preferences, Learning Profile &amp; Spaced Review
              </h2>
              <p className="mt-1 text-[var(--text-muted)]">
                Your theme setting, learning level, adaptive preferences, spaced review dates, and Reverse
                Dictionary notes stay strictly inside your own browser. You can turn off study tracking
                in the Learning Assistant or clear all saved records here immediately.
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
              <h2 className="font-semibold text-[var(--text-primary)]">Consent-Only Pronunciation Practice</h2>
              <p className="mt-1 text-[var(--text-muted)]">
                Microphone pronunciation checks only run when you explicitly click the Speak button.
                Audio is evaluated locally by your browser speech engine and is never recorded or stored.
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--bg-subtle)] p-4 border border-[var(--border-subtle)]">
              <h2 className="font-semibold text-[var(--text-primary)]">Server Protection</h2>
              <p className="mt-1 text-[var(--text-muted)]">
                All dictionary queries, image requests, and AI prompts run through rate-limited,
                input-validated server endpoints with strict URL verification.
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-[var(--border-subtle)] pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Manage Your Local Browser Data
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Permanently erase recent searches, theme preferences, and saved clue notes from this device.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300/60 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-200 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear Local Data</span>
            </button>
          </div>

          {cleared && (
            <p role="status" className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-300">
              Your local exploration history and saved clue notes have been cleared.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
