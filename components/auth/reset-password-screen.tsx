"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { AuthHeader } from "@/components/auth/auth-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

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
          <AuthHeader />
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
    try {
      const { error: err } = await authClient.resetPassword({ newPassword: password, token });
      if (err) {
        setError(
          err.status === 400
            ? "This link has expired or already been used. Request a new one."
            : "Something went wrong. Please try again."
        );
      } else {
        setDone(true);
      }
    } catch (err) {
      console.error("resetPassword threw unexpectedly:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AuthHeader />

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-foreground mb-1">Reset password</h2>

          {done ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Your password has been updated. You can now sign in with your new password.
              </p>
              <Button asChild className="w-full h-11 text-base font-medium">
                <Link href="/">Sign in</Link>
              </Button>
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
                    onChange={(e) => { setPassword(e.target.value); if (error === "Passwords don't match.") setError(""); }}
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
                    onChange={(e) => { setConfirm(e.target.value); if (e.target.value === password) setError(""); }}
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
