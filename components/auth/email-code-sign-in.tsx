"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { AuthHeader } from "@/components/auth/auth-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

const PENDING_KEY = "signin-code-pending";
const PENDING_TTL_MS = 10 * 60 * 1000; // matches the server-side code expiry

// iOS suspends/reloads an installed PWA while the user is in Mail, wiping React state.
// Remember that a code is pending so the app reopens on the code-entry screen.
export function readPendingCode(): { email: string } | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const { email, sentAt } = JSON.parse(raw) as { email: string; sentAt: number };
    if (!email || Date.now() - sentAt > PENDING_TTL_MS) {
      localStorage.removeItem(PENDING_KEY);
      return null;
    }
    return { email };
  } catch {
    return null;
  }
}

function writePendingCode(email: string) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ email, sentAt: Date.now() })); } catch {}
}

function clearPendingCode() {
  try { localStorage.removeItem(PENDING_KEY); } catch {}
}

// Email-code sign-in. Works inside an installed iOS PWA because nothing leaves the app origin.
export function EmailCodeSignIn({
  email,
  onEmailChange,
  onBack,
}: {
  email: string;
  onEmailChange: (email: string) => void;
  onBack: () => void;
}) {
  const { sendSignInCode, verifySignInCode } = useAuth();
  const [step, setStep] = useState<"email" | "verify">(() =>
    email && readPendingCode()?.email === email ? "verify" : "email",
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestCode = async () => {
    if (!email) return;
    setLoading(true);
    setError("");
    const ok = await sendSignInCode(email);
    setLoading(false);
    if (!ok) {
      setError("Couldn't send a code. Please try again.");
      return;
    }
    writePendingCode(email);
    setCode("");
    setStep("verify");
  };

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) return;
    setLoading(true);
    setError("");
    const ok = await verifySignInCode(email, code);
    if (ok) clearPendingCode();
    else setError("That code is incorrect or has expired.");
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AuthHeader />

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-foreground">Email me a sign-in code</h2>
          {step === "email" ? (
            <form
              onSubmit={(e) => { e.preventDefault(); void requestCode(); }}
              className="flex flex-col gap-3"
            >
              <div>
                <label htmlFor="code-email" className="block text-sm font-medium text-foreground mb-1.5">
                  Email address
                </label>
                <Input
                  id="code-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => { onEmailChange(e.target.value); setError(""); }}
                  autoFocus
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="h-11 text-base font-medium" disabled={!email || loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Send code
              </Button>
            </form>
          ) : (
            <form onSubmit={submitCode} className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">
                If an account exists for that email, we sent a 6-digit code. It expires in 10 minutes.
              </p>
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-foreground mb-1.5">
                  6-digit code
                </label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="123456"
                  value={code}
                  onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); setError(""); }}
                  autoFocus
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="h-11 text-base font-medium" disabled={code.length !== 6 || loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Verify and sign in
              </Button>
              <button
                type="button"
                onClick={() => void requestCode()}
                disabled={loading}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Resend code
              </button>
            </form>
          )}
          <button
            type="button"
            onClick={() => { clearPendingCode(); onBack(); }}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}
