import { Suspense } from "react";
import { RequireLogin } from "@/components/dashboard/require-login";
import { requireSession } from "@/lib/session";
import { CreateCommunityPage } from "@/components/dashboard/create-community/createForm";

async function DashboardContent() {
  const session = await requireSession();
  return < CreateCommunityPage/>;
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={<p className="p-6 text-sm text-secondary">Memuat dasbor...</p>}
    >
      <RequireLogin>
        <CreateCommunityPage />
      </RequireLogin>
    </Suspense>
  );
}
