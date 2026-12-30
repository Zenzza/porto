import type { Metadata } from "next";
import Link from "next/link";
import { FlatArtwork } from "@/components/FlatArtwork";
import { Roll } from "@/components/Roll";
import { SiteFooter } from "@/components/SiteFooter";
import { Tower } from "@/components/Tower";
import { PROFILE, PROJECTS, WORK_INTRO } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `Work | ${PROFILE.name}`,
  description: `Tiga desain aplikasi dan satu portal web oleh ${PROFILE.name}.`,
};

/** components/towerScene.js reads the position of the projects (`.job`) to turn the tower. */
export default function WorkPage() {
  const jobs = PROJECTS.map((project) => (
    <article className="job" key={project.slug}>
      <Link className="hit" href={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true" />
      <div className="txt over">
        <h2>{project.title}</h2>
        <p>{project.summary}</p>
        <dl>
          <dt>Role</dt>
          <dd>{project.role}</dd>
          <dt>Year</dt>
          <dd>{project.year}</dd>
          <dt>Tools</dt>
          <dd>{project.tools}</dd>
        </dl>
        <Link
          className="roll btn blue"
          href={`/work/${project.slug}`}
          aria-label={`Open case study: ${project.title}`}
        >
          <Roll>Open case study</Roll>
        </Link>
      </div>
      <FlatArtwork project={project} />
    </article>
  ));

  return (
    <>
      <main id="main-content" tabIndex={-1} className="paper tower-room">
        <Tower />
        <div className="work-first">
          <div className="work-head over">
            <h1 lang="en">Projects</h1>
            <p>{WORK_INTRO}</p>
          </div>
          {jobs[0]}
        </div>
        {jobs.slice(1)}
      </main>
      <SiteFooter />
    </>
  );
}
