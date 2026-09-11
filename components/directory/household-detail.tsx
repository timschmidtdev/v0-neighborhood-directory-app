"use client";

import Link from "next/link";
import { useData } from "@/lib/data-context";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone, StickyNote, Mail, Smartphone, ArrowLeft, Package, Star, ChefHat } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPhoneDisplay, digitsOnly } from "@/lib/phone";

interface HouseholdDetailProps {
  householdId: string;
}

function CategoryBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground", className)}>
      {label}
    </span>
  );
}

export function HouseholdDetail({ householdId }: HouseholdDetailProps) {
  const { getHousehold, currentHouseholdId, isLoadingHouseholds } = useData();
  const { user } = useAuth();
  const household = getHousehold(householdId);

  if (isLoadingHouseholds) {
    return (
      <div className="max-w-3xl mx-auto p-6">
        <Skeleton className="h-4 w-32 mb-5" />
        <div className="bg-card rounded-2xl border border-border p-6 mb-5 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-7 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
            <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
          </div>
        </div>
        <Skeleton className="h-4 w-20 mb-3" />
        <div className="grid gap-3 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-4 flex items-start gap-3">
              <Skeleton className="w-9 h-9 rounded-full shrink-0" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!household) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center py-16 text-muted-foreground">
        <p>Household not found.</p>
        <Link href="/" className="text-primary hover:underline text-sm mt-2 block">Back to directory</Link>
      </div>
    );
  }

  const isOwn = user?.householdId === householdId || householdId === currentHouseholdId;
  const familyName = household.people.length > 0
    ? household.people.map((p) => p.name.split(" ").pop()).filter((v, i, a) => a.indexOf(v) === i).join(" & ") + " Family"
    : "Household";

  return (
    <div className="max-w-3xl mx-auto p-6">
      {/* Back */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        Back to Directory
      </Link>

      {/* Hero */}
      <div className="bg-card rounded-2xl border border-border p-6 mb-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground text-balance">{familyName}</h1>
            <div className="flex items-center gap-1.5 mt-2 text-muted-foreground">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{household.address}</span>
            </div>
            {household.phone && (
              <div className="flex items-center gap-1.5 mt-1 text-muted-foreground">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{formatPhoneDisplay(household.phone)}</span>
              </div>
            )}
          </div>
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl shrink-0">
            {household.people[0]?.name.charAt(0) ?? "?"}
          </div>
        </div>
        {household.notes && (
          <div className="mt-4 pt-4 border-t border-border flex items-start gap-2">
            <StickyNote className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="text-sm text-muted-foreground leading-relaxed">{household.notes}</p>
          </div>
        )}
      </div>

      {/* People */}
      {household.people.length > 0 && (
        <section className="mb-5">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Residents</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {household.people.map((p) => (
              <div key={p.id} className="bg-card rounded-xl border border-border p-4 flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-sm shrink-0">
                  {p.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{p.name}</p>
                  <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                    <Mail className="w-3 h-3 shrink-0" />
                    <a href={`mailto:${p.email}`} className="truncate hover:text-primary">{p.email}</a>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                    <Smartphone className="w-3 h-3 shrink-0" />
                    <a href={`tel:${digitsOnly(p.cell)}`} className="hover:text-primary">{formatPhoneDisplay(p.cell)}</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Shared Items */}
      {household.sharedItems.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Shared Items</h2>
          </div>
          <div className="flex flex-col gap-2">
            {household.sharedItems.map((item) => (
              <div key={item.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-foreground">{item.title}</p>
                  <CategoryBadge label={item.category} />
                </div>
                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {household.recommendations.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Star className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recommendations</h2>
          </div>
          <div className="flex flex-col gap-2">
            {household.recommendations.map((rec) => (
              <div key={rec.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-foreground">{rec.name}</p>
                  <CategoryBadge label={rec.category} />
                </div>
                <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recipes */}
      {household.recipes.length > 0 && (
        <section className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <ChefHat className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recipes</h2>
          </div>
          <div className="flex flex-col gap-2">
            {household.recipes.map((rec) => (
              <div key={rec.id} className="bg-card rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-foreground">{rec.title}</p>
                  <CategoryBadge label={rec.category} />
                </div>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{rec.instructions}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {isOwn && (
        <div className="mt-2">
          <Button asChild variant="outline">
            <Link href="/my-household">Manage My Household</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
