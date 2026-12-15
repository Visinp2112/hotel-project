import { Suspense } from "react";
import { redirect } from "next/navigation";
import {
  fetchBackendApi,
  type ApiBooking,
  type ApiRoomType,
} from "@/lib/backend-api";
import { getDashboardPathForRole, getSessionUser } from "@/lib/auth/session";
import { ManagerDashboardClient } from "@/components/ManagerDashboardClient";

async function ManagerContent() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "MANAGER" && user.role !== "ADMIN") {
    redirect(getDashboardPathForRole(user.role));
  }

  const [{ roomTypes }, { bookings }] = await Promise.all([
    fetchBackendApi<{ roomTypes: ApiRoomType[] }>("/api/rooms"),
    fetchBackendApi<{ bookings: ApiBooking[] }>("/api/bookings"),
  ]);

  const nonCancelled = bookings.filter((b) => b.status !== "CANCELLED");
  const totalRevenue = nonCancelled.reduce((sum, b) => sum + b.totalPrice, 0);
  const totalNightsSold = nonCancelled.reduce((sum, b) => sum + b.nights, 0);
  const rooms = roomTypes.flatMap((roomType) => roomType.rooms);
  const totalRooms = rooms.length || 1;
  const occupiedRooms = rooms.filter((room) => room.status === "OCCUPIED")
    .length;
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100);
  const adr = totalNightsSold > 0 ? Math.round(totalRevenue / totalNightsSold) : 0;
  const revpar = Math.round((occupancyRate / 100) * adr);

  const categories = roomTypes.map((rt) => {
    const categoryBookings = nonCancelled.filter(
      (booking) => booking.roomTypeId === rt.id
    );
    const rev = categoryBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
    const nights = categoryBookings.reduce((sum, booking) => sum + booking.nights, 0);
    return {
      name: rt.name,
      pricePerNight: rt.pricePerNight,
      bookingsCount: categoryBookings.length,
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
    checkInDate: new Date(b.checkInDate).toISOString().split("T")[0],
    checkOutDate: new Date(b.checkOutDate).toISOString().split("T")[0],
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
