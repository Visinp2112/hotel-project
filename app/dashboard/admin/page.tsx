import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  fetchBackendApi,
  type ApiActivityLog,
  type ApiSetting,
  type ApiUser,
} from "@/lib/backend-api";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminContent() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") {
    redirect(getDashboardPathForRole(user.role));
  }

  const [{ users }, { settings }, { logs }] = await Promise.all([
    fetchBackendApi<{ users: ApiUser[] }>("/api/users"),
    fetchBackendApi<{ settings: ApiSetting[] }>("/api/settings"),
    fetchBackendApi<{ logs: ApiActivityLog[] }>("/api/activity-logs"),
  ]);

  return (
    <AdminDashboardClient
      user={{ name: user.name, email: user.email, role: user.role }}
      initialUsers={users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt
          ? new Date(u.lastLoginAt).toISOString().replace("T", " ").slice(0, 16)
          : null,
        createdAt: new Date(u.createdAt).toISOString().split("T")[0],
      }))}
      initialSettings={settings.map((s) => ({
        id: s.id,
        key: s.key,
        value: s.value,
        description: s.description,
      }))}
      initialLogs={logs.map((l) => ({
        id: l.id,
        action: l.action,
        details: l.details,
        actorEmail: l.actorEmail,
        createdAt: new Date(l.createdAt).toISOString().replace("T", " ").slice(0, 16),
      }))}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Admin Console
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
