import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function DeskReportsPage() {
  await requireMember();
  const reports = await prisma.statusReport.findMany({
    include: { project: true },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <div className="stack">
      <p className="kicker">Filed briefs</p>
      <h1>What the generator already wrote.</h1>
      {reports.length === 0 ? <p>No brief has been filed.</p> : null}
      <table className="gridtable">
        <thead>
          <tr>
            <th>Week</th>
            <th>Project</th>
            <th>Done</th>
            <th>Overdue</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((report) => (
            <tr key={report.id}>
              <td>
                <Link href={`/desk/reports/${report.id}`}>{longDate(report.weekStart)}</Link>
              </td>
              <td>{report.project.name}</td>
              <td>{report.percentDone}%</td>
              <td>{report.overdueCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
