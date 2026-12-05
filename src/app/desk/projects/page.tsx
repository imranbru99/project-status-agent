import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { liveFold } from "@/lib/report";

export default async function DeskProjectsPage() {
  await requireMember();
  const projects = await prisma.project.findMany({
    where: { archived: false },
    include: { owner: true, milestones: true },
    orderBy: { name: "asc" },
  });
  const today = new Date();
  return (
    <div className="stack">
      <p className="kicker">Projects</p>
      <h1>Everything still on the table.</h1>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Code</th>
            <th>Project</th>
            <th>Owner</th>
            <th>Done</th>
            <th>Overdue</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project) => {
            const fold = liveFold(project, today);
            return (
              <tr key={project.id} className={fold.overdueCount > 0 ? "late" : undefined}>
                <td className="mono">{project.code}</td>
                <td>
                  <Link href={`/desk/projects/${project.id}`}>{project.name}</Link>
                </td>
                <td>{project.owner.name}</td>
                <td>{fold.percent}%</td>
                <td>{fold.overdueCount}</td>
                <td>{project.noteUpdatedAt ? longDate(project.noteUpdatedAt) : "No date"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
