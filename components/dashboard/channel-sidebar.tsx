"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Community } from "@/lib/types/community";
import {
  Map,
  MessageCircle,
  Settings,
} from "lucide-react";
import { useState, useEffect } from "react";

export function ChannelSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [currentCommunity, setCurrentCommunity] = useState<Community | null>(null);
  // active community is the one in the URL query ?c=
  const activeCommunityId = searchParams.get("c");
  useEffect(() => {
    if (!activeCommunityId) {
      setCurrentCommunity(null);
      return;
    }
      fetch("/api/user/communities")
        .then((res) => res.json())
        .then((data) => {
          if (data.communities) {
          const found = data.communities.find(
            (c: Community) => c.communityId === activeCommunityId
          );
            setCurrentCommunity(found ?? null);
          }
        })
        .catch(console.error);
  }, [pathname, activeCommunityId]); // re-fetch when pathname changes so joining a new one updates the rail
  if (pathname === "/dashboard/search" || pathname === "/dashboard") return null;
  const chatLink = activeCommunityId ? `/dashboard/chat?c=${activeCommunityId}` : "/dashboard/chat";
  const pathLink = activeCommunityId ? `/dashboard/path?c=${activeCommunityId}` : "/dashboard/path";
  const isChatView = pathname === `/dashboard/chat`;
  const isPathView = pathname === `/dashboard/path`;
  return (
    <aside
      aria-label="Daftar Saluran Komunitas"
      className="w-60 bg-page-canvas flex flex-col justify-between shrink-0 border-r border-line select-none"
    >
      <div>
        {/* Guild Header */}
        <header className="py-3 border-b border-line px-4 flex flex-col text-on-surface shadow-xs cursor-pointer hover:bg-surface-dim transition-colors">
          <div className="flex items-center justify-between font-semibold">
            <div className="flex items-center space-x-1.5 truncate">
              <span className="truncate text-sm font-bold tracking-tight">
                {currentCommunity?.name ?? "Nama Komunitas"}
              </span>
            </div>
            <Settings className="w-4 h-4 text-secondary" />
          </div>
            <p className="text-[10px]">{currentCommunity?.bio.slice(0,30).concat("...") ?? "Bio Komunitas"}</p>
        </header>

        {/* Navigation Categories */}
        <nav aria-label="Saluran Diskusi" className="px-2 py-3 space-y-4 overflow-y-auto max-h-[calc(100vh-106px)]">
          {/* Main Guild Hubs: Chat & Learning Path */}
          <div>
            <div className="space-y-0.5">
              <Link
                href={chatLink}
                className={`w-full flex items-center px-2 py-1.5 rounded text-xs transition-colors ${
                  isChatView
                    ? "bg-accent-soft text-primary-container font-semibold border-l-2 border-primary-container"
                    : "text-secondary hover:bg-surface-dim hover:text-on-surface"
                }`}
              >
                <MessageCircle className="w-4 h-4 mr-1.5 shrink-0" />
                <span className="truncate">Diskusi Chat</span>
              </Link>
              <Link
                href={pathLink}
                className={`w-full flex items-center px-2 py-1.5 rounded text-xs transition-colors ${
                  isPathView
                    ? "bg-accent-soft text-primary-container font-semibold border-l-2 border-primary-container"
                    : "text-secondary hover:bg-surface-dim hover:text-on-surface"
                }`}
              >
                <Map className="w-4 h-4 mr-1.5 shrink-0" />
                <span className="truncate">Learning Path</span>
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
}
