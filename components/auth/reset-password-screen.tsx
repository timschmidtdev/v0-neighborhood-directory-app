"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Home, Loader2 } from "lucide-react";

export function ResetPasswordScreen() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  if (!token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-2xl border border-border p-8 shadow-sm text-center space-y-4">
            <p className="text-destructive font-medium">Invalid or expired reset link.</p>
            <Link href="/forgot-password" className="text-sm text-primary hover:underline">
              Request a new one
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    setError("");
    const { error: err } = await authClient.resetPassword({ newPassword: password, token });
    if (err) {
      setError(
        err.message?.includes("INVALID_TOKEN") || err.status === 400
          ? "This link has expired or already been used. Request a new one."
          : "Something went wrong. Please try again."
      );
    } else {
      setDone(true);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <Home className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Directory</h1>
          <p className="text-muted-foreground mt-1">Your neighborhood, connected</p>
        </div>

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-1">Reset password</h2>

          {done ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Your password has been updated. You can now sign in with your new password.
              </p>
              <Link
                href="/"
                className="block text-center h-11 leading-[2.75rem] text-base font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Sign in
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-6">Enter your new password below.</p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">
                    New password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                    autoFocus
                  />
                </div>
                <div>
                  <label htmlFor="confirm" className="block text-sm font-medium text-foreground mb-1.5">
                    Confirm password
                  </label>
                  <Input
                    id="confirm"
                    type="password"
                    placeholder="••••••••"
                    value={confirm}
                    onChange={(e) => { setConfirm(e.target.value); setError(""); }}
                  />
                </div>
                {error && <p className="text-sm text-destructive">{error}</p>}
                <Button
                  type="submit"
                  className="h-11 text-base font-medium mt-1"
                  disabled={!password || !confirm || loading}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Set new password
                </Button>
              </form>
              <div className="text-center mt-4">
                <Link href="/forgot-password" className="text-sm text-muted-foreground hover:text-foreground">
                  Need a new link?
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
