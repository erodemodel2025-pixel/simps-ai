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

  if (/food|apple|fruit|harvest|bread|feast|sweet|cook/.test(key)) {
    return {
      bgStart: '#FEF3EE',
      bgEnd: '#FCE4DA',
      accent: sanitizeHexColor(accentOverride, '#DC2626'),
      secondary: '#16A34A',
      ink: '#291513',
      surface: '#FFFFFF',
    };
  }
  if (/conversation|icebreaker|break the ice|communication|dialogue|polyglot|speak/.test(key)) {
    return {
      bgStart: '#EFF8FF',
      bgEnd: '#DDF0FE',
      accent: sanitizeHexColor(accentOverride, '#0284C7'),
      secondary: '#F59E0B',
      ink: '#0F172A',
      surface: '#FFFFFF',
    };
  }
  if (/wellness|under the weather|tea|health|rest|sick|cozy|comfort/.test(key)) {
    return {
      bgStart: '#FBF5EE',
      bgEnd: '#F5E7D6',
      accent: sanitizeHexColor(accentOverride, '#B45309'),
      secondary: '#0D9488',
      ink: '#292018',
      surface: '#FFFDF9',
    };
  }
  if (/technology|artificial intelligence|robot|circuit|neural|digital|software|compute/.test(key)) {
    return {
      bgStart: '#111827',
      bgEnd: '#1E1B4B',
      accent: sanitizeHexColor(accentOverride, '#7C3AED'),
      secondary: '#22D3EE',
      ink: '#F8FAFC',
      surface: '#1F2937',
    };
  }
  if (/water|rain|petrichor|river|sea|ocean|wave|tear|liquid|aqua|cloud|weather/.test(key)) {
    return {
      bgStart: '#EEF6FB',
      bgEnd: '#DDEEF8',
      accent: sanitizeHexColor(accentOverride, '#0284C7'),
      secondary: '#0EA5E9',
      ink: '#0F172A',
      surface: '#FFFFFF',
    };
  }
  if (/nature|forest|tree|leaf|plant|botan|flower|garden|spring|grow|growth|flora|science|photosynth/.test(key)) {
    return {
      bgStart: '#EFF7F1',
      bgEnd: '#DFEFE3',
      accent: sanitizeHexColor(accentOverride, '#047857'),
      secondary: '#10B981',
      ink: '#0F291E',
      surface: '#FFFFFF',
    };
  }
  if (/light|sun|bright|dawn|fire|warm|laughter|happy|joy|elated|luminous|emotions|community|kindness|generosity/.test(key)) {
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
  if (/strength|courage|rock|mountain|architect|build|bridge|metal|acrophobia/.test(key)) {
    return {
      bgStart: '#F3F1EC',
      bgEnd: '#E7E2D8',
      accent: sanitizeHexColor(accentOverride, '#7C2D12'),
      secondary: '#B45309',
      ink: '#1C1917',
      surface: '#FCFBF8',
    };
  }
  if (/warning|danger|reluctant|hesitat|caution|nervous|anxious|angry|furious/.test(key)) {
    return {
      bgStart: '#FEF2F2',
      bgEnd: '#FEE2E2',
      accent: sanitizeHexColor(accentOverride, '#B91C1C'),
      secondary: '#F59E0B',
      ink: '#2B1111',
      surface: '#FFFFFF',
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

  // 1. Concrete fruit / food (Apple, fruit, harvest)
  if (/\bapple\b|food|fruit|harvest|bread|feast|sweet/.test(key) && !/apple inc|apple company|macbook|iphone/.test(key)) {
    return `
      <g transform="translate(220 95)">
        <ellipse cx="180" cy="306" rx="95" ry="18" fill="${p.ink}" fill-opacity="0.12" />
        <path d="M180 120C140 94 82 114 78 182C74 248 118 300 156 300C170 300 175 292 180 292C185 292 190 300 204 300C242 300 286 248 282 182C278 114 220 94 180 120Z" fill="#DC2626" stroke="${p.ink}" stroke-width="4.5" />
        <path d="M122 148C104 170 104 205 114 232" stroke="#FCA5A5" stroke-width="8" stroke-linecap="round" fill="none" />
        <path d="M180 118C178 88 186 68 200 54" stroke="#78350F" stroke-width="7" stroke-linecap="round" fill="none" />
        <path d="M185 96C212 64 252 68 260 96C236 112 204 110 185 96Z" fill="#16A34A" stroke="${p.ink}" stroke-width="3.5" />
      </g>
    `;
  }

  // 2. Conversation / Icebreaker / Idioms like "Break the ice" / Polyglot / Communication
  if (/conversation|break the ice|icebreaker|communication|dialogue|chat|speak|polyglot/.test(key)) {
    return `
      <g transform="translate(170 100)">
        <rect x="40" y="65" width="210" height="122" rx="22" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <path d="M90 187L72 222L126 187Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <line x1="78" y1="112" x2="208" y2="112" stroke="${p.accent}" stroke-width="6" stroke-linecap="round" />
        <line x1="78" y1="142" x2="174" y2="142" stroke="${p.ink}" stroke-opacity="0.35" stroke-width="5" stroke-linecap="round" />
        <rect x="220" y="145" width="200" height="114" rx="22" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" />
        <path d="M360 259L386 292L326 259Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <line x1="256" y1="190" x2="380" y2="190" stroke="${p.surface}" stroke-width="6" stroke-linecap="round" />
        <line x1="256" y1="218" x2="342" y2="218" stroke="${p.surface}" stroke-opacity="0.7" stroke-width="5" stroke-linecap="round" />
        <circle cx="232" cy="86" r="14" fill="${p.secondary}" />
      </g>
    `;
  }

  // 3. Wellness / Warm teacup / Cozy recovery ("Under the weather", comfort)
  if (/wellness|under the weather|tea|cozy|comfort|rest|recover|calm/.test(key)) {
    return `
      <g transform="translate(210 95)">
        <path d="M136 92C122 72 142 52 132 32" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" />
        <path d="M180 86C166 64 188 46 178 24" stroke="${p.secondary}" stroke-width="5" stroke-linecap="round" fill="none" />
        <path d="M224 92C210 72 230 52 220 32" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" />
        <path d="M90 138H268V224C268 270 232 302 179 302C126 302 90 270 90 224V138Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4.5" />
        <path d="M268 158H296C316 158 328 174 328 196C328 218 316 234 296 234H268" stroke="${p.ink}" stroke-width="4.5" fill="none" />
        <ellipse cx="179" cy="138" rx="89" ry="18" fill="${p.accent}" fill-opacity="0.22" stroke="${p.ink}" stroke-width="4" />
        <ellipse cx="179" cy="316" rx="138" ry="16" fill="${p.secondary}" fill-opacity="0.22" stroke="${p.ink}" stroke-width="3.5" />
      </g>
    `;
  }

  // 4. Artificial intelligence / Neural computing / Technology
  if (/technology|artificial intelligence|neural|robot|circuit|digital|compute|software|algorithm/.test(key)) {
    return `
      <g transform="translate(185 95)">
        <line x1="90" y1="95" x2="215" y2="175" stroke="${p.secondary}" stroke-width="4" />
        <line x1="90" y1="255" x2="215" y2="175" stroke="${p.secondary}" stroke-width="4" />
        <line x1="340" y1="95" x2="215" y2="175" stroke="${p.secondary}" stroke-width="4" />
        <line x1="340" y1="255" x2="215" y2="175" stroke="${p.secondary}" stroke-width="4" />
        <line x1="215" y1="55" x2="215" y2="295" stroke="${p.accent}" stroke-width="4" stroke-dasharray="8 6" />
        <circle cx="90" cy="95" r="24" fill="${p.surface}" stroke="${p.secondary}" stroke-width="4" />
        <circle cx="90" cy="255" r="24" fill="${p.surface}" stroke="${p.secondary}" stroke-width="4" />
        <circle cx="340" cy="95" r="24" fill="${p.surface}" stroke="${p.secondary}" stroke-width="4" />
        <circle cx="340" cy="255" r="24" fill="${p.surface}" stroke="${p.secondary}" stroke-width="4" />
        <circle cx="215" cy="55" r="18" fill="${p.secondary}" />
        <circle cx="215" cy="295" r="18" fill="${p.secondary}" />
        <rect x="165" y="125" width="100" height="100" rx="22" fill="${p.accent}" stroke="${p.surface}" stroke-width="4" />
        <circle cx="215" cy="175" r="22" fill="${p.secondary}" />
      </g>
    `;
  }

  // 5. Books / Literature / Reading / Bibliophile
  if (/book|read|story|word|language|linguist|lexic|bibliophile|write|grammar|eloquent/.test(key)) {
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

  // 6. Rain / Petrichor / Weather / Clouds
  if (/rain|petrichor|weather|cloud|storm|monsoon|umbrella/.test(key)) {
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

  // 7. Ocean / Water / River / Wave
  if (/water|river|sea|ocean|wave|boat|anchor/.test(key)) {
    return `
      <g transform="translate(175 105)">
        <circle cx="225" cy="145" r="76" fill="${p.secondary}" fill-opacity="0.18" stroke="${p.accent}" stroke-width="4" />
        <path d="M225 90C225 90 180 144 180 176C180 201 200 220 225 220C250 220 270 201 270 176C270 144 225 90 225 90Z" fill="${p.accent}" />
        <path d="M40 266Q100 236 160 266T280 266T400 266" stroke="${p.ink}" stroke-width="5" stroke-linecap="round" fill="none" />
        <path d="M60 302Q120 272 180 302T300 302T390 302" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" />
      </g>
    `;
  }

  // 8. Science / Photosynthesis / Nature / Leaf / Botany
  if (/science|photosynth|nature|forest|tree|leaf|plant|flower|growth|flora|atom/.test(key)) {
    return `
      <g transform="translate(180 90)">
        <circle cx="315" cy="75" r="32" fill="#FBBF24" />
        <path d="M220 320V165" stroke="${p.ink}" stroke-width="7" stroke-linecap="round" />
        <path d="M220 220C156 220 124 166 132 108C190 110 222 156 220 220Z" fill="${p.accent}" fill-opacity="0.88" stroke="${p.ink}" stroke-width="3.5" />
        <path d="M220 185C284 185 316 132 308 74C250 76 218 122 220 185Z" fill="${p.secondary}" fill-opacity="0.88" stroke="${p.ink}" stroke-width="3.5" />
        <circle cx="145" cy="70" r="14" fill="${p.surface}" stroke="${p.accent}" stroke-width="3" />
        <circle cx="182" cy="54" r="10" fill="${p.surface}" stroke="${p.secondary}" stroke-width="3" />
      </g>
    `;
  }

  // 9. Community / Generosity / Benevolent / Kindness (open sharing heart/gift)
  if (/community|generosity|generous|benevolen|kindness|kind|share|empathy|trust|help/.test(key)) {
    return `
      <g transform="translate(195 100)">
        <circle cx="205" cy="148" r="78" fill="${p.accent}" fill-opacity="0.14" stroke="${p.accent}" stroke-width="3.5" />
        <path d="M205 188C205 188 156 154 156 122C156 105 170 94 185 94C195 94 202 100 205 108C208 100 215 94 225 94C240 94 254 105 254 122C254 154 205 188 205 188Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="3.5" />
        <path d="M72 252C112 228 156 232 198 254L188 278H90L72 252Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <path d="M338 252C298 228 254 232 212 254L222 278H320L338 252Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
      </g>
    `;
  }

  // 10. Time / Ephemeral (Hourglass)
  if (/time|ephemeral|hourglass|brief|fleeting|century|ancient|wait/.test(key)) {
    return `
      <g transform="translate(220 90)">
        <line x1="100" y1="45" x2="260" y2="45" stroke="${p.ink}" stroke-width="8" stroke-linecap="round" />
        <line x1="100" y1="305" x2="260" y2="305" stroke="${p.ink}" stroke-width="8" stroke-linecap="round" />
        <path d="M118 52H242L188 172L242 298H118L172 172Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4.5" stroke-linejoin="round" />
        <path d="M138 292H222L180 228Z" fill="${p.secondary}" />
        <path d="M144 96H216L180 156Z" fill="${p.accent}" />
        <line x1="180" y1="172" x2="180" y2="232" stroke="${p.secondary}" stroke-width="4" stroke-dasharray="4 4" />
      </g>
    `;
  }

  // 11. Mind / Puzzle / "Figure out" / Mystery / Clarity
  if (/mind|puzzle|figure out|solve|logic|focus|curious|meticulous|magnify/.test(key)) {
    return `
      <g transform="translate(190 95)">
        <rect x="82" y="74" width="110" height="110" rx="16" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <circle cx="196" cy="129" r="20" fill="${p.surface}" stroke="${p.ink}" stroke-width="4" />
        <rect x="206" y="138" width="110" height="110" rx="16" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" />
        <circle cx="261" cy="193" r="24" fill="${p.surface}" />
        <path d="M250 193L258 201L274 185" stroke="${p.accent}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="137" cy="129" r="18" fill="${p.secondary}" />
      </g>
    `;
  }

  // 12. Courage / Mountain / Strength / Acrophobia / Resilient / Architecture
  if (/courage|strength|mountain|acrophobia|height|resilient|architect|bridge|bank/.test(key)) {
    return `
      <g transform="translate(155 100)">
        <path d="M40 280L165 88L252 214L314 132L420 280Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="4.5" stroke-linejoin="round" />
        <path d="M165 88L198 140L168 154L135 136Z" fill="${p.accent}" />
        <line x1="165" y1="44" x2="165" y2="88" stroke="${p.ink}" stroke-width="4" />
        <path d="M165 44L214 58L165 72Z" fill="${p.secondary}" />
      </g>
    `;
  }

  // 13. Speed / Quickly / Velocity / Arrow / Verb action
  if (/speed|quick|fast|swift|rapid|velocity|run|rush|arrow|discover/.test(key)) {
    return `
      <g transform="translate(175 110)">
        <line x1="40" y1="110" x2="170" y2="110" stroke="${p.secondary}" stroke-width="7" stroke-linecap="round" />
        <line x1="20" y1="165" x2="210" y2="165" stroke="${p.accent}" stroke-width="9" stroke-linecap="round" />
        <line x1="65" y1="220" x2="180" y2="220" stroke="${p.secondary}" stroke-width="7" stroke-linecap="round" />
        <path d="M210 95L350 165L210 235L248 165Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
      </g>
    `;
  }

  // 14. Astronomy / Stars / Philosophy
  if (/star|astronom|sky|night|cosmos|philosophy/.test(key)) {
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

  // 15. Music / Melody / Rhythm
  if (/music|melod|symphon|song|harmon|rhythm/.test(key)) {
    return `
      <g transform="translate(195 95)">
        <rect x="64" y="180" width="22" height="86" rx="10" fill="${p.secondary}" />
        <rect x="104" y="138" width="22" height="128" rx="10" fill="${p.accent}" />
        <rect x="144" y="158" width="22" height="108" rx="10" fill="${p.secondary}" />
        <path d="M228 242V82L332 62V212" stroke="${p.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        <ellipse cx="206" cy="246" rx="28" ry="20" fill="${p.accent}" stroke="${p.ink}" stroke-width="3.5" />
        <ellipse cx="310" cy="216" rx="28" ry="20" fill="${p.secondary}" stroke="${p.ink}" stroke-width="3.5" />
      </g>
    `;
  }

  // 16. Emotions / Anger / Joy / Nervous / Warning
  if (/emotion|elated|happy|joy|angry|furious|nervous|anxious|warning|reluctant/.test(key)) {
    const isTense = /angry|furious|nervous|anxious|warning|reluctant/.test(key);
    return isTense
      ? `
        <g transform="translate(195 95)">
          <path d="M205 56L348 286H62Z" fill="${p.surface}" stroke="${p.ink}" stroke-width="5" stroke-linejoin="round" />
          <line x1="205" y1="128" x2="205" y2="210" stroke="${p.accent}" stroke-width="14" stroke-linecap="round" />
          <circle cx="205" cy="248" r="10" fill="${p.accent}" />
        </g>
      `
      : `
        <g transform="translate(195 95)">
          <circle cx="205" cy="175" r="88" fill="${p.secondary}" stroke="${p.ink}" stroke-width="4" />
          <circle cx="176" cy="158" r="9" fill="${p.ink}" />
          <circle cx="234" cy="158" r="9" fill="${p.ink}" />
          <path d="M166 196C180 222 230 222 244 196" stroke="${p.ink}" stroke-width="6" stroke-linecap="round" fill="none" />
          <path d="M205 46V68M205 282V304M76 175H98M312 175H334" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" />
        </g>
      `;
  }

  // 17. Butterfly / Entomologist / Insect (distinct from four-legged mammals!)
  if (/entomolog|butterfly|insect|moth|bee\b/.test(key)) {
    return `
      <g transform="translate(190 95)">
        <path d="M210 185C160 110 88 92 80 154C74 202 142 226 210 198Z" fill="${p.accent}" fill-opacity="0.86" stroke="${p.ink}" stroke-width="4" />
        <path d="M210 185C260 110 332 92 340 154C346 202 278 226 210 198Z" fill="${p.secondary}" fill-opacity="0.86" stroke="${p.ink}" stroke-width="4" />
        <path d="M210 202C160 220 120 264 146 286C174 304 200 250 210 218Z" fill="${p.secondary}" stroke="${p.ink}" stroke-width="3.5" />
        <path d="M210 202C260 220 300 264 274 286C246 304 220 250 210 218Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="3.5" />
        <line x1="210" y1="126" x2="210" y2="262" stroke="${p.ink}" stroke-width="8" stroke-linecap="round" />
      </g>
    `;
  }

  // 18. Flight / Bird / Airplane / Wing
  if (/airplane|aircraft|flight|bird|wing/.test(key)) {
    return `
      <g transform="translate(175 100)">
        <path d="M55 210L185 150L380 115L350 158L195 190L240 278L200 282L145 202L76 226Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <path d="M190 152L150 72L192 70L248 140Z" fill="${p.secondary}" stroke="${p.ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="40" y1="265" x2="155" y2="245" stroke="${p.secondary}" stroke-width="4" stroke-dasharray="10 8" stroke-linecap="round" />
      </g>
    `;
  }

  // 19. Friendly mammal / Pet animal (dog, cat, elephant, tiger, mouse)
  if (/animal|dog|cat|puppy|tiger|elephant|mouse|mammal|pet|wildlife/.test(key)) {
    return `
      <g transform="translate(190 95)">
        <ellipse cx="210" cy="212" rx="108" ry="86" fill="${p.surface}" stroke="${p.ink}" stroke-width="4.5" />
        <path d="M128 152L96 86L164 128Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <path d="M292 152L324 86L256 128Z" fill="${p.accent}" stroke="${p.ink}" stroke-width="4" stroke-linejoin="round" />
        <circle cx="174" cy="194" r="10" fill="${p.ink}" />
        <circle cx="246" cy="194" r="10" fill="${p.ink}" />
        <ellipse cx="210" cy="226" rx="18" ry="13" fill="${p.ink}" />
        <path d="M188 250Q210 272 232 250" stroke="${p.accent}" stroke-width="5" stroke-linecap="round" fill="none" />
        <circle cx="210" cy="296" r="14" fill="${p.secondary}" stroke="${p.ink}" stroke-width="3" />
      </g>
    `;
  }

  // 20. Bicycle / Wheel / Mobility
  if (/bicycle|bike|cycle/.test(key)) {
    return `
      <g transform="translate(160 110)">
        <circle cx="120" cy="210" r="62" fill="none" stroke="${p.ink}" stroke-width="7" />
        <circle cx="340" cy="210" r="62" fill="none" stroke="${p.ink}" stroke-width="7" />
        <circle cx="120" cy="210" r="10" fill="${p.accent}" />
        <circle cx="340" cy="210" r="10" fill="${p.accent}" />
        <path d="M120 210L205 125H305L340 210L215 210Z" fill="none" stroke="${p.accent}" stroke-width="7" stroke-linejoin="round" />
        <line x1="205" y1="125" x2="215" y2="210" stroke="${p.secondary}" stroke-width="6" />
        <line x1="185" y1="108" x2="225" y2="108" stroke="${p.ink}" stroke-width="7" stroke-linecap="round" />
        <line x1="295" y1="106" x2="328" y2="106" stroke="${p.ink}" stroke-width="7" stroke-linecap="round" />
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

  <rect x="48" y="48" width="180" height="30" rx="6" fill="${p.accent}" fill-opacity="0.14" stroke="${p.accent}" stroke-opacity="0.35" stroke-width="1.5" />
  <text x="138" y="68" text-anchor="middle" fill="${p.accent}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" letter-spacing="1.6">${motifXml}</text>

  ${renderMotifIllustration(cleanWord, cleanMotif, p)}

  <rect x="48" y="456" width="704" height="96" rx="12" fill="${p.surface}" fill-opacity="0.94" stroke="${p.accent}" stroke-opacity="0.24" stroke-width="1.5" />
  <text x="72" y="497" fill="${p.ink}" font-family="Georgia, serif" font-size="32" font-weight="700">${wordXml}</text>
  <text x="72" y="528" fill="${p.ink}" fill-opacity="0.72" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="500">${captionXml}</text>
</svg>`;
}
