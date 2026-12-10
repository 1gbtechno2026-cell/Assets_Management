"use client";

import { useEffect, useState } from "react";

import type { Email } from "@/types/email";
import { getExpiryStatus, listEmails } from "@/features/emails/api";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: number;
  tone?: "warning" | "critical";
}

function StatTile({ label, value, tone }: StatTileProps) {
  return (
    <div className="rounded-xl border p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-1 text-3xl font-semibold",
          tone === "warning" && "text-amber-600 dark:text-amber-400",
          tone === "critical" && "text-destructive"
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function DashboardView() {
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listEmails().then((result) => {
      setEmails(result);
      setLoading(false);
    });
  }, []);

  const total = emails.length;
  const expiringSoon = emails.filter((e) => getExpiryStatus(e.expireDate) === "expiring-soon").length;
  const expired = emails.filter((e) => getExpiryStatus(e.expireDate) === "expired").length;

  const byDepartment = Object.entries(
    emails.reduce<Record<string, number>>((acc, e) => {
      acc[e.department.name] = (acc[e.department.name] ?? 0) + 1;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const maxDeptCount = Math.max(1, ...byDepartment.map(([, count]) => count));

  if (loading) {
    return <div className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-muted-foreground">Loading dashboard...</div>;
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-8">
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="text-sm text-muted-foreground">An overview of your tracked email accounts.</p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Total emails" value={total} />
        <StatTile label="Expiring soon" value={expiringSoon} tone="warning" />
        <StatTile label="Expired" value={expired} tone="critical" />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-medium text-muted-foreground">By department</h2>
        <div className="mt-3 flex flex-col gap-2">
          {byDepartment.length === 0 ? (
            <p className="text-sm text-muted-foreground">No emails yet.</p>
          ) : (
            byDepartment.map(([name, count]) => (
              <div key={name} className="flex items-center gap-3">
                <span className="w-32 shrink-0 truncate text-sm">{name}</span>
                <div className="h-6 flex-1 overflow-hidden rounded-md bg-muted">
                  <div
                    className="h-full rounded-r-sm bg-primary"
                    style={{ width: `${(count / maxDeptCount) * 100}%` }}
                  />
                </div>
                <span className="w-6 shrink-0 text-right text-sm font-medium tabular-nums">{count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
