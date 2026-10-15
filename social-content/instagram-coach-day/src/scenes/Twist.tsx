import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Kinetic, clamp, easeInOut, easeOut, range, sp, lerp } from '../components/Text';
import { C, FONT, rng } from '../theme';

/** 34.5–39.6s · CRT-off → silence → «من درباره‌ی گوریل حرف نمی‌زدم.» → rewind → «دو بار ببین». */
export const TWIST_LEN = 153;

export const Twist: React.FC<{ renderStory: (frame: number) => React.ReactNode; lastFrame: number }> = ({ renderStory, lastFrame }) => {
  const f = useCurrentFrame();
  const off = easeInOut(range(f, 0, 7));
  const rewindP = range(f, 106, 150);
  const rewindFrame = Math.round(lerp(lastFrame, 2, Math.pow(rewindP, 0.8)));
  const r = rng(Math.floor(f / 2) + 7);
  const lineUp = easeOut(range(f, 104, 114));
  const strike = easeOut(range(f, 78, 86));
  const coach = sp(f - 86, { damping: 9, stiffness: 200 });
  const words = ['من', 'درباره‌ی', 'گوریل', '|', 'حرف', 'نمی‌زدم.'];

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', overflow: 'hidden' }}>
      {/* CRT switch-off of the last frozen frame */}
      {f < 8 ? (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${lerp(1, 1.25, off)}, ${lerp(1, 0.004, off)})`, filter: `brightness(${1 + off * 3})` }}>{renderStory(lastFrame)}</div>
      ) : null}
      {f >= 6 && f < 14 ? <div style={{ position: 'absolute', left: '50%', top: 958, width: lerp(900, 0, range(f, 6, 14)), height: 4, marginLeft: -lerp(450, 0, range(f, 6, 14)), background: '#fff', boxShadow: '0 0 30px #fff' }} /> : null}

      {/* rewind montage: the whole story, backwards, on a dimmed VHS screen */}
      {f >= 106 ? (
        <div style={{ position: 'absolute', inset: 0, opacity: 0.26 + 0.08 * r(), filter: 'blur(2px)' }}>
          <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(r() - 0.5) * 18}px)`, filter: 'saturate(.6) contrast(1.15)' }}>{renderStory(rewindFrame)}</div>
          <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.35) 0 3px, rgba(0,0,0,0) 3px 6px)' }} />
          {[0, 1].map((i) => (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: ((f * 37 + i * 700) % 2100) - 100, height: 40 + i * 30, background: 'rgba(255,255,255,.12)', filter: 'blur(4px)' }} />
          ))}
          <div style={{ position: 'absolute', top: 250, left: 70, fontFamily: 'monospace', fontSize: 54, color: '#fff', fontWeight: 700, textShadow: '0 0 12px rgba(255,255,255,.7)', direction: 'ltr', opacity: f % 16 < 11 ? 1 : 0.3 }}>◀◀ REW</div>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(80% 60% at 50% 50%, rgba(0,0,0,.1), rgba(0,0,0,.85))' }} />
        </div>
      ) : null}

      {/* «راستی...» */}
      {f >= 30 && f < 70 ? (
        <div style={{ position: 'absolute', top: 860, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500, fontSize: 80, color: C.textMuted, opacity: clamp(range(f, 32, 42)) * (1 - range(f, 60, 68)), direction: 'rtl' }}>
          راستی...
        </div>
      ) : null}

      {/* «من درباره‌ی گوریل حرف نمی‌زدم.» — then «گوریل» gets struck and «مربی» is written over it */}
      {f >= 62 ? (
        <div style={{ position: 'absolute', top: lerp(820, 560, lineUp), left: 40, right: 40, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26, direction: 'rtl', fontFamily: FONT, fontWeight: 800, fontSize: 104, lineHeight: 1.35, color: C.text, transform: `scale(${lerp(1, 0.86, lineUp)})` }}>
          {words.map((w, i) => {
            if (w === '|') return <div key={i} style={{ flexBasis: '100%', height: 0 }} />;
            const p = sp(f - 63 - i * 3, { damping: 14 });
            const isG = i === 2;
            return (
              <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: clamp(p * 2) * (isG ? lerp(1, 0.45, strike) : 1), transform: `translateY(${(1 - clamp(p)) * 50}px)`, filter: `blur(${(1 - clamp(p)) * 8}px)`, whiteSpace: 'nowrap' }}>
                {w}
                {isG ? (
                  <>
                    <span style={{ position: 'absolute', left: -10, right: -10, top: '54%', height: 14, borderRadius: 7, background: C.orange, transform: `scaleX(${strike}) rotate(-4deg)`, transformOrigin: 'right center', opacity: strike > 0 ? 1 : 0 }} />
                    <span style={{ position: 'absolute', left: '50%', bottom: '82%', transform: `translateX(-50%) rotate(-6deg) scale(${clamp(coach, 0, 1.2)})`, color: C.orange, fontSize: 112, opacity: clamp(coach * 3), whiteSpace: 'nowrap', textShadow: '0 10px 40px rgba(255,154,31,.35)' }}>مربی</span>
                  </>
                ) : null}
              </span>
            );
          })}
        </div>
      ) : null}

      {/* «این ویدیو رو دو بار ببین.» */}
      {f >= 106 ? (
        <div style={{ position: 'absolute', top: 1020, left: 30, right: 30 }}>
          <Kinetic text="این ویدیو رو | دو بار ببین." at={110} size={118} hi={[4, 5]} stagger={3} />
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 30 }}>
            <svg width={150} height={150} viewBox="0 0 100 100" style={{ transform: `rotate(${-f * 9}deg)`, opacity: clamp(sp(f - 122) * 2) }}>
              <path d="M80 50 A30 30 0 1 1 65 24" stroke={C.orange} strokeWidth={9} fill="none" strokeLinecap="round" />
              <path d="M58 10 L74 26 L52 32 Z" fill={C.orange} />
            </svg>
          </div>
        </div>
      ) : null}
    </div>
  );
};
