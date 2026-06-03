"use server";

import { DrizzleRepository } from "@/lib/drizzle-repository";
import type { Household, Person, SharedItem, Recommendation, Recipe } from "@/lib/types";

const repo = new DrizzleRepository();

export async function listHouseholds(): Promise<Household[]> {
  return repo.listHouseholds();
}

export async function patchHousehold(
  id: string,
  data: Partial<Pick<Household, "address" | "phone" | "notes">>,
): Promise<Household[]> {
  return repo.patchHousehold(id, data);
}

export async function createPerson(householdId: string, data: Omit<Person, "id">): Promise<Household[]> {
  return repo.createPerson(householdId, data);
}

export async function patchPerson(
  householdId: string,
  personId: string,
  data: Partial<Omit<Person, "id">>,
): Promise<Household[]> {
  return repo.patchPerson(householdId, personId, data);
}

export async function removePerson(householdId: string, personId: string): Promise<Household[]> {
  return repo.removePerson(householdId, personId);
}

export async function createSharedItem(
  householdId: string,
  data: Omit<SharedItem, "id" | "householdId">,
): Promise<Household[]> {
  return repo.createSharedItem(householdId, data);
}

export async function patchSharedItem(
  householdId: string,
  itemId: string,
  data: Partial<Omit<SharedItem, "id" | "householdId">>,
): Promise<Household[]> {
  return repo.patchSharedItem(householdId, itemId, data);
}

export async function removeSharedItem(householdId: string, itemId: string): Promise<Household[]> {
  return repo.removeSharedItem(householdId, itemId);
}

export async function createRecommendation(
  householdId: string,
  data: Omit<Recommendation, "id" | "householdId">,
): Promise<Household[]> {
  return repo.createRecommendation(householdId, data);
}

export async function patchRecommendation(
  householdId: string,
  recId: string,
  data: Partial<Omit<Recommendation, "id" | "householdId">>,
): Promise<Household[]> {
  return repo.patchRecommendation(householdId, recId, data);
}

export async function removeRecommendation(householdId: string, recId: string): Promise<Household[]> {
  return repo.removeRecommendation(householdId, recId);
}

export async function createRecipe(
  householdId: string,
  data: Omit<Recipe, "id" | "householdId">,
): Promise<Household[]> {
  return repo.createRecipe(householdId, data);
}

export async function patchRecipe(
  householdId: string,
  recipeId: string,
  data: Partial<Omit<Recipe, "id" | "householdId">>,
): Promise<Household[]> {
  return repo.patchRecipe(householdId, recipeId, data);
}

export async function removeRecipe(householdId: string, recipeId: string): Promise<Household[]> {
  return repo.removeRecipe(householdId, recipeId);
}
