// The lanyard on the Home and About pages: the Lanyard of React Bits, hung exactly where the flat card of
// components/Lanyard.tsx stands. That one stays on top, unseen, as the handle.
import * as THREE from "three";
import {
  BAND_COLUMNS,
  BEVEL,
  CLAMP_BODY,
  JOINTS,
  RING_RADIUS,
  STRAP_WIDTH,
  THICKNESS,
  buildBandGeometry,
  buildCardGeometry,
  buildClampGeometry,
  buildEnvironment,
  buildGrainTexture,
  buildWeaveTexture,
  cardLayout,
  clamp,
  configureSimulation,
  createSimulation,
  placeHanging,
  stepSimulation,
} from "./lanyardEngine";

const C = { paper: "#F5F4F0", sky: "#A9C2F5", tomato: "#E8432A" };

/* ---------- the component's own settings, with its defaults in brackets ---------- */
/** How fast it comes to rest, 0 to 1 (0.5). */
const DAMPING = 1;
/** How far the strap gives, 0 to 1 (0.5). */
const ELASTICITY = 0;
const GRAVITY = 40;
const PHYSICS = {
  gravity: GRAVITY,
  hold: GRAVITY * (2.2 + 3.3 * ELASTICITY),
  stiffness: GRAVITY * 10 * JOINTS,
  spring: GRAVITY * (0.1 + 0.3 * ELASTICITY) * JOINTS,
  bandDamping: GRAVITY * (0.3 - 0.22 * ELASTICITY) * JOINTS,
  linearDrag: 0.25 * 16 ** DAMPING,
  angularDrag: 0.5 * 12 ** DAMPING,
  air: 0.15,
  broadside: 0.5,
  spinAir: 0.03,
  nodeDrag: 2,
  nodeAir: 0.2,
  twist: 30,
  twistDamping: 3,
  grip: 40,
  gripDamping: 6,
};
const FLIP_SPIN = 9;
const SAMPLES = 72;
const FOV = 24;
const EYELET_RADIUS = 0.036;
const WIDTH = STRAP_WIDTH * 0.65;
const BENDS = [-0.95, -0.28, 0.28, 0.95].map((angle) => [Math.cos(angle), Math.sin(angle)]);

/** Its shape is in `.badge` in app/globals.css too. */
const LAYOUT = cardLayout(0.3);

/** The flat card drawn large: its pictures, filling it like `object-fit: cover`, and its text. */
async function paintCard(card) {
  const canvas = document.createElement("canvas"),
    x = canvas.getContext("2d"),
    W = (canvas.width = 1280),
    H = (canvas.height = Math.round((W * LAYOUT.height) / LAYOUT.width));
  x.fillStyle = C.sky;
  x.fillRect(0, 0, W, H);
  for (const img of card.querySelectorAll("img")) {
    await img.decode();
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight),
      w = img.naturalWidth * k,
      h = img.naturalHeight * k;
    x.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  const svg = card.querySelector("svg"),
    k = W / svg.viewBox.baseVal.width,
    { fontFamily } = getComputedStyle(document.body);
  x.scale(k, k);
  x.fillStyle = C.paper;
  for (const text of svg.children) {
    const read = (name) => text.getAttribute(name);
    x.font = `${read("font-weight")} ${read("font-size")}px ${fontFamily}`;
    // Painted once, so a fallback font would stay.
    await document.fonts.load(x.font);
    x.textAlign = read("text-anchor");
    x.fillText(text.textContent, read("x"), read("y"));
  }
  return canvas;
}

/** One repeat of the strap: fine ribs and a seam along both edges. It is twice as long as wide. */
function paintStrap() {
  const canvas = document.createElement("canvas"),
    x = canvas.getContext("2d"),
    W = (canvas.width = 192),
    H = (canvas.height = W * 2);
  x.fillStyle = C.tomato;
  x.fillRect(0, 0, W, H);
  x.fillStyle = "rgb(255 255 255 / 0.05)";
  for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1);
  x.fillStyle = "rgb(255 255 255 / 0.2)";
  for (let y = 0; y < H; y += 14) {
    x.fillRect(W * 0.075, y, 2, 8);
    x.fillRect(W * 0.925 - 2, y, 2, 8);
  }
  return canvas;
}

/**
 * Built once and kept while other pages are open; `show` hangs it in the page.
 *
 * @param {HTMLElement} first the flat card, for its photo
 */
export async function buildLanyard(first) {
  const painted = await paintCard(first);
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const texture = (source) => {
    const map = new THREE.CanvasTexture(source);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return map;
  };

  const scene = new THREE.Scene();
  scene.environment = buildEnvironment(renderer).texture;
  const camera = new THREE.PerspectiveCamera(FOV);
  const key = new THREE.DirectionalLight("#ffffff", 1.6);
  const fill = new THREE.DirectionalLight("#ffffff", 0.35);
  fill.position.set(3, -1, 4);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(1024);
  key.shadow.radius = 7;
  key.shadow.normalBias = 0.01;
  Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 16 });
  // The page behind the lanyard, there for the shadow alone: it lifts the white card off the white
  // box. Drawn first and without depth, so a card that turns over does not sink into it.
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    new THREE.ShadowMaterial({ opacity: 0.24, transparent: false, depthWrite: false }),
  );
  wall.receiveShadow = true;
  wall.renderOrder = -1;
  scene.add(key, key.target, fill, wall);

  /* ---------- card, with the ring in its slot ---------- */
  const { body, face } = buildCardGeometry(LAYOUT);
  const gloss = { clearcoat: 1, clearcoatRoughness: 0.06 };
  const print = new THREE.MeshPhysicalMaterial({
    map: texture(painted),
    normalMap: buildGrainTexture(),
    normalScale: new THREE.Vector2(0.06, 0.06),
    roughness: 0.42,
    ...gloss,
  });
  const edge = new THREE.MeshPhysicalMaterial({ color: "#E1E0DC", roughness: 0.35, ...gloss });
  const metal = new THREE.MeshStandardMaterial({
    color: "#d9dce2",
    roughness: 0.16,
    metalness: 1,
  });
  const card = new THREE.Group();
  const solid = new THREE.Mesh(body, edge);
  const front = new THREE.Mesh(face, print);
  const back = new THREE.Mesh(face, print);
  front.position.z = THICKNESS / 2 + BEVEL + 0.0006;
  back.position.z = -front.position.z;
  back.rotation.y = Math.PI;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(RING_RADIUS, 0.0135, 18, 72), metal);
  ring.position.y = LAYOUT.ringY;
  ring.rotation.y = Math.PI / 2 - 0.7;
  card.add(solid, front, back, ring);

  /* ---------- strap and clamp ---------- */
  const weave = buildWeaveTexture();
  weave.repeat.set(2, 4);
  const cloth = texture(paintStrap());
  cloth.wrapT = THREE.RepeatWrapping;
  const strip = buildBandGeometry(SAMPLES);
  const band = new THREE.Mesh(
    strip,
    new THREE.MeshPhysicalMaterial({
      map: cloth,
      normalMap: weave,
      normalScale: new THREE.Vector2(0.7, 0.7),
      roughness: 0.68,
      sheen: 1,
      sheenRoughness: 0.42,
      sheenColor: new THREE.Color(0.32, 0.32, 0.34),
      side: THREE.DoubleSide,
    }),
  );
  band.frustumCulled = false;
  const clip = new THREE.Group();
  const jaw = new THREE.Mesh(buildClampGeometry(WIDTH), metal);
  jaw.position.y = EYELET_RADIUS + CLAMP_BODY / 2 - 0.004;
  clip.add(jaw, new THREE.Mesh(new THREE.TorusGeometry(EYELET_RADIUS, 0.0105, 14, 40), metal));
  scene.add(card, band, clip);
  for (const part of [card, band, clip])
    part.traverse((o) => {
      if (o.isMesh) o.castShadow = true;
    });

  /* ---------- drawing the simulation ---------- */
  const sim = createSimulation();
  const vector = () => new THREE.Vector3();
  const points = Array.from({ length: SAMPLES }, vector);
  const sides = Array.from({ length: SAMPLES }, vector);
  const controls = [];
  const curve = new THREE.CatmullRomCurve3(controls, false, "centripetal");
  const [axis, mouth, tuck, tangent, toCamera, across, facing, middle, up] = Array.from(
    { length: 9 },
    vector,
  );
  const basis = new THREE.Matrix4();
  const home = vector();

  const layBand = () => {
    const hang = sim.nodes[JOINTS];
    const reach = EYELET_RADIUS + CLAMP_BODY + 0.05;
    let guide = JOINTS - 1;
    while (guide > 0 && sim.nodes[guide].distanceTo(hang) < reach * 1.1) guide--;
    axis.subVectors(sim.nodes[guide], hang);
    if (axis.lengthSq() < 1e-8) axis.set(0, 1, 0).applyQuaternion(sim.body.quaternion);
    axis.normalize();
    mouth.copy(hang).addScaledVector(axis, reach);
    tuck.copy(hang).addScaledVector(axis, EYELET_RADIUS + CLAMP_BODY * 0.35);
    controls.length = 0;
    for (let i = 0; i <= guide; i++) controls.push(sim.nodes[i]);
    controls.push(mouth, tuck);
    curve.updateArcLengths();
    for (let i = 0; i < SAMPLES; i++) curve.getPointAt(i / (SAMPLES - 1), points[i]);
    const length = curve.getLength();
    const held = 1 - mouth.distanceTo(tuck) / Math.max(length, 0.001);
    const { position, normal, uv } = strip.attributes;
    const columns = BAND_COLUMNS.length;
    const rest = sim.rest * JOINTS;
    const repeats = rest / (WIDTH * 2);
    // Pulled longer, the strap gets narrower.
    const width = WIDTH / Math.max(1, length / Math.max(rest, 0.001)) ** 0.35;
    for (let i = 0; i < SAMPLES; i++) {
      const p = points[i],
        side = sides[i];
      tangent.subVectors(points[Math.min(SAMPLES - 1, i + 1)], points[Math.max(0, i - 1)]);
      if (tangent.lengthSq() < 1e-12) tangent.set(0, -1, 0);
      tangent.normalize();
      toCamera.subVectors(camera.position, p).normalize();
      side.crossVectors(toCamera, tangent);
      if (side.lengthSq() < 1e-10) side.copy(i > 0 ? sides[i - 1] : up.set(1, 0, 0));
      side.normalize();
      if (i > 0 && side.dot(sides[i - 1]) < 0) side.negate();
      // The twist of the card runs out along the strap.
      const angle = -sim.twist * Math.min(1, i / (SAMPLES - 1) / held) ** 1.3;
      facing.crossVectors(tangent, side);
      across.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(facing, Math.sin(angle));
      facing.crossVectors(tangent, across);
      const v = (1 - i / (SAMPLES - 1)) * repeats;
      for (let c = 0; c < columns; c++) {
        const at = i * columns + c,
          offset = (BAND_COLUMNS[c] - 0.5) * width,
          [cos, sin] = BENDS[c];
        position.setXYZ(
          at,
          p.x + across.x * offset,
          p.y + across.y * offset,
          p.z + across.z * offset,
        );
        normal.setXYZ(
          at,
          facing.x * cos + across.x * sin,
          facing.y * cos + across.y * sin,
          facing.z * cos + across.z * sin,
        );
        uv.setXY(at, BAND_COLUMNS[c], v);
      }
    }
    position.needsUpdate = normal.needsUpdate = uv.needsUpdate = true;

    across.addScaledVector(axis, -across.dot(axis)).normalize();
    facing.crossVectors(across, axis).normalize();
    clip.quaternion.setFromRotationMatrix(basis.makeBasis(across, axis, facing));
    clip.position.copy(hang);
  };

  let handle = null,
    press = null,
    raf = 0,
    last = 0,
    unit = 1,
    fresh = true;

  const draw = () => {
    const { position, quaternion } = sim.body;
    card.position.copy(position);
    card.quaternion.copy(quaternion);
    layBand();
    wall.position.z = position.z - 0.18;
    key.target.position.copy(position);
    key.position.set(position.x - 2.5, position.y + 4, position.z + 6);
    renderer.render(scene, camera);
    // The handle goes where the card is seen.
    middle.copy(position).project(camera);
    const x = (middle.x * canvas.clientWidth) / 2 - home.x * unit,
      y = (-middle.y * canvas.clientHeight) / 2 + home.y * unit;
    up.set(0, 1, 0).applyQuaternion(quaternion);
    handle.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${Math.atan2(up.x, up.y).toFixed(4)}rad)`;
  };

  /** Still, with the strap already stretched by the card, so nothing drops when it starts to move. */
  const hang = () => {
    sim.grab = press = null;
    placeHanging(sim, LAYOUT);
    for (let i = 0; i < 180 && !sim.calm; i++) stepSimulation(sim, 1 / 60, PHYSICS);
    const { body, nodes, anchor } = sim;
    const sag = home.y - body.position.y;
    for (const point of [body.position, anchor, ...nodes]) point.y += sag;
  };

  const wake = () => {
    if (raf) return;
    sim.calm = 0;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  function tick(now) {
    stepSimulation(sim, clamp((now - last) / 1000, 1 / 240, 1 / 30), PHYSICS);
    last = now;
    draw();
    raf = sim.grab || sim.calm < 0.3 ? requestAnimationFrame(tick) : 0;
  }

  /* ---------- taking hold of it ---------- */
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const raycaster = new THREE.Raycaster();
  const aim = (e) => {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - box.left) / box.width) * 2 - 1,
        1 - ((e.clientY - box.top) / box.height) * 2,
      ),
      camera,
    );
  };
  /** Turns the card over, away from the side that was pressed. */
  const flip = (point) => {
    const { body } = sim;
    up.set(0, 1, 0).applyQuaternion(body.quaternion);
    let direction = sim.turn > 0 ? -1 : 1;
    if (sim.turn === 0) {
      const away = point.clone().sub(camera.position).normalize();
      direction = point.clone().sub(body.position).cross(away).dot(up) < 0 ? -1 : 1;
    }
    sim.turn = sim.turn === 0 ? Math.PI * direction : 0;
    body.angular.addScaledVector(up, FLIP_SPIN * direction);
  };

  await renderer.compileAsync(scene, camera);

  return {
    /** Hangs the lanyard in the page until `signal` aborts. False if the browser took the GPU memory back. */
    show(node, signal) {
      if (renderer.getContext().isContextLost()) {
        renderer.dispose();
        return false;
      }
      handle = node;
      const hero = node.closest(".hero");
      const { classList } = node;
      // Also runs once before the next paint, so the lanyard is there with the rest of the page.
      const sizes = new ResizeObserver(() => {
        const w = hero.clientWidth,
          h = hero.clientHeight;
        // Hidden along with its page.
        if (!w) return;
        unit = node.offsetWidth / LAYOUT.width;
        const height = h / unit;
        camera.aspect = w / h;
        const away = height / 2 / Math.tan((FOV * Math.PI) / 360);
        camera.position.z = away;
        // Close around the card. On the tall page of a phone the camera is far off, and the print would
        // sink into the card.
        camera.near = Math.max(0.1, away - 5);
        camera.far = away + 5;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(w, h, false);
        // Counted from the hero, the nearest positioned element, and without the pull.
        home.set(
          (node.offsetLeft + node.offsetWidth / 2 - w / 2) / unit,
          (h / 2 - node.offsetTop - node.offsetHeight / 2) / unit,
          0,
        );
        // It hangs from just above the page.
        sim.anchor.set(home.x, height / 2 + 0.2, 0);
        configureSimulation(sim, LAYOUT, sim.anchor.y - home.y - LAYOUT.hangY);
        hang();
        draw();
      });
      sizes.observe(hero);
      sizes.observe(node);
      node.after(canvas);

      const on = (target, type, run) => target.addEventListener(type, run, { signal });
      on(node, "pointerdown", (e) => {
        if (e.button) return;
        aim(e);
        const [hit] = raycaster.intersectObjects([solid, front, back]);
        if (!hit) return;
        const { position, quaternion } = sim.body;
        node.setPointerCapture(e.pointerId);
        sim.grab = {
          local: hit.point.clone().sub(position).applyQuaternion(quaternion.clone().invert()),
          rotation: quaternion.clone(),
          reach: hit.distance,
          from: hit.point.clone(),
          target: hit.point.clone(),
        };
        press = { x: e.clientX, y: e.clientY, time: e.timeStamp, point: hit.point };
        wake();
      });
      on(node, "pointermove", (e) => {
        if (!sim.grab) return;
        if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press = null;
        aim(e);
        raycaster.ray.at(sim.grab.reach, sim.grab.target);
      });
      const release = (e) => {
        if (!sim.grab) return;
        sim.grab = null;
        if (calm.matches) {
          hang();
        } else if (press && e.type === "pointerup" && e.timeStamp - press.time < 450) {
          flip(press.point);
        }
        press = null;
        wake();
      };
      on(node, "pointerup", release);
      on(node, "lostpointercapture", release);
      // The flat card takes over again.
      on(canvas, "webglcontextlost", () => classList.remove("live"));
      signal.addEventListener("abort", () => {
        sizes.disconnect();
        cancelAnimationFrame(raf);
        raf = 0;
        canvas.remove();
        classList.remove("live");
        node.style.transform = "";
      });
      // The first time it fades in over the flat card, which is on the screen already.
      if (fresh) {
        canvas.animate({ opacity: [0, 1] }, 300).onfinish = () =>
          signal.aborted || classList.add("live");
      } else classList.add("live");
      fresh = false;
      return true;
    },
  };
}
