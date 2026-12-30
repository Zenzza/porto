"use client";

import { useEffect, useRef } from "react";

/**
 * Ring that follows the mouse. The dot in its middle is a native CSS cursor (app/cursor.svg), so it
 * stays under the hand even while the 3D scene is busy.
 */
export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ref.current;
    if (!ring?.showPopover) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const at = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let last = 0;
    let raf = 0;

    const follow = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      // Closes a share of the gap per frame, so it can never swing past the pointer.
      const share = calm.matches ? 1 : 1 - Math.exp(-dt * 12);
      at.x += (goal.x - at.x) * share;
      at.y += (goal.y - at.y) * share;
      ring.style.translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`;
      const arrived = Math.hypot(goal.x - at.x, goal.y - at.y) < 0.1;
      raf = arrived ? 0 : requestAnimationFrame(follow);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") {
        return;
      }
      goal.x = event.clientX;
      goal.y = event.clientY;
      if (!ring.classList.contains("show")) {
        Object.assign(at, goal);
        ring.classList.add("show");
      }
      ring.classList.toggle("on", !!(event.target as Element).closest("a, button, label, .badge"));
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(follow);
      }
    };

    ring.showPopover();
    addEventListener("pointermove", move, { passive: true, signal });
    // Also when the page scrolls a link under a resting mouse.
    addEventListener("pointerover", move, { passive: true, signal });
    document.documentElement.addEventListener(
      "pointerleave",
      () => ring.classList.remove("show", "on"),
      { signal },
    );
    // A dialog opens above everything that is already in the top layer; go back above it.
    document.addEventListener(
      "toggle",
      (event) => {
        if (event.target instanceof HTMLDialogElement && event.target.open) {
          ring.hidePopover();
          ring.showPopover();
        }
      },
      { capture: true, signal },
    );
    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="follower" popover="manual" aria-hidden="true" />;
}
