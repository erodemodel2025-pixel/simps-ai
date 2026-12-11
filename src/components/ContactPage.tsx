import React from 'react';
import { Mail, ShieldCheck, User } from 'lucide-react';
import type { AppRoute } from './Footer';

interface ContactPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onNavigate }) => {
  const configuredEmail =
    typeof import.meta.env.VITE_CONTACT_EMAIL === 'string'
      ? import.meta.env.VITE_CONTACT_EMAIL.trim()
      : '';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-3xl border border-[#EAE4D7] dark:border-[#242B47] bg-white dark:bg-[#171C31] p-6 sm:p-10 space-y-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6D28D9] dark:text-[#A78BFA]">
          <Mail className="h-4 w-4" />
          <span>Official Project Contact</span>
        </div>
        <h1 className="font-display text-3xl font-extrabold text-[#141933] dark:text-white">
          Contact
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          SPECIAL THANKS TO THINAGARAN SIR...
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#EAE4D7] dark:border-[#242B47] bg-[#FFFDF7] dark:bg-[#0F1221] p-5 space-y-2">
            <div className="flex items-center gap-2 text-[#141933] dark:text-white font-semibold text-sm">
              <User className="h-4 w-4 text-[#6D28D9] dark:text-[#A78BFA]" />
              <span>Founder &amp; Developer</span>
            </div>
            <p className="font-display text-xl font-extrabold text-[#141933] dark:text-white">SHARAN V</p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Artificial Intelligence, Education Technology &amp; Software Engineering
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EAE4D7] dark:border-[#242B47] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="rounded-xl bg-[#6D28D9] px-4 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6]"
          >
            About SIMPS AI
          </button>
        </div>
      </section>
    </div>
  );
};
