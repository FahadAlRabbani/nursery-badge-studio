import type { AppData } from '../types';

export const THEMES = [
  { name: 'Forest Green', hex: '#2e7d32' },
  { name: 'Ocean Blue', hex: '#1565c0' },
  { name: 'Royal Purple', hex: '#6a1b9a' },
  { name: 'Warm Orange', hex: '#e65100' },
  { name: 'Berry Pink', hex: '#880e4f' },
  { name: 'Teal', hex: '#00695c' },
  { name: 'Slate Grey', hex: '#37474f' },
  { name: 'Ruby Red', hex: '#b71c1c' },
] as const;

export const SIZE_LIMITS = {
  logoSizeMm: { min: 6, max: 24, step: 1, fallback: 12 },
  nameSizePt: { min: 6, max: 14, step: 1, fallback: 9 },
  roleSizePt: { min: 5, max: 12, step: 1, fallback: 6 },
  sublabelSizePt: { min: 3, max: 8, step: 0.5, fallback: 4.5 },
} as const;

export const DEFAULT_DATA: AppData = {
  nurseryName: 'Your Nursery',
  motto: 'Where every child comes first',
  logoSrc: null,
  primaryColor: THEMES[0].hex,
  logoSizeMm: SIZE_LIMITS.logoSizeMm.fallback,
  nameSizePt: SIZE_LIMITS.nameSizePt.fallback,
  roleSizePt: SIZE_LIMITS.roleSizePt.fallback,
  sublabelSizePt: SIZE_LIMITS.sublabelSizePt.fallback,
  staff: [],
  nextId: 1,
};

export const DEFAULT_ROLE = 'Staff Member';
