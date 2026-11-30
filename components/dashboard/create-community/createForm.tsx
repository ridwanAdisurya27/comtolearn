"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Camera,
  Bot,
  BadgeCheck,
  GraduationCap,
  Globe,
  Lock,
  ArrowRight,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Building2,
  UserCheck,
  Image as ImageIcon,
  X,
} from "lucide-react";

const AVAILABLE_TAGS = [
  "Academic",
  "Hobby",
  "Sports",
];

async function handleImageUpload(file: File, type: "profile" | "banner") {
  const form = new FormData();
  form.append("file", file);
  form.append("type", type);

  const res = await fetch("/api/community/upload", {
    method: "POST",
    body: form,
  });

  const { url, publicId, error } = await res.json();
  if (error) throw new Error(error);
  return { url, publicId };
}


export function CreateCommunityPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [privacy, setPrivacy] = useState<"public" | "private">("public");
  const [requireCampusEmail, setRequireCampusEmail] = useState(true);
  const [adminApproval, setAdminApproval] = useState(false);
  const [copied, setCopied] = useState(false);

  // Images state
  const [profileFile, setProfileFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>("");
  const [bannerPreview, setBannerPreview] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdCommunityId, setCreatedCommunityId] = useState("");

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfileFile(file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmitCommunity = async () => {
    setIsLoading(true);
    setErrorMsg("");

    try {
      let photoProfileCommunity = "";
      let photoProfilePublicId = "";
      let bannerCommunity = "";
      let bannerPublicId = "";

      if (profileFile) {
        const uploadRes = await handleImageUpload(profileFile, "profile");
        photoProfileCommunity = uploadRes.url;
        photoProfilePublicId = uploadRes.publicId;
      }

      if (bannerFile) {
        const uploadRes = await handleImageUpload(bannerFile, "banner");
        bannerCommunity = uploadRes.url;
        bannerPublicId = uploadRes.publicId;
      }

      const res = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          bio: desc,
          tags: selectedTags,
          isPrivate: privacy === "private",
          photoProfileCommunity,
          photoProfilePublicId,
          bannerCommunity,
          bannerPublicId,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Gagal membuat komunitas");
      }

      setCreatedCommunityId(data.community?.communityId || "");
      setStep(3);
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat memproses data.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText("comtolearn.ac.id/c/robotika");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full h-full bg-surface text-on-surface flex flex-col lg:flex-row overflow-hidden">
      {/* Left Panel: Preview Card */}
      <div className="w-full lg:w-5/12 h-auto lg:h-full bg-surface-dim border-r border-line flex flex-col p-6 lg:p-8 justify-between relative overflow-hidden shrink-0">
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="text-primary font-bold text-xl tracking-tight">
              ComtoLearn
            </span>
            <span className="h-3.5 w-px bg-line" />
            <span className="text-xs text-secondary font-medium">
              Studio Komunitas
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container-soft text-primary text-xs font-medium">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>Pratinjau Langsung</span>
          </div>
        </div>

        {/* Community Card Mockup */}
        <div className="flex-1 flex flex-col justify-center my-6 lg:my-4 z-10">
          <div className="w-full max-w-md mx-auto bg-surface rounded-2xl shadow-sm border border-line overflow-hidden transition-all duration-300">
            {/* Banner */}
            <div className="relative h-32 bg-gradient-to-r from-primary-container via-primary to-primary-hover flex items-end justify-end p-3 overflow-hidden">
              {bannerPreview && (
                <img
                  src={bannerPreview}
                  alt="Banner Preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
              <span className="relative z-10 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur text-[11px] font-medium text-on-surface flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-primary" />
                <span>1200 × 400</span>
              </span>
            </div>

            {/* Content */}
            <div className="px-5 pb-5 pt-0 relative">
              <div className="flex items-end justify-between -mt-10 mb-3">
                <div className="w-20 h-20 rounded-2xl bg-primary-container-soft text-primary flex items-center justify-center border-4 border-surface shadow-sm overflow-hidden">
                  {profilePreview ? (
                    <img
                      src={profilePreview}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Bot className="w-9 h-9" />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-semibold text-on-surface truncate">
                    {name.trim() || "Nama Komunitas Mahasiswa"}
                  </h3>
                </div>
                <p className="text-xs text-secondary flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>Institut Teknologi Sepuluh Nopember • @mahasiswa.ac.id</span>
                </p>
              </div>

              <p className="text-xs text-secondary line-clamp-2 mt-2.5 leading-relaxed">
                {desc.trim() ||
                  "Deskripsi singkat seputar kegiatan, fokus pembelajaran terstruktur, dan riset kampus."}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {selectedTags.length > 0 ? (
                  selectedTags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-0.5 rounded-full bg-primary-container-soft text-primary text-[11px] font-medium"
                    >
                      {t}
                    </span>
                  ))
                ) : (
                  <span className="text-[11px] text-secondary italic">
                    Belum ada tag dipilih
                  </span>
                )}
              </div>

              {/* Footer status */}
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs text-secondary">
                <div className="flex items-center gap-1.5 font-medium text-on-surface">
                  {privacy === "public" ? (
                    <>
                      <Globe className="w-4 h-4 text-primary" />
                      <span>Publik (Mahasiswa .ac.id)</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-secondary" />
                      <span>Privat (Undangan Khusus)</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="w-2 h-2 rounded-full bg-accent-mint" />
                  <span>1 Founder Aktif</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-xs text-secondary/80 z-10">
          Tampilan ini adalah simulasi tampilan kartu yang dapat ditemukan oleh
          rekan mahasiswa di direktori kampus.
        </div>
      </div>

      {/* Right Panel: Stepper Wizard Form */}
      <div className="w-full lg:w-7/12 h-full flex flex-col justify-between p-6 lg:p-10 overflow-y-auto">
        <div className="w-full max-w-xl mx-auto flex flex-col flex-1 justify-between">
          
          {/* Step Navigation Tabs */}
          <div className="w-full flex gap-3 mb-6">
            <Link href="/dashboard"
            className={`py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-all drop-shadow-lg hover:bg-surface-dim `}>
              <button
                  type="button"
                >
                  <span
                    className={`w-5 h-5 flex items-center justify-center text-[11px] text-primary`}
                  >
                    <X />
                  </span>
                </button>
            </Link>

            <div className="flex flex-1 items-center justify-between gap-3 bg-surface-dim p-2 rounded-xl">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={step === 3}
                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-all ${
                  step === 1
                    ? "bg-surface text-primary shadow-sm"
                    : "text-secondary hover:text-on-surface disabled:opacity-50 disabled:cursor-not-allowed"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                    step >= 1
                      ? "bg-primary text-white"
                      : "bg-line text-secondary"
                  }`}
                >
                  1
                </span>
                <span>Biodata</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (step > 2) setStep(2);
                }}
                disabled={step < 2 || step === 3}
                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-all ${
                  step === 2
                    ? "bg-surface text-primary shadow-sm"
                    : "text-secondary hover:text-on-surface disabled:opacity-50 disabled:cursor-not-allowed"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                    step >= 2
                      ? "bg-primary text-white"
                      : "bg-line text-secondary"
                  }`}
                >
                  2
                </span>
                <span>Pengaturan</span>
              </button>

              <button
                type="button"
                disabled={step !== 3}
                className={`flex-1 py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-xs font-medium transition-all ${
                  step === 3
                    ? "bg-surface text-primary shadow-sm"
                    : "text-secondary opacity-50 cursor-not-allowed"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] ${
                    step === 3
                      ? "bg-primary text-white"
                      : "bg-line text-secondary"
                  }`}
                >
                  3
                </span>
                <span>Selesai</span>
              </button>
            </div>
          </div>

          {/* Form Step Panes */}
          <div className="flex-1 flex flex-col justify-center">
            {/* Step 1: Biodata */}
            {step === 1 && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl font-bold text-on-surface">
                    Biodata Komunitas
                  </h2>
                  <p className="text-xs text-secondary">
                    Tentukan identitas dan nama kelompok belajar mahasiswa Anda.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="input-name"
                    className="text-xs font-medium text-on-surface flex justify-between"
                  >
                    <span>Nama Komunitas / UKM</span>
                    <span className="text-[11px] text-primary font-normal">
                      Wajib diisi
                    </span>
                  </label>
                  <input
                    id="input-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: UKM Robotika & Kecerdasan Buatan"
                    className="h-11 px-3.5 rounded-xl bg-surface-dim text-on-surface text-sm border border-line focus:bg-surface focus:outline-none focus:border-primary transition-all"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="input-desc"
                    className="text-xs font-medium text-on-surface flex justify-between"
                  >
                    <span>Deskripsi &amp; Tujuan Belajar</span>
                    <span className="text-[11px] text-secondary">
                      Maks. 300 karakter
                    </span>
                  </label>
                  <textarea
                    id="input-desc"
                    rows={3}
                    maxLength={300}
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder="Jelaskan ruang lingkup riset, kegiatan, atau silabus belajar..."
                    className="p-3 rounded-xl bg-surface-dim text-on-surface text-xs border border-line focus:bg-surface focus:outline-none focus:border-primary transition-all resize-none leading-relaxed"
                  />
                </div>

                {/* Uploads */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-surface-dim border border-line cursor-pointer hover:bg-line-subtle transition-colors relative">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleProfileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="w-10 h-10 rounded-lg bg-primary-container-soft text-primary flex items-center justify-center shrink-0 overflow-hidden">
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Bot className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium text-on-surface truncate">
                        {profileFile ? profileFile.name : "Unggah Lambang"}
                      </span>
                      <span className="text-[11px] text-secondary truncate">
                        Format PNG / JPG
                      </span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-surface-dim border border-line cursor-pointer hover:bg-line-subtle transition-colors relative">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleBannerChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="w-10 h-10 rounded-lg bg-primary-container-soft text-primary flex items-center justify-center shrink-0 overflow-hidden">
                      {bannerPreview ? (
                        <img
                          src={bannerPreview}
                          alt="Banner Thumbnail"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs font-medium text-on-surface truncate">
                        {bannerFile ? bannerFile.name : "Pilih Banner"}
                      </span>
                      <span className="text-[11px] text-secondary truncate">
                        1200 x 400 px
                      </span>
                    </div>
                  </label>
                </div>

                {/* Tags */}
                <div className="flex flex-col gap-2 pt-1">
                  <label className="text-xs font-medium text-on-surface">
                    Tagar Minat &amp; Klasifikasi
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {AVAILABLE_TAGS.map((tag) => {
                      const isActive = selectedTags.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleTag(tag)}
                          className={`h-7 px-3 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
                            isActive
                              ? "bg-primary-container-soft text-primary"
                              : "bg-surface-dim text-secondary hover:text-on-surface"
                          }`}
                        >
                          {isActive && <Check className="w-3.5 h-3.5" />}
                          <span>{tag}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={!name.trim()}
                    onClick={() => setStep(2)}
                    className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>Lanjut ke Pengaturan Privasi</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Settings */}
            {step === 2 && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h2 className="text-2xl font-bold text-on-surface">
                    Pengaturan Privasi &amp; Akses
                  </h2>
                  <p className="text-xs text-secondary">
                    Konfigurasi keterbukaan saluran kampus dan batasan
                    pendaftaran anggota.
                  </p>
                </div>

                {/* Visibility Toggle */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-medium text-on-surface">
                    Tipe Visibilitas Komunitas
                  </label>
                  <div className="relative bg-surface-dim p-1.5 rounded-xl flex items-center">
                    <button
                      type="button"
                      onClick={() => setPrivacy("public")}
                      className={`relative z-10 flex-1 py-2.5 text-center rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                        privacy === "public"
                          ? "bg-surface text-primary shadow-sm"
                          : "text-secondary hover:text-on-surface"
                      }`}
                    >
                      <Globe className="w-4 h-4" />
                      <span>Publik (Kampus)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrivacy("private")}
                      className={`relative z-10 flex-1 py-2.5 text-center rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                        privacy === "private"
                          ? "bg-surface text-primary shadow-sm"
                          : "text-secondary hover:text-on-surface"
                      }`}
                    >
                      <Lock className="w-4 h-4" />
                      <span>Privat (Tertutup)</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-surface-dim border border-line transition-all">
                    <div className="flex items-start gap-2.5">
                      {privacy === "public" ? (
                        <BadgeCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      ) : (
                        <Lock className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                      )}
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-medium text-on-surface">
                          {privacy === "public"
                            ? "Terbuka untuk Seluruh Mahasiswa Terverifikasi"
                            : "Komunitas Tertutup & Terbatas"}
                        </span>
                        <p className="text-[11px] text-secondary leading-relaxed">
                          {privacy === "public"
                            ? "Mahasiswa dengan email institusi aktif (.ac.id) dapat langsung bergabung, melihat modul riset, dan berinteraksi di ruang publik."
                            : "Hanya anggota yang diundang atau telah disetujui moderator yang dapat mengakses modul terstruktur dan repositori kode."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Access Checks */}
                <div className="flex flex-col gap-2.5 pt-1">

                  {/* <div className="flex items-center justify-between p-3 rounded-xl bg-surface-dim border border-line">
                    <div className="flex items-center gap-2.5">
                      <UserCheck className="w-4 h-4 text-secondary shrink-0" />
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-on-surface">
                          Persetujuan Otomatis Admin
                        </span>
                        <span className="text-[11px] text-secondary">
                          Saring pendaftar melalui formulir singkat sebelum
                          diterima
                        </span>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={adminApproval}
                        onChange={(e) => setAdminApproval(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-line rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary" />
                    </label>
                  </div> */}
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs">
                    {errorMsg}
                  </div>
                )}

                <div className="pt-4 flex items-center justify-between">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => setStep(1)}
                    className="h-11 px-4 rounded-xl text-xs font-medium text-secondary hover:text-on-surface hover:bg-surface-dim transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Kembali</span>
                  </button>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleSubmitCommunity}
                    className="h-11 px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center gap-2 transition-colors shadow-sm disabled:opacity-60"
                  >
                    <span>
                      {isLoading ? "Menerbitkan..." : "Selesaikan & Terbitkan Komunitas"}
                    </span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Success Completion */}
            {step === 3 && (
              <div className="flex flex-col items-center text-center gap-4 py-4">
                <div className="w-16 h-16 rounded-full bg-primary-container-soft text-primary flex items-center justify-center shadow-sm">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div className="flex flex-col gap-1 max-w-md">
                  <h2 className="text-2xl font-bold text-on-surface">
                    Komunitas Siap Beroperasi!
                  </h2>
                  <p className="text-xs text-secondary leading-relaxed">
                    Kelompok belajar Anda telah resmi terdaftar di direktori
                    kampus. Rekan mahasiswa dapat menemukan modul materi dan
                    saluran diskusi Anda sekarang.
                  </p>
                </div>

                <div className="w-full p-4 rounded-xl bg-surface-dim border border-line text-left flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary">Status Peluncuran</span>
                    <span className="font-medium text-accent-mint flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-accent-mint" />
                      Aktif &amp; Terverifikasi
                    </span>
                  </div>
                  <div className="h-px bg-line my-0.5" />
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-secondary">Tautan Undangan</span>
                    <span className="font-mono text-xs text-primary truncate max-w-[200px]">
                      comtolearn.ac.id/c/robotika
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full pt-2">
                  <Link
                    href="/dashboard"
                    className="w-full sm:flex-1 h-11 px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                  >
                    <span>Masuk ke Komunitas Sekarang</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-full sm:w-auto h-11 px-4 rounded-xl bg-surface-dim hover:bg-line text-on-surface text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copied ? "Disalin!" : "Salin Tautan"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs text-secondary hover:text-primary transition-colors underline underline-offset-4 mt-2"
                >
                  Sunting Kembali Informasi Biodata
                </button>
              </div>
            )}
          </div>

          <div className="text-center text-[11px] text-secondary pt-4">
            ComtoLearn Platform Kolaborasi &amp; Edukasi Terstruktur Kampus • 2024
          </div>
        </div>
      </div>
    </div>
  );
}
