"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { ArrowBigDownDash, ArrowBigUpDash, ChevronRight, Loader2, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export interface UserProfileData {
  id?: string;
  name: string;
  username: string;
  avatar: string;
  avatarBg?: string;
  role: string;
  status?: string;
  bio: string;
  interests: string[];
  isVerified?: boolean;
}

interface UserProfilePopoverProps {
  userTarget: UserProfileData;
  user: UserProfileData;
  onClose: () => void;
  onRoleChange?: (targetUserId: string, newRole: "mentor" | "member") => void;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserProfilePopover({
  userTarget,
  onClose,
  user,
  onRoleChange,
}: UserProfilePopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const communityId = searchParams.get("c");

  const [currentRole, setCurrentRole] = useState(userTarget.role);
  const [isPromoteOpen, setIsPromoteOpen] = useState(false);
  const [isPromoting, setIsPromoting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (isPromoteOpen) return;
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (isPromoteOpen) {
          setIsPromoteOpen(false);
        } else {
          onClose();
        }
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, isPromoteOpen]);

  const handleConfirmPromote = async () => {
    if (!communityId || !userTarget.id) return;
    const nextRole: "mentor" | "member" = currentRole === "member" ? "mentor" : "member";

    setIsPromoting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/community/${communityId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetUserId: userTarget.id,
          role: nextRole,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal mengubah role anggota.");
        return;
      }

      setCurrentRole(nextRole);
      userTarget.role = nextRole;
      onRoleChange?.(userTarget.id, nextRole);
      setIsPromoteOpen(false);
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan.");
    } finally {
      setIsPromoting(false);
    }
  };

  const isFounder = user.role === "founder";
  const canManageTarget =
    isFounder && userTarget.id !== user.id && userTarget.role !== "founder";

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={`Profil ${userTarget.name}`}
      className="absolute left-14 top-2 z-50 w-80 bg-white border border-[#DDE2EC] rounded-2xl shadow-[0_24px_48px_-24px_rgba(16,24,40,0.25)] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Cover Background Banner with subtle geometric grid via pure CSS */}
      <div
        className="h-20 bg-[#E6ECFD] relative overflow-hidden border-b border-[#DDE2EC]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(35, 85, 224, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(35, 85, 224, 0.12) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      >
        <div className="absolute top-2.5 right-3 flex items-center space-x-1.5">
          {canManageTarget && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setIsPromoteOpen(true);
              }}
              aria-label="Promote atau Demote anggota"
              className="h-5 p-2 rounded-full bg-white/70 hover:bg-white text-secondary hover:text-[#101828] flex items-center justify-center transition-colors cursor-pointer"
            >
              {currentRole === "member" ? (
                <>
                  <ArrowBigUpDash className="w-3 h-3 mr-1 text-amber-500" />
                  <span className="text-[10px] font-medium"> Promote </span>
                </>
              ) : (
                <>
                  <ArrowBigDownDash className="w-3 h-3 mr-1 text-purple-500" />
                  <span className="text-[10px] font-medium"> Demote </span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup profil"
            className="w-5 h-5 rounded-full bg-white/70 hover:bg-white text-secondary hover:text-[#101828] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      <div className="px-5 pt-0 pb-5">
        {/* Circular Profile Photo overlapping cover */}
        <div className="relative -mt-9 mb-2 inline-block">
          <div
            className={`w-16 h-16 rounded-full ${userTarget.avatar ? "" : userTarget.avatarBg || "bg-blue"} text-white flex items-center justify-center font-bold text-lg border-[3px] border-white shadow-sm`}
          >
            {userTarget.avatar ? (
              <img
                src={userTarget.avatar}
                alt={userTarget.name}
                className="w-full h-full object-cover"
              />
            ) : (
              initials(userTarget.name)
            )}
          </div>
          <span className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
        </div>

        {/* Name & Username */}
        <div className="mb-3">
          <div className="flex items-center space-x-1.5">
            <h4 className="font-bold text-[17px] text-[#101828]">{userTarget.name}</h4>
            <Badge
              className={
                currentRole === "member"
                  ? "bg-primary-soft text-primary"
                  : currentRole === "founder"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-accent-soft text-accent-mint"
              }
            >
              {currentRole}
            </Badge>
          </div>
          <p className="text-[14px] text-[#5B6478]">@{userTarget.username}</p>
        </div>

        {/* Bio */}
        <div className="border-t border-[#DDE2EC] pt-3 pb-3">
          <p className="text-[13px] leading-relaxed text-[#5B6478]">{userTarget.bio}</p>
        </div>
      </div>

      {/* Confirmation Modal from test.html */}
      {isPromoteOpen && mounted && typeof document !== "undefined" && isFounder &&
        createPortal(
          <div
            role="presentation"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsPromoteOpen(false);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 backdrop-blur-xs p-4 animate-in fade-in duration-200"
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="dialog-title"
              aria-describedby="dialog-description"
              className="relative w-full max-w-[440px] bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-[#DDE2EC] flex flex-col items-center text-center animate-in zoom-in-95 duration-200"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setIsPromoteOpen(false)}
                aria-label="Tutup dialog"
                className="absolute top-4 right-4 text-[#8C94A6] hover:text-[#101828] rounded-full p-1.5 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Icon Badge */}
              <div className="mb-5 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-[#E6ECFD] flex items-center justify-center ring-8 ring-[#EEF2FE] text-[#2355E0]">
                  {currentRole === "member" ? (
                    <ArrowBigUpDash className="w-6 h-6 text-amber-500" />
                  ) : (
                    <ArrowBigDownDash className="w-6 h-6 text-purple-500" />
                  )}
                </div>
              </div>

              {/* Title & Description */}
              <header className="space-y-2 mb-7 max-w-sm">
                <h3
                  id="dialog-title"
                  className="text-xl sm:text-[22px] font-bold text-[#101828] tracking-tight leading-snug"
                >
                  {currentRole === "member" ? "Promote ke Mentor" : "Demote ke Member"}
                </h3>
                <p
                  id="dialog-description"
                  className="text-sm leading-relaxed text-[#5B6478] font-normal"
                >
                  Apakah kamu ingin{" "}
                  {currentRole === "member" ? (
                    <span className="text-amber-600 font-semibold">mempromosikan (Mentor)</span>
                  ) : (
                    <span className="text-purple-600 font-semibold">mendemosikan (Member)</span>
                  )}{" "}
                  {userTarget.name} pada komunitas ini?
                </p>
              </header>

              {errorMsg && (
                <div className="mb-4 w-full p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center">
                  {errorMsg}
                </div>
              )}

              {/* Actions */}
              <footer className="w-full grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsPromoteOpen(false)}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-[#101828] text-sm font-medium rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPromote}
                  disabled={isPromoting}
                  className="w-full py-3 px-4 bg-[#2355E0] hover:bg-[#1c45b8] active:bg-[#163897] text-white text-sm font-semibold rounded-xl shadow-[0_4px_14px_0_rgba(35,85,224,0.25)] transition-all flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                >
                  {isPromoting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <span>Ya</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </footer>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
