"use client";

import { AuthProvider, useAuth } from "@/lib/auth-context";
import { DataProvider } from "@/lib/data-context";
import { InviteScreen } from "@/components/auth/invite-screen";
import { LoginScreen } from "@/components/auth/login-screen";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "@/components/ui/toaster";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { step } = useAuth();
  if (step === "invite") return <InviteScreen />;
  if (step === "login") return <LoginScreen />;
  return <AppShell>{children}</AppShell>;
}

export function RootWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <DataProvider>
        <AuthGate>{children}</AuthGate>
        <Toaster />
      </DataProvider>
    </AuthProvider>
  );
}
