import React from 'react';
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame, continueRender, delayRender } from 'remotion';
import TL from './timeline.json';
import { C, FONT, FPS } from './theme';
import { Hook } from './scenes/Hook';
import { Morning } from './scenes/Morning';
import { Programs } from './scenes/Programs';
import { Messages } from './scenes/Messages';
import { Admin } from './scenes/Admin';
import { FreezeBeat } from './scenes/FreezeBeat';
import { Twist } from './scenes/Twist';
import { Reveal } from './scenes/Reveal';
import { clamp, range } from './components/Text';

const S = TL.scenes as Record<string, [number, number]>;
const fr = (s: number) => Math.round(s * FPS);
export const DURATION = fr(TL.duration);

/* ---------- fonts (Vazirmatn FD from the product's own font set) ---------- */
const fontHandle = typeof window !== 'undefined' ? delayRender('fonts') : null;
if (typeof window !== 'undefined') {
  const faces = [
    ['Regular', 400],
    ['Medium', 500],
    ['Bold', 700],
    ['ExtraBold', 800],
  ] as const;
  Promise.all(
    faces.map(([n, w]) => {
      const ff = new FontFace('Vazirmatn FD', `url(${staticFile(`fonts/Vazirmatn-FD-${n}.ttf`)})`, { weight: String(w) });
      return ff.load().then((l) => document.fonts.add(l));
    }),
  ).then(() => fontHandle != null && continueRender(fontHandle));
}

const SCENES: [string, React.FC][] = [
  ['hook', Hook],
  ['morning', Morning],
  ['programs', Programs],
  ['messages', Messages],
  ['admin', Admin],
  ['freeze', FreezeBeat],
];

/** Story up to the freeze beat — also re-rendered backwards inside the twist's rewind. */
const Chaos: React.FC = () => (
  <>
    {SCENES.map(([k, Comp]) => (
      <Sequence key={k} from={fr(S[k][0])} durationInFrames={fr(S[k][1]) - fr(S[k][0])} layout="absolute-fill">
        <Comp />
      </Sequence>
    ))}
  </>
);
const CHAOS_END = fr(S.freeze[1]);

const renderStory = (frame: number) => (
  <Freeze frame={frame}>
    <AbsoluteFill>
      <Chaos />
    </AbsoluteFill>
  </Freeze>
);

export const Story: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    <Chaos />
    <Sequence from={fr(S.twist[0])} durationInFrames={fr(S.twist[1]) - fr(S.twist[0])} layout="absolute-fill">
      <Twist renderStory={renderStory} lastFrame={CHAOS_END - 1} />
    </Sequence>
    <Sequence from={fr(S.reveal[0])} durationInFrames={fr(S.reveal[1]) - fr(S.reveal[0])} layout="absolute-fill">
      <Reveal />
    </Sequence>
  </AbsoluteFill>
);

/** Final reel: picture + music & SFX bed (no voice — the narrator records over it). */
export const Reel: React.FC = () => (
  <AbsoluteFill>
    <Story />
    <Audio src={staticFile('audio/bed.wav')} />
    <Grain />
  </AbsoluteFill>
);

/** Film grain for texture (deterministic, very light). */
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: 0.06, mixBlendMode: 'overlay' }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Recording guide: same reel + teleprompter with the line to read, timed, and a progress bar. */
export const ReelGuide: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const lines = TL.narration as { start: number; end: number; text: string; optional?: boolean }[];
  const cur = lines.find((l) => t >= l.start - 0.35 && t <= l.end + 0.15);
  const next = lines.find((l) => l.start > t + 0.1);
  return (
    <AbsoluteFill>
      <Story />
      <Audio src={staticFile('audio/bed.wav')} />
      <div style={{ position: 'absolute', left: 30, right: 30, bottom: 120, padding: '26px 34px 30px', borderRadius: 30, background: 'rgba(0,0,0,.82)', border: `3px solid ${cur ? C.orange : '#333'}`, direction: 'rtl', fontFamily: FONT }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: C.textMuted, fontSize: 30, fontWeight: 600 }}>
          <span>{cur ? (t < cur.start ? '● آماده...' : '● بخون') : 'سکوت'}</span>
          <span style={{ direction: 'ltr' }}>{t.toFixed(1)}s</span>
        </div>
        <div style={{ color: cur ? '#fff' : '#666', fontSize: 50, fontWeight: 800, lineHeight: 1.45, marginTop: 8, minHeight: 145 }}>{cur ? cur.text : next ? `بعدی (${next.start.toFixed(1)}s): ${next.text}` : ''}</div>
        <div style={{ height: 10, borderRadius: 6, background: '#333', marginTop: 14, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${cur ? clamp(range(t, cur.start, cur.end)) * 100 : 0}%`, background: C.orange }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
