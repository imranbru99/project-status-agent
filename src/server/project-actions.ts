"use server";

import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { requireDesk, requirePermission, requireUser } from "@/lib/auth";
import { JOB_STATUS_REPORT } from "@/lib/constants";
import { dbError, rethrowRedirect } from "@/lib/db-error";
import { checked, field, firstIssue } from "@/lib/form";
import { safeNextPath } from "@/lib/format";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { parseDateInput } from "@/lib/report";
import { enqueueJob } from "@/lib/jobs";
import { milestoneSchema, noteSchema, projectSchema } from "@/lib/validators";

function back(formData: FormData, fallback: string) {
  return safeNextPath(field(formData, "returnTo"), fallback);
}

export async function saveProject(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const parsed = projectSchema.safeParse({
    name: field(formData, "name"),
    code: field(formData, "code"),
    clientName: field(formData, "clientName"),
    summary: field(formData, "summary"),
    weeklyNote: field(formData, "weeklyNote"),
    ownerId: field(formData, "ownerId"),
  });
  const id = field(formData, "id");
  const formPath = id ? `/admin/projects/${id}` : "/admin/projects/new";
  if (!parsed.success) redirect(`${formPath}?error=${encodeURIComponent(firstIssue(parsed.error))}`);
  const owner = await prisma.user.findUnique({ where: { id: parsed.data.ownerId } });
  if (!owner) redirect(`${formPath}?error=missing`);
  const archived = checked(formData, "archived");
  let destination = "";
  try {
    if (id) {
      const existing = await prisma.project.findUnique({ where: { id } });
      if (!existing) redirect("/admin/projects?error=missing");
      const noteChanged = existing.weeklyNote !== parsed.data.weeklyNote;
      await prisma.project.update({
        where: { id },
        data: {
          ...parsed.data,
          archived,
          noteUpdatedAt: noteChanged ? new Date() : existing.noteUpdatedAt,
        },
      });
      await audit({
        actorId: user.id,
        action: "project.update",
        entity: "Project",
        entityId: id,
        meta: { code: parsed.data.code },
      });
      destination = `/admin/projects/${id}?notice=project-saved`;
    } else {
      const created = await prisma.project.create({
        data: {
          ...parsed.data,
          archived,
          noteUpdatedAt: parsed.data.weeklyNote ? new Date() : null,
        },
      });
      await audit({
        actorId: user.id,
        action: "project.create",
        entity: "Project",
        entityId: created.id,
        meta: { code: created.code },
      });
      destination = `/admin/projects/${created.id}?notice=project-saved`;
    }
  } catch (error) {
    rethrowRedirect(error);
    redirect(`${formPath}?error=${encodeURIComponent(dbError(error, "Could not save that project."))}`);
  }
  redirect(destination);
}

export async function deleteProject(formData: FormData) {
  const user = await requirePermission("projects.manage");
  const id = field(formData, "id");
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) redirect("/admin/projects?error=missing");
  if (field(formData, "confirm").trim().toUpperCase() !== project.code) {
    redirect(`/admin/projects/${id}?error=confirm-code`);
  }
  await prisma.project.delete({ where: { id } });
  await audit({ actorId: user.id, action: "project.delete", entity: "Project", entityId: id, meta: { code: project.code } });
  redirect("/admin/projects?notice=project-deleted");
}

export async function saveMilestone(formData: FormData) {
  const user = await requirePermission("milestones.manage");
  const id = field(formData, "id");
  const parsed = milestoneSchema.safeParse({
    projectId: field(formData, "projectId"),
    title: field(formData, "title"),
    detail: field(formData, "detail"),
    status: field(formData, "status"),
  });
  const due = parseDateInput(field(formData, "dueOn"));
  const destination = id ? `/admin/milestones/${id}` : "/admin/milestones/new";
  if (!parsed.success) redirect(`${destination}?error=${encodeURIComponent(firstIssue(parsed.error))}`);
  if (!due) redirect(`${destination}?error=bad-date`);
  const project = await prisma.project.findUnique({ where: { id: parsed.data.projectId } });
  if (!project) redirect(`${destination}?error=missing`);
  let next = "";
  try {
    if (id) {
      const existing = await prisma.milestone.findUnique({ where: { id } });
      if (!existing) redirect("/admin/milestones?error=missing");
      await prisma.milestone.update({
        where: { id },
        data: { ...parsed.data, dueOn: due },
      });
      await audit({ actorId: user.id, action: "milestone.update", entity: "Milestone", entityId: id });
      next = `/admin/milestones/${id}?notice=milestone-saved`;
    } else {
      const created = await prisma.milestone.create({
        data: { ...parsed.data, dueOn: due },
      });
      await audit({ actorId: user.id, action: "milestone.create", entity: "Milestone", entityId: created.id });
      next = `/admin/projects/${created.projectId}?notice=milestone-saved`;
    }
  } catch (error) {
    rethrowRedirect(error);
    redirect(`${destination}?error=${encodeURIComponent(dbError(error, "Could not save that milestone."))}`);
  }
  redirect(next);
}

export async function deleteMilestone(formData: FormData) {
  const user = await requirePermission("milestones.manage");
  const id = field(formData, "id");
  const milestone = await prisma.milestone.findUnique({ where: { id } });
  if (!milestone) redirect("/admin/milestones?error=missing");
  await prisma.milestone.delete({ where: { id } });
  await audit({ actorId: user.id, action: "milestone.delete", entity: "Milestone", entityId: id });
  redirect(`/admin/projects/${milestone.projectId}?notice=milestone-deleted`);
}

export async function setMilestoneStatus(formData: FormData) {
  const user = await requirePermission("milestones.manage");
  const id = field(formData, "id");
  const status = field(formData, "status");
  if (status !== "open" && status !== "done") redirect("/admin/milestones?error=bad-status");
  const milestone = await prisma.milestone.findUnique({ where: { id } });
  if (!milestone) redirect("/admin/milestones?error=missing");
  await prisma.milestone.update({ where: { id }, data: { status } });
  await audit({
    actorId: user.id,
    action: status === "done" ? "milestone.done" : "milestone.open",
    entity: "Milestone",
    entityId: id,
  });
  const notice = status === "done" ? "milestone-done" : "milestone-open";
  redirect(`${back(formData, `/admin/projects/${milestone.projectId}`)}?notice=${notice}`);
}

export async function saveWeeklyNote(formData: FormData) {
  const user = await requireUser();
  const id = field(formData, "id");
  const parsed = noteSchema.safeParse(field(formData, "weeklyNote"));
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) redirect("/desk?error=missing");
  const staff = user.role.name !== "USER";
  if (staff) {
    if (!hasPermission(user, "projects.manage")) redirect("/403");
  } else if (project.ownerId !== user.id) {
    redirect("/403");
  }
  if (!parsed.success) {
    redirect(`${staff ? `/admin/projects/${id}` : "/desk/notes"}?error=missing`);
  }
  await prisma.project.update({
    where: { id },
    data: {
      weeklyNote: parsed.data,
      noteUpdatedAt: project.weeklyNote === parsed.data ? project.noteUpdatedAt : new Date(),
    },
  });
  await audit({ actorId: user.id, action: "project.note", entity: "Project", entityId: id });
  const fallback = staff ? `/admin/notes` : "/desk/notes";
  redirect(`${back(formData, fallback)}?notice=note-saved`);
}

export async function queueProjectReport(formData: FormData) {
  const user = await requireDesk();
  if (!hasPermission(user, "reports.generate") && !hasPermission(user, "jobs.manage")) redirect("/403");
  const id = field(formData, "id");
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) redirect("/admin/projects?error=missing");
  await enqueueJob(JOB_STATUS_REPORT, { projectId: id, actorId: user.id });
  await audit({ actorId: user.id, action: "report.queue", entity: "Project", entityId: id });
  redirect(`${back(formData, `/admin/projects/${id}`)}?notice=report-queued`);
}
