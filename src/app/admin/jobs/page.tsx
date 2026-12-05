import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { enqueueStatusReport, retryJob, runJobs } from "@/server/admin-actions";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("jobs.manage");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40 });
  const processed = readParam(query.processed);
  const failed = readParam(query.failed);
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      {processed ? (
        <p className="meta">
          Last run processed {processed} and failed {failed || "0"}.
        </p>
      ) : null}
      <div className="spread">
        <div>
          <p className="kicker">Jobs</p>
          <h1>STATUS_REPORT queue</h1>
        </div>
        <div className="row">
          <form action={enqueueStatusReport}>
            <Submit>Queue all projects</Submit>
          </form>
          <form action={runJobs}>
            <Submit pendingLabel="Running…">Run pending jobs</Submit>
          </form>
        </div>
      </div>
      <p>
        Each STATUS_REPORT job writes a real brief when reportEnabled is on: percent of milestones done, overdue open
        count, and the latest weekly note. If the flag is off, the job completes and leaves briefs unchanged.
      </p>
      <table className="gridtable">
        <thead>
          <tr>
            <th>When</th>
            <th>Type</th>
            <th>Status</th>
            <th>Result</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{dateTime(job.createdAt)}</td>
              <td className="mono">{job.type}</td>
              <td>
                {job.status}
                {job.attempts ? ` · ${job.attempts}` : ""}
              </td>
              <td>{job.result || job.lastError || "—"}</td>
              <td>
                {job.status === "failed" || job.status === "completed" ? (
                  <form action={retryJob}>
                    <input type="hidden" name="id" value={job.id} />
                    <Submit>Retry</Submit>
                  </form>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
