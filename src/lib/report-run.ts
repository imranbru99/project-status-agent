import { audit } from "@/lib/audit";
import { notify } from "@/lib/notify";
import { prisma } from "@/lib/prisma";
import { formatIsoDate, liveFold, reportJobSummary, weekStartUtc } from "@/lib/report";
import { foldSettings } from "@/lib/settings";

export async function writeStatusReports(options?: { projectId?: string; actorId?: string }) {
  const settings = await foldSettings();
  const today = new Date();
  const weekStart = weekStartUtc(today);
  const week = formatIsoDate(weekStart);
  if (!settings.reportEnabled) {
    await audit({
      actorId: options?.actorId ?? null,
      action: "report.skipped",
      entity: "StatusReport",
      meta: { reason: "reportEnabled" },
    });
    return reportJobSummary(false, 0, week);
  }

  const projects = await prisma.project.findMany({
    where: options?.projectId ? { id: options.projectId } : { archived: false },
    include: {
      milestones: true,
      owner: { include: { role: true } },
    },
    orderBy: { code: "asc" },
  });
  if (options?.projectId && projects.length === 0) {
    throw new Error("That project is no longer on the table.");
  }

  let written = 0;
  for (const project of projects) {
    const fold = liveFold(project, today);
    const row = await prisma.statusReport.create({
      data: {
        projectId: project.id,
        body: fold.body,
        weekStart,
        percentDone: fold.percent,
        overdueCount: fold.overdueCount,
      },
    });
    const href = project.owner.role.name === "USER" ? `/desk/reports/${row.id}` : `/admin/reports/${row.id}`;
    await notify(project.ownerId, `Weekly status for ${project.name}`, fold.body, href);
    written += 1;
  }

  await audit({
    actorId: options?.actorId ?? null,
    action: "report.write",
    entity: "StatusReport",
    meta: { written, week, projectId: options?.projectId ?? null },
  });
  return reportJobSummary(true, written, week);
}
