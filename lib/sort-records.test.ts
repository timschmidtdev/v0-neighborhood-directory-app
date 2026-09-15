import { describe, expect, it } from "vitest";
import { parseAddressNumber, sortByTitle, sortHouseholds } from "./sort-records";
import type { Household } from "./types";

function makeHousehold(id: string, address: string): Household {
  return {
    id,
    address,
    phone: "",
    notes: "",
    people: [],
    sharedItems: [],
    recommendations: [],
    recipes: [],
  };
}

describe("parseAddressNumber", () => {
  it("parses a plain leading number", () => {
    expect(parseAddressNumber("12 Oak St")).toBe(12);
  });

  it("parses a leading number with a letter suffix", () => {
    expect(parseAddressNumber("12B Oak St")).toBe(12);
  });

  it("parses a leading number with a fraction", () => {
    expect(parseAddressNumber("12 1/2 Oak St")).toBe(12);
  });

  it("returns null when there is no leading digit", () => {
    expect(parseAddressNumber("Oak St")).toBeNull();
  });

  it("ignores surrounding whitespace", () => {
    expect(parseAddressNumber("  7 Maple Ave")).toBe(7);
  });
});

describe("sortHouseholds", () => {
  it("sorts numerically by address ascending", () => {
    const households = [
      makeHousehold("a", "20 Oak St"),
      makeHousehold("b", "3 Oak St"),
      makeHousehold("c", "100 Oak St"),
    ];
    expect(sortHouseholds(households).map((h) => h.id)).toEqual(["b", "a", "c"]);
  });

  it("places non-numeric addresses after numeric ones", () => {
    const households = [
      makeHousehold("a", "Clubhouse"),
      makeHousehold("b", "5 Oak St"),
    ];
    expect(sortHouseholds(households).map((h) => h.id)).toEqual(["b", "a"]);
  });

  it("breaks ties on equal address numbers by id", () => {
    const households = [
      makeHousehold("z", "12 Oak St"),
      makeHousehold("a", "12 Oak St"),
    ];
    expect(sortHouseholds(households).map((h) => h.id)).toEqual(["a", "z"]);
  });

  it("does not mutate the input array", () => {
    const households = [makeHousehold("b", "20 Oak St"), makeHousehold("a", "3 Oak St")];
    const original = [...households];
    sortHouseholds(households);
    expect(households).toEqual(original);
  });
});

describe("sortByTitle", () => {
  it("sorts case-insensitively by title", () => {
    const items = [
      { id: "1", title: "banana" },
      { id: "2", title: "Apple" },
      { id: "3", title: "cherry" },
    ];
    expect(sortByTitle(items, (i) => i.title).map((i) => i.id)).toEqual(["2", "1", "3"]);
  });

  it("breaks ties on equal titles by id", () => {
    const items = [
      { id: "z", title: "Same" },
      { id: "a", title: "Same" },
    ];
    expect(sortByTitle(items, (i) => i.title).map((i) => i.id)).toEqual(["a", "z"]);
  });
});
