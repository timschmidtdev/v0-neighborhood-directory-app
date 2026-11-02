import { db } from "./index";
import {
  households,
  people,
  sharedItems,
  recommendations,
  recipes,
  bookClubMeetings,
  baUsers,
} from "./schema";
import { MOCK_HOUSEHOLDS } from "../lib/mock-data";

async function seed() {
  console.log("Seeding households…");

  const seededIds: string[] = [];

  for (const h of MOCK_HOUSEHOLDS) {
    const [hRow] = await db
      .insert(households)
      .values({ address: h.address, phone: h.phone, notes: h.notes, bookClubMember: h.bookClubMember })
      .returning();

    if (h.people.length) {
      await db.insert(people).values(
        h.people.map((p) => ({
          householdId: hRow.id,
          name: p.name,
          email: p.email,
          cell: p.cell,
        }))
      );
    }

    if (h.sharedItems.length) {
      await db.insert(sharedItems).values(
        h.sharedItems.map((i) => ({
          householdId: hRow.id,
          title: i.title,
          description: i.description,
          category: i.category,
          photos: i.photos,
        }))
      );
    }

    if (h.recommendations.length) {
      await db.insert(recommendations).values(
        h.recommendations.map((r) => ({
          householdId: hRow.id,
          name: r.name,
          description: r.description,
          category: r.category,
        }))
      );
    }

    if (h.recipes.length) {
      await db.insert(recipes).values(
        h.recipes.map((r) => ({
          householdId: hRow.id,
          title: r.title,
          instructions: r.instructions,
          category: r.category,
          ingredients: r.ingredients,
          photo: r.photo ?? null,
        }))
      );
    }

    seededIds.push(hRow.id);
    console.log(`  ✓ ${h.address}`);
  }

  // Meetings are seeded relative to today so "next" and "previous" always have content.
  const DAY = 24 * 60 * 60 * 1000;
  const evening = (offsetDays: number) => {
    const start = new Date(Date.now() + offsetDays * DAY);
    start.setUTCHours(23, 30, 0, 0); // 6:30 PM CDT / 5:30 PM CST
    return { startsAt: start, endsAt: new Date(start.getTime() + 90 * 60 * 1000) };
  };
  const books = [
    { offset: -90, title: "Remarkably Bright Creatures", author: "Shelby Van Pelt" },
    { offset: -60, title: "The Covenant of Water", author: "Abraham Verghese" },
    { offset: -30, title: "Lessons in Chemistry", author: "Bonnie Garmus" },
    { offset: 14, title: "Tom Lake", author: "Ann Patchett" },
    { offset: 45, title: "The Heaven & Earth Grocery Store", author: "James McBride" },
  ];
  console.log("Seeding book club meetings…");
  await db.insert(bookClubMeetings).values(
    books.map((b, i) => ({
      hostHouseholdId: seededIds[i % seededIds.length],
      bookTitle: b.title,
      bookAuthor: b.author,
      ...evening(b.offset),
    }))
  );

  // Bootstrap first admin user (idempotent)
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@rusticlodge.com";
  await db
    .insert(baUsers)
    .values({
      id: "admin-bootstrap",
      name: "Admin",
      email: adminEmail,
      emailVerified: true,
      isAdmin: true,
      householdId: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .onConflictDoNothing();

  console.log(`  ✓ Admin user (${adminEmail}) — set a password via Better Auth signup`);
  console.log("Done.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
