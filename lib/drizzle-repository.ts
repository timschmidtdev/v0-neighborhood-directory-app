import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  households as HT,
  people as PT,
  sharedItems as ST,
  recommendations as RT,
  recipes as RCT,
  bookClubMeetings as BCT,
} from "@/db/schema";
import type { Repository } from "./repository";
import type {
  Household,
  Person,
  SharedItem,
  Recommendation,
  Recipe,
  BookClubMeeting,
  SharedItemCategory,
  RecommendationCategory,
  RecipeCategory,
} from "./types";

export class DrizzleRepository implements Repository {
  private async fetchAll(): Promise<Household[]> {
    const [hRows, pRows, siRows, recRows, rRows] = await Promise.all([
      db.select().from(HT),
      db.select().from(PT),
      db.select().from(ST),
      db.select().from(RT),
      db.select().from(RCT),
    ]);

    return hRows.map((h) => ({
      id: h.id,
      address: h.address,
      phone: h.phone,
      notes: h.notes,
      bookClubMember: h.bookClubMember,
      people: pRows
        .filter((p) => p.householdId === h.id)
        .map((p) => ({
          id: p.id,
          name: p.name,
          email: p.email,
          cell: p.cell,
        })),
      sharedItems: siRows
        .filter((i) => i.householdId === h.id)
        .map((i) => ({
          id: i.id,
          householdId: i.householdId,
          title: i.title,
          description: i.description,
          category: i.category as SharedItemCategory,
          photos: (i.photos ?? []) as string[],
        })),
      recommendations: recRows
        .filter((r) => r.householdId === h.id)
        .map((r) => ({
          id: r.id,
          householdId: r.householdId,
          name: r.name,
          description: r.description,
          category: r.category as RecommendationCategory,
        })),
      recipes: rRows
        .filter((r) => r.householdId === h.id)
        .map((r) => ({
          id: r.id,
          householdId: r.householdId,
          title: r.title,
          instructions: r.instructions,
          category: r.category as RecipeCategory,
          ingredients: (r.ingredients ?? []) as string[],
          ...(r.photo ? { photo: r.photo } : {}),
        })),
    }));
  }

  // ── Reads ──────────────────────────────────────────────────────────────────

  listHouseholds(): Promise<Household[]> {
    return this.fetchAll();
  }

  async findHousehold(id: string): Promise<Household | undefined> {
    return (await this.fetchAll()).find((h) => h.id === id);
  }

  // ── Household ──────────────────────────────────────────────────────────────

  async patchHousehold(
    id: string,
    data: Partial<Pick<Household, "address" | "phone" | "notes" | "bookClubMember">>,
  ): Promise<Household[]> {
    await db.update(HT).set(data).where(eq(HT.id, id));
    return this.fetchAll();
  }

  // ── Book Club ──────────────────────────────────────────────────────────────

  async isBookClubMember(householdId: string): Promise<boolean> {
    const [row] = await db
      .select({ member: HT.bookClubMember })
      .from(HT)
      .where(eq(HT.id, householdId));
    return !!row?.member;
  }

  async listBookClubMeetings(): Promise<BookClubMeeting[]> {
    const rows = await db.select().from(BCT);
    return rows.map((m) => ({
      id: m.id,
      hostHouseholdId: m.hostHouseholdId,
      startsAt: m.startsAt.toISOString(),
      endsAt: m.endsAt.toISOString(),
      bookTitle: m.bookTitle,
      bookAuthor: m.bookAuthor,
    }));
  }

  async createBookClubMeeting(data: Omit<BookClubMeeting, "id">): Promise<BookClubMeeting[]> {
    await db.insert(BCT).values({
      ...data,
      startsAt: new Date(data.startsAt),
      endsAt: new Date(data.endsAt),
    });
    return this.listBookClubMeetings();
  }

  async patchBookClubMeeting(
    id: string,
    data: Partial<Omit<BookClubMeeting, "id">>,
  ): Promise<BookClubMeeting[]> {
    const { startsAt, endsAt, ...rest } = data;
    await db
      .update(BCT)
      .set({
        ...rest,
        ...(startsAt ? { startsAt: new Date(startsAt) } : {}),
        ...(endsAt ? { endsAt: new Date(endsAt) } : {}),
      })
      .where(eq(BCT.id, id));
    return this.listBookClubMeetings();
  }

  async removeBookClubMeeting(id: string): Promise<BookClubMeeting[]> {
    await db.delete(BCT).where(eq(BCT.id, id));
    return this.listBookClubMeetings();
  }

  // ── People ─────────────────────────────────────────────────────────────────

  async createPerson(
    householdId: string,
    data: Omit<Person, "id">,
  ): Promise<Household[]> {
    await db.insert(PT).values({ ...data, householdId });
    return this.fetchAll();
  }

  async patchPerson(
    _householdId: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ): Promise<Household[]> {
    await db.update(PT).set(data).where(eq(PT.id, personId));
    return this.fetchAll();
  }

  async removePerson(
    _householdId: string,
    personId: string,
  ): Promise<Household[]> {
    await db.delete(PT).where(eq(PT.id, personId));
    return this.fetchAll();
  }

  // ── Shared Items ───────────────────────────────────────────────────────────

  async createSharedItem(
    householdId: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ): Promise<Household[]> {
    await db.insert(ST).values({ ...data, householdId });
    return this.fetchAll();
  }

  async patchSharedItem(
    _householdId: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ): Promise<Household[]> {
    await db.update(ST).set(data).where(eq(ST.id, itemId));
    return this.fetchAll();
  }

  async removeSharedItem(
    _householdId: string,
    itemId: string,
  ): Promise<Household[]> {
    await db.delete(ST).where(eq(ST.id, itemId));
    return this.fetchAll();
  }

  // ── Recommendations ────────────────────────────────────────────────────────

  async createRecommendation(
    householdId: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ): Promise<Household[]> {
    await db.insert(RT).values({ ...data, householdId });
    return this.fetchAll();
  }

  async patchRecommendation(
    _householdId: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ): Promise<Household[]> {
    await db.update(RT).set(data).where(eq(RT.id, recId));
    return this.fetchAll();
  }

  async removeRecommendation(
    _householdId: string,
    recId: string,
  ): Promise<Household[]> {
    await db.delete(RT).where(eq(RT.id, recId));
    return this.fetchAll();
  }

  // ── Recipes ────────────────────────────────────────────────────────────────

  async createRecipe(
    householdId: string,
    data: Omit<Recipe, "id" | "householdId">,
  ): Promise<Household[]> {
    await db.insert(RCT).values({
      ...data,
      householdId,
      photo: data.photo ?? null,
    });
    return this.fetchAll();
  }

  async patchRecipe(
    _householdId: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ): Promise<Household[]> {
    await db.update(RCT).set(data).where(eq(RCT.id, recipeId));
    return this.fetchAll();
  }

  async removeRecipe(
    _householdId: string,
    recipeId: string,
  ): Promise<Household[]> {
    await db.delete(RCT).where(eq(RCT.id, recipeId));
    return this.fetchAll();
  }
}
