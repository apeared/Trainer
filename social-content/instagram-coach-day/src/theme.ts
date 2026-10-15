/**
 * Design tokens for the reel. Brand values come from packages/tokens (theme "brand", dark mode):
 * black #0A0A0A + orange #FF9A1F, Vazirmatn. Everything visual reads from here.
 */
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  bg: '#0A0A0A',
  surface: '#141414',
  surfaceSunken: '#0F0F0F',
  surfaceElevated: '#1C1C1C',
  border: '#2A2A2A',
  borderStrong: '#4A4A4A',
  text: '#FFFFFF',
  textSecondary: '#D4D4D4',
  textMuted: '#A3A3A3',
  orange: '#FF9A1F',
  orangeHover: '#FFA940',
  orangeText: '#FFB255',
  onOrange: '#111418',
  error: '#F87171',
  success: '#4ADE80',
  info: '#60A5FA',
  record: '#FACC15',
  // off-brand "other apps" accents — generic dots only, no third-party logos
  appGreen: '#3DDC84',
  appBlue: '#38A6E8',
  appPink: '#E1306C',
  appYellow: '#F5C400',
  // gorilla
  fur: '#232327',
  furLight: '#3a3a40',
  furSilver: '#6c6c74',
  skin: '#4a4442',
  skinDark: '#2e2a29',
  skinLight: '#635b57',
  iris: '#7a4a1f',
};

export const FONT = "'Vazirmatn FD', 'Vazirmatn', system-ui, sans-serif";

/** Safe area for Instagram Reels (top UI ~220px, bottom caption/CTA ~380px). */
export const SAFE = { top: 230, bottom: 400, side: 70 };

/** Persian digits for any number shown on screen. */
export const fa = (s: string | number) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]);

/** Seeded PRNG (mulberry32) — deterministic across renders. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth deterministic noise in [-1,1] for camera shake / idle motion. */
export const wobble = (t: number, seed = 0) =>
  (Math.sin(t * 1.7 + seed) * 0.5 + Math.sin(t * 2.9 + seed * 2.1) * 0.3 + Math.sin(t * 5.3 + seed * 0.7) * 0.2);
