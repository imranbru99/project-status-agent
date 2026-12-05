"use server";

import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { requireDesk, requirePermission, requireRoleEditor, requireUser, requireUserDeleter, setSessionCookie } from "@/lib/auth";
import { JOB_STATUS_REPORT } from "@/lib/constants";
import { dbError, rethrowRedirect } from "@/lib/db-error";
import { checked, field, firstIssue } from "@/lib/form";
import { enqueueJob, processPendingJobs } from "@/lib/jobs";
import { hasPermission, staffDenied } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { saveSetting } from "@/lib/settings";
import { emailSchema, nameSchema, passwordSchema, roleNameSchema } from "@/lib/validators";

async function keepAnAdmin(userId: string, nextRoleName: string, nextActive: boolean) {
  const current = await prisma.user.findUnique({ where: { id: userId }, include: { role: true } });
  if (!current || current.role.name !== "ADMIN") return;
  if (nextRoleName === "ADMIN" && nextActive) return;
  const others = await prisma.user.count({
    where: { active: true, role: { name: "ADMIN" }, id: { not: userId } },
  });
  if (others === 0) redirect("/admin/users?error=last-admin");
}

export async function saveUser(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = field(formData, "id");
  const name = nameSchema.safeParse(field(formData, "name"));
  const email = emailSchema.safeParse(field(formData, "email"));
  const roleId = field(formData, "roleId");
  const title = field(formData, "title").trim().slice(0, 80);
  const phone = field(formData, "phone").trim().slice(0, 30);
  const active = checked(formData, "active");
  const passwordRaw = field(formData, "password");
  const path = id ? `/admin/users/${id}` : "/admin/users/new";
  if (!name.success) redirect(`${path}?error=${encodeURIComponent(firstIssue(name.error))}`);
  if (!email.success) redirect(`${path}?error=${encodeURIComponent(firstIssue(email.error))}`);
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) redirect(`${path}?error=missing`);
  if (actor.role.name !== "ADMIN" && role.name === "ADMIN") redirect(`${path}?error=staff-admin`);

  if (id) {
    const existing = await prisma.user.findUnique({ where: { id }, include: { role: true } });
    if (!existing) redirect("/admin/users?error=missing");
    if (actor.role.name !== "ADMIN" && existing.role.name === "ADMIN") redirect(`${path}?error=staff-admin`);
    await keepAnAdmin(id, role.name, active);
    const data: {
      name: string;
      email: string;
      title: string;
      phone: string;
      active: boolean;
      roleId: string;
      passwordHash?: string;
      sessionVersion?: { increment: number };
    } = { name: name.data, email: email.data, title, phone, active, roleId };
    const sensitive = passwordRaw || existing.roleId !== roleId || existing.active !== active;
    if (passwordRaw) {
      const password = passwordSchema.safeParse(passwordRaw);
      if (!password.success) redirect(`${path}?error=${encodeURIComponent(firstIssue(password.error))}`);
      data.passwordHash = await hash(password.data, 10);
    }
    if (sensitive) data.sessionVersion = { increment: 1 };
    try {
      const saved = await prisma.user.update({ where: { id }, data, include: { role: true } });
      if (actor.id === saved.id) {
        await setSessionCookie({
          sub: saved.id,
          role: saved.role.name,
          email: saved.email,
          sv: saved.sessionVersion,
        });
      }
      await audit({ actorId: actor.id, action: "user.update", entity: "User", entityId: id });
    } catch (error) {
      rethrowRedirect(error);
      redirect(`${path}?error=${encodeURIComponent(dbError(error, "Could not save that account."))}`);
    }
    redirect(`/admin/users/${id}?notice=user-saved`);
  }

  const password = passwordSchema.safeParse(passwordRaw);
  if (!password.success) redirect(`${path}?error=${encodeURIComponent(firstIssue(password.error))}`);
  try {
    const created = await prisma.user.create({
      data: {
        name: name.data,
        email: email.data,
        title,
        phone,
        active,
        roleId,
        passwordHash: await hash(password.data, 10),
      },
    });
    await audit({ actorId: actor.id, action: "user.create", entity: "User", entityId: created.id });
    redirect(`/admin/users/${created.id}?notice=user-saved`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`${path}?error=${encodeURIComponent(dbError(error, "Could not save that account."))}`);
  }
}

export async function deleteUser(formData: FormData) {
  const actor = await requireUserDeleter();
  const id = field(formData, "id");
  if (id === actor.id) redirect(`/admin/users/${id}?error=own-account`);
  const existing = await prisma.user.findUnique({ where: { id }, include: { role: true, ownedProjects: true } });
  if (!existing) redirect("/admin/users?error=missing");
  if (existing.ownedProjects.length > 0) redirect(`/admin/users/${id}?error=owns-projects`);
  await keepAnAdmin(id, "USER", false);
  await prisma.user.delete({ where: { id } });
  await audit({ actorId: actor.id, action: "user.delete", entity: "User", entityId: id, meta: { email: existing.email } });
  redirect("/admin/users?notice=user-deleted");
}

export async function createRole(formData: FormData) {
  const actor = await requireRoleEditor();
  const name = roleNameSchema.safeParse(field(formData, "name"));
  if (!name.success) redirect(`/admin/roles?error=${encodeURIComponent(firstIssue(name.error))}`);
  const description = field(formData, "description").trim().slice(0, 200);
  if (description.length < 8) redirect("/admin/roles?error=" + encodeURIComponent("Describe the role in at least 8 characters."));
  try {
    const role = await prisma.role.create({ data: { name: name.data, description, system: false } });
    await audit({ actorId: actor.id, action: "role.create", entity: "Role", entityId: role.id });
    redirect(`/admin/roles/${role.id}?notice=role-saved`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/admin/roles?error=${encodeURIComponent(dbError(error, "Could not create that role."))}`);
  }
}

export async function saveRole(formData: FormData) {
  const actor = await requireRoleEditor();
  const id = field(formData, "id");
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles?error=missing");
  const description = field(formData, "description").trim().slice(0, 200);
  if (description.length < 8) redirect(`/admin/roles/${id}?error=${encodeURIComponent("Describe the role in at least 8 characters.")}`);
  const picked = new Set(formData.getAll("permission").filter((value): value is string => typeof value === "string"));
  const permissions = await prisma.permission.findMany();
  const allowed = permissions.filter((permission) => {
    if (!picked.has(permission.id)) return false;
    if (role.name === "STAFF" && staffDenied(permission.key)) return false;
    return true;
  });
  if (role.name === "ADMIN") {
    for (const key of ["users.delete", "roles.manage"] as const) {
      const permission = permissions.find((row) => row.key === key);
      if (permission && !allowed.some((row) => row.id === permission.id)) allowed.push(permission);
    }
  }
  await prisma.$transaction([
    prisma.role.update({ where: { id }, data: { description } }),
    prisma.rolePermission.deleteMany({ where: { roleId: id } }),
    prisma.rolePermission.createMany({
      data: allowed.map((permission) => ({ roleId: id, permissionId: permission.id })),
    }),
  ]);
  await audit({
    actorId: actor.id,
    action: "role.update",
    entity: "Role",
    entityId: id,
    meta: { keys: allowed.map((permission) => permission.key) },
  });
  redirect(`/admin/roles/${id}?notice=role-saved`);
}

export async function deleteRole(formData: FormData) {
  const actor = await requireRoleEditor();
  const id = field(formData, "id");
  const role = await prisma.role.findUnique({ where: { id }, include: { users: true } });
  if (!role) redirect("/admin/roles?error=missing");
  if (role.system) redirect(`/admin/roles/${id}?error=system-role`);
  if (role.users.length > 0) redirect(`/admin/roles/${id}?error=role-in-use`);
  await prisma.role.delete({ where: { id } });
  await audit({ actorId: actor.id, action: "role.delete", entity: "Role", entityId: id, meta: { name: role.name } });
  redirect("/admin/roles?notice=role-deleted");
}

export async function saveSettings(formData: FormData) {
  const actor = await requirePermission("settings.manage");
  const productName = field(formData, "productName").trim().slice(0, 40) || "Statusfold";
  const supportEmail = emailSchema.safeParse(field(formData, "supportEmail"));
  if (!supportEmail.success) redirect(`/admin/settings?error=${encodeURIComponent(firstIssue(supportEmail.error))}`);
  await saveSetting("productName", productName);
  await saveSetting("supportEmail", supportEmail.data);
  await saveSetting("reportEnabled", checked(formData, "reportEnabled") ? "true" : "false");
  await audit({
    actorId: actor.id,
    action: "settings.update",
    entity: "Setting",
    meta: { reportEnabled: checked(formData, "reportEnabled") },
  });
  redirect("/admin/settings?notice=settings-saved");
}

export async function enqueueStatusReport() {
  const actor = await requireDesk();
  if (!hasPermission(actor, "jobs.manage") && !hasPermission(actor, "reports.generate")) redirect("/403");
  await enqueueJob(JOB_STATUS_REPORT, { actorId: actor.id });
  await audit({ actorId: actor.id, action: "report.queue", entity: "Job" });
  redirect("/admin/jobs?notice=job-queued");
}

export async function runJobs() {
  const actor = await requirePermission("jobs.manage");
  const result = await processPendingJobs();
  await audit({
    actorId: actor.id,
    action: "jobs.run",
    entity: "Job",
    meta: { processed: result.processed, failed: result.failed, reports: result.reports },
  });
  redirect(`/admin/jobs?notice=jobs-ran&processed=${result.processed}&failed=${result.failed}`);
}

export async function retryJob(formData: FormData) {
  const actor = await requirePermission("jobs.manage");
  const id = field(formData, "id");
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) redirect("/admin/jobs?error=missing");
  await prisma.job.update({
    where: { id },
    data: { status: "pending", lastError: null, finishedAt: null, result: null, runAt: new Date() },
  });
  await audit({ actorId: actor.id, action: "job.retry", entity: "Job", entityId: id });
  redirect("/admin/jobs?notice=job-retried");
}

export async function sendNotification(formData: FormData) {
  const actor = await requirePermission("notifications.manage");
  const userId = field(formData, "userId");
  const title = field(formData, "title").trim();
  const body = field(formData, "body").trim();
  const href = field(formData, "href").trim();
  if (title.length < 3 || body.length < 8) {
    redirect("/admin/notifications?error=" + encodeURIComponent("Add a title and a short message."));
  }
  const recipient = await prisma.user.findUnique({ where: { id: userId } });
  if (!recipient) redirect("/admin/notifications?error=missing");
  await prisma.notification.create({
    data: { userId, title: title.slice(0, 120), body: body.slice(0, 2000), href: href.startsWith("/") ? href : null },
  });
  await audit({ actorId: actor.id, action: "notification.send", entity: "Notification", meta: { userId } });
  redirect("/admin/notifications?notice=note-sent");
}

export async function deleteNotification(formData: FormData) {
  const actor = await requirePermission("notifications.manage");
  const id = field(formData, "id");
  await prisma.notification.delete({ where: { id } }).catch(() => undefined);
  await audit({ actorId: actor.id, action: "notification.delete", entity: "Notification", entityId: id });
  redirect("/admin/notifications?notice=note-deleted");
}

export async function markNotificationRead(formData: FormData) {
  const user = await requireUser();
  const id = field(formData, "id");
  await prisma.notification.updateMany({ where: { id, userId: user.id }, data: { read: true } });
  const home = user.role.name === "USER" ? "/desk/notifications" : "/admin/notifications";
  redirect(`${home}?notice=note-read`);
}

export async function markAllRead() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  const home = user.role.name === "USER" ? "/desk/notifications" : "/admin/notifications";
  redirect(`${home}?notice=notes-read`);
}
