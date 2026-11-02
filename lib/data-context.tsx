"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import type {
  Household,
  SharedItem,
  Recommendation,
  Recipe,
  Person,
  BookClubMeeting,
} from "./types";
import { useAuth } from "./auth-context";
import { toast } from "@/hooks/use-toast";
import {
  canAddMeeting as canAddMeetingFor,
  canEditMeeting as canEditMeetingFor,
  type BookClubActor,
} from "./book-club-permissions";
import * as dataActions from "@/app/actions/data";

interface DataContextValue {
  households: Household[];
  isLoadingHouseholds: boolean;
  bookClubMeetings: BookClubMeeting[];
  canAddMeeting: boolean;
  canEditMeeting: (meeting: BookClubMeeting) => boolean;
  setBookClubMember: (householdId: string, isMember: boolean) => void;
  addMeeting: (meeting: Omit<BookClubMeeting, "id">) => void;
  updateMeeting: (
    id: string,
    updates: Partial<Omit<BookClubMeeting, "id">>,
  ) => void;
  deleteMeeting: (id: string) => void;
  currentHouseholdId: string;
  canEdit: (householdId: string) => boolean;
  getHousehold: (id: string) => Household | undefined;
  updateHousehold: (
    id: string,
    updates: Partial<Pick<Household, "address" | "phone" | "notes">>,
  ) => void;
  // People
  addPerson: (householdId: string, person: Omit<Person, "id">) => void;
  updatePerson: (
    householdId: string,
    personId: string,
    updates: Partial<Omit<Person, "id">>,
  ) => void;
  deletePerson: (householdId: string, personId: string) => void;
  // Shared Items
  addSharedItem: (
    householdId: string,
    item: Omit<SharedItem, "id" | "householdId">,
  ) => void;
  updateSharedItem: (
    householdId: string,
    itemId: string,
    updates: Partial<Omit<SharedItem, "id" | "householdId">>,
  ) => void;
  deleteSharedItem: (householdId: string, itemId: string) => void;
  // Recommendations
  addRecommendation: (
    householdId: string,
    rec: Omit<Recommendation, "id" | "householdId">,
  ) => void;
  updateRecommendation: (
    householdId: string,
    recId: string,
    updates: Partial<Omit<Recommendation, "id" | "householdId">>,
  ) => void;
  deleteRecommendation: (householdId: string, recId: string) => void;
  // Recipes
  addRecipe: (
    householdId: string,
    recipe: Omit<Recipe, "id" | "householdId">,
  ) => void;
  updateRecipe: (
    householdId: string,
    recipeId: string,
    updates: Partial<Omit<Recipe, "id" | "householdId">>,
  ) => void;
  deleteRecipe: (householdId: string, recipeId: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [households, setHouseholds] = useState<Household[]>([]);
  const [isLoadingHouseholds, setIsLoadingHouseholds] = useState(true);
  const [bookClubMeetings, setBookClubMeetings] = useState<BookClubMeeting[]>(
    [],
  );

  useEffect(() => {
    if (!user) {
      setHouseholds([]);
      setBookClubMeetings([]);
      setIsLoadingHouseholds(false);
      return;
    }
    let stale = false;
    setIsLoadingHouseholds(true);
    // Load in parallel; a meetings failure (e.g. migration not applied yet) must
    // not blank the directory, so it falls back to an empty list.
    Promise.all([
      dataActions.listHouseholds(),
      dataActions.listBookClubMeetings().catch(() => [] as BookClubMeeting[]),
    ])
      .then(([data, meetings]) => {
        if (stale) return;
        setHouseholds(data);
        setBookClubMeetings(meetings);
      })
      .catch(() => {})
      .finally(() => {
        if (!stale) setIsLoadingHouseholds(false);
      });
    return () => {
      stale = true;
    };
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

  // Mirrors the server-side checks; the server is the real gate. Admins grant
  // membership; members create meetings hosted by their own household and
  // edit only those. Admins can manage any meeting.
  const isAdmin = !!user?.isAdmin;
  const actor: BookClubActor = {
    isAdmin,
    householdId: currentHouseholdId || null,
    isMember:
      !!currentHouseholdId &&
      households.some((h) => h.id === currentHouseholdId && h.bookClubMember),
  };
  const canAddMeeting = canAddMeetingFor(actor);
  const canEditMeeting = (m: BookClubMeeting) => canEditMeetingFor(actor, m);

  const getHousehold = (id: string) => households.find((h) => h.id === id);

  // ── Household ──────────────────────────────────────────────────────────────

  const updateHousehold = (
    id: string,
    updates: Partial<Pick<Household, "address" | "phone" | "notes">>,
  ) => {
    if (!canEdit(id)) return;
    dataActions.patchHousehold(id, updates).then(setHouseholds);
  };

  // ── Book Club ──────────────────────────────────────────────────────────────

  const setBookClubMember = (hid: string, isMember: boolean) => {
    if (!isAdmin) return;
    const apply = (value: boolean) =>
      setHouseholds((prev) =>
        prev.map((h) => (h.id === hid ? { ...h, bookClubMember: value } : h)),
      );
    apply(isMember); // optimistic, so the switch responds immediately
    dataActions
      .setBookClubMember(hid, isMember)
      .then(setHouseholds)
      .catch(() => {
        apply(!isMember);
        toast({
          title: "Error",
          description: "Could not update book club membership.",
          variant: "destructive",
        });
      });
  };

  const addMeeting = (data: Omit<BookClubMeeting, "id">) => {
    if (!canAddMeeting) return;
    dataActions.createBookClubMeeting(data).then(setBookClubMeetings);
  };

  const updateMeeting = (
    id: string,
    data: Partial<Omit<BookClubMeeting, "id">>,
  ) => {
    const meeting = bookClubMeetings.find((m) => m.id === id);
    if (!meeting || !canEditMeeting(meeting)) return;
    dataActions.patchBookClubMeeting(id, data).then(setBookClubMeetings);
  };

  const deleteMeeting = (id: string) => {
    const meeting = bookClubMeetings.find((m) => m.id === id);
    if (!meeting || !canEditMeeting(meeting)) return;
    dataActions.removeBookClubMeeting(id).then(setBookClubMeetings);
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
        bookClubMeetings,
        canAddMeeting,
        canEditMeeting,
        setBookClubMember,
        addMeeting,
        updateMeeting,
        deleteMeeting,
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
