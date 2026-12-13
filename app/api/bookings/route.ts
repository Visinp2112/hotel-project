import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookings = await prisma.booking.findMany({
    include: {
      roomType: {
        select: { id: true, name: true, slug: true, pricePerNight: true },
      },
      room: {
        select: { id: true, roomNumber: true, floor: true, status: true },
      },
    },
    orderBy: { checkInDate: "asc" },
  });

  return NextResponse.json({ bookings });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const guestName = typeof body.guestName === "string" ? body.guestName.trim() : "";
    const guestEmail = typeof body.guestEmail === "string" ? body.guestEmail.trim().toLowerCase() : "";
    const guestPhone = typeof body.guestPhone === "string" ? body.guestPhone.trim() : "";
    const roomTypeId = typeof body.roomTypeId === "string" ? body.roomTypeId : "";
    const guestsCount = Number(body.guestsCount) || 1;
    const checkInStr = typeof body.checkInDate === "string" ? body.checkInDate : "";
    const checkOutStr = typeof body.checkOutDate === "string" ? body.checkOutDate : "";
    const specialRequests =
      typeof body.specialRequests === "string" && body.specialRequests.trim()
        ? body.specialRequests.trim()
        : null;

    if (!guestName || !guestEmail || !guestPhone || !roomTypeId || !checkInStr || !checkOutStr) {
      return NextResponse.json(
        { error: "Please complete all required guest and stay details." },
        { status: 400 }
      );
    }

    const checkInDate = new Date(checkInStr);
    const checkOutDate = new Date(checkOutStr);

    if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
      return NextResponse.json({ error: "Invalid check-in or check-out date." }, { status: 400 });
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.round((checkOutDate.getTime() - checkInDate.getTime()) / msPerDay);

    if (nights < 1) {
      return NextResponse.json(
        { error: "Check-out date must be at least one night after check-in." },
        { status: 400 }
      );
    }

    const roomType = await prisma.roomType.findUnique({
      where: { id: roomTypeId },
      include: { rooms: true },
    });

    if (!roomType) {
      return NextResponse.json({ error: "Selected room category not found." }, { status: 404 });
    }

    if (guestsCount > roomType.maxGuests) {
      return NextResponse.json(
        { error: `${roomType.name} accommodates up to ${roomType.maxGuests} guests.` },
        { status: 400 }
      );
    }

    const availableRoom = roomType.rooms.find((r) => r.status === "AVAILABLE") ?? roomType.rooms[0] ?? null;
    const totalPrice = roomType.pricePerNight * nights;
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const referenceCode = `SH-2026-${randomSuffix}`;

    const booking = await prisma.booking.create({
      data: {
        referenceCode,
        guestName,
        guestEmail,
        guestPhone,
        guestsCount,
        checkInDate,
        checkOutDate,
        nights,
        totalPrice,
        status: "CONFIRMED",
        specialRequests,
        roomTypeId: roomType.id,
        roomId: availableRoom?.id ?? null,
      },
      include: {
        roomType: {
          select: { name: true, slug: true, pricePerNight: true },
        },
        room: {
          select: { roomNumber: true },
        },
      },
    });

    const session = await getSessionUser();
    await prisma.activityLog.create({
      data: {
        action: "BOOKING_CREATED",
        details: `Reservation ${booking.referenceCode} created for ${guestName} (${roomType.name}, ${nights} nights)`,
        actorId: session?.userId ?? null,
        actorEmail: session?.email ?? guestEmail,
      },
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error("Booking create error:", error);
    return NextResponse.json(
      { error: "Unable to create reservation right now." },
      { status: 500 }
    );
  }
}
