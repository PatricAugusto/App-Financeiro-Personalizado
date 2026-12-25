export const HEX = {
  void: '#0A0B0A',
  panel: '#111310',
  raised: '#191C17',
  line: '#2C3127',
  acid: '#CCF53B',
  bone: '#ECEDE4',
  ash: '#8E9386',
  alert: '#FF4D3D',
  warn: '#FFB020',
} as const;

export const FONT = {
  regular: 'IBMPlexMono_400Regular',
  medium: 'IBMPlexMono_600SemiBold',
  bold: 'IBMPlexMono_700Bold',
} as const;

export const CATEGORY_ICONS = [
  'food',
  'transport',
  'home',
  'leisure',
  'work',
  'other',
  'cart',
  'health',
  'bill',
  'pet',
  'gift',
  'energy',
  'travel',
  'coin',
  'tool',
  'signal',
] as const;

export type CategoryIconName = (typeof CATEGORY_ICONS)[number];

export const CATEGORY_COLORS = [
  '#CCF53B',
  '#35E0D0',
  '#ECEDE4',
  '#FFB020',
  '#FF4D3D',
  '#B58CFF',
  '#FF3EA5',
  '#8E9386',
];

// Categorias gravadas por versões anteriores continuam no banco com os ícones
// e cores antigos; a tradução acontece só na exibição.
const LEGACY_ICONS: Record<string, CategoryIconName> = {
  '🍽️': 'food',
  '🐎': 'transport',
  '🏰': 'home',
  '🎭': 'leisure',
  '💰': 'work',
  '⚔️': 'other',
  '🛒': 'cart',
  '🧪': 'health',
  '📜': 'bill',
  '🐾': 'pet',
  '🎁': 'gift',
  '🕯️': 'energy',
  '🧭': 'travel',
  '🪙': 'coin',
  '🛠️': 'tool',
  '📯': 'signal',
  '📌': 'other',
};

const LEGACY_COLORS: Record<string, string> = {
  '#B8343E': '#FF4D3D',
  '#5FC3C8': '#35E0D0',
  '#6FA84B': '#CCF53B',
  '#E8833A': '#FFB020',
  '#7A5AA6': '#B58CFF',
  '#EADBB8': '#ECEDE4',
  '#D9B35C': '#FF3EA5',
  '#2F4A36': '#8E9386',
};

export function resolveCategoryIcon(icon: string | undefined): CategoryIconName {
  if (icon && (CATEGORY_ICONS as readonly string[]).includes(icon)) {
    return icon as CategoryIconName;
  }
  return (icon && LEGACY_ICONS[icon]) || 'other';
}

export function resolveCategoryColor(color: string) {
  return LEGACY_COLORS[color.toUpperCase()] ?? color;
}
