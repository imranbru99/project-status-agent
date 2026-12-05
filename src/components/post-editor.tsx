import { Submit } from "@/components/submit";
import { savePost } from "@/server/content-actions";

export function PostEditor({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  return (
    <form className="fields" action={savePost}>
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title ?? ""} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug ?? ""} placeholder="leave blank to build one from the title" />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt ?? ""} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content ?? ""} style={{ minHeight: "14rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName ?? "Statusfold desk"} />
      </label>
      <label className="check">
        <input name="published" type="checkbox" defaultChecked={post?.published ?? false} />
        Published
      </label>
      <Submit>{post ? "Save field note" : "Create field note"}</Submit>
    </form>
  );
}
