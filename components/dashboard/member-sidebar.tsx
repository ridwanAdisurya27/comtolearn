"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, Loader2 } from "lucide-react";
import { useMemberSidebar } from "@/context/member-sidebar-context";

type Member = {
  userId: string;
  role: "founder" | "mentor" | "member";
  name: string;
  email: string;
  joinedAt: string;
  avatarUrl: string; // add this
};

type MembersData = {
  founders: Member[];
  mentors: Member[];
  members: Member[];
};

// get initials from name e.g. "Ridwan Adisurya" -> "RA"
function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

// pick a consistent color per userId
const COLORS = [
  "bg-primary-container",
  "bg-accent-mint",
  "bg-amber-600",
  "bg-rose-600",
  "bg-indigo-500",
  "bg-teal-600",
];

function avatarColor(userId: string): string {
  const index =
    userId.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    COLORS.length;
  return COLORS[index];
}

function MemberRow({
  member,
  isSelf,
}: {
  member: Member;
  isSelf: boolean;
}) {
  return (
    <div
      className={`flex items-center px-2 py-1.5 rounded-lg hover:bg-surface-dim cursor-pointer transition-colors ${
        isSelf ? "bg-accent-soft/40" : ""
      }`}
    >
      <div
        className={`relative w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold mr-2 shrink-0 overflow-hidden ${
          member.avatarUrl ? "" : avatarColor(member.userId)
        }`}
      >
        {member.avatarUrl ? (
          <img
            src={member.avatarUrl}
            alt={member.name}
            className="w-full h-full object-cover"
          />
        ) : (
          initials(member.name)
        )}
        <span className="absolute bottom-0 right-0 w-2 h-2 bg-accent-mint rounded-full ring-2 ring-page-canvas" />
      </div>
      <div className="truncate">
        <div className="text-on-surface font-bold text-xs truncate">
          {member.name}
          {isSelf ? " (Kamu)" : ""}
        </div>
        <div className="text-[10px] text-secondary font-normal truncate capitalize">
          {member.role}
        </div>
      </div>
    </div>
  );
}

export function MemberSidebar({ currentUserId }: { currentUserId: string }) {
  const { isOpen } = useMemberSidebar();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const communityId = searchParams.get("c");

  const [data, setData] = useState<MembersData | null>(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!communityId) {
      setData(null);
      return;
    }

    setIsLoading(true);
    fetch(`/api/community/${communityId}/members`)
      .then((res) => res.json())
      .then((json) => {
        if (json.founders !== undefined) setData(json);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [communityId]);

  if (pathname === "/dashboard/search") return null;
  if (pathname === "/dashboard") return null;

  const filterMember = (m: Member) =>
    m.name.toLowerCase().includes(search.toLowerCase());

  const filteredFounders = data?.founders.filter(filterMember) ?? [];
  const filteredMentors = data?.mentors.filter(filterMember) ?? [];
  const filteredMembers = data?.members.filter(filterMember) ?? [];

  return (
    <aside
      aria-label="Daftar Anggota Aktif"
      className={`bg-page-canvas flex flex-col shrink-0 border-l border-line overflow-y-auto hidden lg:flex select-none transition-all duration-300 ease-in-out ${
        isOpen ? "w-60 opacity-100 translate-x-0" : "w-0 opacity-0 translate-x-full border-l-0 overflow-hidden pointer-events-none"
      }`}
    >
      <div className="p-3 border-b border-line">
        <div className="relative">
          <input
            className="bg-surface text-xs text-on-surface placeholder:text-secondary px-2.5 py-1.5 pr-7 rounded-md w-full border border-line focus:outline-none focus:border-primary-container"
            placeholder="Cari anggota..."
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search className="w-3.5 h-3.5 absolute right-2.5 top-2 text-secondary" />
        </div>
      </div>

      <div className="p-2 space-y-4 text-xs font-semibold">
        {/* loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-8 text-secondary">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}

        {/* no community selected */}
        {!communityId && !isLoading && (
          <p className="text-center text-secondary text-[11px] py-6 px-2">
            Pilih komunitas untuk melihat anggota.
          </p>
        )}

        {/* founder section */}
        {filteredFounders.length > 0 && (
          <div>
            <div className="px-2 text-secondary tracking-wider uppercase text-[10px] mb-1 font-bold">
              Founder ({filteredFounders.length})
            </div>
            <div className="space-y-0.5">
              {filteredFounders.map((m) => (
                <MemberRow
                  key={m.userId}
                  member={m}
                  isSelf={m.userId === currentUserId}
                />
              ))}
            </div>
          </div>
        )}

        {/* mentor section */}
        {filteredMentors.length > 0 && (
          <div>
            <div className="px-2 text-secondary tracking-wider uppercase text-[10px] mb-1 font-bold">
              Mentor ({filteredMentors.length})
            </div>
            <div className="space-y-0.5">
              {filteredMentors.map((m) => (
                <MemberRow
                  key={m.userId}
                  member={m}
                  isSelf={m.userId === currentUserId}
                />
              ))}
            </div>
          </div>
        )}

        {/* member section */}
        {filteredMembers.length > 0 && (
          <div>
            <div className="px-2 text-secondary tracking-wider uppercase text-[10px] mb-1 font-bold">
              MEMBER ({filteredMembers.length})
            </div>
            <div className="space-y-0.5">
              {filteredMembers.map((m) => (
                <MemberRow
                  key={m.userId}
                  member={m}
                  isSelf={m.userId === currentUserId}
                />
              ))}
            </div>
          </div>
        )}

        {/* empty state after search */}
        {!isLoading &&
          communityId &&
          filteredFounders.length === 0 &&
          filteredMentors.length === 0 &&
          filteredMembers.length === 0 && (
            <p className="text-center text-secondary text-[11px] py-6 px-2">
              {search ? "Tidak ada anggota yang cocok." : "Belum ada anggota."}
            </p>
          )}
      </div>
    </aside>
  );
}