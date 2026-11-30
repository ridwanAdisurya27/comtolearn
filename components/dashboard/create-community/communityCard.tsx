"use client";

import type { Community } from "@/lib/types/community";
import { Bot, Globe, GraduationCap, Lock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function CommunityCard({ item }: { item: Community }) {
  const [isJoining, setIsJoining] = useState<"Masuk" | "Bergabung..." | "Tergabung">("Masuk");
  const router = useRouter();

  const handleJoin = async () => {
    setIsJoining("Bergabung...");
    try {
      const res = await fetch(`/api/community/${item.communityId}/join`, {
        method: "POST",
      });

      if (!res.ok) {
        const json = await res.json();
        console.error(json.error);
        setIsJoining("Masuk");
        return;
      }

      // joined successfully, go to the community chat
      router.push(`/dashboard/chat?c=${item.communityId}`);
    } catch (err) {
      console.error(err);
      setIsJoining("Masuk");
    }
  };

  return (
    <div className="w-full bg-surface rounded-2xl shadow-sm border border-line overflow-hidden transition-all duration-300 flex flex-col justify-between hover:shadow-md hover:border-primary/30">
      <div>
        {/* Banner */}
        <div className="relative h-28 bg-gradient-to-r from-primary-container via-primary to-primary-hover flex items-end justify-end p-3 overflow-hidden">
          {item.bannerCommunity ? (
            <img
              src={item.bannerCommunity}
              alt={`${item.name} Banner`}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : null}
        </div>

        {/* Profile and Details */}
        <div className="px-5 pb-5 pt-0 relative">
          <div className="flex items-end justify-between -mt-9 mb-3">
            <div className="w-16 h-16 rounded-2xl bg-primary-container-soft text-primary flex items-center justify-center border-4 border-surface shadow-sm overflow-hidden shrink-0">
              {item.photoProfileCommunity ? (
                <img
                  src={item.photoProfileCommunity}
                  alt={`${item.name} Profile`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Bot className="w-8 h-8" />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-semibold text-on-surface truncate">
                {item.name}
              </h3>
            </div>
            <p className="text-xs text-secondary flex items-center gap-1">
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              <span>Komunitas Kampus</span>
            </p>
          </div>

          <p className="text-xs text-secondary line-clamp-2 mt-2 leading-relaxed">
            {item.bio || "Komunitas belajar dan kolaborasi mahasiswa."}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {item.tags && item.tags.length > 0 ? (
              item.tags.map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-0.5 rounded-full bg-primary-container-soft text-primary text-[11px] font-medium"
                >
                  {t}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-secondary italic">Umum</span>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-line bg-surface-dim/40 flex items-center justify-between text-xs text-secondary">
        <div className="flex items-center gap-1.5 font-medium text-on-surface">
          {item.isPrivate ? (
            <>
              <Lock className="w-3.5 h-3.5 text-secondary" />
              <span>Privat</span>
            </>
          ) : (
            <>
              <Globe className="w-3.5 h-3.5 text-primary" />
              <span>Publik</span>
            </>
          )}
        </div>
        <button
          onClick={handleJoin}
          disabled={isJoining == "Tergabung"}
          className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg disabled:opacity-60 text-white text-xs font-medium transition shadow-xs ${isJoining == "Tergabung" ? `bg-accent-mint hover:bg-accent-mint-soft` : `bg-primary hover:bg-primary-hover`}`}
        >
          {isJoining}
        </button>
      </div>
    </div>
  );
}