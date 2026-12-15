"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowRight, Calendar, Users } from "lucide-react";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { PublicNavbar } from "./PublicNavbar";
import { PublicFooter } from "./PublicFooter";

gsap.registerPlugin(ScrollTrigger);

export interface PublicRoomType {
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
  availableCount: number;
}

export function PublicHomeClient({
  roomTypes,
}: {
  roomTypes: PublicRoomType[];
}) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(today.getDate() + 3);

  const [checkIn, setCheckIn] = useState(tomorrow.toISOString().split("T")[0]);
  const [checkOut, setCheckOut] = useState(dayAfter.toISOString().split("T")[0]);
  const [guests, setGuests] = useState("2");

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero-stagger", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
        ease: "power3.out",
      });

      gsap.utils.toArray<HTMLElement>(".reveal-section").forEach((section) => {
        gsap.from(section, {
          y: 30,
          opacity: 0,
          duration: 0.85,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 84%",
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>(".reveal-image").forEach((imgWrap) => {
        gsap.from(imgWrap, {
          scale: 1.05,
          opacity: 0,
          duration: 1.05,
          ease: "power2.out",
          scrollTrigger: {
            trigger: imgWrap,
            start: "top 85%",
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests,
    });
    router.push(`/booking?${params.toString()}`);
  }

  return (
    <SmoothScrollProvider>
      <div ref={rootRef} className="min-h-screen flex flex-col bg-[#F7F6F2]">
        {/* Hero Section */}
        <section className="relative min-h-[88vh] flex flex-col justify-between overflow-hidden bg-[#252724]">
          <Image
            src="/images/hero-courtyard.jpg"
            alt="Sorell House limestone courtyard at golden hour"
            fill
            priority
            className="object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#252724]/55 via-[#252724]/25 to-[#252724]/75" />

          <PublicNavbar overlay />

          <div className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 pt-36 pb-12 md:pb-16 flex flex-col justify-end flex-1">
            <div className="max-w-2xl space-y-6">
              <p className="hero-stagger text-[11px] uppercase tracking-[0.22em] text-[#E5E2DA]">
                Kemang Timur · 28 Suites
              </p>
              <h1 className="hero-stagger font-serif text-4xl sm:text-6xl lg:text-7xl text-[#F7F6F2] leading-[1.06] font-normal">
                A quieter stay, thoughtfully prepared.
              </h1>
              <p className="hero-stagger text-sm sm:text-base text-[#F7F6F2]/85 max-w-lg leading-relaxed">
                Limestone walls, shaded olive courts, and unhurried rooms built for
                restorative mornings in the city.
              </p>
            </div>

            {/* Functional Booking Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="hero-stagger mt-10 bg-[#F7F6F2] text-[#252724] border border-[#E5E2DA] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end max-w-4xl"
            >
              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                  <Calendar className="w-3.5 h-3.5" /> Check-in
                </span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  required
                  className="w-full bg-white border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                  <Calendar className="w-3.5 h-3.5" /> Check-out
                </span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                  className="w-full bg-white border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#737D68]">
                  <Users className="w-3.5 h-3.5" /> Guests
                </span>
                <select
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="w-full bg-white border border-[#E5E2DA] px-3 py-2.5 text-sm focus:outline-none focus:border-[#252724]"
                >
                  <option value="1">1 Guest</option>
                  <option value="2">2 Guests</option>
                  <option value="3">3 Guests</option>
                  <option value="4">4 Guests</option>
                </select>
              </label>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                className="w-full bg-[#252724] text-[#F7F6F2] px-5 py-3 text-xs uppercase tracking-[0.18em] hover:bg-[#3a3d38] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                Check Availability
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </form>
          </div>
        </section>

        {/* Architectural Intro */}
        <section className="reveal-section max-w-7xl mx-auto w-full px-6 md:px-10 py-20 md:py-28 border-b border-[#E5E2DA]">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
                The House
              </p>
            </div>
            <div className="md:col-span-8 space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl text-[#252724] leading-snug font-normal">
                Find a room that feels right for your stay.
              </h2>
              <p className="text-[#252724]/75 leading-relaxed max-w-2xl">
                Every suite at Sorell House is oriented toward natural daylight and
                acoustic calm. Honed travertine, unbleached linen, and pale oak
                joinery age gracefully with each season, keeping the pace deliberately
                unhurried.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#E5E2DA] pt-6">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                    01 — Atmosphere
                  </p>
                  <p className="font-serif text-lg text-[#252724]">
                    Daylight &amp; calm
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                    02 — Materials
                  </p>
                  <p className="font-serif text-lg text-[#252724]">
                    Travertine &amp; oak
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                    03 — Setting
                  </p>
                  <p className="font-serif text-lg text-[#252724]">
                    Courtyard living
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetrical Room Showcase */}
        <section id="suites" className="max-w-7xl mx-auto w-full px-6 md:px-10 py-20 md:py-28 space-y-24">
          <div className="reveal-section flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] pb-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
                Accommodations
              </p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#252724] mt-2 font-normal">
                Suites &amp; Lofts
              </h2>
            </div>
            <Link
              href="/booking"
              className="text-xs uppercase tracking-[0.18em] text-[#252724] border-b border-[#252724] pb-1 self-start sm:self-auto hover:text-[#737D68] hover:border-[#737D68] transition-colors"
            >
              View all availability
            </Link>
          </div>

          <div className="space-y-24">
            {roomTypes.length === 0 ? (
              <article className="reveal-section grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
                <div className="reveal-image relative lg:col-span-7 aspect-[4/3] overflow-hidden bg-[#E5E2DA]">
                  <Image
                    src="/images/room-garden-suite.jpg"
                    alt="A calm, light-filled Sorell House suite"
                    fill
                    className="object-cover"
                  />
                  <p className="absolute bottom-5 left-5 bg-[#F7F6F2]/95 px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[#252724]">
                    A quieter kind of stay
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-6">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
                    Thoughtfully considered
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#252724] font-normal leading-snug">
                    A little more room to breathe.
                  </h3>
                  <p className="text-sm text-[#252724]/75 leading-relaxed">
                    Soft morning light, natural textures, and the stillness of a
                    garden just beyond your window. Every detail is an invitation
                    to settle in and let the day unfold slowly.
                  </p>

                  <div className="grid grid-cols-3 gap-4 border-y border-[#E5E2DA] py-5">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                        The light
                      </p>
                      <p className="font-serif text-lg text-[#252724] mt-1">
                        Natural
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                        The feel
                      </p>
                      <p className="font-serif text-lg text-[#252724] mt-1">
                        Unhurried
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#737D68]">
                        The details
                      </p>
                      <p className="font-serif text-lg text-[#252724] mt-1">
                        Considered
                      </p>
                    </div>
                  </div>

                  <Link
                    href="#facilities"
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#252724] border-b border-[#252724] pb-1 hover:text-[#737D68] hover:border-[#737D68] transition-colors"
                  >
                    Explore the house
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ) : (
              roomTypes.map((room, index) => {
                const isReversed = index % 2 === 1;
                const aspectClass =
                  index === 1 ? "aspect-[3/4] max-w-md" : "aspect-[4/3]";

                return (
                  <article
                    key={room.id}
                    className="reveal-section grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
                  >
                    <div
                      className={`lg:col-span-7 ${
                        isReversed ? "lg:order-2 flex lg:justify-end" : ""
                      }`}
                    >
                      <Link
                        href={`/rooms/${room.slug}`}
                        className={`reveal-image block relative w-full overflow-hidden bg-[#E5E2DA] group ${aspectClass}`}
                      >
                        <Image
                          src={room.imageUrl}
                          alt={room.name}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      </Link>
                    </div>

                    <div
                      className={`lg:col-span-5 space-y-6 ${
                        isReversed ? "lg:order-1" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                        <span className="text-[#737D68]">
                          {room.sizeSqm} m&sup2; · {room.bedType}
                        </span>
                        <span
                          className={
                            room.availableCount > 0
                              ? "text-[#737D68]"
                              : "text-[#B6A58A]"
                          }
                        >
                          {room.availableCount > 0
                            ? `${room.availableCount} available`
                            : "Limited availability"}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-serif text-3xl sm:text-4xl text-[#252724] font-normal">
                          {room.name}
                        </h3>
                        <p className="text-sm text-[#737D68] mt-1">
                          {room.subtitle}
                        </p>
                      </div>

                      <p className="text-sm text-[#252724]/75 leading-relaxed">
                        {room.description}
                      </p>

                      <div className="pt-4 border-t border-[#E5E2DA] flex items-center justify-between">
                        <div>
                          <span className="font-serif text-2xl text-[#252724]">
                            ${room.pricePerNight}
                          </span>
                          <span className="text-xs text-[#252724]/60 ml-1.5">
                            / night
                          </span>
                        </div>

                        <div className="flex items-center gap-5 text-xs uppercase tracking-[0.16em]">
                          <Link
                            href={`/rooms/${room.slug}`}
                            className="text-[#252724]/75 hover:text-[#252724] transition-colors"
                          >
                            Details
                          </Link>
                          <Link
                            href={`/booking?room=${room.slug}`}
                            className="px-4 py-2.5 bg-[#252724] text-[#F7F6F2] hover:bg-[#3a3d38] transition-colors"
                          >
                            Reserve
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

        {/* Horizontal Editorial Facilities Section */}
        <section
          id="facilities"
          className="reveal-section border-y border-[#E5E2DA] bg-white"
        >
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <div className="lg:col-span-6">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
                  Sanctuary &amp; Table
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#252724] mt-2 font-normal">
                  Daily rituals in stone and shade.
                </h2>
              </div>
              <p className="lg:col-span-6 text-sm text-[#252724]/75 leading-relaxed max-w-xl">
                Beyond the guest rooms, Sorell House centers on a mineral thermal
                pool and an open-courtyard dining room serving seasonal produce from
                West Java growers.
              </p>
            </div>

            <div className="reveal-image relative w-full aspect-[16/9] overflow-hidden bg-[#E5E2DA]">
              <Image
                src="/images/facility-dining-spa.jpg"
                alt="Sorell House courtyard dining and thermal stone pool"
                fill
                className="object-cover"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 pt-4">
              <div className="space-y-2 border-t border-[#E5E2DA] pt-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
                  07:00 — 22:00
                </p>
                <h3 className="font-serif text-2xl text-[#252724]">
                  The Courtyard Table
                </h3>
                <p className="text-sm text-[#252724]/75 leading-relaxed">
                  A quiet morning breakfast of sourdough, orchard fruit, and single-origin
                  coffee, transitioning to wood-fired seasonal plates by evening.
                </p>
              </div>

              <div className="space-y-2 border-t border-[#E5E2DA] pt-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
                  06:30 — 21:30
                </p>
                <h3 className="font-serif text-2xl text-[#252724]">
                  Thermal Stone Bath
                </h3>
                <p className="text-sm text-[#252724]/75 leading-relaxed">
                  Heated travertine mineral waters framed by olive trees, reserved
                  exclusively for in-house guests with private evening sessions.
                </p>
              </div>

              <div className="space-y-2 border-t border-[#E5E2DA] pt-5">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#737D68]">
                  24 Hours
                </p>
                <h3 className="font-serif text-2xl text-[#252724]">
                  Reading Salon
                </h3>
                <p className="text-sm text-[#252724]/75 leading-relaxed">
                  An acoustic oak library stocked with architecture monographs,
                  vinyl recordings, and herbal infusions prepared on request.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Quotation Layout */}
        <section className="reveal-section max-w-5xl mx-auto w-full px-6 md:px-10 py-24 md:py-32 text-center space-y-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#737D68]">
            Guest Notes
          </p>
          <blockquote className="font-serif italic text-2xl sm:text-4xl text-[#252724] leading-snug font-normal">
            &ldquo;The morning light across the courtyard limestone makes you forget
            you are in the middle of the city. Nothing feels rushed.&rdquo;
          </blockquote>
          <p className="text-xs uppercase tracking-[0.18em] text-[#252724]/60">
            Claire Beaumont — Atelier Loft, 4 Nights
          </p>
        </section>

        <PublicFooter />
      </div>
    </SmoothScrollProvider>
  );
}
