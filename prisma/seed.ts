import "dotenv/config";
import { prisma } from "../lib/prisma";
import { passwordHashService } from "../lib/auth/hash";

async function main() {
  console.log("Seeding Sorell House database...");

  // 1. Seed Staff Users (Manager, Receptionist, Admin) with MD5-hashed passwords
  const staffAccounts = [
    {
      name: "Clara Hendrawan",
      email: "manager@sorellhouse.com",
      plainPassword: "Manager123!",
      role: "MANAGER" as const,
    },
    {
      name: "Ardian Kusuma",
      email: "reception@sorellhouse.com",
      plainPassword: "Reception123!",
      role: "RECEPTIONIST" as const,
    },
    {
      name: "Nadia Pratiwi",
      email: "admin@sorellhouse.com",
      plainPassword: "Admin123!",
      role: "ADMIN" as const,
    },
  ];

  for (const account of staffAccounts) {
    const passwordHash = await passwordHashService.hashPassword(
      account.plainPassword
    );
    await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        passwordHash,
        isActive: true,
      },
      create: {
        name: account.name,
        email: account.email,
        role: account.role,
        passwordHash,
        isActive: true,
      },
    });
  }

  // 2. Seed Room Types
  const roomTypesData = [
    {
      slug: "courtyard-king",
      name: "Courtyard King",
      subtitle: "Ground-floor stillness overlooking the olive court",
      description:
        "Designed around natural morning light, the Courtyard King pairs unbleached Belgian linen with honed travertine surfaces and bespoke pale oak joinery. Quietly positioned beside the central reflecting pool.",
      sizeSqm: 38,
      bedType: "California King",
      maxGuests: 2,
      pricePerNight: 280,
      imageUrl: "/images/room-courtyard-king.jpg",
      gallery: [
        "/images/room-courtyard-king.jpg",
        "/images/hero-courtyard.jpg",
        "/images/facility-dining-spa.jpg",
      ],
      amenities: [
        "Private limestone terrace",
        "Rain shower & soaking basin",
        "Organic botanical bath apothecary",
        "Hand-brewed morning coffee service",
        "Acoustic timber paneling",
        "Complimentary thermal bath access",
      ],
      featured: true,
    },
    {
      slug: "garden-suite",
      name: "Garden Suite",
      subtitle: "Separate salon and private stone terrace",
      description:
        "An expansive corner suite with a dedicated reading salon, sculptural oak seating, and full-height glass doors opening onto a secluded walled garden. Built for unhurried multi-night stays.",
      sizeSqm: 56,
      bedType: "King + Daybed Salon",
      maxGuests: 3,
      pricePerNight: 420,
      imageUrl: "/images/room-garden-suite.jpg",
      gallery: [
        "/images/room-garden-suite.jpg",
        "/images/room-courtyard-king.jpg",
        "/images/hero-courtyard.jpg",
      ],
      amenities: [
        "Walled private garden terrace",
        "Dedicated living & dining alcove",
        "Custom travertine writing desk",
        "Evening turndown & herbal tea",
        "Dual-vanity limestone bathroom",
        "Complimentary thermal bath & breakfast",
      ],
      featured: true,
    },
    {
      slug: "atelier-loft",
      name: "Atelier Loft",
      subtitle: "Top-floor architectural suite with soaking alcove",
      description:
        "Occupying the upper timbered pavilion, the Atelier Loft offers four-meter limewash ceilings, panoramic canopy views, and a freestanding carved stone bath bathed in afternoon light.",
      sizeSqm: 78,
      bedType: "Super King",
      maxGuests: 4,
      pricePerNight: 640,
      imageUrl: "/images/room-atelier-loft.jpg",
      gallery: [
        "/images/room-atelier-loft.jpg",
        "/images/room-garden-suite.jpg",
        "/images/facility-dining-spa.jpg",
      ],
      amenities: [
        "Freestanding carved stone bathtub",
        "4-meter limewash plaster ceilings",
        "Private pantry & curated wine cellar",
        "Private airport transfer included",
        "In-suite dining service",
        "Priority thermal sanctuary reservations",
      ],
      featured: true,
    },
  ];

  const roomTypes: Record<string, { id: string; pricePerNight: number }> = {};

  for (const rt of roomTypesData) {
    const saved = await prisma.roomType.upsert({
      where: { slug: rt.slug },
      update: rt,
      create: rt,
    });
    roomTypes[rt.slug] = { id: saved.id, pricePerNight: saved.pricePerNight };
  }

  // 3. Seed Physical Rooms
  const roomsData = [
    { roomNumber: "101", floor: 1, status: "OCCUPIED" as const, slug: "courtyard-king" },
    { roomNumber: "102", floor: 1, status: "AVAILABLE" as const, slug: "courtyard-king" },
    { roomNumber: "103", floor: 1, status: "CLEANING" as const, slug: "courtyard-king" },
    { roomNumber: "104", floor: 1, status: "AVAILABLE" as const, slug: "courtyard-king" },
    { roomNumber: "201", floor: 2, status: "OCCUPIED" as const, slug: "garden-suite" },
    { roomNumber: "202", floor: 2, status: "AVAILABLE" as const, slug: "garden-suite" },
    { roomNumber: "203", floor: 2, status: "MAINTENANCE" as const, slug: "garden-suite", notes: "Terrace stone resealing" },
    { roomNumber: "301", floor: 3, status: "OCCUPIED" as const, slug: "atelier-loft" },
    { roomNumber: "302", floor: 3, status: "AVAILABLE" as const, slug: "atelier-loft" },
  ];

  const roomMap: Record<string, string> = {};
  for (const r of roomsData) {
    const saved = await prisma.room.upsert({
      where: { roomNumber: r.roomNumber },
      update: {
        floor: r.floor,
        status: r.status,
        notes: r.notes ?? null,
        roomTypeId: roomTypes[r.slug].id,
      },
      create: {
        roomNumber: r.roomNumber,
        floor: r.floor,
        status: r.status,
        notes: r.notes ?? null,
        roomTypeId: roomTypes[r.slug].id,
      },
    });
    roomMap[r.roomNumber] = saved.id;
  }

  // 4. Seed Realistic Bookings
  const now = new Date();
  const addDays = (days: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(14, 0, 0, 0);
    return d;
  };

  const bookingsData = [
    {
      referenceCode: "SH-2026-1001",
      guestName: "Elena Rostova",
      guestEmail: "elena.rostova@example.com",
      guestPhone: "+62 812 3400 1101",
      guestsCount: 2,
      checkInDate: addDays(-2),
      checkOutDate: addDays(1),
      nights: 3,
      totalPrice: 280 * 3,
      status: "CHECKED_IN" as const,
      specialRequests: "Late morning coffee at 08:30",
      roomTypeId: roomTypes["courtyard-king"].id,
      roomId: roomMap["101"],
    },
    {
      referenceCode: "SH-2026-1002",
      guestName: "Marcus Lindqvist",
      guestEmail: "m.lindqvist@example.com",
      guestPhone: "+46 70 123 4567",
      guestsCount: 2,
      checkInDate: addDays(-1),
      checkOutDate: addDays(3),
      nights: 4,
      totalPrice: 420 * 4,
      status: "CHECKED_IN" as const,
      specialRequests: "Extra down pillows",
      roomTypeId: roomTypes["garden-suite"].id,
      roomId: roomMap["201"],
    },
    {
      referenceCode: "SH-2026-1003",
      guestName: "Sora Takahashi",
      guestEmail: "sora.t@example.jp",
      guestPhone: "+81 90 5544 2211",
      guestsCount: 2,
      checkInDate: addDays(-3),
      checkOutDate: addDays(0),
      nights: 3,
      totalPrice: 640 * 3,
      status: "CHECKED_IN" as const,
      specialRequests: "Airport transfer requested for departure",
      roomTypeId: roomTypes["atelier-loft"].id,
      roomId: roomMap["301"],
    },
    {
      referenceCode: "SH-2026-1004",
      guestName: "Hana Wijaya",
      guestEmail: "hana.wijaya@example.id",
      guestPhone: "+62 811 9988 7766",
      guestsCount: 2,
      checkInDate: addDays(0),
      checkOutDate: addDays(2),
      nights: 2,
      totalPrice: 280 * 2,
      status: "CONFIRMED" as const,
      specialRequests: "Arriving around 15:00",
      roomTypeId: roomTypes["courtyard-king"].id,
      roomId: roomMap["102"],
    },
    {
      referenceCode: "SH-2026-1005",
      guestName: "Daniel Mercer",
      guestEmail: "d.mercer@example.co.uk",
      guestPhone: "+44 7700 900123",
      guestsCount: 2,
      checkInDate: addDays(2),
      checkOutDate: addDays(6),
      nights: 4,
      totalPrice: 420 * 4,
      status: "CONFIRMED" as const,
      specialRequests: "Quiet wing preferred",
      roomTypeId: roomTypes["garden-suite"].id,
      roomId: roomMap["202"],
    },
    {
      referenceCode: "SH-2026-1006",
      guestName: "Claire Beaumont",
      guestEmail: "claire.b@example.fr",
      guestPhone: "+33 6 12 34 56 78",
      guestsCount: 2,
      checkInDate: addDays(-10),
      checkOutDate: addDays(-6),
      nights: 4,
      totalPrice: 640 * 4,
      status: "CHECKED_OUT" as const,
      specialRequests: null,
      roomTypeId: roomTypes["atelier-loft"].id,
      roomId: roomMap["302"],
    },
    {
      referenceCode: "SH-2026-1007",
      guestName: "Rizky Pratama",
      guestEmail: "rizky.p@example.id",
      guestPhone: "+62 813 2211 4455",
      guestsCount: 1,
      checkInDate: addDays(-15),
      checkOutDate: addDays(-12),
      nights: 3,
      totalPrice: 280 * 3,
      status: "CHECKED_OUT" as const,
      specialRequests: null,
      roomTypeId: roomTypes["courtyard-king"].id,
      roomId: roomMap["104"],
    },
  ];

  for (const b of bookingsData) {
    await prisma.booking.upsert({
      where: { referenceCode: b.referenceCode },
      update: b,
      create: b,
    });
  }

  // 5. Seed Hotel Settings
  const settingsData = [
    {
      key: "hotel_name",
      value: "Sorell House",
      description: "Official property name displayed on public pages and folios",
    },
    {
      key: "check_in_time",
      value: "14:00",
      description: "Standard guest arrival time",
    },
    {
      key: "check_out_time",
      value: "12:00",
      description: "Standard guest departure time",
    },
    {
      key: "tax_rate_percent",
      value: "11",
      description: "Government hospitality tax percentage",
    },
    {
      key: "service_charge_percent",
      value: "10",
      description: "Property service charge percentage",
    },
    {
      key: "auth_hash_algorithm",
      value: "MD5",
      description: "Active password hashing algorithm (migration-ready to bcrypt/Argon2)",
    },
  ];

  for (const s of settingsData) {
    await prisma.hotelSetting.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    });
  }

  // 6. Seed Initial Activity Log if empty
  const logCount = await prisma.activityLog.count();
  if (logCount === 0) {
    const adminUser = await prisma.user.findUnique({
      where: { email: "admin@sorellhouse.com" },
    });
    await prisma.activityLog.createMany({
      data: [
        {
          action: "SYSTEM_INIT",
          details: "Initial property rooms, staff accounts (MD5 hashed), and settings seeded",
          actorId: adminUser?.id ?? null,
          actorEmail: adminUser?.email ?? "system@sorellhouse.com",
        },
        {
          action: "ROOM_MAINTENANCE",
          details: "Room 203 marked for maintenance: Terrace stone resealing",
          actorId: adminUser?.id ?? null,
          actorEmail: adminUser?.email ?? "system@sorellhouse.com",
        },
      ],
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
