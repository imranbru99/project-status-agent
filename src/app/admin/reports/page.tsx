import Link from "next/link";
import { requirePermission } from "@/lib/auth";
import { dateTime, longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminReportsPage() {
  await requirePermission("projects.read");
  const reports = await prisma.statusReport.findMany({
    include: { project: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="stack">
      <p className="kicker">Briefs</p>
      <h1>Filed status reports.</h1>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Filed</th>
            <th>Week</th>
            <th>Project</th>
            <th>Done</th>
            <th>Overdue</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id}>
              <td>{dateTime(report.createdAt)}</td>
              <td>
                <Link href={`/admin/reports/${report.id}`}>{longDate(report.weekStart)}</Link>
              </td>
              <td>{report.project.code}</td>
              <td>{report.percentDone}%</td>
              <td>{report.overdueCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
