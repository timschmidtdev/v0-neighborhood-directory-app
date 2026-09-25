"use client";

import { useSyncExternalStore } from "react";

// True only when running as an installed iOS PWA (navigator.standalone is an Apple extension).
// Google OAuth leaves the PWA's cookie sandbox and strands users in Safari, so the login screen
// hides Google and promotes the emailed sign-in code there.
export function getIsIosStandalone(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (navigator as { standalone?: boolean }).standalone === true
  );
}

// The value never changes at runtime, so there is nothing to subscribe to.
const subscribe = () => () => {};

// Returns undefined until the client value is known (server render and hydration), so callers
// can render a neutral placeholder instead of guessing and flashing the wrong layout.
export function useIsIosStandalone(): boolean | undefined {
  return useSyncExternalStore<boolean | undefined>(
    subscribe,
    getIsIosStandalone,
    () => undefined,
  );
}
