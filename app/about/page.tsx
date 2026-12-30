import type { Metadata } from "next";
import { Lanyard } from "@/components/Lanyard";
import { Roll } from "@/components/Roll";
import { SectionLink } from "@/components/SectionLink";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillIcon } from "@/components/SkillIcon";
import { Sorter } from "@/components/Sorter";
import { TextLists } from "@/components/TextLists";
import { ABOUT, PROFILE, type Entry, type Skill } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `About | ${PROFILE.name}`,
  description: `${PROFILE.name}, ${PROFILE.role}. ${ABOUT.story[0].replaceAll("*", "")}`,
};

interface EntriesProps {
  title: string;
  items: Entry[];
  /** Hangs the entries on a line that fills up while the page scrolls. */
  timeline?: boolean;
}

/** One block per entry. They stand up while the page scrolls (globals.css, "stand"). */
function Entries({ title, items, timeline }: EntriesProps) {
  if (items.length === 0) {
    return null;
  }
  return (
    <section className="entries" aria-label={title}>
      <h2>{title}</h2>
      <ol className={timeline ? "timeline" : undefined}>
        {items.map((item) => (
          <li key={item.title + item.period}>
            {timeline ? <p className="when">{item.period}</p> : null}
            <div className="plate">
              <h3>{item.title}</h3>
              {timeline ? null : <p className="when">{item.period}</p>}
              <p className="place">{item.place}</p>
              <p>{item.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Blocks to pick an area from. Radio buttons, so it needs no script and the arrow keys work. */
function Skills({ items }: { items: Skill[] }) {
  return (
    <fieldset className="areas" aria-labelledby="skills-heading">
      {items.map(({ title, icon, text, does, tools }, i) => (
        <div key={title} className="area">
          <label>
            <input type="radio" name="area" defaultChecked={i === 0} />
            <span className="plate">
              <SkillIcon rows={icon} />
              {title}
            </span>
          </label>
          <section aria-label={title}>
            <div className="plate">
              <h3>{text}</h3>
              <ul>
                {does.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <dl>
                {tools.map((group) => (
                  <div key={group.title}>
                    <dt>{group.title}</dt>
                    {group.items.map((tool) => (
                      <dd key={tool}>{tool}</dd>
                    ))}
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </div>
      ))}
    </fieldset>
  );
}

export default function AboutPage() {
  return (
    <>
      <main id="main-content" tabIndex={-1} className="cobalt">
        <div className="hero low">
          <Lanyard />
          <div className="bio plate">
            <h1>{PROFILE.name}</h1>
            <p className="role">{PROFILE.role}</p>
            {ABOUT.story.map((text) => (
              <p key={text}>
                {text.split("*").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}
              </p>
            ))}
            <dl>
              <div>
                <dt>Based in</dt>
                <dd>{PROFILE.location}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a className="link" href={`mailto:${PROFILE.email}`}>
                    {PROFILE.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Profiles</dt>
                <dd>
                  {PROFILE.socials.map((social) => (
                    <a key={social.label} className="link" href={social.href}>
                      {social.label}
                    </a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <Sorter title="Dari angka menjadi layar" steps={ABOUT.steps} />
        <Entries title="Experience" items={ABOUT.experience} timeline />
        <Entries title="Education" items={ABOUT.education} />
        <div className="skills">
          <h2 id="skills-heading">Skills and expertise</h2>
          <Skills items={ABOUT.skills} />
          <TextLists lists={ABOUT.more.filter((list) => list.items.length > 0)} />
          <div className="cta">
            <SectionLink className="roll btn" href="/work">
              <Roll>See Projects</Roll>
            </SectionLink>
            <SectionLink className="link roll" href="/contact">
              <Roll>Get in touch</Roll>
            </SectionLink>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
