import type { Household, Person, SharedItem, Recommendation, Recipe } from "./types";
import { MOCK_HOUSEHOLDS } from "./mock-data";

// ─── Interface ────────────────────────────────────────────────────────────────
// All write methods return the complete updated Household[] so the consumer
// (DataProvider) can sync React state in a single setHouseholds() call.
// A real backend implementation would fire the API request then return the
// refreshed list — no other file needs to change.

export interface Repository {
  // Reads
  listHouseholds(): Household[];
  findHousehold(id: string): Household | undefined;

  // Household metadata
  patchHousehold(
    id: string,
    data: Partial<Pick<Household, "address" | "phone" | "notes">>,
  ): Household[];

  // People
  createPerson(householdId: string, data: Omit<Person, "id">): Household[];
  patchPerson(
    householdId: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ): Household[];
  removePerson(householdId: string, personId: string): Household[];

  // Shared Items
  createSharedItem(
    householdId: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ): Household[];
  patchSharedItem(
    householdId: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ): Household[];
  removeSharedItem(householdId: string, itemId: string): Household[];

  // Recommendations
  createRecommendation(
    householdId: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ): Household[];
  patchRecommendation(
    householdId: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ): Household[];
  removeRecommendation(householdId: string, recId: string): Household[];

  // Recipes
  createRecipe(
    householdId: string,
    data: Omit<Recipe, "id" | "householdId">,
  ): Household[];
  patchRecipe(
    householdId: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ): Household[];
  removeRecipe(householdId: string, recipeId: string): Household[];
}

// ─── Mock Implementation ──────────────────────────────────────────────────────

export class MockRepository implements Repository {
  private households: Household[];
  private nextId = 1000;

  constructor(seed: Household[] = MOCK_HOUSEHOLDS) {
    // Deep-clone so mutations never touch the imported constant.
    this.households = JSON.parse(JSON.stringify(seed)) as Household[];
  }

  private uid(): string {
    return String(this.nextId++);
  }

  private snap(): Household[] {
    return [...this.households];
  }

  // ── Reads ──────────────────────────────────────────────────────────────────

  listHouseholds(): Household[] {
    return this.snap();
  }

  findHousehold(id: string): Household | undefined {
    return this.households.find((h) => h.id === id);
  }

  // ── Household ──────────────────────────────────────────────────────────────

  patchHousehold(
    id: string,
    data: Partial<Pick<Household, "address" | "phone" | "notes">>,
  ): Household[] {
    this.households = this.households.map((h) =>
      h.id === id ? { ...h, ...data } : h,
    );
    return this.snap();
  }

  // ── People ─────────────────────────────────────────────────────────────────

  createPerson(householdId: string, data: Omit<Person, "id">): Household[] {
    const person: Person = { ...data, id: this.uid() };
    this.households = this.households.map((h) =>
      h.id === householdId ? { ...h, people: [...h.people, person] } : h,
    );
    return this.snap();
  }

  patchPerson(
    householdId: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, people: h.people.map((p) => p.id === personId ? { ...p, ...data } : p) }
        : h,
    );
    return this.snap();
  }

  removePerson(householdId: string, personId: string): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, people: h.people.filter((p) => p.id !== personId) }
        : h,
    );
    return this.snap();
  }

  // ── Shared Items ───────────────────────────────────────────────────────────

  createSharedItem(
    householdId: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ): Household[] {
    const item: SharedItem = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: [...h.sharedItems, item] }
        : h,
    );
    return this.snap();
  }

  patchSharedItem(
    householdId: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: h.sharedItems.map((i) => i.id === itemId ? { ...i, ...data } : i) }
        : h,
    );
    return this.snap();
  }

  removeSharedItem(householdId: string, itemId: string): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: h.sharedItems.filter((i) => i.id !== itemId) }
        : h,
    );
    return this.snap();
  }

  // ── Recommendations ────────────────────────────────────────────────────────

  createRecommendation(
    householdId: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ): Household[] {
    const rec: Recommendation = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: [...h.recommendations, rec] }
        : h,
    );
    return this.snap();
  }

  patchRecommendation(
    householdId: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: h.recommendations.map((r) => r.id === recId ? { ...r, ...data } : r) }
        : h,
    );
    return this.snap();
  }

  removeRecommendation(householdId: string, recId: string): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: h.recommendations.filter((r) => r.id !== recId) }
        : h,
    );
    return this.snap();
  }

  // ── Recipes ────────────────────────────────────────────────────────────────

  createRecipe(
    householdId: string,
    data: Omit<Recipe, "id" | "householdId">,
  ): Household[] {
    const recipe: Recipe = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: [...h.recipes, recipe] }
        : h,
    );
    return this.snap();
  }

  patchRecipe(
    householdId: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: h.recipes.map((r) => r.id === recipeId ? { ...r, ...data } : r) }
        : h,
    );
    return this.snap();
  }

  removeRecipe(householdId: string, recipeId: string): Household[] {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: h.recipes.filter((r) => r.id !== recipeId) }
        : h,
    );
    return this.snap();
  }
}
