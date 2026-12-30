interface Scene<A extends unknown[]> {
  /** Puts the view in the page until `signal` aborts. False if the browser took the GPU memory back. */
  show(host: HTMLElement, signal: AbortSignal, ...args: A): boolean;
}

/**
 * Keeps a 3D view while other pages are open, so it is there at once on the way back. Call the result
 * in a layout effect, which lets the kept view draw before the page is painted; it returns the
 * clean-up. If three.js or WebGL is missing, <html class="no-gl"> shows the flat drawings instead.
 */
export function keepScene<A extends unknown[]>(build: (...args: A) => Promise<Scene<A>>) {
  let kept: Scene<A> | undefined;
  let building: Promise<Scene<A>> | undefined;

  return (host: HTMLElement | null, ...args: A) => {
    const { classList } = document.documentElement;
    if (!host || classList.contains("no-gl")) {
      return;
    }
    const abort = new AbortController();
    const { signal } = abort;
    if (!kept?.show(host, signal, ...args)) {
      building ??= build(...args);
      building
        .then((built) => {
          kept = built;
          if (!signal.aborted) {
            built.show(host, signal, ...args);
          }
        })
        .catch((error) => {
          classList.add("no-gl");
          console.warn("3D view unavailable, showing the flat drawings.", error);
        })
        .finally(() => {
          building = undefined;
        });
    }
    return () => abort.abort();
  };
}
