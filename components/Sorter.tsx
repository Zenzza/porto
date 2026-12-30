"use client";

import { useEffect, useRef } from "react";
import { clamp, lerp, smooth } from "@/components/motion";

/** Dots per column of the chart. */
const CHART = [4, 6, 5, 9, 7, 9, 8, 9, 10, 9];
const tone = (column: number) => (column < 4 ? "sky" : column === 8 ? "tomato" : "paper");

/** The finished screen: colour, x, y, width and height in dots. Needs as many of each colour. */
const SCREEN = [
  ["paper", 0, 0, 12, 1],
  ["sky", 0, 2, 3, 8],
  ["paper", 4, 2, 8, 3],
  ["paper", 4, 6, 6, 1],
  ["tomato", 4, 8, 5, 2],
] as const;

/** Spreads the dots over the stage: looks random, never clumps, same on every visit. */
const spread = (n: number, step: number, from: number, to: number) =>
  Number((from + ((n * step) % 1) * (to - from)).toFixed(1));
const range = (count: number) => Array.from({ length: count }, (_, i) => i);
const downward = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  a.y - b.y || a.x - b.x;

const inChart = CHART.flatMap((count, column) =>
  range(count).map((k) => ({ color: tone(column), x: column * 1.2 + 0.1, y: 9 - k })),
).sort(downward);
const inScreen = SCREEN.flatMap(([color, x, y, w, h]) =>
  range(w * h).map((n) => ({ color, x: x + (n % w), y: y + Math.floor(n / w) })),
).sort(downward);

// The highest dots of a colour take the highest places, so paths hardly cross.
const DOTS = (["paper", "sky", "tomato"] as const)
  .flatMap((color) => {
    const places = inScreen.filter((place) => place.color === color);
    return inChart
      .filter((dot) => dot.color === color)
      .map((dot, i) => ({ color, dot, place: places[i] }));
  })
  .map((path, n) => ({
    ...path,
    loose: {
      x: spread(n + 1, 0.7549, -1.5, 12.5),
      y: spread(n + 1, 0.5698, -1, 10),
      /** Towards the viewer, in pixels. */
      z: spread(n + 1, 0.3247, -700, 260),
    },
  }));

/** The canvas in dots, as in app/globals.css: loose dots fly past the 12 by 10 stage. */
const CANVAS = { left: 2.5, top: 1.5, width: 18, height: 13 };
/** Distance of the eye in pixels, for the size of loose dots. */
const EYE = 1000;

interface SorterProps {
  title: string;
  steps: readonly { title: string; text: string }[];
}

/**
 * Loose dots sort into a chart, then close up into a screen, while the section is pinned.
 * Drawn on a canvas: as 76 elements their styles cost a slow phone frames on every scroll.
 */
export function Sorter({ title, steps }: SorterProps) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const section = ref.current;
    const canvas = stage.current;
    const pen = canvas?.getContext("2d");
    if (!section || !canvas || !pen) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const items = [...section.querySelectorAll("li")];
    const colors = getComputedStyle(canvas);
    const ink = colors.getPropertyValue("--ink");
    const paints = {
      paper: colors.getPropertyValue("--paper"),
      sky: colors.getPropertyValue("--sky"),
      tomato: colors.getPropertyValue("--tomato"),
    };
    let raf = 0;
    /** One dot in pixels. */
    let u = 0;
    /** The sum of sort and close in the picture; close starts after sort has ended. */
    let drawn = -1;

    const draw = (sort: number, close: number) => {
      pen.clearRect(-CANVAS.left * u, -CANVAS.top * u, CANVAS.width * u, CANVAS.height * u);
      pen.globalAlpha = clamp(close * 2 - 1);
      pen.fillStyle = ink;
      pen.fillRect(-u / 2, -u / 2, 13 * u, 11 * u);
      // A little wider than its place, so closed dots leave no seams.
      const width = u + 1.5;
      for (const { color, loose, dot, place } of DOTS) {
        const sorted = smooth(sort * 1.5 - dot.x * 0.045);
        const closed = smooth(close * 1.5 - place.x * 0.045);
        const near = EYE / (EYE - loose.z * (1 - sorted));
        const size = width * (0.8 + 0.2 * closed) * near;
        const x = lerp(lerp(loose.x, dot.x, sorted), place.x, closed) * u + width / 2;
        const y = lerp(lerp(loose.y, dot.y, sorted), place.y, closed) * u + width / 2;
        const left = 6 * u + (x - 6 * u) * near - size / 2;
        const top = 5 * u + (y - 5 * u) * near - size / 2;
        const round = size * 0.17 * (1 - closed);
        pen.globalAlpha = 1;
        pen.fillStyle = paints[color];
        pen.beginPath();
        pen.roundRect(left, top, size, size, round);
        pen.fill();
        // The shaded foot, gone when the dot has closed.
        const foot = size * (0.2 - 0.22 * closed);
        if (foot > 0) {
          pen.globalAlpha = 0.3;
          pen.fillStyle = "#000";
          pen.beginPath();
          pen.roundRect(left, top + size - foot, size, foot, [0, 0, round, round]);
          pen.fill();
        }
      }
    };
    const paint = () => {
      const { top, height } = section.getBoundingClientRect();
      const read = calm.matches ? 1 : clamp(-top / (height - innerHeight));
      const sort = clamp((read - 0.06) / 0.36);
      const close = clamp((read - 0.54) / 0.34);
      if (drawn !== sort + close) {
        drawn = sort + close;
        draw(sort, close);
      }
      const now = close > 0.3 ? 2 : sort > 0.5 ? 1 : 0;
      items.forEach((item, i) => item.classList.toggle("off", !calm.matches && i !== now));
    };
    const wake = () => {
      raf ||= requestAnimationFrame(() => {
        raf = 0;
        paint();
      });
    };
    // Also runs once at the start. Paints at once, because a new size empties the canvas.
    const sizes = new ResizeObserver(() => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = devicePixelRatio;
      u = width / CANVAS.width;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      pen.setTransform(ratio, 0, 0, ratio, CANVAS.left * u * ratio, CANVAS.top * u * ratio);
      drawn = -1;
      paint();
    });
    sizes.observe(canvas);

    addEventListener("scroll", wake, { passive: true, signal });
    addEventListener("resize", wake, { signal });
    calm.addEventListener("change", wake, { signal });
    return () => {
      abort.abort();
      sizes.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="sorter" ref={ref} aria-labelledby="sorter-heading">
      <div className="pin">
        <div className="steps">
          <h2 id="sorter-heading">{title}</h2>
          <ol>
            {steps.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="dot-stage" aria-hidden="true">
          <canvas ref={stage} />
          <noscript>
            <svg viewBox="-0.5 -0.5 13 11">
              <path d="M-.5-.5h13v11h-13z" fill="var(--ink)" />
              {SCREEN.map(([color, x, y, width, height]) => (
                <rect key={`${x} ${y}`} {...{ x, y, width, height }} fill={`var(--${color})`} />
              ))}
            </svg>
          </noscript>
        </div>
      </div>
    </section>
  );
}
