import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { isOverdue } from "@/lib/report";

export default async function AdminMilestonesPage() {
  await requirePermission("milestones.manage");
  const today = new Date();
  const rows = await prisma.milestone.findMany({ include: { project: true }, orderBy: { dueOn: "asc" } });
  return (
    <div className="stack">
      <div className="spread">
        <div>
          <p className="kicker">Milestones</p>
          <h1>Done or open.</h1>
        </div>
        <Link className="btn" href="/admin/milestones/new">
          New milestone
        </Link>
      </div>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Title</th>
            <th>Project</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const late = isOverdue(row, today);
            return (
              <tr key={row.id} className={late ? "late" : undefined}>
                <td>
                  <Link href={`/admin/milestones/${row.id}`}>{row.title}</Link>
                </td>
                <td>{row.project.code}</td>
                <td>{longDate(row.dueOn)}</td>
                <td>{late ? "Overdue" : row.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
