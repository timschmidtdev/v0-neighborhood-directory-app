"use client";

import React, { createContext, useContext, useState } from "react";
import type { Household, SharedItem, Recommendation, Recipe, Person } from "./types";
import { MOCK_HOUSEHOLDS, CURRENT_USER_HOUSEHOLD_ID } from "./mock-data";

interface DataContextValue {
  households: Household[];
  currentHouseholdId: string;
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

let nextId = 1000;
const uid = () => String(nextId++);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [households, setHouseholds] = useState<Household[]>(MOCK_HOUSEHOLDS);

  const mutate = (fn: (draft: Household[]) => Household[]) =>
    setHouseholds((prev) => fn([...prev]));

  const getHousehold = (id: string) => households.find((h) => h.id === id);

  const updateHousehold = (id: string, updates: Partial<Pick<Household, "address" | "phone" | "notes">>) =>
    mutate((hs) => hs.map((h) => (h.id === id ? { ...h, ...updates } : h)));

  // People
  const addPerson = (hid: string, p: Omit<Person, "id">) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, people: [...h.people, { ...p, id: uid() }] } : h));
  const updatePerson = (hid: string, pid: string, updates: Partial<Omit<Person, "id">>) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, people: h.people.map((p) => p.id === pid ? { ...p, ...updates } : p) } : h));
  const deletePerson = (hid: string, pid: string) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, people: h.people.filter((p) => p.id !== pid) } : h));

  // Shared Items
  const addSharedItem = (hid: string, item: Omit<SharedItem, "id" | "householdId">) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, sharedItems: [...h.sharedItems, { ...item, id: uid(), householdId: hid }] } : h));
  const updateSharedItem = (hid: string, iid: string, updates: Partial<Omit<SharedItem, "id" | "householdId">>) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, sharedItems: h.sharedItems.map((i) => i.id === iid ? { ...i, ...updates } : i) } : h));
  const deleteSharedItem = (hid: string, iid: string) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, sharedItems: h.sharedItems.filter((i) => i.id !== iid) } : h));

  // Recommendations
  const addRecommendation = (hid: string, rec: Omit<Recommendation, "id" | "householdId">) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recommendations: [...h.recommendations, { ...rec, id: uid(), householdId: hid }] } : h));
  const updateRecommendation = (hid: string, rid: string, updates: Partial<Omit<Recommendation, "id" | "householdId">>) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recommendations: h.recommendations.map((r) => r.id === rid ? { ...r, ...updates } : r) } : h));
  const deleteRecommendation = (hid: string, rid: string) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recommendations: h.recommendations.filter((r) => r.id !== rid) } : h));

  // Recipes
  const addRecipe = (hid: string, recipe: Omit<Recipe, "id" | "householdId">) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recipes: [...h.recipes, { ...recipe, id: uid(), householdId: hid }] } : h));
  const updateRecipe = (hid: string, rid: string, updates: Partial<Omit<Recipe, "id" | "householdId">>) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recipes: h.recipes.map((r) => r.id === rid ? { ...r, ...updates } : r) } : h));
  const deleteRecipe = (hid: string, rid: string) =>
    mutate((hs) => hs.map((h) => h.id === hid ? { ...h, recipes: h.recipes.filter((r) => r.id !== rid) } : h));

  return (
    <DataContext.Provider value={{
      households, currentHouseholdId: CURRENT_USER_HOUSEHOLD_ID, getHousehold,
      updateHousehold,
      addPerson, updatePerson, deletePerson,
      addSharedItem, updateSharedItem, deleteSharedItem,
      addRecommendation, updateRecommendation, deleteRecommendation,
      addRecipe, updateRecipe, deleteRecipe,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
