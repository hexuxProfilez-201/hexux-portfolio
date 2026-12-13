import { Section } from "@/components/layout/section";
import { projects } from "@/data/projects";

export function Projects() {
  return (
    <Section
      id="projects"
      title="Featured lab and engineering projects"
      description="Infrastructure labs and a hardware build, documented as I work through the TKJ curriculum."
    >
      <ul className="grid gap-4 lg:grid-cols-2">
        {projects.map((project) => (
          <li key={project.id}>
            <article className="glass flex h-full flex-col rounded-[1.75rem] p-6 sm:p-7">
              <p className="text-sm text-muted-foreground">{project.kind}</p>
              <h3 className="mt-1 text-balance">{project.title}</h3>
              <p className="mt-3 leading-relaxed text-muted-foreground">{project.summary}</p>

              {project.diagram && (
                <pre className="mt-5 overflow-x-auto rounded-2xl bg-foreground/[0.05] p-4 font-mono text-xs leading-5 ring-1 ring-inset ring-border/60">
                  {project.diagram}
                </pre>
              )}
              {project.artifact && (
                <p className="mt-5 w-fit rounded-xl bg-foreground/[0.05] px-3 py-2 font-mono text-sm ring-1 ring-inset ring-border/60">
                  <span className="text-primary">$</span> python3 {project.artifact}
                </p>
              )}

              <ul className="mt-auto flex flex-wrap gap-2 pt-6" aria-label="Technologies">
                {project.tags.map((tag) => (
                  <li key={tag} className="rounded-pill bg-foreground/[0.06] px-3 py-1 font-mono text-xs text-muted-foreground">
                    {tag}
                  </li>
                ))}
              </ul>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}
