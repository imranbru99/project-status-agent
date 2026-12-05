import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireMember } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { saveWeeklyNote } from "@/server/project-actions";

export default async function DeskNotesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const query = await searchParams;
  const projects = await prisma.project.findMany({
    where: { ownerId: user.id, archived: false },
    orderBy: { name: "asc" },
  });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Weekly notes</p>
      <h1>Notes on work you own.</h1>
      {projects.length === 0 ? <p>You do not own an open project, so there is no note to edit.</p> : null}
      {projects.map((project) => (
        <form className="sheet fields" action={saveWeeklyNote} key={project.id}>
          <input type="hidden" name="id" value={project.id} />
          <input type="hidden" name="returnTo" value="/desk/notes" />
          <h3>
            {project.code} · {project.name}
          </h3>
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
