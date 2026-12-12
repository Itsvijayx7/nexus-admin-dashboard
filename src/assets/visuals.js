/**
 * Deterministic crisp SVG data-URI generators for avatars and product thumbnails.
 * Guarantees zero broken images offline or across strict environments while
 * providing tailored, enterprise-grade visuals per user/category.
 */

const AVATAR_PALETTES = [
  { bg: '#EEF2FF', fg: '#4338CA', ring: '#C7D2FE' },
  { bg: '#ECFDF5', fg: '#047857', ring: '#A7F3D0' },
  { bg: '#EFF6FF', fg: '#1D4ED8', ring: '#BFDBFE' },
  { bg: '#FEF3C7', fg: '#B45309', ring: '#FDE68A' },
  { bg: '#F5F3FF', fg: '#6D28D9', ring: '#DDD6FE' },
  { bg: '#FFF1F2', fg: '#BE123C', ring: '#FECDD3' },
  { bg: '#ECFEFF', fg: '#0E7490', ring: '#A5F3FC' },
  { bg: '#F1F5F9', fg: '#334155', ring: '#CBD5E1' },
];

const CATEGORY_VISUALS = {
  Electronics: {
    bg: '#EEF2FF',
    accent: '#4F46E5',
    secondary: '#818CF8',
    motif: 'monitor',
  },
  Audio: {
    bg: '#ECFDF5',
    accent: '#059669',
    secondary: '#34D399',
    motif: 'headphones',
  },
  Wearables: {
    bg: '#EFF6FF',
    accent: '#2563EB',
    secondary: '#60A5FA',
    motif: 'watch',
  },
  Accessories: {
    bg: '#FEF3C7',
    accent: '#D97706',
    secondary: '#FBBF24',
    motif: 'keyboard',
  },
  Software: {
    bg: '#F5F3FF',
    accent: '#7C3AED',
    secondary: '#A78BFA',
    motif: 'cloud',
  },
  Workspace: {
    bg: '#ECFEFF',
    accent: '#0891B2',
    secondary: '#22D3EE',
    motif: 'desk',
  },
};

function hashString(value = '') {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function createAvatarDataUri(name = 'User', seed = '') {
  const idx = hashString(`${name}:${seed}`) % AVATAR_PALETTES.length;
  const palette = AVATAR_PALETTES[idx];
  const initials = getInitials(name);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96" fill="none">
    <rect width="96" height="96" rx="48" fill="${palette.bg}" />
    <circle cx="48" cy="48" r="45" stroke="${palette.ring}" stroke-width="2" />
    <text x="48" y="54" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="30" font-weight="600" letter-spacing="-0.02em" fill="${palette.fg}">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function getMotifMarkup(motif, accent, secondary) {
  switch (motif) {
    case 'headphones':
      return `
        <path d="M26 54v-8a22 22 0 0 1 44 0v8" stroke="${accent}" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="21" y="49" width="11" height="21" rx="5" fill="${accent}"/>
        <rect x="64" y="49" width="11" height="21" rx="5" fill="${accent}"/>
        <circle cx="48" cy="46" r="9" fill="${secondary}" opacity="0.28"/>
      `;
    case 'watch':
      return `
        <rect x="38" y="18" width="20" height="12" rx="3" fill="${secondary}"/>
        <rect x="38" y="66" width="20" height="12" rx="3" fill="${secondary}"/>
        <rect x="30" y="27" width="36" height="42" rx="10" fill="${accent}"/>
        <rect x="35" y="32" width="26" height="32" rx="6" fill="#0F172A"/>
        <path d="M48 41v8l5 3" stroke="${secondary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    case 'keyboard':
      return `
        <rect x="16" y="34" width="64" height="30" rx="6" fill="${accent}"/>
        <rect x="22" y="40" width="8" height="6" rx="1.5" fill="#FFFFFF" opacity="0.9"/>
        <rect x="33" y="40" width="8" height="6" rx="1.5" fill="#FFFFFF" opacity="0.9"/>
        <rect x="44" y="40" width="8" height="6" rx="1.5" fill="#FFFFFF" opacity="0.9"/>
        <rect x="55" y="40" width="8" height="6" rx="1.5" fill="#FFFFFF" opacity="0.9"/>
        <rect x="66" y="40" width="8" height="6" rx="1.5" fill="${secondary}"/>
        <rect x="22" y="50" width="12" height="6" rx="1.5" fill="#FFFFFF" opacity="0.8"/>
        <rect x="37" y="50" width="24" height="6" rx="1.5" fill="#FFFFFF" opacity="0.95"/>
        <rect x="64" y="50" width="10" height="6" rx="1.5" fill="#FFFFFF" opacity="0.8"/>
      `;
    case 'cloud':
      return `
        <rect x="20" y="24" width="56" height="48" rx="10" fill="${accent}"/>
        <rect x="26" y="31" width="18" height="4" rx="2" fill="#FFFFFF" opacity="0.85"/>
        <rect x="26" y="40" width="44" height="10" rx="3" fill="${secondary}" opacity="0.5"/>
        <rect x="26" y="54" width="20" height="10" rx="3" fill="#FFFFFF" opacity="0.85"/>
        <rect x="50" y="54" width="20" height="10" rx="3" fill="#FFFFFF" opacity="0.4"/>
      `;
    case 'desk':
      return `
        <rect x="20" y="36" width="56" height="8" rx="3" fill="${accent}"/>
        <rect x="26" y="44" width="5" height="28" rx="2" fill="${secondary}"/>
        <rect x="65" y="44" width="5" height="28" rx="2" fill="${secondary}"/>
        <rect x="37" y="22" width="22" height="14" rx="3" fill="#0F172A"/>
      `;
    case 'monitor':
    default:
      return `
        <rect x="19" y="25" width="58" height="38" rx="6" fill="${accent}"/>
        <rect x="24" y="30" width="48" height="28" rx="3" fill="#0F172A"/>
        <path d="M31 49l9-8 7 5 11-11" stroke="${secondary}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="42" y="63" width="12" height="6" fill="${accent}"/>
        <rect x="34" y="69" width="28" height="4" rx="2" fill="${secondary}"/>
      `;
  }
}

export function createProductImageDataUri(name = 'Product', category = 'Electronics', index = 0) {
  const theme = CATEGORY_VISUALS[category] || CATEGORY_VISUALS.Electronics;
  const badgeCode = (hashString(`${name}:${index}`) % 90) + 10;
  const motifMarkup = getMotifMarkup(theme.motif, theme.accent, theme.secondary);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 96 96" fill="none">
    <rect width="96" height="96" rx="16" fill="${theme.bg}" />
    <circle cx="78" cy="18" r="14" fill="${theme.secondary}" opacity="0.18" />
    ${motifMarkup}
    <rect x="12" y="79" width="24" height="10" rx="4" fill="${theme.accent}" opacity="0.16" />
    <text x="24" y="86.5" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="6.5" font-weight="600" fill="${theme.accent}">NX-${badgeCode}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
