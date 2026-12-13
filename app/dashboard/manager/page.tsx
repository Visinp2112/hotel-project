import { Suspense } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";
import { ManagerDashboardClient } from "@/components/ManagerDashboardClient";

async function ManagerContent() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "MANAGER" && user.role !== "ADMIN") {
    redirect(getDashboardPathForRole(user.role));
  }

  const [rooms, roomTypes, bookings] = await Promise.all([
    prisma.room.findMany({ select: { status: true } }),
    prisma.roomType.findMany({
      include: {
        bookings: {
          where: { status: { not: "CANCELLED" } },
          select: { nights: true, totalPrice: true },
        },
      },
      orderBy: { pricePerNight: "asc" },
    }),
    prisma.booking.findMany({
      include: {
        roomType: { select: { name: true } },
        room: { select: { roomNumber: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const nonCancelled = bookings.filter((b) => b.status !== "CANCELLED");
  const totalRevenue = nonCancelled.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalNightsSold = nonCancelled.reduce((sum, b) => sum + b.nights, 0);
  const totalRooms = rooms.length || 1;
  const occupiedRooms = rooms.filter((r) => r.status === "OCCUPIED").length;
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);
  const adr = totalNightsSold > 0 ? Math.round(totalRevenue / totalNightsSold) : 0;
  const revpar = Math.round((occupancyRate / 100) * adr);

  const categories = roomTypes.map((rt) => {
    const rev = rt.bookings.reduce((s, b) => s + b.totalPrice, 0);
    const nights = rt.bookings.reduce((s, b) => s + b.nights, 0);
    return {
      name: rt.name,
      pricePerNight: rt.pricePerNight,
      bookingsCount: rt.bookings.length,
      nightsSold: nights,
      revenue: rev,
      sharePercent: totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0,
    };
  });

  const bookingRows = bookings.map((b) => ({
    id: b.id,
    referenceCode: b.referenceCode,
    guestName: b.guestName,
    roomTypeName: b.roomType.name,
    roomNumber: b.room?.roomNumber ?? null,
    checkInDate: b.checkInDate.toISOString().split("T")[0],
    checkOutDate: b.checkOutDate.toISOString().split("T")[0],
    nights: b.nights,
    totalPrice: b.totalPrice,
    status: b.status,
  }));

  return (
    <ManagerDashboardClient
      user={{ name: user.name, email: user.email, role: user.role }}
      metrics={{
        totalRevenue,
        occupancyRate,
        adr,
        revpar,
        totalNightsSold,
        totalRooms,
        occupiedRooms,
      }}
      categories={categories}
      bookings={bookingRows}
    />
  );
}

export default function ManagerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F6F2] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#737D68]">
          Loading Manager Dashboard
        </div>
      }
    >
      <ManagerContent />
    </Suspense>
  );
}
