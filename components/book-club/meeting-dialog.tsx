"use client";

import { useState } from "react";
import { contactName, isoToZonedInput, zonedInputToIso } from "@/lib/book-club";
import type { BookClubMeeting, Household } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export function MeetingDialog({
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
