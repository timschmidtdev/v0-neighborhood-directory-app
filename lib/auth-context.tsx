"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type { User, PendingSignup } from "./types";
import { MOCK_PENDING_SIGNUPS, VALID_INVITE_CODES } from "./mock-data";

export type AuthStep = "invite" | "login" | "authenticated";

interface AuthContextValue {
  step: AuthStep;
  user: User | null;
  pendingSignups: PendingSignup[];
  validateInviteCode: (code: string) => boolean;
  loginWithEmail: (email: string, password: string) => boolean;
  loginWithGoogle: () => void;
  logout: () => void;
  approveSignup: (id: string) => void;
  rejectSignup: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const MOCK_USER: User = {
  id: "u1",
  name: "Jordan Park",
  email: "jordan@willow15.com",
  householdId: "h5",
  isAdmin: true,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [step, setStep] = useState<AuthStep>("invite");
  const [user, setUser] = useState<User | null>(null);
  const [pendingSignups, setPendingSignups] = useState<PendingSignup[]>(MOCK_PENDING_SIGNUPS);

  const validateInviteCode = useCallback((code: string) => {
    const valid = VALID_INVITE_CODES.includes(code.toUpperCase() as typeof VALID_INVITE_CODES[number]);
    if (valid) setStep("login");
    return valid;
  }, []);

  const loginWithEmail = useCallback((email: string, _password: string) => {
    // Mock: any email/password combo works after invite code
    void email;
    setUser(MOCK_USER);
    setStep("authenticated");
    return true;
  }, []);

  const loginWithGoogle = useCallback(() => {
    setUser(MOCK_USER);
    setStep("authenticated");
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    setStep("invite");
  }, []);

  const approveSignup = useCallback((id: string) => {
    setPendingSignups((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "approved" } : s))
    );
  }, []);

  const rejectSignup = useCallback((id: string) => {
    setPendingSignups((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "rejected" } : s))
    );
  }, []);

  return (
    <AuthContext.Provider
      value={{ step, user, pendingSignups, validateInviteCode, loginWithEmail, loginWithGoogle, logout, approveSignup, rejectSignup }}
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
