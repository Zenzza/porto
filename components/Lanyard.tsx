"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { PROFILE } from "@/data/portfolio";
import layer from "./badge.svg";
import photo from "./jordi.webp";

type Built = Awaited<ReturnType<(typeof import("./lanyardScene"))["buildLanyard"]>>;

/** Kept while other pages are open, so the lanyard is there at once on the way back. */
let kept: Built | undefined;
let building: Promise<Built> | undefined;

/** For the loading screen, which opens when the lanyard hangs there too. Never fails. */
export const lanyardBuilt = () => building?.catch(() => {});

/** Text at the bottom of the card, which is 160 wide and 225 high. */
const LINES = [
  ...PROFILE.name
    .split(" ")
    .map((text, i) => ({ text, x: 14, y: 202 + i * 9, anchor: "start" as const })),
  ...PROFILE.role
    .split(" and ")
    .map((text, i) => ({ text, x: 146, y: 202 + i * 9, anchor: "end" as const })),
];

/**
 * Card with the photo, on a lanyard that can be pulled, thrown and turned over with a click. The card
 * in the page is flat; three.js hangs its 3D version in the same place, and without WebGL the flat one
 * simply stays.
 */
export function Lanyard() {
  const ref = useRef<HTMLDivElement>(null);

  // Layout effect: the kept lanyard has to draw before the page is painted.
  useLayoutEffect(() => {
    const card = ref.current;
    if (!card || document.documentElement.classList.contains("no-gl")) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    if (!kept?.show(card, signal)) {
      building ??= import("./lanyardScene").then(({ buildLanyard }) => buildLanyard(card));
      building
        .then((built) => {
          kept = built;
          if (!signal.aborted) {
            built.show(card, signal);
          }
        })
        .catch((error) => console.warn("3D lanyard unavailable, showing the flat card.", error))
        .finally(() => {
          building = undefined;
        });
    }
    return () => abort.abort();
  }, []);

  return (
    <div className="lanyard">
      <div ref={ref} className="badge">
        <div>
          <Image
            src={photo}
            alt={PROFILE.name}
            fill
            preload
            draggable={false}
            sizes="(max-width: 600px) 90vw, 50vw"
          />
          <Image src={layer} alt="" fill loading="eager" draggable={false} />
          {/* The page says all of this next to the card. */}
          <svg aria-hidden="true" viewBox="0 0 160 225">
            {LINES.map(({ text, x, y, anchor }) => (
              <text key={text} x={x} y={y} fontSize="7.4" fontWeight="500" textAnchor={anchor}>
                {text}
              </text>
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
