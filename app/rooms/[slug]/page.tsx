import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { PublicNavbar } from "@/components/PublicNavbar";
import { PublicFooter } from "@/components/PublicFooter";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";

async function RoomDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const roomType = await prisma.roomType.findUnique({
    where: { slug },
    include: {
      rooms: {
        select: { id: true, roomNumber: true, status: true },
        orderBy: { roomNumber: "asc" },
      },
    },
  });

  if (!roomType) {
    notFound();
  }

  const availableRooms = roomType.rooms.filter((r) => r.status === "AVAILABLE");

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen flex flex-col bg-[#F7F6F2]">
        <PublicNavbar />

        <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-10 py-12 md:py-16 space-y-14">
          <Link
            href="/#suites"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#737D68] hover:text-[#252724] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Suites
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Image Gallery */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E5E2DA]">
                <Image
                  src={roomType.imageUrl}
                  alt={roomType.name}
                  fill
                  priority
                  className="object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {roomType.gallery.slice(1).map((imgUrl, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#E5E2DA]"
                  >
                    <Image
                      src={imgUrl}
                      alt={`${roomType.name} view ${idx + 2}`}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Structured Room Information */}
            <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28">
              <div className="space-y-3 border-b border-[#E5E2DA] pb-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
                  {availableRooms.length > 0
                    ? `${availableRooms.length} of ${roomType.rooms.length} suites available`
                    : "Currently occupied"}
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl text-[#252724] font-normal">
                  {roomType.name}
                </h1>
                <p className="text-sm text-[#737D68]">{roomType.subtitle}</p>
              </div>

              <p className="text-sm text-[#252724]/80 leading-relaxed">
                {roomType.description}
              </p>

              <dl className="grid grid-cols-3 gap-4 border-y border-[#E5E2DA] py-5 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                    Dimensions
                  </dt>
                  <dd className="mt-1 font-medium text-[#252724]">
                    {roomType.sizeSqm} m&sup2;
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                    Bedding
                  </dt>
                  <dd className="mt-1 font-medium text-[#252724]">
                    {roomType.bedType}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                    Capacity
                  </dt>
                  <dd className="mt-1 font-medium text-[#252724]">
                    Up to {roomType.maxGuests} guests
                  </dd>
                </div>
              </dl>

              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
                  Included Amenities
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#252724]/80">
                  {roomType.amenities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#737D68] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#E5E2DA] p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                    Nightly Rate
                  </p>
                  <p className="font-serif text-3xl text-[#252724] mt-0.5">
                    ${roomType.pricePerNight}
                    <span className="font-sans text-xs text-[#252724]/60 ml-1">
                      / night
                    </span>
                  </p>
                </div>
                <Link
                  href={`/booking?room=${roomType.slug}`}
                  className="px-6 py-3.5 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.18em] hover:bg-[#3a3d38] transition-colors"
                >
                  Reserve Suite
                </Link>
              </div>
            </div>
          </div>
        </main>

        <PublicFooter />
      </div>
    </SmoothScrollProvider>
  );
}

export default function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Suite Details
        </div>
      }
    >
      <RoomDetailContent params={params} />
    </Suspense>
  );
}
