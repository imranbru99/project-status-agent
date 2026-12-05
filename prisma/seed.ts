import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { JOB_STATUS_REPORT, PERMISSIONS, STAFF_DENIED, USER_PERMISSIONS } from "../src/lib/constants";
import { loadEnv } from "../src/lib/load-env";
import { formatIsoDate, reportJobSummary } from "../src/lib/report";

loadEnv();

function shiftDays(days: number) {
  const date = new Date();
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  day.setUTCDate(day.getUTCDate() + days);
  return day;
}

const paperMark = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#f3f0e4"/>
  <rect width="10" height="64" fill="#143d28"/>
  <path d="M18 20h28M18 32h18M18 44h28" stroke="#1f6a45" stroke-width="4"/>
</svg>
`;

async function main() {
  const { hash } = await import("bcryptjs");
  const { prisma } = await import("../src/lib/prisma");
  const { composeStatusReport, weekStartUtc } = await import("../src/lib/report");

  await prisma.statusReport.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.job.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  await prisma.permission.createMany({
    data: PERMISSIONS.map(([key, description]) => ({ key, description })),
  });
  const permissions = await prisma.permission.findMany();
  const byKey = Object.fromEntries(permissions.map((permission) => [permission.key, permission.id]));

  async function makeRole(name: string, description: string, keys: string[]) {
    const role = await prisma.role.create({ data: { name, description, system: true } });
    await prisma.rolePermission.createMany({
      data: keys.map((key) => ({ roleId: role.id, permissionId: byKey[key] })),
    });
    return role;
  }

  const adminRole = await makeRole(
    "ADMIN",
    "Full studio access, including roles and user deletion.",
    PERMISSIONS.map(([key]) => key),
  );
  const staffRole = await makeRole(
    "STAFF",
    "Edits projects, milestones, notes, and briefs. Cannot edit roles or delete users.",
    PERMISSIONS.map(([key]) => key).filter((key) => !STAFF_DENIED.has(key)),
  );
  const userRole = await makeRole("USER", "Reads the desk and edits weekly notes on owned projects.", [...USER_PERMISSIONS]);

  const [adminHash, staffHash, userHash] = await Promise.all([
    hash("Admin12345!", 10),
    hash("Staff12345!", 10),
    hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@statusfold.test",
      name: "Leila Okonkwo",
      title: "Studio keeper",
      phone: "555-0140",
      passwordHash: adminHash,
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@statusfold.test",
      name: "Samir Qureshi",
      title: "Project editor",
      phone: "555-0148",
      passwordHash: staffHash,
      roleId: staffRole.id,
    },
  });
  const reader = await prisma.user.create({
    data: {
      email: "user@statusfold.test",
      name: "Nora Pell",
      title: "Client reader",
      phone: "555-0162",
      passwordHash: userHash,
      roleId: userRole.id,
    },
  });

  const today = new Date();
  const weekStart = weekStartUtc(today);

  const river = await prisma.project.create({
    data: {
      name: "River Kiln Studio",
      code: "RK-04",
      clientName: "River Kiln",
      summary: "A spring exhibition wall for a small ceramics studio, from test tiles to the opening hang.",
      weeklyNote:
        "Glaze tests landed on Tuesday. The show wall is measured. Brass hardware is still inside the promise date, so the hang stays on the calendar.",
      noteUpdatedAt: shiftDays(-1),
      ownerId: reader.id,
      milestones: {
        create: [
          {
            title: "Fire the test tiles",
            detail: "The iron speckled set and the clear liner both came out of the kiln intact.",
            dueOn: shiftDays(-12),
            status: "done",
          },
          {
            title: "Confirm the brass hardware",
            detail: "Six shelf brackets and the picture rail, still inside the supplier promise.",
            dueOn: shiftDays(14),
            status: "open",
          },
          {
            title: "Hang the show wall",
            detail: "Measure twice, then hang the twelve plates on the west plaster.",
            dueOn: shiftDays(21),
            status: "open",
          },
        ],
      },
    },
    include: { milestones: true },
  });

  const cedar = await prisma.project.create({
    data: {
      name: "Cedar Annex",
      code: "CA-12",
      clientName: "North Glasshouse",
      summary: "A glass annex on the north side of the glasshouse, from a cut sash to a sealed roof.",
      weeklyNote:
        "The north sash is late. Glass is cut and racked, but the installer moved the crew. We need a new date before Friday.",
      noteUpdatedAt: shiftDays(-2),
      ownerId: staff.id,
      milestones: {
        create: [
          {
            title: "Cut the north sash glass",
            detail: "Three lites are cut, labeled, and standing in the rack.",
            dueOn: shiftDays(-16),
            status: "done",
          },
          {
            title: "Book the installer",
            detail: "The crew left for another site. This date has passed and the milestone is still open.",
            dueOn: shiftDays(-4),
            status: "open",
          },
          {
            title: "Seal the annex roof",
            detail: "Flashing and the cedar cap stay ahead of us.",
            dueOn: shiftDays(10),
            status: "open",
          },
        ],
      },
    },
    include: { milestones: true },
  });

  const riverFold = composeStatusReport({
    projectName: river.name,
    code: river.code,
    weeklyNote: river.weeklyNote,
    milestones: river.milestones,
    weekStart,
    today,
  });
  const cedarFold = composeStatusReport({
    projectName: cedar.name,
    code: cedar.code,
    weeklyNote: cedar.weeklyNote,
    milestones: cedar.milestones,
    weekStart,
    today,
  });

  const riverReport = await prisma.statusReport.create({
    data: {
      projectId: river.id,
      body: riverFold.body,
      weekStart,
      percentDone: riverFold.percent,
      overdueCount: riverFold.overdueCount,
    },
  });
  const cedarReport = await prisma.statusReport.create({
    data: {
      projectId: cedar.id,
      body: cedarFold.body,
      weekStart,
      percentDone: cedarFold.percent,
      overdueCount: cedarFold.overdueCount,
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: reader.id,
        title: `Weekly status for ${river.name}`,
        body: riverFold.body,
        href: `/desk/reports/${riverReport.id}`,
      },
      {
        userId: staff.id,
        title: `Weekly status for ${cedar.name}`,
        body: cedarFold.body,
        href: `/admin/reports/${cedarReport.id}`,
      },
    ],
  });

  const finished = new Date(Date.now() - 60 * 60 * 1000);
  await prisma.job.create({
    data: {
      type: JOB_STATUS_REPORT,
      payload: JSON.stringify({ actorId: admin.id }),
      status: "completed",
      attempts: 1,
      result: reportJobSummary(true, 2, formatIsoDate(weekStart)),
      runAt: finished,
      startedAt: finished,
      finishedAt: new Date(finished.getTime() + 2000),
    },
  });
  await prisma.job.create({
    data: {
      type: JOB_STATUS_REPORT,
      payload: JSON.stringify({}),
      status: "pending",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "reportEnabled", value: "true" },
      { key: "productName", value: "Statusfold" },
      { key: "supportEmail", value: "me@imrandev.bd" },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "what-a-weekly-note-should-carry",
        title: "What a weekly note should carry",
        excerpt: "The brief quotes the note as written. Put the change of plan in the sentence, not a mood.",
        authorName: "Leila Okonkwo",
        published: true,
        publishedAt: shiftDays(-6),
        content: [
          "A weekly note is the sentence Statusfold will print beside the numbers. If the installer moved, say that. If the hardware is still inside the promise date, say that too.",
          "Do not use the note to repeat the percent. The generator already counts milestones marked done. Use the note for the fact a count cannot see: a supplier, a room, a decision that moved.",
          "Keep it short enough to read aloud. Line breaks are fine in the editor. The filed brief collapses them into one paragraph so the summary stays a single fold.",
        ].join("\n\n"),
      },
      {
        slug: "done-means-done",
        title: "Done means done",
        excerpt: "A finished milestone with a past date is not overdue. Only open work before today is late.",
        authorName: "Samir Qureshi",
        published: true,
        publishedAt: shiftDays(-2),
        content: [
          "Cedar Annex taught the rule in public. The glass was cut last month and marked done. That row does not count as overdue. The installer booking is still open and the date has passed, so the overdue count is one.",
          "Percent done is the done rows divided by every milestone, rounded to a whole number. Marking work done is how the percent moves. Renaming a date without changing status does not.",
          "If a project has no milestones yet, the brief says 0% of 0. Add the real dates before you send that sheet to a client.",
        ].join("\n\n"),
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Ida Voss",
        role: "Studio lead",
        company: "River Kiln",
        quote: "Friday used to be a thread of guesses. Now the brief says the percent, the late item, and the note I actually wrote.",
        sortOrder: 1,
      },
      {
        name: "Eli Marsh",
        role: "Site editor",
        company: "North Glasshouse",
        quote: "The annex showed one overdue milestone and left the finished glass alone. That is the distinction we needed.",
        sortOrder: 2,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Folio",
        priceCents: 0,
        interval: "month",
        description: "One project, a weekly note, and briefs you file by hand.",
        features: "One open project\nMilestones marked done or open\nA weekly note on the sheet",
        sortOrder: 1,
      },
      {
        name: "Press",
        priceCents: 3600,
        interval: "month",
        description: "The usual desk: every project, the STATUS_REPORT job, and the CSV.",
        features: "Unlimited projects\nSTATUS_REPORT job\nreportEnabled flag\nProject CSV",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Bindery",
        priceCents: 9600,
        interval: "month",
        description: "Press, plus roles, the audit log, and a separate reading desk for clients.",
        features: "Everything in Press\nRoles and permissions\nAudit log\nClient reading accounts",
        sortOrder: 3,
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Hana Ivers",
      email: "hana@northglasshouse.example",
      company: "North Glasshouse",
      phone: "555-0190",
      subject: "When does the installer show as overdue?",
      body: "The crew slipped this week. I want the brief to count Book the installer as overdue and still treat the cut glass as done. Is that how the fold works?",
    },
  });

  const uploadDir = path.join(process.cwd(), "storage", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const storedName = "paper-fold.svg";
  await writeFile(path.join(uploadDir, storedName), paperMark, "utf8");
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: "paper-fold.svg",
      storedName,
      mimeType: "image/svg+xml",
      size: Buffer.byteLength(paperMark),
      alt: "Statusfold paper mark, a green bar beside three rules",
      uploadedById: admin.id,
      url: "",
    },
  });
  await prisma.mediaAsset.update({ where: { id: asset.id }, data: { url: `/api/media/${asset.id}` } });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.load",
      entity: "Project",
      meta: JSON.stringify({
        projects: [river.code, cedar.code],
        overdue: cedarFold.overdueCount,
        riverPercent: riverFold.percent,
        cedarPercent: cedarFold.percent,
      }),
    },
  });

  console.log(
    `Seeded ${river.code} at ${riverFold.percent}% with ${riverFold.overdueCount} overdue, and ${cedar.code} at ${cedarFold.percent}% with ${cedarFold.overdueCount} overdue.`,
  );
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
