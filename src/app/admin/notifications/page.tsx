import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireDesk } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteNotification, markAllRead, markNotificationRead, sendNotification } from "@/server/admin-actions";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requireDesk();
  const query = await searchParams;
  const [mine, people] = await Promise.all([
    prisma.notification.findMany({ where: { userId: actor.id }, orderBy: { createdAt: "desc" }, take: 20 }),
    hasPermission(actor, "notifications.manage")
      ? prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } })
      : Promise.resolve([]),
  ]);
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <div className="spread">
        <h1>Notices</h1>
        <form action={markAllRead}>
          <Submit>Mark mine read</Submit>
        </form>
      </div>
      {people.length > 0 ? (
        <form className="sheet fields" action={sendNotification}>
          <h3>Send a notice</h3>
          <label>
            Person
            <select name="userId">
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} · {person.email}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input name="title" />
          </label>
          <label>
            Message
            <textarea name="body" />
          </label>
          <label>
            Link
            <input name="href" placeholder="/admin/reports" />
          </label>
          <Submit>Send</Submit>
        </form>
      ) : null}
      {mine.map((note) => (
        <article className="sheet stack" key={note.id}>
          <p className="kicker">
            {note.read ? "Read" : "New"} · {dateTime(note.createdAt)}
          </p>
          <h3>{note.title}</h3>
          <p>{note.body}</p>
          <div className="row">
            {note.read ? null : (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={note.id} />
                <Submit>Mark read</Submit>
              </form>
            )}
            {hasPermission(actor, "notifications.manage") ? (
              <form action={deleteNotification}>
                <input type="hidden" name="id" value={note.id} />
                <Submit>Delete</Submit>
              </form>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
