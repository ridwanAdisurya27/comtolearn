import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client, clientPromise, db } from "./mongodb";
import { haveIBeenPwned } from "better-auth/plugins";
import { checkPassword } from "./password-policy";
// add this import at the top of auth.ts
import { createEmptyProfile } from "@/lib/models/user-profile";

export const isMock = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

const ALLOWED_SUFFIX = "@student.its.ac.id";

export const mockUser = {
  id: "mock-user-1",
  name: "Andra Seto",
  email: "andra@student.its.ac.id",
  emailVerified: true,
  createdAt: new Date(),
  updatedAt: new Date(),
};

export const mockSession = {
  id: "mock-session-1",
  userId: "mock-user-1",
  expiresAt: new Date(Date.now() + 86400000 * 30),
  token: "mock-session-token",
  createdAt: new Date(),
  updatedAt: new Date(),
};

if (!isMock) {
  await clientPromise;
}

const realAuth = !isMock
  ? betterAuth({
      database: mongodbAdapter(db, { client }),
      trustedOrigins: [
        "http://localhost:3000",
        "https://*.vercel.app",
        ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
      ],
      emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        requireEmailVerification: false,
      },
      emailVerification: {
        sendOnSignUp: true,
        autoSignInAfterVerification: true,
        sendVerificationEmail: async ({ user, url }) => {
          // Send `url` to user.email with Resend, Nodemailer, etc.
          console.log("Verify link for", user.email, url);
        },
      },
      hooks: {
        before: createAuthMiddleware(async (ctx) => {
          const guarded = ["/sign-up/email", "/change-password", "/reset-password"];
          if (!guarded.includes(ctx.path)) return;

          const password = ctx.body?.password ?? ctx.body?.newPassword;
          const problems = checkPassword(String(password ?? ""), {
            email: ctx.body?.email,
            name: ctx.body?.name,
          });

          if (problems.length > 0) {
            throw new APIError("BAD_REQUEST", { message: problems[0] });
          }
        }),
      },
      plugins: [haveIBeenPwned(), nextCookies()],
      databaseHooks: {
        user: {
          create: {
            before: async (user) => {
              if (!user.email.toLowerCase().endsWith(ALLOWED_SUFFIX)) {
                throw new APIError("BAD_REQUEST", {
                  message: "Use your ITS student email (@student.its.ac.id).",
                });
              }
              return {
                data: user
              };
            },
            after: async (user) => {
              await createEmptyProfile(user.id);
            },
          },
        },
      },
    })
  : null;

const mockAuth = {
  api: {
    getSession: async () => ({
      user: mockUser,
      session: mockSession,
    }),
  },
  handler: async () =>
    new Response(JSON.stringify({ user: mockUser, session: mockSession }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }),
};

export const auth = (isMock ? mockAuth : realAuth!) as unknown as NonNullable<typeof realAuth>;
