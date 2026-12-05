import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { projectInclude } from "@/lib/projects";
import { isOverdue, liveFold } from "@/lib/report";

export const metadata: Metadata = { title: "Samples" };

export default async function SamplesPage() {
  const projects = await prisma.project.findMany({ include: projectInclude, orderBy: { code: "asc" } });
  const today = new Date();
  return (
    <section className="wrap section stack">
      <p className="kicker">Worked examples</p>
      <h1>Two projects. One of them is late.</h1>
      <p className="lede">
        River Kiln Studio stays inside its dates. Cedar Annex has an open milestone before today. Both briefs below are
        computed from the live rows, using the same generator the job writes.
      </p>
      {projects.map((project) => {
        const fold = liveFold(project, today);
        return (
          <article className="stack" key={project.id}>
            <ProjectCard
              href="/method"
              code={project.code}
              name={project.name}
              client={project.clientName}
              owner={project.owner.name}
              percent={fold.percent}
              overdue={fold.overdueCount}
              body={fold.body}
            />
            <table className="gridtable">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {project.milestones.map((milestone) => {
                  const late = isOverdue(milestone, today);
                  return (
                    <tr key={milestone.id} className={late ? "late" : undefined}>
                      <td>{milestone.title}</td>
                      <td>{dateTime(milestone.dueOn).replace(/,.*/, "")}</td>
                      <td>
                        <span className={`pill ${milestone.status === "done" ? "done" : late ? "late" : ""}`}>
                          {late ? "Overdue" : milestone.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {project.reports[0] ? (
              <p className="meta">Last filed brief: {project.reports[0].body}</p>
            ) : (
              <p className="meta">No brief has been filed for this project yet.</p>
            )}
          </article>
        );
      })}
    </section>
  );
}
