import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStage } from "@/components/CaseStage";
import { FlatArtwork } from "@/components/FlatArtwork";
import { ProjectDetails } from "@/components/ProjectDetails";
import { ProjectLinks } from "@/components/ProjectLinks";
import { ShowMore } from "@/components/ShowMore";
import { SiteFooter } from "@/components/SiteFooter";
import { PROFILE, PROJECTS, getAdjacentProjects, getProjectBySlug } from "@/data/portfolio";

// Every slug is prerendered from local data, so there is no slow load to show a placeholder for.
export const instant = false;
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) {
    return {
      title: `Proyek tidak ditemukan | ${PROFILE.name}`,
    };
  }
  return {
    title: `${project.title} | ${PROFILE.name}`,
    description: project.summary,
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  const adjacent = getAdjacentProjects(slug);

  if (!project || !adjacent) {
    notFound();
  }

  return (
    <>
      <main id="main-content" tabIndex={-1} className="paper">
        <div className="job case">
          <CaseStage slug={project.slug} title={project.title} />
          <div className="txt over">
            <Link className="link" href="/work">
              All projects
            </Link>
            <h1>{project.title}</h1>
            <p>{project.summary}</p>
            <dl>
              <dt>Role</dt>
              <dd>{project.role}</dd>
              <dt>Year</dt>
              <dd>{project.year}</dd>
            </dl>
            <ProjectLinks links={project.links} />
          </div>
          <FlatArtwork project={project} />
          <ShowMore href="#details" />
        </div>
        <section className="details" id="details" tabIndex={-1} aria-labelledby="details-heading">
          <h2 className="sr-only" id="details-heading">
            Tentang proyek ini
          </h2>
          <ProjectDetails project={project} />
          <nav aria-label="Other projects">
            <Link className="link" href={`/work/${adjacent.prev.slug}`}>
              Previous: {adjacent.prev.title}
            </Link>
            <Link className="link" href={`/work/${adjacent.next.slug}`}>
              Next: {adjacent.next.title}
            </Link>
          </nav>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
