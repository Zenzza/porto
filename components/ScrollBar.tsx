"use client";

import { useEffect, useRef } from "react";

const BLOCKS = 40;
/** Space above the first and below the last block, between two blocks, and the shade under each. */
const EDGE = 5;
const GAP = 3;
const SHADE = 3;

/**
 * The scrollbar as a bar chart: the blocks beside the part of the page in view stand out, their
 * neighbours taper off. Scrolling itself stays native; "Scrollbar" in app/globals.css hides the
 * browser's own bar. Drawn on a canvas: as 40 elements it cost a slow phone frames on every scroll.
 */
export function ScrollBar() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const bar = ref.current;
    const pen = bar?.getContext("2d");
    if (!bar || !pen) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    const colors = getComputedStyle(bar);
    const sky = colors.getPropertyValue("--sky");
    const tomato = colors.getPropertyValue("--tomato");
    let page = 1;
    let view = 1;
    let width = 0;
    let height = 0;

    const draw = () => {
      const from = (scrollY / page) * BLOCKS;
      const to = ((scrollY + view) / page) * BLOCKS;
      const step = (height - EDGE * 2) / BLOCKS;
      pen.clearRect(0, 0, width, height);
      for (let i = 0; i < BLOCKS; i++) {
        // How far outside the part in view, then how much of the block stands out for that.
        const off = Math.max(0, from - i - 0.5, i + 0.5 - to);
        const out = 1 / (1 + off * off * 0.09);
        const w = width * (0.2 + 0.66 * out);
        const y = EDGE + i * step + GAP / 2;
        const h = step - GAP;
        pen.fillStyle = sky;
        pen.fillRect(width - w, y, w, h);
        pen.globalAlpha = Math.max(0, (out - 0.75) * 4);
        pen.fillStyle = tomato;
        pen.fillRect(width - w, y, w, h);
        pen.globalAlpha = 0.28;
        pen.fillStyle = "#000";
        pen.fillRect(width - w, y + h - SHADE, w, SHADE);
        pen.globalAlpha = 1;
      }
    };
    const measure = () => {
      page = document.documentElement.scrollHeight;
      view = innerHeight;
      bar.hidden = page <= view + 1;
      width = bar.clientWidth;
      height = bar.clientHeight;
      bar.width = Math.round(width * devicePixelRatio);
      bar.height = Math.round(height * devicePixelRatio);
      pen.scale(devicePixelRatio, devicePixelRatio);
      draw();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener("resize", measure, { signal });
    addEventListener("scroll", draw, { passive: true, signal });

    /** Place on the page beside the pointer. */
    const beside = (event: PointerEvent) => {
      const { top, height } = bar.getBoundingClientRect();
      return ((event.clientY - top) / height) * page;
    };
    let grip: { offset: number; from: number; moving: boolean } | undefined;
    bar.addEventListener(
      "pointerdown",
      (event) => {
        if (event.button) {
          return;
        }
        event.preventDefault();
        bar.setPointerCapture(event.pointerId);
        const offset = beside(event) - scrollY;
        const held = offset >= 0 && offset <= innerHeight;
        grip = { offset: held ? offset : innerHeight / 2, from: event.clientY, moving: held };
        if (!held) {
          const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
          scrollTo({ top: beside(event) - grip.offset, behavior: calm ? "instant" : "smooth" });
        }
      },
      { signal },
    );
    bar.addEventListener(
      "pointermove",
      (event) => {
        if (!grip) {
          return;
        }
        // A hand that shakes during a click must not cut the smooth scroll short.
        grip.moving ||= Math.abs(event.clientY - grip.from) > 4;
        if (grip.moving) {
          scrollTo({ top: beside(event) - grip.offset, behavior: "instant" });
        }
      },
      { signal },
    );
    bar.addEventListener("lostpointercapture", () => (grip = undefined), { signal });
    return () => {
      abort.abort();
      sizes.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="scrollbar" aria-hidden="true" hidden />;
}
