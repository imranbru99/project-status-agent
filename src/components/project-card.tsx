import Link from "next/link";

export function ProjectCard({
  href,
  code,
  name,
  client,
  owner,
  percent,
  overdue,
  body,
}: {
  href: string;
  code: string;
  name: string;
  client: string;
  owner: string;
  percent: number;
  overdue: number;
  body: string;
}) {
  return (
    <article className="sheet flex flex-col gap-3">
      <p className="kicker">
        {code}
        {client ? ` · ${client}` : ""}
      </p>
      <h3>
        <Link href={href}>{name}</Link>
      </h3>
      <p className="statline">
        <strong>{percent}%</strong> done · {overdue} overdue
      </p>
      <p className="brief">{body}</p>
      <p className="meta">Owner {owner}</p>
    </article>
  );
}
