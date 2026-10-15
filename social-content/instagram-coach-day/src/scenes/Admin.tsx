import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { Bubble, MiniScreen, NotesCard, Notif, PhotoThumb, SheetCard } from '../components/UI';
import { Chip, Kinetic, clamp, easeOut, range, sp, lerp } from '../components/Text';
import { C, wobble } from '../theme';

/** 22.5–29.5s · notes app, photos in chats, the tuition spreadsheet — the most chaotic beat. */
export const ADMIN_LEN = 210;
export const ADMIN_GY = 820;

const PHOTOS = [
  { x: 640, y: 470, r: 8, hue: 20 },
  { x: 830, y: 620, r: -6, hue: 200 },
  { x: 610, y: 760, r: -10, hue: 120 },
  { x: 850, y: 900, r: 5, hue: 280 },
  { x: 690, y: 1060, r: 12, hue: 30 },
];

/** Everything floating around the coach, as a pure function of the frame (also used frozen). */
export const AdminChaos: React.FC<{ f: number; frozen?: boolean }> = ({ f, frozen }) => {
  const spin = frozen ? 0 : 1;
  const orbit = (i: number, amp = 16) => (frozen ? 0 : wobble(f * 0.08 + i, i) * amp);
  const notes = sp(f - 4, { damping: 13 });
  const sheet = sp(f - 62, { damping: 14, stiffness: 120 });
  const sheetBig = clamp(sheet, 0, 1.05);
  const sheetShrink = easeOut(range(f, 120, 136));
  const remind = sp(f - 100, { damping: 10 });
  const ask = sp(f - 106, { damping: 10 });
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {/* notes */}
      <div style={{ position: 'absolute', left: lerp(-700, 30, clamp(notes, 0, 1.1)) + orbit(1), top: 470 + orbit(2), transform: `rotate(${-7 + orbit(3) * 0.2 * spin}deg) scale(${lerp(0.82, 0.62, sheetShrink)})`, transformOrigin: '0 0' }}>
        <NotesCard />
      </div>
      {/* progress photos scattered through chats */}
      {PHOTOS.map((p, i) => {
        const s = sp(f - 30 - i * 4, { damping: 11 });
        return (
          <div key={i} style={{ position: 'absolute', left: p.x + orbit(i + 4, 20), top: p.y + orbit(i + 9, 20), transform: `rotate(${p.r + (1 - clamp(s)) * 40}deg) scale(${0.72 * clamp(s, 0, 1.2) * lerp(1, 0.85, sheetShrink)})`, opacity: clamp(s * 3) }}>
            <PhotoThumb hue={p.hue} label={['هفته ۱', 'هفته ۴', '؟', 'هفته ۸', 'قبل/بعد'][i]} />
          </div>
        );
      })}
      {/* spreadsheet zooms in, scrolls frantically, then drops back into the swirl */}
      {f > 60 ? (
        <div
          style={{
            position: 'absolute',
            left: lerp(70, 300, sheetShrink) + orbit(14, 10),
            top: lerp(520, 1180, sheetShrink) + orbit(15, 10),
            transform: `scale(${lerp(0.2, 1, sheetBig) * lerp(1, 0.52, sheetShrink)}) rotate(${lerp(-12, 0, clamp(sheetBig)) + sheetShrink * 6}deg)`,
            transformOrigin: '50% 0',
            opacity: clamp(sheet * 3),
          }}
        >
          <SheetCard scroll={frozen ? 330 : Math.max(0, (f - 70) * 13) % 1150} hiRow={Math.floor(Math.max(0, (f - 70) * 13) / 72 + 4) % 32} flash={Math.abs(Math.sin(f * 0.5))} />
        </div>
      ) : null}
      {/* subscription reminder lands right while a training question arrives */}
      {f > 98 && f < 132 ? (
        <div style={{ position: 'absolute', left: 120 + orbit(20), top: 300 + orbit(21) + (1 - clamp(remind)) * -300 - easeOut(range(f, 120, 130)) * 700, transform: `rotate(${3}deg) scale(0.88)`, opacity: clamp(remind * 3) }}>
          <Notif app="یادآوری" dot={C.record} from="تقویم" msg="تمدید شهریه‌ی ۳ نفر — امروز" w={840} />
        </div>
      ) : null}
      {f > 104 ? (
        <div style={{ position: 'absolute', left: 60 + orbit(22), top: 1450 + orbit(23), transform: `scale(${0.7 * clamp(ask, 0, 1.15)}) rotate(-3deg)`, transformOrigin: '0 0' }}>
          <Bubble name="کیان" text="مربی، این هفته چند ست بزنم؟" size={46} />
        </div>
      ) : null}
      {/* ✓ ✗ stamps */}
      {[
        { at: 132, s: '✓', x: 120, y: 980, c: C.success },
        { at: 168, s: '✗', x: 820, y: 1300, c: C.error },
        { at: 176, s: '؟', x: 60, y: 1250, c: C.record },
      ].map((t) =>
        f > t.at ? (
          <div key={t.at} style={{ position: 'absolute', left: t.x, top: t.y, fontSize: 200, fontWeight: 800, color: t.c, fontFamily: 'Vazirmatn FD', transform: `scale(${lerp(2.4, 1, clamp(sp(f - t.at, { damping: 9 })))}) rotate(-10deg)`, textShadow: '0 20px 60px rgba(0,0,0,.6)' }}>
            {t.s}
          </div>
        ) : null,
      )}
    </div>
  );
};

export const Admin: React.FC = () => {
  const f = useCurrentFrame();
  let expr = mixExpr(EXPR.annoyed, EXPR.panic, range(f, 60, 70));
  expr = mixExpr(expr, { ...EXPR.shocked, mouth: 0.4 }, range(f, 128, 134));
  expr = mixExpr(expr, EXPR.panic, range(f, 160, 170));
  const lookX = wobble(f * 0.6, 4) * 0.9;
  const shake = 0.25 + range(f, 100, 200) * 0.5;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={lerp(1.0, 1.06, range(f, 0, 210))} rot={wobble(f * 0.03, 8) * 2} shake={shake}>
        <Backdrop warm={0.3} dim={0.2} cx={wobble(f * 0.05, 3) * 40} />
        <Rig
          y={ADMIN_GY}
          id="admin"
          expr={{ ...expr, lookX, lookY: -0.2 }}
          blink={blinkAt(f, [44])}
          breathe={breath(f * 2.5)}
          headTilt={wobble(f * 0.4, 6) * 5}
          headX={wobble(f * 0.4, 6) * 10}
          handL={{ x: 300 + wobble(f * 0.3, 2) * 30, y: 960, holds: 'phone', phoneRot: -18 + wobble(f * 0.5, 3) * 8, screen: <MiniScreen n={20} flash={f % 9 === 0 ? 1 : 0} /> }}
          handR={{ x: 720 + wobble(f * 0.3, 5) * 30, y: 1080 }}
        />
        <AdminChaos f={f} />
      </Cam>
      {/* labels for each tool, then the question */}
      <div style={{ position: 'absolute', top: 250, left: 30, right: 30, display: 'flex', justifyContent: 'center', gap: 18 }}>
        {f < 124
          ? [
              { at: 6, t: 'وزن‌ها: نوت گوشی', d: C.appYellow },
              { at: 34, t: 'عکس‌ها: لای چت', d: C.appGreen },
              { at: 64, t: 'شهریه: اکسل', d: '#1f9d55' },
            ].map((l, i) => (
              <div key={i} style={{ opacity: clamp(sp(f - l.at) * 2) * (1 - range(f, 116, 124)), transform: `translateY(${(1 - clamp(sp(f - l.at))) * 40}px)` }}>
                <Chip dot={l.d} size={32}>
                  {l.t}
                </Chip>
              </div>
            ))
          : null}
      </div>
      <div style={{ position: 'absolute', top: 340, left: 20, right: 20 }}>
        {f >= 124 ? <Kinetic text="کی پرداخت کرده؟" at={128} size={124} hi={[1]} /> : null}
        {f >= 160 ? <Kinetic text="کی نه؟" at={166} size={190} hi={[0, 1]} from="zoom" style={{ marginTop: 70 }} /> : null}
      </div>
    </div>
  );
};
