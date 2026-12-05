import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { utcDay } from "@/lib/report";

export default async function AdminOverduePage() {
  await requirePermission("projects.read");
  const rows = await prisma.milestone.findMany({
    where: { status: "open", dueOn: { lt: utcDay(new Date()) } },
    include: { project: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div className="stack">
      <p className="kicker">Overdue</p>
      <h1>{rows.length} open milestone{rows.length === 1 ? "" : "s"} before today.</h1>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Milestone</th>
            <th>Project</th>
            <th>Due</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr className="late" key={row.id}>
              <td>
                <Link href={`/admin/milestones/${row.id}`}>{row.title}</Link>
              </td>
              <td>
                <Link href={`/admin/projects/${row.projectId}`}>{row.project.name}</Link>
              </td>
              <td>{longDate(row.dueOn)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
