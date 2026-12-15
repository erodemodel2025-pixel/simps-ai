function escapeXml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHexColor(raw: string | undefined, fallback = '#5B21B6'): string {
  const val = String(raw || '').trim();
  return /^#[0-9A-Fa-f]{6}$/.test(val) ? val : fallback;
}

function resolvePlatePalette(word: string, motif: string, accentOverride?: string): {
  bgStart: string;
  bgEnd: string;
  accent: string;
  secondary: string;
  ink: string;
  surface: string;
} {
  const accent = sanitizeHexColor(accentOverride, '#5B21B6');
  const key = `${word} ${motif}`.toLowerCase();

  if (/water|rain|petrichor|river|sea|ocean|wave|tear|liquid|aqua|cloud/.test(key)) {
    return {
      bgStart: '#EEF6FB',
      bgEnd: '#DDEEF8',
      accent: sanitizeHexColor(accentOverride, '#0284C7'),
      secondary: '#0EA5E9',
      ink: '#0F172A',
      surface: '#FFFFFF',
    };
  }
  if (/nature|forest|tree|leaf|plant|botan|flower|garden|spring|grow|growth|flora/.test(key)) {
    return {
      bgStart: '#EFF7F1',
      bgEnd: '#DFEFE3',
      accent: sanitizeHexColor(accentOverride, '#047857'),
      secondary: '#10B981',
      ink: '#0F291E',
      surface: '#FFFFFF',
    };
  }
  if (/light|sun|bright|dawn|fire|warm|laughter|happy|joy|elated|luminous/.test(key)) {
    return {
      bgStart: '#FDF6E9',
      bgEnd: '#FAEAD1',
      accent: sanitizeHexColor(accentOverride, '#D97706'),
      secondary: '#F59E0B',
      ink: '#291D0B',
      surface: '#FFFDF8',
    };
  }
  if (/star|astronom|sky|night|cosmos|space|time|ephemeral|memory|dream|philosophy/.test(key)) {
    return {
      bgStart: '#141726',
      bgEnd: '#1E233A',
      accent: sanitizeHexColor(accentOverride, '#8B5CF6'),
      secondary: '#38BDF8',
      ink: '#F8FAFC',
      surface: '#242942',
    };
  }
  if (/strength|courage|rock|mountain|architect|build|bridge|metal/.test(key)) {
    return {
      bgStart: '#F3F1EC',
      bgEnd: '#E7E2D8',
      accent: sanitizeHexColor(accentOverride, '#7C2D12'),
      secondary: '#B45309',
      ink: '#1C1917',
      surface: '#FCFBF8',
    };
  }

  return {
    bgStart: '#F6F3FC',
    bgEnd: '#EAE3F8',
    accent,
    secondary: '#9333EA',
    ink: '#1E1B4B',
    surface: '#FFFFFF',
  };
}

function renderMotifIllustration(word: string, motif: string, p: ReturnType<typeof resolvePlatePalette>): string {
  const key = `${word} ${motif}`.toLowerCase();

  if (/book|read|story|word|language|linguist|lexic|bibliophile|polyglot|write|grammar/.test(key)) {
    return `
      <g transform="translate(220 110)">
        <rect x="20" y="65" width="156" height="205" rx="10" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <rect x="184" y="65" width="156" height="205" rx="10" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <rect x="172" y="60" width="16" height="215" rx="4" fill="${p.accent}" />
        <line x1="48" y1="108" x2="146" y2="108" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" />
        <line x1="48" y1="136" x2="140" y2="136" stroke="${p.ink}" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round" />
        <line x1="48" y1="162" x2="128" y2="162" stroke="${p.ink}" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round" />
        <line x1="48" y1="188" x2="136" y2="188" stroke="${p.ink}" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round" />
        <line x1="212" y1="108" x2="310" y2="108" stroke="${p.secondary}" stroke-width="5" stroke-linecap="round" />
        <line x1="212" y1="136" x2="298" y2="136" stroke="${p.ink}" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round" />
        <circle cx="262" cy="200" r="30" fill="${p.accent}" fill-opacity="0.14" stroke="${p.accent}" stroke-width="3" />
        <path d="M250 200L258 208L276 190" stroke="${p.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      </g>
    `;
  }

  if (/water|rain|petrichor|river|sea|ocean|wave|cloud/.test(key)) {
    return `
      <g transform="translate(150 90)">
        <path d="M130 165C92 165 65 138 65 104C65 73 89 47 120 45C134 21 161 8 190 8C232 8 267 39 271 80C301 84 324 109 324 139C324 171 298 165 262 165H130Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <path d="M136 205C136 226 120 242 120 256C120 268 128 276 136 276C144 276 152 268 152 256C152 242 136 226 136 205Z" fill="${p.accent}" />
        <path d="M206 196C206 218 190 234 190 248C190 260 198 268 206 268C214 268 222 260 222 248C222 234 206 218 206 196Z" fill="${p.secondary}" />
        <path d="M268 205C268 226 252 242 252 256C252 268 260 276 268 276C276 276 284 268 284 256C284 242 268 226 268 205Z" fill="${p.accent}" />
        <path d="M60 322Q145 292 230 322T400 322" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" />
      </g>
    `;
  }

  if (/star|astronom|sky|night|cosmos|time|ephemeral|philosophy|focus|mind/.test(key)) {
    return `
      <g transform="translate(180 95)">
        <circle cx="220" cy="175" r="126" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="3" stroke-dasharray="10 8" fill="none" />
        <circle cx="220" cy="175" r="82" stroke="${p.secondary}" stroke-opacity="0.55" stroke-width="3" fill="${p.surface}" fill-opacity="0.2" />
        <circle cx="220" cy="175" r="34" fill="${p.accent}" />
        <circle cx="332" cy="118" r="14" fill="${p.secondary}" />
        <circle cx="116" cy="236" r="11" fill="${p.surface}" stroke="${p.accent}" stroke-width="3" />
        <path d="M220 35V62M220 288V315M80 175H107M333 175H360" stroke="${p.accent}" stroke-width="4" stroke-linecap="round" />
      </g>
    `;
  }

  if (/nature|forest|tree|leaf|plant|flower|spring|growth|flora/.test(key)) {
    return `
      <g transform="translate(180 90)">
        <path d="M220 320V165" stroke="${p.ink}" stroke-width="7" stroke-linecap="round" />
        <path d="M220 220C156 220 124 166 132 108C190 110 222 156 220 220Z" fill="${p.accent}" fill-opacity="0.86" stroke="${p.ink}" stroke-width="3.5" />
        <path d="M220 185C284 185 316 132 308 74C250 76 218 122 220 185Z" fill="${p.secondary}" fill-opacity="0.86" stroke="${p.ink}" stroke-width="3.5" />
        <circle cx="220" cy="108" r="24" fill="${p.surface}" stroke="${p.ink}" stroke-width="3.5" />
      </g>
    `;
  }

  // Balanced editorial lexicon emblem (compass / geometric card / lens) for universal concept clarity
  return `
    <g transform="translate(180 95)">
      <rect x="65" y="45" width="310" height="235" rx="18" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
      <rect x="65" y="45" width="310" height="44" rx="18" fill="${p.accent}" />
      <circle cx="102" cy="67" r="7" fill="${p.surface}" />
      <circle cx="128" cy="67" r="7" fill="${p.surface}" fill-opacity="0.65" />
      <circle cx="220" cy="182" r="58" fill="${p.accent}" fill-opacity="0.12" stroke="${p.accent}" stroke-width="4" />
      <path d="M220 140L237 182L220 224L203 182Z" fill="${p.accent}" />
      <path d="M178 182L220 165L262 182L220 199Z" fill="${p.secondary}" fill-opacity="0.65" />
      <circle cx="220" cy="182" r="8" fill="${p.surface}" stroke="${p.ink}" stroke-width="3" />
    </g>
  `;
}

export function renderVisualPlateSvg(options: {
  word: string;
  motif?: string;
  accent?: string;
  caption?: string;
}): string {
  const cleanWord = options.word.trim().slice(0, 48) || 'Word';
  const cleanMotif = (options.motif || 'idea').trim().slice(0, 32);
  const cleanCaption =
    options.caption?.trim().slice(0, 96) || `Visual lexical plate for "${cleanWord}"`;

  const p = resolvePlatePalette(cleanWord, cleanMotif, options.accent);
  const wordXml = escapeXml(cleanWord);
  const motifXml = escapeXml(cleanMotif.toUpperCase());
  const captionXml = escapeXml(cleanCaption);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${wordXml} visual concept plate">
  <defs>
    <linearGradient id="plateBg" x1="0" y1="0" x2="800" y2="600" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${p.bgStart}" />
      <stop offset="100%" stop-color="${p.bgEnd}" />
    </linearGradient>
    <pattern id="dotGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.4" fill="${p.accent}" fill-opacity="0.15" />
    </pattern>
  </defs>

  <rect width="800" height="600" fill="url(#plateBg)" />
  <rect width="800" height="600" fill="url(#dotGrid)" />
  <rect x="24" y="24" width="752" height="552" rx="16" fill="none" stroke="${p.accent}" stroke-opacity="0.22" stroke-width="2" />

  <rect x="48" y="48" width="160" height="30" rx="6" fill="${p.accent}" fill-opacity="0.14" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.5" />
  <text x="128" y="68" text-anchor="middle" fill="${p.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.8">${motifXml}</text>

  ${renderMotifIllustration(cleanWord, cleanMotif, p)}

  <rect x="48" y="456" width="704" height="96" rx="12" fill="${p.surface}" fill-opacity="0.94" stroke="${p.accent}" stroke-opacity="0.24" stroke-width="1.5" />
  <text x="72" y="497" fill="${p.ink}" font-family="Georgia, serif" font-size="32" font-weight="700">${wordXml}</text>
  <text x="72" y="528" fill="${p.ink}" fill-opacity="0.72" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="500">${captionXml}</text>
</svg>`;
}
