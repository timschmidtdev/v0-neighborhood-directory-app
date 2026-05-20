"use client";

import { cn } from "@/lib/utils";

interface CategoryFilterProps<T extends string> {
  categories: readonly T[];
  selected: T | null;
  onSelect: (cat: T | null) => void;
}

export function CategoryFilter<T extends string>({ categories, selected, onSelect }: CategoryFilterProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect(null)}
        className={cn(
          "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
          selected === null
            ? "bg-primary text-primary-foreground"
            : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
        )}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(selected === cat ? null : cat)}
          className={cn(
            "px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors",
            selected === cat
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-secondary/70"
          )}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
