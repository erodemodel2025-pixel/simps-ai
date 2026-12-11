import React from 'react';
import { User } from 'lucide-react';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';
import { MascotSprite } from './AnimeMascotSystem';
import type { AppRoute } from './Footer';
import { SimpsLogo } from './SimpsLogo';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-10 space-y-4">
        <AnimeEnvironmentLayer environment="discover" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <SimpsLogo size="md" showTagline />
              <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
                About SIMPS AI
              </h1>
            </div>
            <MascotSprite
              character="simps_sensei"
              animationState="wave"
              className="w-24 h-28 shrink-0 hidden sm:block"
            />
          </div>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-[65ch]">
            SIMPS AI is an intelligent bilingual English-learning and vocabulary discovery platform
            designed to help students improve vocabulary, grammar, reading comprehension, sentence
            formation, and creative writing through visual clarity.
          </p>
          <p className="font-editorial italic text-lg font-semibold text-[var(--accent-primary)] dark:text-[#C4B5FD]">
            &ldquo;There is a word for that.&rdquo; — Words worth discovering.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Vision</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            &ldquo;To make English learning easier, smarter and more accessible for every student.&rdquo;
          </p>
        </div>
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Mission</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            &ldquo;Helping students understand English, develop confidence and express their ideas
            without fear.&rdquo;
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141933] text-[#FFB703]">
            <User className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
              Founder &amp; Developer
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
              SHARAN V
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Artificial Intelligence, Education Technology &amp; Vocabulary Intelligence Systems
            </p>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)]">
            Designed &amp; Developed by SHARAN V. Special Thanks to Thinagaran Sir.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            Open Word Explorer
          </button>
        </div>
      </section>
    </div>
  );
};
