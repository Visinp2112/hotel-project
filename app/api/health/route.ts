import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Backend health check failed:", error);
    return NextResponse.json(
      { status: "unavailable", error: "Database connection failed." },
      { status: 503 }
    );
  }
}
