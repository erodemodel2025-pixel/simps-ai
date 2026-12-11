import React from 'react';
import type { WordassicZoneId } from '../data/wordassicData';

export const ParkEntranceSignSVG: React.FC<{ className?: string }> = ({ className = 'w-full max-w-md h-auto' }) => (
  <svg
    viewBox="0 0 480 220"
    className={className}
    role="img"
    aria-label="Wordassic Park illustrated wooden entrance signboard"
  >
    {/* Soft sky & distant canopy */}
    <ellipse cx="240" cy="198" rx="200" ry="14" fill="#143624" opacity="0.14" />
    {/* Left & Right jungle ferns */}
    <g fill="#2D5A3D">
      <path d="M52 195 C30 155, 45 120, 74 102 C64 134, 72 168, 86 195 Z" />
      <path d="M24 195 C14 166, 20 144, 42 132 C38 158, 44 176, 56 195 Z" opacity="0.75" />
      <path d="M428 195 C450 155, 435 120, 406 102 C416 134, 408 168, 394 195 Z" />
      <path d="M456 195 C466 166, 460 144, 438 132 C442 158, 436 176, 424 195 Z" opacity="0.75" />
    </g>

    {/* Wooden posts */}
    <rect x="92" y="42" width="22" height="154" rx="5" fill="#6B4C35" />
    <rect x="366" y="42" width="22" height="154" rx="5" fill="#6B4C35" />
    <rect x="98" y="42" width="6" height="154" fill="#8A6447" opacity="0.45" />
    <rect x="372" y="42" width="6" height="154" fill="#8A6447" opacity="0.45" />

    {/* Hanging vine */}
    <path
      d="M90 54 Q170 72 240 50 Q310 72 390 54"
      fill="none"
      stroke="#2D5A3D"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <ellipse cx="145" cy="64" rx="7" ry="4" fill="#3B7A50" transform="rotate(-20 145 64)" />
    <ellipse cx="335" cy="64" rx="7" ry="4" fill="#3B7A50" transform="rotate(20 335 64)" />

    {/* Main Wooden Plank Signboard */}
    <rect x="74" y="54" width="332" height="104" rx="14" fill="#5A3E2B" stroke="#D97706" strokeWidth="3" />
    <rect x="84" y="63" width="312" height="86" rx="10" fill="#143624" stroke="#B45309" strokeWidth="1.5" />

    {/* Sign Corner Nails */}
    <circle cx="95" cy="74" r="3.5" fill="#FBBF24" />
    <circle cx="385" cy="74" r="3.5" fill="#FBBF24" />
    <circle cx="95" cy="138" r="3.5" fill="#FBBF24" />
    <circle cx="385" cy="138" r="3.5" fill="#FBBF24" />

    {/* Small dinosaur silhouette perched on top right */}
    <g transform="translate(320, 12)" fill="#2D5A3D">
      <path d="M12 40 C14 26, 22 14, 34 12 C42 10, 48 14, 52 10 C56 6, 62 8, 60 14 C56 20, 46 20, 44 26 L44 40 L38 40 L38 30 L26 30 L26 40 Z" />
    </g>

    <text x="240" y="92" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700" letterSpacing="3">
      SIMPS AI
    </text>
    <text x="240" y="122" textAnchor="middle" fill="#FAF8F4" fontSize="22" fontWeight="800">
      DISCOVERY CURATIONS
    </text>
    <text x="240" y="140" textAnchor="middle" fill="#A7F3D0" fontSize="10.5" fontWeight="600" letterSpacing="1.5">
      RARE WORDS &amp; MOOD PALETTES
    </text>
  </svg>
);

export const ZoneIllustrationSVG: React.FC<{ zone: WordassicZoneId; className?: string }> = ({
  zone,
  className = 'h-14 w-14',
}) => {
  switch (zone) {
    case 'rare-forest':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#DCFCE7" />
          <path d="M32 10 L18 34 H26 L15 48 H49 L38 34 H46 Z" fill="#143624" />
          <rect x="29" y="48" width="6" height="9" fill="#6B4C35" />
          <circle cx="48" cy="17" r="4" fill="#FBBF24" />
        </svg>
      );
    case 'beautiful-garden':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#ECFDF5" />
          <path d="M32 52 V28" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="22" r="6" fill="#FBBF24" />
          <circle cx="24" cy="20" r="5" fill="#F472B6" />
          <circle cx="40" cy="20" r="5" fill="#F472B6" />
          <circle cx="32" cy="13" r="5" fill="#FB7185" />
          <ellipse cx="24" cy="40" rx="6" ry="3.5" fill="#2D5A3D" transform="rotate(-25 24 40)" />
        </svg>
      );
    case 'power-canyon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#FEF3C7" />
          <path d="M8 52 L22 18 L32 36 L44 14 L56 52 Z" fill="#92400E" />
          <path d="M22 18 L27 28 L19 30 Z" fill="#FDE68A" />
          <path d="M44 14 L49 25 L41 26 Z" fill="#FDE68A" />
        </svg>
      );
    case 'idiom-jungle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#D1FAE5" />
          <path d="M12 16 Q32 36 52 16" fill="none" stroke="#143624" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="22" cy="26" rx="7" ry="4" fill="#2D5A3D" transform="rotate(20 22 26)" />
          <ellipse cx="42" cy="26" rx="7" ry="4" fill="#2D5A3D" transform="rotate(-20 42 26)" />
          <path d="M16 50 C20 34, 44 34, 48 50 Z" fill="#059669" />
        </svg>
      );
    case 'ancient-ruins':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#F3E8D8" />
          <rect x="14" y="46" width="36" height="6" rx="2" fill="#6B4C35" />
          <rect x="18" y="24" width="7" height="22" fill="#8A6447" />
          <rect x="29" y="28" width="7" height="18" fill="#8A6447" />
          <rect x="40" y="24" width="7" height="22" fill="#8A6447" />
          <rect x="15" y="18" width="34" height="6" rx="2" fill="#6B4C35" />
        </svg>
      );
    case 'fossil-zone':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#FDE68A" />
          <path
            d="M34 32 m-14 0 a 14 14 0 1 0 28 0 a 11 11 0 1 0 -22 0 a 7 7 0 1 0 14 0"
            fill="none"
            stroke="#6B4C35"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'mystery-cave':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#E2E8F0" />
          <path d="M10 52 C12 20, 52 20, 54 52 Z" fill="#334155" />
          <path d="M22 52 C24 32, 40 32, 42 52 Z" fill="#0F172A" />
          <circle cx="32" cy="40" r="3" fill="#FBBF24" />
        </svg>
      );
    case 'random-river':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#E0F2FE" />
          <path d="M12 22 Q26 14 34 28 T52 44" fill="none" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
          <path d="M10 38 Q24 30 32 42 T52 52" fill="none" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'dino-track':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#ECFCCB" />
          <ellipse cx="32" cy="40" rx="10" ry="8" fill="#3F6212" />
          <ellipse cx="20" cy="24" rx="4" ry="8" fill="#3F6212" transform="rotate(-18 20 24)" />
          <ellipse cx="32" cy="20" rx="4" ry="9" fill="#3F6212" />
          <ellipse cx="44" cy="24" rx="4" ry="8" fill="#3F6212" transform="rotate(18 44 24)" />
        </svg>
      );
    case 'treasure-island':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#FEF9C3" />
          <rect x="16" y="28" width="32" height="20" rx="4" fill="#92400E" />
          <path d="M16 28 C16 18, 48 18, 48 28 Z" fill="#B45309" />
          <rect x="29" y="27" width="6" height="8" rx="1" fill="#FBBF24" />
        </svg>
      );
  }
};
