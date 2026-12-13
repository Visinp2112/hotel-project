"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import { DashboardShell } from "./DashboardShell";
import type { Role } from "@/lib/generated/prisma/enums";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminSettingRow {
  id: string;
  key: string;
  value: string;
  description: string | null;
}

export interface AdminLogRow {
  id: string;
  action: string;
  details: string;
  actorEmail: string | null;
  createdAt: string;
}

const ADMIN_TABS = [
  { id: "users", label: "User Management" },
  { id: "permissions", label: "Role Permissions" },
  { id: "settings", label: "System Settings" },
  { id: "logs", label: "Activity Logs" },
];

const PERMISSION_MATRIX = [
  {
    capability: "Financial Reports & Yield Analytics",
    manager: "Full Access",
    receptionist: "Restricted",
    admin: "Full Access",
  },
  {
    capability: "Reservations, Check-In & Check-Out",
    manager: "Read Only",
    receptionist: "Full Access",
    admin: "Full Access",
  },
  {
    capability: "Room Housekeeping & Maintenance Status",
    manager: "Read Only",
    receptionist: "Full Access",
    admin: "Full Access",
  },
  {
    capability: "Staff Account Provisioning & Roles",
    manager: "Restricted",
    receptionist: "Restricted",
    admin: "Full Access",
  },
  {
    capability: "Property Settings & Audit Logs",
    manager: "Restricted",
    receptionist: "Restricted",
    admin: "Full Access",
  },
];

export function AdminDashboardClient({
  user,
  initialUsers,
  initialSettings,
  initialLogs,
}: {
  user: { name: string; email: string; role: Role };
  initialUsers: AdminUserRow[];
  initialSettings: AdminSettingRow[];
  initialLogs: AdminLogRow[];
}) {
  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState(initialUsers);
  const [settings, setSettings] = useState(initialSettings);
  const [logs] = useState(initialLogs);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<Role>("RECEPTIONIST");
  const [formError, setFormError] = useState<string | null>(null);
  const [savingUser, setSavingUser] = useState(false);
  const [savingSettingKey, setSavingSettingKey] = useState<string | null>(null);

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSavingUser(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          email: newEmail,
          password: newPassword,
          role: newRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to create user.");
        return;
      }
      setUsers((prev) => [
        {
          ...data.user,
          lastLoginAt: null,
          createdAt: new Date(data.user.createdAt).toISOString().split("T")[0],
        },
        ...prev,
      ]);
      setCreateOpen(false);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
    } finally {
      setSavingUser(false);
    }
  }

  async function toggleUserActive(userId: string, currentActive: boolean) {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive: !currentActive }),
    });
    if (!res.ok) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isActive: !currentActive } : u))
    );
  }

  async function changeUserRole(userId: string, role: Role) {
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    if (!res.ok) return;
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role } : u))
    );
  }

  async function saveSetting(key: string, value: string) {
    setSavingSettingKey(key);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (!res.ok) return;
      setSettings((prev) =>
        prev.map((s) => (s.key === key ? { ...s, value } : s))
      );
    } finally {
      setSavingSettingKey(null);
    }
  }

  return (
    <DashboardShell
      userName={user.name}
      userEmail={user.email}
      userRole={user.role}
      tabs={ADMIN_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "users" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E2DA] pb-4">
            <div>
              <h1 className="font-serif text-3xl text-[#252724] font-normal">
                Staff Accounts
              </h1>
              <p className="text-xs text-[#252724]/60 mt-1">
                Provision and manage Manager, Receptionist, and Admin access
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.16em] hover:bg-[#3a3d38] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Staff User
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-3 font-medium">Name</th>
                  <th className="py-3 font-medium">Email</th>
                  <th className="py-3 font-medium">Role</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium">Last Login</th>
                  <th className="py-3 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5 font-medium text-[#252724]">
                      {u.name}
                    </td>
                    <td className="py-3.5 text-[#252724]/75">{u.email}</td>
                    <td className="py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) =>
                          changeUserRole(u.id, e.target.value as Role)
                        }
                        className="border border-[#E5E2DA] bg-white px-2.5 py-1 text-xs"
                      >
                        <option value="MANAGER">MANAGER</option>
                        <option value="RECEPTIONIST">RECEPTIONIST</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider border ${
                          u.isActive
                            ? "border-[#737D68]/40 bg-[#737D68]/10 text-[#252724]"
                            : "border-red-200 bg-red-50 text-red-800"
                        }`}
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 text-xs text-[#252724]/60">
                      {u.lastLoginAt || "Never"}
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id, u.isActive)}
                        className="px-3 py-1 border border-[#E5E2DA] text-xs hover:border-[#252724] cursor-pointer"
                      >
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === "permissions" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-5"
        >
          <div className="border-b border-[#E5E2DA] pb-4">
            <h2 className="font-serif text-2xl text-[#252724] font-normal">
              Role Permissions Matrix
            </h2>
            <p className="text-xs text-[#252724]/60 mt-1">
              Operational access boundaries enforced across routes and API handlers
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-3 font-medium">Module / Capability</th>
                  <th className="py-3 font-medium">Manager</th>
                  <th className="py-3 font-medium">Receptionist</th>
                  <th className="py-3 font-medium">Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {PERMISSION_MATRIX.map((row) => (
                  <tr key={row.capability}>
                    <td className="py-3.5 font-medium text-[#252724]">
                      {row.capability}
                    </td>
                    <td className="py-3.5 text-[#252724]/75">{row.manager}</td>
                    <td className="py-3.5 text-[#252724]/75">
                      {row.receptionist}
                    </td>
                    <td className="py-3.5 text-[#252724]/75">{row.admin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === "settings" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-5"
        >
          <div className="border-b border-[#E5E2DA] pb-4">
            <h2 className="font-serif text-2xl text-[#252724] font-normal">
              System Settings
            </h2>
            <p className="text-xs text-[#252724]/60 mt-1">
              Property configuration persisted in PostgreSQL
            </p>
          </div>

          <div className="divide-y divide-[#E5E2DA]">
            {settings.map((setting) => (
              <SettingRow
                key={setting.id}
                setting={setting}
                saving={savingSettingKey === setting.key}
                onSave={(val) => saveSetting(setting.key, val)}
              />
            ))}
          </div>
        </motion.div>
      )}

      {activeTab === "logs" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-5"
        >
          <div className="border-b border-[#E5E2DA] pb-4">
            <h2 className="font-serif text-2xl text-[#252724] font-normal">
              Activity Logs
            </h2>
            <p className="text-xs text-[#252724]/60 mt-1">
              Recent authentication, reservation, and configuration events
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-3 font-medium">Timestamp</th>
                  <th className="py-3 font-medium">Event</th>
                  <th className="py-3 font-medium">Actor</th>
                  <th className="py-3 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 text-xs text-[#252724]/60 whitespace-nowrap">
                      {log.createdAt}
                    </td>
                    <td className="py-3 font-mono text-xs text-[#252724]">
                      {log.action}
                    </td>
                    <td className="py-3 text-xs text-[#252724]/75">
                      {log.actorEmail || "System"}
                    </td>
                    <td className="py-3 text-sm text-[#252724]/80">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Create Staff User Modal */}
      <AnimatePresence>
        {createOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#252724]/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="w-full max-w-md bg-white border border-[#E5E2DA] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
                <h3 className="font-serif text-2xl text-[#252724]">
                  Add Staff User
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="p-1 text-[#252724]/60 hover:text-[#252724] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateUser} className="space-y-4">
                <label className="block space-y-1">
                  <span className="text-xs text-[#252724]/75">Full Name</span>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                    className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-[#252724]/75">Email</span>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                    className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-[#252724]/75">Role</span>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as Role)}
                    className="w-full border border-[#E5E2DA] bg-white px-3 py-2 text-sm"
                  >
                    <option value="RECEPTIONIST">RECEPTIONIST</option>
                    <option value="MANAGER">MANAGER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-xs text-[#252724]/75">
                    Initial Password
                  </span>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                    className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                  />
                </label>

                {formError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {formError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCreateOpen(false)}
                    className="px-4 py-2 border border-[#E5E2DA] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingUser}
                    className="px-5 py-2 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.16em] disabled:opacity-50 cursor-pointer"
                  >
                    {savingUser ? "Creating..." : "Create Account"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}

function SettingRow({
  setting,
  saving,
  onSave,
}: {
  setting: AdminSettingRow;
  saving: boolean;
  onSave: (value: string) => void;
}) {
  const [val, setVal] = useState(setting.value);
  const dirty = val !== setting.value;

  return (
    <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <p className="font-mono text-xs text-[#252724]">{setting.key}</p>
        {setting.description && (
          <p className="text-xs text-[#252724]/60 mt-0.5">
            {setting.description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="border border-[#E5E2DA] px-3 py-1.5 text-sm w-48"
        />
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => onSave(val)}
          className="px-3 py-1.5 bg-[#252724] text-[#F7F6F2] text-xs disabled:opacity-40 cursor-pointer"
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}
