import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { isOverdue } from "@/lib/report";

export default async function DeskMilestonesPage() {
  await requireMember();
  const today = new Date();
  const milestones = await prisma.milestone.findMany({
    where: { project: { archived: false } },
    include: { project: true },
    orderBy: { dueOn: "asc" },
  });
  return (
    <div className="stack">
      <p className="kicker">Milestones</p>
      <h1>Done and open, in date order.</h1>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Milestone</th>
            <th>Project</th>
            <th>Due</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {milestones.map((milestone) => {
            const late = isOverdue(milestone, today);
            return (
              <tr key={milestone.id} className={late ? "late" : undefined}>
                <td>{milestone.title}</td>
                <td>
                  <Link href={`/desk/projects/${milestone.projectId}`}>{milestone.project.code}</Link>
                </td>
                <td>{longDate(milestone.dueOn)}</td>
                <td>{late ? "Overdue" : milestone.status}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
