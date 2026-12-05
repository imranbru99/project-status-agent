export const projectInclude = {
  owner: { select: { id: true, name: true, email: true, role: { select: { name: true } } } },
  milestones: { orderBy: { dueOn: "asc" as const } },
  reports: { orderBy: { createdAt: "desc" as const }, take: 1 },
};
