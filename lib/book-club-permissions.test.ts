import { describe, it, expect } from "vitest";
import { canAddMeeting, canEditMeeting, type BookClubActor } from "./book-club-permissions";

const admin: BookClubActor = { isAdmin: true, householdId: null, isMember: false };
const member: BookClubActor = { isAdmin: false, householdId: "h1", isMember: true };
const nonMember: BookClubActor = { isAdmin: false, householdId: "h1", isMember: false };
const noHousehold: BookClubActor = { isAdmin: false, householdId: null, isMember: true };

describe("canAddMeeting", () => {
  it("allows admins and members, not residents or household-less users", () => {
    expect(canAddMeeting(admin)).toBe(true);
    expect(canAddMeeting(member)).toBe(true);
    expect(canAddMeeting(nonMember)).toBe(false);
    expect(canAddMeeting(noHousehold)).toBe(false);
  });
});

describe("canEditMeeting", () => {
  it("lets admins edit any meeting, including unhosted ones", () => {
    expect(canEditMeeting(admin, { hostHouseholdId: "h2" })).toBe(true);
    expect(canEditMeeting(admin, { hostHouseholdId: null })).toBe(true);
  });

  it("lets a member edit only meetings their household hosts", () => {
    expect(canEditMeeting(member, { hostHouseholdId: "h1" })).toBe(true);
    expect(canEditMeeting(member, { hostHouseholdId: "h2" })).toBe(false);
    expect(canEditMeeting(member, { hostHouseholdId: null })).toBe(false);
  });

  it("denies non-members even for their own household's meetings", () => {
    expect(canEditMeeting(nonMember, { hostHouseholdId: "h1" })).toBe(false);
  });
});
