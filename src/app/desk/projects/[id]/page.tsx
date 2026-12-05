import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireMember } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { isOverdue, liveFold } from "@/lib/report";
import { saveWeeklyNote } from "@/server/project-actions";

export const metadata: Metadata = { title: "Project" };

export default async function DeskProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const { id } = await params;
  const query = await searchParams;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      owner: true,
      milestones: { orderBy: { dueOn: "asc" } },
      reports: { orderBy: { createdAt: "desc" }, take: 3 },
    },
  });
  if (!project || project.archived) notFound();
  const today = new Date();
  const fold = liveFold(project, today);
  const owns = project.ownerId === user.id;
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">{project.code} · {project.clientName || "Internal"}</p>
      <h1>{project.name}</h1>
      <p>{project.summary}</p>
      <p className="brief">{fold.body}</p>
      <p className="meta">Owner {project.owner.name}</p>
      <h2>Milestones</h2>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Title</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {project.milestones.map((milestone) => {
            const late = isOverdue(milestone, today);
            return (
              <tr key={milestone.id} className={late ? "late" : undefined}>
                <td>
                  {milestone.title}
                  {milestone.detail ? <div className="meta">{milestone.detail}</div> : null}
                </td>
                <td>{longDate(milestone.dueOn)}</td>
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
      <h2>Weekly note</h2>
      {owns ? (
        <form className="fields" action={saveWeeklyNote}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="returnTo" value={`/desk/projects/${project.id}`} />
          <label>
            Latest note
            <textarea name="weeklyNote" defaultValue={project.weeklyNote} />
          </label>
          <Submit>Save note</Submit>
        </form>
      ) : (
        <p>{project.weeklyNote || "No weekly note is on file."}</p>
      )}
      <h2>Filed briefs</h2>
      {project.reports.length === 0 ? <p>No brief has been filed yet.</p> : null}
      <ul className="stack">
        {project.reports.map((report) => (
          <li key={report.id}>
            <Link href={`/desk/reports/${report.id}`}>Week of {longDate(report.weekStart)}</Link>
            <span className="meta"> · {report.percentDone}% · {report.overdueCount} overdue</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
