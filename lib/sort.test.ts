import { describe, it, expect } from "vitest";
import { parseAddressNumber, sortHouseholds, sortAlphabetically } from "./sort";
import type { Household } from "./types";

describe("parseAddressNumber", () => {
  it("parses a plain numeric address", () => {
    expect(parseAddressNumber("12 Oak St")).toBe(12);
  });

  it("parses a fractional address (12 1/2)", () => {
    expect(parseAddressNumber("12 1/2 Oak St")).toBe(12);
  });

  it("parses an address with a letter suffix (12B)", () => {
    expect(parseAddressNumber("12B Oak St")).toBe(12);
  });

  it("returns null for an address without a leading number", () => {
    expect(parseAddressNumber("Oak St")).toBeNull();
  });

  it("returns null for an empty string", () => {
    expect(parseAddressNumber("")).toBeNull();
  });

  it("parses a large number correctly", () => {
    expect(parseAddressNumber("1234 Maple Ave")).toBe(1234);
  });
});

function makeHousehold(id: string, address: string): Household {
  return { id, address, phone: "", notes: "", bookClubMember: false, people: [], sharedItems: [], recommendations: [], recipes: [] };
}

describe("sortHouseholds", () => {
  it("sorts by leading number ascending", () => {
    const households = [
      makeHousehold("c", "115 Oak St"),
      makeHousehold("a", "5 Elm St"),
      makeHousehold("b", "12 Maple Ave"),
    ];
    const result = sortHouseholds(households);
    expect(result.map((h) => h.id)).toEqual(["a", "b", "c"]);
  });

  it("places addresses without a leading number after numeric ones", () => {
    const households = [
      makeHousehold("b", "Oak Lane"),
      makeHousehold("a", "1 Main St"),
    ];
    const result = sortHouseholds(households);
    expect(result.map((h) => h.id)).toEqual(["a", "b"]);
  });

  it("sorts addresses with no leading number alphabetically among themselves", () => {
    const households = [
      makeHousehold("b", "Maple Lane"),
      makeHousehold("a", "Elm Street"),
    ];
    const result = sortHouseholds(households);
    expect(result.map((h) => h.id)).toEqual(["a", "b"]); // Elm < Maple
  });

  it("compares full address strings when leading numbers are equal", () => {
    const households = [
      makeHousehold("b", "5 Oak Ave"),
      makeHousehold("a", "5 Elm St"),
    ];
    const result = sortHouseholds(households);
    // "5 Elm St" < "5 Oak Ave" alphabetically
    expect(result.map((h) => h.id)).toEqual(["a", "b"]);
  });

  it("uses id as final tiebreaker for identical addresses", () => {
    const households = [
      makeHousehold("z", "10 Main St"),
      makeHousehold("a", "10 Main St"),
    ];
    const result = sortHouseholds(households);
    expect(result.map((h) => h.id)).toEqual(["a", "z"]);
  });

  it("does not mutate the input array", () => {
    const households = [makeHousehold("b", "20 B St"), makeHousehold("a", "10 A St")];
    const original = [...households];
    sortHouseholds(households);
    expect(households).toEqual(original);
  });
});

describe("sortAlphabetically", () => {
  it("sorts strings case-insensitively", () => {
    const items = [{ id: "b", name: "Zebra" }, { id: "a", name: "apple" }];
    const result = sortAlphabetically(items, (i) => i.name);
    expect(result.map((i) => i.id)).toEqual(["a", "b"]);
  });

  it("does not mutate the input array", () => {
    const items = [{ id: "b", name: "B" }, { id: "a", name: "A" }];
    const original = [...items];
    sortAlphabetically(items, (i) => i.name);
    expect(items).toEqual(original);
  });
});
