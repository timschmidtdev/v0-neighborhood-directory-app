import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { baUsers, baSessions, baAccounts, baVerifications } from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/email";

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

  baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET || "dev-secret-change-in-production",
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000", "https://yayneighbors.app", "https://yayneighbors.com", "https://www.yayneighbors.com"],
});
