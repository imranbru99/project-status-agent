import Link from "next/link";
import { requireDesk } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { utcDay } from "@/lib/report";
import { foldSettings } from "@/lib/settings";

export default async function AdminHome() {
  await requireDesk();
  const today = utcDay(new Date());
  const [projects, openCount, overdue, reports, pendingJobs, settings] = await Promise.all([
    prisma.project.count({ where: { archived: false } }),
    prisma.milestone.count({ where: { status: "open", project: { archived: false } } }),
    prisma.milestone.count({ where: { status: "open", dueOn: { lt: today }, project: { archived: false } } }),
    prisma.statusReport.count(),
    prisma.job.count({ where: { status: "pending" } }),
    foldSettings(),
  ]);
  return (
    <div className="stack">
      <p className="kicker">Studio desk</p>
      <h1>The week in one glance.</h1>
      <div className="stats">
        <article>
          <strong>{projects}</strong>Open projects
        </article>
        <article>
          <strong>{openCount}</strong>Open milestones
        </article>
        <article>
          <strong>{overdue}</strong>
          <Link href="/admin/overdue">Overdue</Link>
        </article>
        <article>
          <strong>{reports}</strong>
          <Link href="/admin/reports">Filed briefs</Link>
        </article>
        <article>
          <strong>{pendingJobs}</strong>
          <Link href="/admin/jobs">Pending jobs</Link>
        </article>
        <article>
          <strong>{settings.reportEnabled ? "On" : "Off"}</strong>reportEnabled
        </article>
      </div>
      <p>
        STATUS_REPORT writes percent done, the overdue count, and the latest weekly note.{" "}
        <Link href="/admin/projects">Open the projects</Link> or <Link href="/admin/projects/export">download the CSV</Link>.
      </p>
    </div>
  );
}
