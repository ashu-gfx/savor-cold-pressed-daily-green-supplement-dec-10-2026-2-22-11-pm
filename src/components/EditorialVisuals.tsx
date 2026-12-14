import React from 'react';

interface AvatarProps {
  variant: 'sarah' | 'marcus' | 'elena' | 'noah';
  className?: string;
}

export const EditorialAvatar: React.FC<AvatarProps> = ({ variant, className = 'w-9 h-9' }) => {
  const palettes = {
    sarah: { bg: '#D8C7B8', skin: '#E7B99B', hair: '#3B2820', shirt: '#5B6950', accent: '#B87A65' },
    marcus: { bg: '#B9C8D0', skin: '#8D5A3C', hair: '#1B1A18', shirt: '#2D3843', accent: '#6B422B' },
    elena: { bg: '#CFD4C8', skin: '#F0CBB2', hair: '#6A442E', shirt: '#1E2421', accent: '#C48A72' },
    noah: { bg: '#C6D1CC', skin: '#C78E6B', hair: '#23201E', shirt: '#49584C', accent: '#9B6549' },
  }[variant];

  return (
    <svg
      viewBox="0 0 64 64"
      className={`${className} rounded-full shrink-0`}
      role="img"
      aria-label={`${variant} portrait`}
    >
      <circle cx="32" cy="32" r="32" fill={palettes.bg} />
      {/* Shoulders */}
      <path d="M12 64 C14 48, 22 44, 32 44 C42 44, 50 48, 52 64 Z" fill={palettes.shirt} />
      {/* Neck */}
      <rect x="27" y="36" width="10" height="12" rx="4" fill={palettes.skin} />
      {/* Hair back */}
      {variant === 'sarah' || variant === 'elena' ? (
        <ellipse cx="32" cy="27" rx="16" ry="18" fill={palettes.hair} />
      ) : null}
      {/* Face */}
      <ellipse cx="32" cy="27" rx="12" ry="14" fill={palettes.skin} />
      {/* Hair crown */}
      {variant === 'marcus' || variant === 'noah' ? (
        <path
          d="M20 24 C20 13, 44 13, 44 24 C42 19, 22 19, 20 24 Z"
          fill={palettes.hair}
        />
      ) : (
        <path
          d="M19 26 C19 12, 45 12, 45 26 C40 18, 28 18, 19 26 Z"
          fill={palettes.hair}
        />
      )}
      {/* Eyes & friendly smile */}
      <circle cx="27.5" cy="26.5" r="1.4" fill="#1D1F1D" />
      <circle cx="36.5" cy="26.5" r="1.4" fill="#1D1F1D" />
      <path
        d="M28 32 Q32 35.5 36 32"
        fill="none"
        stroke={palettes.accent}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const PackagingArticleArtwork: React.FC = () => (
  <svg
    viewBox="0 0 480 300"
    className="w-full h-full object-cover"
    role="img"
    aria-label="97% plant-based bio-carton fiber and botanical illustration"
  >
    <defs>
      <linearGradient id="pkgBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E9E5DC" />
        <stop offset="100%" stopColor="#D7D1C5" />
      </linearGradient>
    </defs>
    <rect width="480" height="300" fill="url(#pkgBg)" />
    {/* Nordic spruce geometric silhouettes */}
    <g opacity="0.16" fill="#3B4935">
      <polygon points="80,260 115,155 150,260" />
      <polygon points="120,260 165,120 210,260" />
      <polygon points="330,260 375,145 420,260" />
    </g>
    {/* Carton flat silhouette + botanical leaf overlay */}
    <rect x="172" y="54" width="136" height="196" rx="10" fill="#F6F3EC" stroke="#B6AFA2" strokeWidth="2" />
    <path d="M172 98 L240 66 L308 98" fill="none" stroke="#C5BEB0" strokeWidth="2" />
    <circle cx="240" cy="146" r="34" fill="#5B6950" />
    <path
      d="M225 160 C228 136, 248 128, 258 130 C256 146, 242 162, 225 160 Z"
      fill="#DFE5D8"
    />
    <text
      x="240"
      y="214"
      textAnchor="middle"
      fill="#151715"
      fontSize="24"
      fontWeight="600"
      fontFamily="Plus Jakarta Sans, sans-serif"
    >
      97%
    </text>
    <text
      x="240"
      y="232"
      textAnchor="middle"
      fill="#5F645E"
      fontSize="10"
      letterSpacing="1.4"
      fontFamily="DM Sans, sans-serif"
    >
      NORDIC FSC® FIBER
    </text>
  </svg>
);

export const SunriseHabitArtwork: React.FC = () => (
  <svg
    viewBox="0 0 480 280"
    className="w-full h-full object-cover"
    role="img"
    aria-label="Morning vitality sunrise and outdoor movement illustration"
  >
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#9EC3DB" />
        <stop offset="65%" stopColor="#DFEAD6" />
        <stop offset="100%" stopColor="#729B56" />
      </linearGradient>
    </defs>
    <rect width="480" height="280" fill="url(#skyGrad)" />
    {/* Morning sun */}
    <circle cx="355" cy="90" r="44" fill="#F9CE6F" opacity="0.92" />
    <circle cx="355" cy="90" r="66" fill="#F9CE6F" opacity="0.22" />
    {/* Rolling green hills */}
    <path d="M0 210 Q140 165 280 198 T480 185 L480 280 L0 280 Z" fill="#5D8446" />
    <path d="M0 232 Q180 205 340 228 T480 218 L480 280 L0 280 Z" fill="#466834" />
    {/* Three joyful morning runners */}
    <g transform="translate(115, 130)">
      <circle cx="24" cy="14" r="9" fill="#1E2421" />
      <path d="M18 26 L30 26 L36 62 L24 62 Z" fill="#E87B35" />
      <path d="M14 34 L28 28 L42 18" stroke="#1E2421" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M22 62 L14 88 M30 62 L40 86" stroke="#1E2421" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g transform="translate(195, 118)">
      <circle cx="24" cy="14" r="9.5" fill="#1E2421" />
      <path d="M16 26 L32 26 L36 66 L20 66 Z" fill="#F4C144" />
      <path d="M10 18 L24 28 L42 16" stroke="#1E2421" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M22 66 L16 94 M32 66 L42 92" stroke="#1E2421" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g transform="translate(278, 136)">
      <circle cx="22" cy="14" r="8.5" fill="#1E2421" />
      <path d="M15 25 L29 25 L32 58 L18 58 Z" fill="#327A9E" />
      <path d="M12 20 L24 27 L38 22" stroke="#1E2421" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M20 58 L14 82 M27 58 L35 80" stroke="#1E2421" strokeWidth="4.5" strokeLinecap="round" />
    </g>
  </svg>
);
