import { createAuthClient } from "better-auth/react";

const realAuthClient = createAuthClient();

const isMock = process.env.NEXT_PUBLIC_MOCK_MODE === "true";

export const authClient = isMock
  ? ({
      ...realAuthClient,
      signIn: {
        email: async () => ({
          data: {
            user: {
              id: "mock-user-1",
              name: "Andra Seto",
              email: "andra@student.its.ac.id",
            },
          },
          error: null,
        }),
      },
      signUp: {
        email: async () => ({
          data: {
            user: {
              id: "mock-user-1",
              name: "Andra Seto",
              email: "andra@student.its.ac.id",
            },
          },
          error: null,
        }),
      },
      signOut: async () => ({
        data: { success: true },
        error: null,
      }),
      useSession: () => ({
        data: {
          user: {
            id: "mock-user-1",
            name: "Andra Seto",
            email: "andra@student.its.ac.id",
          },
          session: {
            id: "mock-session-1",
          },
        },
        isPending: false,
        error: null,
      }),
    } as unknown as typeof realAuthClient)
  : realAuthClient;
