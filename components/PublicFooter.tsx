import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#E5E2DA] bg-[#F7F6F2] text-[#252724]">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-16 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <p className="font-serif text-2xl">Sorell House</p>
          <p className="text-sm text-[#252724]/70 max-w-sm leading-relaxed">
            An intimate 28-room architectural house designed around natural light,
            limestone courtyards, and unhurried hospitality.
          </p>
        </div>

        <div className="md:col-span-3 space-y-3 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            Property
          </p>
          <p className="text-[#252724]/80">Jalan Kemang Timur 42</p>
          <p className="text-[#252724]/80">Jakarta Selatan 12730</p>
          <p className="text-[#252724]/80">Check-in 14:00 · Check-out 12:00</p>
        </div>

        <div className="md:col-span-2 space-y-3 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            Explore
          </p>
          <div className="flex flex-col gap-2 text-[#252724]/80">
            <Link href="/#suites" className="hover:text-[#252724]">
              Suites
            </Link>
            <Link href="/#facilities" className="hover:text-[#252724]">
              Dining &amp; Thermal Bath
            </Link>
            <Link href="/booking" className="hover:text-[#252724]">
              Reservations
            </Link>
          </div>
        </div>

        <div className="md:col-span-2 space-y-3 text-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            Operations
          </p>
          <div className="flex flex-col gap-2 text-[#252724]/80">
            <Link href="/login" className="hover:text-[#252724]">
              Staff Sign In
            </Link>
            <Link href="/register" className="hover:text-[#252724]">
              Staff Registration
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E5E2DA] py-6 px-6 md:px-10 max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center text-xs text-[#252724]/55 gap-2">
        <span>&copy; 2026 Sorell House Hospitality</span>
        <span>Crafted for quiet stays</span>
      </div>
    </footer>
  );
}
