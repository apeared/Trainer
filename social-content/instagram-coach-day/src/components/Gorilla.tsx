import React, { useMemo } from 'react';
import { C, rng } from '../theme';

/**
 * «گوریل» — the reel's coach character. Original 2.5D vector build (no stock art):
 * silverback build, heavy brow, amber eyes, black tee with an orange coach's whistle.
 * Everything is driven by props so each scene can choreograph expression and pose per frame.
 *
 * Local canvas: 1000 × 1300 (head centre ≈ 500,430; shoulders at y≈760).
 */
export type Expr = {
  lidL: number; // 0 open → 1 closed
  lidR: number;
  browL: number; // -1 angry/inner-down … 0 … +1 raised
  browR: number;
  lookX: number; // -1 … 1
  lookY: number;
  mouth: number; // 0 closed … 1 wide open
  smile: number; // -1 frown … 1 smirk/smile
  smirk?: number; // asymmetric corner lift (−1 … 1)
};

export const EXPR = {
  neutral: { lidL: 0.25, lidR: 0.25, browL: 0, browR: 0, lookX: 0, lookY: 0, mouth: 0, smile: 0 } as Expr,
  tired: { lidL: 0.55, lidR: 0.58, browL: 0.15, browR: 0.1, lookX: 0, lookY: 0.1, mouth: 0, smile: -0.35 } as Expr,
  done: { lidL: 0.48, lidR: 0.48, browL: -0.35, browR: 0.35, lookX: 0, lookY: 0, mouth: 0, smile: -0.25, smirk: -0.3 } as Expr,
  annoyed: { lidL: 0.4, lidR: 0.32, browL: -0.8, browR: -0.55, lookX: 0, lookY: 0, mouth: 0.05, smile: -0.6 } as Expr,
  shocked: { lidL: 0, lidR: 0, browL: 1, browR: 1, lookX: 0, lookY: 0, mouth: 0.75, smile: -0.2 } as Expr,
  panic: { lidL: 0.05, lidR: 0.05, browL: 0.7, browR: 0.9, lookX: 0, lookY: 0, mouth: 0.4, smile: -0.7 } as Expr,
  deadpan: { lidL: 0.42, lidR: 0.42, browL: 0.05, browR: 0.05, lookX: 0, lookY: 0, mouth: 0, smile: -0.1 } as Expr,
  smug: { lidL: 0.32, lidR: 0.28, browL: -0.15, browR: 0.45, lookX: 0, lookY: 0, mouth: 0, smile: 0.55, smirk: 0.6 } as Expr,
  confident: { lidL: 0.22, lidR: 0.22, browL: 0.1, browR: 0.25, lookX: 0, lookY: 0, mouth: 0.12, smile: 0.85, smirk: 0.35 } as Expr,
};

export const mixExpr = (a: Expr, b: Expr, t: number): Expr => {
  const k = Math.max(0, Math.min(1, t));
  const m = (x: number, y: number) => x + (y - x) * k;
  return {
    lidL: m(a.lidL, b.lidL),
    lidR: m(a.lidR, b.lidR),
    browL: m(a.browL, b.browL),
    browR: m(a.browR, b.browR),
    lookX: m(a.lookX, b.lookX),
    lookY: m(a.lookY, b.lookY),
    mouth: m(a.mouth, b.mouth),
    smile: m(a.smile, b.smile),
    smirk: m(a.smirk || 0, b.smirk || 0),
  };
};

export type Hand = { x: number; y: number; holds?: 'phone' | 'none'; phoneRot?: number; screen?: React.ReactNode; open?: boolean };

export type GorillaProps = {
  expr: Expr;
  blink?: number; // 0..1 extra closure
  headTilt?: number; // deg
  headX?: number;
  headY?: number;
  breathe?: number; // 0..1 phase value (-1..1 works)
  handL?: Hand; // viewer-left hand (gorilla's right)
  handR?: Hand;
  rim?: string; // rim light colour
  rimAmt?: number;
  eyeGlow?: React.ReactNode; // reflections drawn inside the eyes (hook shot)
  id?: string;
};

const SHOULDER_L = { x: 232, y: 850 };
const SHOULDER_R = { x: 768, y: 850 };
const L1 = 270;
const L2 = 250;

function ik(s: { x: number; y: number }, h: { x: number; y: number }, bendSign: number) {
  const dx = h.x - s.x;
  const dy = h.y - s.y;
  let d = Math.hypot(dx, dy);
  const maxD = L1 + L2 - 1;
  const tx = d > maxD ? s.x + (dx / d) * maxD : h.x;
  const ty = d > maxD ? s.y + (dy / d) * maxD : h.y;
  d = Math.min(d, maxD);
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const base = Math.atan2(ty - s.y, tx - s.x);
  const ang = base + bendSign * a;
  return { ex: s.x + Math.cos(ang) * L1, ey: s.y + Math.sin(ang) * L1, hx: tx, hy: ty };
}

/** Deterministic fur strands, clipped to the silhouette. */
function useStrands(seed: number, count: number, box: [number, number, number, number], len: [number, number]) {
  return useMemo(() => {
    const r = rng(seed);
    const light: string[] = [];
    const dark: string[] = [];
    for (let i = 0; i < count; i++) {
      const x = box[0] + r() * box[2];
      const y = box[1] + r() * box[3];
      const l = len[0] + r() * (len[1] - len[0]);
      // fur flows down and away from the centre line
      const side = x < 500 ? -1 : 1;
      const ang = Math.PI / 2 + side * (0.25 + r() * 0.45) + (r() - 0.5) * 0.3;
      const x2 = x + Math.cos(ang) * l;
      const y2 = y + Math.sin(ang) * l;
      const cx = (x + x2) / 2 + (r() - 0.5) * 8;
      const cy = (y + y2) / 2 + (r() - 0.5) * 8;
      const d = `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      (r() < 0.62 ? light : dark).push(d);
    }
    return { light: light.join(''), dark: dark.join('') };
  }, [seed, count, box, len]);
}

const HEAD =
  'M500 128 C565 126 640 168 690 250 C725 300 748 360 752 430 C760 520 735 600 680 650 C625 700 560 718 500 718 C440 718 375 700 320 650 C265 600 240 520 248 430 C252 360 275 300 310 250 C360 168 435 126 500 128 Z';
const BODY =
  'M40 1300 C30 1080 70 900 175 820 C260 760 360 730 420 700 L580 700 C640 730 740 760 825 820 C930 900 970 1080 960 1300 Z';
const TEE =
  'M352 712 L428 708 Q500 806 572 708 L648 712 C656 800 690 858 722 902 C738 1000 744 1150 744 1300 L256 1300 C256 1150 262 1000 278 902 C310 858 344 800 352 712 Z';

/** Short hair strokes scattered along both arm segments (deterministic per arm). */
function armStrands(s: { x: number; y: number }, k: { ex: number; ey: number; hx: number; hy: number }, id: string) {
  const r = rng(id.length * 31 + Math.round(s.x));
  let d = '';
  const seg = (ax: number, ay: number, bx: number, by: number, n: number) => {
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / len;
    const ny = (bx - ax) / len;
    for (let i = 0; i < n; i++) {
      const t = r();
      const o = (r() - 0.5) * 120;
      const x = ax + (bx - ax) * t + nx * o;
      const y = ay + (by - ay) * t + ny * o;
      const l = 10 + r() * 14;
      const dx = (bx - ax) / len;
      const dy = (by - ay) / len;
      d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(dx * l + (r() - 0.5) * 6).toFixed(1)} ${(dy * l + 4).toFixed(1)}`;
    }
  };
  seg(s.x, s.y, k.ex, k.ey, 110);
  seg(k.ex, k.ey, k.hx, k.hy, 100);
  return d;
}

function Arm({ s, hand, bend, id }: { s: { x: number; y: number }; hand: Hand; bend: number; id: string }) {
  const k = ik(s, hand, bend);
  const path = `M${s.x} ${s.y} L${k.ex.toFixed(1)} ${k.ey.toFixed(1)} L${k.hx.toFixed(1)} ${k.hy.toFixed(1)}`;
  const rot = hand.phoneRot ?? 0;
  return (
    <g>
      {/* arm mass: dark core + lit top edge */}
      <path d={path} stroke={C.fur} strokeWidth={158} strokeLinecap="round" strokeLinejoin="round" fill="none" filter={`url(#fuzz-${id})`} />
      <path d={path} stroke={`url(#armLit-${id})`} strokeWidth={110} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.3} />
      <path d={armStrands(s, k, id)} stroke="#5d5d66" strokeWidth={2.4} fill="none" opacity={0.35} strokeLinecap="round" />
      {/* forearm hair streaks */}
      <path
        d={`M${(k.ex * 0.8 + k.hx * 0.2).toFixed(1)} ${(k.ey * 0.8 + k.hy * 0.2).toFixed(1)} L${(k.ex * 0.3 + k.hx * 0.7).toFixed(1)} ${(k.ey * 0.3 + k.hy * 0.7).toFixed(1)}`}
        stroke={C.furSilver}
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.18}
      />
      <g transform={`translate(${k.hx} ${k.hy}) rotate(${rot})`}>
        {hand.holds === 'phone' ? (
          <g>
            <g transform="translate(-95 -175)">
              <rect x={0} y={0} width={190} height={350} rx={30} fill="#0d0d0f" stroke="#3a3a3f" strokeWidth={5} />
              <rect x={11} y={13} width={168} height={324} rx={22} fill="#101012" />
              <g clipPath={`url(#phoneScreen-${id})`}>{hand.screen}</g>
              <rect x={11} y={13} width={168} height={324} rx={22} fill="url(#glass)" opacity={0.35} />
            </g>
            {/* fingers wrapping the phone */}
            <ellipse cx={-100} cy={40} rx={58} ry={92} fill={C.fur} />
            <ellipse cx={-92} cy={40} rx={40} ry={70} fill={C.skinDark} />
            <ellipse cx={-62} cy={18} rx={24} ry={44} fill={C.skin} stroke="#1b1817" strokeWidth={3} transform="rotate(-14 -62 18)" />
            {[-30, 10, 50, 90].map((y, i) => (
              <rect key={i} x={74} y={y} width={44} height={36} rx={18} fill={C.skinDark} stroke="#1b1817" strokeWidth={3} />
            ))}
          </g>
        ) : (
          <g>
            <ellipse cx={0} cy={0} rx={78} ry={70} fill={C.fur} />
            <ellipse cx={0} cy={8} rx={62} ry={52} fill={C.skinDark} />
            {hand.open
              ? [-45, -15, 15, 45].map((x, i) => <rect key={i} x={x - 14} y={-88} width={28} height={70} rx={14} fill={C.skinDark} stroke="#1b1817" strokeWidth={3} />)
              : [-42, -14, 14, 42].map((x, i) => <ellipse key={i} cx={x} cy={-38} rx={17} ry={14} fill={C.skin} stroke="#1b1817" strokeWidth={3} />)}
          </g>
        )}
      </g>
    </g>
  );
}

export const Gorilla: React.FC<GorillaProps> = ({
  expr,
  blink = 0,
  headTilt = 0,
  headX = 0,
  headY = 0,
  breathe = 0,
  handL,
  handR,
  rim = C.orange,
  rimAmt = 0.6,
  eyeGlow,
  id = 'g',
}) => {
  const head = useStrands(7, 950, [250, 130, 500, 590], [10, 22]);
  const body = useStrands(11, 1300, [40, 700, 920, 600], [12, 28]);
  const lidL = Math.min(1, expr.lidL + blink);
  const lidR = Math.min(1, expr.lidR + blink);
  const sm = expr.smile;
  const sk = expr.smirk || 0;
  const mo = expr.mouth;
  const bre = breathe * 6;

  // mouth geometry
  const mw = 92 + mo * 10 + Math.max(0, sm) * 12;
  const my = 618;
  const cornerL = my - sm * 16 - sk * 10;
  const cornerR = my - sm * 16 + sk * 10;
  const midY = my + sm * 10;
  const open = mo * 58;

  const eye = (cx: number, lid: number, brow: number, side: 1 | -1) => {
    const cy = 438;
    const lx = expr.lookX * 9;
    const ly = expr.lookY * 7;
    const lidTop = cy - 30 + lid * 58;
    return (
      <g>
        {/* deep socket */}
        <ellipse cx={cx} cy={cy + 2} rx={56} ry={42} fill={C.skinDark} />
        <ellipse cx={cx} cy={cy} rx={36} ry={28} fill="#1a1514" />
        <clipPath id={`eyeClip-${id}-${side}`}>
          <ellipse cx={cx} cy={cy} rx={33} ry={25} />
        </clipPath>
        <g clipPath={`url(#eyeClip-${id}-${side})`}>
          <ellipse cx={cx} cy={cy} rx={33} ry={25} fill="#3b2c22" />
          <circle cx={cx + lx} cy={cy + ly} r={22} fill={`url(#iris-${id})`} />
          <circle cx={cx + lx} cy={cy + ly} r={10} fill="#0a0706" />
          {eyeGlow ? <g transform={`translate(${cx + lx} ${cy + ly})`}>{eyeGlow}</g> : null}
          <circle cx={cx + lx - 8} cy={cy + ly - 8} r={5.5} fill="#fff" opacity={0.9} />
          <circle cx={cx + lx + 7} cy={cy + ly + 6} r={2.4} fill="#fff" opacity={0.45} />
          {/* upper lid */}
          <rect x={cx - 50} y={lidTop - 80} width={100} height={80} fill={C.skin} />
          <path d={`M${cx - 40} ${lidTop} Q${cx} ${lidTop + 10} ${cx + 40} ${lidTop}`} stroke="#1a1514" strokeWidth={5} fill="none" />
          {/* lower lid */}
          <path d={`M${cx - 40} ${cy + 30} Q${cx} ${cy + 14 + lid * 4} ${cx + 40} ${cy + 30} L${cx + 40} ${cy + 60} L${cx - 40} ${cy + 60} Z`} fill={C.skin} opacity={0.9} />
        </g>
        {/* under-eye folds */}
        <path d={`M${cx - 34} ${cy + 36} Q${cx} ${cy + 48} ${cx + 34} ${cy + 36}`} stroke={C.skinDark} strokeWidth={4} fill="none" opacity={0.8} />
        <path d={`M${cx - 26} ${cy + 50} Q${cx} ${cy + 58} ${cx + 26} ${cy + 50}`} stroke={C.skinDark} strokeWidth={3} fill="none" opacity={0.5} />
      </g>
    );
  };

  // brow ridge — one mass per side, rotated around the inner end
  const browShape = (side: 1 | -1, v: number) => {
    const inner = 500 - side * 14;
    const outer = 500 - side * 200;
    const rot = side * v * -9;
    const lift = -v * 10;
    return (
      <g transform={`translate(0 ${lift}) rotate(${rot} ${inner} 392)`}>
        <path
          d={`M${inner} 372 C${inner - side * 60} 352 ${outer + side * 40} 350 ${outer} 388 C${outer + side * 6} 408 ${outer + side * 60} 410 ${inner - side * 10} 410 Z`}
          fill="#25211f"
        />
        <path d={`M${inner - side * 6} 376 C${inner - side * 60} 360 ${outer + side * 50} 358 ${outer + side * 10} 386`} stroke="#5a524e" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 1000 1300" width="100%" height="100%" style={{ overflow: 'visible' }}>
      <defs>
        <filter id={`fuzz-${id}`} filterUnits="userSpaceOnUse" x={-400} y={-400} width={1800} height={2200}>
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale={16} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id={`headLit-${id}`} cx="0.38" cy="0.22" r="0.75">
          <stop offset="0" stopColor="#4b4b52" />
          <stop offset="0.5" stopColor={C.fur} />
          <stop offset="1" stopColor="#141416" />
        </radialGradient>
        <radialGradient id={`bodyLit-${id}`} cx="0.5" cy="0.05" r="0.9">
          <stop offset="0" stopColor="#3c3c43" />
          <stop offset="0.45" stopColor={C.fur} />
          <stop offset="1" stopColor="#111113" />
        </radialGradient>
        <linearGradient id={`armLit-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="600" x2="0" y2="1300">
          <stop offset="0" stopColor="#4a4a52" />
          <stop offset="1" stopColor={C.fur} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`face-${id}`} cx="0.5" cy="0.35" r="0.75">
          <stop offset="0" stopColor={C.skinLight} />
          <stop offset="0.6" stopColor={C.skin} />
          <stop offset="1" stopColor={C.skinDark} />
        </radialGradient>
        <radialGradient id={`iris-${id}`} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#c27a32" />
          <stop offset="0.65" stopColor={C.iris} />
          <stop offset="1" stopColor="#2a160a" />
        </radialGradient>
        <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.55" stopColor={rim} stopOpacity={0} />
          <stop offset="1" stopColor={rim} stopOpacity={rimAmt} />
        </linearGradient>
        <filter id={`soft-${id}`} filterUnits="userSpaceOnUse" x={-400} y={-400} width={1800} height={2200}>
          <feGaussianBlur stdDeviation={9} />
        </filter>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.25} />
          <stop offset="0.4" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <clipPath id={`phoneScreen-${id}`}>
          <rect x={11} y={13} width={168} height={324} rx={22} />
        </clipPath>
        <clipPath id={`headClip-${id}`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`bodyClip-${id}`}>
          <path d={BODY} />
        </clipPath>
      </defs>

      {/* ---------- body ---------- */}
      <g transform={`translate(0 ${bre * 0.4}) scale(${1 + breathe * 0.006} ${1 + breathe * 0.01})`} style={{ transformOrigin: '500px 1300px' }}>
        <path d={BODY} fill={`url(#bodyLit-${id})`} filter={`url(#fuzz-${id})`} />
        <g clipPath={`url(#bodyClip-${id})`}>
          <path d={body.light} stroke={C.furSilver} strokeWidth={2.6} fill="none" opacity={0.32} strokeLinecap="round" />
          <path d={body.dark} stroke="#0c0c0e" strokeWidth={3} fill="none" opacity={0.45} strokeLinecap="round" />
          {/* silver shoulder sheen */}
          <ellipse cx={500} cy={820} rx={470} ry={110} fill={C.furSilver} opacity={0.12} />
          <path d={BODY} fill="none" stroke={`url(#rim-${id})`} strokeWidth={46} filter={`url(#soft-${id})`} />
        </g>
        {/* tee */}
        <path d={TEE} fill="#121214" />
        <path d={TEE} fill="none" stroke="#000" strokeWidth={6} opacity={0.5} />
        <path d="M428 708 Q500 806 572 708" stroke={C.orange} strokeWidth={9} fill="none" />
        <path d="M648 712 C656 800 690 858 722 902" stroke={C.orange} strokeWidth={7} fill="none" opacity={0.85} />
        <path d="M352 712 C344 800 310 858 278 902" stroke={C.orange} strokeWidth={7} fill="none" opacity={0.85} />
        {/* tee folds */}
        <path d="M330 1000 Q400 1040 470 1010" stroke="#000" strokeWidth={8} opacity={0.35} fill="none" strokeLinecap="round" />
        <path d="M560 1060 Q630 1030 690 1070" stroke="#000" strokeWidth={8} opacity={0.35} fill="none" strokeLinecap="round" />
        {/* chest wordmark on tee — the platform brand mark (i tile) */}
        <g transform="translate(560 900)">
          <rect x={0} y={0} width={64} height={64} rx={12} fill={C.orange} />
          <rect x={0} y={56} width={64} height={8} fill="#111418" />
          <text x={32} y={44} textAnchor="middle" fontFamily="'Vazirmatn FD', sans-serif" fontWeight={700} fontSize={36} fill="#111418">
            i
          </text>
        </g>
        {/* lanyard + whistle */}
        <path d="M440 790 Q455 900 492 960" stroke={C.orange} strokeWidth={10} fill="none" />
        <path d="M560 790 Q545 900 508 960" stroke={C.orange} strokeWidth={10} fill="none" />
        <g transform="translate(500 985) rotate(-12)">
          <rect x={-46} y={-24} width={92} height={48} rx={22} fill="#cfd2d6" />
          <rect x={-46} y={-24} width={92} height={22} rx={11} fill="#eef0f2" opacity={0.7} />
          <rect x={30} y={-34} width={36} height={26} rx={6} fill="#b9bdc2" />
          <circle cx={-12} cy={2} r={9} fill="#7c8188" />
        </g>
      </g>

      {/* ---------- head ---------- */}
      <g transform={`translate(${headX} ${headY + bre * 0.7}) rotate(${headTilt} 500 700)`}>
        <path d={HEAD} fill={`url(#headLit-${id})`} filter={`url(#fuzz-${id})`} />
        <g clipPath={`url(#headClip-${id})`}>
          <path d={head.light} stroke="#5d5d66" strokeWidth={2.4} fill="none" opacity={0.38} strokeLinecap="round" />
          <path d={head.dark} stroke="#0b0b0d" strokeWidth={2.6} fill="none" opacity={0.5} strokeLinecap="round" />
          <path d={HEAD} fill="none" stroke={`url(#rim-${id})`} strokeWidth={40} filter={`url(#soft-${id})`} />
        </g>
        {/* ears */}
        <ellipse cx={252} cy={470} rx={30} ry={42} fill={C.skinDark} />
        <ellipse cx={748} cy={470} rx={30} ry={42} fill={C.skinDark} />
        {/* face mask */}
        <path
          d="M500 318 C585 316 660 345 682 405 C700 455 690 492 664 520 C690 580 668 672 500 690 C332 672 310 580 336 520 C310 492 300 455 318 405 C340 345 415 316 500 318 Z"
          fill={`url(#face-${id})`}
        />
        {/* forehead wrinkles */}
        <path d="M410 345 Q500 330 590 345" stroke={C.skinDark} strokeWidth={4} fill="none" opacity={0.6 + Math.max(0, (expr.browL + expr.browR) / 2) * 0.4} />
        <path d="M430 330 Q500 318 570 330" stroke={C.skinDark} strokeWidth={3} fill="none" opacity={0.35 + Math.max(0, (expr.browL + expr.browR) / 2) * 0.5} />
        {eye(415, lidL, expr.browL, -1)}
        {eye(585, lidR, expr.browR, 1)}
        {browShape(1, expr.browL)}
        {browShape(-1, expr.browR)}
        {/* frown crease between brows */}
        <path d="M492 400 L486 432 M508 400 L514 432" stroke="#1d1817" strokeWidth={4} opacity={Math.max(0, -(expr.browL + expr.browR) / 2)} strokeLinecap="round" />
        {/* muzzle */}
        <ellipse cx={500} cy={585} rx={150} ry={100} fill={C.skinLight} opacity={0.55} />
        {/* nose */}
        <path d="M455 470 C470 452 530 452 545 470 C585 500 590 540 560 552 C540 560 460 560 440 552 C410 540 415 500 455 470 Z" fill={C.skinDark} />
        <path d="M462 474 C480 462 520 462 538 474" stroke="#6e6560" strokeWidth={4} fill="none" opacity={0.6} />
        <ellipse cx={470} cy={532} rx={20} ry={14} fill="#120f0e" transform="rotate(-18 470 532)" />
        <ellipse cx={530} cy={532} rx={20} ry={14} fill="#120f0e" transform="rotate(18 530 532)" />
        <path d="M485 448 L485 470 M515 448 L515 470" stroke={C.skinDark} strokeWidth={3} opacity={0.6} />
        {/* nasolabial folds */}
        <path d={`M425 545 Q ${410 - sm * 6} 595 ${500 - mw - 6} ${cornerL + 6}`} stroke={C.skinDark} strokeWidth={4} fill="none" opacity={0.75} />
        <path d={`M575 545 Q ${590 + sm * 6} 595 ${500 + mw + 6} ${cornerR + 6}`} stroke={C.skinDark} strokeWidth={4} fill="none" opacity={0.75} />
        {/* mouth */}
        {open > 2 ? (
          <g>
            <path
              d={`M${500 - mw} ${cornerL} Q500 ${midY - 18} ${500 + mw} ${cornerR} Q500 ${midY + open * 1.6} ${500 - mw} ${cornerL} Z`}
              fill="#140c0c"
            />
            <clipPath id={`mouth-${id}`}>
              <path d={`M${500 - mw} ${cornerL} Q500 ${midY - 18} ${500 + mw} ${cornerR} Q500 ${midY + open * 1.6} ${500 - mw} ${cornerL} Z`} />
            </clipPath>
            <g clipPath={`url(#mouth-${id})`}>
              <rect x={500 - mw * 0.7} y={midY - 14} width={mw * 1.4} height={14} rx={4} fill="#d9d1c2" />
              <ellipse cx={500} cy={midY + open * 0.9} rx={mw * 0.5} ry={open * 0.35} fill="#7a2f33" />
            </g>
          </g>
        ) : (
          <path d={`M${500 - mw} ${cornerL} Q500 ${midY} ${500 + mw} ${cornerR}`} stroke="#140f0e" strokeWidth={7} fill="none" strokeLinecap="round" />
        )}
        {/* lower lip / chin */}
        <path d={`M${500 - mw * 0.75} ${midY + 22 + open * 0.8} Q500 ${midY + 40 + open * 0.9} ${500 + mw * 0.75} ${midY + 22 + open * 0.8}`} stroke={C.skinDark} strokeWidth={5} fill="none" opacity={0.7} />
      </g>

      {/* ---------- arms (in front) ---------- */}
      {handL ? <Arm s={SHOULDER_L} hand={handL} bend={1} id={id} /> : null}
      {handR ? <Arm s={SHOULDER_R} hand={handR} bend={-1} id={id} /> : null}
    </svg>
  );
};
