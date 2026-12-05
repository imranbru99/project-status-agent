import { Flash } from "@/components/flash";
import { PostEditor } from "@/components/post-editor";
import { requirePermission } from "@/lib/auth";
import { readParam } from "@/lib/query";

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.manage");
  const query = await searchParams;
  return (
    <div className="stack">
      <Flash error={readParam(query.error)} />
      <h1>New field note</h1>
      <PostEditor />
    </div>
  );
}
