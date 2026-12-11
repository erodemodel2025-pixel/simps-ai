import React from 'react';

export type ConceptIllustrationTopic =
  | 'books'
  | 'polyglot'
  | 'weather'
  | 'acrophobia'
  | 'ephemeral'
  | 'nature'
  | 'meticulous'
  | 'astronomer'
  | 'philosophy'
  | 'entomologist'
  | 'emotions'
  | 'science'
  | 'enormous'
  | 'fragile'
  | 'wander'
  | 'architecture'
  | 'linguistics'
  | 'creative'
  | 'metaphor'
  | 'courage'
  | 'ambiguous'
  | 'serendipity'
  | 'resilient'
  | 'benevolent'
  | 'abstract';

export function resolveConceptTopic(word: string, hint = ''): ConceptIllustrationTopic {
  const hay = `${word} ${hint}`.toLowerCase();
  if (/creativ|imagin|invent|origin.*idea|art.*design/.test(hay)) return 'creative';
  if (/metaphor|figure of speech|symbolic comparison|allegor/.test(hay)) return 'metaphor';
  if (/courage|brav|valor|boldness|face fear/.test(hay)) return 'courage';
  if (/ambiguous|double meaning|more than one interpretation|equivocal/.test(hay)) return 'ambiguous';
  if (/serendipit|happy chance|fortunate.*discover/.test(hay)) return 'serendipity';
  if (/resilien|recover.*strength|bounce back|sprout.*stone/.test(hay)) return 'resilient';
  if (/benevolen|kind-hearted|charit|philanthrop|desiring good/.test(hay)) return 'benevolent';
  if (/bibliophil|book|read|librar|literat|story|poet|author|novel|eloquent/.test(hay)) return 'books';
  if (/polyglot|multilingual|speaks many languages|translat/.test(hay)) return 'polyglot';
  if (/petrichor|rain|cloud|storm|wind|aurora|sky|weather|monsoon/.test(hay)) return 'weather';
  if (/acrophob|fear of height|heights|cliff|vertigo|skyscraper/.test(hay)) return 'acrophobia';
  if (/ephemeral|brief|hour|fleeting|transient|sand|short time|short-lived/.test(hay)) return 'ephemeral';
  if (/meticulous|detail|microscop|precise|lens|inspect|careful|watchmaker/.test(hay)) return 'meticulous';
  if (/astronom|star|planet|galaxy|telescope|observatory|cosmos/.test(hay)) return 'astronomer';
  if (/philosoph|wisdom|ethics|logic|contemplat|thought/.test(hay)) return 'philosophy';
  if (/entomolog|insect|butterfly|beetle|bug|ant|bee/.test(hay)) return 'entomologist';
  if (/enormous|colossal|giant|mammoth|vast|huge/.test(hay)) return 'enormous';
  if (/fragile|delicate|glass|brittle|crystal/.test(hay)) return 'fragile';
  if (/wander|roam|meander|travel|compass|path|stroll/.test(hay)) return 'wander';
  if (/photosynth|science|atom|molecul|biol|chemi|physic|lab/.test(hay)) return 'science';
  if (/serene|calm|peaceful|forest|leaf|tree|verdant|plant|earth|flower|nature|ocean|lake/.test(hay)) return 'nature';
  if (/arch|build|tower|bridge|temple|city|colonnade|dome|bank/.test(hay)) return 'architecture';
  if (/happy|joy|elated|ecstatic|love|sad|nostalg|fear|emoti|sonder|euphor/.test(hay)) return 'emotions';
  if (/etymolog|root|affix|grammar|syntax|phonetic|linguist|word|bat/.test(hay)) return 'linguistics';
  return 'abstract';
}

export const WordUniverseHeroSVG: React.FC<{ className?: string }> = ({ className = 'w-full h-auto' }) => (
  <svg
    viewBox="0 0 540 420"
    fill="none"
    className={className}
    role="img"
    aria-label="SIMPS AI illustrated digital universe of words, books, Tamil script, and curiosity compass"
  >
    {/* Warm glowing atmosphere */}
    <circle cx="278" cy="212" r="168" fill="#EDE9FE" opacity="0.7" />
    <circle cx="388" cy="128" r="88" fill="#FFEDD5" opacity="0.85" />
    <circle cx="152" cy="296" r="76" fill="#CCFBF1" opacity="0.75" />

    {/* Orbital linguistic paths */}
    <ellipse
      cx="275"
      cy="214"
      rx="192"
      ry="96"
      transform="rotate(-14 275 214)"
      stroke="#6D28D9"
      strokeOpacity="0.22"
      strokeWidth="2"
      strokeDasharray="6 6"
    />
    <ellipse
      cx="275"
      cy="214"
      rx="148"
      ry="68"
      transform="rotate(18 275 214)"
      stroke="#06B6D4"
      strokeOpacity="0.3"
      strokeWidth="2"
    />

    {/* Floating Open Book (Core Dictionary) */}
    <g transform="translate(152 148)">
      <rect x="6" y="34" width="234" height="122" rx="18" fill="#141933" opacity="0.1" />
      <path
        d="M12 32C12 22 20 14 32 14H116V142H30C20 142 12 134 12 124V32Z"
        fill="#FFFFFF"
        stroke="#141933"
        strokeWidth="3"
      />
      <path
        d="M228 32C228 22 220 14 208 14H124V142H210C220 142 228 134 228 124V32Z"
        fill="#FFFDF7"
        stroke="#141933"
        strokeWidth="3"
      />
      <rect x="114" y="14" width="12" height="128" rx="4" fill="#6D28D9" />
      <rect x="30" y="34" width="64" height="10" rx="5" fill="#FF5A5F" />
      <rect x="30" y="56" width="68" height="6" rx="3" fill="#CBD5E1" />
      <rect x="30" y="70" width="56" height="6" rx="3" fill="#CBD5E1" />
      <rect x="30" y="84" width="62" height="6" rx="3" fill="#CBD5E1" />
      <rect x="30" y="102" width="44" height="22" rx="8" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2" />
      <text x="52" y="117" textAnchor="middle" fill="#6D28D9" fontSize="11" fontWeight="700">
        IPA
      </text>
      <circle cx="176" cy="54" r="20" fill="#FFB703" fillOpacity="0.28" stroke="#FFB703" strokeWidth="2.5" />
      <text x="176" y="61" textAnchor="middle" fill="#141933" fontSize="18" fontWeight="700">
        ழ
      </text>
      <rect x="142" y="90" width="68" height="6" rx="3" fill="#CBD5E1" />
      <rect x="142" y="104" width="52" height="6" rx="3" fill="#10B981" fillOpacity="0.55" />
      <rect x="142" y="118" width="60" height="6" rx="3" fill="#CBD5E1" />
    </g>

    {/* Floating Letter Tile: A */}
    <g transform="translate(86 84) rotate(-8)">
      <rect width="58" height="58" rx="16" fill="#FF5A5F" stroke="#141933" strokeWidth="2.5" />
      <text x="29" y="39" textAnchor="middle" fill="#FFFFFF" fontSize="28" fontWeight="800">
        A
      </text>
    </g>

    {/* Floating Letter Tile: Z */}
    <g transform="translate(402 254) rotate(9)">
      <rect width="54" height="54" rx="15" fill="#FFB703" stroke="#141933" strokeWidth="2.5" />
      <text x="27" y="36" textAnchor="middle" fill="#141933" fontSize="26" fontWeight="800">
        Z
      </text>
    </g>

    {/* Curiosity Compass (Top Right) */}
    <g transform="translate(384 62)">
      <circle cx="40" cy="40" r="36" fill="#FFFFFF" stroke="#141933" strokeWidth="3" />
      <circle cx="40" cy="40" r="27" fill="#ECFEFF" stroke="#06B6D4" strokeWidth="2" />
      <path d="M40 18L47 40L40 62L33 40Z" fill="#6D28D9" />
      <path d="M40 18L47 40H33Z" fill="#FF5A5F" />
      <circle cx="40" cy="40" r="4.5" fill="#FFB703" stroke="#141933" strokeWidth="2" />
    </g>

    {/* Cloud & Petrichor Raindrops (Bottom Left) */}
    <g transform="translate(74 282)">
      <path
        d="M22 44H86C96 44 104 36 104 26C104 17 97 10 88 9C84 2 76 -2 67 -2C55 -2 45 6 42 17C39 15 35 14 30 14C19 14 10 23 10 34C10 40 15 44 22 44Z"
        fill="#FFFFFF"
        stroke="#141933"
        strokeWidth="2.5"
      />
      <path d="M36 56L32 68" stroke="#06B6D4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M58 56L54 68" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M80 56L76 68" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" />
    </g>

    {/* Linguistic Spark Stars */}
    <path d="M178 68L182 78L192 82L182 86L178 96L174 86L164 82L174 78L178 68Z" fill="#6D28D9" />
    <path d="M342 326L345 334L353 337L345 340L342 348L339 340L331 337L339 334L342 326Z" fill="#FF5A5F" />
    <circle cx="456" cy="188" r="9" fill="#10B981" />
    <circle cx="96" cy="212" r="7" fill="#FFB703" />
  </svg>
);

export const WordConceptIllustrationSVG: React.FC<{
  topic: ConceptIllustrationTopic;
  className?: string;
}> = ({ topic, className = 'w-full h-44' }) => {
  const palette: Record<ConceptIllustrationTopic, { bg: string; a: string; b: string; c: string }> = {
    books: { bg: '#FFF7ED', a: '#6D28D9', b: '#FF5A5F', c: '#FFB703' },
    polyglot: { bg: '#F5F3FF', a: '#6D28D9', b: '#06B6D4', c: '#FFB703' },
    weather: { bg: '#ECFEFF', a: '#0284C7', b: '#10B981', c: '#D97706' },
    acrophobia: { bg: '#EFF6FF', a: '#2563EB', b: '#64748B', c: '#FF5A5F' },
    ephemeral: { bg: '#FDF2F8', a: '#6D28D9', b: '#F472B6', c: '#FFB703' },
    nature: { bg: '#ECFDF5', a: '#10B981', b: '#0284C7', c: '#FFB703' },
    meticulous: { bg: '#F5F3FF', a: '#6D28D9', b: '#06B6D4', c: '#141933' },
    astronomer: { bg: '#EEF2FF', a: '#312E81', b: '#FFB703', c: '#06B6D4' },
    philosophy: { bg: '#FEFCE8', a: '#B45309', b: '#6D28D9', c: '#10B981' },
    entomologist: { bg: '#ECFDF5', a: '#059669', b: '#F59E0B', c: '#FF5A5F' },
    emotions: { bg: '#FFF1F2', a: '#FF5A5F', b: '#FFB703', c: '#6D28D9' },
    science: { bg: '#EFF6FF', a: '#2563EB', b: '#6D28D9', c: '#06B6D4' },
    enormous: { bg: '#FFF7ED', a: '#EA580C', b: '#2563EB', c: '#FFB703' },
    fragile: { bg: '#F0FDFA', a: '#06B6D4', b: '#6D28D9', c: '#FF5A5F' },
    wander: { bg: '#ECFDF5', a: '#10B981', b: '#2563EB', c: '#FFB703' },
    architecture: { bg: '#FEFCE8', a: '#D97706', b: '#141933', c: '#FF5A5F' },
    linguistics: { bg: '#F5F3FF', a: '#6D28D9', b: '#10B981', c: '#FF5A5F' },
    creative: { bg: '#FFF7ED', a: '#F59E0B', b: '#6D28D9', c: '#06B6D4' },
    metaphor: { bg: '#F5F3FF', a: '#6D28D9', b: '#F59E0B', c: '#10B981' },
    courage: { bg: '#FEF3C7', a: '#EA580C', b: '#2563EB', c: '#FFB703' },
    ambiguous: { bg: '#F1F5F9', a: '#475569', b: '#6D28D9', c: '#0891B2' },
    serendipity: { bg: '#EEF2FF', a: '#4F46E5', b: '#FFB703', c: '#10B981' },
    resilient: { bg: '#ECFDF5', a: '#059669', b: '#64748B', c: '#FFB703' },
    benevolent: { bg: '#FFF1F2', a: '#E11D48', b: '#10B981', c: '#F59E0B' },
    abstract: { bg: '#F5F3FF', a: '#6D28D9', b: '#FF5A5F', c: '#06B6D4' },
  };
  const p = palette[topic] || palette.abstract;

  return (
    <div
      className={`flex items-center justify-center overflow-hidden rounded-2xl ${className}`}
      style={{ backgroundColor: p.bg }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 190" className="h-full w-full" fill="none">
        <circle cx="54" cy="36" r="34" fill={p.c} fillOpacity="0.2" />
        <circle cx="270" cy="154" r="42" fill={p.b} fillOpacity="0.14" />

        {topic === 'books' && (
          <g>
            {/* Cozy reading lamp glow */}
            <circle cx="236" cy="54" r="24" fill="#FFB703" fillOpacity="0.28" />
            <path d="M236 46L250 66H222L236 46Z" fill="#FFB703" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M236 66V138M218 138H254" stroke="#141933" strokeWidth="2.5" strokeLinecap="round" />
            {/* Open beloved book + stacked hardcover library volumes */}
            <rect x="74" y="116" width="128" height="24" rx="6" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <rect x="86" y="90" width="110" height="26" rx="6" fill={p.b} stroke="#141933" strokeWidth="2.5" />
            <rect x="98" y="66" width="88" height="24" rx="6" fill={p.c} stroke="#141933" strokeWidth="2.5" />
            <path d="M108 78H176M98 103H184M88 128H190" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M136 40C136 33 144 30 148 36C152 30 160 33 160 40C160 49 148 56 148 56C148 56 136 49 136 40Z" fill="#FF5A5F" stroke="#141933" strokeWidth="2" />
          </g>
        )}

        {topic === 'polyglot' && (
          <g>
            {/* Multilingual speech bubbles connecting across globe */}
            <circle cx="160" cy="98" r="38" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <ellipse cx="160" cy="98" rx="18" ry="38" stroke={p.b} strokeWidth="2" />
            <path d="M122 98H198" stroke={p.b} strokeWidth="2" />
            <rect x="52" y="34" width="66" height="40" rx="14" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <text x="85" y="60" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800">A / அ</text>
            <rect x="202" y="32" width="66" height="40" rx="14" fill={p.c} stroke="#141933" strokeWidth="2.5" />
            <text x="235" y="59" textAnchor="middle" fill="#141933" fontSize="18" fontWeight="800">Ñ / 文</text>
            <rect x="196" y="122" width="68" height="38" rx="14" fill={p.b} stroke="#141933" strokeWidth="2.5" />
            <text x="230" y="147" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">Bonjour</text>
          </g>
        )}

        {topic === 'weather' && (
          <g>
            {/* Petrichor: Cloud drops splashing onto warm cracked soil and fresh green leaf */}
            <path
              d="M94 82H206C220 82 230 72 230 60C230 49 221 40 210 39C205 26 192 18 176 18C157 18 142 32 139 49C135 47 130 46 125 46C111 46 100 57 100 70C100 76 102 82 94 82Z"
              fill="#FFFFFF"
              stroke="#141933"
              strokeWidth="2.5"
            />
            <path d="M118 96L112 118M150 96L144 124M182 94L176 118M210 98L204 120" stroke={p.a} strokeWidth="3.5" strokeLinecap="round" />
            {/* Warm soil mound & botanical sprout */}
            <path d="M68 156C94 134 226 134 252 156H68Z" fill="#D97706" fillOpacity="0.82" stroke="#141933" strokeWidth="2.5" />
            <path d="M160 140V108" stroke="#141933" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M160 122C140 122 136 104 148 98C158 98 160 110 160 122Z" fill={p.b} stroke="#141933" strokeWidth="2" />
            <path d="M160 116C180 116 184 98 172 92C162 92 160 104 160 116Z" fill={p.b} stroke="#141933" strokeWidth="2" />
          </g>
        )}

        {topic === 'acrophobia' && (
          <g>
            {/* High cliff overhang above misty deep valley */}
            <path d="M30 168L92 52H154L126 168H30Z" fill="#64748B" stroke="#141933" strokeWidth="2.5" />
            <path d="M180 168L228 118L290 168H180Z" fill="#94A3B8" fillOpacity="0.6" stroke="#141933" strokeWidth="2" />
            <circle cx="244" cy="54" r="18" fill="#FFFFFF" stroke="#141933" strokeWidth="2" />
            <path d="M126 52C126 38 142 38 142 52" stroke={p.c} strokeWidth="3" strokeLinecap="round" />
            <path d="M162 72V132M155 124L162 134L169 124" stroke={p.c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {topic === 'ephemeral' && (
          <g>
            <path d="M122 36H198M122 146H198" stroke="#141933" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M132 36L160 88L188 36Z" fill="#FFFFFF" stroke={p.a} strokeWidth="2.5" />
            <path d="M132 146L160 92L188 146Z" fill="#FFFFFF" stroke={p.a} strokeWidth="2.5" />
            <path d="M146 140L160 116L174 140Z" fill={p.c} />
            <path d="M146 56L160 80L174 56Z" fill={p.c} fillOpacity="0.65" />
            {/* Falling blossom petals */}
            <ellipse cx="92" cy="72" rx="9" ry="5" transform="rotate(-24 92 72)" fill={p.b} />
            <ellipse cx="228" cy="112" rx="9" ry="5" transform="rotate(28 228 112)" fill={p.b} />
            <ellipse cx="242" cy="64" rx="7" ry="4" transform="rotate(-15 242 64)" fill={p.b} />
          </g>
        )}

        {topic === 'meticulous' && (
          <g>
            <circle cx="148" cy="86" r="40" fill="#FFFFFF" stroke={p.a} strokeWidth="3.5" />
            <circle cx="148" cy="86" r="24" fill={p.b} fillOpacity="0.18" stroke={p.b} strokeWidth="2" />
            <path d="M178 116L216 152" stroke="#141933" strokeWidth="7" strokeLinecap="round" />
            <circle cx="148" cy="86" r="6" fill={p.a} />
            <path d="M134 86H162M148 72V100" stroke={p.a} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {topic === 'astronomer' && (
          <g>
            {/* Starry night sky + telescope + ringed planet */}
            <rect x="44" y="24" width="232" height="142" rx="22" fill="#1E1B4B" stroke="#141933" strokeWidth="2.5" />
            <circle cx="222" cy="64" r="18" fill={p.b} />
            <ellipse cx="222" cy="64" rx="34" ry="8" transform="rotate(-20 222 64)" stroke="#ECFEFF" strokeWidth="2.5" />
            <path d="M108 118L178 72L190 88L120 134Z" fill="#E0E7FF" stroke="#141933" strokeWidth="2.5" />
            <path d="M142 114L124 156M142 114L162 156" stroke="#A5B4FC" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="84" cy="54" r="3" fill="#FFB703" />
            <circle cx="136" cy="46" r="2.5" fill="#FFFFFF" />
            <circle cx="248" cy="118" r="3" fill="#06B6D4" />
          </g>
        )}

        {topic === 'philosophy' && (
          <g>
            {/* Classical arch + glowing lamp of inquiry + open notebook */}
            <path d="M88 152V78C88 46 232 46 232 78V152" stroke="#141933" strokeWidth="3" fill="#FFFFFF" fillOpacity="0.65" />
            <circle cx="160" cy="72" r="18" fill="#FFB703" fillOpacity="0.35" stroke={p.a} strokeWidth="2.5" />
            <path d="M150 96H170M154 104H166" stroke="#141933" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="116" y="118" width="88" height="24" rx="6" fill={p.b} stroke="#141933" strokeWidth="2.5" />
            <path d="M128 130H192" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {topic === 'entomologist' && (
          <g>
            {/* Leaf with monarch butterfly observed via magnifying lens */}
            <path d="M74 134C108 88 210 88 246 134C202 152 118 152 74 134Z" fill={p.a} fillOpacity="0.25" stroke={p.a} strokeWidth="2.5" />
            {/* Butterfly */}
            <ellipse cx="144" cy="86" rx="18" ry="14" transform="rotate(-20 144 86)" fill={p.b} stroke="#141933" strokeWidth="2" />
            <ellipse cx="176" cy="86" rx="18" ry="14" transform="rotate(20 176 86)" fill={p.b} stroke="#141933" strokeWidth="2" />
            <ellipse cx="148" cy="102" rx="11" ry="9" fill={p.c} stroke="#141933" strokeWidth="2" />
            <ellipse cx="172" cy="102" rx="11" ry="9" fill={p.c} stroke="#141933" strokeWidth="2" />
            <line x1="160" y1="74" x2="160" y2="112" stroke="#141933" strokeWidth="3.5" strokeLinecap="round" />
            {/* Inspection lens */}
            <circle cx="160" cy="92" r="46" stroke="#141933" strokeWidth="3" strokeDasharray="6 4" />
            <path d="M194 126L222 154" stroke="#141933" strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {topic === 'enormous' && (
          <g>
            <path d="M52 150L138 40L220 150Z" fill={p.a} fillOpacity="0.85" stroke="#141933" strokeWidth="2.5" />
            <path d="M150 150L206 76L266 150Z" fill={p.b} fillOpacity="0.8" stroke="#141933" strokeWidth="2.5" />
            <circle cx="242" cy="48" r="14" fill={p.c} />
            <rect x="64" y="138" width="12" height="12" rx="3" fill="#FFFFFF" stroke="#141933" strokeWidth="2" />
          </g>
        )}

        {topic === 'fragile' && (
          <g>
            <polygon points="160,34 204,76 160,150 116,76" fill="#FFFFFF" stroke={p.a} strokeWidth="3" />
            <path d="M116 76H204M160 34V150" stroke={p.b} strokeWidth="2" />
            <path d="M142 66L158 84L146 98" stroke={p.c} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {topic === 'wander' && (
          <g>
            <path d="M58 140C106 136 114 82 160 92C206 102 212 50 262 54" stroke={p.a} strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round" />
            <circle cx="160" cy="92" r="18" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <path d="M160 80L165 92L160 104L155 92Z" fill={p.c} />
            <circle cx="58" cy="140" r="7" fill={p.b} />
            <circle cx="262" cy="54" r="8" fill={p.a} />
          </g>
        )}

        {topic === 'science' && (
          <g>
            <ellipse cx="160" cy="94" rx="58" ry="22" transform="rotate(30 160 94)" stroke={p.a} strokeWidth="2.5" />
            <ellipse cx="160" cy="94" rx="58" ry="22" transform="rotate(-30 160 94)" stroke={p.b} strokeWidth="2.5" />
            <ellipse cx="160" cy="94" rx="58" ry="22" transform="rotate(90 160 94)" stroke={p.c} strokeWidth="2.5" />
            <circle cx="160" cy="94" r="11" fill={p.b} />
          </g>
        )}

        {topic === 'nature' && (
          <g>
            <path d="M160 150V56" stroke="#141933" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M160 108C126 108 114 80 130 60C150 60 160 80 160 108Z" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <path d="M160 90C194 90 206 62 190 42C170 42 160 62 160 90Z" fill={p.b} stroke="#141933" strokeWidth="2.5" />
            <circle cx="110" cy="48" r="12" fill={p.c} />
          </g>
        )}

        {topic === 'architecture' && (
          <g>
            <path d="M90 68L160 34L230 68H90Z" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <rect x="102" y="68" width="18" height="68" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <rect x="151" y="68" width="18" height="68" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <rect x="200" y="68" width="18" height="68" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <rect x="82" y="136" width="156" height="14" rx="4" fill={p.c} stroke="#141933" strokeWidth="2.5" />
          </g>
        )}

        {topic === 'emotions' && (
          <g>
            <circle cx="134" cy="92" r="34" fill={p.a} fillOpacity="0.22" stroke={p.a} strokeWidth="2.5" />
            <circle cx="188" cy="92" r="34" fill={p.b} fillOpacity="0.22" stroke={p.b} strokeWidth="2.5" />
            <path d="M160 66L164 78L176 82L164 86L160 98L156 86L144 82L156 78Z" fill={p.c} />
          </g>
        )}

        {topic === 'linguistics' && (
          <g>
            {/* Interlocking Root + Affix blocks */}
            <rect x="64" y="66" width="56" height="56" rx="12" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <text x="92" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">ROOT</text>
            <rect x="132" y="66" width="56" height="56" rx="12" fill={p.b} stroke="#141933" strokeWidth="2.5" />
            <text x="160" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">+LOGY</text>
            <rect x="200" y="66" width="56" height="56" rx="12" fill={p.c} stroke="#141933" strokeWidth="2.5" />
            <text x="228" y="101" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">MEAN</text>
          </g>
        )}

        {topic === 'creative' && (
          <g>
            {/* Glowing lightbulb of original ideas + paintbrush + open sketchbook */}
            <circle cx="160" cy="66" r="30" fill={p.a} fillOpacity="0.22" />
            <path d="M142 68C142 54 150 44 160 44C170 44 178 54 178 68C178 76 172 82 170 90H150C148 82 142 76 142 68Z" fill="#FEF08A" stroke="#141933" strokeWidth="2.5" />
            <rect x="150" y="90" width="20" height="10" rx="3" fill="#94A3B8" stroke="#141933" strokeWidth="2" />
            <path d="M160 28V36M126 44L133 50M194 44L187 50" stroke={p.a} strokeWidth="3" strokeLinecap="round" />
            <rect x="82" y="114" width="156" height="44" rx="10" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <circle cx="114" cy="136" r="10" fill={p.b} />
            <polygon points="160,124 174,148 146,148" fill={p.c} />
            <rect x="192" y="126" width="24" height="20" rx="4" fill={p.a} />
          </g>
        )}

        {topic === 'metaphor' && (
          <g>
            {/* Symbolic bridge connecting two distinct spheres of meaning */}
            <circle cx="88" cy="96" r="30" fill="#FFFFFF" stroke={p.a} strokeWidth="2.5" />
            <circle cx="88" cy="96" r="14" fill={p.b} fillOpacity="0.8" />
            <circle cx="232" cy="96" r="30" fill="#FFFFFF" stroke={p.c} strokeWidth="2.5" />
            <polygon points="232,78 244,108 220,108" fill={p.c} />
            <path d="M118 90C138 56 182 56 202 90" stroke={p.a} strokeWidth="4" strokeLinecap="round" />
            <path d="M118 102C138 134 182 134 202 102" stroke={p.b} strokeWidth="3" strokeDasharray="5 5" strokeLinecap="round" />
            <circle cx="160" cy="64" r="7" fill={p.b} />
          </g>
        )}

        {topic === 'courage' && (
          <g>
            {/* Rising sunrise behind high mountain summit */}
            <circle cx="230" cy="54" r="24" fill="#FDE047" stroke="#EA580C" strokeWidth="2.5" />
            <path d="M44 156L138 54L214 156H44Z" fill="#64748B" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M150 156L210 90L276 156H150Z" fill="#94A3B8" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M138 54V28" stroke="#141933" strokeWidth="3" strokeLinecap="round" />
            <path d="M138 28L166 37L138 46Z" fill={p.a} stroke="#141933" strokeWidth="2" strokeLinejoin="round" />
          </g>
        )}

        {topic === 'ambiguous' && (
          <g>
            {/* Two-way crossroads sign + dual interpretation horizon */}
            <path d="M62 154C96 130 132 126 160 126C188 126 224 130 258 154" stroke="#94A3B8" strokeWidth="14" strokeLinecap="round" />
            <rect x="154" y="64" width="12" height="92" rx="4" fill="#78350F" stroke="#141933" strokeWidth="2.5" />
            <path d="M154 74H96L82 86L96 98H154V74Z" fill={p.b} stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M166 92H224L238 104L224 116H166V92Z" fill={p.c} stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}

        {topic === 'serendipity' && (
          <g>
            {/* Winding trail opening onto unexpected golden starlight */}
            <path d="M66 146C106 142 120 100 156 102C186 104 198 70 232 68" stroke={p.a} strokeWidth="4" strokeDasharray="7 6" strokeLinecap="round" />
            <circle cx="88" cy="128" r="22" fill="#FFFFFF" stroke="#141933" strokeWidth="2.5" />
            <path d="M88 112L93 128L88 144L83 128Z" fill={p.b} />
            <path d="M236 44L244 64L264 72L244 80L236 100L228 80L208 72L228 64Z" fill={p.b} stroke="#141933" strokeWidth="2" />
            <circle cx="204" cy="124" r="12" fill={p.c} fillOpacity="0.85" stroke="#141933" strokeWidth="2" />
          </g>
        )}

        {topic === 'resilient' && (
          <g>
            {/* Green plant rising brightly out of split gray rock */}
            <path d="M86 154L110 116L152 124L138 154H86Z" fill="#94A3B8" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M164 154L178 122L222 114L234 154H164Z" fill="#64748B" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M160 150V66" stroke={p.a} strokeWidth="4" strokeLinecap="round" />
            <path d="M160 96C132 96 124 72 138 56C154 58 160 76 160 96Z" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <path d="M160 80C188 80 196 56 182 40C166 42 160 60 160 80Z" fill="#34D399" stroke="#141933" strokeWidth="2.5" />
          </g>
        )}

        {topic === 'benevolent' && (
          <g>
            {/* Warm caring hands cradling a heart & growing leaf */}
            <circle cx="160" cy="64" r="24" fill={p.a} fillOpacity="0.2" />
            <path d="M142 60C142 48 156 44 160 54C164 44 178 48 178 60C178 74 160 86 160 86C160 86 142 74 142 60Z" fill={p.a} stroke="#141933" strokeWidth="2.5" />
            <path d="M84 118C104 114 128 134 156 138H164C192 134 216 114 236 118L228 148C194 156 126 156 92 148Z" fill="#FDE68A" stroke="#141933" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        )}

        {topic === 'abstract' && (
          <g>
            <rect x="96" y="52" width="128" height="80" rx="18" fill="#FFFFFF" stroke={p.a} strokeWidth="2.5" />
            <circle cx="134" cy="92" r="18" fill={p.b} fillOpacity="0.85" />
            <polygon points="186,70 206,110 166,110" fill={p.c} />
            <path d="M116 42L120 50L128 54L120 58L116 66L112 58L104 54L112 50Z" fill="#FFB703" />
          </g>
        )}
      </svg>
    </div>
  );
};
