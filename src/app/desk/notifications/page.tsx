import Link from "next/link";
import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireMember } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { markAllRead, markNotificationRead } from "@/server/admin-actions";

export default async function DeskNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 40 });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <div className="spread">
        <h1>Notices</h1>
        <form action={markAllRead}>
          <Submit>Mark all read</Submit>
        </form>
      </div>
      {notes.length === 0 ? <p>No notices yet. A filed brief for a project you own will land here.</p> : null}
      {notes.map((note) => (
        <article className="sheet stack" key={note.id}>
          <p className="kicker">{note.read ? "Read" : "New"} · {dateTime(note.createdAt)}</p>
          <h3>{note.title}</h3>
          <p>{note.body}</p>
          <div className="row">
            {note.href ? <Link href={note.href}>Open</Link> : null}
            {note.read ? null : (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <Submit>Mark read</Submit>
              </form>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
