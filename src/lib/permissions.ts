import { STAFF_DENIED, type PermissionKey } from "@/lib/constants";

type PermUser = { role: { name: string; permissions: { permission: { key: string } }[] } };

export function hasPermission(user: PermUser, key: string) {
  return user.role.permissions.some((row) => row.permission.key === key);
}

export function canDeleteUsers(user: PermUser) {
  return user.role.name === "ADMIN" && hasPermission(user, "users.delete");
}

export function canEditRoles(user: PermUser) {
  return user.role.name === "ADMIN" && hasPermission(user, "roles.manage");
}

export function staffDenied(key: string) {
  return STAFF_DENIED.has(key as PermissionKey);
}
