"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LogOut, Plus, Compass, Bot } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useEffect, useState } from "react";
import type { Community } from "@/lib/types/community";

export function GuildRail() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [communities, setCommunities] = useState<Community[]>([]);

  // active community is the one in the URL query ?c=
  const activeCommunityId = searchParams.get("c");

  useEffect(() => {
    fetch("/api/user/communities")
      .then((res) => res.json())
      .then((data) => {
        if (data.communities) setCommunities(data.communities);
      })
      .catch(console.error);
  }, [pathname]); // re-fetch when pathname changes so joining a new one updates the rail

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/sign-in");
  };

  return (
    <aside
      aria-label="Daftar Komunitas"
      className="w-[72px] bg-surface-dim border-r border-line flex flex-col items-center py-3 space-y-2 shrink-0 z-20 overflow-y-auto justify-between"
    >
      <div className="overflow-hidden flex flex-col items-center justify-center gap-2">
        {/* Search / Discovery */}
        <div className="relative group flex items-center justify-center w-full">
          <Link
            aria-label="Jelajahi Guild Kampus"
            href="/dashboard/search"
            className={`w-12 h-12 rounded-3xl group-hover:rounded-2xl shadow-sm flex items-center justify-center transition-all duration-200 cursor-pointer ${
              pathname === "/dashboard/search"
                ? "bg-primary-container text-white rounded-2xl"
                : "bg-white hover:bg-primary text-secondary hover:text-white"
            }`}
          >
            <Compass className="w-5 h-5" />
          </Link>
        </div>

        {/* Divider */}
        <div className="w-8 border-t border-line my-1" />

        {/* Dynamic community icons */}
        {communities.map((community) => {
          const isActive = activeCommunityId === community.communityId;
          return (
            <div
              key={community.communityId}
              className="relative group flex items-center justify-center w-full"
            >
              {/* Active indicator */}
              {isActive && (
                <div className="absolute left-0 w-1 h-8 bg-on-surface rounded-r" />
              )}
              <Link
                href={`/dashboard/chat?c=${community.communityId}`}
                aria-label={community.name}
                title={community.name}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm overflow-hidden transition-all duration-200 ring-2 ${
                  isActive
                    ? "ring-primary-container/60 scale-105"
                    : "ring-transparent group-hover:ring-primary/30"
                }`}
              >
                {community.photoProfileCommunity ? (
                  <img
                    src={community.photoProfileCommunity}
                    alt={community.name}
                    className="w-[80%] h-[80%] object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary-container text-white flex items-center justify-center text-base font-bold">
                    {community.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </Link>
            </div>
          );
        })}

        {/* Add community */}
        <div className="relative group flex items-center justify-center w-full pt-1">
          <Link href="/create-community">
            <button
              aria-label="Tambah UKM atau Komunitas Baru"
              className="w-12 h-12 rounded-3xl group-hover:rounded-2xl bg-white hover:bg-accent-mint text-accent-mint hover:text-white shadow-sm flex items-center justify-center transition-all duration-200"
            >
              <Plus className="w-5 h-5 stroke-[2.5]" />
            </button>
          </Link>
        </div>
      </div>

      {/* Logout */}
      <div className="relative group flex flex-col gap-2 items-center justify-center w-full">
        <button
          aria-label="Keluar"
          onClick={handleLogout}
          className="w-12 h-12 rounded-3xl group-hover:rounded-2xl bg-white hover:bg-red-500 text-secondary hover:text-white shadow-sm flex items-center justify-center transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
}