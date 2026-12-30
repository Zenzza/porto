import { Fragment } from "react";
import { FlatArtwork } from "@/components/FlatArtwork";
import { Lanyard } from "@/components/Lanyard";
import { LoadingDots } from "@/components/LoadingDots";
import { ProjectDetails } from "@/components/ProjectDetails";
import { ProjectLinks } from "@/components/ProjectLinks";
import { Roll } from "@/components/Roll";
import { SectionLink } from "@/components/SectionLink";
import { Sheet } from "@/components/Sheet";
import { SiteFooter } from "@/components/SiteFooter";
import { SkillIcon } from "@/components/SkillIcon";
import { Stage } from "@/components/Stage";
import { Statement } from "@/components/Statement";
import { ABOUT, PROFILE, PROJECTS, WORK_INTRO } from "@/data/portfolio";

/**
 * components/scene.js reads the position of these sections to pose the 3D,
 * so keep their ids and class names in step with it.
 */
export default function HomePage() {
  const jobs = PROJECTS.map((project) => (
    <article className="job" key={project.slug}>
      <div className="txt over">
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <dl>
          <dt>Role</dt>
          <dd>{project.role}</dd>
          <dt>Year</dt>
          <dd>{project.year}</dd>
          <dt>Tools</dt>
          <dd>{project.tools}</dd>
        </dl>
        <Sheet
          className="roll btn blue"
          label="Open case study"
          title={project.title}
          href={`/work/${project.slug}`}
        >
          <h2>{project.title}</h2>
          <p>{project.summary}</p>
          <ProjectDetails project={project} />
          <ProjectLinks links={project.links} />
        </Sheet>
      </div>
      <FlatArtwork project={project} />
    </article>
  ));

  return (
    <>
      <LoadingDots />
      <main id="main-content" tabIndex={-1}>
        <Stage />

        <section className="cobalt" id="top" tabIndex={-1} aria-labelledby="hero-heading">
          <div className="hero">
            <h1 id="hero-heading">
              {PROFILE.name.split(" ").map((part) => (
                <Fragment key={part}>
                  <span>{part}</span>{" "}
                </Fragment>
              ))}
            </h1>
            <Lanyard />
            <div className="row over">
              <div className="craft">
                <p className="role">{PROFILE.role}</p>
                <ul aria-label="Skills">
                  {ABOUT.skills.map(({ title, icon }) => (
                    <li key={title}>
                      <SkillIcon rows={icon} />
                      {title}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cta">
                <SectionLink className="roll btn" href="/#work">
                  <Roll>See Projects</Roll>
                </SectionLink>
                <SectionLink className="link roll" href="/#contact">
                  <Roll>Get in touch</Roll>
                </SectionLink>
              </div>
            </div>
          </div>

          <section className="about" id="about" tabIndex={-1} aria-labelledby="about-heading">
            <div className="pin over">
              <h2 className="sr-only" id="about-heading">
                Tentang saya
              </h2>
              <Statement text={PROFILE.statement} />
              <SectionLink className="link roll" href="/about">
                <Roll>More about me</Roll>
              </SectionLink>
            </div>
          </section>
        </section>

        <section className="paper" id="work" tabIndex={-1} aria-labelledby="work-heading">
          <div className="work-first">
            <div className="work-head over">
              <h2 id="work-heading" lang="en">
                Projects
              </h2>
              <p>{WORK_INTRO}</p>
            </div>
            {jobs[0]}
          </div>
          {jobs.slice(1)}
          <div className="tail" />
        </section>

        <section className="cobalt" id="contact" tabIndex={-1} aria-labelledby="contact-heading">
          <div className="contact">
            <div className="room over">
              <div className="ask" lang="en">
                <h2 id="contact-heading">Bring it while it’s still messy</h2>
                <p>
                  Send a spreadsheet, a design, or just your question. I do UI/UX design and data
                  analysis.
                </p>
                <div className="cta">
                  <a className="roll btn" href={`mailto:${PROFILE.email}`}>
                    <Roll>Email me</Roll>
                  </a>
                  <SectionLink className="link roll" href="/contact">
                    <Roll>Pick a starting point</Roll>
                  </SectionLink>
                </div>
              </div>
              <div className="pit">
                {/* The 3D letters stand on top of this text. "Email me" is the same link for the
                    keyboard and for screen readers. */}
                <a
                  className="word"
                  href={`mailto:${PROFILE.email}`}
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <span>Let’s</span> <span>talk</span>
                </a>
              </div>
            </div>
          </div>
          <SiteFooter />
        </section>
      </main>
    </>
  );
}
