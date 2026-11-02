import type { BookClubMeeting, Household } from "./types";

// The neighborhood is in Minneapolis; render and parse all meeting times in Central time.
export const BOOK_CLUB_TIME_ZONE = "America/Chicago";

export interface SplitMeetings {
  next: BookClubMeeting | null;
  upcoming: BookClubMeeting[];
  past: BookClubMeeting[];
}

/**
 * A meeting counts as upcoming until it ends, so the "next" meeting stays
 * featured while it is in progress. Upcoming sorts soonest-first, past
 * most-recent-first.
 */
export function splitMeetings(meetings: BookClubMeeting[], now: Date = new Date()): SplitMeetings {
  const t = now.getTime();
  const byStart = (a: BookClubMeeting, b: BookClubMeeting) =>
    new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime();

  const future = meetings.filter((m) => new Date(m.endsAt).getTime() >= t).sort(byStart);
  const past = meetings.filter((m) => new Date(m.endsAt).getTime() < t).sort((a, b) => byStart(b, a));

  return { next: future[0] ?? null, upcoming: future.slice(1), past };
}

export function formatMeetingDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: BOOK_CLUB_TIME_ZONE,
  });
}

export function formatMeetingMonthYear(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: BOOK_CLUB_TIME_ZONE,
  });
}

function formatTime(iso: string): string {
  return new Date(iso)
    .toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: BOOK_CLUB_TIME_ZONE,
    })
    .replace(":00", "");
}

/** e.g. "6:30 – 8 PM" */
export function formatMeetingTimeRange(startsAt: string, endsAt: string): string {
  const start = formatTime(startsAt);
  const end = formatTime(endsAt);
  const startMeridiem = start.slice(-2);
  const startShort = startMeridiem === end.slice(-2) ? start.slice(0, -3) : start;
  return `${startShort} – ${end}`;
}

/** Offset (ms) of Central time from UTC at the given instant. */
function zoneOffsetMs(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BOOK_CLUB_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/** Convert form values (date "YYYY-MM-DD", time "HH:mm", read as Central time) to an ISO instant. */
export function zonedInputToIso(date: string, time: string): string {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const wallAsUtc = Date.UTC(y, mo - 1, d, h, mi);
  // Two passes so the offset is correct across a DST boundary.
  let guess = wallAsUtc - zoneOffsetMs(new Date(wallAsUtc));
  guess = wallAsUtc - zoneOffsetMs(new Date(guess));
  return new Date(guess).toISOString();
}

/** Inverse of zonedInputToIso: ISO instant -> { date: "YYYY-MM-DD", time: "HH:mm" } in Central time. */
export function isoToZonedInput(iso: string): { date: string; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BOOK_CLUB_TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

export type MeetingFields = Omit<BookClubMeeting, "id">;

const isValidIso = (v: unknown): v is string => typeof v === "string" && !Number.isNaN(new Date(v).getTime());

/**
 * Whitelists meeting fields from untrusted input (server actions receive arbitrary
 * objects), dropping anything else such as `id`. The host is only kept when
 * `allowHost` is true; non-admins can't choose or reassign it.
 */
export function pickMeetingFields(data: Partial<MeetingFields>, allowHost: boolean): Partial<MeetingFields> {
  const picked: Partial<MeetingFields> = {};
  if (data.startsAt !== undefined) picked.startsAt = data.startsAt;
  if (data.endsAt !== undefined) picked.endsAt = data.endsAt;
  if (data.bookTitle !== undefined) picked.bookTitle = data.bookTitle;
  if (data.bookAuthor !== undefined) picked.bookAuthor = data.bookAuthor;
  if (allowHost && data.hostHouseholdId !== undefined) picked.hostHouseholdId = data.hostHouseholdId;
  return picked;
}

/** Throws if a complete meeting is malformed. Trims title and author. */
export function validateMeeting(m: MeetingFields): MeetingFields {
  if (!isValidIso(m.startsAt) || !isValidIso(m.endsAt)) throw new Error("Invalid meeting time");
  if (new Date(m.endsAt).getTime() <= new Date(m.startsAt).getTime()) {
    throw new Error("Meeting must end after it starts");
  }
  if (typeof m.bookTitle !== "string" || !m.bookTitle.trim()) throw new Error("Book title is required");
  if (typeof m.bookAuthor !== "string") throw new Error("Invalid author");
  if (m.hostHouseholdId !== null && typeof m.hostHouseholdId !== "string") throw new Error("Invalid host");
  return { ...m, bookTitle: m.bookTitle.trim(), bookAuthor: m.bookAuthor.trim() };
}

/** A household's host/contact name: its first listed resident (undefined if none). */
export const contactName = (h: Household): string | undefined => h.people[0]?.name;
