"use client";

import { useMemo, useState } from "react";
import { useData } from "@/lib/data-context";
import { HouseholdCard } from "./household-card";
import { ExportButton } from "./export-button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search } from "lucide-react";
import { SearchFilterHeader } from "@/components/shared/search-filter-header";
import { sortHouseholds } from "@/lib/sort";

export function DirectoryView() {
  const { households, isLoadingHouseholds } = useData();
  const [query, setQuery] = useState("");

  const sorted = useMemo(() => sortHouseholds(households), [households]);
  const filtered = sorted.filter((h) => {
    const q = query.toLowerCase();
    if (!q) return true;
    const familyNames = h.people.map((p) => p.name.toLowerCase()).join(" ");
    return familyNames.includes(q) || h.address.toLowerCase().includes(q);
  });

  const hasQuery = !!query;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <SearchFilterHeader
        title="Neighborhood Directory"
        searchPlaceholder="Search households..."
        onSearch={setQuery}
        actions={<ExportButton />}
      />

      <p className="text-sm text-muted-foreground mb-6 md:-mt-2">
        {households.length} household{households.length !== 1 ? "s" : ""} in Rustic Lodge
      </p>

      {isLoadingHouseholds ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-3 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
          {hasQuery ? (
            <>
              <p className="font-medium">No households match &ldquo;{query}&rdquo;</p>
              <p className="text-sm mt-1">Try a different name or address</p>
            </>
          ) : (
            <p className="font-medium">No households yet</p>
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
