import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requireMember } from "@/lib/auth";
import { readParam } from "@/lib/query";
import { changePassword, saveProfile } from "@/server/account-actions";

export default async function DeskProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireMember();
  const query = await searchParams;
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Profile</p>
      <h1>{user.name}</h1>
      <p className="meta">{user.email}</p>
      <form className="fields" action={saveProfile}>
        <label>
          Name
          <input name="name" defaultValue={user.name} required />
        </label>
        <div className="fields two">
          <label>
            Title
            <input name="title" defaultValue={user.title} />
          </label>
          <label>
            Phone
            <input name="phone" defaultValue={user.phone} />
          </label>
        </div>
        <Submit>Save profile</Submit>
      </form>
      <form className="fields" action={changePassword}>
        <h2>Password</h2>
        <label>
          Current password
          <input name="current" type="password" autoComplete="current-password" required />
        </label>
        <label>
          New password
          <input name="password" type="password" autoComplete="new-password" required />
        </label>
        <label>
          Confirm
          <input name="confirm" type="password" autoComplete="new-password" required />
        </label>
        <Submit>Update password</Submit>
      </form>
    </div>
  );
}
