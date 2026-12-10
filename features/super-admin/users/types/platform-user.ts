
export type PlatformUserRole =
  | "super_admin"
  | "support_admin"
  | "finance_admin";

export type PlatformUserStatus = "active" | "inactive";

export type PlatformUser = {
  id: string;
  name: string;
  email: string;
  role: PlatformUserRole;
  status: PlatformUserStatus;
  lastActivity: string;
  joinedAt: string;
};

export const PLATFORM_USER_ROLES: PlatformUserRole[] = [
  "super_admin",
  "support_admin",
  "finance_admin",
];

export const platformUserRoleLabels: Record<PlatformUserRole, string> = {
  super_admin: "Super Admin",
  support_admin: "Support Admin",
  finance_admin: "Finance Admin",
};

export const platformUserStatusLabels: Record<PlatformUserStatus, string> = {
  active: "Active",
  inactive: "Inactive",
};


