import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Address } from "@/components/Address";
import { SkillIcon } from "@/components/SkillIcon";
import { PROJECTS } from "@/data/portfolio";

/** A block that has fallen over. It stands up again while "Try again" is pointed at. */
function Fallen({ tilt, children }: { tilt: number; children: ReactNode }) {
  return (
    <div className="fallen" style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
      <span className="plate">{children}</span>
    </div>
  );
}

function Leaf({ href, face, children }: { href: string; face?: string; children: ReactNode }) {
  return (
    <Link
      className="leaf plate"
      href={href}
      style={{ "--c": face ?? "var(--paper)" } as CSSProperties}
    >
      <b>{children}</b> <span>{href}</span>
    </Link>
  );
}

/** 404: every page there is, and an empty place for the address that was asked for. */
export function SiteMap() {
  return (
    <nav className="sitemap" aria-label="Site map" lang="en">
      <Leaf href="/">Home</Leaf>
      <ul>
        <li className="hole" lang="id">
          <strong>404</strong>
          <p>
            <b>
              <Address unknown="Alamat yang Anda buka" />
            </b>
            Tidak ada di situs ini
          </p>
        </li>
        <li>
          <Leaf href="/about" face="var(--sky)">
            About
          </Leaf>
        </li>
        <li>
          <Leaf href="/work" face="var(--tomato)">
            Work
          </Leaf>
          <ul className="pair">
            {PROJECTS.map(({ slug, word }) => (
              <li key={slug}>
                <Leaf href={`/work/${slug}`} face="var(--tomato)">
                  {word}
                </Leaf>
              </li>
            ))}
          </ul>
        </li>
        <li>
          <Leaf href="/contact">Contact</Leaf>
        </li>
      </ul>
    </nav>
  );
}

/** 400: the part of the address that can be read, then the part that broke off. */
export function BrokenAddress() {
  return (
    <dl className="cut">
      <div>
        <dt>Terbaca</dt>
        <dd className="plate">
          <span>
            <Address part="readable" unknown="Awal alamatnya" />
          </span>
        </dd>
      </div>
      <div>
        <dt>Rusak</dt>
        <dd>
          <Fallen tilt={34}>
            <span>
              <Address part="broken" unknown="Sisanya" />
            </span>
          </Fallen>
        </dd>
      </div>
      <div>
        <dt>Error</dt>
        <dd className="hole">
          <strong>400</strong>
        </dd>
      </div>
    </dl>
  );
}

// The width, depth and thickness of a layer, and how far a step along it goes sideways and down.
const [W, D, H] = [260, 170, 14];
const [X, Y] = [0.87, 0.35];
/** Lays what is drawn flat, from 0 0 to W D, on top of a layer. */
const LYING = `matrix(${X} ${Y} ${-X} ${Y} 0 0)`;

function Layer({ level, face, children }: { level: number; face: string; children: ReactNode }) {
  return (
    <g transform={`translate(0 ${level * 115})`} style={{ "--face": face } as CSSProperties}>
      <rect
        className="dark"
        transform={`matrix(${X} ${Y} 0 1 ${-X * D} ${Y * D})`}
        width={W}
        height={H}
      />
      <rect
        className="dim"
        transform={`matrix(${-X} ${Y} 0 1 ${X * W} ${Y * W})`}
        width={D}
        height={H}
      />
      <g transform={LYING}>
        <rect width={W} height={D} />
        {children}
      </g>
    </g>
  );
}

function LayerName({ top, ok, children }: { top: string; ok: boolean; children: string }) {
  return (
    <div className={ok ? undefined : "gone"} style={{ top }}>
      <b>{children}</b>
      <span>
        <SkillIcon
          rows={
            ok
              ? ["....#", "...##", "#.##.", "###..", ".#..."]
              : ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"]
          }
        />
        {ok ? "Tetap ada" : "Gagal dibuka"}
      </span>
    </div>
  );
}

/** 500 of one page: the page in its layers, as on Home. Only the middle one is out of its place. */
export function BrokenPage() {
  return (
    <div
      className="layers"
      role="img"
      aria-label="Error 500: navbar dan footer tetap ada, isi halamannya gagal dibuka."
    >
      <svg viewBox="-255 -2 482 398">
        <Layer level={2} face="var(--sky)">
          <rect className="ink" y={D - 58} width={W} height={58} />
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              style={{ "--face": "var(--paper)" } as CSSProperties}
              x={16 + i * 80}
              y={D - 38}
              width={56}
              height={9}
            />
          ))}
        </Layer>
        <g transform="translate(0 115)">
          <rect className="place" transform={LYING} width={W} height={D} />
        </g>
        <g className="out">
          <Layer level={1} face="var(--tomato)">
            <text x={W / 2} y={D / 2 + 44} textAnchor="middle">
              500
            </text>
          </Layer>
        </g>
        <Layer level={0} face="var(--paper)">
          {["paper", "paper", "sky", "tomato", "paper"].map((color, i) => (
            <g key={i} transform={`translate(${42 + i * 36} 0)`}>
              <rect className="ink" width={32} height={46} />
              <rect
                className="dim"
                style={{ "--face": `var(--${color})` } as CSSProperties}
                y={36}
                width={32}
                height={10}
              />
            </g>
          ))}
        </Layer>
      </svg>
      <div>
        <LayerName top="25%" ok>
          Navbar
        </LayerName>
        <LayerName top="52%" ok={false}>
          Isi halaman
        </LayerName>
        <LayerName top="83%" ok>
          Footer
        </LayerName>
      </div>
    </div>
  );
}

/** 500 of the whole site: the visitor's side is fine, the line stops before this site. */
export function BrokenSite() {
  return (
    <div
      className="line"
      role="img"
      aria-label="Error 500: tidak ada masalah di sisi Anda, situs ini yang gagal dimuat."
    >
      <div>
        <span className="plate">
          <SkillIcon rows={["....#", "...##", "#.##.", "###..", ".#..."]} />
        </span>
        <b>Anda</b>
        <span>Tidak ada masalah</span>
      </div>
      <i />
      <div>
        <Fallen tilt={46}>500</Fallen>
        <b>Situs ini</b>
        <span>Gagal dimuat</span>
      </div>
    </div>
  );
}
