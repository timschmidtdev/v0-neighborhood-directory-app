"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Home } from "lucide-react";

export function InviteScreen() {
  const { validateInviteCode } = useAuth();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInviteCode(code.trim())) {
      setError("That invite code isn't valid. Please check with your neighborhood admin.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Home className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Rustic Lodge</h1>
          <p className="text-muted-foreground mt-1">Your neighborhood, connected</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-1">Welcome, neighbor!</h2>
          <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
            This is a private neighborhood directory. Please enter your invite code to get started.
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label htmlFor="invite-code" className="block text-sm font-medium text-foreground mb-1.5">
                Invite Code
              </label>
              <Input
                id="invite-code"
                placeholder="e.g. RUSTIC2026"
                value={code}
                onChange={(e) => { setCode(e.target.value); setError(""); }}
                className="uppercase tracking-widest text-center text-lg h-12"
                autoFocus
              />
              {error && (
                <p className="mt-2 text-sm text-destructive">{error}</p>
              )}
            </div>
            <Button type="submit" className="h-11 text-base font-medium" disabled={!code.trim()}>
              Continue
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Don&apos;t have a code? Reach out to your neighborhood admin.
          </p>
        </div>
      </div>
    </div>
  );
}
