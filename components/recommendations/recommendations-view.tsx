"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { Skeleton } from "@/components/ui/skeleton";
import { RECOMMENDATION_CATEGORIES, type RecommendationCategory } from "@/lib/types";
import type { Recommendation, Household } from "@/lib/types";
import { CategoryFilter } from "@/components/shared/category-filter";
import { Input } from "@/components/ui/input";
import { Star, Home, Wrench, UtensilsCrossed, Hammer, Search, Sprout } from "lucide-react";
import Link from "next/link";

const CATEGORY_ICONS: Record<RecommendationCategory, React.ElementType> = {
  Contractors: Hammer,
  "Home Services": Wrench,
  Restaurants: UtensilsCrossed,
  "Baby Sitters": Sprout,
};

function RecommendationCard({ rec, household }: { rec: Recommendation; household: Household }) {
  const Icon = CATEGORY_ICONS[rec.category];
  return (
    <article className="bg-card border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-foreground leading-tight">{rec.name}</h3>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground shrink-0">
              {rec.category}
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{rec.description}</p>
          <Link
            href={`/household/${household.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors mt-3"
          >
            <Home className="w-3.5 h-3.5" />
            {household.address}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function RecommendationsView() {
  const { households, isLoadingHouseholds } = useData();
  const [category, setCategory] = useState<RecommendationCategory | null>(null);
  const [query, setQuery] = useState("");

  const allRecs = households.flatMap((h) =>
    h.recommendations.map((rec) => ({ rec, household: h }))
  ).filter(({ rec }) => {
    if (category && rec.category !== category) return false;
    if (query) {
      const q = query.toLowerCase();
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const hasFilters = !!category || !!query;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-6 hidden md:block">
        <h1 className="text-2xl font-bold text-foreground">Recommendations</h1>
        <p className="text-muted-foreground mt-1">Trusted services and spots from your neighbors</p>
      </div>
      <p className="text-sm text-muted-foreground mb-4 md:hidden">
        Trusted services and spots from your neighbors
      </p>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or description..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      <div className="mb-6">
        <CategoryFilter
          categories={RECOMMENDATION_CATEGORIES}
          selected={category}
          onSelect={setCategory}
        />
      </div>

      {isLoadingHouseholds ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/4 mt-1" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : allRecs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Star className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">{hasFilters ? "No recommendations match your search" : "No recommendations yet"}</p>
          {hasFilters && <p className="text-sm mt-1">Try adjusting your search or category</p>}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {allRecs.map(({ rec, household }) => (
            <RecommendationCard key={rec.id} rec={rec} household={household} />
          ))}
        </div>
      )}
    </div>
  );
}
