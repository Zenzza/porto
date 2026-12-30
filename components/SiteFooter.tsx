import type { CSSProperties } from "react";
import { BackToTop } from "@/components/BackToTop";
import { Roll } from "@/components/Roll";
import { SectionLink } from "@/components/SectionLink";
import { PROFILE } from "@/data/portfolio";

const MENU = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/about", face: "var(--sky)" },
  { label: "Work", href: "/work", face: "var(--tomato)" },
  { label: "Contact", href: "/contact" },
];

function RollLink({ label, href, face }: { label: string; href: string; face?: string }) {
  const Tag = href.startsWith("/") ? SectionLink : "a";
  return (
    <Tag className="roll" href={href} style={face ? ({ "--c": face } as CSSProperties) : undefined}>
      <Roll>{label}</Roll>
    </Tag>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot over" lang="en">
      <div className="mail">
        <h2>Email</h2>
        <a className="address" href={`mailto:${PROFILE.email}`}>
          {PROFILE.email}
        </a>
      </div>
      <nav aria-label="Socials">
        <h2>Socials</h2>
        <ul>
          {PROFILE.socials.map((social, i) => (
            <li key={social.label}>
              <RollLink {...social} face={i ? undefined : "var(--sky)"} />
            </li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Footer menu">
        <h2>Menu</h2>
        <ul>
          {MENU.map((item) => (
            <li key={item.label}>
              <RollLink {...item} />
            </li>
          ))}
        </ul>
      </nav>
      <div className="base">
        <svg aria-hidden="true">
          <use href="#jv" />
        </svg>
        <span>© 2026 {PROFILE.name}</span>
        <BackToTop />
      </div>
    </footer>
  );
}
