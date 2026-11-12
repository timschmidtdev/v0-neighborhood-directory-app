"use client";

import React, { createContext, useContext, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { authClient, useSession, signIn, signOut, signUp } from "@/lib/auth-client";
import type { User } from "./types";

export type AuthStep = "login" | "onboarding" | "authenticated";

interface AuthContextValue {
  step: AuthStep;
  user: User | null;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  sendSignInCode: (email: string) => Promise<boolean>;
  verifySignInCode: (email: string, otp: string) => Promise<boolean>;
  logout: () => void;
  // Stubs — admin-view.tsx was rewritten in 6c.1 and no longer uses these
  pendingSignups: never[];
  approveSignup: (id: string) => void;
  rejectSignup: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();

  const user: User | null = useMemo(() => {
    if (!session?.user) return null;
    const su = session.user as typeof session.user & {
      householdId?: string | null;
      isAdmin?: boolean;
    };
    return {
      id: su.id,
      name: su.name,
      email: su.email,
      householdId: su.householdId ?? "",
      isAdmin: su.isAdmin ?? false,
    };
  }, [session]);

  const step: AuthStep = useMemo(() => {
    if (!session?.user) return "login";
    const su = session.user as typeof session.user & { householdId?: string | null };
    if (!su.householdId) return "onboarding";
    return "authenticated";
  }, [session]);

  // Async so the login form can show a real error on wrong credentials.
  const loginWithEmail = async (email: string, password: string): Promise<boolean> => {
    try {
      const result = await signIn.email({ email, password });
      return !result.error;
    } catch {
      return false;
    }
  };

  const signUpWithEmail = async (name: string, email: string, password: string): Promise<boolean> => {
    try {
      const result = await signUp.email({ name, email, password });
      return !result.error;
    } catch {
      return false;
    }
  };

  const sendSignInCode = async (email: string): Promise<boolean> => {
    try {
      const result = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
      return !result.error;
    } catch {
      return false;
    }
  };

  const verifySignInCode = async (email: string, otp: string): Promise<boolean> => {
    try {
      const result = await signIn.emailOtp({ email, otp });
      return !result.error;
    } catch {
      return false;
    }
  };

  // iOS PWA: OAuth redirects escape the WebApp container into Safari (breaking the session); popup also blocked.
  // Resolves true once the redirect to Google is underway, false if it could not start.
  const loginWithGoogle = async (): Promise<boolean> => {
    const callbackURL = typeof window !== "undefined" ? window.location.href : "/";
    try {
      const result = await signIn.social({ provider: "google", callbackURL });
      // Only report success if Better Auth actually returned a URL to redirect to.
      return !result?.error && !!result?.data?.url;
    } catch {
      return false;
    }
  };

  const logout = () => {
    void signOut({ fetchOptions: { onSuccess: () => { window.location.href = "/"; } } });
  };

  // Show a spinner while the session is loading instead of blank screen
  if (isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        step,
        user,
        loginWithEmail,
        signUpWithEmail,
        loginWithGoogle,
        sendSignInCode,
        verifySignInCode,
        logout,
        pendingSignups: [],
        approveSignup: () => {},
        rejectSignup: () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
