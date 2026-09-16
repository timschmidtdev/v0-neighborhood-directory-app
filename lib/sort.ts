import type { Household } from "@/lib/types";

export function parseAddressNumber(address: string): number | null {
  const match = address.match(/^(\d+)/);
  return match ? parseInt(match[1], 10) : null;
}

export function sortHouseholds(households: Household[]): Household[] {
  return [...households].sort((a, b) => {
    const na = parseAddressNumber(a.address);
    const nb = parseAddressNumber(b.address);
    if (na !== null && nb !== null) {
      if (na !== nb) return na - nb;
    } else if (na !== null) {
      return -1;
    } else if (nb !== null) {
      return 1;
    }
    // na === nb (same leading number) OR both addresses have no leading number
    const cmp = a.address.localeCompare(b.address, undefined, { sensitivity: "base" });
    if (cmp !== 0) return cmp;
    return a.id.localeCompare(b.id);
  });
}

export function sortAlphabetically<T>(
  records: T[],
  getKey: (record: T) => string
): T[] {
  return [...records].sort((a, b) =>
    getKey(a).localeCompare(getKey(b), undefined, { sensitivity: "base" })
  );
}
