import Link from "next/link";
import { ProjectCard } from "@/components/project-card";
import { requireMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectInclude } from "@/lib/projects";
import { liveFold, utcDay } from "@/lib/report";

export default async function DeskHome() {
  const user = await requireMember();
  const today = new Date();
  const [projects, unread, owned] = await Promise.all([
    prisma.project.findMany({ where: { archived: false }, include: projectInclude, orderBy: { code: "asc" } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    prisma.project.count({ where: { ownerId: user.id, archived: false } }),
  ]);
  const overdue = projects.reduce(
    (sum, project) => sum + project.milestones.filter((milestone) => milestone.status === "open" && milestone.dueOn < utcDay(today)).length,
    0,
  );
  return (
    <div className="stack">
      <p className="kicker">Reading desk</p>
      <h1>Good week, {user.name.split(" ")[0]}.</h1>
      <div className="stats">
        <article>
          <strong>{projects.length}</strong>Open projects
        </article>
        <article>
          <strong>{overdue}</strong>Overdue milestones
        </article>
        <article>
          <strong>{owned}</strong>Notes you can edit
        </article>
        <article>
          <strong>{unread}</strong>
          <Link href="/desk/notifications">Unread notices</Link>
        </article>
      </div>
      <div className="cards">
        {projects.map((project) => {
          const fold = liveFold(project, today);
          return (
            <ProjectCard
              key={project.id}
              href={`/desk/projects/${project.id}`}
              code={project.code}
              name={project.name}
              client={project.clientName}
              owner={project.owner.name}
              percent={fold.percent}
              overdue={fold.overdueCount}
              body={fold.body}
            />
          );
        })}
      </div>
    </div>
  );
}
