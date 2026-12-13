"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, X } from "lucide-react";
import { DashboardShell } from "./DashboardShell";

export interface ReceptionistBooking {
  id: string;
  referenceCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestsCount: number;
  roomTypeId: string;
  roomTypeName: string;
  roomId: string | null;
  roomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalPrice: number;
  status: string;
  specialRequests: string | null;
}

export interface ReceptionistRoom {
  id: string;
  roomNumber: string;
  floor: number;
  status: "AVAILABLE" | "OCCUPIED" | "CLEANING" | "MAINTENANCE";
  notes: string | null;
  roomTypeName: string;
}

export interface RoomTypeOption {
  id: string;
  name: string;
  pricePerNight: number;
  maxGuests: number;
}

const RECEPTIONIST_TABS = [
  { id: "desk", label: "Reservations & Check-In" },
  { id: "rooms", label: "Room Availability" },
  { id: "guests", label: "Guest Directory" },
];

const STATUS_BADGE: Record<string, string> = {
  AVAILABLE: "border-[#737D68]/40 bg-[#737D68]/10 text-[#252724]",
  OCCUPIED: "border-[#252724] bg-[#252724] text-[#F7F6F2]",
  CLEANING: "border-[#B6A58A] bg-[#B6A58A]/20 text-[#252724]",
  MAINTENANCE: "border-red-300 bg-red-50 text-red-800",
};

export function ReceptionistDashboardClient({
  user,
  initialBookings,
  initialRooms,
  roomTypes,
}: {
  user: { name: string; email: string; role: "MANAGER" | "RECEPTIONIST" | "ADMIN" };
  initialBookings: ReceptionistBooking[];
  initialRooms: ReceptionistRoom[];
  roomTypes: RoomTypeOption[];
}) {
  const [activeTab, setActiveTab] = useState("desk");
  const [bookings, setBookings] = useState(initialBookings);
  const [rooms, setRooms] = useState(initialRooms);
  const [filter, setFilter] = useState<"ALL" | "CONFIRMED" | "CHECKED_IN" | "CHECKED_OUT">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [walkInOpen, setWalkInOpen] = useState(false);

  // Walk-in form state
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [roomTypeId, setRoomTypeId] = useState(roomTypes[0]?.id ?? "");
  const [guestsCount, setGuestsCount] = useState(2);
  const todayStr = new Date().toISOString().split("T")[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const [checkInDate, setCheckInDate] = useState(todayStr);
  const [checkOutDate, setCheckOutDate] = useState(tomorrow.toISOString().split("T")[0]);
  const [walkInError, setWalkInError] = useState<string | null>(null);
  const [creatingWalkIn, setCreatingWalkIn] = useState(false);

  async function updateBookingStatus(
    bookingId: string,
    status: "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED"
  ) {
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) return;
      const data = await res.json();
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: data.booking.status,
                roomNumber: data.booking.room?.roomNumber ?? b.roomNumber,
              }
            : b
        )
      );
      if (data.booking.room) {
        const updatedRoomId = data.booking.room.id;
        const newRoomStatus =
          status === "CHECKED_IN"
            ? "OCCUPIED"
            : status === "CHECKED_OUT"
            ? "CLEANING"
            : "AVAILABLE";
        setRooms((prev) =>
          prev.map((r) =>
            r.id === updatedRoomId ? { ...r, status: newRoomStatus } : r
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  async function updateRoomStatus(
    roomId: string,
    status: ReceptionistRoom["status"]
  ) {
    setBusyId(roomId);
    try {
      const res = await fetch("/api/rooms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, status }),
      });
      if (!res.ok) return;
      setRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, status } : r))
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleWalkInSubmit(e: React.FormEvent) {
    e.preventDefault();
    setWalkInError(null);
    setCreatingWalkIn(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName,
          guestEmail,
          guestPhone,
          roomTypeId,
          guestsCount,
          checkInDate,
          checkOutDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setWalkInError(data.error || "Unable to create reservation.");
        return;
      }

      const created = data.booking;
      setBookings((prev) => [
        {
          id: created.id,
          referenceCode: created.referenceCode,
          guestName: created.guestName,
          guestEmail: created.guestEmail,
          guestPhone: created.guestPhone,
          guestsCount: created.guestsCount,
          roomTypeId: created.roomTypeId,
          roomTypeName: created.roomType.name,
          roomId: created.roomId,
          roomNumber: created.room?.roomNumber ?? null,
          checkInDate: created.checkInDate.split("T")[0],
          checkOutDate: created.checkOutDate.split("T")[0],
          nights: created.nights,
          totalPrice: created.totalPrice,
          status: created.status,
          specialRequests: created.specialRequests,
        },
        ...prev,
      ]);
      setWalkInOpen(false);
      setGuestName("");
      setGuestEmail("");
      setGuestPhone("");
    } catch {
      setWalkInError("Network error creating reservation.");
    } finally {
      setCreatingWalkIn(false);
    }
  }

  const filteredBookings =
    filter === "ALL"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  const availableCount = rooms.filter((r) => r.status === "AVAILABLE").length;
  const occupiedCount = rooms.filter((r) => r.status === "OCCUPIED").length;
  const cleaningCount = rooms.filter((r) => r.status === "CLEANING").length;

  return (
    <DashboardShell
      userName={user.name}
      userEmail={user.email}
      userRole={user.role}
      tabs={RECEPTIONIST_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* Front Desk Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border border-[#E5E2DA] p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
            Pending Arrivals
          </p>
          <p className="font-serif text-3xl text-[#252724] mt-1">
            {bookings.filter((b) => b.status === "CONFIRMED").length}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DA] p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
            In-House Guests
          </p>
          <p className="font-serif text-3xl text-[#252724] mt-1">
            {occupiedCount}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DA] p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
            Ready Rooms
          </p>
          <p className="font-serif text-3xl text-[#252724] mt-1">
            {availableCount}
          </p>
        </div>
        <div className="bg-white border border-[#E5E2DA] p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
            Housekeeping Queue
          </p>
          <p className="font-serif text-3xl text-[#252724] mt-1">
            {cleaningCount}
          </p>
        </div>
      </div>

      {activeTab === "desk" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E2DA] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {(["ALL", "CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] as const).map(
                (f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                      filter === f
                        ? "bg-[#252724] text-[#F7F6F2] border-[#252724]"
                        : "border-[#E5E2DA] text-[#252724]/70 hover:border-[#252724]"
                    }`}
                  >
                    {f.replace("_", " ")}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={() => setWalkInOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.16em] hover:bg-[#3a3d38] transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              New Reservation
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-3 font-medium">Ref</th>
                  <th className="py-3 font-medium">Guest</th>
                  <th className="py-3 font-medium">Suite / Room</th>
                  <th className="py-3 font-medium">Dates</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F6F2]/40">
                    <td className="py-3.5 font-mono text-xs text-[#252724]">
                      {b.referenceCode}
                    </td>
                    <td className="py-3.5">
                      <p className="font-medium text-[#252724]">{b.guestName}</p>
                      <p className="text-xs text-[#252724]/60">
                        {b.guestsCount} guests · {b.guestPhone}
                      </p>
                    </td>
                    <td className="py-3.5 text-[#252724]/80">
                      {b.roomTypeName}
                      {b.roomNumber ? ` · #${b.roomNumber}` : ""}
                    </td>
                    <td className="py-3.5 text-xs text-[#252724]/75">
                      {b.checkInDate} &rarr; {b.checkOutDate}
                      <div className="text-[#252724]/50">{b.nights} nights</div>
                    </td>
                    <td className="py-3.5">
                      <span className="inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider border border-[#E5E2DA] bg-[#F7F6F2]">
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                      {b.status === "CONFIRMED" && (
                        <>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => updateBookingStatus(b.id, "CHECKED_IN")}
                            className="px-3 py-1.5 bg-[#252724] text-[#F7F6F2] text-xs hover:bg-[#3a3d38] disabled:opacity-50 cursor-pointer"
                          >
                            Check In
                          </button>
                          <button
                            type="button"
                            disabled={busyId === b.id}
                            onClick={() => updateBookingStatus(b.id, "CANCELLED")}
                            className="px-2.5 py-1.5 border border-[#E5E2DA] text-xs text-[#252724]/70 hover:border-red-400 hover:text-red-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </>
                      )}
                      {b.status === "CHECKED_IN" && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => updateBookingStatus(b.id, "CHECKED_OUT")}
                          className="px-3 py-1.5 border border-[#252724] text-[#252724] text-xs hover:bg-[#252724] hover:text-[#F7F6F2] disabled:opacity-50 transition-colors cursor-pointer"
                        >
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {activeTab === "rooms" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {rooms.map((room) => (
            <div
              key={room.id}
              className="bg-white border border-[#E5E2DA] p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-serif text-2xl text-[#252724]">
                    Room {room.roomNumber}
                  </p>
                  <p className="text-xs text-[#737D68]">
                    Floor {room.floor} · {room.roomTypeName}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] border ${
                    STATUS_BADGE[room.status]
                  }`}
                >
                  {room.status}
                </span>
              </div>

              {room.notes && (
                <p className="text-xs text-[#252724]/65 border-l-2 border-[#B6A58A] pl-2.5">
                  {room.notes}
                </p>
              )}

              <div className="pt-2 border-t border-[#E5E2DA] flex flex-wrap gap-1.5">
                {(["AVAILABLE", "CLEANING", "MAINTENANCE", "OCCUPIED"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={busyId === room.id || room.status === st}
                      onClick={() => updateRoomStatus(room.id, st)}
                      className={`px-2 py-1 text-[10px] uppercase tracking-wider border transition-colors cursor-pointer ${
                        room.status === st
                          ? "bg-[#252724] text-[#F7F6F2] border-[#252724]"
                          : "border-[#E5E2DA] text-[#252724]/70 hover:border-[#252724]"
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {activeTab === "guests" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-4"
        >
          <h2 className="font-serif text-2xl text-[#252724] font-normal border-b border-[#E5E2DA] pb-3">
            Guest Directory
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-2.5 font-medium">Guest Name</th>
                  <th className="py-2.5 font-medium">Email</th>
                  <th className="py-2.5 font-medium">Phone</th>
                  <th className="py-2.5 font-medium">Latest Suite</th>
                  <th className="py-2.5 font-medium">Preferences</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 font-medium text-[#252724]">
                      {b.guestName}
                    </td>
                    <td className="py-3 text-[#252724]/75">{b.guestEmail}</td>
                    <td className="py-3 text-[#252724]/75">{b.guestPhone}</td>
                    <td className="py-3 text-[#252724]/75">
                      {b.roomTypeName}
                      {b.roomNumber ? ` (#${b.roomNumber})` : ""}
                    </td>
                    <td className="py-3 text-xs text-[#252724]/60">
                      {b.specialRequests || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Walk-In Reservation Modal */}
      <AnimatePresence>
        {walkInOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#252724]/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              className="w-full max-w-lg bg-white border border-[#E5E2DA] p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
                <h3 className="font-serif text-2xl text-[#252724]">
                  New Front Desk Reservation
                </h3>
                <button
                  type="button"
                  onClick={() => setWalkInOpen(false)}
                  className="p-1 text-[#252724]/60 hover:text-[#252724] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleWalkInSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 sm:col-span-2">
                    <span className="text-xs text-[#252724]/75">Guest Name</span>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      required
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Email</span>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      required
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Phone</span>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      required
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Suite Category</span>
                    <select
                      value={roomTypeId}
                      onChange={(e) => setRoomTypeId(e.target.value)}
                      className="w-full border border-[#E5E2DA] bg-white px-3 py-2 text-sm"
                    >
                      {roomTypes.map((rt) => (
                        <option key={rt.id} value={rt.id}>
                          {rt.name} (${rt.pricePerNight}/nt)
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Guests</span>
                    <input
                      type="number"
                      min={1}
                      max={4}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Check-in</span>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      required
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs text-[#252724]/75">Check-out</span>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      required
                      className="w-full border border-[#E5E2DA] px-3 py-2 text-sm"
                    />
                  </label>
                </div>

                {walkInError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {walkInError}
                  </p>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setWalkInOpen(false)}
                    className="px-4 py-2 border border-[#E5E2DA] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingWalkIn}
                    className="px-5 py-2 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.16em] disabled:opacity-50 cursor-pointer"
                  >
                    {creatingWalkIn ? "Saving..." : "Create Reservation"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardShell>
  );
}
