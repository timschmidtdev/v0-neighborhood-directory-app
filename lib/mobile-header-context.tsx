"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface MobileHeaderContextValue {
  /** DOM node inside the mobile top bar that page headers portal their controls into. */
  container: HTMLDivElement | null;
  setContainer: (el: HTMLDivElement | null) => void;
  /** Whether a page header's search input is currently expanded on mobile. */
  isSearchExpanded: boolean;
  setIsSearchExpanded: (expanded: boolean) => void;
}

const MobileHeaderContext = createContext<MobileHeaderContextValue | null>(null);

export function MobileHeaderProvider({ children }: { children: ReactNode }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  return (
    <MobileHeaderContext.Provider
      value={{ container, setContainer, isSearchExpanded, setIsSearchExpanded }}
    >
      {children}
    </MobileHeaderContext.Provider>
  );
}

/** Returns null when rendered outside a MobileHeaderProvider (e.g. auth screens). */
export function useMobileHeader() {
  return useContext(MobileHeaderContext);
}
