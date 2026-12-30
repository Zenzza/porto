// The blocks every 3D model on the site is made of, and the models of the projects. scene.js and
// caseScene.js stand the models on a strip, towerScene.js hangs them on its tower.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { SCREENS } from "@/components/screens";

export const C = {
  cobalt: "#0047AB",
  paper: "#F5F4F0",
  ink: "#17171A",
  sky: "#A9C2F5",
  tomato: "#FF5136",
  deep: "#00296B",
};

export const isSmall = () => Math.min(innerWidth, innerHeight) < 600;
/** For views that are drawn on every frame of a scroll. Sharper than this costs phones their speed. */
export const pixelRatio = () => Math.min(devicePixelRatio, isSmall() ? 2 : 1.75);
// next/font decides the family name, so read it from the page.
export const getFamily = () => getComputedStyle(document.body).fontFamily;
/** Before anything is drawn with `texture`. */
export const loadFonts = () =>
  Promise.all([600, 700, 800, 900].map((w) => document.fonts.load(`${w} 40px ${getFamily()}`)));

const mats = {};
export const mat = (c) =>
  (mats[c] ??= new THREE.MeshStandardMaterial({
    color: c,
    roughness: c === C.ink ? 0.34 : 0.5,
    metalness: 0,
  }));
export const mesh = (geo, c, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat(c));
  m.position.set(x, y, z);
  return m;
};
export const box = (w, h, d, c, x, y, z, r = 0.035) =>
  mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, x, y, z);
export const disc = (r, d, c, x, y, z) => {
  const g = new THREE.CylinderGeometry(r, r, d, 56);
  g.rotateX(Math.PI / 2);
  return mesh(g, c, x, y, z);
};
export const ring = (R, r, c, x, y, z) => mesh(new THREE.TorusGeometry(R, r, 18, 80), c, x, y, z);
export const pipe = (pts, r, c) => {
  const path = new THREE.CurvePath();
  const v = pts.map((p) => new THREE.Vector3(...p));
  for (let i = 1; i < v.length; i++) path.add(new THREE.LineCurve3(v[i - 1], v[i]));
  const g = new THREE.Group();
  v.slice(1).forEach((b, i) => {
    const a = v[i],
      len = a.distanceTo(b),
      geo = new THREE.CylinderGeometry(r, r, len, 12);
    const m = mesh(geo, c);
    m.position.lerpVectors(a, b, 0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    g.add(m);
    g.add(mesh(new THREE.SphereGeometry(r, 12, 10), c, b.x, b.y, b.z));
  });
  return g;
};
export const group = (...kids) => {
  const g = new THREE.Group();
  g.add(...kids.flat(Infinity).filter(Boolean));
  return g;
};
export const turn = (o, x, y, z) => {
  o.rotation.set(x, y, z);
  return o;
};

// Merge every static mesh in a group by material: about 250 meshes become about 40 draw calls.
export const bake = (g) => {
  g.updateMatrixWorld(true);
  const inv = g.matrixWorld.clone().invert(),
    by = new Map(),
    keep = [];
  g.traverse((o) => {
    if (!o.isMesh) return;
    const m = inv.clone().multiply(o.matrixWorld);
    if (o.material.map) {
      o.matrix.copy(m);
      o.matrix.decompose(o.position, o.quaternion, o.scale);
      keep.push(o);
      return;
    }
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    geo.applyMatrix4(m);
    if (by.has(o.material)) by.get(o.material).push(geo);
    else by.set(o.material, [geo]);
  });
  g.clear();
  for (const [mt, geos] of by) {
    const m = new THREE.Mesh(mergeGeometries(geos), mt);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  keep.forEach((o) => {
    o.receiveShadow = true;
    g.add(o);
  });
  return g;
};

export const texture = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d");
  const family = getFamily();
  const t = (s, px, py, size, color, weight = 600, align = "left") => {
    x.font = `${weight} ${size}px ${family}`;
    x.fillStyle = color;
    x.textAlign = align;
    x.fillText(s, px, py);
  };
  const r = (px, py, pw, ph, color, rad = 0) => {
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(px, py, pw, ph, rad);
    x.fill();
  };
  draw({ x, t, r, w, h });
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};
export const face = (w, h, z, draw, res = 300) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({
      map: texture(Math.round(w * res), Math.round(h * res), draw),
      roughness: 0.55,
    }),
  );
  m.position.z = z;
  return m;
};
// A thin slab with a drawn screen on its front.
export const panel = (w, h, c, draw, x = 0, y = 0, z = 0) => {
  const g = group(box(w, h, 0.07, c, 0, 0, 0, 0.03), face(w - 0.06, h - 0.06, 0.0365, draw));
  g.position.set(x, y, z);
  return g;
};

export const lights = (scene, span, env) => {
  scene.environment = env;
  scene.environmentIntensity = 0.55;
  const sun = new THREE.DirectionalLight("#ffffff", 2.5);
  sun.position.set(-5, 11, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(isSmall() ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -span,
    right: span,
    top: span,
    bottom: -span,
    near: 1,
    far: 40,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  return sun;
};

export const orders = [
  ["Jakarta", "2.480", "Naik"],
  ["Bandung", "940", "Tetap"],
  ["Surabaya", "3.115", "Naik"],
  ["Medan", "612", "Turun"],
];

const pictures = {};
/** Models are built and compiled with a picture that is still on its way. Until then its screen is off. */
const picture = (src) => {
  if (!pictures[src]) {
    let done;
    const loaded = new Promise((resolve) => (done = resolve));
    const map = new THREE.TextureLoader().load(src, done, undefined, done);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    // Unlit, so the colours are those of the design.
    const material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
    pictures[src] = { material, loaded };
  }
  return pictures[src];
};
/** Resolves when the pictures of one project, or of all of them, are here. Draw again after that. */
export const loadScreens = (slug) =>
  Promise.all(
    (slug ? SCREENS[slug] : Object.values(SCREENS).flat()).map(({ src }) => picture(src).loaded),
  );

const rounded = (w, h, r) => {
  const s = new THREE.Shape();
  s.moveTo(r - w / 2, -h / 2);
  s.absarc(w / 2 - r, r - h / 2, r, -Math.PI / 2, 0);
  s.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2);
  s.absarc(r - w / 2, h / 2 - r, r, Math.PI / 2, Math.PI);
  s.absarc(r - w / 2, r - h / 2, r, Math.PI, Math.PI * 1.5);
  return s;
};
/** A screen of `h` high in a dark case: a browser window if the picture is wide, else a phone. */
const device = ({ src, width, height }, h, x, y, z) => {
  const w = (h * width) / height,
    wide = width > height,
    rim = wide ? 0.05 : 0.055,
    bar = wide ? 0.2 : 0,
    r = wide ? 0.04 : 0.12,
    depth = 0.1;
  const glass = new THREE.ShapeGeometry(rounded(w, h, r), 10),
    { position, uv } = glass.attributes;
  for (let i = 0; i < uv.count; i++)
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  const body = new THREE.ExtrudeGeometry(rounded(w + rim * 2, h + rim * 2 + bar, r + rim), {
    depth: depth - 0.03,
    bevelSize: 0.015,
    bevelThickness: 0.015,
    bevelSegments: 2,
    curveSegments: 10,
  });
  const front = new THREE.Mesh(glass, picture(src).material);
  front.position.z = depth + 0.004;
  return group(
    mesh(body, C.ink, 0, bar / 2, 0.015),
    front,
    wide &&
      [0, 1, 2].map((i) =>
        disc(0.035, 0.02, C.paper, 0.1 - w / 2 + i * 0.12, h / 2 + bar / 2 + rim / 2, depth),
      ),
  )
    .translateX(x)
    .translateY(y)
    .translateZ(z);
};

const assemble = (slug) => {
  const [main, ...others] = SCREENS[slug];
  // The best screen in front of the others, which stand at its sides.
  const g = bake(
    group(
      main.width > main.height
        ? [device(main, 2.05, -0.12, 0.1, 0), device(others[0], 1.95, 1.38, -0.34, 0.73)]
        : [
            others.map((screen, i) => device(screen, 2.4, i ? 1.28 : -1.28, 0, 0)),
            // Off centre: both scenes are seen from the right, which moves the front one to the left.
            device(main, 2.78, 0.3, 0, 0.73),
          ],
    ),
  );
  g.rotation.order = "YXZ";
  return g;
};

const made = {};
/** Built the first time it is asked for. Every scene gets its own copy of the same shapes. */
export const getModel = (slug) => (made[slug] ??= assemble(slug)).clone();
