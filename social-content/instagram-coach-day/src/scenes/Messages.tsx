import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { Bubble, Notif } from '../components/UI';
import { Chip, Kinetic, clamp, easeInOut, easeOut, range, sp, lerp } from '../components/Text';
import { C, fa, wobble } from '../theme';

/** 16.0–22.5s · WhatsApp / Telegram / Direct, all asking the same question; the reply gets buried. */
export const MESSAGES_LEN = 195;
const GY = 760;
const Q = 'مربی، این حرکتو چطوری بزنم؟';

const CHANNELS = [
  { at: 6, app: 'واتساپ', dot: C.appGreen, from: 'سارا', sx: 1300, sy: 520, x: 180, y: 470, r: -4 },
  { at: 28, app: 'تلگرام', dot: C.appBlue, from: 'مهدی', sx: -900, sy: 720, x: 120, y: 690, r: 3 },
  { at: 50, app: 'دایرکت', dot: C.appPink, from: 'پریا', sx: 180, sy: -500, x: 200, y: 910, r: -2 },
];
const FROM = ['نیما', 'امید', 'بهار', 'رضا', 'کیان', 'ندا', 'آرش', 'مینا', 'سینا', 'یاسمن', 'حامد', 'لیلا'];
const DOTS = [C.appGreen, C.appBlue, C.appPink];
const APPS = ['واتساپ', 'تلگرام', 'دایرکت'];

export const Messages: React.FC = () => {
  const f = useCurrentFrame();
  const close = easeInOut(range(f, 128, 140)); // snap zoom to the face + phone
  const stackN = f < 70 ? 0 : Math.min(12, Math.floor((f - 70) / 5) + 1);

  let expr = mixExpr(EXPR.tired, EXPR.annoyed, range(f, 40, 50));
  expr = mixExpr(expr, { ...EXPR.deadpan, lookY: 0.7 }, range(f, 132, 138));
  expr = mixExpr(expr, EXPR.annoyed, range(f, 156, 160));
  // eye twitch when the reply gets buried
  const twitch = f > 158 && f < 190 && f % 6 < 2 ? 0.25 : 0;
  const headTurn = f < 66 ? (f < 28 ? 1 : f < 50 ? -1 : 0) : 0;
  const lookX = f < 66 ? lerp(0, headTurn, 0.8) : f < 128 ? wobble(f * 0.5, 2) * 0.4 : 0;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={lerp(1, 1.75, close)} ox={540} oy={1180} shake={stackN > 0 && f < 128 ? 0.25 : 0.05}>
        <Backdrop warm={0.4} dim={0.1} cx={wobble(f * 0.05, 2) * 30} />
        <Rig
          y={GY}
          id="msg"
          expr={{ ...expr, lidR: Math.min(1, expr.lidR + twitch), lookX, lookY: f < 128 ? -0.3 : 0.7 }}
          blink={blinkAt(f, [40, 112])}
          breathe={breath(f)}
          headX={headTurn * 14}
          headTilt={headTurn * 4}
          handL={{ x: lerp(330, 420, close), y: lerp(1000, 820, close), holds: 'phone', phoneRot: lerp(-14, -4, close) + (f > 140 ? Math.sin(f * 1.4) * 1.2 : 0) }}
          handR={f > 130 ? { x: lerp(700, 560, close), y: lerp(1150, 900, close) } : undefined}
        />
      </Cam>

      {/* reply typed on the phone, buried immediately */}
        {f > 138 ? (
          <div style={{ position: 'absolute', left: 150, top: 560, transform: `scale(${0.95 * clamp(sp(f - 140), 0, 1.1)})`, transformOrigin: '0 0' }}>
            <Bubble out text={'اول گرم کن، بعد سه ست سبک' + (f < 156 ? '…' : '')} size={44} />
          </div>
        ) : null}
        {[156, 168, 178].map((a, i) =>
          f > a ? (
            <div key={a} style={{ position: 'absolute', left: 110 + i * 40, top: 520 + i * 70, transform: `scale(${0.95 * clamp(sp(f - a, { damping: 9 }), 0, 1.15)}) rotate(${(i - 1) * 3}deg)`, transformOrigin: '0 0' }}>
              <Bubble name={FROM[i + 3]} text={['مربی؟؟', 'اینو چطوری بزنم؟', 'مربی آنلاینی؟'][i]} size={44} />
            </div>
          ) : null,
        )}
      {/* the three channels */}
      {f < 128
        ? CHANNELS.map((c, i) => {
            const p = sp(f - c.at, { damping: 13, stiffness: 150 });
            const q = clamp(p, 0, 1.1);
            const fadeOut = 1 - range(f, 64 + i * 2, 72 + i * 2) * 0.55;
            return (
              <div key={i} style={{ position: 'absolute', left: lerp(c.sx, c.x, q), top: lerp(c.sy, c.y, q), opacity: clamp(p * 3) * fadeOut, transform: `rotate(${c.r}deg)` }}>
                <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
                  <Chip dot={c.dot} size={40}>
                    {c.app}
                  </Chip>
                </div>
                <Notif app={c.app} dot={c.dot} from={c.from} msg={Q} w={720} />
              </div>
            );
          })
        : null}
      {/* the same question, again and again */}
      {f < 132
        ? Array.from({ length: stackN }).map((_, i) => {
            const a = 70 + i * 5;
            const p = sp(f - a, { damping: 10, stiffness: 260 });
            return (
              <div key={i} style={{ position: 'absolute', left: 150 + wobble(i, 3) * 70, top: 600 + wobble(i, 7) * 180, transform: `rotate(${wobble(i, 1) * 7}deg) scale(${lerp(1.4, 1, clamp(p))})`, opacity: clamp(p * 5) * (1 - range(f, 126, 132)) }}>
                <Notif app={APPS[i % 3]} dot={DOTS[i % 3]} from={FROM[i]} msg={Q} w={780} count={i === stackN - 1 ? i + 4 : undefined} />
              </div>
            );
          })
        : null}

      <div style={{ position: 'absolute', top: 250, left: 30, right: 30 }}>
        {f >= 66 && f < 132 ? <Kinetic text="این حرکتو چطوری بزنم؟" at={70} size={108} hi={[1]} out={126} /> : null}
        {f >= 132 ? (
          <div style={{ display: 'flex', justifyContent: 'center', opacity: clamp(sp(f - 160) * 2) }}>
            <Chip dot={C.error} size={48}>
              {`${fa(Math.min(99, 15 + Math.max(0, Math.floor((f - 160) / 3))))} پیام خوانده‌نشده`}
            </Chip>
          </div>
        ) : null}
      </div>
    </div>
  );
};
