import { Suspense } from "react";
import { RequireLogin } from "@/components/dashboard/require-login";
import { requireSession } from "@/lib/session";
import PathEditorClient from "./PathEditorClient";

async function PathEditorContent() {
  await requireSession();
  return <PathEditorClient />;
}

export default function PathEditorPage() {
  return (
    <Suspense
      fallback={<p className="p-6 text-sm text-secondary">Memuat editor path...</p>}
    >
      <RequireLogin>
        <PathEditorContent />
      </RequireLogin>
    </Suspense>
  );
}
