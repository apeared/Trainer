import React from 'react';
import { useCurrentFrame } from 'remotion';
import { Backdrop } from '../components/Set';
import { Cam, Rig, blinkAt, breath, toScreen } from '../components/Rig';
import { EXPR, mixExpr } from '../components/Gorilla';
import { MiniScreen } from '../components/UI';
import { Kinetic, easeInOut, range, lerp } from '../components/Text';
import { AdminChaos, ADMIN_GY } from './Admin';

/** 29.5–34.5s · everything stops mid-air. He looks around… then at us. */
export const FREEZE_LEN = 150;

export const FreezeBeat: React.FC = () => {
  const f = useCurrentFrame();
  const look =
    f < 12
      ? { lookX: 0, lookY: -0.2 }
      : f < 40
        ? { lookX: lerp(0, -1, easeInOut(range(f, 12, 22))), lookY: 0 }
        : f < 70
          ? { lookX: lerp(-1, 1, easeInOut(range(f, 40, 52))), lookY: 0 }
          : { lookX: lerp(1, 0, easeInOut(range(f, 70, 80))), lookY: 0 };
  let expr = mixExpr(EXPR.panic, EXPR.deadpan, range(f, 4, 14));
  expr = mixExpr(expr, { ...EXPR.done, lidL: 0.5, lidR: 0.5 }, range(f, 84, 96));
  const push = lerp(1.06, 1.32, easeInOut(range(f, 70, 150)));
  const phone = toScreen(300, 960, 0, ADMIN_GY);
  const sat = range(f, 0, 8);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Cam f={f} s={push} oy={1250}>
        <Backdrop warm={0.25} dim={0.35} dust={range(f, 24, 40)} spot={range(f, 22, 36) * (1 - range(f, 80, 96))} />
        <Rig
          y={ADMIN_GY}
          id="frz"
          expr={{ ...expr, ...look }}
          blink={blinkAt(f, [112])}
          breathe={f > 80 ? breath(f) * 0.4 : 0}
          headTilt={f < 70 ? look.lookX * 3 : lerp(3, -2, range(f, 70, 82))}
          handR={{ x: 690, y: 1200 }}
          handL={{ x: 300, y: 1200 }}
        />
        {/* the phone keeps hanging where it was dropped */}
        <svg style={{ position: 'absolute', left: phone.x - 103, top: phone.y - 189 }} width={206} height={378} viewBox="0 0 190 350">
          <g transform="rotate(-18 95 175)">
            <rect x={0} y={0} width={190} height={350} rx={30} fill="#0d0d0f" stroke="#3a3a3f" strokeWidth={5} />
            <clipPath id="frzScreen">
              <rect x={11} y={13} width={168} height={324} rx={22} />
            </clipPath>
            <g clipPath="url(#frzScreen)">
              <MiniScreen n={20} />
            </g>
          </g>
        </svg>
        <div style={{ position: 'absolute', inset: 0, filter: `grayscale(${sat * 0.9}) brightness(${1 - sat * 0.45})` }}>
          <AdminChaos f={209} frozen />
        </div>
      </Cam>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(180deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.7) 55%, rgba(0,0,0,0) 100%)' }} />
      <div style={{ position: 'absolute', top: 270, left: 40, right: 40 }}>
        {f < 82 ? <Kinetic text="اومده بود قوی بسازه..." at={16} size={92} hi={[2]} out={76} stagger={4} /> : null}
        {f >= 82 ? <Kinetic text="ولی روزش رفت | پای پیام و فایل." at={88} size={96} hi={[5, 6, 7]} stagger={3} /> : null}
      </div>
    </div>
  );
};
