import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { saveWeeklyNote } from "@/server/project-actions";

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("projects.manage");
  const query = await searchParams;
  const projects = await prisma.project.findMany({ orderBy: { code: "asc" }, include: { owner: true } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Weekly notes</p>
      <h1>The sentence the next brief will quote.</h1>
      {projects.map((project) => (
        <form className="sheet fields" action={saveWeeklyNote} key={project.id}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="returnTo" value="/admin/notes" />
          <h3>
            {project.code} · {project.name}
          </h3>
          <p className="meta">Owner {project.owner.name}</p>
          <label>
            Weekly note
            <textarea name="weeklyNote" defaultValue={project.weeklyNote} />
          </label>
          <Submit>Save note</Submit>
        </form>
      ))}
    </div>
  );
}
