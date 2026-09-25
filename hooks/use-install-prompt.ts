"use client";

import { useState, useEffect, useRef } from "react";
import { getIsIosStandalone } from "@/hooks/use-is-ios-standalone";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const KEYS = {
  visitDates: "rl-visit-dates",
  dismissed: "rl-prompt-dismissed",
  installed: "rl-prompt-installed",
} as const;

const MIN_VISIT_DAYS = 3;
const DISMISS_COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function recordVisit(): string[] {
  const stored = localStorage.getItem(KEYS.visitDates);
  const parsed = stored ? JSON.parse(stored) : null;
  const dates: string[] = Array.isArray(parsed) ? parsed : [];
  const today = todayString();
  if (!dates.includes(today)) {
    dates.push(today);
    if (dates.length > 30) dates.splice(0, dates.length - 30);
    localStorage.setItem(KEYS.visitDates, JSON.stringify(dates));
  }
  return dates;
}

function computeShouldShow(dates: string[]): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches || getIsIosStandalone()) {
    return false;
  }
  if (localStorage.getItem(KEYS.installed)) return false;

  const dismissed = localStorage.getItem(KEYS.dismissed);
  if (dismissed) {
    const ts = new Date(dismissed).getTime();
    // Guard against NaN (corrupted value) — a failed parse would bypass the cooldown silently
    if (!isNaN(ts) && Date.now() - ts < DISMISS_COOLDOWN_MS) return false;
  }

  return dates.length >= MIN_VISIT_DAYS;
}

function detectIos(): boolean {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    // iPadOS 13+ uses a macOS UA string by default; maxTouchPoints > 1 distinguishes it from a real Mac
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
  );
}

export function useInstallPrompt() {
  const [show, setShow] = useState(false);
  const [hasNativePrompt, setHasNativePrompt] = useState(false);
  // iOS Safari: navigator.standalone exists, beforeinstallprompt does not
  const [isIosDevice, setIsIosDevice] = useState(false);
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const dates = recordVisit();
    const isIos = detectIos();
    setIsIosDevice(isIos);

    // iOS has no beforeinstallprompt — show based on visit count alone.
    // Non-iOS: wait for the event so the Add button is ready when the banner first appears.
    if (isIos && computeShouldShow(dates)) {
      setShow(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPrompt.current = e as BeforeInstallPromptEvent;
      setHasNativePrompt(true);
      if (computeShouldShow(dates)) setShow(true);
    };

    const onInstalled = () => {
      localStorage.setItem(KEYS.installed, "1");
      setShow(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const onAddToHomeScreen = async () => {
    const p = deferredPrompt.current;
    if (!p) return;
    try {
      await p.prompt();
      const { outcome } = await p.userChoice;
      if (outcome === "accepted") {
        localStorage.setItem(KEYS.installed, "1");
      } else {
        // Native dialog dismissed — apply cooldown so banner doesn't reappear next visit
        localStorage.setItem(KEYS.dismissed, new Date().toISOString());
      }
    } finally {
      // Always clean up — prompt() can throw (e.g. NotAllowedError), and without finally the ref and state would be stuck
      deferredPrompt.current = null;
      setHasNativePrompt(false);
      setShow(false);
    }
  };

  const onDismiss = () => {
    localStorage.setItem(KEYS.dismissed, new Date().toISOString());
    setShow(false);
  };

  return { show, isIosDevice, hasNativePrompt, onAddToHomeScreen, onDismiss };
}
