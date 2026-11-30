"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, MessageCircle, Search } from "lucide-react";

import type { UserProfile } from "@/lib/types/user-profile";

export interface DashboardViewProps {
  user?: {
    name?: string;
    email?: string;
  };
  profile?: UserProfile | null;
}

export function DashboardView({
  user = { name: "Mahasiswa ComtoLearn", email: "student@student.its.ac.id" },
  profile,
}: DashboardViewProps) {
  return (
    <div className="flex-1 h-full overflow-y-auto bg-surface p-6 sm:p-8 flex flex-col justify-between">
      <div className="max-w-3xl mx-auto w-full space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
            Selamat Datang, {user.name || "Mahasiswa"}!
          </h1>
          <p className="text-sm text-secondary">
            Temukan komunitas UKM yang cocok dengan minat riset dan belajarmu.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <Link
            href="/dashboard/chat"
            className="p-5 rounded-2xl bg-surface-dim hover:bg-surface border border-line hover:border-primary-container/40 shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-primary-container-soft text-primary-container flex items-center justify-center mb-3">
                <MessageCircle className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-on-surface group-hover:text-primary-container transition-colors">
                Diskusi Chat
              </h2>
              <p className="text-xs text-secondary mt-1 leading-relaxed">
                Tanya materi, konsultasi kode ROS2, dan diskusi langsung dengan rekan guild.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary-container">
              <span>Buka Saluran</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            href="/dashboard/path"
            className="p-5 rounded-2xl bg-surface-dim hover:bg-surface border border-line hover:border-primary-container/40 shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-accent-mint-soft text-accent-mint flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-on-surface group-hover:text-primary-container transition-colors">
                Learning Path
              </h2>
              <p className="text-xs text-secondary mt-1 leading-relaxed">
                Kurikulum terstruktur, modul praktikum, dan kuis evaluasi pemahaman.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-accent-mint">
              <span>Lanjut Belajar</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>

          <Link
            href="/dashboard/search"
            className="p-5 rounded-2xl bg-surface-dim hover:bg-surface border border-line hover:border-primary-container/40 shadow-xs transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center mb-3">
                <Search className="w-5 h-5" />
              </div>
              <h2 className="text-base font-bold text-on-surface group-hover:text-primary-container transition-colors">
                Eksplorasi Guild
              </h2>
              <p className="text-xs text-secondary mt-1 leading-relaxed">
                Cari komunitas kampus lain, mentor riset, dan topik keahlian baru.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber-600">
              <span>Jelajahi</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </Link>
        </div>
      </div>

      <footer className="text-center text-xs text-secondary pt-8">
        ComtoLearn &copy; 2026 • Platform Kolaborasi Akademik &amp; UKM Kampus
      </footer>
    </div>
  );
}
