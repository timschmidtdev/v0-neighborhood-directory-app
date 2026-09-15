"use client";

import { useEffect, useRef, useState } from "react";
import { Search, SlidersHorizontal, X, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils";

interface SearchFilterHeaderProps<T extends string> {
  title: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterOptions?: readonly T[];
  filterValue?: T | null;
  onFilterChange?: (value: T | null) => void;
}

export function SearchFilterHeader<T extends string>({
  title,
  searchQuery,
  onSearchChange,
  searchPlaceholder,
  filterOptions,
  filterValue = null,
  onFilterChange,
}: SearchFilterHeaderProps<T>) {
  const [searchOpen, setSearchOpen] = useState(!!searchQuery);
  const [inputValue, setInputValue] = useState(searchQuery);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedValue = useDebouncedValue(inputValue, 200);

  useEffect(() => {
    onSearchChange(debouncedValue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const openSearch = () => setSearchOpen(true);

  const closeSearchIfEmpty = () => {
    if (!inputValue) setSearchOpen(false);
  };

  const clearSearch = () => {
    setInputValue("");
    inputRef.current?.focus();
  };

  const hasFilter = !!filterOptions && !!onFilterChange;

  return (
    <div className="flex items-center gap-2 mb-6">
      {searchOpen ? (
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            ref={inputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={closeSearchIfEmpty}
            placeholder={searchPlaceholder}
            className="pl-10 pr-9 h-11"
          />
          {inputValue && (
            <button
              type="button"
              onClick={clearSearch}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <h1 className="flex-1 text-2xl font-bold text-foreground truncate">{title}</h1>
      )}

      {!searchOpen && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Search"
          onClick={openSearch}
          className="shrink-0"
        >
          <Search className="w-4 h-4" />
        </Button>
      )}

      {hasFilter && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant={filterValue ? "secondary" : "ghost"}
              size="icon"
              aria-label="Filter"
              className="shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onFilterChange?.(null)} className="justify-between gap-3">
              All
              {filterValue === null && <Check className="w-4 h-4" />}
            </DropdownMenuItem>
            {filterOptions?.map((option) => (
              <DropdownMenuItem
                key={option}
                onSelect={() => onFilterChange?.(option)}
                className="justify-between gap-3"
              >
                {option}
                {filterValue === option && <Check className="w-4 h-4" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
