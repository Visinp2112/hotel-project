import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";
import { ReceptionistDashboardClient } from "@/components/ReceptionistDashboardClient";

async function ReceptionistContent() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "RECEPTIONIST" && user.role !== "ADMIN") {
    redirect(getDashboardPathForRole(user.role));
  }

  const [bookings, rooms, roomTypes] = await Promise.all([
    prisma.booking.findMany({
      include: {
        roomType: { select: { name: true } },
        room: { select: { roomNumber: true } },
      },
      orderBy: { checkInDate: "asc" },
    }),
    prisma.room.findMany({
      include: {
        roomType: { select: { name: true } },
      },
      orderBy: { roomNumber: "asc" },
    }),
    prisma.roomType.findMany({
      select: { id: true, name: true, pricePerNight: true, maxGuests: true },
      orderBy: { pricePerNight: "asc" },
    }),
  ]);

  return (
    <ReceptionistDashboardClient
      user={{ name: user.name, email: user.email, role: user.role }}
      initialBookings={bookings.map((b) => ({
        id: b.id,
        referenceCode: b.referenceCode,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        guestPhone: b.guestPhone,
        guestsCount: b.guestsCount,
        roomTypeId: b.roomTypeId,
        roomTypeName: b.roomType.name,
        roomId: b.roomId,
        roomNumber: b.room?.roomNumber ?? null,
        checkInDate: b.checkInDate.toISOString().split("T")[0],
        checkOutDate: b.checkOutDate.toISOString().split("T")[0],
        nights: b.nights,
        totalPrice: b.totalPrice,
        status: b.status,
        specialRequests: b.specialRequests,
      }))}
      initialRooms={rooms.map((r) => ({
        id: r.id,
        roomNumber: r.roomNumber,
        floor: r.floor,
        status: r.status,
        notes: r.notes,
        roomTypeName: r.roomType.name,
      }))}
      roomTypes={roomTypes}
    />
  );
}

export default function ReceptionistDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Front Desk
        </div>
      }
    >
      <ReceptionistContent />
    </Suspense>
  );
}
