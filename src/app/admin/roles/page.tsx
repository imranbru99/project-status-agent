import Link from "next/link";
import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireRoleEditor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { createRole } from "@/server/admin-actions";

export default async function RolesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRoleEditor();
  const query = await searchParams;
  const roles = await prisma.role.findMany({ include: { users: true, permissions: true }, orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Roles</p>
      <h1>Who may edit the fold.</h1>
      <p>Staff cannot open this page. The STAFF role cannot hold user deletion or role editing.</p>
      <table className="gridtable">
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                <div className="meta">{role.description}</div>
              </td>
              <td>{role.users.length}</td>
              <td>{role.permissions.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <form className="sheet fields" action={createRole}>
        <h3>New role</h3>
        <label>
          Name
          <input name="name" placeholder="EDITOR" />
        </label>
        <label>
          Description
          <input name="description" />
        </label>
        <Submit>Create role</Submit>
      </form>
    </div>
  );
}
