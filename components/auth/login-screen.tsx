"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useIsIosStandalone } from "@/hooks/use-is-ios-standalone";
import { AuthHeader } from "@/components/auth/auth-header";
import { EmailCodeSignIn } from "@/components/auth/email-code-sign-in";
import { readPendingCode } from "@/lib/sign-in-code";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Loader2 } from "lucide-react";

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  );
}

export function LoginScreen() {
  const { loginWithEmail, signUpWithEmail, loginWithGoogle } = useAuth();
  const isIosStandalone = useIsIosStandalone();
  const searchParams = useSearchParams();
  const hasInvite = !!searchParams.get("token");
  const [mode, setMode] = useState<"signin" | "signup">(hasInvite ? "signup" : "signin");
  const [name, setName] = useState("");
  // Resume the code screen if the PWA was reloaded while the user fetched their code from Mail.
  const [pending] = useState(readPendingCode);
  const [email, setEmail] = useState(pending?.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [useCode, setUseCode] = useState(!!pending);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const googleInFlight = useRef(false); // sync guard: state updates lag behind rapid double clicks

  const clearError = () => setError("");

  // Single place that updates both the sync guard and the rendered flag.
  const setGoogleBusy = (busy: boolean) => {
    googleInFlight.current = busy;
    setGoogleLoading(busy);
  };

  // Pressing Back from Google can restore this page from bfcache with the spinner still on.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        googleInFlight.current = false;
        setGoogleLoading(false);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const handleGoogle = async () => {
    if (googleInFlight.current) return;
    setGoogleError("");
    setGoogleBusy(true);
    const ok = await loginWithGoogle();
    // On success the browser is navigating to Google; keep the spinner until the page unloads.
    if (!ok) {
      setGoogleBusy(false);
      setGoogleError("Couldn't start Google sign-in. Please try again.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (mode === "signup" && !name)) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    const ok = mode === "signin"
      ? await loginWithEmail(email, password)
      : await signUpWithEmail(name, email, password);
    if (!ok) setError(mode === "signin" ? "Invalid credentials." : "Could not create account — an account with that email may already exist. Try signing in instead.");
    setLoading(false);
  };

  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setError("");
  };

  if (useCode) {
    return <EmailCodeSignIn email={email} onEmailChange={setEmail} onBack={() => setUseCode(false)} />;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <AuthHeader />

        <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
          <div className="flex rounded-lg bg-muted p-1 mb-6">
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-colors ${mode === "signin" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className={`flex-1 text-sm font-medium py-1.5 rounded-md transition-colors ${mode === "signup" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              Create Account
            </button>
          </div>

          {/* Auth options: detection is client-only, so hold the slot until it is known. */}
          {isIosStandalone === undefined && (
            <div aria-hidden="true">
              <div className="h-11 mb-4" />
              <div className="h-4 my-4" />
            </div>
          )}

          {/* Installed iOS PWA: Google is hidden (see use-is-ios-standalone.ts); the emailed code leads. */}
          {isIosStandalone === true && mode === "signin" && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 text-base font-medium mb-4"
                onClick={() => { setError(""); setUseCode(true); }}
              >
                Email me a sign-in code
              </Button>

              <div className="relative flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">or use password</span>
                <div className="flex-1 h-px bg-border" />
              </div>
            </>
          )}

          {isIosStandalone === false && (
            <>
              <Button
                type="button"
                variant="outline"
                className="w-full h-11 text-base font-medium mb-4"
                onClick={handleGoogle}
                disabled={googleLoading || loading}
                aria-busy={googleLoading}
              >
                {googleLoading ? <Spinner className="size-5 mr-2" /> : <GoogleIcon />}
                {googleLoading ? "Redirecting to Google…" : "Continue with Google"}
              </Button>
              {googleError && (
                <p role="alert" className="text-sm text-destructive -mt-2 mb-4">{googleError}</p>
              )}

              <div className="relative flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-xs text-muted-foreground">or use email</span>
                <div className="flex-1 h-px bg-border" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === "signup" && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                  Full name
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Jane Smith"
                  value={name}
                  onChange={(e) => { setName(e.target.value); clearError(); }}
                  autoFocus
                />
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                Email address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); clearError(); }}
                autoFocus={mode === "signin"}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="text-sm font-medium text-foreground">
                  Password
                </label>
                {mode === "signin" && (
                  <Link href="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground">
                    Forgot password?
                  </Link>
                )}
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearError(); }}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              className="h-11 text-base font-medium mt-1"
              disabled={!email || !password || (mode === "signup" && !name) || loading || googleLoading}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {mode === "signin" ? "Sign In" : "Create Account"}
            </Button>
          </form>

          {mode === "signin" && isIosStandalone !== true && (
            <button
              type="button"
              onClick={() => { setError(""); setUseCode(true); }}
              disabled={loading || googleLoading}
              className="block mx-auto mt-4 text-sm text-primary hover:underline disabled:opacity-50 disabled:pointer-events-none"
            >
              Email me a sign-in code instead
            </button>
          )}
          {isIosStandalone === true && mode === "signup" && (
            <p className="text-center text-xs text-muted-foreground mt-4">
              Signed up with Google? Sign in with an emailed code from the Sign In tab &mdash; no password needed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
