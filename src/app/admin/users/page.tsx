import Link from "next/link";
import { Flash } from "@/components/flash";
import { requirePermission } from "@/lib/auth";
import { canDeleteUsers } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <div className="spread">
        <div>
          <p className="kicker">Accounts</p>
          <h1>People on the desk.</h1>
        </div>
        <Link className="btn" href="/admin/users/new">
          New account
        </Link>
      </div>
      {canDeleteUsers(actor) ? null : <p className="meta">Deleting accounts is limited to administrators.</p>}
      <table className="gridtable">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
              </td>
              <td>{user.email}</td>
              <td>{user.role.name}</td>
              <td>{user.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
