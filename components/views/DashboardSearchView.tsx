"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import {
  BadgeCheck,
  Bot,
  Compass,
  Globe,
  GraduationCap,
  Lock,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
  Loader2,
} from "lucide-react";
import type { Community } from "@/lib/types/community";
import { CommunityCard } from "../dashboard/create-community/communityCard";

export const AVAILABLE_TAGS = ["Semua", "Academic", "Hobby", "Sports"] as const;
export type TagFilter = (typeof AVAILABLE_TAGS)[number];

export function DashboardSearchView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<TagFilter>("Semua");
  const [communities, setCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [isPending, startTransition] = useTransition();

  const fetchCommunities = async (q: string, tag: TagFilter) => {
    try {
      setIsLoading(true);
      setErrorMsg("");

      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (tag !== "Semua") params.set("tag", tag);

      const res = await fetch(`/api/community?${params.toString()}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Gagal memuat komunitas");
      }

      setCommunities(data.communities || []);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memuat data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunities(searchQuery, selectedTag);
  }, [selectedTag]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    fetchCommunities(searchQuery, selectedTag);
  };

  const handleReset = () => {
    setSearchQuery("");
    setSelectedTag("Semua");
    fetchCommunities("", "Semua");
  };

  const isFiltering = searchQuery.trim().length > 0 || selectedTag !== "Semua";

  return (
    <div className="flex-1 h-full overflow-y-auto bg-surface text-on-surface font-sans antialiased">
      <section className="max-w-2xl mx-auto pt-12 pb-8 px-4 text-center">
        <div className="flex flex-col items-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-container-soft text-primary mb-3 shadow-xs">
            <Compass className="w-3.5 h-3.5" />
            <span>Explore</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-on-surface">
            Comto<span className="text-primary">Learn</span>
          </h1>
          <p className="text-sm sm:text-base text-secondary mt-2">
            Temukan komunitas UKM, mentor lab, dan learning path kampus
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-6 max-w-xl mx-auto">
          <div className="h-14 rounded-full bg-surface border border-line focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 shadow-sm flex items-center px-5 gap-3 transition-all">
            <Search className="w-5 h-5 text-secondary shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari komunitas UKM, robotika, coding..."
              className="w-full bg-transparent text-sm sm:text-base text-on-surface placeholder:text-secondary focus:outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  fetchCommunities("", selectedTag);
                }}
                aria-label="Hapus kata kunci"
                className="p-1 text-secondary hover:text-on-surface rounded-full hover:bg-surface-dim transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover active:bg-primary text-white rounded-full px-5 py-2 text-sm font-semibold transition cursor-pointer shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Cari
            </button>
          </div>
        </form>

        {/* Tags Bar (Hobby, Sports, Academic) */}
        <div className="mt-5 flex items-center justify-center flex-wrap gap-2">
          {AVAILABLE_TAGS.map((tag) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "bg-primary text-white shadow-xs"
                    : "bg-surface border border-line text-secondary hover:text-on-surface hover:border-line-subtle"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Section */}
      <section className="max-w-4xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between pb-4 border-b border-line">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-primary-container-soft text-primary">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-base sm:text-lg font-bold text-on-surface">
              {isFiltering ? "Hasil Pencarian" : "Semua Komunitas"}
            </h2>
          </div>
          <span className="text-xs sm:text-sm font-medium text-secondary">
            {communities.length} Komunitas Ditemukan
          </span>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-secondary">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
            <p className="text-xs font-medium">Memuat data komunitas...</p>
          </div>
        ) : errorMsg ? (
          <div className="mt-8 bg-surface border border-line rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-red-500">{errorMsg}</p>
            <button
              type="button"
              onClick={() => fetchCommunities(searchQuery, selectedTag)}
              className="px-4 py-2 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary-hover transition"
            >
              Coba Lagi
            </button>
          </div>
        ) : communities.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {communities.map((item) => {
              if (item.isPrivate == false) {
                return (<CommunityCard key={item.communityId || item._id} item={item}  />)
              }
            })}
          </div>
        ) : (
          <div className="mt-8 bg-surface border border-line rounded-2xl p-10 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-primary-container-soft text-primary flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-on-surface">
              Tidak ada komunitas yang cocok
            </h3>
            <p className="text-xs sm:text-sm text-secondary max-w-sm mx-auto">
              Coba gunakan kata kunci lain atau pilih kategori tag yang berbeda.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover active:bg-primary text-white rounded-lg text-xs font-semibold transition cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Reset Pencarian
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
