import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { baUsers, baSessions, baAccounts, baVerifications } from "@/db/schema";
import { emailOTP } from "better-auth/plugins";
import { waitUntil } from "@vercel/functions";
import { SIGN_IN_CODE_TTL_SECONDS } from "@/lib/sign-in-code";
import { sendPasswordResetEmail, sendSignInCodeEmail } from "@/lib/email";

const staticTrustedOrigins = [
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  "https://yayneighbors.app",
  "https://yayneighbors.com",
  "https://www.yayneighbors.com",
];

// Matches any Vercel preview URL for this project + team (any branch/hash).
const V0_PREVIEW_ORIGIN_PATTERN =
  /^https:\/\/v0-neighborhood-directory-app-git-.+-craft-camp\.vercel\.app$/;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: baUsers,
      session: baSessions,
      account: baAccounts,
      verification: baVerifications,
    },
  }),

  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      try {
        await sendPasswordResetEmail(user.email, url);
      } catch (err) {
        console.error("Password reset email failed:", err);
        throw err;
      }
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },

  plugins: [
    // Code-based sign-in for existing accounts. Works inside an installed iOS PWA because
    // nothing leaves the app origin (Google OAuth redirects escape into Safari's cookie jar).
    emailOTP({
      otpLength: 6,
      expiresIn: SIGN_IN_CODE_TTL_SECONDS,
      allowedAttempts: 3,
      disableSignUp: true,
      sendVerificationOTP: async ({ email, otp, type }) => {
        if (type !== "sign-in") return;
        await sendSignInCodeEmail(email, otp);
      },
    }),
  ],

  // Expose householdId and isAdmin on the session user object
  user: {
    additionalFields: {
      householdId: {
        type: "string",
        nullable: true,
        defaultValue: null,
        input: false,
      },
      isAdmin: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
    },
  },

  // Send emails after the response so registered and unknown addresses respond equally fast
  // (otherwise latency reveals which emails have accounts).
  advanced: {
    backgroundTasks: { handler: waitUntil },
  },

  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-in-production",
  trustedOrigins: async (request) => {
    const origin = request?.headers.get("origin") ?? "";
    if (
      process.env.VERCEL_ENV !== "production" &&
      V0_PREVIEW_ORIGIN_PATTERN.test(origin)
    ) {
      return [...staticTrustedOrigins, origin];
    }
    return staticTrustedOrigins;
  },
});
