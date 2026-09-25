// Lifetime of an emailed sign-in code. Shared by the server (emailOTP expiresIn) and the client
// (how long to resume the code-entry screen) so the two can't drift apart.
export const SIGN_IN_CODE_TTL_SECONDS = 600;

const PENDING_KEY = "signin-code-pending";

// iOS suspends/reloads an installed PWA while the user is in Mail, wiping React state.
// Remember that a code is pending so the app reopens on the code-entry screen.
export function readPendingCode(): { email: string } | null {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const { email, sentAt } = JSON.parse(raw) as { email: string; sentAt: number };
    if (!email || Date.now() - sentAt > SIGN_IN_CODE_TTL_SECONDS * 1000) {
      localStorage.removeItem(PENDING_KEY);
      return null;
    }
    return { email };
  } catch {
    return null;
  }
}

export function writePendingCode(email: string) {
  try { localStorage.setItem(PENDING_KEY, JSON.stringify({ email, sentAt: Date.now() })); } catch {}
}

export function clearPendingCode() {
  try { localStorage.removeItem(PENDING_KEY); } catch {}
}
