import type { StaticImageData } from "next/image";
import { SCREENS } from "@/components/screens";
import type { Project } from "@/data/portfolio";

/** The same case as in the 3D models (`device` in components/models.js), seen from the front. */
function Device({ screen, h, x, y }: { screen: StaticImageData; h: number; x: number; y: number }) {
  const wide = screen.width > screen.height;
  const w = (h * screen.width) / screen.height;
  const rim = 8;
  const bar = wide ? 26 : 0;
  // The rim is drawn over the picture, so it rounds the corners of the screen as well.
  return (
    <g transform={`translate(${x - w / 2} ${y - h / 2})`}>
      {wide && <rect x={-rim} y={-bar - rim} width={w + rim * 2} height={60} rx="12" fill="#111" />}
      {/* Not <image>, which loads at once: with 3D this drawing stays hidden. */}
      <foreignObject width={w} height={h}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small, and part of a drawing */}
        <img src={screen.src} alt="" loading="lazy" className="block size-full" />
      </foreignObject>
      <rect
        x={-rim / 2 + 1}
        y={-rim / 2 + 1}
        width={w + rim - 2}
        height={h + rim - 2}
        rx={wide ? 8 : 20}
        fill="none"
        stroke="#111"
        strokeWidth={rim}
      />
      {wide &&
        [0, 1, 2].map((i) => (
          <circle key={i} cx={8 + i * 16} cy={-bar / 2} r="4.5" fill="#F5F4F0" />
        ))}
    </g>
  );
}

/** The screens of a project without 3D, for browsers without WebGL. */
export function FlatArtwork({ project }: { project: Project }) {
  const [main, second, third] = SCREENS[project.slug];
  return (
    <svg
      className="flat"
      viewBox="100 60 600 480"
      role="img"
      aria-label={`Tampilan layar ${project.title}`}
    >
      {third ? (
        <>
          <Device screen={second} h={380} x={222} y={300} />
          <Device screen={third} h={380} x={578} y={300} />
          <Device screen={main} h={430} x={400} y={300} />
        </>
      ) : (
        <>
          <Device screen={main} h={310} x={372} y={300} />
          <Device screen={second} h={320} x={602} y={350} />
        </>
      )}
    </svg>
  );
}
