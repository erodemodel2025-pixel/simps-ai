import React from 'react';
import { User } from 'lucide-react';
import type { AppRoute } from './Footer';
import { SimpsLogo } from './SimpsLogo';
import { OwlMascotSVG } from './SimpsMascots';

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-10 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-3">
            <SimpsLogo size="md" showTagline />
            <h1 className="font-display text-3xl font-extrabold text-[#141933] dark:text-white">
              About SIMPS AI
            </h1>
          </div>
          <OwlMascotSVG className="w-20 h-20 shrink-0 hidden sm:block" mood="happy" />
        </div>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          SIMPS AI is an intelligent bilingual English-learning and vocabulary discovery platform
          designed to help students improve vocabulary, grammar, reading comprehension, sentence
          formation, and creative writing through visual clarity.
        </p>
        <p className="font-editorial italic text-lg font-semibold text-[#6D28D9] dark:text-[#A78BFA]">
          &ldquo;There is a word for that.&rdquo; — Words worth discovering.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6">
          <h2 className="font-display text-lg font-bold text-[#141933] dark:text-white">Vision</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            &ldquo;To make English learning easier, smarter and more accessible for every student.&rdquo;
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6">
          <h2 className="font-display text-lg font-bold text-[#141933] dark:text-white">Mission</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            &ldquo;Helping students understand English, develop confidence and express their ideas
            without fear.&rdquo;
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#141933] dark:bg-[#0F1221] text-[#FFB703]">
            <User className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
              Founder &amp; Developer
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#141933] dark:text-white">
              SHARAN V
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Artificial Intelligence, Education Technology &amp; Vocabulary Intelligence Systems
            </p>
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-[#EAE4D7] dark:border-[#242B47] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Designed &amp; Developed by SHARAN V.    And A Very        Special Thanks To Thinagaran Sir...
          </span>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            Open Word Explorer
          </button>
        </div>
      </section>
    </div>
  );
};
