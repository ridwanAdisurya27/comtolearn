import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getProfile } from "@/lib/models/user-profile";
import { NewUserView } from "@/components/views/NewUserView";

async function NewUserContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) redirect("/sign-in");

  const profile = await getProfile(session.user.id);

  // already completed onboarding, go to dashboard
  if (profile && !profile.isNewUser) redirect("/dashboard");

  return (
    <NewUserView
      user={{
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      }}
    />
  );
}

export default function NewUserPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <NewUserContent />
    </Suspense>
  );
}