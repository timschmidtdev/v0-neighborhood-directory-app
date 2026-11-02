import type { BookClubMeeting } from "./types";

// Shared by the server actions (the real gate) and the client (to hide controls).
// Admins manage everything. Members (granted by an admin) may create meetings hosted
// by their own household and edit/delete only meetings their household hosts.

export interface BookClubActor {
  isAdmin: boolean;
  householdId: string | null;
  isMember: boolean;
}

export function canAddMeeting(actor: BookClubActor): boolean {
  return actor.isAdmin || (!!actor.householdId && actor.isMember);
}

export function canEditMeeting(actor: BookClubActor, meeting: Pick<BookClubMeeting, "hostHouseholdId">): boolean {
  if (actor.isAdmin) return true;
  return !!actor.householdId && actor.isMember && meeting.hostHouseholdId === actor.householdId;
}
