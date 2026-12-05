import assert from "node:assert/strict";
import {
  composeStatusReport,
  formatIsoDate,
  isOverdue,
  REPORTS_PAUSED,
  reportJobSummary,
  weekStartUtc,
} from "../src/lib/report";

const today = new Date("2026-12-05T15:00:00.000Z");
const week = weekStartUtc(today);
assert.equal(formatIsoDate(week), "2026-11-30");

const cedar = composeStatusReport({
  projectName: "Cedar Annex",
  code: "CA-12",
  weeklyNote: "Glass is racked.\nWe need a new date.",
  today,
  weekStart: week,
  milestones: [
    { title: "Cut the north sash glass", dueOn: new Date("2026-11-20T00:00:00.000Z"), status: "done" },
    { title: "Book the installer", dueOn: new Date("2026-12-01T00:00:00.000Z"), status: "open" },
    { title: "Seal the annex roof", dueOn: new Date("2026-12-14T00:00:00.000Z"), status: "open" },
  ],
});

assert.equal(cedar.percent, 33);
assert.equal(cedar.done, 1);
assert.equal(cedar.total, 3);
assert.equal(cedar.overdueCount, 1);
assert.match(cedar.body, /Milestones done: 33% \(1 of 3\)\./);
assert.match(cedar.body, /Overdue open milestones: 1 \(Book the installer\)\./);
assert.match(cedar.body, /Latest note: Glass is racked\. We need a new date\./);
assert.match(cedar.body, /Statusfold week of 2026-11-30\./);
assert.equal(isOverdue({ dueOn: new Date("2026-11-20T00:00:00.000Z"), status: "done" }, today), false);
assert.equal(isOverdue({ dueOn: new Date("2026-12-05T00:00:00.000Z"), status: "open" }, today), false);

const empty = composeStatusReport({
  projectName: "Empty folio",
  code: "EF-1",
  weeklyNote: "   ",
  today,
  weekStart: week,
  milestones: [],
});
assert.equal(empty.percent, 0);
assert.equal(empty.overdueCount, 0);
assert.match(empty.body, /Milestones done: 0% \(0 of 0\)\./);
assert.match(empty.body, /Latest note: No weekly note is on file\./);

const clear = composeStatusReport({
  projectName: "River Kiln Studio",
  code: "RK-04",
  weeklyNote: "Hardware is still inside the promise date.",
  today,
  weekStart: week,
  milestones: [
    { title: "Fire the test tiles", dueOn: new Date("2026-11-20T00:00:00.000Z"), status: "done" },
    { title: "Confirm the brass hardware", dueOn: new Date("2026-12-18T00:00:00.000Z"), status: "open" },
  ],
});
assert.equal(clear.percent, 50);
assert.equal(clear.overdueCount, 0);
assert.match(clear.body, /Overdue open milestones: 0\./);

assert.equal(reportJobSummary(false, 4, "2026-11-30"), REPORTS_PAUSED);
assert.match(REPORTS_PAUSED, /reportEnabled is off/);
assert.equal(reportJobSummary(true, 2, "2026-11-30"), "Wrote 2 status report(s) for the week of 2026-11-30.");

console.log("Statusfold report checks passed.");
