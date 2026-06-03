import { db } from "./index";
import {
  households,
  people,
  sharedItems,
  recommendations,
  recipes,
  baUsers,
} from "./schema";
import { MOCK_HOUSEHOLDS } from "../lib/mock-data";

async function seed() {
  console.log("Seeding households…");

  for (const h of MOCK_HOUSEHOLDS) {
    const [hRow] = await db
      .insert(households)
      .values({ address: h.address, phone: h.phone, notes: h.notes })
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

    console.log(`  ✓ ${h.address}`);
  }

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
