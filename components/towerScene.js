// The tower on the Work page: one storey for each project, with its 3D model on the front.
// Scrolling takes the tower up and turns it, always the same way round, so the next storey comes to
// the front. The page markup is in app/work/page.tsx.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  C,
  box,
  face,
  getFamily,
  getModel,
  lights,
  loadFonts,
  loadScreens,
  pixelRatio,
} from "@/components/models";
import { along, clamp, dwell, glideToCentres, lerp, smooth } from "@/components/motion";
import { PROJECTS } from "@/data/portfolio";

const SIDE = 4.6;
const TALL = 4.8;
const STEP = TALL + 0.14;
/** Between one storey and the next. Not a quarter turn, which would line the square storeys up. */
const TURN = (Math.PI * 2) / 5;
/** The storey in front is turned a little towards its text. */
const REST = -0.46;
const COLORS = [
  [C.deep, C.paper],
  [C.tomato, C.ink],
  [C.sky, C.ink],
  [C.ink, C.paper],
];

/** Built once and kept while other pages are open; `show` puts it in the page. */
export async function buildTower() {
  await Promise.all([loadFonts(), loadScreens()]);
  const rest = () => new Promise(requestAnimationFrame);
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const scene = new THREE.Scene();
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  lights(scene, 8, env);
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 90);
  const tower = new THREE.Group();
  scene.add(tower);

  // One storey per frame: there is no loading screen here, and the page is in use meanwhile.
  const storeys = [];
  for (const [i, { slug, word }] of PROJECTS.entries()) {
    await rest();
    const [color, ink] = COLORS[i];
    const block = box(SIDE, TALL, SIDE, color, 0, 0, 0, 0.06);
    block.castShadow = block.receiveShadow = true;
    const model = getModel(slug);
    model.position.set(0, 0.66, SIDE / 2);
    const name = face(SIDE - 0.7, 1.16, SIDE / 2 + 0.004, ({ x, w, h }) => {
      x.font = `900 100px ${getFamily()}`;
      x.letterSpacing = "-4px";
      const size = Math.min(h * 0.86, (100 * w) / x.measureText(word).width);
      x.font = `900 ${size}px ${getFamily()}`;
      x.letterSpacing = `${-size / 25}px`;
      x.fillStyle = ink;
      x.textBaseline = "alphabetic";
      x.fillText(word, 0, h * 0.76);
    });
    name.position.y = -1.74;
    name.material.transparent = true;
    // Shadows of the cards would cut the word in two tones.
    name.receiveShadow = false;
    const storey = new THREE.Group();
    storey.add(block, model, name);
    storey.position.y = -i * STEP;
    storey.rotation.y = i * TURN;
    storeys.push({ storey, model });
    tower.add(storey);
  }
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.ShadowMaterial({ opacity: 0.2 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -(storeys.length - 1) * STEP - TALL / 2;
  ground.receiveShadow = true;
  tower.add(ground);

  let root = null,
    jobs = [],
    vw = 0,
    vh = 0,
    // Pixels for one unit at the middle of the tower, and where the middle of the front storey is.
    unit = 1,
    midX = 0,
    midY = 0,
    // On a phone the page opens above the first project: its position there, and how much lower the
    // tower stands, in units, to be clear of the heading.
    start = 0,
    low = 0,
    raf = 0,
    last = 0,
    snap = 0,
    fresh = true;
  const cur = { at: 0, px: 0, py: 0 },
    want = { ...cur };

  const size = () => {
    vw = canvas.clientWidth;
    vh = canvas.clientHeight;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(vw, vh, false);
    start = low = 0;
    if (vw > 820) {
      unit = Math.min(vh / 7.5, vw / 11);
      midX = vw * lerp(0.73, 0.68, clamp((vw - 820) / 620));
      midY = vh * 0.52;
      return;
    }
    // Between the navbar and the text at the bottom of the screen, which fades in over 56 px.
    const screen = document.documentElement.clientHeight;
    const text = Math.max(...jobs.map((job) => job.querySelector(".txt").offsetHeight));
    const room = screen - text - 56 - 84;
    unit = clamp(room / 5.5, vw / 12, vw / 7.1);
    midX = vw * 0.57;
    midY = 84 + Math.max(room * 0.46, unit * 2.5);
    start = Math.min(0, along(jobs, screen / 2 - scrollY));
    const head = root.querySelector(".work-head").getBoundingClientRect().bottom + scrollY;
    if (start) low = Math.max(0, (head + 60 - midY) / unit + 2.5);
  };

  const draw = () => {
    // From 1 where a phone opens the page to 0 at the first project.
    const lead = cur.at < 0 ? cur.at / start : 0;
    const n = calm.matches ? Math.max(0, cur.at) : dwell(Math.max(0, cur.at));
    tower.position.y = n * STEP - lead * low;
    tower.rotation.y = lerp(REST, 0, lead) - n * TURN + cur.px * 0.07;
    storeys.forEach(({ model }, i) => {
      // The model comes out of the wall when its storey is in front.
      model.scale.z = lerp(0.2, 1, smooth(1 - Math.abs(i - n) * 1.4) * (1 - lead * 0.5));
    });
    const eye = 1.6 + cur.py * 0.5;
    camera.position.set(0, eye, vh / unit / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    camera.aspect = vw / vh;
    // The lens is shifted instead of tilted, which keeps the edges of the tower upright.
    camera.setViewOffset(vw, vh, vw / 2 - midX, vh / 2 - midY + eye * unit, vw, vh);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  const wake = () => {
    if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
  };
  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    want.at = clamp(along(jobs, innerHeight / 2), start, jobs.length - 1);
    if (calm.matches) {
      const at = want.at < start / 2 ? start : Math.max(0, Math.round(want.at));
      Object.assign(want, { at, px: 0, py: 0 });
    }
    let busy = false;
    if (snap) {
      snap--;
      busy = true;
      Object.assign(cur, want);
    }
    const ease = calm.matches ? 1 : 1 - Math.exp(-dt * 6);
    for (const key in cur) {
      const gap = want[key] - cur[key];
      if (Math.abs(gap) > 0.0006) {
        cur[key] += gap * ease;
        busy = true;
      } else cur[key] = want[key];
    }
    draw();
    if (busy) wake();
  }

  await renderer.compileAsync(scene, camera);
  const maps = new Set();
  scene.traverse((o) => o.material?.map && maps.add(o.material.map));
  for (const map of maps) {
    await rest();
    renderer.initTexture(map);
  }

  return {
    /** Puts the tower in the page until `signal` aborts. False if the browser took the GPU memory back. */
    show(host, signal) {
      if (renderer.getContext().isContextLost()) {
        renderer.dispose();
        return false;
      }
      root = host.parentElement;
      jobs = [...root.querySelectorAll(".job")];
      // Also runs once before the next paint, so the tower is there with the rest of the page.
      const sizes = new ResizeObserver(() => {
        // Hidden along with its page.
        if (!canvas.clientWidth) return;
        size();
        // The page gets its scroll position back just after this, so take the pose from it once more.
        snap = 2;
        cancelAnimationFrame(raf);
        tick(performance.now());
      });
      host.append(canvas);
      sizes.observe(canvas);
      addEventListener("scroll", wake, { passive: true, signal });
      document.addEventListener("visibilitychange", wake, { signal });
      calm.addEventListener("change", wake, { signal });
      glideToCentres(root, jobs, signal);
      if (matchMedia("(pointer: fine)").matches)
        addEventListener(
          "pointermove",
          (e) => {
            want.px = (e.clientX / vw) * 2 - 1;
            want.py = (e.clientY / vh) * 2 - 1;
            wake();
          },
          { passive: true, signal },
        );
      signal.addEventListener("abort", () => {
        sizes.disconnect();
        cancelAnimationFrame(raf);
        raf = 0;
        canvas.remove();
      });
      if (fresh && !calm.matches) canvas.animate({ opacity: [0, 1] }, 400);
      fresh = false;
      return true;
    },
  };
}
