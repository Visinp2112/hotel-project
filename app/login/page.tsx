"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Lock } from "lucide-react";

const DEMO_ACCOUNTS = [
  {
    label: "Manager",
    email: "manager@sorellhouse.com",
    password: "Manager123!",
  },
  {
    label: "Receptionist",
    email: "reception@sorellhouse.com",
    password: "Reception123!",
  },
  {
    label: "Admin",
    email: "admin@sorellhouse.com",
    password: "Admin123!",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col justify-between p-6 md:p-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#737D68] hover:text-[#252724] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Sorell House
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md mx-auto bg-white border border-[#E5E2DA] p-8 sm:p-10 space-y-8"
      >
        <div className="space-y-2 border-b border-[#E5E2DA] pb-6">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
            <Lock className="w-3.5 h-3.5" />
            <span>Staff Operations</span>
          </div>
          <h1 className="font-serif text-3xl text-[#252724] font-normal">
            Sign In
          </h1>
          <p className="text-xs text-[#252724]/65">
            Access your role-assigned Sorell House workspace.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs text-[#252724]/75">Work Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@sorellhouse.com"
              required
              className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs text-[#252724]/75">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
            />
          </label>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.18em] hover:bg-[#3a3d38] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="pt-5 border-t border-[#E5E2DA] space-y-3">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
            Staff Quick Fill
          </p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.password);
                  setError(null);
                }}
                className="px-2.5 py-2 border border-[#E5E2DA] text-xs text-[#252724] hover:border-[#252724] hover:bg-[#F7F6F2] transition-colors cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#252724]/65 text-center">
          Need a staff account?{" "}
          <Link href="/register" className="text-[#252724] underline">
            Register here
          </Link>
        </p>
      </motion.div>

      <div className="text-center text-xs text-[#252724]/50">
        Sorell House Internal Hospitality System
      </div>
    </div>
  );
}
