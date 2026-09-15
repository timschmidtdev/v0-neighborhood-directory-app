"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { HouseholdCard } from "./household-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { SearchFilterHeader } from "@/components/shared/search-filter-header";
import { sortHouseholds } from "@/lib/sort-records";

export function DirectoryView() {
  const { households, isLoadingHouseholds } = useData();
  const [query, setQuery] = useState("");

  const sorted = sortHouseholds(households);

  const filtered = sorted.filter((h) => {
    const q = query.toLowerCase();
    if (!q) return true;
    const familyNames = h.people.map((p) => p.name.toLowerCase()).join(" ");
    return (
      familyNames.includes(q) ||
      h.address.toLowerCase().includes(q)
    );
  });

  const hasFilters = !!query;

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <SearchFilterHeader
        title="Neighborhood Directory"
        searchQuery={query}
        onSearchChange={setQuery}
        searchPlaceholder="Search by name or street address..."
      />
      <p className="text-sm text-muted-foreground -mt-4 mb-6">
        {households.length} households in Rustic Lodge
      </p>

      {/* Results */}
      {isLoadingHouseholds ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-10 w-10 rounded-xl shrink-0" />
              </div>
              <Skeleton className="h-3 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">
            {hasFilters ? `No results for "${query}"` : "No households found"}
          </p>
          {hasFilters ? (
            <button onClick={() => setQuery("")} className="text-sm mt-1 text-primary hover:underline">
              Clear search
            </button>
          ) : (
            <p className="text-sm mt-1">Try a different name or address</p>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((h) => (
            <HouseholdCard key={h.id} household={h} />
          ))}
        </div>
      )}
    </div>
  );
}
