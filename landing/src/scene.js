// The landing page's 3D world: a floating gym corridor the camera travels through as the page scrolls.
// Everything is procedural (no model files). Built with `npm run build` into assets/scene.js.
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Fog,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const PI = Math.PI;
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/* ---------- materials ---------- */
const mat = {
  rubber: new MeshStandardMaterial({ color: '#1b1c1f', roughness: 0.62, metalness: 0 }),
  rubber2: new MeshStandardMaterial({ color: '#2b2d33', roughness: 0.55, metalness: 0 }),
  orange: new MeshStandardMaterial({ color: '#ff9a1f', roughness: 0.42, metalness: 0 }),
  club: new MeshStandardMaterial({ color: '#2c4bc7', roughness: 0.4, metalness: 0 }),
  chrome: new MeshStandardMaterial({ color: '#e3e6ea', roughness: 0.2, metalness: 1 }),
  chalk: new MeshStandardMaterial({ color: '#f2f2ee', roughness: 0.75, metalness: 0 }),
  egg: new MeshStandardMaterial({ color: '#fbf1e2', roughness: 0.42, metalness: 0 }),
  ceramic: new MeshStandardMaterial({ color: '#f7f7f4', roughness: 0.25, metalness: 0 }),
  rice: new MeshStandardMaterial({ color: '#fffaf0', roughness: 0.9, metalness: 0 }),
  foam: new MeshStandardMaterial({ color: '#ff9a1f', roughness: 0.95, metalness: 0 }),
  white: new MeshStandardMaterial({ color: '#f4f4f2', roughness: 0.5, metalness: 0, flatShading: true }),
};

/* ---------- objects ---------- */
// Geometry detail: full on desktops, about half on phones (set by createWorld before anything is built).
let Q = 1;
const sg = (n) => Math.max(6, Math.round(n * Q));
const lathe = (pts, seg = 64) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), sg(seg));

/** A bumper plate lying flat (axis Y): rubber body, chrome hub ring, optional orange face stripe. */
function plate(R, r, w, body = mat.rubber, stripe = true) {
  const h = w / 2;
  const g = new Group();
  const pts = [
    [r, -h * 0.7], [r * 1.2, -h * 0.86], [R * 0.8, -h * 0.86], [R * 0.9, -h], [R * 0.985, -h * 0.9], [R, -h * 0.55],
    [R, h * 0.55], [R * 0.985, h * 0.9], [R * 0.9, h], [R * 0.8, h * 0.86], [r * 1.2, h * 0.86], [r, h * 0.7], [r, -h * 0.7],
  ];
  g.add(new Mesh(lathe(pts, 72), body));
  const hub = new Mesh(new TorusGeometry(r * 1.06, Math.max(0.025, w * 0.11), sg(12), sg(56)), mat.chrome);
  hub.rotation.x = PI / 2;
  g.add(hub);
  if (stripe) {
    for (const s of [1, -1]) {
      const t = new Mesh(new TorusGeometry(R * 0.86, R * 0.018, sg(8), sg(72)), mat.orange);
      t.rotation.x = PI / 2;
      t.position.y = s * h * 0.9;
      g.add(t);
    }
  }
  return g;
}

function dumbbell(len = 1.5, head = mat.rubber) {
  const g = new Group();
  const bar = new Mesh(new CylinderGeometry(0.07, 0.07, len, sg(20)), mat.chrome);
  bar.rotation.z = PI / 2;
  g.add(bar);
  for (const s of [1, -1]) {
    const hx = new Mesh(new CylinderGeometry(0.34, 0.34, 0.38, sg(6)), head);
    hx.rotation.z = PI / 2;
    hx.position.x = s * (len / 2 - 0.12);
    g.add(hx);
    const collar = new Mesh(new CylinderGeometry(0.12, 0.12, 0.08, sg(20)), mat.chrome);
    collar.rotation.z = PI / 2;
    collar.position.x = s * (len / 2 - 0.35);
    g.add(collar);
  }
  return g;
}

function kettlebell(body = mat.orange) {
  const g = new Group();
  const ball = new Mesh(new SphereGeometry(0.62, sg(48), sg(32)), body);
  ball.scale.set(1, 0.92, 1);
  g.add(ball);
  const handle = new Mesh(new TorusGeometry(0.36, 0.085, sg(16), sg(40), PI), mat.rubber);
  handle.position.y = 0.5;
  g.add(handle);
  const base = new Mesh(new CylinderGeometry(0.36, 0.4, 0.06, sg(32)), mat.rubber);
  base.position.y = -0.56;
  g.add(base);
  return g;
}

function egg() {
  const m = new Mesh(new SphereGeometry(0.3, sg(40), sg(28)), mat.egg);
  m.scale.set(1, 1.32, 1);
  return m;
}

function bowl() {
  const g = new Group();
  g.add(new Mesh(lathe([[0, 0], [0.48, 0], [0.62, 0.06], [0.95, 0.46], [0.9, 0.48], [0.56, 0.13], [0, 0.11]], 64), mat.ceramic));
  const rice = new Mesh(new SphereGeometry(0.82, sg(40), sg(20), 0, 2 * PI, 0, PI / 2), mat.rice);
  rice.scale.set(1, 0.32, 1);
  rice.position.y = 0.32;
  g.add(rice);
  const band = new Mesh(new TorusGeometry(0.94, 0.025, sg(8), sg(64)), mat.orange);
  band.rotation.x = PI / 2;
  band.position.y = 0.46;
  g.add(band);
  return g;
}

/** A stopwatch facing +Z; `hand` turns with the athlete section. */
function stopwatch() {
  const g = new Group();
  const body = new Mesh(new CylinderGeometry(1, 1, 0.34, sg(64)), mat.rubber);
  body.rotation.x = PI / 2;
  g.add(body);
  const rim = new Mesh(new TorusGeometry(1, 0.09, sg(16), sg(72)), mat.chrome);
  rim.position.z = 0.17;
  g.add(rim);
  const face = new Mesh(new CylinderGeometry(0.86, 0.86, 0.02, sg(64)), mat.chalk);
  face.rotation.x = PI / 2;
  face.position.z = 0.18;
  g.add(face);
  for (let i = 0; i < 12; i++) {
    const tick = new Mesh(new BoxGeometry(0.04, i % 3 ? 0.08 : 0.16, 0.02), mat.rubber);
    const a = (i / 12) * 2 * PI;
    tick.position.set(Math.sin(a) * 0.72, Math.cos(a) * 0.72, 0.2);
    tick.rotation.z = -a;
    g.add(tick);
  }
  const hand = new Group();
  const needle = new Mesh(new BoxGeometry(0.05, 0.7, 0.02), mat.orange);
  needle.position.y = 0.3;
  hand.add(needle);
  const pin = new Mesh(new CylinderGeometry(0.07, 0.07, 0.04, sg(20)), mat.orange);
  pin.rotation.x = PI / 2;
  hand.add(pin);
  hand.position.z = 0.22;
  g.add(hand);
  const crown = new Mesh(new CylinderGeometry(0.13, 0.13, 0.26, sg(24)), mat.chrome);
  crown.position.y = 1.18;
  g.add(crown);
  const loop = new Mesh(new TorusGeometry(0.16, 0.04, sg(10), sg(28)), mat.chrome);
  loop.position.y = 1.42;
  g.add(loop);
  g.userData.hand = hand;
  return g;
}

function ball() {
  const geo = new IcosahedronGeometry(0.72, 1);
  const g = new Group();
  g.add(new Mesh(geo, mat.white));
  g.add(new LineSegments(new EdgesGeometry(geo), new LineBasicMaterial({ color: '#1b1c1f' })));
  return g;
}

function wheel() {
  const g = new Group();
  g.add(new Mesh(new TorusGeometry(1.1, 0.085, sg(14), sg(80)), mat.rubber));
  g.add(new Mesh(new TorusGeometry(1.0, 0.03, sg(8), sg(80)), mat.chrome));
  const hub = new Mesh(new CylinderGeometry(0.09, 0.09, 0.24, sg(20)), mat.orange);
  hub.rotation.x = PI / 2;
  g.add(hub);
  for (let i = 0; i < 16; i++) {
    const s = new Mesh(new CylinderGeometry(0.008, 0.008, 1, sg(4)), mat.chrome);
    const a = (i / 16) * 2 * PI;
    s.position.set(Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0);
    s.rotation.z = -a;
    g.add(s);
  }
  return g;
}

function buoy() {
  const g = new Group();
  for (let i = 0; i < 8; i++) {
    const part = new Mesh(new TorusGeometry(0.75, 0.24, sg(18), sg(16), PI / 4), i % 2 ? mat.chalk : mat.orange);
    part.rotation.z = (i * PI) / 4;
    g.add(part);
  }
  return g;
}

function medball() {
  const g = new Group();
  g.add(new Mesh(new SphereGeometry(0.62, sg(40), sg(28)), mat.rubber2));
  for (const r of [0, PI / 2]) {
    const band = new Mesh(new TorusGeometry(0.625, 0.035, sg(8), sg(64)), mat.orange);
    band.rotation.y = r;
    g.add(band);
  }
  return g;
}

function roller() {
  const m = new Mesh(new CylinderGeometry(0.32, 0.32, 1.7, sg(40)), mat.foam);
  m.rotation.z = PI / 2;
  const g = new Group();
  g.add(m);
  return g;
}

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const grd = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = grd;
  x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/* ---------- the world ---------- */
export function createWorld(canvas, { still = false, small = false } = {}) {
  // Phones: lighter geometry, fewer pixels, no idle motion (a frame is drawn only when something moves).
  Q = small ? 0.55 : 1;
  const idle = !still && !small;
  const renderer = new WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: small ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.25 : 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  scene.fog = new Fog('#0a0a0a', 11, 25); // the next station stays hidden until the camera nears it
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(40, 1, 0.1, 120);
  const hemi = new HemisphereLight('#ffffff', '#202024', 1.1);
  const key = new DirectionalLight('#fff3e2', 2.2);
  key.position.set(6, 9, 8);
  const rim = new DirectionalLight('#ff9a1f', 1.8);
  rim.position.set(-8, 3, -6);
  scene.add(hemi, key, rim, key.target, rim.target);

  const things = []; // { obj, base: Vector3, rot: [x,y,z] base rotation, spin: [x,y,z] per scroll, bob }
  const add = (obj, x, y, z, o = {}) => {
    obj.position.set(x, y, z);
    if (o.rot) obj.rotation.set(...o.rot);
    if (o.scale) obj.scale.setScalar(o.scale);
    scene.add(obj);
    things.push({ obj, base: new Vector3(x, y, z), size: o.scale || 1, pin: !!o.pin, rot: obj.rotation.toArray().slice(0, 3), spin: o.spin || [0, 0, 0], bob: o.bob ?? 0.08, phase: Math.random() * 6 });
    return obj;
  };
  const shadowTex = shadowTexture();
  const shadow = (parent, s) => {
    const m = new Mesh(new PlaneGeometry(s, s), new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    m.rotation.x = -PI / 2;
    m.position.y = -0.01;
    parent.add(m);
  };

  // a stack of plates the monkey sits on; returns the top centre (where the SVG monkey is placed)
  const podium = (x, y, z) => {
    const g = new Group();
    const sizes = [[1.25, 0.3, mat.rubber], [1.08, 0.28, mat.orange], [0.92, 0.26, mat.rubber]];
    let h = 0;
    for (const [R, w, m] of sizes) {
      const p = plate(R, 0.16, w, m, m !== mat.orange);
      p.position.y = h + w / 2;
      h += w;
      g.add(p);
    }
    shadow(g, 4.2);
    add(g, x, y, z, { bob: 0, pin: true }); // the monkey sits on it: never scaled, only shown or hidden
    return new Vector3(x, y + h, z);
  };

  // hero: the gate (a giant plate standing up), the podium in front of it, a few pieces floating around
  add(plate(2.45, 1.5, 0.5), -2.4, 0.45, 0, { rot: [PI / 2, 0.22, 0], spin: [0, 0, 0.0002], bob: 0.04 });
  const top0 = podium(-2.4, -2.2, 1.7);
  add(dumbbell(1.6), -5.4, 2.1, -0.8, { rot: [0.4, 0.6, 0.3], spin: [0.0006, 0.0011, 0] });
  add(kettlebell(mat.rubber2), -5.2, -1.2, 2.2, { rot: [0.1, 0.8, -0.15], spin: [0, 0.0012, 0] });
  add(plate(0.55, 0.12, 0.16, mat.orange, false), -0.9, 2.5, -1.8, { rot: [1.1, 0.3, 0], spin: [0.001, 0.0006, 0] });
  add(plate(0.42, 0.1, 0.14, mat.rubber), -4.3, 3.0, -2.6, { rot: [0.6, 0, 0.5], spin: [0.0009, 0, 0.0007] });

  // your app: pieces in the club's colour behind the phone
  add(plate(0.7, 0.14, 0.2, mat.club, false), -4.2, 1.6, -13, { rot: [1.2, 0.2, 0], spin: [0.0012, 0.0006, 0] });
  add(kettlebell(mat.club), -4.6, -1.7, -11.5, { rot: [0.1, -0.6, 0.12], spin: [0, 0.0014, 0] });
  add(plate(0.5, 0.11, 0.16, mat.club, false), -1.4, 2.6, -15, { rot: [0.4, 0, 0.9], spin: [0.0008, 0, 0.001] });
  add(dumbbell(1.3, mat.club), -6.2, 0.2, -16, { rot: [0.2, 1.1, 0.4], spin: [0.001, 0.0005, 0] });

  // builder: equipment framing the week board
  add(dumbbell(1.8), -5.8, 2.3, -26.5, { rot: [0.3, 0.5, 0.25], spin: [0.0008, 0.001, 0] });
  add(plate(1.0, 0.18, 0.26, mat.rubber), -6.4, -2.0, -24.5, { rot: [1.3, 0.4, 0], spin: [0.0005, 0.0012, 0] });
  add(plate(0.6, 0.12, 0.18, mat.orange, false), -2.2, 3.1, -29, { rot: [0.8, 0, 0.3], spin: [0.0009, 0.0004, 0] });

  // food: three eggs ("۳ عدد سفیده") and a bowl of rice
  add(egg(), -4.8, 2.0, -39, { rot: [0.3, 0, 0.35], spin: [0.0006, 0.001, 0], bob: 0.12 });
  add(egg(), -4.0, 2.55, -40.4, { rot: [-0.2, 0, -0.3], spin: [0.0008, 0.0006, 0], bob: 0.12 });
  add(egg(), -5.5, 1.3, -40.8, { rot: [0.1, 0, 0.6], spin: [0.0005, 0.0012, 0], bob: 0.12 });
  add(bowl(), -5.0, -2.0, -38.5, { rot: [0.45, 0, 0.12], spin: [0, 0.0008, 0], bob: 0.05 });

  // athlete: the stopwatch whose hand follows the steps
  const watch = add(stopwatch(), -3.4, 2.0, -55, { rot: [0.05, 0.35, 0], spin: [0, 0.0003, 0], bob: 0.06, scale: 0.72 });
  add(medball(), -6.0, -2.1, -51.5, { spin: [0.0009, 0.0012, 0] });
  add(roller(), -1.6, 3.2, -57, { rot: [0.3, 0.6, 0.2], spin: [0.0006, 0.0009, 0] });

  // sports: a ball, a bike wheel, a swim ring
  add(ball(), -4.8, 1.7, -66.5, { spin: [0.0012, 0.0016, 0] });
  add(wheel(), 5.0, -1.2, -68, { rot: [0.15, -0.5, 0], spin: [0, 0, 0.003], bob: 0.05 });
  add(buoy(), -4.4, -1.9, -65.5, { rot: [1.0, 0.3, 0], spin: [0.0008, 0.0006, 0.001] });

  // the rest: a medicine ball and a roller
  add(medball(), -5.2, 2.2, -80, { spin: [0.001, 0.0008, 0] });
  add(roller(), -5.0, -2.0, -78.5, { rot: [0.2, -0.4, 0.3], spin: [0.0005, 0.001, 0] });

  // the end: a second podium, with the gate's pieces orbiting
  const top1 = podium(-2.4, -2.2, -94.3);
  add(dumbbell(1.4, mat.rubber), -5.0, 1.8, -96, { rot: [0.5, 0.2, 0.4], spin: [0.0007, 0.0012, 0] });
  add(kettlebell(mat.orange), -0.6, 2.4, -97, { rot: [0.2, 0.5, 0.2], spin: [0, 0.0014, 0] });
  add(plate(0.6, 0.12, 0.18, mat.orange, false), -5.6, -1.0, -92.5, { rot: [1.0, 0.3, 0], spin: [0.001, 0.0006, 0] });

  // chalk dust along the corridor (depth cue), and stars over the night at the end
  const dust = (() => {
    const n = small ? 120 : 420;
    const pos = [];
    for (let i = 0; i < n; i++) pos.push((Math.random() - 0.5) * 18, Math.random() * 8 - 3.2, 12 - Math.random() * 115);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    const p = new Points(g, new PointsMaterial({ color: '#ffffff', size: 0.045, transparent: true, opacity: 0.5, depthWrite: false }));
    scene.add(p);
    return p;
  })();
  const stars = (() => {
    const pos = [];
    for (let i = 0; i < 260; i++) pos.push((Math.random() - 0.5) * 46, 2.5 + Math.random() * 14, -100 - Math.random() * 18);
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    const p = new Points(g, new PointsMaterial({ color: '#fff4e0', size: 0.09, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    scene.add(p);
    return p;
  })();

  /* ---------- camera path ---------- */
  // Each station: where the camera is and what it looks at. The page tells us at which scroll position
  // each one is reached; in between the camera eases from one to the next.
  let portrait = false;
  let heroFit = 0.86; // where the top of the podium should be on a portrait screen (0 top … 1 bottom)
  const STATIONS = () => {
    const px = portrait ? -2.4 : 0; // phones: frame the gate and the podium in the middle
    // camera height that puts the podium's top (y -1.36, 13.3 ahead) at `heroFit` of the screen height (fov 52°)
    const hy = -1.36 + (heroFit - 0.5) * 2 * 13.3 * Math.tan((26 * PI) / 180);
    return {
      hero0: { pos: [px, portrait ? hy + 0.3 : 0.25, portrait ? 15 : 10], look: [portrait ? -2.4 : -0.7, portrait ? hy : -0.15, 0] },
      hero1: { pos: [px * 0.8, portrait ? 0.8 : 0.3, portrait ? 12.5 : 8.6], look: [-1.2, 0.1, 0] },
      portal: { pos: [-2.4, 0.45, -0.4], look: [-2.4, 0.45, -8] },
      app0: { pos: [0, 0, -4], look: [0, -0.2, -14] },
      app1: { pos: [0, 0.1, -6], look: [0, -0.1, -16] },
      builder0: { pos: [0, 0.3, -18], look: [0, 0, -28] },
      builder1: { pos: [0.1, 0.35, -20.5], look: [0, 0, -30] },
      food0: { pos: [0, 0, -32], look: [0, -0.2, -42] },
      food1: { pos: [0, 0.05, -34.5], look: [0, -0.1, -44] },
      athlete0: { pos: [0, 0.2, -46], look: [0, 0, -56] },
      athlete1: { pos: [0, 0.25, -48.5], look: [0, 0, -58] },
      sports0: { pos: [0, 0, -60], look: [0, 0, -70] },
      sports1: { pos: [0, 0, -63], look: [0, 0, -73] },
      more0: { pos: [0, 0.1, -74], look: [0, 0, -84] },
      more1: { pos: [0, 0.1, -76.5], look: [0, 0, -86] },
      close0: { pos: [px, portrait ? 3.6 : 0.25, portrait ? -79.3 : -84.3], look: [portrait ? -2.4 : -0.7, portrait ? 3.3 : -0.15, -94.3] },
    };
  };
  let stations = STATIONS();
  let path = []; // [{ y, name }]
  const camPos = new Vector3(0, 0.25, 10);
  const camLook = new Vector3(-0.7, -0.15, 0);
  const tPos = new Vector3();
  const tLook = new Vector3();
  let first = true;

  function target(scrollY) {
    if (!path.length) return;
    let i = 0;
    while (i < path.length - 1 && scrollY > path[i + 1].y) i++;
    const a = stations[path[i].name];
    const b = stations[(path[i + 1] || path[i]).name];
    const span = (path[i + 1]?.y ?? path[i].y) - path[i].y;
    const t = span > 0 ? ease(Math.max(0, Math.min(1, (scrollY - path[i].y) / span))) : 0;
    tPos.set(lerp(a.pos[0], b.pos[0], t), lerp(a.pos[1], b.pos[1], t), lerp(a.pos[2], b.pos[2], t));
    tLook.set(lerp(a.look[0], b.look[0], t), lerp(a.look[1], b.look[1], t), lerp(a.look[2], b.look[2], t));
  }

  /* ---------- per frame ---------- */
  const fog = new Color();
  const dustLight = new Color('#ffffff');
  const dustDark = new Color('#1b1c1f');
  let last = 0;
  function frame(now, scrollY, { fogColor = '#0a0a0a', dark = 1, night = 0, watch: w = 0 } = {}) {
    target(scrollY);
    const k = still || first ? 1 : 1 - Math.pow(0.001, Math.min(0.05, (now - last) / 1000)); // frame-rate independent smoothing
    last = now;
    first = false;
    camPos.lerp(tPos, k);
    camLook.lerp(tLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    fog.set(fogColor);
    scene.fog.color.copy(fog);
    hemi.intensity = lerp(1.5, 0.75, dark);
    key.intensity = lerp(2.5, 1.5, dark);
    rim.intensity = lerp(0.5, 2.2, dark);
    scene.environmentIntensity = lerp(0.75, 0.5, dark);
    dust.material.color.copy(dustDark).lerp(dustLight, dark);
    dust.material.opacity = lerp(0.22, 0.5, dark);
    stars.material.opacity = night * 0.9;

    const t = idle ? now / 1000 : 0;
    const xs = portrait ? 0.62 : 1;
    for (const th of things) {
      const { obj, base, size, pin, rot, spin, bob, phase } = th;
      // pieces grow into view as the camera comes near, so the next station never shows behind the words
      const d = camPos.z - base.z;
      if (pin) {
        obj.visible = d < 17;
        continue;
      }
      const near = ease(Math.max(0, Math.min(1, (19 - d) / 5)));
      obj.visible = near > 0.01;
      if (!obj.visible) continue;
      obj.scale.setScalar(size * (0.35 + 0.65 * near));
      obj.position.set(base.x * ((base.x < -2 || base.x > 2) && base.z < -3 && base.z > -88 ? xs : 1), base.y + Math.sin(t * 0.8 + phase) * bob, base.z);
      obj.rotation.set(rot[0] + scrollY * spin[0] + Math.sin(t * 0.5 + phase) * 0.04, rot[1] + scrollY * spin[1], rot[2] + scrollY * spin[2]);
    }
    watch.userData.hand.rotation.z = -w * 2 * PI;
    renderer.render(scene, camera);
    // still travelling towards the target? (the page keeps drawing frames until it arrives)
    return idle || camPos.distanceToSquared(tPos) > 1e-5 || camLook.distanceToSquared(tLook) > 1e-5;
  }

  function resize(w, h) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 40;
    camera.updateProjectionMatrix();
    portrait = w / h < 0.9;
    stations = STATIONS();
    first = true;
  }

  const v = new Vector3();
  /** Screen position (CSS px) of the top of a podium: where the monkey sits. */
  function project(which, w, h) {
    v.copy(which ? top1 : top0).project(camera);
    return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h, on: v.z < 1 };
  }

  return {
    frame,
    resize,
    project,
    setPath(list) {
      path = list.filter((p) => stations[p.name]);
      first = true;
    },
    setClub(hex) {
      mat.club.color.set(hex);
    },
    setHeroFit(f) {
      heroFit = f;
      stations = STATIONS();
      first = true;
    },
  };
}
