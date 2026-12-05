import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { csvRow } from "@/lib/csv";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { formatIsoDate, liveFold } from "@/lib/report";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (user.role.name === "USER" || !hasPermission(user, "reports.export")) {
    return new NextResponse("You cannot download this CSV.", { status: 403 });
  }
  const projects = await prisma.project.findMany({
    include: {
      owner: { select: { name: true } },
      milestones: true,
      reports: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { code: "asc" },
  });
  const today = new Date();
  const lines = [
    csvRow([
      "Code",
      "Project",
      "Client",
      "Owner",
      "Milestones",
      "Done",
      "Percent done",
      "Overdue",
      "Weekly note",
      "Latest brief week",
    ]),
  ];
  for (const project of projects) {
    const fold = liveFold(project, today);
    lines.push(
      csvRow([
        project.code,
        project.name,
        project.clientName,
        project.owner.name,
        fold.total,
        fold.done,
        fold.percent,
        fold.overdueCount,
        project.weeklyNote,
        project.reports[0] ? formatIsoDate(project.reports[0].weekStart) : "",
      ]),
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"statusfold-projects.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
