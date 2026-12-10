import { SessionPayload } from "@/types/auth";

export type Role = "admin" | "manager" | "employee" | "viewer";

export interface Permission {
  name: string;
  description: string;
}

export interface RoleConfig {
  name: Role;
  label: string;
  description: string;
  permissions: Permission[];
  priority: number; // Higher = more privileged
}

export const ROLE_CONFIGS: Record<Role, RoleConfig> = {
  admin: {
    name: "admin",
    label: "Admin",
    description: "Full system access",
    permissions: [
      { name: "manage:users", description: "Create, edit, delete users" },
      { name: "manage:roles", description: "Create, edit, delete roles" },
      { name: "manage:permissions", description: "Manage permissions" },
      { name: "view:all", description: "View all data" },
      { name: "create:emails", description: "Create emails" },
      { name: "edit:emails", description: "Edit any email" },
      { name: "delete:emails", description: "Delete any email" },
      { name: "manage:departments", description: "Manage departments" },
    ],
    priority: 100,
  },
  manager: {
    name: "manager",
    label: "Manager",
    description: "Department-level access",
    permissions: [
      { name: "manage:department_users", description: "Manage department users" },
      { name: "view:department", description: "View department data" },
      { name: "create:emails", description: "Create emails" },
      { name: "edit:emails", description: "Edit department emails" },
      { name: "delete:emails", description: "Delete department emails" },
      { name: "view:reports", description: "View department reports" },
    ],
    priority: 50,
  },
  employee: {
    name: "employee",
    label: "Employee",
    description: "Own records access",
    permissions: [
      { name: "view:own_emails", description: "View own emails" },
      { name: "create:own_emails", description: "Create own emails" },
      { name: "edit:own_emails", description: "Edit own emails" },
      { name: "view:profile", description: "View own profile" },
    ],
    priority: 10,
  },
  viewer: {
    name: "viewer",
    label: "Viewer",
    description: "Read-only access",
    permissions: [
      { name: "view:department", description: "View department data (read-only)" },
      { name: "view:profile", description: "View own profile" },
    ],
    priority: 1,
  },
};

export function hasPermission(role: Role | undefined, permission: string): boolean {
  if (!role || !ROLE_CONFIGS[role]) {
    return false;
  }

  const config = ROLE_CONFIGS[role];
  return config.permissions.some((p) => p.name === permission);
}

export function canAccessDashboard(role: Role | undefined): boolean {
  return !!role && ["admin", "manager", "employee", "viewer"].includes(role);
}

export function canManageUsers(role: Role | undefined): boolean {
  return hasPermission(role, "manage:users");
}

export function canManageRoles(role: Role | undefined): boolean {
  return hasPermission(role, "manage:roles");
}

export function canViewAllData(role: Role | undefined): boolean {
  return hasPermission(role, "view:all");
}

export function canViewDepartmentData(role: Role | undefined): boolean {
  return hasPermission(role, "view:department") || hasPermission(role, "view:all");
}

export function canCreateEmails(role: Role | undefined): boolean {
  return hasPermission(role, "create:emails") || hasPermission(role, "create:own_emails");
}

export function canEditEmails(role: Role | undefined, isOwner: boolean = false): boolean {
  if (hasPermission(role, "edit:emails")) return true;
  if (isOwner && hasPermission(role, "edit:own_emails")) return true;
  return false;
}

export function canDeleteEmails(role: Role | undefined, isOwner: boolean = false): boolean {
  if (hasPermission(role, "delete:emails")) return true;
  return false;
}

export function getRoleLabel(role: Role | undefined): string {
  if (!role || !ROLE_CONFIGS[role]) {
    return "Unknown";
  }
  return ROLE_CONFIGS[role].label;
}

export function getRoleDescription(role: Role | undefined): string {
  if (!role || !ROLE_CONFIGS[role]) {
    return "Unknown role";
  }
  return ROLE_CONFIGS[role].description;
}

export function getAllRoles(): RoleConfig[] {
  return Object.values(ROLE_CONFIGS).sort((a, b) => b.priority - a.priority);
}

export function requireRole(requiredRole: Role | Role[]) {
  return (userRole: Role | undefined) => {
    if (!userRole) return false;

    if (Array.isArray(requiredRole)) {
      return requiredRole.includes(userRole);
    }

    return userRole === requiredRole;
  };
}

export function requirePermission(permission: string) {
  return (userRole: Role | undefined) => {
    return hasPermission(userRole, permission);
  };
}
