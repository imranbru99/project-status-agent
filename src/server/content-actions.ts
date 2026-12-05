"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { audit } from "@/lib/audit";
import { requirePermission } from "@/lib/auth";
import { dbError, rethrowRedirect } from "@/lib/db-error";
import { checked, field, firstIssue } from "@/lib/form";
import { slugify } from "@/lib/format";
import type { ActionState } from "@/lib/notices";
import { prisma } from "@/lib/prisma";
import { ALLOWED_MIME, removeUpload, saveUpload } from "@/lib/uploads";
import { contactSchema, postSchema } from "@/lib/validators";

export async function sendContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (field(formData, "company_website")) return { ok: "Message received. The studio will reply from this desk." };
  const parsed = contactSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    company: field(formData, "company"),
    subject: field(formData, "subject"),
    body: field(formData, "body"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  try {
    await prisma.contactMessage.create({ data: parsed.data });
  } catch {
    return { error: "Could not store that message. Try again in a moment." };
  }
  return { ok: "Message received. The studio will reply from this desk." };
}

export async function savePost(formData: FormData) {
  const actor = await requirePermission("blog.manage");
  const parsed = postSchema.safeParse({
    title: field(formData, "title"),
    slug: field(formData, "slug"),
    excerpt: field(formData, "excerpt"),
    content: field(formData, "content"),
    authorName: field(formData, "authorName"),
  });
  const id = field(formData, "id");
  const path = id ? `/admin/blog/${id}` : "/admin/blog/new";
  if (!parsed.success) redirect(`${path}?error=${encodeURIComponent(firstIssue(parsed.error))}`);
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) redirect(`${path}?error=${encodeURIComponent("The slug needs a few letters.")}`);
  const published = checked(formData, "published");
  const existing = id ? await prisma.blogPost.findUnique({ where: { id } }) : null;
  if (id && !existing) redirect("/admin/blog?error=missing");
  try {
    const saved = id
      ? await prisma.blogPost.update({
          where: { id },
          data: {
            ...parsed.data,
            slug,
            published,
            publishedAt: published ? existing?.publishedAt ?? new Date() : null,
          },
        })
      : await prisma.blogPost.create({
          data: {
            ...parsed.data,
            slug,
            published,
            publishedAt: published ? new Date() : null,
          },
        });
    await audit({ actorId: actor.id, action: id ? "post.update" : "post.create", entity: "BlogPost", entityId: saved.id });
    redirect(`/admin/blog/${saved.id}?notice=post-saved`);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`${path}?error=${encodeURIComponent(dbError(error, "Could not save that field note."))}`);
  }
}

export async function deletePost(formData: FormData) {
  const actor = await requirePermission("blog.manage");
  const id = field(formData, "id");
  await prisma.blogPost.delete({ where: { id } }).catch(() => undefined);
  await audit({ actorId: actor.id, action: "post.delete", entity: "BlogPost", entityId: id });
  redirect("/admin/blog?notice=post-deleted");
}

export async function saveTestimonial(formData: FormData) {
  const actor = await requirePermission("content.manage");
  const id = field(formData, "id");
  const name = field(formData, "name").trim();
  const role = field(formData, "role").trim();
  const company = field(formData, "company").trim();
  const quote = field(formData, "quote").trim();
  const sortOrder = Number(field(formData, "sortOrder") || "0");
  if (name.length < 2 || role.length < 2 || company.length < 2 || quote.length < 20) {
    redirect("/admin/testimonials?error=" + encodeURIComponent("Name, role, company, and a 20-character quote are required."));
  }
  const data = {
    name: name.slice(0, 80),
    role: role.slice(0, 80),
    company: company.slice(0, 80),
    quote: quote.slice(0, 500),
    published: checked(formData, "published"),
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  const saved = id
    ? await prisma.testimonial.update({ where: { id }, data })
    : await prisma.testimonial.create({ data });
  await audit({ actorId: actor.id, action: "testimonial.save", entity: "Testimonial", entityId: saved.id });
  redirect("/admin/testimonials?notice=testimonial-saved");
}

export async function deleteTestimonial(formData: FormData) {
  const actor = await requirePermission("content.manage");
  const id = field(formData, "id");
  await prisma.testimonial.delete({ where: { id } }).catch(() => undefined);
  await audit({ actorId: actor.id, action: "testimonial.delete", entity: "Testimonial", entityId: id });
  redirect("/admin/testimonials?notice=testimonial-deleted");
}

export async function savePlan(formData: FormData) {
  const actor = await requirePermission("content.manage");
  const id = field(formData, "id");
  const name = field(formData, "name").trim();
  const description = field(formData, "description").trim();
  const features = field(formData, "features").trim();
  const interval = field(formData, "interval").trim() || "month";
  const price = Number(field(formData, "price"));
  const sortOrder = Number(field(formData, "sortOrder") || "0");
  if (name.length < 2 || description.length < 12 || features.length < 8 || !Number.isFinite(price) || price < 0) {
    redirect("/admin/pricing?error=" + encodeURIComponent("Name, price, description, and features are required."));
  }
  const data = {
    name: name.slice(0, 40),
    description: description.slice(0, 240),
    features: features.slice(0, 2000),
    interval: interval.slice(0, 20),
    priceCents: Math.round(price * 100),
    highlighted: checked(formData, "highlighted"),
    sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
  };
  try {
    const saved = id
      ? await prisma.pricingPlan.update({ where: { id }, data })
      : await prisma.pricingPlan.create({ data });
    await audit({ actorId: actor.id, action: "plan.save", entity: "PricingPlan", entityId: saved.id });
    redirect("/admin/pricing?notice=plan-saved");
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/admin/pricing?error=${encodeURIComponent(dbError(error, "Could not save that plan."))}`);
  }
}

export async function deletePlan(formData: FormData) {
  const actor = await requirePermission("content.manage");
  const id = field(formData, "id");
  await prisma.pricingPlan.delete({ where: { id } }).catch(() => undefined);
  await audit({ actorId: actor.id, action: "plan.delete", entity: "PricingPlan", entityId: id });
  redirect("/admin/pricing?notice=plan-deleted");
}

export async function deleteMessage(formData: FormData) {
  const actor = await requirePermission("messages.read");
  const id = field(formData, "id");
  await prisma.contactMessage.delete({ where: { id } }).catch(() => undefined);
  await audit({ actorId: actor.id, action: "message.delete", entity: "ContactMessage", entityId: id });
  redirect("/admin/messages?notice=message-deleted");
}

export async function saveMedia(formData: FormData) {
  const actor = await requirePermission("media.manage");
  const file = formData.get("file");
  const alt = field(formData, "alt").trim().slice(0, 160);
  if (!(file instanceof File) || file.size === 0) redirect("/admin/media?error=" + encodeURIComponent("Choose a file."));
  if (file.size > 2_000_000) redirect("/admin/media?error=" + encodeURIComponent("Keep files under 2 MB."));
  if (!ALLOWED_MIME.has(file.type)) redirect("/admin/media?error=" + encodeURIComponent("Use PNG, JPEG, WEBP, GIF, SVG, or PDF."));
  const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 40) || "file";
  const storedName = `${randomBytes(8).toString("hex")}-${safe}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await saveUpload(storedName, bytes);
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name.slice(0, 120),
      storedName,
      mimeType: file.type,
      size: file.size,
      alt,
      uploadedById: actor.id,
      url: "",
    },
  });
  await prisma.mediaAsset.update({ where: { id: asset.id }, data: { url: `/api/media/${asset.id}` } });
  await audit({ actorId: actor.id, action: "media.create", entity: "MediaAsset", entityId: asset.id });
  redirect("/admin/media?notice=media-saved");
}

export async function deleteMedia(formData: FormData) {
  const actor = await requirePermission("media.manage");
  const id = field(formData, "id");
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (asset) {
    await removeUpload(asset.storedName);
    await prisma.mediaAsset.delete({ where: { id } });
  }
  await audit({ actorId: actor.id, action: "media.delete", entity: "MediaAsset", entityId: id });
  redirect("/admin/media?notice=media-deleted");
}
