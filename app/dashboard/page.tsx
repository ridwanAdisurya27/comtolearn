import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RequireLogin } from "@/components/dashboard/require-login";
import { requireSession } from "@/lib/session";
import { getProfile } from "@/lib/models/user-profile";
import { DashboardView } from "@/components/views/DashboardView";

async function DashboardContent() {
  const session = await requireSession();
  const profile = await getProfile(session.user.id);

  // redirect hanya jika pengguna memang terdata sebagai user baru yang belum onboarding
  if (profile?.isNewUser === true) {
    redirect("/new-user");
  }

  return <DashboardView user={session.user} profile={profile} />;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<p className="p-6 text-sm text-secondary">Memuat dasbor...</p>}
    >
      <RequireLogin>
        <DashboardContent />
      </RequireLogin>
    </Suspense>
  );
}
