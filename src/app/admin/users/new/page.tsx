import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { saveUser } from "@/server/admin-actions";

export default async function NewUserPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  const choices = actor.role.name === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <div className="stack">
      <Flash error={readParam(query.error)} />
      <p className="kicker">New account</p>
      <h1>Add a person.</h1>
      <form className="fields" action={saveUser}>
        <div className="fields two">
          <label>
            Name
            <input name="name" required />
          </label>
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Title
            <input name="title" />
          </label>
          <label>
            Phone
            <input name="phone" />
          </label>
        </div>
        <label>
          Role
          <select name="roleId" defaultValue={choices.find((role) => role.name === "USER")?.id ?? choices[0]?.id}>
            {choices.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Temporary password
          <input name="password" type="password" required />
        </label>
        <label className="check">
          <input name="active" type="checkbox" defaultChecked />
          Active
        </label>
        <Submit>Create account</Submit>
      </form>
    </div>
  );
}
