"use client";

import { AuthProvider, useAuth } from "@/lib/auth-context";
import { DataProvider } from "@/lib/data-context";
import { LoginScreen } from "@/components/auth/login-screen";
import { OnboardingScreen } from "@/components/auth/onboarding-screen";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "@/components/ui/toaster";
import { InstallPrompt } from "@/components/install-prompt";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { step } = useAuth();
  if (step === "login") return <LoginScreen />;
  if (step === "onboarding") return <OnboardingScreen />;
  return (
    <>
      <InstallPrompt />
      <AppShell>{children}</AppShell>
    </>
  );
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
