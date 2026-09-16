import type { Household } from "@/lib/types";

export function householdFamilyName(household: Household): string {
  if (household.people.length === 0) return "Household";
  const lastNames = [...new Set(household.people.map((p) => p.name.trim().split(" ").pop() ?? p.name))];
  return lastNames.join(" & ") + " Family";
}
