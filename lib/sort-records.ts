import type { Household } from "@/lib/types";

/**
 * Extracts the leading numeric portion of a street address, e.g.
 * "12 Oak St" -> 12, "12B Oak St" -> 12, "12 1/2 Oak St" -> 12.
 * Returns null when the address has no leading digits.
 */
export function parseAddressNumber(address: string): number | null {
  const match = address.trim().match(/^(\d+)/);
  if (!match) return null;
  return Number.parseInt(match[1], 10);
}

/**
 * Sorts households numerically by street address (nulls/non-numeric last,
 * alphabetical among themselves), tie-broken by id for stability.
 */
export function sortHouseholds(households: Household[]): Household[] {
  return [...households].sort((a, b) => {
    const aNum = parseAddressNumber(a.address);
    const bNum = parseAddressNumber(b.address);

    if (aNum !== null && bNum !== null) {
      if (aNum !== bNum) return aNum - bNum;
      const addrCompare = a.address.localeCompare(b.address);
      if (addrCompare !== 0) return addrCompare;
      return a.id.localeCompare(b.id);
    }
    if (aNum !== null) return -1;
    if (bNum !== null) return 1;

    const addrCompare = a.address.localeCompare(b.address);
    if (addrCompare !== 0) return addrCompare;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Case-insensitive alphabetical sort by a derived title, tie-broken by a
 * derived id (defaults to the item's own `id` field when present).
 */
export function sortByTitle<T>(
  items: T[],
  titleOf: (item: T) => string,
  idOf: (item: T) => string = (item) => (item as { id: string }).id
): T[] {
  return [...items].sort((a, b) => {
    const titleCompare = titleOf(a).localeCompare(titleOf(b), undefined, {
      sensitivity: "base",
    });
    if (titleCompare !== 0) return titleCompare;
    return idOf(a).localeCompare(idOf(b));
  });
}
