"use server";

import { compare, hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { requireUser, setSessionCookie } from "@/lib/auth";
import { field, firstIssue } from "@/lib/form";
import { prisma } from "@/lib/prisma";
import { passwordSchema, profileSchema } from "@/lib/validators";

export async function saveProfile(formData: FormData) {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    name: field(formData, "name"),
    title: field(formData, "title"),
    phone: field(formData, "phone"),
  });
  const home = user.role.name === "USER" ? "/desk/profile" : "/admin/account";
  if (!parsed.success) redirect(`${home}?error=missing`);
  await prisma.user.update({ where: { id: user.id }, data: parsed.data });
  await audit({ actorId: user.id, action: "profile.update", entity: "User", entityId: user.id });
  redirect(`${home}?notice=profile-saved`);
}

export async function changePassword(formData: FormData) {
  const user = await requireUser();
  const home = user.role.name === "USER" ? "/desk/profile" : "/admin/account";
  const current = field(formData, "current");
  const parsed = passwordSchema.safeParse(field(formData, "password"));
  if (!parsed.success) redirect(`${home}?error=${encodeURIComponent(firstIssue(parsed.error))}`);
  if (field(formData, "confirm") !== parsed.data) redirect(`${home}?error=${encodeURIComponent("Those passwords do not match.")}`);
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await compare(current, row.passwordHash))) {
    redirect(`${home}?error=${encodeURIComponent("Current password is incorrect.")}`);
  }
  const next = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hash(parsed.data, 10), sessionVersion: { increment: 1 } },
    include: { role: true },
  });
  await setSessionCookie({ sub: next.id, role: next.role.name, email: next.email, sv: next.sessionVersion });
  await audit({ actorId: user.id, action: "profile.password", entity: "User", entityId: user.id });
  redirect(`${home}?notice=password-saved`);
}
