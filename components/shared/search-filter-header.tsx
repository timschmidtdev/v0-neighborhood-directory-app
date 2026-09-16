"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X, SlidersHorizontal, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDebounce } from "@/hooks/use-debounce";
import { cn } from "@/lib/utils";

interface SearchFilterHeaderProps<T extends string> {
  title: string;
  searchPlaceholder?: string;
  onSearch: (query: string) => void;
  filterOptions?: readonly T[];
  activeFilter?: T | null;
  onFilterChange?: (filter: T | null) => void;
  actions?: React.ReactNode;
}

export function SearchFilterHeader<T extends string>({
  title,
  searchPlaceholder = "Search...",
  onSearch,
  filterOptions,
  activeFilter,
  onFilterChange,
  actions,
}: SearchFilterHeaderProps<T>) {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;

  const debounced = useDebounce(inputValue, 200);

  // Skip the initial mount fire — only call onSearch when the user actually types
  const isMounted = useRef(false);
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    onSearchRef.current(debounced);
  }, [debounced]);

  function openSearch() {
    setIsSearchExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function clearSearch() {
    setInputValue("");
    inputRef.current?.focus();
  }

  function collapseIfEmpty() {
    if (!inputValue) {
      setIsSearchExpanded(false);
    }
  }

  const hasFilterOptions = filterOptions && filterOptions.length > 0;

  return (
    <div className="flex items-center gap-2 mb-6 min-h-[44px]">
      {/* Title — desktop only, hidden when search is expanded */}
      {!isSearchExpanded && (
        <h1 className="hidden md:block text-2xl font-bold text-foreground flex-1 truncate">
          {title}
        </h1>
      )}

      {/* Spacer on mobile when search is not expanded */}
      {!isSearchExpanded && <div className="flex-1 md:hidden" />}

      {/* Expanded search input */}
      {isSearchExpanded && (
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            ref={inputRef}
            placeholder={searchPlaceholder}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={collapseIfEmpty}
            className="pl-10 pr-10 h-11"
          />
          {inputValue && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Search icon button — shown when search is not expanded */}
      {!isSearchExpanded && (
        <Button
          variant="ghost"
          size="icon"
          onClick={openSearch}
          className="shrink-0"
          aria-label="Open search"
        >
          <Search className="w-4 h-4" />
        </Button>
      )}

      {/* Filter dropdown */}
      {hasFilterOptions && onFilterChange && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              onMouseDown={(e) => e.preventDefault()}
              className={cn("shrink-0", activeFilter && "text-primary")}
              aria-label="Filter"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[180px]">
            <DropdownMenuItem
              onClick={() => onFilterChange(null)}
              className="flex items-center justify-between gap-4"
            >
              All
              {!activeFilter && <Check className="w-4 h-4 text-primary shrink-0" />}
            </DropdownMenuItem>
            {filterOptions.map((opt) => (
              <DropdownMenuItem
                key={opt}
                onClick={() => onFilterChange(activeFilter === opt ? null : opt)}
                className="flex items-center justify-between gap-4"
              >
                {opt}
                {activeFilter === opt && (
                  <Check className="w-4 h-4 text-primary shrink-0" />
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Actions slot — always rightmost so e.g. ExportButton stays in a fixed position */}
      {actions}
    </div>
  );
}
