"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, LayoutDashboard, Mail, Settings, User, Shield, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles?: string[]; // If undefined, show for all roles
  divider?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Emails", href: "/emails", icon: Mail },
  { label: "Cards", href: "/cards", icon: CreditCard },
  { label: "Profile", href: "/profile", icon: User },

  // Admin section
  { label: "Admin", href: "#", divider: true, roles: ["admin"] },
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, roles: ["admin"] },
  { label: "Users", href: "/admin/users", icon: Users, roles: ["admin"] },
  { label: "Roles", href: "/admin/roles", icon: Shield, roles: ["admin"] },

  // Settings section
  { label: "Account", href: "#", divider: true },
  { label: "2FA Settings", href: "/profile/2fa", icon: Shield },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  // Default to employee role (in production, get from session)
  const userRole = "admin";

  // Filter items based on role
  const filteredItems = NAV_ITEMS.filter((item) => {
    if (item.divider) return true; // Always show dividers
    if (!item.roles) return true; // Show items without role restrictions
    return item.roles.includes(userRole);
  });

  return (
    <aside className="flex h-full w-56 shrink-0 flex-col border-r bg-background">
      <div className="flex h-14 items-center px-4">
        <span className="text-base font-semibold tracking-tight">Assets Management</span>
      </div>

      <nav className="flex flex-col gap-0.5 px-2 py-2">
        {filteredItems.map((item) => {
          // Handle divider
          if (item.divider) {
            return (
              <div key={item.href} className="px-3 py-3 mt-2 first:mt-0">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {item.label}
                </div>
              </div>
            );
          }

          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon!;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
