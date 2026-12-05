import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { MilestoneEditor } from "@/components/milestone-editor";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteMilestone } from "@/server/project-actions";

export default async function EditMilestonePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("milestones.manage");
  const { id } = await params;
  const query = await searchParams;
  const [milestone, projects] = await Promise.all([
    prisma.milestone.findUnique({ where: { id } }),
    prisma.project.findMany({ orderBy: { code: "asc" }, select: { id: true, name: true, code: true } }),
  ]);
  if (!milestone) notFound();
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Milestone</p>
      <h1>{milestone.title}</h1>
      <MilestoneEditor milestone={milestone} projects={projects} />
      <form action={deleteMilestone}>
        <input type="hidden" name="id" value={milestone.id} />
        <Submit>Delete milestone</Submit>
      </form>
    </div>
  );
}
