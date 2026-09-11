"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { Skeleton } from "@/components/ui/skeleton";
import { RECIPE_CATEGORIES, type RecipeCategory } from "@/lib/types";
import type { Recipe, Household } from "@/lib/types";
import { CategoryFilter } from "@/components/shared/category-filter";
import { Input } from "@/components/ui/input";
import { ChefHat, Home, List, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

function RecipeCard({ recipe, household }: { recipe: Recipe; household: Household }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <article className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      {recipe.photo && (
        <div className="relative aspect-video bg-muted">
          <Image
            src={recipe.photo}
            alt={recipe.title}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-foreground">{recipe.title}</h3>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground shrink-0">
            {recipe.category}
          </span>
        </div>
        <Link
          href={`/household/${household.id}`}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors mb-3"
        >
          <Home className="w-3.5 h-3.5" />
          {household.address}
        </Link>

        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between text-sm text-primary font-medium hover:text-primary/80 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <List className="w-4 h-4" />
            {expanded ? "Hide recipe" : "View recipe"}
          </span>
          <span>{expanded ? "▲" : "▼"}</span>
        </button>

        {expanded && (
          <div className="mt-4 pt-4 border-t border-border space-y-3">
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Ingredients</h4>
              <ul className="list-disc list-inside space-y-1">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="text-sm text-foreground">{ing}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Instructions</h4>
              <p className="text-sm text-foreground leading-relaxed">{recipe.instructions}</p>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

export function RecipesView() {
  const { households, isLoadingHouseholds } = useData();
  const [category, setCategory] = useState<RecipeCategory | null>(null);
  const [query, setQuery] = useState("");

  const allRecipes = households.flatMap((h) =>
    h.recipes.map((recipe) => ({ recipe, household: h }))
  ).filter(({ recipe }) => {
    if (category && recipe.category !== category) return false;
    if (query) {
      const q = query.toLowerCase();
      return (
        recipe.title.toLowerCase().includes(q) ||
        recipe.ingredients.some((ing) => ing.toLowerCase().includes(q)) ||
        recipe.instructions.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const hasFilters = !!category || !!query;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6 hidden md:block">
        <h1 className="text-2xl font-bold text-foreground">Recipes</h1>
        <p className="text-muted-foreground mt-1">Dishes and drinks shared by your neighbors</p>
      </div>
      <p className="text-sm text-muted-foreground mb-4 md:hidden">
        Dishes and drinks shared by your neighbors
      </p>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by title or ingredient..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 h-11"
        />
      </div>

      <div className="mb-6">
        <CategoryFilter
          categories={RECIPE_CATEGORIES}
          selected={category}
          onSelect={setCategory}
        />
      </div>

      {isLoadingHouseholds ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
              <Skeleton className="h-40 w-full rounded-none" />
              <div className="p-5 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="h-3 w-1/2 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : allRecipes.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ChefHat className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">{hasFilters ? "No recipes match your search" : "No recipes yet"}</p>
          {hasFilters && <p className="text-sm mt-1">Try adjusting your search or category</p>}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {allRecipes.map(({ recipe, household }) => (
            <RecipeCard key={recipe.id} recipe={recipe} household={household} />
          ))}
        </div>
      )}
    </div>
  );
}
