"use client";

import React, { createContext, useContext, useState, useCallback, useRef } from "react";
import type { Household, SharedItem, Recommendation, Recipe, Person } from "./types";
import { CURRENT_USER_HOUSEHOLD_ID } from "./mock-data";
import { useAuth } from "./auth-context";
import { type Repository, MockRepository } from "./repository";

interface DataContextValue {
  households: Household[];
  currentHouseholdId: string;
  canEdit: (householdId: string) => boolean;
  getHousehold: (id: string) => Household | undefined;
  updateHousehold: (id: string, updates: Partial<Pick<Household, "address" | "phone" | "notes">>) => void;
  // People
  addPerson: (householdId: string, person: Omit<Person, "id">) => void;
  updatePerson: (householdId: string, personId: string, updates: Partial<Omit<Person, "id">>) => void;
  deletePerson: (householdId: string, personId: string) => void;
  // Shared Items
  addSharedItem: (householdId: string, item: Omit<SharedItem, "id" | "householdId">) => void;
  updateSharedItem: (householdId: string, itemId: string, updates: Partial<Omit<SharedItem, "id" | "householdId">>) => void;
  deleteSharedItem: (householdId: string, itemId: string) => void;
  // Recommendations
  addRecommendation: (householdId: string, rec: Omit<Recommendation, "id" | "householdId">) => void;
  updateRecommendation: (householdId: string, recId: string, updates: Partial<Omit<Recommendation, "id" | "householdId">>) => void;
  deleteRecommendation: (householdId: string, recId: string) => void;
  // Recipes
  addRecipe: (householdId: string, recipe: Omit<Recipe, "id" | "householdId">) => void;
  updateRecipe: (householdId: string, recipeId: string, updates: Partial<Omit<Recipe, "id" | "householdId">>) => void;
  deleteRecipe: (householdId: string, recipeId: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const repo = useRef<Repository>(new MockRepository());
  const [households, setHouseholds] = useState<Household[]>(() =>
    repo.current.listHouseholds(),
  );

  const currentHouseholdId = user?.householdId ?? CURRENT_USER_HOUSEHOLD_ID;
  const canEdit = useCallback(
    (hid: string) => hid === currentHouseholdId,
    [currentHouseholdId],
  );

  const getHousehold = (id: string) => households.find((h) => h.id === id);

  // ── Household ──────────────────────────────────────────────────────────────

  const updateHousehold = (
    id: string,
    updates: Partial<Pick<Household, "address" | "phone" | "notes">>,
  ) => {
    if (!canEdit(id)) return;
    setHouseholds(repo.current.patchHousehold(id, updates));
  };

  // ── People ─────────────────────────────────────────────────────────────────

  const addPerson = (hid: string, data: Omit<Person, "id">) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.createPerson(hid, data));
  };

  const updatePerson = (
    hid: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.patchPerson(hid, personId, data));
  };

  const deletePerson = (hid: string, personId: string) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.removePerson(hid, personId));
  };

  // ── Shared Items ───────────────────────────────────────────────────────────

  const addSharedItem = (
    hid: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.createSharedItem(hid, data));
  };

  const updateSharedItem = (
    hid: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.patchSharedItem(hid, itemId, data));
  };

  const deleteSharedItem = (hid: string, itemId: string) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.removeSharedItem(hid, itemId));
  };

  // ── Recommendations ────────────────────────────────────────────────────────

  const addRecommendation = (
    hid: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.createRecommendation(hid, data));
  };

  const updateRecommendation = (
    hid: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.patchRecommendation(hid, recId, data));
  };

  const deleteRecommendation = (hid: string, recId: string) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.removeRecommendation(hid, recId));
  };

  // ── Recipes ────────────────────────────────────────────────────────────────

  const addRecipe = (hid: string, data: Omit<Recipe, "id" | "householdId">) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.createRecipe(hid, data));
  };

  const updateRecipe = (
    hid: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.patchRecipe(hid, recipeId, data));
  };

  const deleteRecipe = (hid: string, recipeId: string) => {
    if (!canEdit(hid)) return;
    setHouseholds(repo.current.removeRecipe(hid, recipeId));
  };

  return (
    <DataContext.Provider
      value={{
        households,
        currentHouseholdId,
        canEdit,
        getHousehold,
        updateHousehold,
        addPerson,
        updatePerson,
        deletePerson,
        addSharedItem,
        updateSharedItem,
        deleteSharedItem,
        addRecommendation,
        updateRecommendation,
        deleteRecommendation,
        addRecipe,
        updateRecipe,
        deleteRecipe,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
