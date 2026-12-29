import type { CSSProperties } from 'react';
import type { ColorKey } from '../types';

export interface PaletteEntry {
  /** Friendly name shown in the colour picker. */
  label: string;
  /** Main accent, used for icons and bars. */
  base: string;
  /** Deep shade, used for hero gradients. */
  dark: string;
  /** Soft tint, used for subtle surfaces. */
  soft: string;
  /** Slightly stronger tint for gradients. */
  mist: string;
}

export const PALETTE: Record<ColorKey, PaletteEntry> = {
  amber: {
    label: 'Amber',
    base: '#B9612B',
    dark: '#653414',
    soft: '#F7E7D8',
    mist: '#EBC5A3',
  },
  teal: {
    label: 'Teal',
    base: '#1D7A74',
    dark: '#0E4642',
    soft: '#DCEFEA',
    mist: '#A9D8CF',
  },
  ocean: {
    label: 'Ocean',
    base: '#2F6F9F',
    dark: '#173F5E',
    soft: '#DFEBF6',
    mist: '#B1CDE4',
  },
  moss: {
    label: 'Moss',
    base: '#5D7A2E',
    dark: '#334619',
    soft: '#E9F0DA',
    mist: '#C4D7A2',
  },
  rose: {
    label: 'Rose',
    base: '#AF4760',
    dark: '#602838',
    soft: '#F7E1E7',
    mist: '#E4B1BE',
  },
  plum: {
    label: 'Plum',
    base: '#774783',
    dark: '#3F2649',
    soft: '#EFE2F2',
    mist: '#CFB1D7',
  },
  indigo: {
    label: 'Indigo',
    base: '#465D9E',
    dark: '#24325C',
    soft: '#E3E8F5',
    mist: '#B5C1E1',
  },
  gold: {
    label: 'Gold',
    base: '#92701A',
    dark: '#4F3C0C',
    soft: '#F5ECCF',
    mist: '#E1CB8D',
  },
  slate: {
    label: 'Slate',
    base: '#4F6879',
    dark: '#293B48',
    soft: '#E4EBF0',
    mist: '#B8C8D3',
  },
  clay: {
    label: 'Clay',
    base: '#A34F38',
    dark: '#5A2A1E',
    soft: '#F5E1DA',
    mist: '#E0B3A4',
  },
  berry: {
    label: 'Berry',
    base: '#A33F76',
    dark: '#58203F',
    soft: '#F5E0EB',
    mist: '#DEAEC7',
  },
  pine: {
    label: 'Pine',
    base: '#2B6B55',
    dark: '#163B2E',
    soft: '#DDEDE6',
    mist: '#A9D0C1',
  },
};

export const COLOR_KEYS = Object.keys(PALETTE) as ColorKey[];

export function paletteFor(color: ColorKey): PaletteEntry {
  return PALETTE[color] ?? PALETTE.pine;
}

/** CSS custom properties for a given accent. */
export function colorVars(color: ColorKey): CSSProperties {
  const p = paletteFor(color);
  return {
    '--accent': p.base,
    '--accent-dark': p.dark,
    '--accent-soft': p.soft,
    '--accent-mist': p.mist,
  } as CSSProperties;
}
