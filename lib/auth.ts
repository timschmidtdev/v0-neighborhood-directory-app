import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { baUsers, baSessions, baAccounts, baVerifications } from "@/db/schema";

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
    // Disable open registration — new users must arrive via an invite link.
    // The claimInvite server action handles account-linked household assignment
    // after the account exists. Google OAuth new users are also gated at the
    // onboarding screen where a valid invite token is required.
    disableSignUp: true,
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
  trustedOrigins: [process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"],
});
