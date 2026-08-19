"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";

// Better Auth session hooks can't run during static prerendering.
// This Client Component wrapper disables SSR for the entire auth+data tree.
// The loading spinner is shown while the JS bundle downloads; the spinner
// inside AuthProvider covers the subsequent session-fetch round-trip.
const RootWrapper = dynamic(
  () => import("@/components/root-wrapper").then((m) => m.RootWrapper),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-muted border-t-primary animate-spin" />
      </div>
    ),
  }
);

export function ClientRootWrapper({ children }: { children: ReactNode }) {
  return <RootWrapper>{children}</RootWrapper>;
}
