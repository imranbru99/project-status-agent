import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteMessage } from "@/server/content-actions";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("messages.read");
  const query = await searchParams;
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} />
      <p className="kicker">Messages</p>
      <h1>Notes from the public form.</h1>
      {messages.length === 0 ? <p>No messages yet.</p> : null}
      {messages.map((message) => (
        <article className="sheet stack" key={message.id}>
          <p className="kicker">{dateTime(message.createdAt)}</p>
          <h3>{message.subject}</h3>
          <p>
            {message.name} · {message.email}
            {message.company ? ` · ${message.company}` : ""}
            {message.phone ? ` · ${message.phone}` : ""}
          </p>
          <p>{message.body}</p>
          <form action={deleteMessage}>
            <input type="hidden" name="id" value={message.id} />
            <Submit>Delete</Submit>
          </form>
        </article>
      ))}
    </div>
  );
}
