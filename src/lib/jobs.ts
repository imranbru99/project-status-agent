import type { Job } from "@prisma/client";
import { JOB_STATUS_REPORT } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { writeStatusReports } from "@/lib/report-run";

export async function enqueueJob(type: string, payload: unknown, runAt = new Date()) {
  return prisma.job.create({
    data: {
      type,
      payload: JSON.stringify(payload ?? {}),
      status: "pending",
      runAt,
    },
  });
}

function readPayload(raw: string) {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!value || typeof value !== "object") return {};
    const record = value as Record<string, unknown>;
    return {
      projectId: typeof record.projectId === "string" ? record.projectId : undefined,
      actorId: typeof record.actorId === "string" ? record.actorId : undefined,
    };
  } catch {
    return {};
  }
}

async function recoverStalled() {
  const cutoff = new Date(Date.now() - 10 * 60 * 1000);
  await prisma.job.updateMany({
    where: { status: "running", startedAt: { lt: cutoff } },
    data: { status: "pending", lastError: "Recovered after a stalled run." },
  });
}

async function handleJob(job: Job) {
  if (job.type === JOB_STATUS_REPORT) {
    const payload = readPayload(job.payload);
    return writeStatusReports(payload);
  }
  throw new Error(`Unknown job type ${job.type}.`);
}

export async function processPendingJobs() {
  await recoverStalled();
  const jobs = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: new Date() } },
    orderBy: { createdAt: "asc" },
    take: 50,
  });
  let processed = 0;
  let failed = 0;
  let reports = 0;
  for (const job of jobs) {
    const claimed = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "running", startedAt: new Date(), attempts: { increment: 1 } },
    });
    if (claimed.count === 0) continue;
    try {
      const summary = await handleJob(job);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", finishedAt: new Date(), lastError: null, result: summary },
      });
      processed += 1;
      if (job.type === JOB_STATUS_REPORT) reports += 1;
    } catch (error) {
      const current = await prisma.job.findUnique({ where: { id: job.id } });
      const attempts = current?.attempts ?? 1;
      const giveUp = attempts >= 3;
      const message = error instanceof Error ? error.message : "Job failed.";
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: giveUp ? "failed" : "pending",
          lastError: message.slice(0, 500),
          finishedAt: giveUp ? new Date() : null,
          result: null,
        },
      });
      failed += 1;
    }
  }
  return { processed, failed, reports, seen: jobs.length };
}
