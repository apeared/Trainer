import React from 'react';
import { spring, useCurrentFrame, interpolate } from 'remotion';
import { C, FONT } from '../theme';

export const sp = (f: number, cfg: Partial<{ damping: number; mass: number; stiffness: number }> = {}) =>
  spring({ frame: f, fps: 30, config: { damping: 14, mass: 0.7, stiffness: 170, ...cfg } });

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInOut = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const range = (f: number, a: number, b: number) => clamp((f - a) / (b - a));

/**
 * Kinetic Persian headline. Words (never letters — Persian glyphs must stay joined) spring in
 * one after another, right-to-left. `hi` = indices of words drawn in brand orange.
 */
export const Kinetic: React.FC<{
  text: string;
  at: number; // local frame the first word lands
  size?: number;
  hi?: number[];
  color?: string;
  stagger?: number;
  out?: number; // local frame to exit
  weight?: number;
  style?: React.CSSProperties;
  from?: 'down' | 'up' | 'zoom';
  lineHeight?: number;
}> = ({ text, at, size = 110, hi = [], color = C.text, stagger = 3, out, weight = 800, style, from = 'down', lineHeight = 1.25 }) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const exitP = out != null ? easeInOut(range(f, out, out + 8)) : 0;
  return (
    <div
      style={{
        direction: 'rtl',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: size * 0.26,
        fontFamily: FONT,
        fontWeight: weight,
        fontSize: size,
        lineHeight,
        color,
        textAlign: 'center',
        opacity: 1 - exitP,
        transform: `translateY(${-exitP * 40}px) scale(${1 - exitP * 0.06})`,
        ...style,
      }}
    >
      {words.map((w, i) => {
        if (w === '|') return <div key={i} style={{ flexBasis: '100%', height: 0 }} />;
        const p = sp(f - at - i * stagger, { damping: 13, stiffness: 190 });
        const pr = clamp(p, 0, 1.2);
        const t =
          from === 'zoom'
            ? `scale(${lerp(2.2, 1, pr)})`
            : `translateY(${(from === 'down' ? 1 : -1) * (1 - pr) * size * 0.7}px) scale(${lerp(0.7, 1, pr)})`;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transform: t,
              opacity: clamp(p * 2),
              filter: `blur(${(1 - clamp(p)) * 10}px)`,
              color: hi.includes(i) ? C.orange : undefined,
              textShadow: '0 6px 30px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.4)',
              whiteSpace: 'nowrap',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** Small label chip (used for "واتساپ / تلگرام / دایرکت" and product captions). */
export const Chip: React.FC<{ children: React.ReactNode; dot?: string; style?: React.CSSProperties; size?: number }> = ({ children, dot, style, size = 40 }) => (
  <div
    style={{
      direction: 'rtl',
      display: 'inline-flex',
      alignItems: 'center',
      gap: size * 0.35,
      padding: `${size * 0.32}px ${size * 0.6}px`,
      borderRadius: size * 0.4,
      background: 'rgba(20,20,20,.88)',
      border: `2px solid ${C.border}`,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: size,
      color: C.text,
      boxShadow: '0 20px 50px rgba(0,0,0,.45)',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {dot ? <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: 99, background: dot, boxShadow: `0 0 18px ${dot}` }} /> : null}
    {children}
  </div>
);

export const Fade: React.FC<{ a: number; b?: number; d?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, d = 8, children, style }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [a, a + d], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * (b != null ? interpolate(f, [b, b + d], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1);
  return <div style={{ opacity: o, ...style }}>{children}</div>;
};
