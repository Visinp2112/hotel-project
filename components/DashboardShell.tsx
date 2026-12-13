"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { LogOut, ExternalLink } from "lucide-react";
import type { Role } from "@/lib/generated/prisma/enums";

export interface NavTab {
  id: string;
  label: string;
}

export function DashboardShell({
  userName,
  userEmail,
  userRole,
  tabs,
  activeTab,
  onTabChange,
  children,
}: {
  userName: string;
  userEmail: string;
  userRole: Role;
  tabs: NavTab[];
  activeTab: string;
  onTabChange: (id: string) => void;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#252724] flex flex-col">
      {/* Top Operational Bar */}
      <header className="bg-white border-b border-[#E5E2DA] sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <span className="font-serif text-xl tracking-wide text-[#252724]">
              Sorell House
            </span>
            <span className="hidden sm:inline-block h-4 w-px bg-[#E5E2DA]" />
            <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
              {userRole} Workspace
            </span>
          </div>

          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#252724]/70 hover:text-[#252724] transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <div className="text-right hidden md:block">
              <p className="text-xs font-medium text-[#252724]">{userName}</p>
              <p className="text-[11px] text-[#252724]/55">{userEmail}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#E5E2DA] text-xs text-[#252724] hover:border-[#252724] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>

        {/* Role-Specific Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-6 overflow-x-auto border-t border-[#E5E2DA]/70">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative py-3 text-xs uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer ${
                  isActive
                    ? "text-[#252724] font-medium"
                    : "text-[#252724]/55 hover:text-[#252724]"
                }`}
              >
                {tab.label}
                {isActive && (
                  <motion.div
                    layoutId="dashboard-active-tab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#252724]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
