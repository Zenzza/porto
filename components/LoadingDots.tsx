import type { CSSProperties } from "react";

/** Dots per ring, and per column when they are sorted: one for each block in the navbar. */
const COLUMNS = [4, 6, 8, 10, 12];

/** Loading screen: rings of dots that sort into columns as the number gets to 100, see "Loading screen" in app/globals.css. */
export function LoadingDots() {
  return (
    <div className="dots" aria-hidden="true">
      {COLUMNS.map((count, column) => (
        <div key={count} style={{ "--i": column, "--n": count } as CSSProperties}>
          {Array.from({ length: count }, (_, k) => (
            <i key={k} style={{ "--k": k } as CSSProperties}>
              <b />
            </i>
          ))}
        </div>
      ))}
      <p className="count">Loading</p>
    </div>
  );
}
