"use client";

import Link from "next/link";
import { CalendarDays, Clock, Home } from "lucide-react";
import { contactName, formatMeetingDate, formatMeetingTimeRange } from "@/lib/book-club";
import type { BookClubMeeting, Household } from "@/lib/types";
import { MeetingRowActions } from "./meeting-row-actions";

function HostLine({ household }: { household: Household | undefined }) {
  if (!household) {
    return (
      <span className="text-sm text-muted-foreground">
        Host to be announced
      </span>
    );
  }
  const hostName = contactName(household) ?? "Host";
  return (
    <Link
      href={`/household/${household.id}`}
      className="inline-flex items-start gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
    >
      <Home className="w-3.5 h-3.5 mt-0.5 shrink-0" />
      <span>
        <span className="font-medium text-foreground">{hostName}</span> ·{" "}
        {household.address}
      </span>
    </Link>
  );
}

function MeetingDetails({
  meeting,
  host,
}: {
  meeting: BookClubMeeting;
  host: Household | undefined;
}) {
  return (
    <div className="space-y-1.5">
      <p className="flex items-center gap-1.5 text-sm text-foreground">
        <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
        {formatMeetingDate(meeting.startsAt)}
      </p>
      <p className="flex items-center gap-1.5 text-sm text-foreground">
        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
        {formatMeetingTimeRange(meeting.startsAt, meeting.endsAt)}
      </p>
      <HostLine household={host} />
    </div>
  );
}

export function MeetingCard({
  meeting,
  host,
  featured,
  editable,
  onEdit,
  onDelete,
}: {
  meeting: BookClubMeeting;
  host: Household | undefined;
  featured?: boolean;
  editable: boolean;
  onEdit: (m: BookClubMeeting) => void;
  onDelete: (id: string) => void;
}) {
  const Wrapper = featured ? "article" : "li";
  return (
    <Wrapper
      className={`bg-card border border-border rounded-2xl shadow-sm ${featured ? "p-6" : "p-5"}`}
    >
      <div className={`flex items-start justify-between gap-3 ${featured ? "mb-4" : "mb-3"}`}>
        <div>
          {featured && (
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">
              Next meeting
            </p>
          )}
          {featured ? (
            <h2 className="text-xl font-semibold text-foreground">{meeting.bookTitle}</h2>
          ) : (
            <h3 className="font-semibold text-foreground">{meeting.bookTitle}</h3>
          )}
          {meeting.bookAuthor && (
            <p className="text-sm text-muted-foreground">by {meeting.bookAuthor}</p>
          )}
        </div>
        <MeetingRowActions meeting={meeting} editable={editable} onEdit={onEdit} onDelete={onDelete} />
      </div>
      <MeetingDetails meeting={meeting} host={host} />
    </Wrapper>
  );
}
