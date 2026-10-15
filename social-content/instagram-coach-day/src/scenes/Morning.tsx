import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop, Desk } from '../components/Set';
import { Cam, Rig, blinkAt, breath } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { Chip, Kinetic, clamp, easeOut, range, sp, lerp } from '../components/Text';
import { Notif } from '../components/UI';
import { C, wobble } from '../theme';

/** 3.2–9.2s · 06:00, coffee untouched, the phone on the desk starts vibrating and spitting messages. */
export const MORNING_LEN = 180;

const GY = 700;
const PHONE = { x: 470, y: 1580 }; // phone lying on the desk (screen centre)

// notifications that burst out of the phone and pile up (alternating sides, keeping the face clear)
const PILE = [
  { at: 52, from: 'امید', app: 'واتساپ', dot: C.appGreen, msg: 'مربی بیداری؟', x: 30, y: 650, r: -6 },
  { at: 62, from: 'کیان', app: 'تلگرام', dot: C.appBlue, msg: 'امروز باشگاه بازه؟', x: 560, y: 610, r: 5 },
  { at: 72, from: 'بهار', app: 'دایرکت', dot: C.appPink, msg: 'سلام وقت بخیر', x: 10, y: 860, r: 4 },
  { at: 82, from: 'رضا', app: 'واتساپ', dot: C.appGreen, msg: 'دیروز ددلیفتم خوب شد', x: 590, y: 820, r: -5 },
  { at: 94, from: 'ندا', app: 'تلگرام', dot: C.appBlue, msg: 'ویس فرستادم گوش بده', x: 40, y: 1060, r: -3 },
  { at: 104, from: 'آرش', app: 'دایرکت', dot: C.appPink, msg: 'مربی جواب بده!!', x: 570, y: 1020, r: 6 },
];
const WHERE = [
  { at: 123, from: 'سارا', app: 'واتساپ', dot: C.appGreen, x: 140, y: 560, r: -4 },
  { at: 133, from: 'مهدی', app: 'تلگرام', dot: C.appBlue, x: 230, y: 740, r: 3 },
  { at: 143, from: 'نیما', app: 'دایرکت', dot: C.appPink, x: 120, y: 920, r: -2 },
];

export const Morning: React.FC = () => {
  const f = useCurrentFrame();
  const alarm = f >= 10 && f < 46 ? Math.abs(Math.sin((f - 10) * 0.35)) : 0;
  const time = f < 10 ? '05:59' : '06:00';
  const buzz = f > 40 ? Math.sin(f * 2.6) * (f % 12 < 8 ? 1 : 0.2) : 0;
  // sleepy → startled by the alarm → tired → "one of those days" stare at camera
  let expr = mixExpr({ ...EXPR.tired, lidL: 0.85, lidR: 0.88 }, EXPR.shocked, range(f, 11, 15));
  expr = mixExpr(expr, EXPR.tired, range(f, 26, 40));
  expr = mixExpr(expr, { ...EXPR.panic, lookX: 0.2, lookY: 0.7 }, range(f, 120, 126));
  expr = mixExpr(expr, EXPR.done, range(f, 152, 162));
  const look = f < 120 ? { lookX: wobble(f * 0.2, 5) * 0.6, lookY: 0.55 } : {};
  const enter = 1 - easeOut(range(f, 0, 10));
  const nod = f < 11 ? Math.sin(f * 0.5) * 4 + 6 : 0;
  const push = lerp(1.0, 1.1, easeOut(range(f, 150, 180)));

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={push} oy={1100} px={enter * -260} blur={enter * 20} shake={alarm * 0.25}>
        <Backdrop warm={0.9} cx={enter * -80} />
        <Rig
          y={GY}
          id="morning"
          expr={{ ...expr, ...look }}
          blink={blinkAt(f, [60, 108])}
          breathe={breath(f)}
          headTilt={nod + (f > 150 ? lerp(0, -4, range(f, 150, 165)) : 0)}
          headY={nod * 2}
          rimAmt={0.35 + (f > 40 ? 0.25 * Math.abs(buzz) : 0)}
        />
        <Desk t={f} time={time} alarm={alarm} y={1560} />
        {/* phone on the desk */}
        <div style={{ position: 'absolute', left: PHONE.x - 95, top: PHONE.y - 60, transform: `translateX(${buzz * 7}px) rotate(${-8 + buzz * 2}deg)` }}>
          <div style={{ transform: 'perspective(700px) rotateX(58deg) rotateZ(-74deg)', transformOrigin: '50% 50%' }}>
            <div style={{ width: 130, height: 250, marginLeft: 30, marginTop: -70, borderRadius: 24, background: '#0e0e10', border: '5px solid #44444a', boxShadow: `0 0 ${f > 40 ? 70 : 0}px rgba(255,154,31,${0.35 + 0.35 * Math.abs(buzz)})`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 7, borderRadius: 18, background: f > 40 ? `linear-gradient(180deg, rgba(255,154,31,${0.55 + 0.3 * Math.abs(buzz)}), #2a1608)` : '#151515' }} />
              {f > 40 ? [0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 16, right: 16, top: 40 + i * 44, height: 32, borderRadius: 8, background: 'rgba(255,255,255,.35)' }} />) : null}
            </div>
          </div>
          {f > 40
            ? [0, 1].map((i) => (
                <div key={i} style={{ position: 'absolute', top: 30, [i ? 'left' : 'right']: -40, width: 30, height: 50, borderLeft: i ? undefined : '5px solid rgba(255,255,255,.5)', borderRight: i ? '5px solid rgba(255,255,255,.5)' : undefined, borderRadius: 30, opacity: f % 8 < 4 ? 0.9 : 0.2 }} />
              ))
            : null}
        </div>
        {/* pile of notifications */}
        {PILE.map((n, i) => {
          const p = sp(f - n.at, { damping: 12, stiffness: 140 });
          const q = clamp(p, 0, 1.15);
          const x = lerp(PHONE.x - 320, n.x, q);
          const y = lerp(PHONE.y - 80, n.y, q);
          const dim = f > 120 ? 0.45 : 1;
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, transform: `rotate(${n.r + (1 - q) * 25}deg) scale(${lerp(0.15, 0.7, q)})`, opacity: clamp(p * 4) * dim, transformOrigin: '50% 50%' }}>
              <Notif {...n} />
            </div>
          );
        })}
        {/* «برنامه‌م کو؟» ×3 — slam over the pile */}
        {WHERE.map((n, i) => {
          const p = sp(f - n.at, { damping: 9, stiffness: 220 });
          return (
            <div key={i} style={{ position: 'absolute', left: n.x, top: n.y, transform: `rotate(${n.r}deg) scale(${lerp(1.8, 1.0, clamp(p))})`, opacity: clamp(p * 5), transformOrigin: '50% 50%' }}>
              <Notif app={n.app} dot={n.dot} from={n.from} msg="مربی، برنامه‌م کو؟" w={800} />
            </div>
          );
        })}
      </Cam>
      {/* top line */}
      <div style={{ position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        {f < 116 ? (
          <div style={{ opacity: clamp(sp(f - 14) * 2) * (1 - range(f, 108, 116)), transform: `scale(${clamp(sp(f - 14), 0, 1.1)})` }}>
            <Chip size={46} dot={C.orange}>
              ۰۶:۰۰ صبح · قهوه هنوز دست‌نخورده
            </Chip>
          </div>
        ) : null}
      </div>
      <div style={{ position: 'absolute', top: 360, left: 30, right: 30 }}>
        {f >= 116 ? <Kinetic text="برنامه‌م کو؟" at={124} size={150} hi={[1]} from="zoom" /> : null}
      </div>
      {f >= 140 ? (
        <div style={{ position: 'absolute', top: 1140, right: 70, transform: `scale(${clamp(sp(f - 146, { damping: 8 }), 0, 1.3)}) rotate(-8deg)` }}>
          <div style={{ fontFamily: 'Vazirmatn FD', fontWeight: 800, fontSize: 120, color: C.onOrange, background: C.orange, borderRadius: 30, padding: '0 34px', boxShadow: '0 20px 60px rgba(255,154,31,.4)' }}>×۳</div>
        </div>
      ) : null}
    </div>
  );
};
