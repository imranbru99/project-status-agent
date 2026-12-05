import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { ProjectEditor } from "@/components/project-editor";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { isOverdue, liveFold } from "@/lib/report";
import { deleteProject, queueProjectReport, setMilestoneStatus } from "@/server/project-actions";

export default async function AdminProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.manage");
  const { id } = await params;
  const query = await searchParams;
  const [project, owners] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        milestones: { orderBy: { dueOn: "asc" } },
        reports: { orderBy: { createdAt: "desc" }, take: 5 },
      },
    }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  if (!project) notFound();
  const today = new Date();
  const fold = liveFold(project, today);
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">{project.code}</p>
      <h1>{project.name}</h1>
      <p className="brief">{fold.body}</p>
      <div className="row">
        <form action={queueProjectReport}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="returnTo" value={`/admin/projects/${project.id}`} />
          <Submit>Queue STATUS_REPORT</Submit>
        </form>
        <Link className="btn btn-ghost" href={`/admin/milestones/new?project=${project.id}`}>
          Add milestone
        </Link>
      </div>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Milestone</th>
            <th>Due</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {project.milestones.map((milestone) => {
            const late = isOverdue(milestone, today);
            return (
              <tr key={milestone.id} className={late ? "late" : undefined}>
                <td>
                  <Link href={`/admin/milestones/${milestone.id}`}>{milestone.title}</Link>
                </td>
                <td>{longDate(milestone.dueOn)}</td>
                <td>{late ? "Overdue" : milestone.status}</td>
                <td>
                  <form action={setMilestoneStatus}>
                    <input type="hidden" name="id" value={milestone.id} />
                    <input type="hidden" name="status" value={milestone.status === "done" ? "open" : "done"} />
                    <input type="hidden" name="returnTo" value={`/admin/projects/${project.id}`} />
                    <Submit>{milestone.status === "done" ? "Reopen" : "Mark done"}</Submit>
                  </form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h2>Edit the sheet</h2>
      <ProjectEditor project={project} owners={owners} />
      <h2>Recent briefs</h2>
      <ul>
        {project.reports.map((report) => (
          <li key={report.id}>
            <Link href={`/admin/reports/${report.id}`}>
              {longDate(report.weekStart)} · {report.percentDone}% · {report.overdueCount} overdue
            </Link>
          </li>
        ))}
      </ul>
      <form className="sheet fields" action={deleteProject}>
        <h3>Remove this project</h3>
        <p>Type {project.code} to delete the project, its milestones, and its briefs.</p>
        <input type="hidden" name="id" value={project.id} />
        <label>
          Confirm code
          <input name="confirm" />
        </label>
        <Submit>Delete project</Submit>
      </form>
    </div>
  );
}
