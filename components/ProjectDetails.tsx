import { TextLists } from "@/components/TextLists";
import type { Project } from "@/data/portfolio";

/** The full text of a project, on its own page and in the dialog on Home. */
export function ProjectDetails({ project }: { project: Project }) {
  return (
    <>
      <div className="lists">
        <section>
          <h3 lang="en">Description</h3>
          {project.about.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
        <section>
          <h3 lang="en">Tech stack</h3>
          <dl className="stack">
            {project.stack.map(({ title, items }) => (
              <div key={title}>
                <dt lang="en">{title}</dt>
                {items.map((item) => (
                  <dd key={item}>{item}</dd>
                ))}
              </div>
            ))}
          </dl>
        </section>
      </div>
      <TextLists lists={project.lists} />
    </>
  );
}
