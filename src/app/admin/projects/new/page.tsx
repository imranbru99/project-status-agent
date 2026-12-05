import { Flash } from "@/components/flash";
import { ProjectEditor } from "@/components/project-editor";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.manage");
  const query = await searchParams;
  const owners = await prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">New project</p>
      <h1>Place a sheet on the table.</h1>
      <ProjectEditor owners={owners} />
    </div>
  );
}
