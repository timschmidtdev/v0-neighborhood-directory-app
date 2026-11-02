import { pgTable, uuid, text, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

// ── App tables ────────────────────────────────────────────────────────────────

export const households = pgTable("households", {
  id:      uuid("id").primaryKey().defaultRandom(),
  address: text("address").notNull(),
  phone:   text("phone").notNull().default(""),
  notes:   text("notes").notNull().default(""),
  bookClubMember: boolean("book_club_member").notNull().default(false),
});

export const people = pgTable("people", {
  id:          uuid("id").primaryKey().defaultRandom(),
  householdId: uuid("household_id").notNull().references(() => households.id, { onDelete: "cascade" }),
  name:        text("name").notNull(),
  email:       text("email").notNull().default(""),
  cell:        text("cell").notNull().default(""),
});

export const sharedItems = pgTable("shared_items", {
  id:          uuid("id").primaryKey().defaultRandom(),
  householdId: uuid("household_id").notNull().references(() => households.id, { onDelete: "cascade" }),
  title:       text("title").notNull(),
  description: text("description").notNull().default(""),
  category:    text("category").notNull(),
  photos:      jsonb("photos").$type<string[]>().notNull().default([]),
});

export const recommendations = pgTable("recommendations", {
  id:          uuid("id").primaryKey().defaultRandom(),
  householdId: uuid("household_id").notNull().references(() => households.id, { onDelete: "cascade" }),
  name:        text("name").notNull(),
  description: text("description").notNull().default(""),
  category:    text("category").notNull(),
});

export const recipes = pgTable("recipes", {
  id:           uuid("id").primaryKey().defaultRandom(),
  householdId:  uuid("household_id").notNull().references(() => households.id, { onDelete: "cascade" }),
  title:        text("title").notNull(),
  instructions: text("instructions").notNull().default(""),
  category:     text("category").notNull(),
  ingredients:  jsonb("ingredients").$type<string[]>().notNull().default([]),
  photo:        text("photo"),
});

export const bookClubMeetings = pgTable("book_club_meetings", {
  id:              uuid("id").primaryKey().defaultRandom(),
  hostHouseholdId: uuid("host_household_id").references(() => households.id, { onDelete: "set null" }),
  startsAt:        timestamp("starts_at", { withTimezone: true }).notNull(),
  endsAt:          timestamp("ends_at", { withTimezone: true }).notNull(),
  bookTitle:       text("book_title").notNull(),
  bookAuthor:      text("book_author").notNull().default(""),
});

// ── Invite system ─────────────────────────────────────────────────────────────

export const invites = pgTable("invites", {
  id:          uuid("id").primaryKey().defaultRandom(),
  token:       text("token").notNull().unique(),
  householdId: uuid("household_id").references(() => households.id, { onDelete: "set null" }),
  usedAt:      timestamp("used_at"),
  createdAt:   timestamp("created_at").notNull().defaultNow(),
  createdBy:   text("created_by").notNull(),
});

// ── Better Auth tables (Drizzle owns the migrations) ─────────────────────────

export const baUsers = pgTable("user", {
  id:            text("id").primaryKey(),
  name:          text("name").notNull(),
  email:         text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image:         text("image"),
  createdAt:     timestamp("created_at").notNull(),
  updatedAt:     timestamp("updated_at").notNull(),
  householdId:   text("household_id"),
  isAdmin:       boolean("is_admin").notNull().default(false),
});

export const baSessions = pgTable("session", {
  id:         text("id").primaryKey(),
  expiresAt:  timestamp("expires_at").notNull(),
  token:      text("token").notNull().unique(),
  createdAt:  timestamp("created_at").notNull(),
  updatedAt:  timestamp("updated_at").notNull(),
  ipAddress:  text("ip_address"),
  userAgent:  text("user_agent"),
  userId:     text("user_id").notNull().references(() => baUsers.id, { onDelete: "cascade" }),
});

export const baAccounts = pgTable("account", {
  id:                    text("id").primaryKey(),
  accountId:             text("account_id").notNull(),
  providerId:            text("provider_id").notNull(),
  issuer:                text("issuer"),
  userId:                text("user_id").notNull().references(() => baUsers.id, { onDelete: "cascade" }),
  accessToken:           text("access_token"),
  refreshToken:          text("refresh_token"),
  idToken:               text("id_token"),
  accessTokenExpiresAt:  timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope:                 text("scope"),
  password:              text("password"),
  createdAt:             timestamp("created_at").notNull(),
  updatedAt:             timestamp("updated_at").notNull(),
});

export const baVerifications = pgTable("verification", {
  id:         text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value:      text("value").notNull(),
  expiresAt:  timestamp("expires_at").notNull(),
  createdAt:  timestamp("created_at"),
  updatedAt:  timestamp("updated_at"),
});
