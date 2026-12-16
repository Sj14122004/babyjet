import type { OrderStatus } from '@/types';

// Mint sky, white cards, one teal accent, and near-black for the main action on each screen.
export interface Palette {
  /** Flat colour behind headers and loading states; equals the first gradient stop so they join up. */
  background: string;
  gradient: readonly [string, string, string];
  /** Feature panels (home hero, sign-in artwork). */
  heroGradient: readonly [string, string, string];
  /** The selected tab. */
  accentGradient: readonly [string, string];
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  /** Main buttons. */
  ink: string;
  onInk: string;
  border: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  overlay: string;
}

export const lightPalette: Palette = {
  background: '#D5EFEA',
  gradient: ['#D5EFEA', '#E6F5F1', '#F1F9F6'],
  heroGradient: ['#FFFFFF', '#C9EEEC', '#8FDCE0'],
  accentGradient: ['#9BE8EC', '#1FB5C4'],
  surface: '#FFFFFF',
  surfaceAlt: '#E8F4F1',
  text: '#101C1B',
  textMuted: '#52655F',
  primary: '#0B7683',
  onPrimary: '#FFFFFF',
  primarySoft: '#D3F0F1',
  ink: '#101414',
  onInk: '#FFFFFF',
  border: '#BFDDD7',
  success: '#1A7350',
  successSoft: '#DAF3E6',
  warning: '#855300',
  warningSoft: '#FFEBC2',
  danger: '#B3261E',
  dangerSoft: '#FCE6E3',
  overlay: 'rgba(16,28,27,0.45)',
};

export const darkPalette: Palette = {
  background: '#10292B',
  gradient: ['#10292B', '#0C1E20', '#0A181A'],
  heroGradient: ['#1B3A3D', '#17494E', '#14606A'],
  accentGradient: ['#7FE0E6', '#1FB5C4'],
  surface: '#17302F',
  surfaceAlt: '#203D3C',
  text: '#EDF8F5',
  textMuted: '#A5BFBA',
  primary: '#6BD6DF',
  onPrimary: '#05272B',
  primarySoft: '#154449',
  ink: '#EDF8F5',
  onInk: '#0C1E20',
  border: '#2C4D4B',
  success: '#6FD3A3',
  successSoft: '#17402F',
  warning: '#F2C05C',
  warningSoft: '#453514',
  danger: '#FF9A91',
  dangerSoft: '#472523',
  overlay: 'rgba(0,0,0,0.6)',
};

/** Outfit, loaded in the root layout. Each weight is its own family, so use AppText or these names. */
export const font = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 16, lg: 22, xl: 32, pill: 999 } as const;
export const fontSize = { caption: 12, small: 14, body: 16, heading: 18, title: 24, display: 32 } as const;

/** Minimum touch target on both platforms. */
export const TOUCH = 48;

/** From this width the app uses its website layout: top navigation and side-by-side columns. */
export const WIDE = 900;
export const PAGE_WIDTH = 1180;
export const NARROW_WIDTH = 720;

export function statusColors(status: OrderStatus, p: Palette): { bg: string; fg: string } {
  switch (status) {
    case 'PENDING':
      return { bg: p.warningSoft, fg: p.warning };
    case 'CONFIRMED':
    case 'PREPARING':
    case 'DISPATCHED':
      return { bg: p.primarySoft, fg: p.primary };
    case 'DELIVERED':
      return { bg: p.successSoft, fg: p.success };
    case 'REJECTED':
      return { bg: p.dangerSoft, fg: p.danger };
    case 'CANCELLED':
      return { bg: p.surfaceAlt, fg: p.textMuted };
  }
}
