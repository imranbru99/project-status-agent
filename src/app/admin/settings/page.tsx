import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { readParam } from "@/lib/query";
import { foldSettings } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.manage");
  const query = await searchParams;
  const settings = await foldSettings();
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Settings</p>
      <h1>Studio flag</h1>
      <p>
        reportEnabled controls the STATUS_REPORT job. On, the job writes a brief for each open project. Off, the job
        finishes and leaves existing briefs unchanged.
      </p>
      <form className="fields" action={saveSettings}>
        <label>
          Product name
          <input name="productName" defaultValue={settings.productName} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={settings.supportEmail} />
        </label>
        <label className="check">
          <input name="reportEnabled" type="checkbox" defaultChecked={settings.reportEnabled} />
          reportEnabled
        </label>
        <Submit>Save settings</Submit>
      </form>
    </div>
  );
}
