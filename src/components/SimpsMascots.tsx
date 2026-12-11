import React, { useId } from 'react';

interface MascotProps {
  className?: string;
  mood?: 'curious' | 'happy' | 'thinking' | 'celebrate';
}

export const OwlMascotSVG: React.FC<MascotProps> = ({ className = 'w-28 h-28', mood = 'curious' }) => {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      className={className}
      role="img"
      aria-label="SIMPS AI owl mascot holding a tiny dictionary"
    >
      <circle cx="90" cy="96" r="74" fill="#EDE9FE" opacity="0.65" />
      {/* Feet */}
      <path d="M68 150L62 158M68 150V159M68 150L74 158" stroke="#FFB703" strokeWidth="4" strokeLinecap="round" />
      <path d="M112 150L106 158M112 150V159M112 150L118 158" stroke="#FFB703" strokeWidth="4" strokeLinecap="round" />
      {/* Body */}
      <ellipse cx="90" cy="104" rx="46" ry="48" fill={`url(#${gradId})`} stroke="#141933" strokeWidth="3" />
      {/* Ear tufts */}
      <path d="M52 68L40 44L68 58" fill="#6D28D9" stroke="#141933" strokeWidth="3" strokeLinejoin="round" />
      <path d="M128 68L140 44L112 58" fill="#6D28D9" stroke="#141933" strokeWidth="3" strokeLinejoin="round" />
      {/* Belly patch */}
      <ellipse cx="90" cy="118" rx="28" ry="26" fill="#FFFDF7" />
      <path d="M78 112Q90 118 102 112" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M76 124Q90 130 104 124" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
      {/* Wings */}
      <path
        d="M44 96C30 104 30 128 46 134C52 122 52 108 44 96Z"
        fill="#5B21B6"
        stroke="#141933"
        strokeWidth="3"
      />
      <path
        d="M136 96C150 104 150 128 134 134C128 122 128 108 136 96Z"
        fill="#5B21B6"
        stroke="#141933"
        strokeWidth="3"
      />
      {/* Glasses & Eyes */}
      <circle cx="72" cy="82" r="17" fill="#FFFFFF" stroke="#141933" strokeWidth="3" />
      <circle cx="108" cy="82" r="17" fill="#FFFFFF" stroke="#141933" strokeWidth="3" />
      <line x1="89" y1="82" x2="91" y2="82" stroke="#141933" strokeWidth="3" />
      <circle cx={mood === 'thinking' ? 75 : 73} cy={mood === 'thinking' ? 79 : 82} r="7" fill="#141933" />
      <circle cx={mood === 'thinking' ? 111 : 109} cy={mood === 'thinking' ? 79 : 82} r="7" fill="#141933" />
      <circle cx="76" cy="79" r="2.5" fill="#FFFFFF" />
      <circle cx="112" cy="79" r="2.5" fill="#FFFFFF" />
      {/* Beak */}
      <path d="M84 91H96L90 101L84 91Z" fill="#FFB703" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Tiny sparkling book */}
      <g transform="translate(114 114) rotate(8)">
        <rect x="0" y="0" width="32" height="24" rx="5" fill="#06B6D4" stroke="#141933" strokeWidth="2.5" />
        <line x1="16" y1="2" x2="16" y2="22" stroke="#141933" strokeWidth="2" />
        <line x1="5" y1="8" x2="12" y2="8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="8" x2="27" y2="8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      </g>
      {/* Spark */}
      <path d="M144 38L147 46L155 49L147 52L144 60L141 52L133 49L141 46L144 38Z" fill="#FFB703" />
      <defs>
        <linearGradient id={gradId} x1="44" y1="56" x2="136" y2="152" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7C3AED" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
      </defs>
    </svg>
  );
};

export const BookBuddySVG: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    className={className}
    role="img"
    aria-label="Smiling open book mascot character"
  >
    <circle cx="80" cy="84" r="64" fill="#FEF3C7" opacity="0.7" />
    {/* Book cover */}
    <rect x="26" y="42" width="108" height="78" rx="14" fill="#FF5A5F" stroke="#141933" strokeWidth="3" />
    {/* Pages */}
    <path
      d="M34 48C34 40 42 36 52 36H78V112H48C39 112 34 107 34 100V48Z"
      fill="#FFFFFF"
      stroke="#141933"
      strokeWidth="2.5"
    />
    <path
      d="M126 48C126 40 118 36 108 36H82V112H112C121 112 126 107 126 100V48Z"
      fill="#FFFDF7"
      stroke="#141933"
      strokeWidth="2.5"
    />
    <rect x="76" y="36" width="8" height="76" rx="3" fill="#6D28D9" />
    {/* Cute face across pages */}
    <circle cx="56" cy="68" r="4" fill="#141933" />
    <circle cx="104" cy="68" r="4" fill="#141933" />
    <circle cx="51" cy="76" r="4" fill="#FF5A5F" opacity="0.35" />
    <circle cx="109" cy="76" r="4" fill="#FF5A5F" opacity="0.35" />
    <path d="M72 80Q80 88 88 80" stroke="#141933" strokeWidth="3" strokeLinecap="round" />
    {/* Little Bookmark Ribbon */}
    <path d="M96 112V134L103 127L110 134V112" fill="#FFB703" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
    {/* Decorative lines */}
    <line x1="44" y1="92" x2="66" y2="92" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
    <line x1="94" y1="92" x2="116" y2="92" stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

export const CloudThinkerSVG: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    className={className}
    role="img"
    aria-label="Thought-cloud mascot holding glowing idea sparks"
  >
    <circle cx="80" cy="80" r="62" fill="#CFFAFE" opacity="0.6" />
    <path
      d="M44 106C30 106 20 96 20 82C20 70 29 60 41 58C45 42 59 32 76 32C94 32 109 44 112 61C126 62 138 73 138 87C138 100 127 106 114 106H44Z"
      fill="#FFFFFF"
      stroke="#141933"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    {/* Eyes & smile */}
    <circle cx="64" cy="75" r="4.5" fill="#141933" />
    <circle cx="94" cy="75" r="4.5" fill="#141933" />
    <path d="M72 86Q79 93 86 86" stroke="#141933" strokeWidth="3" strokeLinecap="round" />
    {/* Thought dots */}
    <circle cx="52" cy="122" r="7" fill="#06B6D4" stroke="#141933" strokeWidth="2.5" />
    <circle cx="38" cy="136" r="4.5" fill="#6D28D9" stroke="#141933" strokeWidth="2" />
    {/* Idea bulb spark */}
    <path d="M126 28L129 37L138 40L129 43L126 52L123 43L114 40L123 37L126 28Z" fill="#FFB703" />
  </svg>
);

export const AlphabetSparkSVG: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    className={className}
    role="img"
    aria-label="Playful alphabet letter block character"
  >
    <circle cx="80" cy="82" r="62" fill="#D1FAE5" opacity="0.65" />
    <g transform="translate(32 32) rotate(-5)">
      <rect x="6" y="10" width="92" height="92" rx="22" fill="#10B981" stroke="#141933" strokeWidth="3" />
      <text x="52" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="800">
        A–Z
      </text>
      <circle cx="34" cy="74" r="4" fill="#141933" />
      <circle cx="70" cy="74" r="4" fill="#141933" />
      <path d="M44 82Q52 89 60 82" stroke="#141933" strokeWidth="3" strokeLinecap="round" />
    </g>
    <circle cx="128" cy="40" r="10" fill="#FFB703" stroke="#141933" strokeWidth="2.5" />
    <circle cx="30" cy="124" r="8" fill="#FF5A5F" stroke="#141933" strokeWidth="2.5" />
  </svg>
);

export const ExplorerPipSVG: React.FC<{ className?: string }> = ({ className = 'w-24 h-24' }) => (
  <svg
    viewBox="0 0 160 160"
    fill="none"
    className={className}
    role="img"
    aria-label="Tiny curious explorer character looking through a magnifying glass"
  >
    <circle cx="80" cy="80" r="64" fill="#EDE9FE" opacity="0.7" />
    {/* Explorer character body */}
    <circle cx="74" cy="86" r="38" fill="#FFB703" stroke="#141933" strokeWidth="3" />
    {/* Explorer cap */}
    <path d="M42 64C48 44 96 44 106 64H42Z" fill="#6D28D9" stroke="#141933" strokeWidth="3" />
    <rect x="36" y="61" width="76" height="9" rx="4.5" fill="#FF5A5F" stroke="#141933" strokeWidth="2.5" />
    {/* Eyes & cheerful grin */}
    <circle cx="62" cy="84" r="4.5" fill="#141933" />
    <circle cx="84" cy="84" r="4.5" fill="#141933" />
    <path d="M65 97Q73 105 81 97" stroke="#141933" strokeWidth="3" strokeLinecap="round" />
    {/* Magnifying glass */}
    <g transform="translate(88 86) rotate(-25)">
      <circle cx="22" cy="22" r="18" fill="#CFFAFE" fillOpacity="0.85" stroke="#141933" strokeWidth="3" />
      <path d="M16 16C19 13 24 13 27 16" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="19" y="40" width="6" height="22" rx="3" fill="#FF5A5F" stroke="#141933" strokeWidth="2.5" />
    </g>
  </svg>
);

export const SimpsMascotByContext: React.FC<{
  context: 'idle' | 'loading' | 'success' | 'oops' | 'facts';
  className?: string;
}> = ({ context, className = 'w-20 h-20' }) => {
  switch (context) {
    case 'loading':
      return <ExplorerPipSVG className={className} />;
    case 'success':
      return <OwlMascotSVG className={className} mood="happy" />;
    case 'oops':
      return <CloudThinkerSVG className={className} />;
    case 'facts':
      return <AlphabetSparkSVG className={className} />;
    case 'idle':
    default:
      return <BookBuddySVG className={className} />;
  }
};
