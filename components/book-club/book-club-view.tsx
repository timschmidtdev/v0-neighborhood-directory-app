"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CalendarDays, Clock, Home, Plus } from "lucide-react";
import { useData } from "@/lib/data-context";
import { useAuth } from "@/lib/auth-context";
import {
  formatMeetingDate,
  formatMeetingMonthYear,
  formatMeetingTimeRange,
  isoToZonedInput,
  splitMeetings,
  zonedInputToIso,
} from "@/lib/book-club";
import type { BookClubMeeting, Household } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { RowActions } from "@/components/shared/row-actions";
import { PageHeader } from "@/components/shared/page-header";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const NO_HOST = "none";

// A household's host/contact name: its first listed resident (undefined if none).
const contactName = (h: Household) => h.people[0]?.name;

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

function MeetingRowActions({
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

function MeetingCard({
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

function PastRow({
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

interface MeetingFormValues {
  date: string;
  startTime: string;
  endTime: string;
  hostHouseholdId: string;
  bookTitle: string;
  bookAuthor: string;
}

const EMPTY_FORM: MeetingFormValues = {
  date: "",
  startTime: "19:00",
  endTime: "20:30",
  hostHouseholdId: NO_HOST,
  bookTitle: "",
  bookAuthor: "",
};

function toFormValues(m: BookClubMeeting): MeetingFormValues {
  const start = isoToZonedInput(m.startsAt);
  const end = isoToZonedInput(m.endsAt);
  return {
    date: start.date,
    startTime: start.time,
    endTime: end.time,
    hostHouseholdId: m.hostHouseholdId ?? NO_HOST,
    bookTitle: m.bookTitle,
    bookAuthor: m.bookAuthor,
  };
}

function MeetingDialog({
  open,
  editing,
  households,
  canChooseHost,
  onClose,
  onSave,
}: {
  open: boolean;
  editing: BookClubMeeting | null;
  households: Household[];
  canChooseHost: boolean;
  onClose: () => void;
  onSave: (data: Omit<BookClubMeeting, "id">) => void;
}) {
  const [values, setValues] = useState<MeetingFormValues>(() =>
    editing ? toFormValues(editing) : EMPTY_FORM,
  );
  const set = <K extends keyof MeetingFormValues>(
    key: K,
    v: MeetingFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: v }));

  const endsBeforeStart =
    !!values.startTime &&
    !!values.endTime &&
    values.endTime <= values.startTime;
  const valid =
    !!values.date &&
    !!values.startTime &&
    !!values.endTime &&
    !endsBeforeStart &&
    !!values.bookTitle.trim();

  const submit = () => {
    if (!valid) return;
    onSave({
      hostHouseholdId:
        values.hostHouseholdId === NO_HOST ? null : values.hostHouseholdId,
      startsAt: zonedInputToIso(values.date, values.startTime),
      endsAt: zonedInputToIso(values.date, values.endTime),
      bookTitle: values.bookTitle.trim(),
      bookAuthor: values.bookAuthor.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? "Edit meeting" : "Add meeting"}</DialogTitle>
          <DialogDescription>Times are in Central time.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="bc-title">Book title</Label>
            <Input
              id="bc-title"
              value={values.bookTitle}
              onChange={(e) => set("bookTitle", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bc-author">Author</Label>
            <Input
              id="bc-author"
              value={values.bookAuthor}
              onChange={(e) => set("bookAuthor", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bc-date">Date</Label>
            <Input
              id="bc-date"
              type="date"
              value={values.date}
              onChange={(e) => set("date", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="bc-start">Start</Label>
              <Input
                id="bc-start"
                type="time"
                value={values.startTime}
                onChange={(e) => set("startTime", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bc-end">End</Label>
              <Input
                id="bc-end"
                type="time"
                value={values.endTime}
                onChange={(e) => set("endTime", e.target.value)}
              />
            </div>
          </div>
          {endsBeforeStart && (
            <p className="text-xs text-destructive">
              End time must be after the start time.
            </p>
          )}
          {canChooseHost && (
            <div className="space-y-1.5">
              <Label>Host</Label>
              <Select
                value={values.hostHouseholdId}
                onValueChange={(v) => set("hostHouseholdId", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a host" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_HOST}>To be announced</SelectItem>
                  {households.map((h) => (
                    <SelectItem key={h.id} value={h.id}>
                      {contactName(h)
                        ? `${contactName(h)} — ${h.address}`
                        : h.address}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid}>
            {editing ? "Save" : "Add meeting"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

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
                  <PastRow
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
