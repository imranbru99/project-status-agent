import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireRoleEditor } from "@/lib/auth";
import { staffDenied } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteRole, saveRole } from "@/server/admin-actions";

export default async function RoleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRoleEditor();
  const { id } = await params;
  const query = await searchParams;
  const [role, permissions] = await Promise.all([
    prisma.role.findUnique({ where: { id }, include: { permissions: true } }),
    prisma.permission.findMany({ orderBy: { key: "asc" } }),
  ]);
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permissionId));
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">{role.system ? "Built-in role" : "Custom role"}</p>
      <h1>{role.name}</h1>
      <form className="fields" action={saveRole}>
        <input type="hidden" name="id" value={role.id} />
        <label>
          Description
          <input name="description" defaultValue={role.description} />
        </label>
        <fieldset className="stack">
          <legend className="kicker">Permissions</legend>
          {permissions.map((permission) => {
            const locked = role.name === "STAFF" && staffDenied(permission.key);
            return (
              <label className="check" key={permission.id}>
                <input
                  type="checkbox"
                  name="permission"
                  value={permission.id}
                  defaultChecked={held.has(permission.id) && !locked}
                  disabled={locked}
                />
                <span>
                  {permission.key}
                  <span className="meta"> — {permission.description}</span>
                  {locked ? <span className="meta"> (staff cannot hold this)</span> : null}
                </span>
              </label>
            );
          })}
        </fieldset>
        {role.name === "ADMIN" ? <p className="meta">The administrator role keeps user deletion and role editing.</p> : null}
        <Submit>Save role</Submit>
      </form>
      {role.system ? null : (
        <form action={deleteRole}>
          <input type="hidden" name="id" value={role.id} />
          <Submit>Delete role</Submit>
        </form>
      )}
    </div>
  );
}
