import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search, User } from 'lucide-react';
import {
  FEATURE_CATALOGUE_2000,
  getFeatureCatalogueSummary,
  type FeatureCatalogueStatus,
} from '../data/featureCatalogue';
import { AnimeEnvironmentLayer } from './AnimeEnvironments';
import { MascotSprite } from './AnimeMascotSystem';
import type { AppRoute } from './Footer';
import { SimpsLogo } from './SimpsLogo';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

const STATUS_BADGE_STYLES: Record<FeatureCatalogueStatus, string> = {
  VERIFIED: 'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60',
  IMPLEMENTED: 'text-[var(--accent-primary)] border-[var(--accent-primary)]/40',
  'NOT STARTED': 'text-[var(--text-muted)] border-[var(--border-subtle)]',
  BLOCKED: 'text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800/60',
};

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [indexOpen, setIndexOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FeatureCatalogueStatus>('ALL');

  const summary = useMemo(() => getFeatureCatalogueSummary(), []);

  const filteredSpecs = useMemo(() => {
    if (!indexOpen) return [];
    const q = filterText.trim().toLowerCase();
    return FEATURE_CATALOGUE_2000.filter((spec) => {
      if (statusFilter !== 'ALL' && spec.status !== statusFilter) return false;
      if (!q) return true;
      return (
        spec.name.toLowerCase().includes(q) ||
        spec.category.toLowerCase().includes(q) ||
        spec.id.toLowerCase().includes(q) ||
        spec.description.toLowerCase().includes(q)
      );
    }).slice(0, 40);
  }, [indexOpen, filterText, statusFilter]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="relative overflow-hidden theme-surface-card p-6 sm:p-10 space-y-4">
        <AnimeEnvironmentLayer environment="discover" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <SimpsLogo size="md" showTagline />
              <h1 className="theme-hero-word text-3xl font-extrabold text-[var(--text-primary)]">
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
          <p className="font-editorial italic text-lg font-semibold text-[var(--accent-primary)]">
            &ldquo;There is a word for that.&rdquo; — Words worth discovering.
          </p>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="theme-surface-card p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Vision</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            &ldquo;To make English learning easier, smarter and more accessible for every student.&rdquo;
          </p>
        </div>
        <div className="theme-surface-card p-6">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">Mission</h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
            &ldquo;Helping students understand English, develop confidence and express their ideas
            without fear.&rdquo;
          </p>
        </div>
      </section>

      <section className="theme-surface-card p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="theme-control flex h-14 w-14 shrink-0 items-center justify-center bg-[var(--accent-primary)] text-white">
            <User className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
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
            className="theme-control bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            Open Word Explorer
          </button>
        </div>
      </section>

      {/* Collapsible 2,000-Feature Platform Capability Index */}
      <section className="theme-surface-card overflow-hidden">
        <button
          type="button"
          onClick={() => setIndexOpen((prev) => !prev)}
          aria-expanded={indexOpen}
          className="flex w-full items-center justify-between gap-4 p-6 text-left hover:bg-[var(--bg-subtle)] transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
              Platform Capability Blueprint
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              {summary.total.toLocaleString()} English Learning Specifications
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {summary.byStatus.VERIFIED.toLocaleString()} verified ·{' '}
              {summary.byStatus.IMPLEMENTED.toLocaleString()} implemented ·{' '}
              {summary.byStatus['NOT STARTED'].toLocaleString()} planned ·{' '}
              {summary.byStatus.BLOCKED} requiring external API licenses
            </p>
          </div>
          {indexOpen ? (
            <ChevronUp className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          )}
        </button>

        {indexOpen && (
          <div className="border-t border-[var(--border-subtle)] p-6 space-y-5 bg-[var(--bg-subtle)]">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder="Filter specifications by skill, category, or ID..."
                  aria-label="Filter platform feature specifications"
                  className="theme-control w-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] pl-8 pr-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | FeatureCatalogueStatus)}
                aria-label="Filter specifications by status"
                className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              >
                <option value="ALL">All Statuses ({summary.total})</option>
                <option value="VERIFIED">Verified ({summary.byStatus.VERIFIED})</option>
                <option value="IMPLEMENTED">Implemented ({summary.byStatus.IMPLEMENTED})</option>
                <option value="NOT STARTED">Planned ({summary.byStatus['NOT STARTED']})</option>
                <option value="BLOCKED">Blocked by External Key ({summary.byStatus.BLOCKED})</option>
              </select>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              {Object.entries(summary.byCategory).map(([cat, counts]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterText(cat)}
                  className="theme-control flex items-center justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-left text-xs hover:border-[var(--accent-primary)] transition-colors"
                >
                  <span className="font-semibold text-[var(--text-primary)] truncate">{cat}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    {counts.verified + counts.implemented}/{counts.total}
                  </span>
                </button>
              ))}
            </div>

            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {filteredSpecs.map((spec) => (
                <article
                  key={spec.id}
                  className="theme-control border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[10px] text-[var(--text-muted)] mr-2">
                        {spec.id}
                      </span>
                      <span className="text-xs font-bold text-[var(--text-primary)]">{spec.name}</span>
                    </div>
                    <span
                      className={`border px-2 py-0.5 text-[10px] font-bold shrink-0 ${STATUS_BADGE_STYLES[spec.status]}`}
                    >
                      {spec.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">{spec.description}</p>
                  <p className="text-[10px] text-[var(--text-muted)]">
                    {spec.category} · {spec.userAccess} · API: {spec.backendApi}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
