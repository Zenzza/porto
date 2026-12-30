/** The number on the loading screen, which counts in the property --done. */
const shown = (number: Element) => Number(getComputedStyle(number).getPropertyValue("--done"));

function countTo(percent: number, duration = 300) {
  const number = document.querySelector<HTMLElement>(".count");
  if (!number) {
    return;
  }
  const from = shown(number);
  // Takes over from the stylesheet. With both on, Chrome mixes them for a frame when the fade starts.
  number.style.animation = "none";
  return number.animate({ "--done": [from, percent] }, { duration, fill: "forwards" });
}

/** Up to this number the rings of dots turn, from here to 100 they sort into columns. */
const SORT_AT = 80;

let sorted: Promise<unknown> | undefined;

/**
 * For the number on the loading screen. While the scripts are on their way the stylesheet moves it;
 * the first call takes over from where it stands, so it never jumps or goes back. The dots start to
 * sort when `part` is 1, while the last work goes on, so nobody waits for the two one after another.
 */
export function followProgress() {
  let from: number;
  return (part: number) => {
    const number = document.querySelector(".count");
    from ??= number ? shown(number) : 0;
    if (part < 1) {
      countTo(Math.round(from + part * (SORT_AT - from)));
    } else {
      sorted = sortDots();
    }
  };
}

/** Sorts the dots while the number reaches 100. */
async function sortDots() {
  await countTo(SORT_AT)?.finished;
  const { classList } = document.documentElement;
  // Off with reduced motion, and after the timeout in app/layout.tsx.
  if (!classList.contains("loading")) {
    return;
  }
  classList.add("sorting");
  const sorting = [...document.querySelectorAll(".dots b")].flatMap((dot) =>
    dot.getAnimations().filter((animation) => animation instanceof CSSTransition),
  );
  const longest = Math.max(
    0,
    ...sorting.map(({ effect }) => Number(effect?.getComputedTiming().endTime)),
  );
  // Settled, not all: they are cancelled when that timeout opens the page first.
  await Promise.allSettled(
    [...sorting, countTo(100, longest)].map((animation) => animation?.finished),
  );
}

/**
 * Ends the loading screen: LoadingDots, and "Loading screen" in app/globals.css. The script in
 * app/layout.tsx puts `loading` on <html> before first paint; taking it off sends the dots up into
 * the navbar, once they are sorted. Returns when the 3D can come in.
 */
export async function endLoading() {
  const { classList } = document.documentElement;
  if (!classList.contains("loading")) {
    return;
  }
  await (sorted ?? sortDots());
  if (!classList.contains("loading")) {
    return;
  }
  classList.remove("loading", "sorting");
  // The dots go first. The cover over the 3D stays as long, see body::before in app/globals.css.
  await new Promise((done) => setTimeout(done, 500));
}
