"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { DrizzleRepository } from "@/lib/drizzle-repository";
import type { Household, Person, SharedItem, Recommendation, Recipe, BookClubMeeting } from "@/lib/types";
import { canAddMeeting, canEditMeeting, type BookClubActor } from "@/lib/book-club-permissions";
import { pickMeetingFields, validateMeeting } from "@/lib/book-club";

const repo = new DrizzleRepository();

async function requireAuth() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) throw new Error("Unauthorized");
  return session.user as typeof session.user & { householdId?: string | null; isAdmin?: boolean };
}

function requireOwnership(user: { householdId?: string | null; isAdmin?: boolean }, householdId: string) {
  if (user.isAdmin) return;
  if (user.householdId !== householdId) throw new Error("Forbidden");
}

type SessionUser = { householdId?: string | null; isAdmin?: boolean };

// Book club rules live in lib/book-club-permissions.ts (shared with the client).
// Admins grant membership via setBookClubMember.
async function bookClubActor(user: SessionUser): Promise<BookClubActor> {
  const isAdmin = !!user.isAdmin;
  const householdId = user.householdId ?? null;
  const isMember = !isAdmin && !!householdId && (await repo.isBookClubMember(householdId));
  return { isAdmin, householdId, isMember };
}

async function requireMeetingEditor(user: SessionUser, meetingId: string) {
  const meeting = (await repo.listBookClubMeetings()).find((m) => m.id === meetingId);
  if (!meeting) throw new Error("Not found");
  const actor = await bookClubActor(user);
  if (!canEditMeeting(actor, meeting)) throw new Error("Forbidden");
  return { actor, meeting };
}

export async function listHouseholds(): Promise<Household[]> {
  await requireAuth();
  return repo.listHouseholds();
}

export async function patchHousehold(
  id: string,
  data: Partial<Pick<Household, "address" | "phone" | "notes">>,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, id);
  // Pick explicitly: bookClubMember is admin-only (setBookClubMember) and must not pass through here.
  const { address, phone, notes } = data;
  return repo.patchHousehold(id, { address, phone, notes });
}

export async function setBookClubMember(householdId: string, isMember: boolean): Promise<Household[]> {
  const user = await requireAuth();
  if (!user.isAdmin) throw new Error("Forbidden");
  return repo.patchHousehold(householdId, { bookClubMember: isMember });
}

export async function createPerson(householdId: string, data: Omit<Person, "id">): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.createPerson(householdId, data);
}

export async function patchPerson(
  householdId: string,
  personId: string,
  data: Partial<Omit<Person, "id">>,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.patchPerson(householdId, personId, data);
}

export async function removePerson(householdId: string, personId: string): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.removePerson(householdId, personId);
}

export async function createSharedItem(
  householdId: string,
  data: Omit<SharedItem, "id" | "householdId">,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.createSharedItem(householdId, data);
}

export async function patchSharedItem(
  householdId: string,
  itemId: string,
  data: Partial<Omit<SharedItem, "id" | "householdId">>,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.patchSharedItem(householdId, itemId, data);
}

export async function removeSharedItem(householdId: string, itemId: string): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.removeSharedItem(householdId, itemId);
}

export async function createRecommendation(
  householdId: string,
  data: Omit<Recommendation, "id" | "householdId">,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.createRecommendation(householdId, data);
}

export async function patchRecommendation(
  householdId: string,
  recId: string,
  data: Partial<Omit<Recommendation, "id" | "householdId">>,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.patchRecommendation(householdId, recId, data);
}

export async function removeRecommendation(householdId: string, recId: string): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.removeRecommendation(householdId, recId);
}

export async function createRecipe(
  householdId: string,
  data: Omit<Recipe, "id" | "householdId">,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.createRecipe(householdId, data);
}

export async function patchRecipe(
  householdId: string,
  recipeId: string,
  data: Partial<Omit<Recipe, "id" | "householdId">>,
): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.patchRecipe(householdId, recipeId, data);
}

export async function removeRecipe(householdId: string, recipeId: string): Promise<Household[]> {
  const user = await requireAuth();
  requireOwnership(user, householdId);
  return repo.removeRecipe(householdId, recipeId);
}

export async function listBookClubMeetings(): Promise<BookClubMeeting[]> {
  await requireAuth();
  return repo.listBookClubMeetings();
}

export async function createBookClubMeeting(data: Omit<BookClubMeeting, "id">): Promise<BookClubMeeting[]> {
  const user = await requireAuth();
  const actor = await bookClubActor(user);
  if (!canAddMeeting(actor)) throw new Error("Forbidden");
  const picked = pickMeetingFields(data, actor.isAdmin);
  // Members always host their own meetings; admins choose the host (or leave it unassigned).
  const hostHouseholdId = actor.isAdmin ? (picked.hostHouseholdId ?? null) : actor.householdId;
  const meeting = validateMeeting({ ...picked, hostHouseholdId } as Omit<BookClubMeeting, "id">);
  return repo.createBookClubMeeting(meeting);
}

export async function patchBookClubMeeting(
  id: string,
  data: Partial<Omit<BookClubMeeting, "id">>,
): Promise<BookClubMeeting[]> {
  const user = await requireAuth();
  const { actor, meeting } = await requireMeetingEditor(user, id);
  // Only admins may reassign the host. Validate the merged result so a partial
  // patch can't leave the meeting ending before it starts.
  const picked = pickMeetingFields(data, actor.isAdmin);
  const { startsAt, endsAt, bookTitle, bookAuthor, hostHouseholdId } = meeting;
  const merged = validateMeeting({ startsAt, endsAt, bookTitle, bookAuthor, hostHouseholdId, ...picked });
  return repo.patchBookClubMeeting(id, {
    startsAt: merged.startsAt,
    endsAt: merged.endsAt,
    bookTitle: merged.bookTitle,
    bookAuthor: merged.bookAuthor,
    ...(actor.isAdmin ? { hostHouseholdId: merged.hostHouseholdId } : {}),
  });
}

export async function removeBookClubMeeting(id: string): Promise<BookClubMeeting[]> {
  const user = await requireAuth();
  await requireMeetingEditor(user, id);
  return repo.removeBookClubMeeting(id);
}
