import type { CSSProperties } from 'react';

type Rgb = [number, number, number];

const toRgb = (hex: string): Rgb => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 0xff, n & 0xff];
};

const toHex = (rgb: number[]) =>
  '#' + rgb.map((v) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Shift every channel by `pct` percent of 255 (negative = darker). */
const shade = (hex: string, pct: number) => toHex(toRgb(hex).map((c) => c + (255 * pct) / 100));

/** Blend toward white; `amount` is the share of white (0–1). */
const tint = (hex: string, amount: number) => toHex(toRgb(hex).map((c) => c * (1 - amount) + 255 * amount));

/** WCAG relative luminance. */
function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colours (1–21). */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const DARK_TEXT = '#1a1a1a';
const WHITE = '#ffffff';

/** White or near-black, whichever reads better on `bg`. */
export const textOn = (bg: string) => (contrast(bg, WHITE) >= contrast(bg, DARK_TEXT) ? WHITE : DARK_TEXT);

/** Darkens `hex` step by step until it reaches `ratio` contrast against white. */
function readableOnWhite(hex: string, ratio: number) {
  let c = hex;
  for (let i = 0; i < 20 && contrast(c, WHITE) < ratio; i++) c = shade(c, -5);
  return c;
}

/** True when white header text would be hard to read, so the badge switches to dark text. */
export const isLightColour = (hex: string) => textOn(hex) !== WHITE;

export function themeVars(hex: string): CSSProperties {
  return {
    '--primary': hex,
    '--on-primary': textOn(hex),
    // Name and role are printed on white, so keep them readable even for pale theme colours.
    '--primary-dark': readableOnWhite(shade(hex, -20), 4.5),
    '--primary-mid': readableOnWhite(shade(hex, 10), 4.5),
    '--primary-light': tint(hex, 0.9),
    '--accent': tint(hex, 0.6),
  } as CSSProperties;
}
