"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type { Household, SharedItem, Recommendation, Recipe, Person } from "./types";
import { useAuth } from "./auth-context";
import * as dataActions from "@/app/actions/data";

interface DataContextValue {
  households: Household[];
  isLoadingHouseholds: boolean;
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
  const [households, setHouseholds] = useState<Household[]>([]);
  const [isLoadingHouseholds, setIsLoadingHouseholds] = useState(true);

  useEffect(() => {
    if (!user) {
      setHouseholds([]);
      setIsLoadingHouseholds(false);
      return;
    }
    let stale = false;
    setIsLoadingHouseholds(true);
    dataActions.listHouseholds()
      .then((data) => { if (!stale) setHouseholds(data); })
      .catch(() => {})
      .finally(() => { if (!stale) setIsLoadingHouseholds(false); });
    return () => { stale = true; };
  }, [user?.id]);

  // Use || so an empty string (pre-onboarding user) also falls through to "".
  // canEdit("") always returns false, which is correct for an unauthenticated/
  // not-yet-onboarded user. Removed the CURRENT_USER_HOUSEHOLD_ID mock fallback
  // which was dangerous — it could grant edit access to the seed household.
  const currentHouseholdId = user?.householdId || "";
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
    dataActions.patchHousehold(id, updates).then(setHouseholds);
  };

  // ── People ─────────────────────────────────────────────────────────────────

  const addPerson = (hid: string, data: Omit<Person, "id">) => {
    if (!canEdit(hid)) return;
    dataActions.createPerson(hid, data).then(setHouseholds);
  };

  const updatePerson = (
    hid: string,
    personId: string,
    data: Partial<Omit<Person, "id">>,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.patchPerson(hid, personId, data).then(setHouseholds);
  };

  const deletePerson = (hid: string, personId: string) => {
    if (!canEdit(hid)) return;
    dataActions.removePerson(hid, personId).then(setHouseholds);
  };

  // ── Shared Items ───────────────────────────────────────────────────────────

  const addSharedItem = (
    hid: string,
    data: Omit<SharedItem, "id" | "householdId">,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.createSharedItem(hid, data).then(setHouseholds);
  };

  const updateSharedItem = (
    hid: string,
    itemId: string,
    data: Partial<Omit<SharedItem, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.patchSharedItem(hid, itemId, data).then(setHouseholds);
  };

  const deleteSharedItem = (hid: string, itemId: string) => {
    if (!canEdit(hid)) return;
    dataActions.removeSharedItem(hid, itemId).then(setHouseholds);
  };

  // ── Recommendations ────────────────────────────────────────────────────────

  const addRecommendation = (
    hid: string,
    data: Omit<Recommendation, "id" | "householdId">,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.createRecommendation(hid, data).then(setHouseholds);
  };

  const updateRecommendation = (
    hid: string,
    recId: string,
    data: Partial<Omit<Recommendation, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.patchRecommendation(hid, recId, data).then(setHouseholds);
  };

  const deleteRecommendation = (hid: string, recId: string) => {
    if (!canEdit(hid)) return;
    dataActions.removeRecommendation(hid, recId).then(setHouseholds);
  };

  // ── Recipes ────────────────────────────────────────────────────────────────

  const addRecipe = (hid: string, data: Omit<Recipe, "id" | "householdId">) => {
    if (!canEdit(hid)) return;
    dataActions.createRecipe(hid, data).then(setHouseholds);
  };

  const updateRecipe = (
    hid: string,
    recipeId: string,
    data: Partial<Omit<Recipe, "id" | "householdId">>,
  ) => {
    if (!canEdit(hid)) return;
    dataActions.patchRecipe(hid, recipeId, data).then(setHouseholds);
  };

  const deleteRecipe = (hid: string, recipeId: string) => {
    if (!canEdit(hid)) return;
    dataActions.removeRecipe(hid, recipeId).then(setHouseholds);
  };

  return (
    <DataContext.Provider
      value={{
        households,
        isLoadingHouseholds,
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
