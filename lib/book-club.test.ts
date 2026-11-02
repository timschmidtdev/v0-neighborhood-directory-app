import { describe, it, expect } from "vitest";
import {
  splitMeetings,
  formatMeetingTimeRange,
  formatMeetingDate,
  zonedInputToIso,
  isoToZonedInput,
  pickMeetingFields,
  validateMeeting,
} from "./book-club";
import type { BookClubMeeting } from "./types";

function meeting(id: string, startsAt: string, endsAt: string): BookClubMeeting {
  return { id, hostHouseholdId: null, startsAt, endsAt, bookTitle: id, bookAuthor: "Author" };
}

describe("splitMeetings", () => {
  const now = new Date("2026-06-15T12:00:00Z");
  const past1 = meeting("past1", "2026-04-01T23:00:00Z", "2026-04-02T01:00:00Z");
  const past2 = meeting("past2", "2026-05-01T23:00:00Z", "2026-05-02T01:00:00Z");
  const soon = meeting("soon", "2026-06-20T23:00:00Z", "2026-06-21T01:00:00Z");
  const later = meeting("later", "2026-07-20T23:00:00Z", "2026-07-21T01:00:00Z");

  it("picks the earliest future meeting as next and sorts the rest", () => {
    const { next, upcoming, past } = splitMeetings([later, past1, soon, past2], now);
    expect(next?.id).toBe("soon");
    expect(upcoming.map((m) => m.id)).toEqual(["later"]);
    expect(past.map((m) => m.id)).toEqual(["past2", "past1"]);
  });

  it("returns no next meeting when everything is past", () => {
    const { next, upcoming, past } = splitMeetings([past1, past2], now);
    expect(next).toBeNull();
    expect(upcoming).toEqual([]);
    expect(past).toHaveLength(2);
  });

  it("keeps an in-progress meeting as next until it ends", () => {
    const live = meeting("live", "2026-06-15T11:00:00Z", "2026-06-15T13:00:00Z");
    expect(splitMeetings([live, soon], now).next?.id).toBe("live");
    expect(splitMeetings([live, soon], new Date("2026-06-15T13:00:01Z")).next?.id).toBe("soon");
  });
});

describe("formatting (America/Chicago)", () => {
  it("formats the date in Central time", () => {
    // 00:30Z on Jun 21 is still Jun 20 evening in Central.
    expect(formatMeetingDate("2026-06-21T00:30:00Z")).toBe("Saturday, June 20");
  });

  it("collapses a shared meridiem in the time range", () => {
    // 6:30–8 PM CDT
    expect(formatMeetingTimeRange("2026-06-20T23:30:00Z", "2026-06-21T01:00:00Z")).toBe("6:30 – 8 PM");
  });

  it("keeps both meridiems when they differ", () => {
    expect(formatMeetingTimeRange("2026-06-20T16:30:00Z", "2026-06-20T18:00:00Z")).toBe("11:30 AM – 1 PM");
  });
});

describe("zoned input conversion", () => {
  it("converts Central wall time to UTC in summer (CDT, UTC-5)", () => {
    expect(zonedInputToIso("2026-06-20", "18:30")).toBe("2026-06-20T23:30:00.000Z");
  });

  it("converts Central wall time to UTC in winter (CST, UTC-6)", () => {
    expect(zonedInputToIso("2026-12-10", "18:30")).toBe("2026-12-11T00:30:00.000Z");
  });

  it("round-trips through isoToZonedInput", () => {
    const iso = zonedInputToIso("2026-11-05", "19:00");
    expect(isoToZonedInput(iso)).toEqual({ date: "2026-11-05", time: "19:00" });
  });
});

describe("zoned input conversion around DST", () => {
  it("handles spring-forward day (Mar 8, 2026)", () => {
    expect(zonedInputToIso("2026-03-08", "01:30")).toBe("2026-03-08T07:30:00.000Z"); // CST, UTC-6
    expect(zonedInputToIso("2026-03-08", "03:30")).toBe("2026-03-08T08:30:00.000Z"); // CDT, UTC-5
  });

  it("handles fall-back day (Nov 1, 2026)", () => {
    expect(zonedInputToIso("2026-11-01", "00:30")).toBe("2026-11-01T05:30:00.000Z"); // CDT
    expect(zonedInputToIso("2026-11-01", "12:00")).toBe("2026-11-01T18:00:00.000Z"); // CST
  });

  it("round-trips an evening meeting on each side of both transitions", () => {
    for (const date of ["2026-03-07", "2026-03-09", "2026-10-31", "2026-11-02"]) {
      expect(isoToZonedInput(zonedInputToIso(date, "19:00"))).toEqual({ date, time: "19:00" });
    }
  });
});

describe("pickMeetingFields", () => {
  const input = {
    id: "evil",
    hostHouseholdId: "h2",
    startsAt: "2026-06-20T23:30:00.000Z",
    endsAt: "2026-06-21T01:00:00.000Z",
    bookTitle: "T",
    bookAuthor: "A",
  } as unknown as Parameters<typeof pickMeetingFields>[0];

  it("drops unknown keys and the host unless allowed", () => {
    const picked = pickMeetingFields(input, false);
    expect(picked).not.toHaveProperty("id");
    expect(picked).not.toHaveProperty("hostHouseholdId");
    expect(picked.bookTitle).toBe("T");
  });

  it("keeps the host for admins", () => {
    expect(pickMeetingFields(input, true).hostHouseholdId).toBe("h2");
  });
});

describe("validateMeeting", () => {
  const ok = {
    hostHouseholdId: null,
    startsAt: "2026-06-20T23:30:00.000Z",
    endsAt: "2026-06-21T01:00:00.000Z",
    bookTitle: "  Tom Lake ",
    bookAuthor: " Ann Patchett ",
  };

  it("trims title and author", () => {
    expect(validateMeeting(ok)).toMatchObject({ bookTitle: "Tom Lake", bookAuthor: "Ann Patchett" });
  });

  it("rejects invalid dates, reversed times and empty titles", () => {
    expect(() => validateMeeting({ ...ok, startsAt: "nope" })).toThrow();
    expect(() => validateMeeting({ ...ok, endsAt: ok.startsAt })).toThrow();
    expect(() => validateMeeting({ ...ok, bookTitle: "   " })).toThrow();
  });
});
