"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { useData } from "@/lib/data-context";
import { useAuth } from "@/lib/auth-context";
import { splitMeetings } from "@/lib/book-club";
import type { BookClubMeeting } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { MeetingCard } from "./meeting-card";
import { MeetingDialog } from "./meeting-dialog";
import { PastMeetingRow } from "./past-meeting-row";

export function BookClubView() {
  const {
    households,
    isLoadingHouseholds,
    bookClubMeetings,
    canAddMeeting,
    canEditMeeting,
    addMeeting,
    updateMeeting,
    deleteMeeting,
  } = useData();
  const { user } = useAuth();
  const [dialog, setDialog] = useState<{
    editing: BookClubMeeting | null;
  } | null>(null);

  // Re-evaluate once a minute so a meeting moves from "Next" to "Previous" when it
  // ends, even if the page is left open.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const { next, upcoming, past } = useMemo(
    () => splitMeetings(bookClubMeetings, now),
    [bookClubMeetings, now],
  );
  const hostFor = (m: BookClubMeeting) =>
    households.find((h) => h.id === m.hostHouseholdId);

  const handleSave = (data: Omit<BookClubMeeting, "id">) => {
    if (dialog?.editing) updateMeeting(dialog.editing.id, data);
    else addMeeting(data);
    setDialog(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <PageHeader
        title="Book Club"
        description="Meetings and reading list for the neighborhood book club"
        actions={
          canAddMeeting && (
            <Button
              size="sm"
              className="gap-1 shrink-0"
              onClick={() => setDialog({ editing: null })}
            >
              <Plus className="w-4 h-4" />
              Add meeting
            </Button>
          )
        }
      />

      {isLoadingHouseholds ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-8">
          <section aria-label="Next meeting">
            {next ? (
              <MeetingCard
                featured
                meeting={next}
                host={hostFor(next)}
                editable={canEditMeeting(next)}
                onEdit={(m) => setDialog({ editing: m })}
                onDelete={deleteMeeting}
              />
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
                <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-40" />
                <p className="font-medium">No upcoming meetings</p>
                {canAddMeeting && (
                  <p className="text-sm mt-1">
                    Add the next meeting to get started
                  </p>
                )}
              </div>
            )}
          </section>

          {upcoming.length > 0 && (
            <section aria-label="Upcoming meetings">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Upcoming meetings
              </h2>
              <ul className="space-y-3">
                {upcoming.map((m) => (
                  <MeetingCard
                    key={m.id}
                    meeting={m}
                    host={hostFor(m)}
                    editable={canEditMeeting(m)}
                    onEdit={(mm) => setDialog({ editing: mm })}
                    onDelete={deleteMeeting}
                  />
                ))}
              </ul>
            </section>
          )}

          {past.length > 0 && (
            <section aria-label="Previous books">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Previous books
              </h2>
              <ul className="bg-card border border-border rounded-2xl shadow-sm divide-y divide-border">
                {past.map((m) => (
                  <PastMeetingRow
                    key={m.id}
                    meeting={m}
                    host={hostFor(m)}
                    editable={canEditMeeting(m)}
                    onEdit={(mm) => setDialog({ editing: mm })}
                    onDelete={deleteMeeting}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {dialog && (
        <MeetingDialog
          key={dialog.editing?.id ?? "new"}
          open
          editing={dialog.editing}
          households={households}
          canChooseHost={!!user?.isAdmin}
          onClose={() => setDialog(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
