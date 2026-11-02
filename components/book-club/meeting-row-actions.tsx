"use client";

import type { BookClubMeeting } from "@/lib/types";
import { RowActions } from "@/components/shared/row-actions";

export function MeetingRowActions({
  meeting,
  editable,
  onEdit,
  onDelete,
}: {
  meeting: BookClubMeeting;
  editable: boolean;
  onEdit: (m: BookClubMeeting) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <RowActions
      editable={editable}
      itemLabel="this meeting"
      onEdit={() => onEdit(meeting)}
      onDelete={() => onDelete(meeting.id)}
    />
  );
}
