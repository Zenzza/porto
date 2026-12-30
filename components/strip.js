// The strip the projects stand on: a floor that curls up into a wall, with a grid and the name of the
// project on it. scene.js rolls it past the reader on Home, caseScene.js shows one project of it.
import * as THREE from "three";
import { C, getFamily, texture } from "@/components/models";
import { clamp, lerp } from "@/components/motion";

const WIDE = 5.4;
/** From one project to the next, along the strip. */
export const GAP = 11.5;
const ROWS = 56;
/** Background, grid and name, in the order of PROJECTS. */
const COLORS = [
  [C.cobalt, "#2C67BF", C.paper],
  [C.tomato, "#E03D24", C.ink],
  [C.sky, "#8CABEA", C.ink],
  [C.ink, "#3A3A40", C.paper],
];

// Distance along the strip to a point on a floor that curls up into a wall.
const ramp = (s) => {
  const a = 1.6,
    R = 8.5,
    top = 1.25;
  if (s <= a) return { y: 0, z: -s, ang: 0 };
  const th = Math.min((s - a) / R, top),
    rest = Math.max(0, s - a - R * top);
  return {
    y: R * (1 - Math.cos(th)) + rest * Math.sin(th),
    z: -(a + R * Math.sin(th) + rest * Math.cos(th)),
    ang: th,
  };
};

/** One length of the strip in the colours of project `i`. An empty `word` leaves it blank. */
export function makeStrip(i, word) {
  const [bg, line, fg] = COLORS[i];
  const g = new THREE.BufferGeometry(),
    n = (ROWS + 1) * 2,
    uv = new Float32Array(n * 2),
    idx = [];
  for (let r = 0; r <= ROWS; r++) {
    uv.set([0, r / ROWS, 1, r / ROWS], r * 4);
    if (r < ROWS) {
      const k = r * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const px = 1024,
    u = px / WIDE;
  const map = texture(px, Math.round(u * GAP), ({ x, t, w, h }) => {
    x.fillStyle = bg;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = line;
    x.lineWidth = 3;
    const cell = w / 6;
    for (let a = cell; a < w - 1; a += cell) {
      x.beginPath();
      x.moveTo(a, 0);
      x.lineTo(a, h);
      x.stroke();
    }
    for (let b = cell / 2; b < h; b += cell) {
      x.beginPath();
      x.moveTo(0, b);
      x.lineTo(w, b);
      x.stroke();
    }
    if (!word) return;
    x.font = `900 100px ${getFamily()}`;
    const size = Math.min(300, (100 * (w - 96)) / x.measureText(word).width);
    t(word, 44, h * 0.5 + u * 1.25 + size * 0.72, size, fg, 900);
  });
  const m = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      map,
      roughness: 0.8,
      side: THREE.DoubleSide,
      transparent: true,
    }),
  );
  m.receiveShadow = true;
  m.frustumCulled = false;
  return m;
}

/** Lays a length of the strip with its middle `at` projects behind the one in front. */
export function layStrip(m, at) {
  const p = m.geometry.attributes.position,
    n = m.geometry.attributes.normal;
  for (let r = 0; r <= ROWS; r++) {
    const q = ramp((at - 0.5 + r / ROWS) * GAP),
      k = r * 2;
    p.setXYZ(k, -WIDE / 2, q.y, q.z);
    p.setXYZ(k + 1, WIDE / 2, q.y, q.z);
    n.setXYZ(k, 0, Math.cos(q.ang), Math.sin(q.ang));
    n.setXYZ(k + 1, 0, Math.cos(q.ang), Math.sin(q.ang));
  }
  p.needsUpdate = n.needsUpdate = true;
}

/**
 * Puts a model on the strip.
 *
 * @param {THREE.Object3D} g the model
 * @param {number} s how far along the strip, 0 at the front
 * @param {number} up from 0, folded flat on the strip, to 1, standing
 * @param {number} turn away from its pose, to the side
 * @param {number} tilt and to the back
 */
export function poseModel(g, s, up, turn, tilt) {
  const q = ramp(s),
    lift = lerp(0.1, 1.72, up);
  g.position.set(
    lerp(0, 0.1, up),
    q.y + lift * Math.cos(q.ang * (1 - up)),
    q.z + 0.1 * Math.sin(q.ang),
  );
  g.rotation.set(lerp(-(Math.PI / 2 - q.ang), -0.08, up) - tilt * up, up * (-0.44 + turn), 0);
  g.scale.z = lerp(0.24, 1, up);
}

export const stripCamera = () => new THREE.PerspectiveCamera(33, 1, 1, 90);
/** For a view as large as the screen: beside the text on a wide one, above it on a phone. `up` raises it. */
export function aimStrip(cam, vw, vh, up = 0) {
  const wide = vw > 820,
    k = wide ? 1 : clamp(vh / vw / 1.2, 1, 1.9),
    fx = wide ? lerp(0.735, 0.665, clamp((vw - 820) / 620)) : 0.5;
  cam.position.set(0, 1.5 + 2.7 * k, 11 * k);
  cam.lookAt(0, 1.5, 0);
  cam.aspect = vw / vh;
  cam.setViewOffset(vw, vh, (0.5 - fx) * vw, (0.5 - (wide ? 0.5 : 0.36) + up) * vh, vw, vh);
  cam.updateProjectionMatrix();
}
