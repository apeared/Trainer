import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { Kinetic, clamp, easeInOut, easeOut, range, sp, lerp } from '../components/Text';
import { Bubble, ChartCard, FileCard, MiniScreen } from '../components/UI';
import { C, wobble } from '../theme';

/** 9.2–16.0s · three fast beats: lost plan · missing record · "when's my new program?" */
export const PROGRAMS_LEN = 204;
const GY = 900;

const NAMES = ['برنامه_سارا.pdf', 'برنامه_نهایی.pdf', 'نهایی_واقعی.pdf', 'برنامه(۲).pdf', 'جدید_جدید.pdf', 'برنامه_مهدی.pdf', 'اسکرین‌شات.png', 'برنامه_قدیمی.pdf', 'ویس_۰۴.ogg', 'برنامه_نیما.pdf', 'نهایی_۳.pdf', 'کپی_برنامه.pdf'];
const slot = (k: number) => ({ x: 52 + (k % 3) * 333, y: 560 + Math.floor(k / 3) * 128 });

/** Whip-pan wrapper: content slides in from the left and out to the right. */
const Beat: React.FC<{ f: number; a: number; b: number; children: React.ReactNode }> = ({ f, a, b, children }) => {
  if (f < a - 1 || f > b + 7) return null;
  const inP = easeOut(range(f, a, a + 7));
  const outP = easeInOut(range(f, b, b + 7));
  const x = (1 - inP) * -1100 + outP * 1100;
  const bl = (1 - inP) * 26 + outP * 26;
  return <div style={{ position: 'absolute', inset: 0, transform: `translateX(${x}px)`, filter: bl > 0.5 ? `blur(${bl}px)` : undefined }}>{children}</div>;
};

export const Programs: React.FC = () => {
  const f = useCurrentFrame();
  // ---------- beat A: the plan gets lost in a shuffling pile of files
  const shuffleT = Math.max(0, (f - 24) / 5);
  const k = Math.floor(shuffleT);
  const frac = easeInOut(shuffleT - k);
  const files = NAMES.map((n, i) => {
    const s0 = (i * 5 + k * 7) % 12;
    const s1 = (i * 5 + (k + 1) * 7) % 12;
    const p0 = slot(f < 24 ? i : s0);
    const p1 = slot(f < 24 ? i : s1);
    return { n, i, x: lerp(p0.x, p1.x, f < 24 ? 0 : frac), y: lerp(p0.y, p1.y, f < 24 ? 0 : frac) };
  });
  const hero = sp(f - 3, { damping: 12 });
  const heroIn = range(f, 16, 26); // hero card drops into the pile (slot 4)

  // ---------- beat C: files multiply behind the slammed message
  const slam = sp(f - 138, { damping: 8, stiffness: 240 });

  let expr = mixExpr(EXPR.tired, { ...EXPR.annoyed }, range(f, 30, 40));
  expr = mixExpr(expr, EXPR.annoyed, range(f, 70, 80));
  expr = mixExpr(expr, EXPR.shocked, range(f, 138, 141));
  expr = mixExpr(expr, EXPR.annoyed, range(f, 160, 175));
  const lookX = f < 66 ? wobble(f * 0.35, 1) * 0.9 : f < 132 ? 0.1 : 0;
  const lookY = f < 132 ? -0.7 : -0.5;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={1} shake={f > 138 && f < 150 ? 1.4 : 0.05}>
        <Backdrop warm={0.5} cx={-f * 0.6} dim={0.15} />
        <Rig y={GY} id="prog" expr={{ ...expr, lookX, lookY }} blink={blinkAt(f, [56, 118, 186])} breathe={breath(f)} headTilt={wobble(f * 0.1, 3) * 3} handL={{ x: 360, y: 990, holds: 'phone', phoneRot: -10, screen: <MiniScreen n={9} /> }} />

        <Beat f={f} a={0} b={64}>
          {files.map((c) => (
            <div key={c.n} style={{ position: 'absolute', left: c.x, top: c.y, transform: `scale(0.7) rotate(${wobble(c.i, c.i) * 4}deg)`, transformOrigin: '0 0', opacity: clamp(sp(f - c.i)) }}>
              <FileCard name={c.n} tone={c.i % 3 ? C.error : C.info} />
            </div>
          ))}
          <div
            style={{
              position: 'absolute',
              left: lerp(240, slot(4).x, heroIn),
              top: lerp(420, slot(4).y, heroIn),
              transform: `scale(${lerp(1.25 * clamp(hero, 0, 1.1), 0.7, heroIn)})`,
              transformOrigin: '0 0',
              opacity: 1 - range(f, 26, 30),
              outline: `5px solid ${C.orange}`,
              borderRadius: 30,
            }}
          >
            <FileCard name="برنامه_تمرینی_سارا.pdf" tone={C.orange} />
          </div>
          {f > 44 ? (
            <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', fontFamily: 'Vazirmatn FD', fontWeight: 800, fontSize: 300, color: C.orange, transform: `scale(${clamp(sp(f - 44, { damping: 8 }), 0, 1.3)})`, textShadow: '0 20px 60px rgba(0,0,0,.6)' }}>؟</div>
          ) : null}
        </Beat>

        <Beat f={f} a={66} b={130}>
          <div style={{ position: 'absolute', left: 130, top: 520, transform: `scale(${clamp(sp(f - 68), 0, 1.05)})` }}>
            <ChartCard grow={easeOut(range(f, 70, 92))} pulse={f > 90 ? Math.abs(Math.sin((f - 90) * 0.25)) : 0} />
          </div>
        </Beat>

        <Beat f={f} a={132} b={210}>
          {Array.from({ length: 28 }).map((_, i) => {
            const p = sp(f - 140 - i * 1.3, { damping: 14 });
            return (
              <div key={i} style={{ position: 'absolute', left: 40 + (i % 7) * 145, top: 470 + Math.floor(i / 7) * 150, transform: `scale(${0.32 * clamp(p, 0, 1.1)}) rotate(${wobble(i, i) * 10}deg)`, transformOrigin: '0 0', opacity: 0.55 * clamp(p * 3) }}>
                <FileCard name={NAMES[i % 12]} />
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: 70, right: 70, top: 640, display: 'flex', justifyContent: 'center', transform: `scale(${lerp(3, 1, clamp(slam))}) rotate(${(1 - clamp(slam)) * -6}deg)`, opacity: clamp(slam * 4) }}>
            <Bubble name="سارا" text="مربی، پس کی برنامه‌مو عوض می‌کنی؟" size={52} w={900} />
          </div>
        </Beat>
      </Cam>
      <div style={{ position: 'absolute', top: 260, left: 30, right: 30 }}>
        {f < 66 ? <Kinetic text="برنامه گم شد؟" at={6} size={140} hi={[1]} out={60} /> : null}
        {f >= 66 && f < 132 ? <Kinetic text="رکورد کو؟" at={72} size={160} hi={[0]} out={126} /> : null}
        {f >= 132 ? <Kinetic text="برنامه جدیدم | چی شد؟" at={140} size={124} hi={[1]} from="zoom" /> : null}
      </div>
      <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: f >= 138 && f < 142 ? (142 - f) * 0.05 : 0 }} />
    </div>
  );
};
