import { notFound } from "next/navigation";
import { Flash } from "@/components/flash";
import { PostEditor } from "@/components/post-editor";
import { Submit } from "@/components/submit";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readParam } from "@/lib/query";
import { deletePost } from "@/server/content-actions";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("blog.manage");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="stack">
      <Flash notice={readParam(query.notice)} error={readParam(query.error)} />
      <h1>{post.title}</h1>
      <PostEditor post={post} />
      <form action={deletePost}>
        <input type="hidden" name="id" value={post.id} />
        <Submit>Delete field note</Submit>
      </form>
    </div>
  );
}
