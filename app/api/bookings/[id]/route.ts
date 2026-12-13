import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/session";
import type { BookingStatus } from "@/lib/generated/prisma/enums";

const ALLOWED_STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "CHECKED_OUT",
  "CANCELLED",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session || (session.role !== "RECEPTIONIST" && session.role !== "MANAGER" && session.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();
    const status = typeof body.status === "string" ? (body.status.toUpperCase() as BookingStatus) : undefined;
    const roomId = typeof body.roomId === "string" ? body.roomId : undefined;

    if (status && !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid booking status." }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({
      where: { id },
      include: { room: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const targetRoomId = roomId ?? existing.roomId;

    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.update({
        where: { id },
        data: {
          ...(status ? { status } : {}),
          ...(roomId ? { roomId } : {}),
        },
        include: {
          roomType: { select: { name: true, pricePerNight: true } },
          room: { select: { id: true, roomNumber: true, status: true } },
        },
      });

      if (targetRoomId && status === "CHECKED_IN") {
        await tx.room.update({
          where: { id: targetRoomId },
          data: { status: "OCCUPIED" },
        });
      } else if (targetRoomId && status === "CHECKED_OUT") {
        await tx.room.update({
          where: { id: targetRoomId },
          data: { status: "CLEANING" },
        });
      } else if (targetRoomId && status === "CANCELLED") {
        await tx.room.update({
          where: { id: targetRoomId },
          data: { status: "AVAILABLE" },
        });
      }

      await tx.activityLog.create({
        data: {
          action: `BOOKING_${status ?? "UPDATED"}`,
          details: `Reservation ${booking.referenceCode} (${booking.guestName}) updated to ${status ?? "room assignment"}`,
          actorId: session.userId,
          actorEmail: session.email,
        },
      });

      return booking;
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    console.error("Booking update error:", error);
    return NextResponse.json(
      { error: "Unable to update reservation." },
      { status: 500 }
    );
  }
}
