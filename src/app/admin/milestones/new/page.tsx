import { Flash } from "@/components/flash";
import { MilestoneEditor } from "@/components/milestone-editor";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";

export default async function NewMilestonePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("milestones.manage");
  const query = await searchParams;
  const projects = await prisma.project.findMany({ orderBy: { code: "asc" }, select: { id: true, name: true, code: true } });
  return (
    <div className="stack">
      <Flash error={readParam(query.error)} />
      <p className="kicker">New milestone</p>
      <h1>Add a date to a project.</h1>
      <MilestoneEditor projects={projects} projectId={readParam(query.project)} />
    </div>
  );
}
