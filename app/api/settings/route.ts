import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const settings = await prisma.hotelSetting.findMany({
    orderBy: { key: "asc" },
  });

  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const session = await getSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const key = typeof body.key === "string" ? body.key : "";
    const value = typeof body.value === "string" ? body.value.trim() : "";

    if (!key) {
      return NextResponse.json({ error: "Setting key is required." }, { status: 400 });
    }

    const setting = await prisma.hotelSetting.update({
      where: { key },
      data: { value },
    });

    await prisma.activityLog.create({
      data: {
        action: "SETTING_UPDATED",
        details: `Updated ${key} to "${value}"`,
        actorId: session.userId,
        actorEmail: session.email,
      },
    });

    return NextResponse.json({ setting });
  } catch (error) {
    console.error("Setting update error:", error);
    return NextResponse.json({ error: "Unable to update setting." }, { status: 500 });
  }
}
