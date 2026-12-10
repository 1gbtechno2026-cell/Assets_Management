"use client";

import Link from "next/link";
import { Users, Shield, Mail, Settings } from "lucide-react";

interface AdminCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  count?: number;
  color: "purple" | "blue" | "green" | "orange";
}

const colorClasses = {
  purple: "bg-purple-100 text-purple-600",
  blue: "bg-blue-100 text-blue-600",
  green: "bg-green-100 text-green-600",
  orange: "bg-orange-100 text-orange-600",
};

export default function AdminDashboard() {
  const adminCards: AdminCard[] = [
    {
      title: "User Management",
      description: "Create, edit, and delete users",
      icon: <Users className="h-8 w-8" />,
      href: "/admin/users",
      count: 3,
      color: "purple",
    },
    {
      title: "Role Management",
      description: "View and manage roles and permissions",
      icon: <Shield className="h-8 w-8" />,
      href: "/admin/roles",
      count: 4,
      color: "blue",
    },
    {
      title: "Email Management",
      description: "View all organizational emails",
      icon: <Mail className="h-8 w-8" />,
      href: "/emails",
      count: 150,
      color: "green",
    },
    {
      title: "System Settings",
      description: "Configure system-wide settings",
      icon: <Settings className="h-8 w-8" />,
      href: "/settings",
      color: "orange",
    },
  ];

  const stats = [
    { label: "Total Users", value: "3", trend: "up" },
    { label: "Active Roles", value: "4", trend: "stable" },
    { label: "2FA Enabled", value: "0", trend: "up" },
    { label: "Total Emails", value: "150", trend: "up" },
  ];

  return (
    <div className="p-6">
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Admin Dashboard</h1>
          <p className="text-slate-600">System administration and user management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
              <div className="text-sm text-slate-600 mb-2">{stat.label}</div>
              <div className="flex items-end justify-between">
                <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
                <div
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    stat.trend === "up"
                      ? "bg-green-100 text-green-800"
                      : "bg-slate-100 text-slate-800"
                  }`}
                >
                  {stat.trend === "up" ? "↑" : "→"} {stat.trend}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Admin Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {adminCards.map((card) => (
            <Link key={card.href} href={card.href}>
              <div className="h-full bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all p-6 cursor-pointer">
                <div className={`${colorClasses[card.color]} rounded-lg p-4 w-fit mb-4`}>
                  {card.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{card.title}</h3>
                <p className="text-slate-600 text-sm mb-4">{card.description}</p>
                {card.count !== undefined && (
                  <div className="text-2xl font-bold text-slate-900">{card.count}</div>
                )}
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* System Info */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">System Information</h3>
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Application</span>
                <span className="font-medium text-slate-900">Assets Management</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Version</span>
                <span className="font-medium text-slate-900">1.0.0</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Status</span>
                <span className="font-medium text-green-600">✓ Running</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-600">Database</span>
                <span className="font-medium text-slate-900">SQLite</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Role Distribution</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Admin</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-600" style={{ width: "25%" }}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-900 w-8 text-right">1</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Manager</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: "25%" }}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-900 w-8 text-right">1</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Employee</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-green-600" style={{ width: "25%" }}></div>
                  </div>
                  <span className="text-sm font-medium text-slate-900 w-8 text-right">1</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">🎯 Features Enabled</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Email & Password Authentication</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Google Authenticator 2FA</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Role-Based Access Control</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Encrypted Data Storage</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Backup Codes & Recovery</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-green-600 font-bold">✓</span>
              <span className="text-slate-700">Admin Dashboard</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
