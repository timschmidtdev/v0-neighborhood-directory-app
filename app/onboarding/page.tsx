// This page exists solely so invite links (/onboarding?token=...) resolve to a
// real route. RootWrapper handles the auth gate: unauthenticated users see
// LoginScreen, authenticated users without a householdId see OnboardingScreen.
export default function OnboardingPage() {
  return null;
}
