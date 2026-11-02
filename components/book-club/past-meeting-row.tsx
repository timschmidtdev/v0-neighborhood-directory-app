"use client";

import { contactName, formatMeetingMonthYear } from "@/lib/book-club";
import type { BookClubMeeting, Household } from "@/lib/types";
import { MeetingRowActions } from "./meeting-row-actions";

export function PastMeetingRow({
  meeting,
  host,
  editable,
  onEdit,
  onDelete,
}: {
  meeting: BookClubMeeting;
  host: Household | undefined;
  editable: boolean;
  onEdit: (m: BookClubMeeting) => void;
  onDelete: (id: string) => void;
}) {
  const hostName = host ? (contactName(host) ?? host.address) : null;
  return (
    <li className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="font-medium text-foreground truncate">
          {meeting.bookTitle}
        </p>
        {meeting.bookAuthor && (
          <p className="text-sm text-muted-foreground truncate">
            by {meeting.bookAuthor}
          </p>
        )}
        {hostName && (
          <p className="text-xs text-muted-foreground truncate">
            Hosted by {hostName}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs text-muted-foreground">
          {formatMeetingMonthYear(meeting.startsAt)}
        </span>
        <MeetingRowActions meeting={meeting} editable={editable} onEdit={onEdit} onDelete={onDelete} />
      </div>
    </li>
  );
}
