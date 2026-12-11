import React from 'react';
import type { VisualSceneConcept } from '../shared/types';

interface ConceptualVisualCardProps {
  motif?: VisualSceneConcept['motif'];
  accentColor?: string;
  title: string;
}

export const ConceptualVisualCard: React.FC<ConceptualVisualCardProps> = ({
  motif = 'idea',
  title,
}) => {
  const paletteByMotif: Record<
    VisualSceneConcept['motif'],
    { bg: string; primary: string; secondary: string; highlight: string }
  > = {
    laughter: { bg: '#FFF8E1', primary: '#6D28D9', secondary: '#FFB703', highlight: '#10B981' },
    focus: { bg: '#EFF6FF', primary: '#06B6D4', secondary: '#141933', highlight: '#10B981' },
    kindness: { bg: '#ECFDF5', primary: '#10B981', secondary: '#6D28D9', highlight: '#FFB703' },
    strength: { bg: '#F5F3FF', primary: '#6D28D9', secondary: '#FF5A5F', highlight: '#FFB703' },
    balance: { bg: '#ECFEFF', primary: '#06B6D4', secondary: '#10B981', highlight: '#6D28D9' },
    motion: { bg: '#ECFEFF', primary: '#6D28D9', secondary: '#10B981', highlight: '#FFB703' },
    light: { bg: '#FFFBEB', primary: '#FFB703', secondary: '#6D28D9', highlight: '#06B6D4' },
    growth: { bg: '#ECFDF5', primary: '#10B981', secondary: '#06B6D4', highlight: '#FFB703' },
    communication: { bg: '#F5F3FF', primary: '#6D28D9', secondary: '#10B981', highlight: '#FF5A5F' },
    idea: { bg: '#F5F3FF', primary: '#6D28D9', secondary: '#FFB703', highlight: '#06B6D4' },
  };

  const p = paletteByMotif[motif] || paletteByMotif.idea;

  return (
    <div
      className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-[#EAE4D7] dark:border-[#242B47]"
      style={{ backgroundColor: p.bg }}
      aria-label={`Visual illustration for ${title}`}
    >
      <svg viewBox="0 0 320 180" className="h-full w-full" fill="none" aria-hidden="true">
        <circle cx="60" cy="40" r="38" fill={p.secondary} fillOpacity="0.14" />
        <circle cx="265" cy="145" r="46" fill={p.highlight} fillOpacity="0.16" />

        {motif === 'laughter' && (
          <g>
            <circle cx="132" cy="90" r="34" fill={p.primary} fillOpacity="0.18" stroke={p.primary} strokeWidth="2.5" />
            <path d="M119 84C121 80 125 80 127 84" stroke="#18213B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M137 84C139 80 143 80 145 84" stroke="#18213B" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M118 96C123 108 141 108 146 96Z" fill={p.secondary} stroke="#18213B" strokeWidth="2" />
            <circle cx="195" cy="96" r="28" fill={p.highlight} fillOpacity="0.22" stroke={p.highlight} strokeWidth="2.5" />
            <path d="M184 91C186 88 189 88 191 91" stroke="#18213B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M199 91C201 88 204 88 206 91" stroke="#18213B" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M184 101C188 110 202 110 206 101" stroke="#18213B" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M158 46L164 56M172 42L173 54M145 52L153 60" stroke={p.primary} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {motif === 'focus' && (
          <g>
            <circle cx="160" cy="90" r="52" stroke={p.primary} strokeWidth="2.5" strokeDasharray="6 6" />
            <circle cx="160" cy="90" r="34" stroke={p.secondary} strokeWidth="2.5" />
            <circle cx="160" cy="90" r="14" fill={p.highlight} />
            <path d="M92 90H118M202 90H228M160 22V48M160 132V158" stroke={p.primary} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {motif === 'balance' && (
          <g>
            <path d="M160 40V140M126 140H194" stroke="#18213B" strokeWidth="3" strokeLinecap="round" />
            <path d="M94 68L226 56" stroke={p.primary} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="106" cy="100" r="20" fill={p.secondary} fillOpacity="0.25" stroke={p.secondary} strokeWidth="2.5" />
            <circle cx="214" cy="90" r="20" fill={p.highlight} fillOpacity="0.25" stroke={p.highlight} strokeWidth="2.5" />
            <path d="M94 68L106 80M226 56L214 70" stroke="#18213B" strokeWidth="2" />
          </g>
        )}

        {motif === 'growth' && (
          <g>
            <path d="M90 136H230" stroke="#18213B" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="106" y="104" width="24" height="32" rx="6" fill={p.secondary} fillOpacity="0.4" />
            <rect x="148" y="80" width="24" height="56" rx="6" fill={p.primary} fillOpacity="0.65" />
            <rect x="190" y="52" width="24" height="84" rx="6" fill={p.primary} />
            <path d="M104 88L160 62L214 34" stroke={p.highlight} strokeWidth="3" strokeLinecap="round" />
            <circle cx="214" cy="34" r="6" fill={p.highlight} />
          </g>
        )}

        {(motif === 'kindness' || motif === 'strength' || motif === 'motion' || motif === 'light' || motif === 'communication' || motif === 'idea') && (
          <g>
            <rect x="92" y="48" width="136" height="84" rx="16" fill="white" stroke={p.primary} strokeWidth="2.5" />
            <path d="M116 78H204M116 96H182" stroke="#18213B" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
            <circle cx="128" cy="114" r="8" fill={p.highlight} />
            <circle cx="150" cy="114" r="8" fill={p.secondary} />
            <path d="M214 34L217 42L225 45L217 48L214 56L211 48L203 45L211 42L214 34Z" fill={p.secondary} />
          </g>
        )}
      </svg>
    </div>
  );
};
