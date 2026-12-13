import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

async function AdminContent() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") {
    redirect(getDashboardPathForRole(user.role));
  }

  const [users, settings, logs] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.hotelSetting.findMany({
      orderBy: { key: "asc" },
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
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
          ? u.lastLoginAt.toISOString().replace("T", " ").slice(0, 16)
          : null,
        createdAt: u.createdAt.toISOString().split("T")[0],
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
        createdAt: l.createdAt.toISOString().replace("T", " ").slice(0, 16),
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
