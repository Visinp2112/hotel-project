import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { PublicHomeClient } from "@/components/PublicHomeClient";

async function HomeContent() {
  const roomTypes = await prisma.roomType.findMany({
    include: {
      rooms: {
        select: { status: true },
      },
    },
    orderBy: { pricePerNight: "asc" },
  });

  const formatted = roomTypes.map((rt) => ({
    id: rt.id,
    slug: rt.slug,
    name: rt.name,
    subtitle: rt.subtitle,
    description: rt.description,
    sizeSqm: rt.sizeSqm,
    bedType: rt.bedType,
    maxGuests: rt.maxGuests,
    pricePerNight: rt.pricePerNight,
    imageUrl: rt.imageUrl,
    availableCount: rt.rooms.filter((r) => r.status === "AVAILABLE").length,
  }));

  return <PublicHomeClient roomTypes={formatted} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Sorell House
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
