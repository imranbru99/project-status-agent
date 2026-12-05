import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { canDeleteUsers } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteUser, saveUser } from "@/server/admin-actions";

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const { id } = await params;
  const query = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, ownedProjects: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const staffBlocked = actor.role.name !== "ADMIN" && user.role.name === "ADMIN";
  const choices = actor.role.name === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">{user.role.name}</p>
      <h1>{user.name}</h1>
      {staffBlocked ? (
        <p>Only an administrator can change an administrator account.</p>
      ) : (
        <form className="fields" action={saveUser}>
          <input type="hidden" name="id" value={user.id} />
          <div className="fields two">
            <label>
              Name
              <input name="name" defaultValue={user.name} required />
            </label>
            <label>
              Email
              <input name="email" type="email" defaultValue={user.email} required />
            </label>
            <label>
              Title
              <input name="title" defaultValue={user.title} />
            </label>
            <label>
              Phone
              <input name="phone" defaultValue={user.phone} />
            </label>
          </div>
          <label>
            Role
            <select name="roleId" defaultValue={user.roleId}>
              {choices.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            New password
            <input name="password" type="password" placeholder="Leave blank to keep the current password" />
          </label>
          <label className="check">
            <input name="active" type="checkbox" defaultChecked={user.active} />
            Active
          </label>
          <Submit>Save account</Submit>
        </form>
      )}
      {canDeleteUsers(actor) ? (
        <form className="sheet stack" action={deleteUser}>
          <h3>Delete account</h3>
          <p>
            {user.ownedProjects.length > 0
              ? `Reassign ${user.ownedProjects.length} project${user.ownedProjects.length === 1 ? "" : "s"} before deleting this account.`
              : "This removes the account. Projects they own must already be reassigned."}
          </p>
          <input type="hidden" name="id" value={user.id} />
          <Submit>Delete account</Submit>
        </form>
      ) : (
        <p className="meta">Staff cannot delete users.</p>
      )}
    </div>
  );
}
