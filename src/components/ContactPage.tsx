import React from 'react';
import { Mail, User } from 'lucide-react';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';
import type { AppRoute } from './Footer';

interface ContactPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-10 space-y-4">
        <AnimeEnvironmentLayer environment="discover" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#C4B5FD]">
            <Mail className="h-4 w-4" />
            <span>Official Project Contact</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
            Contact
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
            Special thanks to Thinagaran Sir for guidance and encouragement.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5 space-y-2">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-semibold text-sm">
                <User className="h-4 w-4 text-[var(--accent-primary)] dark:text-[#C4B5FD]" />
                <span>Founder &amp; Developer</span>
              </div>
              <p className="font-display text-xl font-extrabold text-[var(--text-primary)]">SHARAN V</p>
              <p className="text-xs text-[var(--text-muted)]">
                Artificial Intelligence, Education Technology &amp; Software Engineering
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              About SIMPS AI
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
