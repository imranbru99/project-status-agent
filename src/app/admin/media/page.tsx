import { Flash } from "@/components/flash";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { dateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deleteMedia, saveMedia } from "@/server/content-actions";

export default async function MediaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("media.manage");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { uploadedBy: true } });
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <p className="kicker">Files</p>
      <h1>Paper marks and attachments.</h1>
      <form className="sheet fields" action={saveMedia}>
        <label>
          File
          <input name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,application/pdf" required />
        </label>
        <label>
          Alt text
          <input name="alt" />
        </label>
        <Submit>Upload</Submit>
      </form>
      <table className="gridtable">
        <thead>
          <tr>
            <th>File</th>
            <th>Type</th>
            <th>When</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>
                <a href={asset.url}>{asset.filename}</a>
                {asset.alt ? <div className="meta">{asset.alt}</div> : null}
              </td>
              <td>{asset.mimeType}</td>
              <td>
                {dateTime(asset.createdAt)}
                <div className="meta">{asset.uploadedBy?.name ?? "Unknown"}</div>
              </td>
              <td>
                <form action={deleteMedia}>
                  <input type="hidden" name="id" value={asset.id} />
                  <Submit>Delete</Submit>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
