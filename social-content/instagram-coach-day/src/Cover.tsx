import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Backdrop } from './components/Set';
import { Rig } from './components/Rig';
import { EXPR } from './components/Gorilla';
import { Notif, MiniScreen } from './components/UI';
import { C, FONT } from './theme';

/**
 * Reel cover, 1080×1920. Everything that matters sits inside the 3:4 profile-grid crop
 * (y 240–1680) — the band is drawn by <CoverGrid> for checking.
 * Keeps the twist: the cover says "gorilla", the coach finds out inside the reel.
 */
const CARDS = [
  { x: -215, y: 760, r: -9, s: 0.6, app: 'واتساپ', dot: C.appGreen, from: 'سارا', msg: 'مربی، برنامه‌م کو؟' },
  { x: 600, y: 730, r: 8, s: 0.6, app: 'تلگرام', dot: C.appBlue, from: 'مهدی', msg: 'این حرکتو چطوری بزنم؟' },
  { x: 625, y: 1010, r: -6, s: 0.58, app: 'دایرکت', dot: C.appPink, from: 'پریا', msg: 'رکوردمو ثبت کردی؟' },
  { x: -235, y: 1040, r: 6, s: 0.58, app: 'واتساپ', dot: C.appGreen, from: 'نیما', msg: 'شهریه رو کی بریزم؟' },
];

export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg, overflow: 'hidden' }}>
    <Backdrop warm={0.7} dim={0.1} cx={-30} />
    {/* orange glow behind the head */}
    <div style={{ position: 'absolute', left: 90, top: 560, width: 900, height: 900, borderRadius: 999, background: 'radial-gradient(closest-side, rgba(255,154,31,.30), rgba(255,154,31,0))' }} />
    <Rig
      x={-40}
      y={590}
      w={1160}
      id="cover"
      expr={{ ...EXPR.done, lidL: 0.5, lidR: 0.46, browL: -0.45, browR: 0.5, smirk: -0.4 }}
      rimAmt={0.95}
      headTilt={-3}
      handL={{ x: 330, y: 815, holds: 'phone', phoneRot: -14, screen: <MiniScreen n={14} /> }}
    />
    {/* notifications swarming the head */}
    {CARDS.map((c, i) => (
      <div key={i} style={{ position: 'absolute', left: c.x, top: c.y, transform: `rotate(${c.r}deg) scale(${c.s})`, transformOrigin: '50% 50%' }}>
        <Notif app={c.app} dot={c.dot} from={c.from} msg={c.msg} />
      </div>
    ))}
    {/* unread badge on the phone */}
    <div style={{ position: 'absolute', left: 168, top: 1286, transform: 'rotate(-12deg)', background: C.error, color: '#111', fontFamily: FONT, fontWeight: 800, fontSize: 64, padding: '4px 26px', borderRadius: 999, border: '6px solid #0a0a0a', boxShadow: '0 16px 40px rgba(0,0,0,.5)' }}>
      ۹۹+
    </div>
    {/* top scrim for the headline */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(180deg, rgba(10,10,10,.96) 0%, rgba(10,10,10,.88) 60%, rgba(10,10,10,0) 100%)' }} />
    {/* headline */}
    <div style={{ position: 'absolute', top: 268, left: 40, right: 40, direction: 'rtl', textAlign: 'center', fontFamily: FONT }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, padding: '10px 26px', borderRadius: 999, background: '#141414', border: `2px solid ${C.border}`, color: C.textSecondary, fontSize: 36, fontWeight: 700 }}>
        <span style={{ width: 16, height: 16, borderRadius: 99, background: C.orange, boxShadow: `0 0 16px ${C.orange}` }} />
        ۰۶:۰۰ صبح · قهوه هنوز دست‌نخورده
      </div>
      <div style={{ marginTop: 34, fontSize: 104, fontWeight: 800, color: C.text, lineHeight: 1.15, textShadow: '0 8px 30px rgba(0,0,0,.6)' }}>یک روز در زندگی</div>
      <div style={{ fontSize: 214, fontWeight: 800, color: C.orange, lineHeight: 1.08, textShadow: '0 12px 50px rgba(255,154,31,.28)' }}>یک گوریل</div>
    </div>
    {/* bottom-right: logo + hint, inside the grid crop and clear of the phone */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1400, bottom: 0, background: 'linear-gradient(0deg, rgba(10,10,10,.92) 0%, rgba(10,10,10,.85) 55%, rgba(10,10,10,0) 100%)' }} />
    <div style={{ position: 'absolute', right: 64, top: 1520, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16 }}>
      <Img src={staticFile('brand/indow-primary-reversed.svg')} style={{ height: 66 }} />
      <div style={{ direction: 'rtl', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: C.orange, display: 'flex', alignItems: 'center', gap: 12 }}>
        تا آخر ببین
        <svg width={40} height={40} viewBox="0 0 100 100">
          <path d="M80 50 A30 30 0 1 1 65 24" stroke={C.orange} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M56 6 L78 26 L50 34 Z" fill={C.orange} />
        </svg>
      </div>
    </div>
  </AbsoluteFill>
);

/** Same cover with the 3:4 grid crop marked — for QA only. */
export const CoverGrid: React.FC = () => (
  <AbsoluteFill>
    <Cover />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 240, background: 'rgba(255,0,80,.35)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 240, background: 'rgba(255,0,80,.35)' }} />
  </AbsoluteFill>
);
