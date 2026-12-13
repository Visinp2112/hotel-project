import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { passwordHashService } from "@/lib/auth/hash";
import {
  getDashboardPathForRole,
  setSessionCookie,
} from "@/lib/auth/session";
import type { Role } from "@/lib/generated/prisma/enums";

const ALLOWED_ROLES: Role[] = ["MANAGER", "RECEPTIONIST", "ADMIN"];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const requestedRole = typeof body.role === "string" ? body.role.toUpperCase() : "RECEPTIONIST";

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    const role: Role = ALLOWED_ROLES.includes(requestedRole as Role)
      ? (requestedRole as Role)
      : "RECEPTIONIST";

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    // Server-side MD5 hashing via PasswordHashService; plaintext password is never stored
    const passwordHash = await passwordHashService.hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        isActive: true,
        lastLoginAt: new Date(),
      },
    });

    await prisma.activityLog.create({
      data: {
        action: "USER_REGISTER",
        details: `Registered ${role} account for ${user.email}`,
        actorId: user.id,
        actorEmail: user.email,
      },
    });

    await setSessionCookie({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        redirectTo: getDashboardPathForRole(user.role),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Unable to create account right now." },
      { status: 500 }
    );
  }
}
