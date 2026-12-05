import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { utcDay } from "@/lib/report";

export default async function DeskOverduePage() {
  await requireMember();
  const rows = await prisma.milestone.findMany({
    where: { status: "open", dueOn: { lt: utcDay(new Date()) }, project: { archived: false } },
    include: { project: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div className="stack">
      <p className="kicker">Overdue</p>
      <h1>{rows.length === 0 ? "Nothing open is past its date." : `${rows.length} open milestone${rows.length === 1 ? "" : "s"} past due.`}</h1>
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
            <tr key={row.id} className="late">
              <td>{row.title}</td>
              <td>
                <Link href={`/desk/projects/${row.projectId}`}>{row.project.name}</Link>
              </td>
              <td>{longDate(row.dueOn)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
