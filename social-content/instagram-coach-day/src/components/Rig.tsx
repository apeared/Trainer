import React from 'react';
import { Gorilla, GorillaProps } from './Gorilla';
import { wobble } from '../theme';

/** Places the gorilla on the 1080×1920 canvas. Local 1000×1300 → width `w` px. */
export const Rig: React.FC<GorillaProps & { x?: number; y: number; w?: number; style?: React.CSSProperties }> = ({ x = 0, y, w = 1080, style, ...g }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: w * 1.3, ...style }}>
    <Gorilla {...g} />
  </div>
);

/** Screen position of a gorilla-local point for a rig at (x, y, w). */
export const toScreen = (lx: number, ly: number, x: number, y: number, w = 1080) => ({ x: x + (lx * w) / 1000, y: y + (ly * w) / 1000 });

/** Triangular blink: returns 0..1 closure for blinks starting at the given frames. */
export const blinkAt = (f: number, at: number[], len = 7) => {
  let v = 0;
  for (const a of at) {
    const t = (f - a) / len;
    if (t >= 0 && t <= 1) v = Math.max(v, 1 - Math.abs(t * 2 - 1));
  }
  return v;
};

export const breath = (f: number) => Math.sin(f / 22);

/** Camera: zoom `s` around screen point (ox, oy), plus pan and deterministic shake. */
export const Cam: React.FC<{ s?: number; ox?: number; oy?: number; px?: number; py?: number; rot?: number; shake?: number; f: number; blur?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  s = 1,
  ox = 540,
  oy = 960,
  px = 0,
  py = 0,
  rot = 0,
  shake = 0,
  f,
  blur = 0,
  children,
  style,
}) => {
  const sx = wobble(f * 0.9, 1) * shake * 18;
  const sy = wobble(f * 1.1, 4) * shake * 18;
  const sr = wobble(f * 0.7, 9) * shake * 1.2;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transformOrigin: `${ox}px ${oy}px`,
        transform: `translate(${px + sx}px, ${py + sy}px) rotate(${rot + sr}deg) scale(${s})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
