import { z } from "zod";
import { MILESTONE_STATUSES } from "@/lib/constants";

export const emailSchema = z
  .string()
  .trim()
  .min(3, "Enter an email address.")
  .max(160, "That email is too long.")
  .email("Enter a valid email address.")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const nameSchema = z.string().trim().min(2, "Enter a name.").max(80, "That name is too long.");

export const codeSchema = z
  .string()
  .trim()
  .min(2, "Give the project a short code.")
  .max(12, "Keep the code to 12 characters.")
  .regex(/^[A-Za-z0-9][A-Za-z0-9-]*$/, "Use letters, numbers, and hyphens.")
  .transform((value) => value.toUpperCase());

export const projectSchema = z.object({
  name: z.string().trim().min(3, "Name the project.").max(80, "That name is too long."),
  code: codeSchema,
  clientName: z.string().trim().max(80, "Client name is too long."),
  summary: z.string().trim().min(20, "Write a summary of at least 20 characters.").max(800, "That summary is too long."),
  weeklyNote: z.string().trim().max(2000, "Keep the weekly note under 2000 characters."),
  ownerId: z.string().trim().min(1, "Choose an owner."),
});

export const milestoneSchema = z.object({
  projectId: z.string().trim().min(1, "Choose a project."),
  title: z.string().trim().min(3, "Name the milestone.").max(140, "That title is too long."),
  detail: z.string().trim().max(2000, "That detail is too long."),
  status: z.enum(MILESTONE_STATUSES),
});

export const noteSchema = z.string().trim().max(2000, "Keep the weekly note under 2000 characters.");

export const contactSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: z.string().trim().max(30, "Phone number is too long."),
  company: z.string().trim().max(80, "Company name is too long."),
  subject: z.string().trim().min(4, "Add a subject.").max(140, "Subject is too long."),
  body: z.string().trim().min(20, "Tell us a little more, at least 20 characters.").max(5000, "That message is too long."),
});

export const roleNameSchema = z
  .string()
  .trim()
  .min(2, "Role name is too short.")
  .max(32)
  .regex(/^[A-Z][A-Z0-9_]*$/, "Use uppercase letters, numbers, and underscores. Start with a letter.");

export const postSchema = z.object({
  title: z.string().trim().min(6, "Title is too short.").max(140),
  slug: z.string().trim().max(80),
  excerpt: z.string().trim().min(20, "Excerpt should be at least 20 characters.").max(280),
  content: z.string().trim().min(80, "Write a fuller note.").max(20000),
  authorName: z.string().trim().min(2).max(80),
});

export const profileSchema = z.object({
  name: nameSchema,
  title: z.string().trim().max(80, "Title is too long."),
  phone: z.string().trim().max(30, "Phone number is too long."),
});
