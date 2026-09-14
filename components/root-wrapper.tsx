"use client";

import { usePathname } from "next/navigation";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { DataProvider } from "@/lib/data-context";
import { LoginScreen } from "@/components/auth/login-screen";
import { OnboardingScreen } from "@/components/auth/onboarding-screen";
import { ForgotPasswordScreen } from "@/components/auth/forgot-password-screen";
import { ResetPasswordScreen } from "@/components/auth/reset-password-screen";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "@/components/ui/toaster";
import { InstallPrompt } from "@/components/install-prompt";

function AuthGate({ children }: { children: React.ReactNode }) {
  const { step } = useAuth();
  const pathname = usePathname();

  if (step === "login") {
    if (pathname === "/forgot-password") return <ForgotPasswordScreen />;
    if (pathname === "/reset-password") return <ResetPasswordScreen />;
    return <LoginScreen />;
  }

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
