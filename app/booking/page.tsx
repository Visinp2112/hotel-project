import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { BookingFormClient } from "@/components/BookingFormClient";

async function BookingContent({
  searchParams,
}: {
  searchParams: Promise<{
    room?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}) {
  const params = await searchParams;
  const roomTypes = await prisma.roomType.findMany({
    include: {
      rooms: { select: { status: true } },
    },
    orderBy: { pricePerNight: "asc" },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 3);

  const initialCheckIn = params.checkIn || tomorrow.toISOString().split("T")[0];
  const initialCheckOut = params.checkOut || dayAfter.toISOString().split("T")[0];
  const initialGuests = Number(params.guests) || 2;

  const options = roomTypes.map((rt) => ({
    id: rt.id,
    slug: rt.slug,
    name: rt.name,
    subtitle: rt.subtitle,
    maxGuests: rt.maxGuests,
    pricePerNight: rt.pricePerNight,
    availableCount: rt.rooms.filter((r) => r.status === "AVAILABLE").length,
  }));

  return (
    <BookingFormClient
      roomTypes={options}
      initialRoomSlug={params.room}
      initialCheckIn={initialCheckIn}
      initialCheckOut={initialCheckOut}
      initialGuests={initialGuests}
    />
  );
}

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    room?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
  }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2]">
      <PublicNavbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-10 py-14 md:py-20 space-y-10">
        <div className="space-y-2 border-b border-[#E5E2DA] pb-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
            Direct Reservations
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252724] font-normal">
            Reserve Your Stay
          </h1>
        </div>

        <Suspense
          fallback={
            <div className="py-16 text-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
              Loading Availability
            </div>
          }
        >
          <BookingContent searchParams={searchParams} />
        </Suspense>
      </main>

      <PublicFooter />
    </div>
  );
}
