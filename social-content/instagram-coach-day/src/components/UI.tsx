import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, FONT, fa } from '../theme';

/* All people and numbers below are synthetic demo content. */

const card: React.CSSProperties = {
  direction: 'rtl',
  fontFamily: FONT,
  background: C.surfaceElevated,
  border: `2px solid ${C.border}`,
  borderRadius: 34,
  boxShadow: '0 30px 70px rgba(0,0,0,.55), 0 4px 0 rgba(255,255,255,.03) inset',
  color: C.text,
};

/** Generic push notification — the app is named in text with a coloured dot, never a logo. */
export const Notif: React.FC<{ app: string; dot: string; from: string; msg: string; time?: string; w?: number; count?: number }> = ({
  app,
  dot,
  from,
  msg,
  time = 'الان',
  w = 640,
  count,
}) => (
  <div style={{ ...card, width: w, padding: '26px 30px', display: 'flex', gap: 22, alignItems: 'flex-start', background: 'rgba(30,30,32,.94)' }}>
    <div style={{ flex: 'none', width: 74, height: 74, borderRadius: 22, background: dot, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 34, color: '#0b0b0b' }}>
      {from.charAt(0)}
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 25, color: C.textMuted, fontWeight: 500 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 12, height: 12, borderRadius: 99, background: dot }} />
          {app}
        </span>
        <span>{time}</span>
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{from}</div>
      <div style={{ fontSize: 31, fontWeight: 500, color: C.textSecondary, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{msg}</div>
    </div>
    {count ? (
      <div style={{ position: 'absolute', top: -18, left: -18, minWidth: 64, height: 64, borderRadius: 99, background: C.error, color: '#111', fontWeight: 800, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 14px', border: '4px solid #0a0a0a' }}>
        {fa(count)}
      </div>
    ) : null}
  </div>
);

/** Chat bubble (incoming = dark, outgoing = orange). */
export const Bubble: React.FC<{ text: string; out?: boolean; w?: number; size?: number; name?: string }> = ({ text, out, w, size = 40, name }) => (
  <div
    style={{
      direction: 'rtl',
      fontFamily: FONT,
      maxWidth: w ?? 760,
      padding: `${size * 0.6}px ${size * 0.8}px`,
      borderRadius: size * 0.9,
      borderBottomRightRadius: out ? size * 0.9 : 10,
      borderBottomLeftRadius: out ? 10 : size * 0.9,
      background: out ? C.orange : '#222226',
      color: out ? C.onOrange : C.text,
      fontSize: size,
      fontWeight: 600,
      lineHeight: 1.45,
      boxShadow: '0 24px 60px rgba(0,0,0,.5)',
      border: out ? 'none' : `2px solid ${C.border}`,
    }}
  >
    {name ? <div style={{ fontSize: size * 0.6, color: out ? 'rgba(0,0,0,.6)' : C.orangeText, fontWeight: 700, marginBottom: 4 }}>{name}</div> : null}
    {text}
  </div>
);

/** A training-plan document (the kind that gets lost in chats). */
export const FileCard: React.FC<{ name: string; sub?: string; w?: number; tone?: string }> = ({ name, sub = 'PDF · ۲۴۰ کیلوبایت', w = 420, tone = C.error }) => (
  <div style={{ ...card, width: w, padding: 24, display: 'flex', gap: 20, alignItems: 'center', borderRadius: 26 }}>
    <div style={{ flex: 'none', width: 70, height: 88, borderRadius: 10, background: '#2a2a2e', position: 'relative', overflow: 'hidden', border: `2px solid ${C.borderStrong}` }}>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 26, background: tone }} />
      {[16, 30, 44].map((y) => (
        <div key={y} style={{ position: 'absolute', top: y, left: 12, right: 12, height: 5, borderRadius: 3, background: '#55555c' }} />
      ))}
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 30, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', direction: 'rtl' }}>{name}</div>
      <div style={{ fontSize: 24, color: C.textMuted, marginTop: 4 }}>{sub}</div>
    </div>
  </div>
);

/** Weekly progress chart with one week missing (record never logged). */
export const ChartCard: React.FC<{ missing?: number; grow?: number; w?: number; pulse?: number }> = ({ missing = 4, grow = 1, w = 820, pulse = 0 }) => {
  const vals = [52, 55, 57.5, 60, 0, 65];
  const max = 70;
  return (
    <div style={{ ...card, width: w, padding: '34px 40px 30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <div style={{ fontSize: 38, fontWeight: 800 }}>اسکوات · سارا</div>
        <div style={{ fontSize: 26, color: C.textMuted }}>کیلوگرم · ۶ هفته</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 26, height: 360, marginTop: 30, direction: 'rtl', borderBottom: `2px solid ${C.border}` }}>
        {vals.map((v, i) => {
          const isMissing = i === missing;
          const h = isMissing ? 300 : (v / max) * 330 * Math.min(1, Math.max(0, grow * 1.4 - i * 0.12));
          return (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              {isMissing ? (
                <div
                  style={{
                    width: '100%',
                    height: h,
                    borderRadius: 16,
                    border: `5px dashed ${C.error}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 110,
                    fontWeight: 800,
                    color: C.error,
                    transform: `scale(${1 + pulse * 0.06})`,
                    background: `rgba(248,113,113,${0.06 + pulse * 0.1})`,
                  }}
                >
                  ؟
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 24, color: C.textSecondary, marginBottom: 8 }}>{fa(v).replace('.', '٫')}</div>
                  <div style={{ width: '100%', height: h, borderRadius: 16, background: i === 5 ? C.orange : '#3a3a40' }} />
                </>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 26, marginTop: 12, direction: 'rtl' }}>
        {['ه۱', 'ه۲', 'ه۳', 'ه۴', 'ه۵', 'ه۶'].map((l, i) => (
          <div key={l} style={{ flex: 1, textAlign: 'center', fontSize: 24, color: i === missing ? C.error : C.textMuted, fontWeight: i === missing ? 800 : 500 }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

/** «شهریه‌ها.xlsx» — a spreadsheet nobody wants to search. */
export const SheetCard: React.FC<{ scroll?: number; hiRow?: number; w?: number; flash?: number }> = ({ scroll = 0, hiRow = -1, w = 940, flash = 0 }) => {
  const names = ['سارا م.', 'مهدی ر.', 'نیما ک.', 'پریا ج.', 'امید ت.', 'رضا ک.', 'کیان ن.', 'ندا ف.', 'آرش ب.', 'مینا ص.', 'بهار ا.', 'سینا د.', 'یاسمن ق.', 'حامد ز.', 'لیلا ش.', 'پویا گ.'];
  const st = ['✓', '✓', '؟', '✗', '✓', '؟', '✓', '✗', '✓', '؟', '✓', '✓', '✗', '✓', '؟', '✓'];
  const col = (s: string) => (s === '✓' ? C.success : s === '✗' ? C.error : C.record);
  const rowH = 72;
  return (
    <div style={{ ...card, width: w, borderRadius: 26, overflow: 'hidden', background: '#f1f1ef', color: '#1b1b1b', border: '2px solid #cfcfcb' }}>
      <div style={{ background: '#1f6f43', color: '#fff', fontSize: 30, fontWeight: 700, padding: '16px 28px', display: 'flex', justifyContent: 'space-between', direction: 'ltr' }}>
        <span>shahrieh_final_v3.xlsx</span>
        <span style={{ fontFamily: FONT }}>شهریه‌ها</span>
      </div>
      <div style={{ display: 'flex', direction: 'rtl', background: '#e2e2de', fontSize: 26, fontWeight: 700, borderBottom: '2px solid #c9c9c4' }}>
        {['ورزشکار', 'ماه', 'مبلغ', 'پرداخت'].map((h, i) => (
          <div key={h} style={{ flex: i === 0 ? 1.4 : 1, padding: '12px 20px', borderLeft: '2px solid #cfcfca' }}>
            {h}
          </div>
        ))}
      </div>
      <div style={{ height: rowH * 8, overflow: 'hidden', position: 'relative' }}>
        <div style={{ transform: `translateY(${-scroll}px)` }}>
          {[...names, ...names].map((n, i) => {
            const s = st[i % st.length];
            const hi = i === hiRow;
            return (
              <div key={i} style={{ display: 'flex', direction: 'rtl', height: rowH, alignItems: 'center', fontSize: 28, borderBottom: '2px solid #dcdcd8', background: hi ? `rgba(248,113,113,${0.25 + flash * 0.45})` : i % 2 ? '#f7f7f5' : '#efefec' }}>
                <div style={{ flex: 1.4, padding: '0 20px', fontWeight: 600 }}>{n}</div>
                <div style={{ flex: 1, padding: '0 20px' }}>{['مهر', 'آبان'][i % 2]}</div>
                <div style={{ flex: 1, padding: '0 20px' }}>{fa(['۲٬۵۰۰٬۰۰۰', '۳٬۰۰۰٬۰۰۰', '۲٬۰۰۰٬۰۰۰'][i % 3])}</div>
                <div style={{ flex: 1, padding: '0 20px', fontWeight: 800, color: col(s), fontSize: 34 }}>{s}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Notes-app page with body measurements scribbled in a hurry. */
export const NotesCard: React.FC<{ w?: number; lines?: number }> = ({ w = 620, lines = 6 }) => {
  const L = ['سارا: ۶۲٫۵ کیلو (یا ۶۳؟)', 'مهدی: دور کمر ۸۸ ← ۸۶', 'نیما: وزن؟؟ بپرسم', 'پریا: ۵۸ / ۵۷٫۴', 'امید: عکس رو کجا فرستاد؟', 'رضا: چربی ۱۸٪ ؟'];
  return (
    <div style={{ ...card, width: w, borderRadius: 28, overflow: 'hidden', background: '#1d1d1f' }}>
      <div style={{ background: C.appYellow, color: '#1a1a1a', fontWeight: 800, fontSize: 30, padding: '14px 28px' }}>یادداشت‌ها · اندازه‌ها</div>
      <div style={{ padding: '18px 28px 26px' }}>
        {L.slice(0, lines).map((l, i) => (
          <div key={i} style={{ fontSize: 32, fontWeight: 500, color: C.textSecondary, padding: '8px 0', borderBottom: `1px solid ${C.border}`, textDecoration: i === 2 ? 'line-through' : undefined }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Progress-photo thumbnail (abstract silhouette, not a real person). */
export const PhotoThumb: React.FC<{ hue?: number; size?: number; label?: string }> = ({ hue = 20, size = 230, label }) => (
  <div style={{ width: size, height: size * 1.25, borderRadius: 24, overflow: 'hidden', position: 'relative', border: '6px solid #f2f2f2', boxShadow: '0 24px 50px rgba(0,0,0,.5)', background: `linear-gradient(160deg, hsl(${hue} 18% 42%), hsl(${hue} 22% 22%))` }}>
    <svg viewBox="0 0 100 125" width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
      <circle cx="50" cy="34" r="13" fill="rgba(0,0,0,.35)" />
      <path d="M22 125 C24 80 34 58 50 56 C66 58 76 80 78 125 Z" fill="rgba(0,0,0,.35)" />
    </svg>
    {label ? (
      <div style={{ position: 'absolute', bottom: 8, right: 8, left: 8, fontFamily: FONT, fontSize: size * 0.11, color: '#fff', fontWeight: 700, textAlign: 'center', background: 'rgba(0,0,0,.45)', borderRadius: 10, padding: '2px 0' }}>{label}</div>
    ) : null}
  </div>
);

/** Lock screen shown on the phone in the gorilla's hand (168 × 324 local units). */
export const MiniScreen: React.FC<{ n: number; flash?: number; time?: string }> = ({ n, flash = 0, time = '۰۶:۰۰' }) => (
  <g>
    <rect x={11} y={13} width={168} height={324} fill={`url(#lockbg)`} />
    <defs>
      <linearGradient id="lockbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a1a08" />
        <stop offset="1" stopColor="#0b0b0b" />
      </linearGradient>
    </defs>
    <text x={95} y={78} textAnchor="middle" fill="#fff" fontFamily={FONT} fontWeight={700} fontSize={40}>
      {time}
    </text>
    {Array.from({ length: Math.min(n, 6) }).map((_, i) => (
      <g key={i} transform={`translate(22 ${100 + i * 36})`}>
        <rect width={146} height={30} rx={9} fill="rgba(255,255,255,.14)" />
        <circle cx={132} cy={15} r={7} fill={[C.appGreen, C.appBlue, C.appPink][i % 3]} />
        <rect x={14} y={9} width={92 - (i % 3) * 14} height={5} rx={3} fill="rgba(255,255,255,.55)" />
        <rect x={34} y={18} width={72 - (i % 2) * 16} height={4} rx={2} fill="rgba(255,255,255,.3)" />
      </g>
    ))}
    {n > 6 ? (
      <text x={95} y={330} textAnchor="middle" fill={C.orange} fontFamily={FONT} fontWeight={800} fontSize={20}>
        {`+${fa(n - 6)} پیام دیگر`}
      </text>
    ) : null}
    <rect x={11} y={13} width={168} height={324} fill="#fff" opacity={flash * 0.35} />
  </g>
);

/** Large phone displaying an authentic Indow coach-panel screen (captured from the app, demo data). */
export const AppPhone: React.FC<{ src: string; scroll?: number; w?: number; glow?: number }> = ({ src, scroll = 0, w = 620, glow = 0 }) => {
  const h = w * 2.06;
  const pad = w * 0.035;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.13,
        background: '#050505',
        padding: pad,
        boxSizing: 'border-box',
        boxShadow: `0 0 0 3px #2b2b2e, 0 0 0 9px #111, 0 60px 120px rgba(0,0,0,.65), 0 0 ${120 * glow}px rgba(255,154,31,${0.35 * glow})`,
        position: 'relative',
      }}
    >
      <div style={{ width: '100%', height: '100%', borderRadius: w * 0.1, overflow: 'hidden', position: 'relative', background: C.bg }}>
        <Img src={staticFile(`app/${src}.jpg`)} style={{ width: '100%', display: 'block', transform: `translateY(${-scroll}px)` }} />
        <div style={{ position: 'absolute', top: w * 0.025, left: '50%', width: w * 0.28, height: w * 0.065, marginLeft: -w * 0.14, borderRadius: 99, background: '#000' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, rgba(255,255,255,.09), rgba(255,255,255,0) 40%)' }} />
      </div>
    </div>
  );
};

/** indow brand mark — mirrors apps/web/src/ds/identity.tsx (orange tile, initial, dark bottom bar). */
export const BrandMark: React.FC<{ size?: number; word?: boolean; wordColor?: string }> = ({ size = 180, word = true, wordColor = C.text }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.28, direction: 'ltr' }}>
    <div style={{ width: size, height: size, borderRadius: size * 0.22, background: C.orange, position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 30px 80px rgba(255,154,31,.35)' }}>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: size * 0.55, color: C.onOrange, lineHeight: 1, marginTop: -size * 0.05 }}>i</span>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: size * 0.11, background: '#111418' }} />
    </div>
    {word ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: size * 0.62, color: wordColor, letterSpacing: '-0.01em' }}>indow</div> : null}
  </div>
);
