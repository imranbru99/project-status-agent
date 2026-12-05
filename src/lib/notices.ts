export type ActionState = {
  error?: string;
  ok?: string;
};

export const NOTICES: Record<string, string> = {
  "project-saved": "Project saved.",
  "project-deleted": "Project removed, along with its milestones and briefs.",
  "milestone-saved": "Milestone saved.",
  "milestone-deleted": "Milestone removed.",
  "milestone-done": "Milestone marked done.",
  "milestone-open": "Milestone reopened.",
  "note-saved": "Weekly note saved. The next brief will quote it.",
  "report-queued": "STATUS_REPORT queued. Run the job to file the brief.",
  "jobs-ran": "The job runner finished.",
  "job-queued": "STATUS_REPORT queued for every open project.",
  "job-retried": "Job queued again.",
  "settings-saved": "Studio settings saved.",
  "user-saved": "Account saved.",
  "user-deleted": "Account deleted.",
  "role-saved": "Role saved.",
  "role-deleted": "Role deleted.",
  "post-saved": "Field note saved.",
  "post-deleted": "Field note deleted.",
  "note-sent": "Notification sent.",
  "note-deleted": "Notification deleted.",
  "note-read": "Notification marked read.",
  "notes-read": "All notifications marked read.",
  "message-deleted": "Message deleted.",
  "message-sent": "Message received. The studio will reply from this desk.",
  "testimonial-saved": "Testimonial saved.",
  "testimonial-deleted": "Testimonial deleted.",
  "plan-saved": "Plan saved.",
  "plan-deleted": "Plan deleted.",
  "media-saved": "File saved.",
  "media-deleted": "File deleted.",
  "profile-saved": "Profile saved.",
  "password-saved": "Password updated. Other sessions were signed out.",
};

export const ERRORS: Record<string, string> = {
  missing: "That record is no longer on the table.",
  forbidden: "You do not have permission to do that.",
  "last-admin": "Keep at least one active administrator.",
  "own-account": "You cannot delete the account you are signed in with.",
  "system-role": "Built-in roles stay on the books. You can still edit a description and permissions.",
  "role-in-use": "Reassign people on this role before deleting it.",
  "owns-projects": "Reassign projects this person owns before deleting the account.",
  "staff-admin": "Only an administrator can change an administrator account.",
  "confirm-code": "Type the project code to remove it.",
  "bad-date": "Use a real calendar date.",
  "bad-status": "A milestone is either open or done.",
};
