import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { AppPhone, BrandMark, FileCard, Notif, PhotoThumb } from '../components/UI';
import { Chip, Kinetic, clamp, easeInOut, easeOut, range, sp, lerp } from '../components/Text';
import { C, FONT } from '../theme';

/**
 * 39.6–47.0s · the clutter collapses into one place — real Indow coach-panel screens
 * (captured from the running app with seed_demo data) — then logo, indow.ir and the tagline.
 * Only implemented features are labelled: athletes list, body-composition tracking, coach↔athlete chat.
 */
export const REVEAL_LEN = 222;

const PW = 500; // phone width
const PX = 64;
const PY = 400;
const SCREENS = [
  { src: 'athletes', a: 28, b: 66, s0: 0, s1: 160, label: 'همه‌ی ورزشکارها، یک‌جا' },
  { src: 'body', a: 66, b: 102, s0: 520, s1: 700, label: 'روند وزن و اندازه‌ها' },
  { src: 'chat', a: 102, b: 138, s0: 0, s1: 40, label: 'گفتگو با ورزشکار، داخل خود اپ' },
];

const DEBRIS = [
  { kind: 'n', x: -200, y: 300, r: -20 },
  { kind: 'f', x: 900, y: 260, r: 18 },
  { kind: 'p', x: 980, y: 900, r: -10 },
  { kind: 'n', x: -260, y: 1200, r: 12 },
  { kind: 'f', x: 860, y: 1500, r: -14 },
  { kind: 'p', x: -120, y: 1640, r: 8 },
];

export const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const flash = 1 - range(f, 0, 10);
  const phoneIn = sp(f - 18, { damping: 15, stiffness: 120 });
  const cta = easeInOut(range(f, 134, 152));
  const cx = PX + PW / 2;
  const cy = PY + (PW * 2.06) / 2;
  let expr = mixExpr({ ...EXPR.tired, lookX: -0.9, lookY: -0.3 }, { ...EXPR.smug, lookX: -0.9, lookY: -0.3 }, range(f, 40, 56));
  expr = mixExpr(expr, { ...EXPR.confident, lookX: 0, lookY: 0 }, range(f, 128, 140));
  const nod = f > 150 && f < 166 ? Math.sin(((f - 150) / 16) * Math.PI) * 5 : 0;
  const cur = SCREENS.find((s) => f < s.b) || SCREENS[SCREENS.length - 1];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={lerp(1.04, 1, easeOut(range(f, 0, 40)))}>
        <Backdrop warm={1} cx={-f * 0.3} />
        <div style={{ position: 'absolute', left: cx - 600, top: cy - 600, width: 1200, height: 1200, borderRadius: 999, background: 'radial-gradient(closest-side, rgba(255,154,31,.28), rgba(255,154,31,0))', opacity: clamp(phoneIn) }} />
        <Rig
          x={390}
          y={1000}
          w={900}
          id="rev"
          expr={expr}
          blink={blinkAt(f, [96, 190])}
          breathe={breath(f)}
          headTilt={lerp(-6, 0, range(f, 120, 140)) + nod}
          headY={nod * 3}
          rimAmt={0.9}
          handR={{ x: lerp(700, 640, range(f, 140, 150)), y: lerp(1150, 980, easeOut(range(f, 140, 152))) }}
        />
        {/* debris from the chaos gets sucked into the phone */}
        {DEBRIS.map((d, i) => {
          const t = easeInOut(range(f, 6 + i * 2, 30 + i * 2));
          const s = lerp(0.6, 0.05, t);
          return t < 1 ? (
            <div key={i} style={{ position: 'absolute', left: lerp(d.x, cx - 200, t), top: lerp(d.y, cy - 60, t), transform: `rotate(${d.r * (1 - t) + t * 180}deg) scale(${s})`, transformOrigin: '50% 50%', opacity: 1 - t * 0.6, filter: `blur(${t * 6}px)` }}>
              {d.kind === 'n' ? <Notif app="واتساپ" dot={C.appGreen} from="سارا" msg="مربی برنامه‌م کو؟" /> : d.kind === 'f' ? <FileCard name="برنامه_نهایی.pdf" /> : <PhotoThumb />}
            </div>
          ) : null;
        })}
        {/* the phone with authentic app screens → morphs into the brand tile */}
        <div style={{ position: 'absolute', left: PX, top: PY, transform: `translateY(${(1 - clamp(phoneIn)) * 900}px) rotate(${(1 - clamp(phoneIn)) * 8 - 3 * (1 - cta)}deg) scale(${lerp(1, 0.2, cta)})`, transformOrigin: '50% 40%', opacity: 1 - range(f, 146, 152) }}>
          <div style={{ position: 'relative' }}>
            {SCREENS.map((s) => {
              const vis = f >= s.a - 6 && f < s.b + 6;
              if (!vis) return null;
              const inP = easeInOut(range(f, s.a - 6, s.a + 2));
              const outP = s === SCREENS[SCREENS.length - 1] ? 0 : easeInOut(range(f, s.b - 2, s.b + 6));
              return (
                <div key={s.src} style={{ position: 'absolute', inset: 0, clipPath: `inset(${(1 - inP) * 100}% 0 0 0 round ${PW * 0.13}px)`, opacity: 1 - outP * 0 }}>
                  <AppPhone src={s.src} w={PW} scroll={lerp(s.s0, s.s1, easeInOut(range(f, s.a, s.b)))} glow={1} />
                </div>
              );
            })}
            {f < SCREENS[0].a - 6 ? <AppPhone src="athletes" w={PW} glow={clamp(phoneIn)} /> : <div style={{ width: PW, height: PW * 2.06 }} />}
          </div>
        </div>
      </Cam>

      {/* feature caption above the phone */}
      {f >= 24 && f < 140 ? (
        <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: 1 - range(f, 132, 140) }}>
          <div key={cur.src} style={{ transform: `translateY(${(1 - clamp(sp(f - cur.a + 4))) * 30}px)`, opacity: clamp(sp(f - cur.a + 4) * 2) }}>
            <Chip dot={C.orange} size={46}>
              {cur.label}
            </Chip>
          </div>
        </div>
      ) : null}

      {/* CTA */}
      {f >= 140 ? (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${clamp(sp(f - 146, { damping: 11 }), 0, 1.1)})` }}>
            <BrandMark size={170} />
          </div>
          <div
            style={{
              position: 'absolute',
              top: 560,
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: 170,
              color: C.orange,
              direction: 'ltr',
              letterSpacing: '-0.02em',
              lineHeight: 1,
              transform: `scale(${clamp(sp(f - 154, { damping: 12 }), 0, 1.1)})`,
              opacity: clamp(sp(f - 154) * 3),
              textShadow: '0 20px 60px rgba(255,154,31,.35)',
            }}
          >
            indow.ir
            <div style={{ position: 'absolute', left: 140, right: 140, bottom: -26, height: 10, borderRadius: 6, background: C.orange, transform: `scaleX(${easeOut(range(f, 162, 176))})`, opacity: 0.85 }} />
          </div>
          <div style={{ position: 'absolute', top: 820, left: 30, right: 30 }}>
            <Kinetic text="مربی‌گری کن، نه بایگانی!" at={164} size={96} hi={[2, 3]} stagger={4} />
          </div>
        </div>
      ) : null}
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: flash * 0.8 }} />
    </div>
  );
};
