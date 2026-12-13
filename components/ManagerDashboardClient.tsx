"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { DashboardShell } from "./DashboardShell";

export interface ManagerMetrics {
  totalRevenue: number;
  occupancyRate: number;
  adr: number;
  revpar: number;
  totalNightsSold: number;
  totalRooms: number;
  occupiedRooms: number;
}

export interface CategoryPerformance {
  name: string;
  pricePerNight: number;
  bookingsCount: number;
  nightsSold: number;
  revenue: number;
  sharePercent: number;
}

export interface ManagerBookingRow {
  id: string;
  referenceCode: string;
  guestName: string;
  roomTypeName: string;
  roomNumber: string | null;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  totalPrice: number;
  status: string;
}

const MANAGER_TABS = [
  { id: "overview", label: "Performance Overview" },
  { id: "financials", label: "Financial Reports" },
];

export function ManagerDashboardClient({
  user,
  metrics,
  categories,
  bookings,
}: {
  user: { name: string; email: string; role: "MANAGER" | "RECEPTIONIST" | "ADMIN" };
  metrics: ManagerMetrics;
  categories: CategoryPerformance[];
  bookings: ManagerBookingRow[];
}) {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <DashboardShell
      userName={user.name}
      userEmail={user.email}
      userRole={user.role}
      tabs={MANAGER_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "overview" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="font-serif text-3xl text-[#252724] font-normal">
                Hotel Performance
              </h1>
              <p className="text-xs text-[#252724]/60 mt-1">
                Live revenue, occupancy, and room yield metrics across {metrics.totalRooms} suites
              </p>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-[#E5E2DA] p-5 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                Gross Room Revenue
              </p>
              <p className="font-serif text-3xl text-[#252724]">
                ${metrics.totalRevenue.toLocaleString()}
              </p>
              <p className="text-xs text-[#252724]/55">
                {metrics.totalNightsSold} room nights sold
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] p-5 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                Current Occupancy
              </p>
              <p className="font-serif text-3xl text-[#252724]">
                {metrics.occupancyRate}%
              </p>
              <p className="text-xs text-[#252724]/55">
                {metrics.occupiedRooms} of {metrics.totalRooms} rooms occupied
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] p-5 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                Average Daily Rate (ADR)
              </p>
              <p className="font-serif text-3xl text-[#252724]">
                ${metrics.adr}
              </p>
              <p className="text-xs text-[#252724]/55">
                Per occupied room night
              </p>
            </div>

            <div className="bg-white border border-[#E5E2DA] p-5 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                RevPAR
              </p>
              <p className="font-serif text-3xl text-[#252724]">
                ${metrics.revpar}
              </p>
              <p className="text-xs text-[#252724]/55">
                Revenue per available room
              </p>
            </div>
          </div>

          {/* Revenue by Suite Category Chart + Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-[#E5E2DA] p-6 space-y-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                  Revenue Mix
                </p>
                <h2 className="font-serif text-2xl text-[#252724] mt-1 font-normal">
                  Contribution by Suite Category
                </h2>
              </div>

              <div className="space-y-5">
                {categories.map((cat) => (
                  <div key={cat.name} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#252724]">
                        {cat.name}
                      </span>
                      <span className="text-[#252724]/75">
                        ${cat.revenue.toLocaleString()} ({cat.sharePercent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-[#F7F6F2] border border-[#E5E2DA] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${cat.sharePercent}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="h-full bg-[#737D68]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-[#E5E2DA] p-6 space-y-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                  Category Yield
                </p>
                <h2 className="font-serif text-2xl text-[#252724] mt-1 font-normal">
                  Suite Performance Summary
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                      <th className="py-2.5 font-medium">Suite</th>
                      <th className="py-2.5 font-medium">Rack Rate</th>
                      <th className="py-2.5 font-medium">Bookings</th>
                      <th className="py-2.5 font-medium">Nights</th>
                      <th className="py-2.5 font-medium text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DA]/70">
                    {categories.map((cat) => (
                      <tr key={cat.name}>
                        <td className="py-3 font-medium text-[#252724]">
                          {cat.name}
                        </td>
                        <td className="py-3 text-[#252724]/75">
                          ${cat.pricePerNight}
                        </td>
                        <td className="py-3 text-[#252724]/75">
                          {cat.bookingsCount}
                        </td>
                        <td className="py-3 text-[#252724]/75">
                          {cat.nightsSold}
                        </td>
                        <td className="py-3 text-right font-medium text-[#252724]">
                          ${cat.revenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === "financials" && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#E5E2DA] p-6 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E2DA] pb-4">
            <div>
              <h2 className="font-serif text-2xl text-[#252724] font-normal">
                Reservation Ledger &amp; Folios
              </h2>
              <p className="text-xs text-[#252724]/60 mt-0.5">
                All active and settled room folios recorded in PostgreSQL
              </p>
            </div>
            <span className="text-xs uppercase tracking-[0.16em] text-[#737D68]">
              {bookings.length} Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E5E2DA] text-[11px] uppercase tracking-[0.14em] text-[#737D68]">
                  <th className="py-3 font-medium">Reference</th>
                  <th className="py-3 font-medium">Guest</th>
                  <th className="py-3 font-medium">Suite</th>
                  <th className="py-3 font-medium">Stay Dates</th>
                  <th className="py-3 font-medium">Nights</th>
                  <th className="py-3 font-medium">Status</th>
                  <th className="py-3 font-medium text-right">Folio Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2DA]/70">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F7F6F2]/50">
                    <td className="py-3 font-mono text-xs text-[#252724]">
                      {b.referenceCode}
                    </td>
                    <td className="py-3 font-medium text-[#252724]">
                      {b.guestName}
                    </td>
                    <td className="py-3 text-[#252724]/75">
                      {b.roomTypeName}
                      {b.roomNumber ? ` (#${b.roomNumber})` : ""}
                    </td>
                    <td className="py-3 text-xs text-[#252724]/70">
                      {b.checkInDate} &rarr; {b.checkOutDate}
                    </td>
                    <td className="py-3 text-[#252724]/75">{b.nights}</td>
                    <td className="py-3">
                      <span className="inline-block px-2 py-0.5 text-[11px] uppercase tracking-wider border border-[#E5E2DA] bg-[#F7F6F2]">
                        {b.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3 text-right font-medium text-[#252724]">
                      ${b.totalPrice.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </DashboardShell>
  );
}
