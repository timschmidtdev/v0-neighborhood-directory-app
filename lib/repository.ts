import type { Household, Person, SharedItem, Recommendation, Recipe, BookClubMeeting } from "./types";
import { MOCK_HOUSEHOLDS } from "./mock-data";

// ─── Interface ────────────────────────────────────────────────────────────────
// All write methods return Promise<Household[]> so the consumer (DataProvider)
// can sync React state after the DB operation completes.

export interface Repository {
  // Reads
  listHouseholds(): Promise<Household[]>;
  findHousehold(id: string): Promise<Household | undefined>;

  // Household metadata
  patchHousehold(
    id: string,
    data: Partial<Pick<Household, "address" | "phone" | "notes" | "bookClubMember">>,
  ): Promise<Household[]>;

  // Book club (community-wide, not owned by a household)
  isBookClubMember(householdId: string): Promise<boolean>;
  listBookClubMeetings(): Promise<BookClubMeeting[]>;
  createBookClubMeeting(data: Omit<BookClubMeeting, "id">): Promise<BookClubMeeting[]>;
  patchBookClubMeeting(
    id: string,
    data: Partial<Omit<BookClubMeeting, "id">>,
  ): Promise<BookClubMeeting[]>;
  removeBookClubMeeting(id: string): Promise<BookClubMeeting[]>;

  // People
  createPerson(householdId: string, data: Omit<Person, "id">): Promise<Household[]>;
  patchPerson(
    householdId: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ): Promise<Household[]>;
  removePerson(householdId: string, personId: string): Promise<Household[]>;

  // Shared Items
  createSharedItem(
    householdId: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ): Promise<Household[]>;
  patchSharedItem(
    householdId: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ): Promise<Household[]>;
  removeSharedItem(householdId: string, itemId: string): Promise<Household[]>;

  // Recommendations
  createRecommendation(
    householdId: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ): Promise<Household[]>;
  patchRecommendation(
    householdId: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ): Promise<Household[]>;
  removeRecommendation(householdId: string, recId: string): Promise<Household[]>;

  // Recipes
  createRecipe(
    householdId: string,
    data: Omit<Recipe, "id" | "householdId">,
  ): Promise<Household[]>;
  patchRecipe(
    householdId: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ): Promise<Household[]>;
  removeRecipe(householdId: string, recipeId: string): Promise<Household[]>;
}

// ─── Mock Implementation ──────────────────────────────────────────────────────

export class MockRepository implements Repository {
  private households: Household[];
  private meetings: BookClubMeeting[] = [];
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

  listHouseholds(): Promise<Household[]> {
    return Promise.resolve(this.snap());
  }

  findHousehold(id: string): Promise<Household | undefined> {
    return Promise.resolve(this.households.find((h) => h.id === id));
  }

  // ── Household ──────────────────────────────────────────────────────────────

  patchHousehold(
    id: string,
    data: Partial<Pick<Household, "address" | "phone" | "notes" | "bookClubMember">>,
  ): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === id ? { ...h, ...data } : h,
    );
    return Promise.resolve(this.snap());
  }

  // ── Book Club ──────────────────────────────────────────────────────────────

  isBookClubMember(householdId: string): Promise<boolean> {
    return Promise.resolve(!!this.households.find((h) => h.id === householdId)?.bookClubMember);
  }

  listBookClubMeetings(): Promise<BookClubMeeting[]> {
    return Promise.resolve([...this.meetings]);
  }

  createBookClubMeeting(data: Omit<BookClubMeeting, "id">): Promise<BookClubMeeting[]> {
    this.meetings = [...this.meetings, { ...data, id: this.uid() }];
    return this.listBookClubMeetings();
  }

  patchBookClubMeeting(
    id: string,
    data: Partial<Omit<BookClubMeeting, "id">>,
  ): Promise<BookClubMeeting[]> {
    this.meetings = this.meetings.map((m) => (m.id === id ? { ...m, ...data } : m));
    return this.listBookClubMeetings();
  }

  removeBookClubMeeting(id: string): Promise<BookClubMeeting[]> {
    this.meetings = this.meetings.filter((m) => m.id !== id);
    return this.listBookClubMeetings();
  }

  // ── People ─────────────────────────────────────────────────────────────────

  createPerson(householdId: string, data: Omit<Person, "id">): Promise<Household[]> {
    const person: Person = { ...data, id: this.uid() };
    this.households = this.households.map((h) =>
      h.id === householdId ? { ...h, people: [...h.people, person] } : h,
    );
    return Promise.resolve(this.snap());
  }

  patchPerson(
    householdId: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, people: h.people.map((p) => p.id === personId ? { ...p, ...data } : p) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  removePerson(householdId: string, personId: string): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, people: h.people.filter((p) => p.id !== personId) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  // ── Shared Items ───────────────────────────────────────────────────────────

  createSharedItem(
    householdId: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ): Promise<Household[]> {
    const item: SharedItem = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: [...h.sharedItems, item] }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  patchSharedItem(
    householdId: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: h.sharedItems.map((i) => i.id === itemId ? { ...i, ...data } : i) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  removeSharedItem(householdId: string, itemId: string): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, sharedItems: h.sharedItems.filter((i) => i.id !== itemId) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  // ── Recommendations ────────────────────────────────────────────────────────

  createRecommendation(
    householdId: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ): Promise<Household[]> {
    const rec: Recommendation = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: [...h.recommendations, rec] }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  patchRecommendation(
    householdId: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: h.recommendations.map((r) => r.id === recId ? { ...r, ...data } : r) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  removeRecommendation(householdId: string, recId: string): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recommendations: h.recommendations.filter((r) => r.id !== recId) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  // ── Recipes ────────────────────────────────────────────────────────────────

  createRecipe(
    householdId: string,
    data: Omit<Recipe, "id" | "householdId">,
  ): Promise<Household[]> {
    const recipe: Recipe = { ...data, id: this.uid(), householdId };
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: [...h.recipes, recipe] }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  patchRecipe(
    householdId: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: h.recipes.map((r) => r.id === recipeId ? { ...r, ...data } : r) }
        : h,
    );
    return Promise.resolve(this.snap());
  }

  removeRecipe(householdId: string, recipeId: string): Promise<Household[]> {
    this.households = this.households.map((h) =>
      h.id === householdId
        ? { ...h, recipes: h.recipes.filter((r) => r.id !== recipeId) }
        : h,
    );
    return Promise.resolve(this.snap());
  }
}
