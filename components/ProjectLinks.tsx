import { Roll } from "@/components/Roll";
import type { Project } from "@/data/portfolio";

export function ProjectLinks({ links }: { links: Project["links"] }) {
  if (!links.length) {
    return null;
  }
  return (
    <div className="cta">
      {links.map((link) => (
        <a className="roll btn blue" key={link.href} href={link.href}>
          <Roll>{link.label}</Roll>
        </a>
      ))}
    </div>
  );
}
