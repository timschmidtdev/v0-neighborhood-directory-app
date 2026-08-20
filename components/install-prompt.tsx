"use client";

import { X } from "lucide-react";
import { useInstallPrompt } from "@/hooks/use-install-prompt";

export function InstallPrompt() {
  const { show, isIosDevice, hasNativePrompt, onAddToHomeScreen, onDismiss } = useInstallPrompt();

  if (!show) return null;

  const isIosOnly = isIosDevice && !hasNativePrompt;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center gap-3 px-4 py-3 bg-card border-b border-border shadow-sm">
      <div className="w-1 self-stretch rounded-full bg-primary flex-shrink-0" aria-hidden />
      <p className="flex-1 text-sm text-foreground leading-snug">
        {isIosOnly ? (
          <>
            Tap <strong className="font-semibold">Share ⬆︎</strong>, then{" "}
            <strong className="font-semibold">Add to Home Screen</strong> to keep Directory one tap
            away.
          </>
        ) : (
          <>Add Directory to your home screen so it&rsquo;s one tap away.</>
        )}
      </p>
      {hasNativePrompt && (
        <button
          type="button"
          onClick={onAddToHomeScreen}
          className="flex-shrink-0 text-sm font-semibold text-primary hover:opacity-80 transition-opacity px-2 py-1"
        >
          Add
        </button>
      )}
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss install prompt"
        className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
