// One fixed canvas. Each page section is a window (scissor rect) onto its own 3D view,
// and native scroll position drives every pose. Section markup lives in app/page.tsx.
import * as CANNON from "cannon-es";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { LETTERS, SECOND } from "@/components/letters";
import {
  C,
  bake,
  box,
  disc,
  face,
  getFamily,
  getModel,
  group,
  lights,
  loadFonts,
  loadScreens,
  mat,
  mesh,
  orders,
  panel,
  pipe,
  pixelRatio,
  ring,
  texture,
  turn,
} from "@/components/models";
import { along, clamp, dwell, glideToCentres, lerp, smooth } from "@/components/motion";
import { GAP, aimStrip, layStrip, makeStrip, poseModel, stripCamera } from "@/components/strip";
import { PROFILE, PROJECTS } from "@/data/portfolio";

/**
 * Building takes about a second, so the stage outlives the page: `show` puts it back on a later visit.
 *
 * @param {HTMLElement} root element holding the page sections
 * @param {HTMLElement} host element the canvas goes into
 * @param {AbortSignal} signal removes the canvas, listeners and inline styles again
 * @param {(part: number) => void} progress called with how much is done, from 0 to 1, in shares of the time it
 *   takes. At 1 only the first drawing is left, which goes on while the loading screen sorts its dots.
 */
export async function buildStage(root, host, signal, progress) {
  const rm = matchMedia("(prefers-reduced-motion: reduce)");
  const family = getFamily();
  // On their way while the rest is built. Nothing waits for them, see the end.
  loadScreens();
  await loadFonts();
  // Says how far this is and gives the loading screen a frame. False when the reader has left.
  const rest = async (part) => {
    if (part) progress(part);
    await new Promise(requestAnimationFrame);
    return !signal.aborted;
  };
  if (!(await rest(0.04))) return;

  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  host.append(canvas);
  let compiling = Promise.resolve(),
    built = false;
  signal.addEventListener("abort", async () => {
    if (built) return;
    canvas.remove();
    // three keeps polling the shaders it is compiling and fails if they are gone.
    await compiling;
    renderer.dispose();
    renderer.forceContextLoss();
  });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.autoClear = false;
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  if (!(await rest(0.24))) return;

  /* ---------- scene A: one screen, and the work underneath it ---------- */
  const A = new THREE.Scene();
  lights(A, 9, env);
  const camA = new THREE.PerspectiveCamera(27, 1, 0.1, 80);
  const W = 4.6,
    H = 3.2;

  const GREY = "#D4D2C9";
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const plate = (text, w, c, ink, x, y, z) =>
    panel(
      w,
      0.34,
      c,
      (d) => {
        d.r(0, 0, d.w, d.h, c);
        d.t(text, d.w / 2, d.h / 2 + 21, 60, ink, 700, "center");
      },
      x,
      y,
      z,
    );
  // The arrow of a mouse, with its tip at x, y.
  const pointer = (c, x, y, z) => {
    const outline = new THREE.Shape(
      [
        [0, 0],
        [0.04, -0.42],
        [0.14, -0.29],
        [0.31, -0.29],
      ].map((p) => new THREE.Vector2(...p)),
    );
    return mesh(
      new THREE.ExtrudeGeometry(outline, { depth: 0.08, bevelEnabled: false }),
      c,
      x,
      y,
      z,
    );
  };

  const layerInterface = group(
    box(W, H, 0.12, C.paper),
    face(W - 0.1, H - 0.1, 0.062, ({ t, r, w, h }) => {
      r(0, 0, w, h, C.paper);
      t("Pesanan mingguan", 372, 118, 64, C.ink, 800);
      orders.forEach(([n, a, s], i) => {
        const y = 588 + i * 88;
        r(372, y - 56, w - 420, 2, "#D4D2C9");
        t(n, 372, y, 34, C.ink);
        t(a, 890, y, 34, C.ink, 600, "right");
        t(s, 950, y, 34, s === "Turun" ? "#B3270F" : "#4A4945");
      });
    }),
    box(0.92, H - 0.24, 0.1, C.ink, -W / 2 + 0.58, 0, 0.1),
    [0, 1, 2, 3].map((i) =>
      box(0.6, 0.12, 0.06, i ? "#4A4A52" : C.sky, -W / 2 + 0.58, 0.62 - i * 0.3, 0.17),
    ),
    disc(0.2, 0.1, C.tomato, -W / 2 + 0.58, 1.12, 0.18),
    [0.34, 0.5, 0.42, 0.72, 0.58, 0.86, 0.98].map((v, i) =>
      box(
        0.24,
        v,
        0.16 + v * 0.14,
        i === 6 ? C.cobalt : C.sky,
        -0.78 + i * 0.32,
        -0.1 + v / 2,
        0.12,
      ),
    ),
    box(0.84, 0.3, 0.12, C.cobalt, 1.72, 1.2, 0.1, 0.05),
    box(0.5, 0.26, 0.1, C.cobalt, 1.78, 0.7, 0.1, 0.049),
    disc(0.1, 0.14, C.paper, 1.9, 0.7, 0.14),
    // The chart is selected, as in a design tool. Nothing may stick out above y = 0.95: the camera
    // flies into the empty paper over it, see drawSystem.
    [-0.17, 0.9].map((y) => box(2.32, 0.025, 0.04, C.tomato, 0.2, y, 0.08)),
    [-0.96, 1.36].map((x) => box(0.025, 1.07, 0.04, C.tomato, x, 0.365, 0.08)),
    [-0.96, 1.36].flatMap((x) =>
      [-0.17, 0.9].map((y) => box(0.09, 0.09, 0.07, C.tomato, x, y, 0.09, 0.01)),
    ),
    pointer(C.tomato, 1.44, -0.24, 0.12),
    plate("Jordi", 0.62, C.tomato, C.ink, 1.86, -0.68, 0.14),
  );

  // UX: the way through the product as wireframes, with the step where people get stuck.
  const wireframe = (x, ...parts) => [
    box(1, 1.9, 0.14, C.paper, x, 0.3, 0.13, 0.05),
    box(0.8, 0.09, 0.06, C.ink, x, 1.08, 0.22),
    parts,
  ];
  const lines = (x, y, n) =>
    range(n).map((i) =>
      box(
        i === n - 1 ? 0.5 : 0.8,
        0.08,
        0.05,
        GREY,
        x - (i === n - 1 ? 0.15 : 0),
        y - i * 0.16,
        0.22,
      ),
    );
  const arrow = (x, y) => {
    const head = mesh(new THREE.ConeGeometry(0.13, 0.24, 20), C.ink, x + 0.17, y, 0.24);
    head.rotation.z = -Math.PI / 2;
    return [box(0.3, 0.09, 0.09, C.ink, x - 0.08, y, 0.24, 0.02), head];
  };
  const layerFlow = group(
    box(W, H, 0.12, C.sky),
    wireframe(
      -1.52,
      box(0.8, 0.62, 0.06, GREY, -1.52, 0.64, 0.22),
      [0.66, -0.66].map((a) => turn(box(0.98, 0.035, 0.03, C.paper, -1.52, 0.64, 0.26), 0, 0, a)),
      lines(-1.52, 0.14, 3),
      box(0.8, 0.2, 0.12, C.cobalt, -1.52, -0.46, 0.24, 0.05),
    ),
    arrow(-0.78, 0.3),
    wireframe(
      0,
      [0.78, 0.48].map((y) => box(0.8, 0.2, 0.05, GREY, 0, y, 0.22)),
      box(0.92, 0.26, 0.26, C.tomato, 0, 0.13, 0.28, 0.06),
      box(0.8, 0.2, 0.05, GREY, 0, -0.18, 0.22),
      box(0.8, 0.2, 0.12, C.cobalt, 0, -0.46, 0.24, 0.05),
    ),
    arrow(0.74, 0.3),
    wireframe(
      1.52,
      disc(0.3, 0.16, C.cobalt, 1.52, 0.56, 0.26),
      turn(box(0.16, 0.07, 0.06, C.paper, 1.44, 0.51, 0.36), 0, 0, -0.8),
      turn(box(0.3, 0.07, 0.06, C.paper, 1.57, 0.56, 0.36), 0, 0, 0.8),
      lines(1.52, 0.08, 3),
    ),
    plate("User flow", 1.2, C.ink, C.paper, -1.16, -1.2, 0.12),
  );

  // Data analysis: where the numbers fall, the line through them and the one that does not fit.
  const POINTS = [
    [-1.4, -0.32],
    [-1.05, 0.12],
    [-0.8, -0.34],
    [-0.5, 0.2],
    [-0.18, 0.02],
    [0.12, 0.52],
    [0.42, 0.3],
    [0.72, 0.84],
    [1.05, 0.56],
    [1.38, 1.02],
    [1.7, 0.84],
  ];
  const layerAnalysis = group(
    box(W, H, 0.12, C.ink),
    [0.95, 0.5, 0.05, -0.4].map((y) => box(3.7, 0.025, 0.03, "#4A4A52", 0.05, y, 0.07)),
    box(0.06, 1.95, 0.1, C.paper, -1.8, 0.36, 0.1, 0.02),
    box(3.75, 0.06, 0.1, C.paper, 0.05, -0.62, 0.1, 0.02),
    POINTS.map(([x, y]) => disc(0.115, 0.3, C.sky, x, y, 0.22)),
    pipe(
      [
        [-1.65, -0.42, 0.2],
        [1.85, 1.02, 0.2],
      ],
      0.045,
      C.paper,
    ),
    disc(0.21, 0.6, C.tomato, 1.12, -0.26, 0.36),
    ring(0.34, 0.035, C.tomato, 1.12, -0.26, 0.1),
    plate("Analisis", 1.08, C.paper, C.ink, -1.22, -1.2, 0.12),
  );

  // Raw data: a table as it comes in, with holes in it and a few values that are far off.
  const MISSING = [4, 13, 21, 29],
    ODD = [15, 26, 34];
  const layerRows = group(
    box(W, H, 0.12, C.deep),
    range(8).map((c) => box(0.42, 0.24, 0.16, C.sky, -1.68 + c * 0.48, 1.16, 0.12, 0.03)),
    range(40).map((i) => {
      if (MISSING.includes(i)) return [];
      const odd = ODD.includes(i),
        tall = odd ? 0.8 : 0.1 + ((i * 0.618) % 1) * 0.2;
      return box(
        0.42,
        0.24,
        tall,
        odd ? C.tomato : C.paper,
        -1.68 + (i % 8) * 0.48,
        0.82 - Math.floor(i / 8) * 0.34,
        0.05 + tall / 2,
        0.03,
      );
    }),
    plate("Data mentah", 1.5, C.sky, C.ink, -1.01, -1.2, 0.12),
  );

  const layers = [layerInterface, layerFlow, layerAnalysis, layerRows].map(bake);
  const threads = [
    [-2.05, 1.38],
    [2.05, 1.38],
    [2.05, -1.38],
    [-2.05, -1.38],
  ].map(([x, y]) => {
    const g = new THREE.CylinderGeometry(0.045, 0.045, 1, 14);
    g.rotateX(Math.PI / 2);
    const m = mesh(g, C.tomato, x, y, 0);
    m.castShadow = true;
    return m;
  });
  const product = group(...layers, ...threads);
  A.add(product);

  if (!(await rest(0.36))) return;

  /* ---------- scene B: the project strip ---------- */
  const B = new THREE.Scene();
  lights(B, 9, env);
  const camB = stripCamera();
  // A blank segment at each end keeps the strip running past the screen edge.
  const strip = ["", ...PROJECTS.map((p) => p.word), "", ""].map((word, i) =>
    makeStrip(clamp(i - 1, 0, 3), word),
  );
  B.add(...strip);

  const models = PROJECTS.map(({ slug }) => getModel(slug));
  B.add(...models);

  if (!(await rest(0.48))) return;

  /* ---------- scene D: the letters in the contact section ---------- */
  const D = new THREE.Scene();
  lights(D, 11, env);
  const camD = new THREE.PerspectiveCamera(27, 1, 0.1, 120),
    EYE = 5;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 48),
    new THREE.ShadowMaterial({ opacity: 0.34 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -16;
  ground.receiveShadow = true;
  D.add(ground);
  // The name lies on the floor in front of the letters, like the project names on the strip.
  const name = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshStandardMaterial({
      transparent: true,
      depthWrite: false,
      roughness: 0.8,
      map: texture(2400, 420, ({ x, w, h }) => {
        x.font = `900 400px ${family}`;
        x.letterSpacing = "-14px";
        const m = x.measureText(PROFILE.name),
          top = m.actualBoundingBoxAscent,
          tall = top + m.actualBoundingBoxDescent,
          wide_ = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        x.scale(w / wide_, h / tall);
        x.fillStyle = "#fff";
        x.fillText(PROFILE.name, m.actualBoundingBoxLeft, top);
      }),
    }),
  );
  name.rotation.x = -Math.PI / 2;
  name.receiveShadow = true;
  D.add(name);

  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -24, 0), allowSleep: true });
  world.defaultContactMaterial.friction = 0.35;
  world.defaultContactMaterial.restitution = 0.08;
  const wall = (x, y, z, rx, ry) => {
    const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
    b.position.set(x, y, z);
    b.quaternion.setFromEuler(rx, ry, 0);
    world.addBody(b);
    return b;
  };
  wall(0, 0, 0, -Math.PI / 2, 0);
  wall(0, 0, -1, 0, 0);
  wall(0, 0, 1.6, 0, Math.PI);
  const sideL = wall(-8, 0, 0, 0, Math.PI / 2),
    sideR = wall(8, 0, 0, 0, -Math.PI / 2);

  // An em is 2 units in here, and the group scales that to the size of the link in the page.
  const UNIT = 2 / 2048;
  const word = new THREE.Group();
  D.add(word);
  const trace = (path, d) => {
    for (const [, type, list] of d.matchAll(/([MLC])([^MLC]+)/g)) {
      const at = list.split(" ").map((v) => v * UNIT);
      if (type === "M") path.moveTo(...at);
      else if (type === "L") path.lineTo(...at);
      else path.bezierCurveTo(...at);
    }
    return path;
  };
  const piece = (look, solid, x, y, late) => {
    const body = new CANNON.Body({
      mass: 1,
      linearDamping: 0.14,
      angularDamping: 0.5,
      sleepSpeedLimit: 0.35,
      sleepTimeLimit: 0.35,
    });
    solid.forEach(([w, h, d, bx, by]) =>
      body.addShape(
        new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)),
        new CANNON.Vec3(bx, by, 0),
      ),
    );
    world.addBody(body);
    look.castShadow = look.receiveShadow = true;
    word.add(look);
    // x and y are the place on the line, late is how long it waits for the pieces before it.
    // side is the way round it turns upright, see drawWord.
    return { look, body, x, y, late, side: 1 };
  };
  const letters = LETTERS.map(({ x, d, solid }, i) => {
    const [outline, ...holes] = d.split(/(?=M)/);
    const shape = trace(new THREE.Shape(), outline);
    shape.holes = holes.map((hole) => trace(new THREE.Path(), hole));
    const geo = toCreasedNormals(
      new THREE.ExtrudeGeometry(shape, {
        depth: 0.4,
        curveSegments: 10,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelOffset: -0.02,
        bevelSegments: 1,
      }),
      0.6,
    );
    geo.computeBoundingBox();
    const mid = geo.boundingBox.getCenter(new THREE.Vector3());
    geo.translate(-mid.x, -mid.y, -mid.z);
    return piece(
      new THREE.Mesh(geo, [mat(C.paper), mat(i < SECOND ? C.tomato : C.sky)]),
      solid.map(([l, b, r, t]) => [
        (r - l) * UNIT,
        (t - b) * UNIT,
        0.44,
        ((l + r) / 2) * UNIT - mid.x,
        ((b + t) / 2) * UNIT - mid.y,
      ]),
      x * UNIT + mid.x,
      mid.y,
      i / LETTERS.length,
    );
  });
  // Small cubes that end up as the dotted line under the word.
  const DOTS = 16,
    SIDE = 0.24;
  const dots = Array.from({ length: DOTS }, (_, i) =>
    piece(
      box(SIDE, SIDE, SIDE, i % 2 ? C.sky : C.tomato),
      [[SIDE, SIDE, SIDE, 0, 0]],
      (i + 0.5) / DOTS,
      SIDE / 2,
      0.15 + (0.75 * i) / DOTS,
    ),
  );
  const pieces = [...letters, ...dots];
  const pile = {
    ppu: 90,
    half: 8,
    floor: 0,
    /** Letter units to scene units, and how many of them the page is wide to either side. */
    k: 1,
    side: 5,
    left: 0,
    /** How far in front of the letters the dots lie. */
    front: 1,
    shrink: 1,
    long: 9,
    stacked: false,
    dropped: false,
    poked: 0,
    last: 0,
  };
  const rnd = (v) => (Math.random() - 0.5) * 2 * v;
  const drop = () => {
    pile.dropped = true;
    pile.poked = performance.now();
    pieces.forEach(({ body }, i) => {
      body.position.set(
        wide ? pile.side * (0.35 + rnd(0.45)) : rnd(pile.side - 1),
        6 + i * 0.4,
        rnd(0.3),
      );
      body.quaternion.setFromEuler(rnd(3), rnd(3), rnd(3));
      body.velocity.set(rnd(2), -6, 0);
      body.angularVelocity.set(rnd(4), rnd(4), rnd(4));
      body.wakeUp();
    });
  };
  // Push every piece near a point: vx, vy carry the pointer's own speed, burst pushes outward.
  const shove = (x, y, vx, vy, reach, burst) => {
    if (!pile.dropped || cur.line > LOOSE) return;
    pieces.forEach(({ body: b }) => {
      const dx = b.position.x - x,
        dy = b.position.y - y,
        d = Math.hypot(dx, dy) || 0.01,
        f = 1 - d / reach;
      if (f <= 0) return;
      b.wakeUp();
      b.velocity.x = clamp(b.velocity.x + (vx + (dx / d) * burst) * f, -15, 15);
      b.velocity.y = clamp(b.velocity.y + (vy + (dy / d + 0.7) * burst) * f, -15, 15);
      b.angularVelocity.z = clamp(b.angularVelocity.z - (vx + (dx / d) * burst) * f * 0.5, -12, 12);
    });
    pile.poked = performance.now();
    wake();
  };
  if (!(await rest(0.56))) return;

  /* ---------- page to pose ---------- */
  let el, jobs, stops, lastText;
  const find = () => {
    const $ = (s) => root.querySelector(s),
      $$ = (s) => [...root.querySelectorAll(s)];
    el = {
      system: $("#top"),
      hero: $(".hero"),
      about: $("#about"),
      work: $("#work"),
      head: $(".work-head"),
      contact: $("#contact"),
      foot: $(".foot"),
      pit: $(".pit"),
      h1: $$(".hero h1 span"),
      say: $(".say"),
      pin: $(".about .pin"),
      desk: $(".contact"),
      word: $(".word"),
    };
    jobs = $$(".job");
    stops = [...jobs, $(".tail")];
    lastText = jobs.at(-1).querySelector(".txt");
  };
  find();
  let vw = 0,
    vh = 0,
    wide = true;
  const frame = (cam, fx, fy) => {
    cam.aspect = vw / vh;
    cam.setViewOffset(vw, vh, (0.5 - fx) * vw, (0.5 - fy) * vh, vw, vh);
  };

  const cur = {
      hero: 0,
      about: 0,
      enter: 0,
      show: 1,
      work: -1,
      dusk: 0,
      line: 0,
      foot: 0,
      px: 0,
      py: 0,
      hover: 0,
    },
    want = { ...cur };
  let snap = 0;

  const read = () => {
    const hr = el.hero.getBoundingClientRect(),
      ar = el.about.getBoundingClientRect();
    want.hero = clamp(-hr.top / hr.height, 0, 1.6);
    want.about = clamp((vh * 0.3 - ar.top) / (ar.height - vh * 2.05));
    want.enter = clamp((vh * 1.04 - ar.bottom + vh * 0.95) / (vh * 0.95));
    want.work = clamp(along(stops, vh * 0.5), -1.25, jobs.length + 0.2);
    // Past the last project the page turns from paper to cobalt while the strip dissolves.
    want.dusk = smooth(want.work, jobs.length - 0.55, jobs.length - 0.14);
    // While the contact section is pinned. Where it is not, the word is simply there.
    const dr = el.desk.getBoundingClientRect(),
      track = dr.height - vh;
    want.line = track > vh * 0.5 ? clamp(-dr.top / track) : 1;
    const fr = el.foot.getBoundingClientRect();
    want.foot = clamp((vh - fr.top) / Math.min(fr.height, vh * 0.8));
    if (rm.matches) {
      want.hero = ar.top < vh * 0.5 ? 1.6 : 0;
      want.about = want.hero ? 0.55 : 0;
      want.work = Math.round(clamp(want.work, 0, jobs.length - 1));
      want.foot = 1;
      want.enter = 0;
      want.show = smooth(-el.work.getBoundingClientRect().top / vh, 0.15, 0.55);
      want.px = want.py = want.hover = 0;
    }
  };

  const up = new THREE.Vector3();
  const poseProduct = ({ a, b, out, gap, lift, dist, fx, fy, tx = 0, ty = 0, mid = 0.5 }) => {
    // Every layer slides out from under the one above it and rises to its full height on the way.
    // Until then it is not drawn, so it comes up as a single one. The last one out gets more
    // room above it, so its parts are visible.
    let deep = 0;
    layers.forEach((l, k) => {
      const o = k ? out[k - 1] : 1;
      l.visible = o > 0;
      if (k) deep += gap * o + lift * Math.max(0, o - (out[k] ?? 0));
      l.position.z = -deep;
      l.scale.set(lerp(0.985, 1, o), lerp(0.985, 1, o), k ? lerp(0.05, 1, o) : 1);
    });
    threads.forEach((t) => {
      t.visible = deep > 0;
      t.scale.z = deep || 1;
      t.position.z = -deep / 2;
    });
    product.rotation.set(-a + cur.py * 0.05, cur.px * 0.07, b);
    product.updateMatrix();
    up.set(tx, ty, -deep * mid).applyEuler(product.rotation);
    product.position.copy(up).multiplyScalar(-1);
    camA.position.set(0, 0, dist);
    camA.lookAt(0, 0, 0);
    frame(camA, fx, fy);
    camA.updateProjectionMatrix();
  };

  // Flat paper over the whole view, so the lit white of the model ends in exactly the page's white.
  const V = new THREE.Scene(),
    camV = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.MeshBasicMaterial({
      color: C.paper,
      transparent: true,
      depthTest: false,
      toneMapped: false,
    }),
  );
  V.add(veil);

  const drawSystem = () => {
    const h = cur.hero,
      q = cur.about,
      open = smooth(h, 0.35, 1);
    // It comes up from below with its section, and is never ahead of it, or it would run into the
    // hero on the way back. Reduced motion: it scrolls with its section like a picture all the way.
    const below = rm.matches
      ? el.about.getBoundingClientRect().top / vh
      : Math.max(0, 1 - Math.min(h, want.hero));
    // One layer at a time, as the statement names them: the flow while the section comes up, the
    // analysis at "data analyst", the raw data at "numbers". From "design the screen" they go back in,
    // the last one first, until only the finished screen is left.
    const out = [
      smooth(h, 0.5, 1) * (1 - smooth(q, 0.76, 0.92)),
      smooth(q, 0.08, 0.28) * (1 - smooth(q, 0.68, 0.84)),
      smooth(q, 0.3, 0.5) * (1 - smooth(q, 0.6, 0.76)),
    ];
    const count = (out[0] + out[1] + out[2]) / 3,
      shut = smooth(q, 0.6, 0.92);
    const portrait = wide ? 1 : clamp(vh / vw / 1.15, 1, 1.75);
    // On phones the model has to fit in the space above the text.
    const top = el.say.offsetTop / vh,
      narrow = clamp((1.6 * vh) / vw, 1, 1.5);
    const view = {
      a: lerp(lerp(0.42, 1.02, open), 0.42, shut),
      b: lerp(lerp(-0.2, 0.62, open), -0.16, shut),
      out,
      gap: wide ? 1.9 : 1.45,
      lift: wide ? 0.9 : 0.6,
      dist: wide
        ? lerp(16.5, 21, count) * narrow
        : Math.max(17 * portrait, lerp(9.5, 14, count) / Math.max(top - 0.07, 0.2)),
      fx: wide ? 0.795 : 0.5,
      fy: (wide ? 0.5 : top / 2 + 0.03) + below,
    };
    // Into the screen: fly at an empty patch of the interface until its white is all there is.
    if (cur.enter > 0) {
      const t = smooth(cur.enter),
        near = Math.min(1.1, 0.92 / camA.aspect),
        far = view.dist,
        flat = smooth(cur.enter, 0, 0.7);
      view.dist = far * Math.pow(near / far, t);
      const aim = 1 - (view.dist - near) / (far - near);
      Object.assign(view, {
        a: lerp(view.a, 0, flat),
        b: lerp(view.b, 0, flat),
        fx: lerp(view.fx, 0.5, t),
        fy: lerp(view.fy, 0.5, t),
        tx: 1.04 * aim,
        ty: 1.24 * aim,
        // At the screen itself: after a jump down the page the layers are still out.
        mid: lerp(0.5, 0, flat),
      });
    }
    poseProduct(view);
    if (cur.enter < 1) renderer.render(A, camA);
    veil.material.opacity = smooth(cur.enter, 0.74, 0.97);
    if (cur.enter > 0.74 && cur.enter < 1) renderer.render(V, camV);
  };

  // Up to here in the pinned stretch the heap is loose; from here on the scroll position lines it up.
  const LOOSE = 0.05;
  const drawWord = (now) => {
    pile.floor = el.pit.getBoundingClientRect().bottom;
    const held = cur.line > LOOSE;
    let moving = false;
    if (held) pile.dropped = true;
    else if (!pile.dropped && el.contact.getBoundingClientRect().top < vh * 0.45) drop();
    // Also while the word is lining up: after a quick scroll the heap is still on its way down.
    if (pile.dropped) {
      if (now - pile.poked > 7000) pieces.forEach((p) => p.body.sleep());
      world.step(1 / 60, Math.min(0.05, (now - pile.last) / 1000 || 0.016), 3);
      moving = pieces.some((p) => p.body.sleepState !== CANNON.Body.SLEEPING);
    }
    if (held) {
      const px = (cur.px * vw) / 2 / pile.ppu / pile.k,
        py = (pile.floor - ((cur.py + 1) * vh) / 2) / pile.ppu / pile.k;
      pieces.forEach((p, i) => {
        const { look, body, x, y, late } = p;
        const t = smooth(cur.line, LOOSE + late * 0.42, LOOSE + 0.45 + late * 0.42),
          over = Math.sin(Math.PI * t);
        const second = pile.stacked && i >= SECOND;
        let gx = pile.left + x - (second ? LETTERS[SECOND].x * UNIT : 0),
          gy = y + (pile.stacked && !second ? 1.6 : 0),
          gz = 0;
        if (i >= LETTERS.length) {
          // They lie closer to the viewer, where everything looks wider.
          gx = (pile.left + 0.12 + x * pile.long) * pile.shrink;
          gy = y;
          gz = pile.front;
        }
        // The letter under the pointer comes forward, its neighbours turn aside.
        const near = t * cur.hover * smooth(1 - Math.hypot(gx - px, gy - py) / 1.7);
        look.position.set(
          lerp(body.position.x, gx, t),
          lerp(body.position.y, gy, t) + over * 0.8 + near * 0.16,
          lerp(body.position.z, gz, t) + over * 0.9 + near * 0.5,
        );
        // slerp takes the short way round, which can flip in one frame while the body still tumbles.
        const q = body.quaternion;
        if (t < 0.01 || t === 1) p.side = q.w < 0 ? -1 : 1;
        look.quaternion
          .set(q.x * (1 - t), q.y * (1 - t), q.z * (1 - t), lerp(q.w, p.side, t))
          .normalize();
        if (near > 0) look.rotateY(clamp((gx - px) / 1.2, -1, 1) * near * 0.7);
      });
    } else {
      pieces.forEach(({ look, body }) => {
        look.position.copy(body.position);
        look.quaternion.copy(body.quaternion);
      });
    }
    el.word.classList.toggle("ready", cur.line > 0.85);
    pile.last = now;
    word.visible = pile.dropped;
    const come = smooth(cur.foot, 0.02, 0.75);
    name.scale.set(pile.half * (wide ? 1.32 : 1.46), 3.1, 1);
    name.position.set(0, 0.006, 4.35 + (1 - come) * 2.4);
    name.material.opacity = come;
    camD.position.set(0, EYE, vh / (2 * Math.tan((camD.fov * Math.PI) / 360) * pile.ppu));
    camD.lookAt(0, EYE, 0);
    frame(camD, 0.5, (pile.floor - EYE * pile.ppu) / vh);
    camD.updateProjectionMatrix();
    renderer.clearDepth();
    renderer.render(D, camD);
    return moving;
  };

  const drawWork = () => {
    // Before the first project the strip is still up the wall; it rolls down to the viewer and lands softly.
    // On a phone it already lies under the heading: its end is wider than the screen and would read as a cut.
    const w = rm.matches
        ? cur.work
        : cur.work < 0
          ? (wide ? -4.5 : -0.7) * Math.pow(-cur.work, 1.6)
          : dwell(cur.work),
      seen = (1 - cur.dusk) * cur.show * (rm.matches ? 1 : smooth(cur.enter, 0.9, 1));
    strip.forEach((m, i) => {
      m.material.opacity = seen;
      m.visible = seen > 0;
      layStrip(m, i - 1 - w);
    });
    models.forEach((g, i) => {
      const s = (i - w) * GAP - (rm.matches ? 0 : cur.dusk * 9),
        up = smooth(1 - Math.abs(i - w) * 1.55);
      g.visible = s < 26 && s > -13 && !(rm.matches && seen < 0.7);
      poseModel(g, s, up, (i - w) * 1.3 + cur.px * 0.12, cur.py * 0.05);
    });
    aimStrip(camB, vw, vh);
    renderer.clearDepth();
    renderer.render(B, camB);
  };

  const windows = [
    ["system", drawSystem],
    ["work", drawWork],
    ["contact", drawWord],
  ];
  let raf = 0,
    last = 0;
  const wake = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
  };
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    read();
    let busy = false;
    if (snap) {
      snap--;
      busy = true;
      Object.assign(cur, want);
    }
    const ease = rm.matches ? 1 : 1 - Math.exp(-dt * 6);
    for (const k in cur) {
      const d = want[k] - cur[k];
      if (Math.abs(d) > 0.0006) {
        cur[k] += d * (k === "enter" && !rm.matches ? 1 - Math.exp(-dt * 12) : ease);
        busy = true;
      } else cur[k] = want[k];
    }
    const workTop = el.work.getBoundingClientRect().top;
    if (workTop < vh && !rm.matches) cur.enter = 1;
    el.pin.style.opacity = 1 - smooth(cur.enter, 0, 0.22);
    el.pin.style.visibility = cur.enter > 0.22 ? "hidden" : "";
    root.style.setProperty("--room", cur.enter < 1 ? "transparent" : "var(--paper)");
    const [ar, ag, ab] = [245, 244, 240],
      mix = (a, b) => Math.round(lerp(a, b, cur.dusk));
    root.style.setProperty("--dusk", `rgb(${mix(ar, 0)} ${mix(ag, 71)} ${mix(ab, 171)})`);
    lastText.style.opacity = 1 - cur.dusk;
    if (!rm.matches) {
      el.h1.forEach((s, i) => {
        s.style.transform = `translate3d(${(cur.hero * vw * (wide ? (i ? 0.07 : -0.03) : 0)).toFixed(1)}px,0,0)`;
      });
    }

    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    for (const [part, draw] of windows) {
      const r = el[part].getBoundingClientRect();
      // Once the room is white the strip may cross the line between the two sections. On a phone the
      // heading spans the full width, so the strip comes out from under it instead of being cut in two.
      // The letters fall in from the top of the screen, over whatever is left of the strip.
      const top =
        part !== "work"
          ? part === "contact" && r.top < vh
            ? 0
            : r.top
          : !wide
            ? el.head.getBoundingClientRect().bottom
            : cur.enter > 0.9
              ? 0
              : r.top;
      const t = Math.max(0, top),
        b = Math.min(vh, r.bottom);
      if (b - t < 1) continue;
      renderer.setScissor(0, vh - b, vw, b - t);
      if (draw(now)) busy = true;
    }
    if (busy) wake();
  }
  const size = () => {
    vw = canvas.clientWidth || innerWidth;
    vh = canvas.clientHeight || innerHeight;
    wide = vw > 820;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(vw, vh, false);
    // The link in the page sets the size and the place of the word.
    const em = parseFloat(getComputedStyle(el.word).fontSize),
      [first, last] = [...el.word.children].map((part) => part.offsetTop);
    pile.ppu = wide ? vh / 10 : Math.min(vw / 7, vh / 13);
    pile.half = vw / 2 / pile.ppu;
    pile.k = em / 2 / pile.ppu;
    pile.side = pile.half / pile.k;
    pile.left = (el.word.offsetLeft - vw / 2) / pile.ppu / pile.k;
    pile.stacked = last > first;
    // The dots stop short of the back to top button.
    pile.long = (pile.stacked ? 2 : 4.4) * 2;
    // As deep as it takes to show a sixth of an em below the letters from this eye height.
    const eye = EYE * pile.ppu,
      far = vh / (2 * Math.tan((camD.fov * Math.PI) / 360));
    pile.shrink = eye / (eye + em / 6);
    pile.front = (far * (1 - pile.shrink)) / pile.ppu / pile.k;
    word.scale.setScalar(pile.k);
    sideL.position.x = -pile.side * 0.88;
    sideR.position.x = pile.side * 0.88;
  };
  // Compile the shaders before the first draw: drawing would wait for each one and freeze the loading
  // screen. One scene at a time, because three only tracks the latest program of a shared material.
  const scenes = [
    [A, camA],
    [B, camB],
    [D, camD],
    [V, camV],
  ];
  for (const [i, [scene, cam]] of scenes.entries()) {
    compiling = renderer.compileAsync(scene, cam);
    // Without this a short list of commands can wait a second in the browser before it is sent on.
    renderer.getContext().flush();
    await compiling;
    if (!(await rest(0.56 + (0.44 * (i + 1)) / scenes.length))) return;
  }

  size();
  read();
  // Coming back to a page that is already scrolled: start in the right pose instead of replaying the way there.
  Object.assign(cur, want);
  // Upload textures and draw everything once now, so the first scroll into a section does not hitch.
  // One step in two frames, so the loading screen gets its turn on the GPU in between. Sorting its dots
  // takes at least as long.
  // The heap falls once in advance too, for readers who jump past the place where it drops. Only who
  // arrives there right away has to wait for it.
  drop();
  pile.dropped = false;
  const fall = (count) => {
    for (let i = 0; i < count; i++) world.step(1 / 60);
  };
  const maps = new Set();
  [A, B, D].forEach((sc) => sc.traverse((o) => o.material?.map && maps.add(o.material.map)));
  const steps = [
    ...[...maps].map((map) => () => renderer.initTexture(map)),
    ...Array.from({ length: cur.line ? 8 : 0 }, () => () => fall(30)),
    () => {
      const { enter } = cur;
      cur.enter = 1;
      drawWork();
      cur.enter = enter;
    },
    () => renderer.render(V, camV),
    () => renderer.render(D, camD),
    () => {
      // In its place and with all its layers out: at the top of the page it is below the screen.
      const { hero, about } = cur,
        top = want.hero;
      want.hero = 1;
      Object.assign(cur, { hero: 1, about: 0.55 });
      drawSystem();
      Object.assign(cur, { hero, about });
      want.hero = top;
    },
  ];
  canvas.style.visibility = "hidden";
  for (const step of steps) {
    step();
    if (!(await rest()) || !(await rest())) return;
  }

  const listen = (signal) => {
    {
      const zone = el.contact,
        spot = (e) =>
          [e.clientX - vw / 2, pile.floor - e.clientY].map((v) => v / pile.ppu / pile.k);
      let was = null;
      zone.addEventListener(
        "pointermove",
        (e) => {
          const [x, y] = spot(e),
            t = e.timeStamp;
          if (was && t - was.t < 80 && e.pointerType === "mouse") {
            const s = (0.2 * 1000) / Math.max(4, t - was.t);
            shove(x, y, clamp((x - was.x) * s, -6, 6), clamp((y - was.y) * s, -6, 6), 1.25, 0.3);
          }
          was = { x, y, t };
        },
        { passive: true, signal },
      );
      zone.addEventListener(
        "pointerleave",
        () => {
          was = null;
        },
        { signal },
      );
      zone.addEventListener(
        "click",
        (e) => {
          if (e.target.closest("a,button") || String(getSelection())) return;
          shove(...spot(e), 0, 0, 2.8, 8);
        },
        { signal },
      );
    }
    addEventListener(
      "resize",
      () => {
        size();
        wake();
      },
      { signal },
    );
    addEventListener("scroll", wake, { passive: true, signal });

    glideToCentres(el.work, jobs, signal);
    document.addEventListener("visibilitychange", wake, { signal });
    rm.addEventListener("change", wake, { signal });
    if (matchMedia("(pointer:fine)").matches)
      addEventListener(
        "pointermove",
        (e) => {
          if (rm.matches) return;
          want.px = (e.clientX / vw) * 2 - 1;
          want.py = (e.clientY / vh) * 2 - 1;
          want.hover = 1;
          wake();
        },
        { passive: true, signal },
      );
    signal.addEventListener("abort", () => {
      cancelAnimationFrame(raf);
      raf = 0;
      canvas.remove();
      el.word.classList.remove("ready");
      [root, el.pin, lastText, ...el.h1].forEach((node) => node.removeAttribute("style"));
    });
  };

  built = true;
  listen(signal);
  // Clears the canvas, and picks up a window resized or a phone turned while the steps ran. Draws
  // before it shows, or the warm-up picture flashes up.
  size();
  tick(performance.now());
  canvas.style.visibility = "";
  if (!rm.matches) canvas.animate({ opacity: [0, 1] }, 300);

  // The rest can wait until the page is open, a little per frame.
  (async () => {
    for (let i = 0; i < 80 && !pile.dropped; i++) {
      fall(3);
      await new Promise(requestAnimationFrame);
    }
  })();
  // On a slow line the page opens before the pictures of the projects are here.
  models.forEach(async (model, i) => {
    await loadScreens(PROJECTS[i].slug);
    model.traverse((o) => o.material?.map && renderer.initTexture(o.material.map));
    if (canvas.isConnected) wake();
  });

  return {
    /** Back on the page, which may have new elements by now. False if the browser took the GPU memory back. */
    show(newRoot, newHost, newSignal) {
      if (renderer.getContext().isContextLost()) {
        renderer.dispose();
        return false;
      }
      root = newRoot;
      find();
      newHost.append(canvas);
      listen(newSignal);
      // Lets a heap that was still falling finish, instead of sending it to sleep in the air.
      pile.poked = performance.now();
      // The page gets its scroll position back just after this, so take the pose from it once more.
      snap = 2;
      size();
      wake();
      return true;
    },
  };
}
