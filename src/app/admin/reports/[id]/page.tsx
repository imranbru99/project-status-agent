import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth";
import { dateTime, longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function AdminReportPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("projects.read");
  const { id } = await params;
  const report = await prisma.statusReport.findUnique({ where: { id }, include: { project: true } });
  if (!report) notFound();
  return (
    <article className="stack">
      <p className="kicker">
        {report.project.code} · week of {longDate(report.weekStart)}
      </p>
      <h1>{report.project.name}</h1>
      <p className="statline">
        <strong>{report.percentDone}%</strong> done · {report.overdueCount} overdue
      </p>
      <p className="brief">{report.body}</p>
      <p className="meta">Filed {dateTime(report.createdAt)}</p>
      <Link href={`/admin/projects/${report.projectId}`}>Back to the project</Link>
    </article>
  );
}
