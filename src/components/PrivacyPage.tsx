import React, { useState } from 'react';
import { ShieldCheck, Trash2 } from 'lucide-react';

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
      <div className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-10">
        <div className="flex items-center gap-3 text-[#6D28D9] dark:text-[#A78BFA] mb-4">
          <ShieldCheck className="h-6 w-6" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141933] dark:text-white">
            Privacy &amp; Safety
          </h1>
        </div>

        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          SIMPS AI is built for students, writers, and language explorers with privacy-first defaults.
        </p>

        <div className="mt-6 space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <div className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] p-4 border border-[#EAE4D7] dark:border-[#242B47]">
            <h2 className="font-semibold text-[#141933] dark:text-white">No Unnecessary Personal Details</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              You do not need an account, phone number, email address, or personal identifier to
              discover words, explore Tamil meanings, or practice writing.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] p-4 border border-[#EAE4D7] dark:border-[#242B47]">
            <h2 className="font-semibold text-[#141933] dark:text-white">Local Preferences, Learning Profile &amp; Spaced Review</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Your theme setting, learning level, adaptive preferences, spaced review dates, and Reverse
              Dictionary notes stay strictly inside your own browser. You can turn off study tracking
              in the Learning Assistant or clear all saved records here immediately.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] p-4 border border-[#EAE4D7] dark:border-[#242B47]">
            <h2 className="font-semibold text-[#141933] dark:text-white">Consent-Only Pronunciation Practice</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Microphone pronunciation checks only run when you explicitly click the Speak button.
              Audio is evaluated locally by your browser speech engine and is never recorded or stored.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFDF7] dark:bg-[#0F1221] p-4 border border-[#EAE4D7] dark:border-[#242B47]">
            <h2 className="font-semibold text-[#141933] dark:text-white">Server Protection</h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              All dictionary queries, image requests, and AI prompts run through rate-limited,
              input-validated server endpoints with strict URL verification.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-[#EAE4D7] dark:border-[#242B47] pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#141933] dark:text-white">
              Manage Your Local Browser Data
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Permanently erase recent searches, theme preferences, and saved clue notes from this device.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear Local Data</span>
          </button>
        </div>

        {cleared && (
          <p role="status" className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            Your local exploration history and saved clue notes have been cleared.
          </p>
        )}
      </div>
    </div>
  );
};
