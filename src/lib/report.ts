export const REPORTS_PAUSED = "reportEnabled is off. Status reports were left unchanged.";

export type MilestoneSnap = {
  title: string;
  dueOn: Date;
  status: string;
};

export function utcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function weekStartUtc(date: Date) {
  const day = utcDay(date);
  const weekday = day.getUTCDay();
  const offset = weekday === 0 ? 6 : weekday - 1;
  day.setUTCDate(day.getUTCDate() - offset);
  return day;
}

export function formatIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function parseDateInput(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

export function dateInputValue(date: Date) {
  return formatIsoDate(date);
}

export function isOverdue(milestone: Pick<MilestoneSnap, "dueOn" | "status">, today: Date) {
  if (milestone.status !== "open") return false;
  return milestone.dueOn.getTime() < utcDay(today).getTime();
}

export function cleanNote(weeklyNote: string) {
  const collapsed = weeklyNote.trim().replace(/\s+/g, " ");
  return collapsed || "No weekly note is on file.";
}

export function composeStatusReport(input: {
  projectName: string;
  code: string;
  weeklyNote: string;
  milestones: MilestoneSnap[];
  weekStart: Date;
  today: Date;
}) {
  const total = input.milestones.length;
  const done = input.milestones.filter((milestone) => milestone.status === "done").length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const overdueItems = input.milestones.filter((milestone) => isOverdue(milestone, input.today));
  const note = cleanNote(input.weeklyNote);
  const overdueSentence =
    overdueItems.length === 0
      ? "Overdue open milestones: 0."
      : `Overdue open milestones: ${overdueItems.length} (${overdueItems.map((milestone) => milestone.title).join("; ")}).`;
  const body = [
    `Statusfold week of ${formatIsoDate(input.weekStart)}.`,
    `${input.projectName} (${input.code}).`,
    `Milestones done: ${percent}% (${done} of ${total}).`,
    overdueSentence,
    `Latest note: ${note}`,
  ].join(" ");
  return { body, percent, overdueCount: overdueItems.length, done, total, note };
}

export function reportJobSummary(enabled: boolean, written: number, week: string) {
  if (!enabled) return REPORTS_PAUSED;
  return `Wrote ${written} status report(s) for the week of ${week}.`;
}

export function liveFold(
  project: { name: string; code: string; weeklyNote: string; milestones: MilestoneSnap[] },
  today = new Date(),
) {
  return composeStatusReport({
    projectName: project.name,
    code: project.code,
    weeklyNote: project.weeklyNote,
    milestones: project.milestones,
    weekStart: weekStartUtc(today),
    today,
  });
}
