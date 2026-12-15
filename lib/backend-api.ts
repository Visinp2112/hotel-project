import { headers } from "next/headers";
import type { Role, RoomStatus } from "@/lib/generated/prisma/enums";

export interface ApiRoom {
  id: string;
  roomNumber: string;
  floor: number;
  status: RoomStatus;
  notes: string | null;
  roomTypeId: string;
}

export interface ApiRoomType {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  sizeSqm: number;
  bedType: string;
  maxGuests: number;
  pricePerNight: number;
  imageUrl: string;
  gallery: string[];
  amenities: string[];
  featured: boolean;
  rooms: ApiRoom[];
}

export interface ApiBooking {
  id: string;
  referenceCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestsCount: number;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalPrice: number;
  status: string;
  specialRequests: string | null;
  roomTypeId: string;
  roomId: string | null;
  roomType: {
    id?: string;
    name: string;
    slug?: string;
    pricePerNight?: number;
  };
  room: {
    id?: string;
    roomNumber: string;
    floor?: number;
    status?: string;
  } | null;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface ApiSetting {
  id: string;
  key: string;
  value: string;
  description: string | null;
}

export interface ApiActivityLog {
  id: string;
  action: string;
  details: string;
  actorEmail: string | null;
  createdAt: string;
}

export async function fetchBackendApi<T>(path: string): Promise<T> {
  const requestHeaders = await headers();
  const configuredOrigin = process.env.BACKEND_API_URL;

  if (!configuredOrigin && process.env.VERCEL) {
    throw new Error("BACKEND_API_URL must be configured on Vercel.");
  }

  const forwardedHost =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  if (!configuredOrigin && !forwardedHost) {
    throw new Error("Unable to determine the backend API origin.");
  }

  const protocol =
    requestHeaders.get("x-forwarded-proto") ??
    (forwardedHost?.startsWith("localhost") ? "http" : "https");
  const origin =
    configuredOrigin ?? `${protocol}://${forwardedHost}`;
  const url = new URL(path, `${origin.replace(/\/+$/, "")}/`);
  const outgoingHeaders = new Headers();
  const cookie = requestHeaders.get("cookie");
  if (cookie) outgoingHeaders.set("cookie", cookie);

  const response = await fetch(url, {
    headers: outgoingHeaders,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Backend API request failed with status ${response.status}: ${path}`
    );
  }

  return (await response.json()) as T;
}
