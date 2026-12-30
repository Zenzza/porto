// The top of a case study page: the project on its own strip, in the pose it has on Home.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { getModel, isSmall, lights, loadFonts, loadScreens, pixelRatio } from "@/components/models";
import { aimStrip, layStrip, makeStrip, poseModel, stripCamera } from "@/components/strip";
import { PROJECTS } from "@/data/portfolio";

/** Built once for all projects and kept while other pages are open; `show` puts it in the page. */
export async function buildCase(slug) {
  await Promise.all([loadFonts(), loadScreens(slug)]);
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const scene = new THREE.Scene();
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  lights(scene, 9, env);
  const camera = stripCamera();

  const sets = {};
  let model,
    vw = 0,
    vh = 0,
    raf = 0,
    last = 0,
    fresh = true;
  const cur = { px: 0, py: 0 },
    want = { ...cur };

  const pick = (slug) => {
    if (!sets[slug]) {
      const i = PROJECTS.findIndex((project) => project.slug === slug);
      const blank = makeStrip(i, "");
      const more = () => new THREE.Mesh(blank.geometry.clone(), blank.material);
      const set = new THREE.Group();
      // Runs past the screen at both ends: one blank length in front and two up the wall.
      set.add(blank, makeStrip(i, PROJECTS[i].word), more(), more());
      set.children.forEach((m, k) => layStrip(m, k - 1));
      set.add(getModel(slug));
      sets[slug] = set;
      scene.add(set);
    }
    for (const key in sets) sets[key].visible = key === slug;
    model = sets[slug].children.at(-1);
  };

  const draw = () => {
    poseModel(model, 0, 1, cur.px * 0.12, cur.py * 0.05);
    renderer.render(scene, camera);
  };

  const wake = () => {
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  };
  function tick(now) {
    raf = 0;
    const ease = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 6);
    let busy = false;
    for (const key in cur) {
      const gap = want[key] - cur[key];
      if (Math.abs(gap) > 0.0006) {
        cur[key] += gap * ease;
        busy = true;
      } else cur[key] = want[key];
    }
    draw();
    last = now;
    if (busy) raf = requestAnimationFrame(tick);
  }

  pick(slug);
  await renderer.compileAsync(scene, camera);

  return {
    /** Puts the view in the page until `signal` aborts. False if the browser took the GPU memory back. */
    show(host, signal, slug) {
      if (renderer.getContext().isContextLost()) {
        renderer.dispose();
        return false;
      }
      pick(slug);
      // Also runs once before the next paint, so the view is there with the rest of the page.
      const sizes = new ResizeObserver(() => {
        // Hidden along with its page.
        if (!canvas.clientWidth) return;
        vw = canvas.clientWidth;
        vh = canvas.clientHeight;
        // A phone draws this once and not while scrolling, so there it can be sharper than `pixelRatio`.
        renderer.setPixelRatio(isSmall() ? Math.min(devicePixelRatio, 3) : pixelRatio());
        renderer.setSize(vw, vh, false);
        // Clear of the arrow at the bottom, unless that puts it behind the navbar on a low screen.
        aimStrip(camera, vw, vh, vh > 560 ? 0.07 : 0);
        // The text is wider here than on Home, so on a narrow window the strip makes room for it.
        camera.zoom = vw > 820 ? Math.min(1, vw / vh / 1.6) : 1;
        camera.updateProjectionMatrix();
        draw();
      });
      host.append(canvas);
      sizes.observe(canvas);
      loadScreens(slug).then(() => signal.aborted || draw());
      if (matchMedia("(pointer: fine)").matches)
        addEventListener(
          "pointermove",
          (e) => {
            if (calm.matches) return;
            want.px = (e.clientX / innerWidth) * 2 - 1;
            want.py = (e.clientY / innerHeight) * 2 - 1;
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
