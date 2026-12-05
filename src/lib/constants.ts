export const APP_ZONE = "UTC";

export const JOB_STATUS_REPORT = "STATUS_REPORT";

export const MILESTONE_STATUSES = ["open", "done"] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const PERMISSIONS = [
  ["projects.read", "Read projects, milestones, weekly notes, and filed briefs"],
  ["projects.manage", "Create and edit projects and weekly notes"],
  ["milestones.manage", "Add, update, and remove milestones"],
  ["reports.generate", "Queue a STATUS_REPORT job for one project or the whole table"],
  ["reports.export", "Download the project CSV"],
  ["users.read", "View accounts"],
  ["users.write", "Create and update accounts"],
  ["users.delete", "Delete accounts"],
  ["roles.manage", "Create and edit roles and their permissions"],
  ["audit.read", "Read the audit log"],
  ["jobs.manage", "View the job queue and run pending jobs"],
  ["settings.manage", "Edit studio settings and the report flag"],
  ["blog.manage", "Write and publish field notes"],
  ["notifications.manage", "Send and remove notifications"],
  ["messages.read", "Read contact messages"],
  ["media.manage", "Upload and remove files"],
  ["content.manage", "Edit testimonials and pricing plans"],
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number][0];

export const STAFF_DENIED = new Set<PermissionKey>(["users.delete", "roles.manage"]);

export const USER_PERMISSIONS: PermissionKey[] = ["projects.read"];

export const SYSTEM_ROLES = ["ADMIN", "STAFF", "USER"] as const;
