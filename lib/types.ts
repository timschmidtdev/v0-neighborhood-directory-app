// ─── Enums ───────────────────────────────────────────────────────────────────

export const SHARED_ITEM_CATEGORIES = ["Yard", "Home Improvement", "Toys", "Craft", "Kitchen"] as const;
export type SharedItemCategory = (typeof SHARED_ITEM_CATEGORIES)[number];

export const RECOMMENDATION_CATEGORIES = ["Contractors", "Home Services", "Restaurants", "Baby Sitters"] as const;
export type RecommendationCategory = (typeof RECOMMENDATION_CATEGORIES)[number];

export const RECIPE_CATEGORIES = ["Appetizers", "Mains", "Desserts", "Drinks", "Baking"] as const;
export type RecipeCategory = (typeof RECIPE_CATEGORIES)[number];

// ─── Core Models ─────────────────────────────────────────────────────────────

export interface Person {
  id: string;
  name: string;
  email: string;
  cell: string;
}

export interface SharedItem {
  id: string;
  householdId: string;
  title: string;
  description: string;
  category: SharedItemCategory;
  photos: string[]; // object URLs or placeholder URLs
}

export interface Recommendation {
  id: string;
  householdId: string;
  name: string;
  description: string;
  category: RecommendationCategory;
}

export interface Recipe {
  id: string;
  householdId: string;
  title: string;
  ingredients: string[];
  instructions: string;
  category: RecipeCategory;
  photo?: string;
}

export interface BookClubMeeting {
  id: string;
  hostHouseholdId: string | null;
  startsAt: string; // ISO 8601 instant
  endsAt: string;   // ISO 8601 instant
  bookTitle: string;
  bookAuthor: string;
}

export interface Household {
  id: string;
  address: string;
  phone: string;
  notes: string;
  bookClubMember: boolean;
  people: Person[];
  sharedItems: SharedItem[];
  recommendations: Recommendation[];
  recipes: Recipe[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  householdId: string;
  isAdmin: boolean;
}

export interface PendingSignup {
  id: string;
  name: string;
  email: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
}
