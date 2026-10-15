import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath, toScreen } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { Kinetic, clamp, easeOut, range, sp, lerp } from '../components/Text';
import { Notif, FileCard, MiniScreen } from '../components/UI';
import { C, wobble } from '../theme';

/** 0–3.2s · extreme close-up on the eye → pull back into the chaos → title slams. */
export const HOOK_LEN = 96;

const GY = 640;
const NOTES: { x: number; y: number; r: number; at: number; app: string; dot: string; from: string; msg: string }[] = [
  { x: -60, y: 760, r: -9, at: 18, app: 'واتساپ', dot: C.appGreen, from: 'سارا', msg: 'مربی برنامه‌م کو؟' },
  { x: 650, y: 700, r: 7, at: 21, app: 'تلگرام', dot: C.appBlue, from: 'مهدی', msg: 'امروز چی بزنم؟' },
  { x: 690, y: 1180, r: -5, at: 24, app: 'دایرکت', dot: C.appPink, from: 'پریا', msg: 'رکوردمو ثبت کردی؟' },
  { x: -80, y: 1230, r: 6, at: 27, app: 'واتساپ', dot: C.appGreen, from: 'نیما', msg: 'شهریه رو کی بریزم؟' },
];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  // camera: eye close-up (Z≈7) → full frame
  const pull = easeOut(range(f, 13, 31));
  const Z = lerp(7.2, 1, pull);
  const eye = toScreen(415, 438, 0, GY);
  const speed = f >= 13 && f <= 31 ? Math.abs(lerp(7.2, 1, easeOut(range(f + 1, 13, 31))) - Z) : 0;
  const push = lerp(1, 1.07, range(f, 40, 96));

  // notification reflections sliding across the iris
  const glow = (
    <g opacity={f < 34 ? 1 : 0}>
      {[0, 1, 2].map((i) => {
        const t = ((f + i * 6) % 14) / 14;
        return <rect key={i} x={-18 + t * 30 - 12} y={-14 + i * 9} width={24} height={6} rx={3} fill={i === 1 ? C.orange : '#fff'} opacity={0.75 * Math.sin(t * Math.PI)} />;
      })}
    </g>
  );
  const flick = f < 34 ? 0.5 + 0.5 * Math.abs(Math.sin(f * 1.7)) : 0.6;
  const look = f < 40 ? { lookX: -0.4 + wobble(f * 0.8, 2) * 0.5, lookY: 0.5 } : { lookX: lerp(-0.5, 0, range(f, 44, 56)), lookY: lerp(0.5, 0, range(f, 44, 56)) };
  const base = f < 30 ? EXPR.panic : mixExpr(EXPR.annoyed, EXPR.done, range(f, 50, 62));
  const expr = { ...base, ...look };
  const pings = Math.floor(f / 3);

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={Z * push} ox={eye.x} oy={eye.y} px={(540 - eye.x) * (1 - pull)} py={(960 - eye.y) * (1 - pull)} blur={speed * 9} shake={f > 24 && f < 34 ? 1.2 : 0.08}>
        <Backdrop warm={0.4} />
        <Rig
          y={GY}
          id="hook"
          expr={expr}
          blink={blinkAt(f, [74])}
          breathe={breath(f)}
          rimAmt={0.45 + flick * 0.5}
          eyeGlow={glow}
          headTilt={lerp(-3, 2, range(f, 44, 70))}
          handL={{ x: 330, y: 960, holds: 'phone', phoneRot: -14 + wobble(f, 3) * 3, screen: <MiniScreen n={Math.min(pings, 14)} flash={f % 3 === 0 ? 1 : 0} /> }}
        />
        {/* chaos cards around the coach (front layer) */}
        {NOTES.map((n, i) => {
          const p = sp(f - n.at, { damping: 11, stiffness: 150 });
          const drift = wobble(f * 0.05 + i, i) * 14;
          return (
            <div key={i} style={{ position: 'absolute', left: n.x, top: n.y + drift, transform: `rotate(${n.r + (1 - clamp(p)) * 30}deg) scale(${0.6 * clamp(p, 0, 1.2)})`, transformOrigin: '50% 50%', opacity: clamp(p * 3) }}>
              <Notif {...n} />
            </div>
          );
        })}
        {[0, 1].map((i) => {
          const p = sp(f - 26 - i * 4, { damping: 12 });
          return (
            <div key={i} style={{ position: 'absolute', left: i ? 640 : 40, top: i ? 1480 : 1530, transform: `rotate(${i ? 8 : -7}deg) scale(${0.75 * clamp(p, 0, 1.2)})`, opacity: clamp(p * 3) }}>
              <FileCard name={i ? 'برنامه_نهایی_۲.pdf' : 'برنامه_سارا_جدید.pdf'} />
            </div>
          );
        })}
      </Cam>
      {/* title — lands with the bass hit */}
      <div style={{ position: 'absolute', top: 250, left: 40, right: 40 }}>
        <Kinetic text="یک روز در زندگی" at={24} size={96} stagger={2} />
        <Kinetic text="یک گوریل" at={30} size={190} hi={[1]} from="zoom" stagger={3} lineHeight={1.15} />
      </div>
      {/* impact flash */}
      <div style={{ position: 'absolute', inset: 0, background: C.orange, opacity: f >= 23 && f < 27 ? (27 - f) * 0.07 : 0, mixBlendMode: 'screen' }} />
    </div>
  );
};
