"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

export interface BookingRoomOption {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  maxGuests: number;
  pricePerNight: number;
  availableCount: number;
}

interface ConfirmationData {
  referenceCode: string;
  guestName: string;
  guestEmail: string;
  nights: number;
  totalPrice: number;
  roomType: { name: string; pricePerNight: number };
  room: { roomNumber: string } | null;
}

export function BookingFormClient({
  roomTypes,
  initialRoomSlug,
  initialCheckIn,
  initialCheckOut,
  initialGuests,
}: {
  roomTypes: BookingRoomOption[];
  initialRoomSlug?: string;
  initialCheckIn: string;
  initialCheckOut: string;
  initialGuests: number;
}) {
  const defaultRoom =
    roomTypes.find((r) => r.slug === initialRoomSlug) ?? roomTypes[0];

  const [roomTypeId, setRoomTypeId] = useState(defaultRoom?.id ?? "");
  const [checkInDate, setCheckInDate] = useState(initialCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(initialCheckOut);
  const [guestsCount, setGuestsCount] = useState(initialGuests);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<ConfirmationData | null>(
    null
  );

  const selectedRoom = useMemo(
    () => roomTypes.find((r) => r.id === roomTypeId) ?? roomTypes[0],
    [roomTypes, roomTypeId]
  );

  const nights = useMemo(() => {
    const start = new Date(checkInDate);
    const end = new Date(checkOutDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    return diff > 0 ? diff : 0;
  }, [checkInDate, checkOutDate]);

  const roomSubtotal = (selectedRoom?.pricePerNight ?? 0) * nights;
  const serviceCharge = Math.round(roomSubtotal * 0.1);
  const taxes = Math.round(roomSubtotal * 0.11);
  const estimatedTotalWithFees = roomSubtotal + serviceCharge + taxes;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (nights < 1) {
      setError("Check-out date must be at least one night after check-in.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomTypeId,
          checkInDate,
          checkOutDate,
          guestsCount,
          guestName,
          guestEmail,
          guestPhone,
          specialRequests,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete reservation.");
        return;
      }

      setConfirmation(data.booking);
    } catch {
      setError("Network error while submitting your reservation.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto bg-white border border-[#E5E2DA] p-8 sm:p-10 space-y-6"
      >
        <div className="flex items-center gap-3 text-[#737D68]">
          <CheckCircle2 className="w-6 h-6" />
          <span className="text-xs uppercase tracking-[0.2em]">
            Reservation Confirmed
          </span>
        </div>

        <div className="space-y-2 border-b border-[#E5E2DA] pb-6">
          <h2 className="font-serif text-3xl text-[#252724]">
            We look forward to welcoming you, {confirmation.guestName}.
          </h2>
          <p className="text-sm text-[#252724]/70">
            A confirmation record has been logged for {confirmation.guestEmail}.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-6 text-sm">
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
              Reference Code
            </dt>
            <dd className="mt-1 font-medium text-[#252724]">
              {confirmation.referenceCode}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
              Suite Category
            </dt>
            <dd className="mt-1 font-medium text-[#252724]">
              {confirmation.roomType.name}
              {confirmation.room ? ` · Room ${confirmation.room.roomNumber}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
              Duration
            </dt>
            <dd className="mt-1 font-medium text-[#252724]">
              {confirmation.nights}{" "}
              {confirmation.nights === 1 ? "night" : "nights"}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
              Room Folio Total
            </dt>
            <dd className="mt-1 font-medium text-[#252724]">
              ${confirmation.totalPrice}
            </dd>
          </div>
        </dl>

        <div className="pt-4 flex flex-wrap gap-4">
          <Link
            href="/"
            className="px-6 py-3 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.18em] hover:bg-[#3a3d38] transition-colors"
          >
            Return to Sorell House
          </Link>
          <button
            type="button"
            onClick={() => setConfirmation(null)}
            className="px-6 py-3 border border-[#E5E2DA] text-xs uppercase tracking-[0.18em] text-[#252724] hover:border-[#252724] transition-colors cursor-pointer"
          >
            Make Another Reservation
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
    >
      <div className="lg:col-span-7 bg-white border border-[#E5E2DA] p-6 sm:p-8 space-y-8">
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            01 · Stay Details
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs text-[#252724]/75">Check-in</span>
              <input
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                required
                className="w-full border border-[#E5E2DA] bg-[#F7F6F2]/50 px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[#252724]/75">Check-out</span>
              <input
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                required
                className="w-full border border-[#E5E2DA] bg-[#F7F6F2]/50 px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[#252724]/75">Guests</span>
              <select
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full border border-[#E5E2DA] bg-[#F7F6F2]/50 px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              >
                {Array.from(
                  { length: selectedRoom?.maxGuests ?? 4 },
                  (_, i) => i + 1
                ).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-[#E5E2DA]">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            02 · Suite Selection
          </p>

          <div className="space-y-3">
            {roomTypes.map((room) => {
              const selected = room.id === roomTypeId;
              return (
                <label
                  key={room.id}
                  className={`flex items-center justify-between p-4 border cursor-pointer transition-colors ${
                    selected
                      ? "border-[#252724] bg-[#F7F6F2]"
                      : "border-[#E5E2DA] hover:border-[#B6A58A]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="roomType"
                      value={room.id}
                      checked={selected}
                      onChange={() => {
                        setRoomTypeId(room.id);
                        if (guestsCount > room.maxGuests) {
                          setGuestsCount(room.maxGuests);
                        }
                      }}
                      className="mt-1 accent-[#252724]"
                    />
                    <div>
                      <p className="font-serif text-xl text-[#252724]">
                        {room.name}
                      </p>
                      <p className="text-xs text-[#737D68]">{room.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-serif text-xl text-[#252724]">
                      ${room.pricePerNight}
                    </p>
                    <p className="text-[11px] text-[#252724]/60">
                      {room.availableCount} available
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t border-[#E5E2DA]">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            03 · Guest Details
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[#252724]/75">Full Name</span>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Nadia Kusuma"
                required
                className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[#252724]/75">Email Address</span>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="guest@example.com"
                required
                className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs text-[#252724]/75">Phone Number</span>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+62 812 0000 0000"
                required
                className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>

            <label className="block space-y-1.5 sm:col-span-2">
              <span className="text-xs text-[#252724]/75">
                Arrival Notes or Preferences (Optional)
              </span>
              <textarea
                rows={3}
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="Estimated arrival time, pillow preference, dietary notes"
                className="w-full border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
              />
            </label>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3">
            {error}
          </p>
        )}
      </div>

      {/* Summary & Price Calculation */}
      <aside className="lg:col-span-5 bg-white border border-[#E5E2DA] p-6 sm:p-8 space-y-6 lg:sticky lg:top-28">
        <div className="border-b border-[#E5E2DA] pb-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
            Reservation Summary
          </p>
          <h2 className="font-serif text-2xl text-[#252724] mt-1">
            {selectedRoom?.name}
          </h2>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-[#252724]/70">
              ${selectedRoom?.pricePerNight ?? 0} &times; {nights}{" "}
              {nights === 1 ? "night" : "nights"}
            </span>
            <span className="text-[#252724]">${roomSubtotal}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#252724]/70">Service charge (10%)</span>
            <span className="text-[#252724]">${serviceCharge}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#252724]/70">Hospitality tax (11%)</span>
            <span className="text-[#252724]">${taxes}</span>
          </div>
        </div>

        <div className="border-t border-[#E5E2DA] pt-4 flex items-baseline justify-between">
          <span className="text-xs uppercase tracking-[0.16em] text-[#737D68]">
            Estimated Stay Total
          </span>
          <span className="font-serif text-3xl text-[#252724]">
            ${estimatedTotalWithFees}
          </span>
        </div>

        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={submitting || nights < 1}
          className="w-full py-3.5 bg-[#252724] text-[#F7F6F2] text-xs uppercase tracking-[0.18em] hover:bg-[#3a3d38] disabled:opacity-50 transition-colors cursor-pointer"
        >
          {submitting ? "Confirming Reservation..." : "Confirm Reservation"}
        </motion.button>

        <p className="text-xs text-[#252724]/60 leading-relaxed">
          Check-in begins at 14:00 and check-out is at 12:00. Payment is settled
          at the front desk upon arrival.
        </p>
      </aside>
    </form>
  );
}
