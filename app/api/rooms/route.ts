import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/session";
import type { RoomStatus } from "@/lib/generated/prisma/enums";

const ALLOWED_ROOM_STATUSES: RoomStatus[] = [
  "AVAILABLE",
  "OCCUPIED",
  "CLEANING",
  "MAINTENANCE",
];

export async function GET() {
  const roomTypes = await prisma.roomType.findMany({
    include: {
      rooms: {
        orderBy: { roomNumber: "asc" },
      },
    },
    orderBy: { pricePerNight: "asc" },
  });

  return NextResponse.json({ roomTypes });
}

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const roomId = typeof body.roomId === "string" ? body.roomId : "";
    const status = typeof body.status === "string" ? (body.status.toUpperCase() as RoomStatus) : undefined;
    const notes = typeof body.notes === "string" ? body.notes : undefined;

    if (!roomId || (status && !ALLOWED_ROOM_STATUSES.includes(status))) {
      return NextResponse.json({ error: "Invalid room update payload." }, { status: 400 });
    }

    const room = await prisma.room.update({
      where: { id: roomId },
      data: {
        ...(status ? { status } : {}),
        ...(notes !== undefined ? { notes: notes || null } : {}),
      },
      include: {
        roomType: { select: { name: true } },
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "ROOM_STATUS_UPDATED",
        details: `Room ${room.roomNumber} (${room.roomType.name}) set to ${room.status}`,
        actorId: session.userId,
        actorEmail: session.email,
      },
    });

    return NextResponse.json({ room });
  } catch (error) {
    console.error("Room update error:", error);
    return NextResponse.json({ error: "Unable to update room." }, { status: 500 });
  }
}
