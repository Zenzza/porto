/** Small helpers for everything that moves with the scroll position. */
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v, a = 0, b = 1) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// Fractional index of viewport line y among element centres, e.g. 1.5 is halfway from item 1 to item 2.
export const along = (els, y) => {
  const c = els.map((e) => {
    const r = e.getBoundingClientRect();
    return r.top + r.height / 2;
  });
  if (y <= c[0]) return (y - c[0]) / (c[1] - c[0]);
  for (let i = 1; i < c.length; i++)
    if (y <= c[i]) return i - 1 + (y - c[i - 1]) / (c[i] - c[i - 1]);
  return c.length - 1 + (y - c.at(-1)) / (c.at(-1) - c.at(-2));
};
/** Holds a fractional index near the whole numbers, so every project rests a while. */
export const dwell = (v) => {
  const i = Math.floor(v);
  return i + smooth(v - i, 0.16, 0.84);
};

/**
 * Once a scroll comes to rest between two projects, glide on to the next one in that direction.
 * CSS scroll snap cannot do this: it pulls a mouse wheel back to the project it started from.
 *
 * @param {HTMLElement} area the part of the page with the projects
 * @param {HTMLElement[]} jobs the projects, each with its text in `.txt`
 * @param {AbortSignal} signal
 */
export function glideToCentres(area, jobs, signal) {
  let lastY = scrollY,
    down = true,
    byHand = false;
  // The wheel tells which way the reader wants to go even while a glide still moves the other way.
  let wheelWay = 0;
  for (const type of ["wheel", "touchmove", "keydown"])
    addEventListener(
      type,
      (e) => {
        // Tab and Enter also move the page, but to a place the reader chose.
        if (e.key && !/^(Arrow(Up|Down)|Page(Up|Down)| )$/.test(e.key)) return;
        byHand = true;
        wheelWay = Math.sign(e.deltaY ?? 0);
      },
      { passive: true, signal },
    );
  addEventListener(
    "scroll",
    () => {
      if (scrollY !== lastY) down = scrollY > lastY;
      lastY = scrollY;
    },
    { passive: true, signal },
  );
  document.addEventListener(
    "scrollend",
    () => {
      const y = scrollY,
        { top, bottom } = area.getBoundingClientRect(),
        hand = byHand;
      byHand = false;
      // From where the statement has faded out, so nobody comes to rest on the empty white room.
      const near = top < innerHeight * 1.78 && bottom > innerHeight / 2;
      if (!hand || matchMedia("(prefers-reduced-motion: reduce)").matches || !near) return;
      const texts = jobs.map((job) => job.querySelector(".txt").getBoundingClientRect());
      // A text taller than the screen has to be scrolled through by hand.
      if (texts.some((text) => text.height > innerHeight - 90)) return;
      const centres = jobs.map((job, i) => {
        const r = job.getBoundingClientRect();
        // On a phone the text sits at the bottom edge of the project and has to be in view too.
        return y + Math.max(r.top + (r.height - innerHeight) / 2, texts[i].bottom - innerHeight);
      });
      if (centres.some((c) => Math.abs(c - y) <= 2)) return;
      const next = (wheelWay ? wheelWay > 0 : down)
        ? centres.find((c) => c > y)
        : centres.findLast((c) => c < y);
      if (next !== undefined) scrollTo({ top: next, behavior: "smooth" });
    },
    { signal },
  );
}
