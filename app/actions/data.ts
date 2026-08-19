"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { DrizzleRepository } from "@/lib/drizzle-repository";
import type { Household, Person, SharedItem, Recommendation, Recipe } from "@/lib/types";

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
  return repo.patchHousehold(id, data);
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
