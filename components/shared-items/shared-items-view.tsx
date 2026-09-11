"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { Skeleton } from "@/components/ui/skeleton";
import { SHARED_ITEM_CATEGORIES, type SharedItemCategory } from "@/lib/types";
import type { SharedItem, Household } from "@/lib/types";
import { CategoryFilter } from "@/components/shared/category-filter";
import { Input } from "@/components/ui/input";
import { Package, Home, Search, Trees, Hammer, Blocks, Scissors, ChefHat } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const CATEGORY_ICONS: Record<SharedItemCategory, typeof Package> = {
  Yard: Trees,
  "Home Improvement": Hammer,
  Toys: Blocks,
  Craft: Scissors,
  Kitchen: ChefHat,
};

function ItemCard({ item, household }: { item: SharedItem; household: Household }) {
  const CategoryIcon = CATEGORY_ICONS[item.category] ?? Package;
  const [imageFailed, setImageFailed] = useState(false);
  const hasPhoto = item.photos.length > 0 && !imageFailed;
  return (
    <article className="bg-card border border-border rounded-xl p-3 shadow-sm hover:border-primary/30 hover:shadow-md transition-all">
      <div className="flex items-start gap-3">
        {/* Small thumbnail, secondary to the content */}
        <div className="relative w-14 h-14 rounded-lg bg-secondary overflow-hidden shrink-0">
          {hasPhoto ? (
            <Image
              src={item.photos[0]}
              alt=""
              fill
              className="object-cover"
              unoptimized
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <CategoryIcon className="w-6 h-6 text-secondary-foreground/50" />
            </div>
          )}
          {item.photos.length > 1 && (
            <span className="absolute bottom-0.5 right-0.5 bg-black/60 text-white text-[10px] leading-none px-1 py-0.5 rounded-full">
              +{item.photos.length - 1}
            </span>
          )}
        </div>

        {/* Content is the primary focus of the card */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-2 mb-1">
            <h3 className="font-semibold text-foreground text-sm leading-snug text-balance">{item.title}</h3>
            <span className="inline-flex items-center self-start sm:self-auto px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-secondary-foreground shrink-0">
              {item.category}
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
          <Link
            href={`/household/${household.id}`}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors mt-1.5"
          >
            <Home className="w-3 h-3" />
            {household.address}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function SharedItemsView() {
  const { households, isLoadingHouseholds } = useData();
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
      <div className="mb-6 hidden md:block">
        <h1 className="text-2xl font-bold text-foreground">Shared Items</h1>
        <p className="text-muted-foreground mt-1">Things neighbors are lending or giving away</p>
      </div>
      <p className="text-sm text-muted-foreground mb-4 md:hidden">
        Things neighbors are lending or giving away
      </p>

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

      {isLoadingHouseholds ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-3">
              <div className="flex items-start gap-3">
                <Skeleton className="w-14 h-14 rounded-lg shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : allItems.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">{hasFilters ? "No items match your search" : "No shared items yet"}</p>
          {hasFilters && <p className="text-sm mt-1">Try adjusting your search or category</p>}
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {allItems.map(({ item, household }) => (
            <ItemCard key={item.id} item={item} household={household} />
          ))}
        </div>
      )}
    </div>
  );
}
