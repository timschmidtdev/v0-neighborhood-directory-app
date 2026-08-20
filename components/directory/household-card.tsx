"use client";

import Link from "next/link";
import type { Household } from "@/lib/types";
import { MapPin, Phone, Users, StickyNote } from "lucide-react";
import { formatPhoneDisplay } from "@/lib/phone";

interface HouseholdCardProps {
  household: Household;
}

export function HouseholdCard({ household }: HouseholdCardProps) {
  const familyName = household.people.length > 0
    ? household.people.map((p) => p.name.split(" ").pop()).filter((v, i, a) => a.indexOf(v) === i).join(" & ") + " Family"
    : "Household";

  return (
    <Link href={`/household/${household.id}`} className="group block">
      <article className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors text-balance">
              {familyName}
            </h3>
            <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{household.address}</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 text-primary font-bold text-sm">
            {household.people[0]?.name.charAt(0) ?? "?"}
          </div>
        </div>

        {/* People */}
        {household.people.length > 0 && (
          <div className="flex items-start gap-1.5 mb-2">
            <Users className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-sm text-muted-foreground">
              {household.people.map((p) => p.name).join(", ")}
            </p>
          </div>
        )}

        {/* Phone */}
        {household.phone && (
          <div className="flex items-center gap-1.5 mb-2">
            <Phone className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <p className="text-sm text-muted-foreground">{formatPhoneDisplay(household.phone)}</p>
          </div>
        )}

        {/* Notes */}
        {household.notes && (
          <div className="flex items-start gap-1.5 mt-3 pt-3 border-t border-border">
            <StickyNote className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-sm text-muted-foreground line-clamp-2">{household.notes}</p>
          </div>
        )}
      </article>
    </Link>
  );
}
