"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export function PublicNavbar({ overlay = false }: { overlay?: boolean }) {
  const [open, setOpen] = useState(false);

  const linkClass = overlay
    ? "text-[#F7F6F2]/90 hover:text-white transition-colors"
    : "text-[#252724]/80 hover:text-[#252724] transition-colors";

  return (
    <header
      className={`w-full z-40 ${
        overlay
          ? "absolute top-0 left-0 border-b border-white/15"
          : "sticky top-0 bg-[#F7F6F2]/95 backdrop-blur-sm border-b border-[#E5E2DA]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link
          href="/"
          className={`font-serif text-2xl tracking-wide ${
            overlay ? "text-[#F7F6F2]" : "text-[#252724]"
          }`}
        >
          Sorell House
        </Link>

        <nav className="hidden md:flex items-center gap-10 text-xs uppercase tracking-[0.18em]">
          <Link href="/#suites" className={linkClass}>
            Suites
          </Link>
          <Link href="/#facilities" className={linkClass}>
            Sanctuary
          </Link>
          <Link href="/booking" className={linkClass}>
            Reserve
          </Link>
          <Link
            href="/login"
            className={`px-4 py-2 border transition-colors ${
              overlay
                ? "border-white/30 text-[#F7F6F2] hover:bg-white hover:text-[#252724]"
                : "border-[#252724]/25 text-[#252724] hover:bg-[#252724] hover:text-[#F7F6F2]"
            }`}
          >
            Staff Portal
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation"
          className={`md:hidden p-2 ${
            overlay ? "text-[#F7F6F2]" : "text-[#252724]"
          }`}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-[#F7F6F2] border-b border-[#E5E2DA] px-6 py-6 flex flex-col gap-4 text-xs uppercase tracking-[0.18em] text-[#252724]"
          >
            <Link href="/#suites" onClick={() => setOpen(false)}>
              Suites
            </Link>
            <Link href="/#facilities" onClick={() => setOpen(false)}>
              Sanctuary
            </Link>
            <Link href="/booking" onClick={() => setOpen(false)}>
              Reserve
            </Link>
            <Link href="/login" onClick={() => setOpen(false)} className="pt-2 border-t border-[#E5E2DA]">
              Staff Portal
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
