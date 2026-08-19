"use server";

import { randomBytes } from "crypto";
import { eq, and, isNull } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { invites, baUsers, households as householdsTable, people } from "@/db/schema";
import { auth } from "@/lib/auth";

// ── Auth helpers ──────────────────────────────────────────────────────────────

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  const su = session.user as typeof session.user & { isAdmin?: boolean };
  if (!su.isAdmin) throw new Error("Unauthorized");
  return session.user;
}

async function requireSession() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Not authenticated");
  return session.user;
}

// ── Admin actions ─────────────────────────────────────────────────────────────

export async function createInvite(
  householdId?: string
): Promise<{ token: string; url: string }> {
  const admin = await requireAdmin();
  const token = randomBytes(16).toString("hex").toUpperCase();
  await db.insert(invites).values({
    token,
    householdId: householdId ?? null,
    createdBy: admin.id,
  });
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/onboarding?token=${token}`;
  return { token, url };
}

export async function listInvites() {
  await requireAdmin();
  return db.select().from(invites).orderBy(invites.createdAt);
}

export async function revokeInvite(inviteId: string): Promise<void> {
  await requireAdmin();
  await db.delete(invites).where(and(eq(invites.id, inviteId), isNull(invites.usedAt)));
}

export async function promoteToAdmin(userId: string): Promise<void> {
  await requireAdmin();
  const result = await db.update(baUsers).set({ isAdmin: true }).where(eq(baUsers.id, userId)).returning({ id: baUsers.id });
  if (result.length === 0) throw new Error("User not found");
}

// ── Admin bootstrap ───────────────────────────────────────────────────────────

/**
 * Allows the initial admin (no householdId yet) to create the first household
 * without needing an invite token.
 */
export async function adminBootstrap(data: {
  address: string;
  phone: string;
  notes: string;
}): Promise<void> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  const su = session.user as typeof session.user & { isAdmin?: boolean };
  if (!su.isAdmin) throw new Error("Unauthorized");

  const [h] = await db
    .insert(householdsTable)
    .values({ address: data.address, phone: data.phone, notes: data.notes })
    .returning();

  await db.insert(people).values({
    householdId: h.id,
    name: session.user.name,
    email: session.user.email,
    cell: "",
  });

  await db.update(baUsers).set({ householdId: h.id }).where(eq(baUsers.id, session.user.id));
}

// ── Invite claim flow ─────────────────────────────────────────────────────────

/**
 * Non-consuming pre-flight check. Returns whether the token is valid and what
 * household (if any) is pre-assigned. Does NOT mark the token used — that
 * happens atomically inside claimInvite().
 */
export async function validateInviteToken(
  token: string
): Promise<{ valid: boolean; householdId: string | null }> {
  await requireSession();
  const [invite] = await db
    .select()
    .from(invites)
    .where(and(eq(invites.token, token), isNull(invites.usedAt)));
  if (!invite) return { valid: false, householdId: null };
  return { valid: true, householdId: invite.householdId ?? null };
}

export type ClaimAssignment =
  | { type: "existing"; householdId: string }
  | { type: "new"; address: string; phone: string; notes: string };

/**
 * Atomically validates the invite token, marks it used, and assigns the user
 * to a household — all in one operation.
 *
 * The UPDATE ... WHERE usedAt IS NULL pattern is the race-condition guard:
 * only one concurrent call can flip usedAt from NULL to a timestamp, so a
 * second caller racing on the same token will see 0 rows returned and throw.
 */
export async function claimInvite(
  token: string,
  assignment: ClaimAssignment
): Promise<void> {
  const user = await requireSession();

  // Atomically consume the token — second concurrent caller gets 0 rows back
  const [consumed] = await db
    .update(invites)
    .set({ usedAt: new Date() })
    .where(and(eq(invites.token, token), isNull(invites.usedAt)))
    .returning();

  if (!consumed) throw new Error("Invalid or already used invite token");

  // Resolve or create the target household
  let householdId: string;
  if (assignment.type === "existing") {
    householdId = assignment.householdId;
  } else {
    const [h] = await db
      .insert(householdsTable)
      .values({
        address: assignment.address,
        phone: assignment.phone,
        notes: assignment.notes,
      })
      .returning();
    householdId = h.id;

    // Add the creating user as the first resident of their new household
    await db.insert(people).values({
      householdId,
      name: user.name,
      email: user.email,
      cell: "",
    });
  }

  // Attach the user to the household
  await db
    .update(baUsers)
    .set({ householdId })
    .where(eq(baUsers.id, user.id));
}
