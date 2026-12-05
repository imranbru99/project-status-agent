import Link from "next/link";
import { Flash } from "@/components/flash";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { liveFold } from "@/lib/report";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.read");
  const query = await searchParams;
  const projects = await prisma.project.findMany({
    include: { owner: true, milestones: true },
    orderBy: { code: "asc" },
  });
  const today = new Date();
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <div className="spread">
        <div>
          <p className="kicker">Projects</p>
          <h1>The table</h1>
        </div>
        <div className="row">
          <Link className="btn" href="/admin/projects/new">
            New project
          </Link>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="btn btn-ghost" href="/admin/projects/export">
            Download CSV
          </a>
        </div>
      </div>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Code</th>
            <th>Project</th>
            <th>Owner</th>
            <th>Done</th>
            <th>Overdue</th>
            <th>State</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const fold = liveFold(project, today);
            return (
              <tr key={project.id} className={fold.overdueCount > 0 ? "late" : undefined}>
                <td className="mono">{project.code}</td>
                <td>
                  <Link href={`/admin/projects/${project.id}`}>{project.name}</Link>
                </td>
                <td>{project.owner.name}</td>
                <td>{fold.percent}%</td>
                <td>{fold.overdueCount}</td>
                <td>{project.archived ? "Archived" : "Open"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
