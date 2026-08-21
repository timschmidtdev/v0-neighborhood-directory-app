"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { HouseholdCard } from "./household-card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export function DirectoryView() {
  const { households } = useData();
  const [query, setQuery] = useState("");

  const filtered = households.filter((h) => {
    const q = query.toLowerCase();
    if (!q) return true;
    const familyNames = h.people.map((p) => p.name.toLowerCase()).join(" ");
    return (
      familyNames.includes(q) ||
      h.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6 hidden md:block">
        <h1 className="text-2xl font-bold text-foreground">Neighborhood Directory</h1>
        <p className="text-muted-foreground mt-1">
          {households.length} households in Rustic Lodge
        </p>
      </div>
      <p className="text-sm text-muted-foreground mb-4 md:hidden">
        {households.length} households in Rustic Lodge
      </p>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or street address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No households found</p>
          <p className="text-sm mt-1">Try a different name or address</p>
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
