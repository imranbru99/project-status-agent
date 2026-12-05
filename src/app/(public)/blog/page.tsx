import type { Metadata } from "next";
import Link from "next/link";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Field notes" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <section className="wrap section stack">
      <p className="kicker">Field notes</p>
      <h1>Writing that belongs next to the numbers.</h1>
      {posts.length === 0 ? <p>No field notes are published yet.</p> : null}
      <div className="stack">
        {posts.map((post) => (
          <article className="sheet stack" key={post.id}>
            <p className="kicker">{post.publishedAt ? longDate(post.publishedAt) : "Draft"} · {post.authorName}</p>
            <h2>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
