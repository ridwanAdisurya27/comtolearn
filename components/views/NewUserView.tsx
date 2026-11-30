"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Loader2,
  School,
  Upload,
  User,
} from "lucide-react";
import { NewCommunity } from "../new-user/newCommunity";
import type { Community } from "@/lib/types/community";

async function handleSubmit(data: {
  faculty: string;
  major: string;
  angkatan: number;
  bio: string;
  interests: string[];
  avatarUrl?: string;
  avatarPublicId?: string;
}) {
  const res = await fetch("/api/user/onboarding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const json = await res.json();

  if (!res.ok) {
    console.log(json.error ?? "Gagal menyimpan profil.");
    return;
  }

  // onboarding done, go to dashboard
  window.location.href = "/dashboard";
}

export interface NewUserProfile {
  nickname: string;
  bio: string;
  faculty: string;
  avatarUrl: string;
  interests: string[];
}

export interface NewUserViewProps {
  user?: {
    id: string;
    name?: string;
    email?: string;
  };
  initialData?: Partial<NewUserProfile>;
  onSaveProfile?: (profile: NewUserProfile) => Promise<void> | void;
  onCompleteRedirect?: string;
}

const STEPS = [
  { id: 1, label: "Identitas" },
  { id: 2, label: "Foto Profil" },
  { id: 3, label: "Minat" },
  { id: 4, label: "Selesai" },
] as const;

const FACULTIES = [
  "Fakultas Teknik Elektro dan Informatika Cerdas (FTEIC)",
  "Fakultas Teknik Sipil, Perencanaan, dan Kebumian (FTSPK)",
  "Fakultas Sains dan Analitika Data (FSAD)",
  "Fakultas Teknologi Industri dan Rekayasa Sistem (FTIRS)",
  "Fakultas Teknologi Kelautan (FTK)",
  "Fakultas Desain Kreatif dan Bisnis Digital (FDKBD)",
  "Fakultas Vokasi (FV)",
  "Fakultas Kedokteran dan Kesehatan (FKK)"
];

const INTEREST_OPTIONS = [
  "Game Development",
  "Robotika & IoT",
  "UI/UX Design",
  "Kecerdasan Buatan (AI)",
  "Web Development",
  "Mobile App Dev",
  "Fotografi & Sinematografi",
  "Aeromodelling",
  "Sains Data",
  "Cyber Security",
  "Game Design",
];

const DEFAULT_AVATAR =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDsFBIeb4NHXrDjhqEs0A_Z2vZMkJbWsazsuptICjTWdSSESW4s0nw908cZtpp_faePul8Rp3_uty9rKj1_ajhya5XwUnwixNNyWeqmCMh-KaFD1WiOU_jn-WSt-m_qFrLX-cyYjuos2qG0yZJyhKHU6V-KRkq4-znpbxnBGFizKUybhoK4l597jjIL_w3Qiec1FGM42b1kyumeKIn0FxpJF6EQ4aweI1LCEb9Sb7I";

export function NewUserView({
  user,
  initialData,
  onSaveProfile,
  onCompleteRedirect = "/dashboard",
}: NewUserViewProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nicknameInputRef = useRef<HTMLInputElement>(null);
  const bioInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<number>(1);
  const [maxStepReached, setMaxStepReached] = useState<number>(1);
  const [activeField, setActiveField] = useState<"nickname" | "bio" | "faculty" | null>(
    "faculty"
  );

  const [nickname, setNickname] = useState(initialData?.nickname || "");
  const [bio, setbio] = useState(initialData?.bio || "");
  const [faculty, setFaculty] = useState(
    initialData?.faculty || "Fakultas Teknik Elektro dan Informatika Cerdas (FTEIC)"
  );

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>(
    initialData?.avatarUrl || DEFAULT_AVATAR
  );
  const [avatarPublicId, setAvatarPublicId] = useState<string>("");
  const [useDefaultAvatar, setUseDefaultAvatar] = useState(
    !initialData?.avatarUrl || initialData.avatarUrl === DEFAULT_AVATAR
  );

  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    initialData?.interests || ["Jelajahi Dunia Baru!"]
  );

  const [communities, setCommunities] = useState<Community[]>([]);
  const [isCommunitiesLoading, setIsCommunitiesLoading] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "saved">("idle");

  // Fetch 3 communities with different tags
  useEffect(() => {
    async function fetchCommunities() {
      setIsCommunitiesLoading(true);
      try {
        const res = await fetch("/api/community");
        const data = await res.json();
        if (res.ok && Array.isArray(data.communities)) {
          const list: Community[] = data.communities;
          const chosen: Community[] = [];
          const seenTags = new Set<string>();

          for (const item of list) {
            const firstTag = item.tags?.[0] || "General";
            if (!seenTags.has(firstTag)) {
              seenTags.add(firstTag);
              chosen.push(item);
            }
            if (chosen.length >= 3) break;
          }

          // If not enough unique tags, fill remaining up to 3
          if (chosen.length < 3) {
            for (const item of list) {
              if (!chosen.some((c) => (c.communityId || c._id) === (item.communityId || item._id))) {
                chosen.push(item);
              }
              if (chosen.length >= 3) break;
            }
          }

          setCommunities(chosen);
        }
      } catch (err) {
        console.error("Gagal mengambil data komunitas:", err);
      } finally {
        setIsCommunitiesLoading(false);
      }
    }

    fetchCommunities();
  }, []);

  const handleBioChange = (e: ChangeEvent<HTMLInputElement>) => {
    setbio(e.target.value);
    if (errorMsg) setErrorMsg(null);
  };

  const handleAvatarFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 5MB.");
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAvatarUrl(event.target.result as string);
        setUseDefaultAvatar(false);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleInterest = (interest: string) => {
    setErrorMsg(null);
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    );
  };

  const validateStep = (stepToCheck: number) => {
    if (stepToCheck === 1) {
      if (!nickname.trim()) {
        setStep(1);
        setActiveField("nickname");
        setErrorMsg("Isi nama panggilan kamu terlebih dahulu.");
        return false;
      }
    }
    return true;
  };

  const handleNextStep = async () => {
    setErrorMsg(null);
    if (!validateStep(step)) return;

    if (step < 4) {
      const nextStep = step + 1;
      setStep(nextStep);
      setMaxStepReached((prev) => Math.max(prev, nextStep));
      return;
    }

    setSubmitState("loading");

    try {
      let finalAvatarUrl = useDefaultAvatar ? "" : avatarUrl;
      let finalAvatarPublicId = avatarPublicId;

      // Upload to Cloudinary via POST /api/user/upload if a file was selected
      if (!useDefaultAvatar && avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);

        const uploadRes = await fetch("/api/user/upload", {
          method: "POST",
          body: formData,
        });

        const uploadJson = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadJson.error || "Gagal mengunggah avatar ke Cloudinary.");
        }

        finalAvatarUrl = uploadJson.url;
        finalAvatarPublicId = uploadJson.publicId;
      }

      if (onSaveProfile) {
        await onSaveProfile({
          nickname,
          bio,
          faculty,
          avatarUrl: finalAvatarUrl,
          interests: selectedInterests,
        });
      } else {
        // Panggil endpoint onboarding untuk mengubah isNewUser menjadi false di database
        const res = await fetch("/api/user/onboarding", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            faculty,
            major: faculty,
            angkatan: new Date().getFullYear(),
            bio: bio || (nickname ? `Halo, saya ${nickname}` : ""),
            interests: selectedInterests,
            avatarUrl: finalAvatarUrl,
            avatarPublicId: finalAvatarPublicId,
          }),
        });

        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.error ?? "Gagal menyimpan profil.");
        }
      }

      setSubmitState("saved");
      window.location.href = onCompleteRedirect;
    } catch (err: any) {
      setErrorMsg(err.message || "Terjadi kesalahan saat menyimpan profil.");
      setSubmitState("idle");
    }
  };

  const handlePrevStep = () => {
    setErrorMsg(null);
    if (step > 1) setStep((s) => s - 1);
  };

  const handleStepClick = (targetStep: number) => {
    if (submitState === "loading" || targetStep > maxStepReached || targetStep === step) {
      return;
    }
    setErrorMsg(null);

    if (targetStep > step) {
      for (let s = step; s < targetStep; s += 1) {
        if (!validateStep(s)) return;
      }
    }

    setStep(targetStep);
  };

  const isNicknameOpen = activeField === "nickname" || nickname.length > 0;
  const isBioOpen = activeField === "bio" || bio.length > 0;

  return (
    <div className="min-h-screen bg-surface text-on-surface antialiased flex flex-col px-4 py-8 sm:py-12">
      <div className={`w-full ${step === 3 ? `` : `max-w-[420px]`} mx-auto flex-1 flex flex-col items-center`}>
        <header className="w-full flex flex-col items-center max-w-[420px]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 mb-7 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg px-1 min-h-[44px]"
          >
            <span className="w-7 h-7 rounded-md bg-primary-container flex items-center justify-center text-white font-bold text-sm leading-none transition-transform group-hover:scale-105">
              C
            </span>
            <span className="font-bold text-lg text-on-surface tracking-tight">
              ComtoLearn
            </span>
          </Link>

          <nav aria-label="Tahapan pendaftaran" className="w-full flex items-center justify-center mb-7">
            <ol className="flex items-center justify-center">
              {STEPS.map((item, idx) => {
                const isActive = step === item.id;
                const isUnlocked = item.id <= maxStepReached;
                const isCompleted = item.id < step;

                return (
                  <li key={item.id} className="flex items-center">
                    {isActive ? (
                      <div
                        aria-current="step"
                        aria-label={`Tahap ${item.id}: ${item.label}`}
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mx-1.5 select-none cursor-default"
                      >
                        <span className="w-8 h-8 rounded-full bg-primary-container text-white text-xs font-semibold flex items-center justify-center transition-colors">
                          {item.id}
                        </span>
                      </div>
                    ) : isUnlocked ? (
                      <button
                        type="button"
                        disabled={submitState === "loading"}
                        onClick={() => handleStepClick(item.id)}
                        aria-label={`Pindah ke Tahap ${item.id}: ${item.label}`}
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mx-1.5 rounded-full cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      >
                        <span className="w-8 h-8 rounded-full bg-primary-container-soft text-primary border border-primary/20 hover:border-primary/50 text-xs font-semibold flex items-center justify-center transition-colors">
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : item.id}
                        </span>
                      </button>
                    ) : (
                      <div
                        aria-label={`Tahap ${item.id}: ${item.label} (belum selesai)`}
                        className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mx-1.5 select-none cursor-not-allowed"
                      >
                        <span className="w-8 h-8 rounded-full bg-surface text-secondary border border-line opacity-70 text-xs font-semibold flex items-center justify-center transition-colors">
                          {item.id}
                        </span>
                      </div>
                    )}
                    {idx < STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className={`w-8 sm:w-10 h-[1px] transition-colors ${
                          item.id < maxStepReached ? "bg-primary-container/40" : "bg-line"
                        }`}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </header>

        <main className="w-full flex-1">
          {step === 1 && (
            <section className="w-full text-center">
              <h1 className="text-2xl font-bold text-on-surface tracking-tight">
                Mulai Profil Belajarmu!
              </h1>
              <p className="text-sm text-secondary mt-2 mb-7">
                Kamu selalu bisa mengubahnya nanti.
              </p>

              <form
                className="w-full space-y-3 text-left"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleNextStep();
                }}
              >
                <div
                  onClick={() => {
                    setActiveField("nickname");
                    nicknameInputRef.current?.focus();
                  }}
                  className={`rounded-lg px-4 transition-all cursor-text ${
                    isNicknameOpen
                      ? "bg-surface border-[1.5px] border-primary-container ring-3 ring-primary-container-soft/60 py-2.5"
                      : "bg-surface-dim border border-transparent py-3.5 hover:bg-line-subtle"
                  }`}
                >
                  <label
                    htmlFor="nicknameInput"
                    className={`block transition-all cursor-text ${
                      isNicknameOpen
                        ? "text-[11px] font-medium text-secondary mb-0.5"
                        : "text-sm font-normal text-secondary"
                    }`}
                  >
                    Siapa nama panggilan kamu?
                  </label>
                  <input
                    ref={nicknameInputRef}
                    id="nicknameInput"
                    type="text"
                    value={nickname}
                    onFocus={() => setActiveField("nickname")}
                    onChange={(e) => {
                      setNickname(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    maxLength={32}
                    placeholder="Contoh: Andra Seto"
                    className={`w-full bg-transparent text-sm font-semibold text-on-surface placeholder:text-secondary/50 placeholder:font-normal focus:outline-none ${
                      isNicknameOpen ? "h-5 opacity-100" : "h-0 opacity-0 pointer-events-none"
                    }`}
                  />
                </div>

                <div
                  onClick={() => {
                    setActiveField("bio");
                    bioInputRef.current?.focus();
                  }}
                  className={`rounded-lg px-4 transition-all cursor-text ${
                    isBioOpen
                      ? "bg-surface border-[1.5px] border-primary-container ring-3 ring-primary-container-soft/60 py-2.5"
                      : "bg-surface-dim border border-transparent py-3.5 hover:bg-line-subtle"
                  }`}
                >
                  <label
                    htmlFor="BioInput"
                    className={`block transition-all cursor-text ${
                      isBioOpen
                        ? "text-[11px] font-medium text-secondary mb-0.5"
                        : "text-sm font-normal text-secondary"
                    }`}
                  >
                    Perkenalkan dirimu!
                  </label>
                  <input
                    ref={bioInputRef}
                    id="BioInput"
                    type="text"
                    value={bio}
                    onFocus={() => setActiveField("bio")}
                    onChange={(e) => {
                      setbio(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    maxLength={100}
                    placeholder="Beritahu tentang diri kamu!"
                    className={`w-full bg-transparent text-sm font-semibold text-on-surface placeholder:text-secondary/50 placeholder:font-normal focus:outline-none ${
                      isBioOpen ? "h-5 opacity-100" : "h-0 opacity-0 pointer-events-none"
                    }`}
                  />
                </div>

                <div
                  onClick={() => setActiveField("faculty")}
                  className={`relative rounded-lg px-4 transition-all cursor-pointer ${
                    activeField === "faculty"
                      ? "bg-surface border-[1.5px] border-primary-container ring-3 ring-primary-container-soft/60 py-2.5"
                      : "bg-surface-dim border border-transparent py-2.5 hover:bg-line-subtle"
                  }`}
                >
                  <label
                    htmlFor="facultySelect"
                    className="block text-[11px] font-medium text-secondary mb-0.5 cursor-pointer"
                  >
                    Dari fakultas mana kamu berasal?
                  </label>
                  <div className="relative flex items-center">
                    <select
                      id="facultySelect"
                      value={faculty}
                      onFocus={() => setActiveField("faculty")}
                      onChange={(e) => setFaculty(e.target.value)}
                      className="w-full appearance-none bg-transparent pr-6 text-sm font-semibold text-on-surface focus:outline-none cursor-pointer"
                    >
                      {FACULTIES.map((fac) => (
                        <option key={fac} value={fac}>
                          {fac}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-secondary pointer-events-none absolute right-0" />
                  </div>
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs text-destructive font-medium pt-1">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-3">
                  <button
                    type="submit"
                    className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Lanjutkan
                  </button>
                </div>
              </form>
            </section>
          )}

          {step === 2 && (
            <section className="w-full text-center">
              <h1 className="text-2xl font-bold text-on-surface tracking-tight">
                Pasang Foto Profil
              </h1>
              <p className="text-sm text-secondary mt-2 mb-7">
                Agar teman diskusi dan mentor UKM mudah mengenalimu.
              </p>

              <div className="w-full space-y-3 text-left">
                <div className="bg-surface-dim rounded-lg p-4 flex items-center gap-4 border border-line-subtle">
                  <div className="w-16 h-16 rounded-full bg-primary-container-soft flex items-center justify-center overflow-hidden shrink-0 border border-line">
                    {useDefaultAvatar ? (
                      <User className="w-8 h-8 text-primary" />
                    ) : (
                      <Image
                        src={avatarUrl}
                        alt="Pratinjau foto profil"
                        width={64}
                        height={64}
                        unoptimized
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-on-surface truncate">
                      {nickname || "Mahasiswa"}
                    </p>
                    <p className="text-xs text-secondary truncate">@{user?.name ? user.name.toLowerCase().replace(/\s+/g, "_") : "username"}</p>
                    <p className="text-[11px] text-secondary mt-1">
                      Format .jpg atau .png, maks 5MB.
                    </p>
                  </div>
                </div>

                <label className="w-full h-11 px-4 rounded-lg bg-surface border-[1.5px] border-primary-container text-primary text-sm font-medium flex items-center justify-center gap-2 cursor-pointer hover:bg-accent-soft transition-colors focus-within:ring-2 focus-within:ring-primary">
                  <Upload className="w-4 h-4" />
                  <span>Pilih Foto dari Perangkat</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png, image/jpeg"
                    className="sr-only"
                    onChange={handleAvatarFileChange}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setUseDefaultAvatar(true);
                    setErrorMsg(null);
                  }}
                  className={`w-full h-11 px-4 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    useDefaultAvatar
                      ? "bg-primary-container-soft text-primary"
                      : "bg-surface-dim text-secondary hover:text-on-surface"
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>Gunakan Avatar Default Kampus</span>
                </button>

                {errorMsg && (
                  <p role="alert" className="text-xs text-destructive font-medium pt-1">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-3 space-y-2">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Lanjutkan
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="w-full min-h-[44px] rounded-lg text-secondary hover:text-on-surface text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section className="w-full text-center">
              <h1 className="text-2xl font-bold text-on-surface tracking-tight">
                Join Komunitas Pertamamu!
              </h1>

              <div className="w-full flex flex-col justify-center items-center">
                {isCommunitiesLoading ? (
                  <div className="flex items-center justify-center py-12 gap-4 text-secondary">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    <p className="text-xs">Memuat rekomendasi komunitas...</p>
                  </div>
                ) : communities.length > 0 ? (
                  <div className="flex w-[80%] items-center justify-center py-4 gap-2 text-secondary">
                    {communities.map((item) => (
                      <NewCommunity key={item.communityId || item._id} item={item} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-surface-dim rounded-xl p-6 text-center text-xs text-secondary">
                    Belum ada komunitas yang terdaftar.
                  </div>
                )}

                {errorMsg && (
                  <p role="alert" className="text-xs text-destructive font-medium">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-3 flex gap-2 max-w-[420px] flex-col  ">
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Lanjutkan
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="w-full min-h-[44px] rounded-lg text-secondary hover:text-on-surface text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Kembali</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {step === 4 && (
            <section className="w-full text-center">
              <h1 className="text-2xl font-bold text-on-surface tracking-tight">
                Profil Siap Digunakan!
              </h1>
              <p className="text-sm text-secondary mt-2 mb-7">
                Pastikan detail kartu mahasiswa kamu sudah sesuai.
              </p>

              <div className="w-full space-y-3 text-left">
                <div className="bg-surface border-[1.5px] border-primary-container ring-3 ring-primary-container-soft/60 rounded-lg p-4 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-primary-container-soft flex items-center justify-center overflow-hidden shrink-0 border border-line">
                      {useDefaultAvatar ? (
                        <User className="w-6 h-6 text-primary" />
                      ) : (
                        <Image
                          src={avatarUrl}
                          alt="Avatar akhir"
                          width={48}
                          height={48}
                          unoptimized
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-on-surface truncate">
                        {nickname}
                      </p>
                      <p className="text-xs text-secondary truncate">
                        @{user?.name ? user.name.toLowerCase().replace(/\s+/g, "_") : "username"}
                      </p>
                      <p className="text-xs text-secondary flex items-center gap-1 mt-0.5">
                        <School className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{faculty}</span>
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-line-subtle">
                    <p className="text-[11px] font-medium text-secondary mb-2">
                      Minat Terpilih:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedInterests.map((interest) => (
                        <span
                          key={interest}
                          className="px-2.5 py-0.5 rounded-md bg-primary-container-soft text-primary text-xs font-medium"
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 space-y-2">
                  <button
                    type="button"
                    disabled={submitState === "loading"}
                    onClick={handleNextStep}
                    className={`w-full h-11 rounded-lg text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      submitState === "saved"
                        ? "bg-accent-mint"
                        : "bg-primary-container hover:bg-primary-hover"
                    }`}
                  >
                    {submitState === "loading" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyimpan Profil...</span>
                      </>
                    ) : submitState === "saved" ? (
                      <>
                        <Check className="w-4 h-4 stroke-[2.5]" />
                        <span>Profil Tersimpan</span>
                      </>
                    ) : (
                      <span>Masuk ke Dashboard</span>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={submitState === "loading"}
                    onClick={handlePrevStep}
                    className="w-full min-h-[44px] rounded-lg text-secondary hover:text-on-surface text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Ubah Pilihan</span>
                  </button>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
