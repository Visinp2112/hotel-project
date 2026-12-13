import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";

async function DashboardRedirector() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  redirect(getDashboardPathForRole(user.role));
  return null;
}

export default function DashboardIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Workspace
        </div>
      }
    >
      <DashboardRedirector />
    </Suspense>
  );
}
