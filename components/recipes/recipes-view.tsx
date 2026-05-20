"use client";

import { useState } from "react";
import { useData } from "@/lib/data-context";
import { RECIPE_CATEGORIES, type RecipeCategory } from "@/lib/types";
import type { Recipe, Household } from "@/lib/types";
import { CategoryFilter } from "@/components/shared/category-filter";
import { ChefHat, Home, List } from "lucide-react";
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
  const { households } = useData();
  const [category, setCategory] = useState<RecipeCategory | null>(null);

  const allRecipes = households.flatMap((h) =>
    h.recipes.map((recipe) => ({ recipe, household: h }))
  ).filter(({ recipe }) => !category || recipe.category === category);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Recipes</h1>
        <p className="text-muted-foreground mt-1">Dishes and drinks shared by your neighbors</p>
      </div>

      <div className="mb-6">
        <CategoryFilter
          categories={RECIPE_CATEGORIES}
          selected={category}
          onSelect={setCategory}
        />
      </div>

      {allRecipes.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ChefHat className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="font-medium">No recipes in this category</p>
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
