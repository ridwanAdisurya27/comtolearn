// lib/session.ts
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, isMock, mockSession, mockUser } from "@/lib/auth";

export async function requireSession() {
  if (isMock) {
    return {
      user: mockUser,
      session: mockSession,
    };
  }

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  return session;
}
