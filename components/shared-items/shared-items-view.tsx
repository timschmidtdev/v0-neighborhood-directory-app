"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { SHARED_ITEM_CATEGORIES, type SharedItemCategory } from "@/lib/types";
import type { SharedItem, Household } from "@/lib/types";
import { CategoryFilter } from "@/components/shared/category-filter";
import { Input } from "@/components/ui/input";
import { Package, Home, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

function ItemCard({ item, household }: { item: SharedItem; household: Household }) {
  const [imgIdx, setImgIdx] = useState(0);
  return (
    <article className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      {/* Photo gallery */}
      {item.photos.length > 0 ? (
        <div className="relative aspect-video bg-muted">
          <Image
            src={item.photos[imgIdx]}
            alt={item.title}
            fill
            className="object-cover"
            unoptimized
          />
          {item.photos.length > 1 && (
            <div className="absolute bottom-2 right-2 flex gap-1">
              {item.photos.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setImgIdx(i)}
                  className={cn("w-2 h-2 rounded-full transition-colors", i === imgIdx ? "bg-white" : "bg-white/50")}
                  aria-label={`View photo ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="aspect-video bg-muted flex items-center justify-center">
          <Package className="w-10 h-10 text-muted-foreground/30" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-foreground">{item.title}</h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground shrink-0">
            {item.category}
          </span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">{item.description}</p>
        <Link
          href={`/household/${household.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          {household.address}
        </Link>
      </div>
    </article>
  );
}

export function SharedItemsView() {
  const { households } = useData();
  const [category, setCategory] = useState<SharedItemCategory | null>(null);
  const [query, setQuery] = useState("");

  const allItems = households.flatMap((h) =>
    h.sharedItems.map((item) => ({ item, household: h }))
  ).filter(({ item, household }) => {
    if (category && item.category !== category) return false;
    if (query) {
      const q = query.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        household.address.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const hasFilters = !!category || !!query;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Shared Items</h1>
        <p className="text-muted-foreground mt-1">Things neighbors are lending or giving away</p>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by title, description, or address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      <div className="mb-6">
        <CategoryFilter
          categories={SHARED_ITEM_CATEGORIES}
          selected={category}
          onSelect={setCategory}
        />
      </div>

      {allItems.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">{hasFilters ? "No items match your search" : "No shared items yet"}</p>
          {hasFilters && <p className="text-sm mt-1">Try adjusting your search or category</p>}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allItems.map(({ item, household }) => (
            <ItemCard key={item.id} item={item} household={household} />
          ))}
        </div>
      )}
    </div>
  );
}
