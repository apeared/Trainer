import React, { useMemo } from 'react';
import { C, FONT, H, W, rng } from '../theme';

/**
 * The gym office set, in depth layers. `cx/cy` is the camera offset; each layer moves by its
 * own factor for parallax. `warm` = morning light amount, `dust` = cobwebbed dumbbell (freeze beat).
 */
export const Backdrop: React.FC<{ cx?: number; cy?: number; warm?: number; dim?: number; dust?: number; spot?: number }> = ({
  cx = 0,
  cy = 0,
  warm = 0.6,
  dim = 0,
  dust = 0,
  spot = 0,
}) => {
  const bokeh = useMemo(() => {
    const r = rng(42);
    return Array.from({ length: 16 }).map(() => ({ x: r() * W, y: 200 + r() * 900, s: 30 + r() * 90, o: 0.05 + r() * 0.12, warm: r() < 0.6 }));
  }, []);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.bg }}>
      {/* far wall */}
      <div style={{ position: 'absolute', inset: -80, transform: `translate(${cx * 0.15}px, ${cy * 0.15}px)`, background: 'radial-gradient(120% 70% at 50% 35%, #1b1a19 0%, #101010 55%, #070707 100%)' }} />
      {/* window light beams */}
      <div
        style={{
          position: 'absolute',
          inset: -200,
          transform: `translate(${cx * 0.2}px, ${cy * 0.2}px) rotate(-18deg)`,
          background: `repeating-linear-gradient(90deg, rgba(255,180,90,${0.07 * warm}) 0 70px, rgba(0,0,0,0) 70px 150px)`,
          maskImage: 'linear-gradient(180deg, rgba(0,0,0,.9), rgba(0,0,0,0) 70%)',
          WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,.9), rgba(0,0,0,0) 70%)',
        }}
      />
      {/* bokeh */}
      <div style={{ position: 'absolute', inset: 0, transform: `translate(${cx * 0.25}px, ${cy * 0.25}px)` }}>
        {bokeh.map((b, i) => (
          <div key={i} style={{ position: 'absolute', left: b.x, top: b.y, width: b.s, height: b.s, borderRadius: 999, background: b.warm ? C.orange : '#9fb6d6', opacity: b.o, filter: 'blur(14px)' }} />
        ))}
      </div>
      {/* neon brand strip */}
      <div style={{ position: 'absolute', left: -100, right: -100, top: 470, height: 8, transform: `translate(${cx * 0.35}px, ${cy * 0.35}px)`, background: C.orange, boxShadow: `0 0 40px 8px rgba(255,154,31,.45)`, opacity: 0.75 }} />
      {/* whiteboard with a blurred weekly plan */}
      <div
        style={{
          position: 'absolute',
          right: 60,
          top: 560,
          width: 330,
          height: 250,
          borderRadius: 14,
          transform: `translate(${cx * 0.4}px, ${cy * 0.4}px)`,
          background: '#d8d6d0',
          opacity: 0.25,
          filter: 'blur(3px)',
          fontFamily: FONT,
          direction: 'rtl',
          padding: 18,
          boxSizing: 'border-box',
          color: '#222',
          fontSize: 28,
          fontWeight: 700,
        }}
      >
        برنامه هفته
        {[60, 100, 140, 180].map((y) => (
          <div key={y} style={{ position: 'absolute', top: y, right: 20, width: 140 + (y % 3) * 40, height: 8, background: '#333', borderRadius: 4 }} />
        ))}
      </div>
      {/* dumbbell rack */}
      <div style={{ position: 'absolute', left: 30, top: 640, transform: `translate(${cx * 0.45}px, ${cy * 0.45}px)` }}>
        <svg width={380} height={300} viewBox="0 0 380 300">
          <rect x={0} y={150} width={380} height={14} fill="#1f1f22" />
          <rect x={20} y={164} width={14} height={140} fill="#18181a" />
          <rect x={346} y={164} width={14} height={140} fill="#18181a" />
          {[40, 140, 240].map((x, i) => (
            <g key={x} transform={`translate(${x} ${120 - i * 4})`}>
              <rect x={14} y={14} width={70} height={10} fill="#2c2c30" />
              <rect x={0} y={0} width={22} height={38} rx={6} fill={i === 1 && spot > 0 ? '#3a3a40' : '#232326'} />
              <rect x={76} y={0} width={22} height={38} rx={6} fill={i === 1 && spot > 0 ? '#3a3a40' : '#232326'} />
            </g>
          ))}
          {/* untouched dumbbell: dust + web */}
          <g opacity={dust}>
            <path d="M150 100 L 200 60 L 250 100 M200 60 L200 110 M170 84 Q200 92 230 84 M162 92 Q200 104 238 92" stroke="#cfcfcf" strokeWidth={1.6} fill="none" opacity={0.7} />
            {Array.from({ length: 22 }).map((_, i) => (
              <circle key={i} cx={145 + ((i * 37) % 110)} cy={112 + ((i * 13) % 14)} r={1.6} fill="#bdbdbd" opacity={0.6} />
            ))}
          </g>
        </svg>
        {/* spotlight on the forgotten dumbbell */}
        <div style={{ position: 'absolute', left: 60, top: -280, width: 260, height: 420, background: 'linear-gradient(180deg, rgba(255,240,210,0), rgba(255,240,210,.22))', clipPath: 'polygon(40% 0, 60% 0, 100% 100%, 0 100%)', opacity: spot, filter: 'blur(6px)' }} />
      </div>
      {/* vignette + dimmer */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(90% 70% at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.65) 100%)' }} />
      <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dim }} />
    </div>
  );
};

/** Foreground desk with digital clock and coffee mug (steam is frame-driven). */
export const Desk: React.FC<{ t: number; time: string; alarm?: number; cx?: number; mugTilt?: number; y?: number }> = ({ t, time, alarm = 0, cx = 0, mugTilt = 0, y = 1600 }) => (
  <div style={{ position: 'absolute', left: -60, right: -60, top: y, height: H - y + 200, transform: `translateX(${cx * 1.15}px)` }}>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #2a2420 0%, #191512 30%, #0d0b0a 100%)', borderTop: '3px solid #3b332d', boxShadow: '0 -30px 60px rgba(0,0,0,.5)' }} />
    {/* clock */}
    <div
      style={{
        position: 'absolute',
        left: 150,
        top: -150,
        width: 300,
        height: 150,
        borderRadius: 24,
        background: '#0b0b0b',
        border: '4px solid #2c2c2c',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 92,
        color: alarm > 0.5 ? '#fff' : C.orange,
        textShadow: `0 0 ${20 + alarm * 30}px rgba(255,154,31,.8)`,
        boxShadow: `0 0 ${alarm * 80}px rgba(255,154,31,${alarm * 0.6})`,
        transform: `scale(${1 + alarm * 0.04})`,
        direction: 'ltr',
      }}
    >
      {time}
    </div>
    {/* mug */}
    <div style={{ position: 'absolute', right: 190, top: -170, transform: `rotate(${mugTilt}deg)`, transformOrigin: '50% 100%' }}>
      <svg width={190} height={240} viewBox="0 0 190 240">
        {[0, 1, 2].map((i) => {
          const ph = t * 0.06 + i * 2.1;
          return (
            <path
              key={i}
              d={`M${60 + i * 25} 70 C ${50 + i * 25 + Math.sin(ph) * 14} 45, ${75 + i * 25 + Math.cos(ph) * 14} 30, ${62 + i * 25 + Math.sin(ph * 1.3) * 10} 0`}
              stroke="rgba(255,255,255,.22)"
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
              opacity={0.5 + 0.5 * Math.sin(ph)}
            />
          );
        })}
        <rect x={20} y={80} width={130} height={150} rx={22} fill="#e9e5df" />
        <rect x={20} y={80} width={130} height={26} rx={13} fill="#3a2414" />
        <path d="M150 115 C 190 115 190 190 150 190" stroke="#e9e5df" strokeWidth={18} fill="none" />
        <rect x={20} y={150} width={130} height={36} fill={C.orange} />
      </svg>
    </div>
  </div>
);
