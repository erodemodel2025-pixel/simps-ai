import React, { useId } from 'react';
import { Eye, EyeOff, Minimize2 } from 'lucide-react';
import type {
  MascotCharacterId,
  MascotExpression,
  MascotPose,
} from '../shared/types';
import { useMascotVisibility } from './MascotVisibilityContext';

export type MascotAnimationState =
  | 'idle'
  | 'wave'
  | 'think'
  | 'explain'
  | 'celebrate'
  | 'confused'
  | 'encourage'
  | 'correct';

export interface MascotCharacterMeta {
  id: MascotCharacterId;
  name: string;
  role: string;
  tagline: string;
  accentHex: string;
  coatHex: string;
  trimHex: string;
  hairHex: string;
  hairStyle:
    | 'spiky_headband'
    | 'scholarly_swept'
    | 'bob_prefect'
    | 'studio_layered'
    | 'long_flowing'
    | 'braid_scholar'
    | 'messy_student';
  accessory: 'glasses' | 'headband' | 'headset' | 'scroll' | 'tamil_emblem' | 'quill' | 'backpack';
}

export const MASCOT_DIRECTORY: Record<MascotCharacterId, MascotCharacterMeta> = {
  simps_sensei: {
    id: 'simps_sensei',
    name: 'SIMPS Sensei',
    role: 'Chief Language Mentor',
    tagline: 'Patient master of word origins, clear meanings, and everyday fluency.',
    accentHex: '#6D28D9',
    coatHex: '#312E81',
    trimHex: '#FFB703',
    hairHex: '#1E1B4B',
    hairStyle: 'scholarly_swept',
    accessory: 'glasses',
  },
  word_explorer: {
    id: 'word_explorer',
    name: 'Word Explorer',
    role: 'Vocabulary Scout',
    tagline: 'Hunts for precise synonyms, nuances, and vivid expressive words.',
    accentHex: '#FF5A5F',
    coatHex: '#0F766E',
    trimHex: '#FF5A5F',
    hairHex: '#7C2D12',
    hairStyle: 'spiky_headband',
    accessory: 'headband',
  },
  grammar_guardian: {
    id: 'grammar_guardian',
    name: 'Grammar Guardian',
    role: 'Syntax & Clarity Guide',
    tagline: 'Keeps subject, verb, tense, and sentence balance crystal sharp.',
    accentHex: '#10B981',
    coatHex: '#064E3B',
    trimHex: '#34D399',
    hairHex: '#0F172A',
    hairStyle: 'bob_prefect',
    accessory: 'quill',
  },
  pronunciation_master: {
    id: 'pronunciation_master',
    name: 'Pronunciation Master',
    role: 'Speech & Stress Coach',
    tagline: 'Breaks tricky syllables, silent letters, and UK/US sounds cleanly.',
    accentHex: '#06B6D4',
    coatHex: '#0E7490',
    trimHex: '#FFB703',
    hairHex: '#312E81',
    hairStyle: 'studio_layered',
    accessory: 'headset',
  },
  story_weaver: {
    id: 'story_weaver',
    name: 'Story Weaver',
    role: 'Narrative Companion',
    tagline: 'Turns unfamiliar words into vivid multi-scene bilingual adventures.',
    accentHex: '#8B5CF6',
    coatHex: '#4C1D95',
    trimHex: '#F472B6',
    hairHex: '#5B21B6',
    hairStyle: 'long_flowing',
    accessory: 'scroll',
  },
  tamil_bridge: {
    id: 'tamil_bridge',
    name: 'Tamil Bridge',
    role: 'Bilingual Tamil–English Guide',
    tagline: 'Connects natural Tamil nuance with accurate modern English.',
    accentHex: '#D97706',
    coatHex: '#7C2D12',
    trimHex: '#FBBF24',
    hairHex: '#1C1917',
    hairStyle: 'braid_scholar',
    accessory: 'tamil_emblem',
  },
  curious_scholar: {
    id: 'curious_scholar',
    name: 'Curious Scholar',
    role: 'Co-Learner & Question Asker',
    tagline: 'Asks the smart everyday questions every student wonders about.',
    accentHex: '#2563EB',
    coatHex: '#1E3A8A',
    trimHex: '#38BDF8',
    hairHex: '#1F2937',
    hairStyle: 'messy_student',
    accessory: 'backpack',
  },
};

export interface MascotSpriteProps {
  character: MascotCharacterId;
  expression?: MascotExpression;
  pose?: MascotPose;
  animationState?: MascotAnimationState;
  className?: string;
}

function resolveStateOverrides(
  animationState: MascotAnimationState | undefined,
  expression: MascotExpression,
  pose: MascotPose
): { expr: MascotExpression; p: MascotPose; motionClass: string } {
  switch (animationState) {
    case 'wave':
      return { expr: 'happy', p: 'pointing', motionClass: 'simps-float-slow' };
    case 'think':
      return { expr: 'thinking', p: 'reading', motionClass: '' };
    case 'explain':
      return { expr: 'explaining', p: 'teaching', motionClass: '' };
    case 'celebrate':
    case 'correct':
      return { expr: 'excited', p: 'celebrating', motionClass: 'simps-float-slow' };
    case 'confused':
      return { expr: 'confused', p: 'holding_card', motionClass: '' };
    case 'encourage':
      return { expr: 'happy', p: 'holding_book', motionClass: '' };
    case 'idle':
    default:
      return { expr: expression, p: pose, motionClass: 'simps-float-slow' };
  }
}

export const MascotSprite: React.FC<MascotSpriteProps> = ({
  character,
  expression = 'happy',
  pose = 'standing',
  animationState,
  className = 'w-28 h-32',
}) => {
  const uid = useId();
  const { visibility } = useMascotVisibility();
  const meta = MASCOT_DIRECTORY[character] || MASCOT_DIRECTORY.simps_sensei;

  if (visibility === 'hidden') return null;

  const { expr, p, motionClass } = resolveStateOverrides(animationState, expression, pose);

  const browOffset =
    expr === 'thinking' || expr === 'confused'
      ? -3
      : expr === 'surprised' || expr === 'excited'
        ? -4
        : 0;

  return (
    <svg
      viewBox="0 0 180 210"
      fill="none"
      className={`select-none shrink-0 drop-shadow-sm transition-transform duration-300 ${motionClass} ${className}`}
      role="img"
      aria-label={`${meta.name} (${expr}, ${p})`}
    >
      <defs>
        <linearGradient id={`aura-${uid}`} x1="90" y1="24" x2="90" y2="195" gradientUnits="userSpaceOnUse">
          <stop stopColor={meta.accentHex} stopOpacity="0.18" />
          <stop offset="1" stopColor={meta.accentHex} stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle cx="90" cy="112" r="68" fill={`url(#aura-${uid})`} />

      {meta.hairStyle === 'long_flowing' && (
        <path
          d="M46 66C36 98 34 134 48 156L132 156C146 134 144 98 134 66C124 38 106 28 90 28C74 28 56 38 46 66Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
        />
      )}
      {meta.hairStyle === 'braid_scholar' && (
        <>
          <path
            d="M48 68C40 94 42 126 52 146H128C138 126 140 94 132 68Z"
            fill={meta.hairHex}
            stroke="#141933"
            strokeWidth="2.8"
          />
          <circle cx="52" cy="146" r="7" fill={meta.trimHex} stroke="#141933" strokeWidth="2.2" />
          <circle cx="128" cy="146" r="7" fill={meta.trimHex} stroke="#141933" strokeWidth="2.2" />
        </>
      )}

      {/* Torso / Coat */}
      <path
        d="M52 132C52 118 64 112 90 112C116 112 128 118 128 132L134 190C134 196 128 200 120 200H60C52 200 46 196 46 190L52 132Z"
        fill={meta.coatHex}
        stroke="#141933"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M74 114L90 144L106 114H74Z" fill="#FFFDF9" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M58 120L76 146M122 120L104 146" stroke={meta.trimHex} strokeWidth="4" strokeLinecap="round" />

      {(character === 'simps_sensei' || character === 'story_weaver') && (
        <path
          d="M64 114C74 124 106 124 116 114L112 129C98 136 82 136 68 129L64 114Z"
          fill={meta.trimHex}
          stroke="#141933"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      )}

      <rect x="81" y="100" width="18" height="18" rx="6" fill="#FDE2C8" stroke="#141933" strokeWidth="2.4" />
      <ellipse cx="47" cy="76" rx="6" ry="9" fill="#FCD5B5" stroke="#141933" strokeWidth="2.4" />
      <ellipse cx="133" cy="76" rx="6" ry="9" fill="#FCD5B5" stroke="#141933" strokeWidth="2.4" />

      <path
        d="M50 64C50 42 66 30 90 30C114 30 130 42 130 64C130 82 122 96 106 104C97 109 83 109 74 104C58 96 50 82 50 64Z"
        fill="#FDE7D4"
        stroke="#141933"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      <ellipse cx="63" cy="84" rx="6" ry="3.2" fill="#FF5A5F" opacity="0.24" />
      <ellipse cx="117" cy="84" rx="6" ry="3.2" fill="#FF5A5F" opacity="0.24" />

      {expr === 'happy' || expr === 'excited' ? (
        <>
          <path d="M63 72C67 65 77 65 81 72" stroke="#141933" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M99 72C103 65 113 65 117 72" stroke="#141933" strokeWidth="3.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="72" cy="72" rx="9" ry="10.5" fill="#FFFFFF" stroke="#141933" strokeWidth="2.4" />
          <ellipse
            cx={expr === 'thinking' ? 74 : 72}
            cy={expr === 'thinking' ? 70 : 73}
            rx="5.5"
            ry="7"
            fill={meta.accentHex}
          />
          <circle cx={expr === 'thinking' ? 74 : 72} cy="73" r="2.8" fill="#141933" />
          <circle cx="69.5" cy="68.5" r="2.4" fill="#FFFFFF" />
          <circle cx="75" cy="77" r="1.1" fill="#FFFFFF" />

          <ellipse cx="108" cy="72" rx="9" ry="10.5" fill="#FFFFFF" stroke="#141933" strokeWidth="2.4" />
          <ellipse
            cx={expr === 'thinking' ? 110 : 108}
            cy={expr === 'thinking' ? 70 : 73}
            rx="5.5"
            ry="7"
            fill={meta.accentHex}
          />
          <circle cx={expr === 'thinking' ? 110 : 108} cy="73" r="2.8" fill="#141933" />
          <circle cx="105.5" cy="68.5" r="2.4" fill="#FFFFFF" />
          <circle cx="111" cy="77" r="1.1" fill="#FFFFFF" />
        </>
      )}

      <path
        d={`M62 ${58 + browOffset}Q72 ${54 + browOffset} 81 ${58 + browOffset}`}
        stroke="#141933"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d={`M99 ${58 + (expr === 'confused' ? -browOffset : browOffset)}Q108 ${54 + browOffset} 118 ${58 + browOffset}`}
        stroke="#141933"
        strokeWidth="2.6"
        strokeLinecap="round"
      />

      <path d="M89 79L88 83" stroke="#141933" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />

      {expr === 'explaining' ? (
        <ellipse cx="90" cy="92" rx="5.5" ry="4.5" fill="#FF5A5F" stroke="#141933" strokeWidth="2.2" />
      ) : expr === 'surprised' ? (
        <circle cx="90" cy="93" r="4.8" fill="#FF5A5F" stroke="#141933" strokeWidth="2.2" />
      ) : expr === 'confused' ? (
        <path d="M83 93Q87 90 90 93T97 93" stroke="#141933" strokeWidth="2.4" strokeLinecap="round" />
      ) : expr === 'thinking' ? (
        <path d="M84 92Q91 91 97 89" stroke="#141933" strokeWidth="2.4" strokeLinecap="round" />
      ) : expr === 'excited' ? (
        <path d="M80 89H100C99 98 81 98 80 89Z" fill="#FF5A5F" stroke="#141933" strokeWidth="2.2" strokeLinejoin="round" />
      ) : (
        <path d="M82 90Q90 97 98 90" stroke="#141933" strokeWidth="2.6" strokeLinecap="round" />
      )}

      {meta.hairStyle === 'spiky_headband' ? (
        <path
          d="M44 64L38 44L56 48L62 24L78 40L92 18L105 40L122 25L124 47L142 43L134 65C124 52 110 50 90 50C70 50 54 54 44 64Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : meta.hairStyle === 'scholarly_swept' ? (
        <path
          d="M46 66C44 38 66 22 90 22C116 22 136 38 134 66C124 52 110 46 92 48L84 56L79 47C66 47 54 54 46 66Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : meta.hairStyle === 'bob_prefect' ? (
        <path
          d="M44 74C42 36 64 22 90 22C116 22 138 36 136 74L130 98L124 62C114 48 102 46 90 48C78 46 66 48 56 62L50 98L44 74Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : meta.hairStyle === 'studio_layered' ? (
        <path
          d="M44 66L40 42L60 44L72 24L90 38L110 22L122 44L140 42L134 66C122 50 104 48 90 52C76 48 58 50 44 66Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M46 64C46 36 66 22 90 22C114 22 134 36 134 64C122 48 108 46 95 52L90 44L82 54C68 46 56 50 46 64Z"
          fill={meta.hairHex}
          stroke="#141933"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}

      {meta.accessory === 'glasses' && (
        <g stroke="#141933" strokeWidth="2.3">
          <rect x="60" y="63" width="24" height="17" rx="6" fill="#FFFFFF" fillOpacity="0.22" />
          <rect x="96" y="63" width="24" height="17" rx="6" fill="#FFFFFF" fillOpacity="0.22" />
          <line x1="84" y1="71" x2="96" y2="71" />
        </g>
      )}
      {meta.accessory === 'headband' && (
        <g>
          <path d="M49 52Q90 44 131 52L129 60Q90 52 51 60Z" fill={meta.trimHex} stroke="#141933" strokeWidth="2.2" />
          <circle cx="90" cy="52" r="4.5" fill="#FFB703" stroke="#141933" strokeWidth="1.8" />
        </g>
      )}
      {meta.accessory === 'headset' && (
        <g>
          <path d="M43 72C42 38 64 20 90 20C116 20 138 38 137 72" stroke="#FFB703" strokeWidth="5" strokeLinecap="round" />
          <rect x="36" y="64" width="11" height="22" rx="5.5" fill="#06B6D4" stroke="#141933" strokeWidth="2.2" />
          <rect x="133" y="64" width="11" height="22" rx="5.5" fill="#06B6D4" stroke="#141933" strokeWidth="2.2" />
          <path d="M138 82Q126 94 106 94" stroke="#141933" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )}
      {meta.accessory === 'tamil_emblem' && (
        <g transform="translate(81 18)">
          <circle cx="9" cy="9" r="9" fill="#FFB703" stroke="#141933" strokeWidth="2" />
          <text x="9" y="13" textAnchor="middle" fill="#141933" fontSize="9.5" fontWeight="800">
            ழ
          </text>
        </g>
      )}

      {(p === 'reading' || p === 'holding_book') && (
        <g transform="translate(46 144)">
          <path d="M4 10C4 5 8 2 14 2H44V46H14C8 46 4 43 4 38V10Z" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
          <path d="M84 10C84 5 80 2 74 2H44V46H74C80 46 84 43 84 38V10Z" fill="#FFFDF7" stroke="#141933" strokeWidth="2.5" />
          <rect x="41" y="2" width="6" height="44" fill={meta.accentHex} />
          <line x1="13" y1="15" x2="34" y2="15" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="13" y1="24" x2="31" y2="24" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="15" x2="74" y2="15" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="54" y1="24" x2="70" y2="24" stroke={meta.accentHex} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {(p === 'teaching' || p === 'pointing') && (
        <g>
          <path d="M126 140L158 118" stroke="#FDE7D4" strokeWidth="11" strokeLinecap="round" />
          <path d="M126 140L158 118" stroke="#141933" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="159" cy="117" r="6" fill="#FDE7D4" stroke="#141933" strokeWidth="2.2" />
          <line x1="155" y1="121" x2="171" y2="96" stroke="#FFB703" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="171" cy="95" r="4" fill={meta.accentHex} />
        </g>
      )}

      {p === 'holding_card' && (
        <g transform="translate(116 128) rotate(8)">
          <rect x="0" y="0" width="46" height="34" rx="8" fill="#FFFFFF" stroke="#141933" strokeWidth="2.4" />
          <text x="23" y="22" textAnchor="middle" fill={meta.accentHex} fontSize="14" fontWeight="800">
            Aa
          </text>
        </g>
      )}

      {p === 'celebrating' && (
        <g>
          <path d="M52 138L32 106" stroke={meta.coatHex} strokeWidth="11" strokeLinecap="round" />
          <path d="M128 138L148 106" stroke={meta.coatHex} strokeWidth="11" strokeLinecap="round" />
          <circle cx="30" cy="102" r="6" fill="#FDE7D4" stroke="#141933" strokeWidth="2.2" />
          <circle cx="150" cy="102" r="6" fill="#FDE7D4" stroke="#141933" strokeWidth="2.2" />
          <path d="M28 74L31 82L39 85L31 88L28 96L25 88L17 85L25 82L28 74Z" fill="#FFB703" />
          <path d="M152 68L155 76L163 79L155 82L152 90L149 82L141 79L149 76L152 68Z" fill={meta.accentHex} />
        </g>
      )}

      {(expr === 'excited' || expr === 'surprised') && (
        <path d="M144 38L147 46L155 49L147 52L144 60L141 52L133 49L141 46L144 38Z" fill="#FFB703" />
      )}
      {expr === 'thinking' && (
        <g>
          <circle cx="144" cy="48" r="3.5" fill={meta.accentHex} opacity="0.7" />
          <circle cx="154" cy="36" r="5" fill={meta.accentHex} opacity="0.55" />
        </g>
      )}
    </svg>
  );
};

export const MascotSpeechBubble: React.FC<{
  speakerName: string;
  accentHex?: string;
  headline?: string;
  children: React.ReactNode;
  direction?: 'left' | 'right';
}> = ({ speakerName, accentHex = '#6D28D9', headline, children }) => {
  return (
    <div className="relative rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] px-5 py-4 shadow-xs">
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className="h-2 w-2 rounded-full shrink-0"
          style={{ backgroundColor: accentHex }}
          aria-hidden="true"
        />
        <span
          className="text-[11px] font-bold uppercase tracking-[0.12em]"
          style={{ color: accentHex }}
        >
          {speakerName}
        </span>
      </div>
      {headline && (
        <h3 className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug mb-1.5">
          {headline}
        </h3>
      )}
      <div className="text-sm text-[var(--text-secondary)] leading-relaxed">{children}</div>
    </div>
  );
};

export const MascotTeachingPanel: React.FC<{
  character: MascotCharacterId;
  expression?: MascotExpression;
  pose?: MascotPose;
  animationState?: MascotAnimationState;
  headline?: string;
  message: string;
  tamilNote?: string;
  actions?: React.ReactNode;
  compact?: boolean;
}> = ({
  character,
  expression = 'explaining',
  pose = 'teaching',
  animationState,
  headline,
  message,
  tamilNote,
  actions,
  compact = false,
}) => {
  const meta = MASCOT_DIRECTORY[character] || MASCOT_DIRECTORY.simps_sensei;
  const { visibility, setVisibility } = useMascotVisibility();

  if (visibility === 'hidden') {
    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-5 py-4 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: meta.accentHex }}>
            {meta.name} Note
          </span>
          <button
            type="button"
            onClick={() => setVisibility('full')}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
          >
            <Eye className="h-3 w-3" />
            <span>Show guide</span>
          </button>
        </div>
        {headline && <h3 className="font-display text-base font-bold text-[var(--text-primary)]">{headline}</h3>}
        <p className="text-sm text-[var(--text-primary)] leading-relaxed">{message}</p>
        {tamilNote && <p className="font-tamil text-sm text-[var(--text-secondary)]">{tamilNote}</p>}
        {actions && <div className="pt-1 flex flex-wrap gap-2">{actions}</div>}
      </div>
    );
  }

  return (
    <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5">
      {visibility === 'full' && (
        <div className="flex flex-col items-center shrink-0">
          <MascotSprite
            character={character}
            expression={expression}
            pose={pose}
            animationState={animationState}
            className={compact ? 'w-22 h-26' : 'w-26 h-30 sm:w-30 sm:h-34'}
          />
          <span className="mt-1 text-[11px] font-semibold text-[var(--text-muted)]">
            {meta.role}
          </span>
        </div>
      )}

      <div className="flex-1 w-full">
        <div className="relative">
          <button
            type="button"
            onClick={() => setVisibility(visibility === 'full' ? 'compact' : 'hidden')}
            title={visibility === 'full' ? 'Minimize mascot' : 'Hide mascot artwork'}
            aria-label={visibility === 'full' ? 'Minimize mascot' : 'Hide mascot artwork'}
            className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors"
          >
            {visibility === 'full' ? <Minimize2 className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            <span className="hidden sm:inline">{visibility === 'full' ? 'Compact' : 'Hide'}</span>
          </button>
          <MascotSpeechBubble speakerName={meta.name} accentHex={meta.accentHex} headline={headline}>
            <p className="text-[var(--text-primary)] text-[15px] leading-relaxed pr-12">{message}</p>
            {tamilNote && (
              <p className="font-tamil text-sm text-[var(--text-secondary)] mt-2 pt-2 border-t border-[var(--border-subtle)] leading-relaxed">
                {tamilNote}
              </p>
            )}
            {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
          </MascotSpeechBubble>
        </div>
      </div>
    </div>
  );
};
