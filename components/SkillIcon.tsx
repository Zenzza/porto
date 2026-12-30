/** Drawn in the dots of the logo and the charts: "#" is a dot, "o" a red one, "." none. */
export function SkillIcon({ rows }: { rows: string[] }) {
  return (
    <svg className="skill-icon" viewBox="0 0 5 5" aria-hidden="true">
      {rows.flatMap((row, y) =>
        [...row].map((dot, x) =>
          dot === "." ? null : (
            <rect key={`${x} ${y}`} className={dot === "o" ? "red" : undefined} {...{ x, y }} />
          ),
        ),
      )}
    </svg>
  );
}
