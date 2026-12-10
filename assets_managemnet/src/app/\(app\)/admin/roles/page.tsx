"use client";

import { useState } from "react";
import { ROLE_CONFIGS, getRoleDescription } from "@/lib/auth/rbac";
import { Check, Lock, Eye, Edit2, Users } from "lucide-react";

export default function RolesPage() {
  const roles = Object.values(ROLE_CONFIGS).sort((a, b) => b.priority - a.priority);
  const [selectedRole, setSelectedRole] = useState(roles[0]?.name);

  const selectedRoleConfig = roles.find((r) => r.name === selectedRole);

  return (
    <div className="p-6">
      <div className="max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Role Management</h1>
          <p className="text-slate-600">View and manage user roles and permissions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Roles List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900">Roles</h3>
              </div>
              <div className="divide-y divide-slate-200">
                {roles.map((role) => (
                  <button
                    key={role.name}
                    onClick={() => setSelectedRole(role.name)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      selectedRole === role.name
                        ? "bg-purple-50 border-l-4 border-l-purple-600 text-purple-900"
                        : "hover:bg-slate-50 text-slate-900"
                    }`}
                  >
                    <div className="font-medium">{role.label}</div>
                    <div className="text-sm text-slate-600">{role.permissions.length} permissions</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Role Details */}
          <div className="lg:col-span-2">
            {selectedRoleConfig && (
              <div className="space-y-6">
                {/* Role Header */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{selectedRoleConfig.label}</h2>
                      <p className="text-slate-600 mt-1">{selectedRoleConfig.description}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-purple-600">
                        {selectedRoleConfig.priority}
                      </div>
                      <div className="text-xs text-slate-600 mt-1">Priority Level</div>
                    </div>
                  </div>

                  {/* Key Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div>
                      <div className="text-sm text-slate-600 mb-1">Permissions</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {selectedRoleConfig.permissions.length}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-slate-600 mb-1">Access Level</div>
                      <div className="text-2xl font-bold text-slate-900">
                        {selectedRoleConfig.priority >= 100
                          ? "Full"
                          : selectedRoleConfig.priority >= 50
                            ? "Dept"
                            : selectedRoleConfig.priority >= 10
                              ? "Own"
                              : "Read"}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Permissions List */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Permissions</h3>
                  <div className="space-y-3">
                    {selectedRoleConfig.permissions.map((perm) => (
                      <div
                        key={perm.name}
                        className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg"
                      >
                        <Check className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <div className="font-medium text-slate-900">{perm.name}</div>
                          <div className="text-sm text-slate-600">{perm.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Capabilities */}
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-slate-900 mb-4">Capabilities</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Users className="h-5 w-5 text-slate-600" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm">Users</div>
                        <div className="text-xs text-slate-600">
                          {selectedRoleConfig.name === "admin"
                            ? "Full access"
                            : selectedRoleConfig.name === "manager"
                              ? "Department"
                              : "Read-only"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Eye className="h-5 w-5 text-slate-600" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm">Data View</div>
                        <div className="text-xs text-slate-600">
                          {selectedRoleConfig.name === "admin"
                            ? "All data"
                            : selectedRoleConfig.name === "manager"
                              ? "Department"
                              : selectedRoleConfig.name === "employee"
                                ? "Own only"
                                : "Read-only"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Lock className="h-5 w-5 text-slate-600" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm">Editing</div>
                        <div className="text-xs text-slate-600">
                          {selectedRoleConfig.name === "admin"
                            ? "Full editing"
                            : selectedRoleConfig.name === "manager"
                              ? "Department items"
                              : selectedRoleConfig.name === "employee"
                                ? "Own items"
                                : "No editing"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Edit2 className="h-5 w-5 text-slate-600" />
                      <div>
                        <div className="font-medium text-slate-900 text-sm">Management</div>
                        <div className="text-xs text-slate-600">
                          {selectedRoleConfig.name === "admin"
                            ? "Full access"
                            : selectedRoleConfig.name === "manager"
                              ? "Department mgmt"
                              : "Limited"}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Role Hierarchy */}
        <div className="mt-8 bg-white rounded-lg border border-slate-200 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Role Hierarchy</h3>
          <div className="space-y-3">
            {roles.map((role, index) => (
              <div key={role.name} className="flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center font-semibold text-purple-600"
                    >
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{role.label}</div>
                      <div className="text-sm text-slate-600">{role.description}</div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-slate-100 text-slate-800">
                    Priority: {role.priority}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-600 mt-4">
            Admins have the highest priority and can perform all actions. Viewers have the lowest priority
            and can only view data.
          </p>
        </div>
      </div>
    </div>
  );
}
