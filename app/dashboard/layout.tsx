import { Suspense } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { GuildRail } from "@/components/dashboard/guild-rail";
import { ChannelSidebar } from "@/components/dashboard/channel-sidebar";
import { MemberSidebar } from "@/components/dashboard/member-sidebar";
import { MemberSidebarProvider } from "@/context/member-sidebar-context";

async function DashboardShell({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session?.user?.id ?? "";
  return (
    <MemberSidebarProvider>
      <div className="bg-surface text-on-surface font-sans select-none overflow-hidden h-screen w-screen flex antialiased">
        {/* Rail Komunitas */}
        <GuildRail />

        {/* Saluran & Menu Guild */}
        <ChannelSidebar />

        {/* Dynamic Content: /dashboard (Chat) or /dashboard/path (Learning Path) */}
        <main className="flex-1 bg-surface flex flex-col min-w-0 h-full overflow-hidden">
          {children}
        </main>

        {/* Anggota Guild */}
        <MemberSidebar currentUserId={userId} />
      </div>
    </MemberSidebarProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-surface" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
