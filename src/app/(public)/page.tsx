import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { prisma } from "@/lib/prisma";
import { projectInclude } from "@/lib/projects";
import { liveFold } from "@/lib/report";

export default async function HomePage() {
  const [projects, quotes] = await Promise.all([
    prisma.project.findMany({ where: { archived: false }, include: projectInclude, orderBy: { code: "asc" } }),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 2 }),
  ]);
  const today = new Date();
  return (
    <>
      <section className="wrap hero stack">
        <p className="kicker">Weekly project briefs</p>
        <h1>Fold the week into one green brief.</h1>
        <p className="lede">
          Each project carries milestones marked done or open, plus a weekly note. The report generator writes the percent
          done, the overdue count, and that note. It is a status desk, not a meeting-action list.
        </p>
        <div className="row">
          <Link className="btn" href="/samples">
            Read a brief
          </Link>
          <Link className="btn btn-ghost" href="/method">
            How the count works
          </Link>
        </div>
      </section>
      <section className="wrap section stack">
        <div className="spread">
          <h2>On the table</h2>
          <Link href="/features">What the fold includes</Link>
        </div>
        {projects.length === 0 ? (
          <p>The studio table is empty until projects are seeded or created.</p>
        ) : (
          <div className="cards">
            {projects.map((project) => {
              const fold = liveFold(project, today);
              return (
                <ProjectCard
                  key={project.id}
                  href="/samples"
                  code={project.code}
                  name={project.name}
                  client={project.clientName}
                  owner={project.owner.name}
                  percent={fold.percent}
                  overdue={fold.overdueCount}
                  body={fold.body}
                />
              );
            })}
          </div>
        )}
      </section>
      <section className="wrap section">
        <div className="cards">
          {quotes.map((quote) => (
            <blockquote className="sheet" key={quote.id}>
              <p className="quote">{quote.quote}</p>
              <p className="meta">
                {quote.name}, {quote.role}, {quote.company}
              </p>
            </blockquote>
          ))}
          <article className="sheet stack">
            <p className="kicker">The job</p>
            <h3>STATUS_REPORT</h3>
            <p>
              When reportEnabled is on, the job files a StatusReport for each open project. When the flag is off, the job
              finishes and leaves existing briefs alone.
            </p>
            <Link href="/cadence">See the weekly cadence</Link>
          </article>
        </div>
      </section>
    </>
  );
}
