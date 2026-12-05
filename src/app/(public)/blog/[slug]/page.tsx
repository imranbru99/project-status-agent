import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/rich-text";
import { longDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  return { title: post?.title ?? "Field note" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || !post.published) notFound();
  return (
    <section className="wrap section stack">
      <p className="kicker">
        {post.publishedAt ? longDate(post.publishedAt) : "Field note"} · {post.authorName}
      </p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      <RichText text={post.content} />
      <Link className="btn btn-ghost" href="/blog">
        All field notes
      </Link>
    </section>
  );
}
