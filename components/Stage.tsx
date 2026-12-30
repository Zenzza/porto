"use client";

import { useLayoutEffect, useRef } from "react";
import { lanyardBuilt } from "@/components/Lanyard";
import { endLoading, followProgress } from "@/components/loading";

/** Kept while other pages are open, so the model is there at once on the way back. */
let stage: Awaited<ReturnType<(typeof import("./scene"))["buildStage"]>>;

/**
 * Fixed canvas behind the home page. three.js loads after hydration; if it or WebGL is
 * missing, <html class="no-gl"> switches the page to its flat version.
 */
export function Stage() {
  const host = useRef<HTMLDivElement>(null);

  // Layout effect: the kept stage has to draw before the page is painted.
  useLayoutEffect(() => {
    const node = host.current;
    const root = node?.parentElement;
    const { classList } = document.documentElement;
    if (!node || !root || classList.contains("no-gl")) {
      return;
    }
    // Next keeps hidden pages mounted, so everything the stage adds has to come off with this signal.
    const abort = new AbortController();
    const { signal } = abort;
    const leave = () => abort.abort();
    if (stage?.show(root, node, signal)) {
      return leave;
    }
    import("./scene")
      .then(({ buildStage }) => buildStage(root, node, signal, followProgress()))
      .catch((error) => {
        if (signal.aborted) {
          return;
        }
        classList.add("no-gl");
        console.warn("3D stage unavailable, showing the flat page.", error);
      })
      .then(async (built) => {
        if (built) {
          stage = built;
        }
        // Also when the reader has left already, or the loading screen would cover the next page.
        if (!signal.aborted || !root.checkVisibility()) {
          await lanyardBuilt();
          await endLoading();
        }
      });
    return leave;
  }, []);

  return <div id="stage" ref={host} aria-hidden="true" />;
}
