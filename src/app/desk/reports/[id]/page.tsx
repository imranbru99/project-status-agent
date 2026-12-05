import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/auth";
import { dateTime, longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Brief" };

export default async function DeskReportPage({ params }: { params: Promise<{ id: string }> }) {
  await requireMember();
  const { id } = await params;
  const report = await prisma.statusReport.findUnique({ where: { id }, include: { project: true } });
  if (!report) notFound();
  return (
    <article className="stack">
      <p className="kicker">Week of {longDate(report.weekStart)}</p>
      <h1>{report.project.name}</h1>
      <p className="statline">
        <strong>{report.percentDone}%</strong> done · {report.overdueCount} overdue
      </p>
      <p className="brief">{report.body}</p>
      <p className="meta">Filed {dateTime(report.createdAt)}</p>
      <Link href={`/desk/projects/${report.projectId}`}>Open the project</Link>
    </article>
  );
}
