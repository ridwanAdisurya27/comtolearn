import { db } from "@/lib/mongodb";
import type { UserProfile } from "@/lib/types/user-profile";

export function profileCollection() {
  return db.collection<UserProfile>("profiles");
}

// called right after sign-up to seed an empty profile
export async function createEmptyProfile(userId: string): Promise<void> {
  const existing = await profileCollection().findOne({ userId });
  if (existing) return; // don't overwrite if already exists

  await profileCollection().insertOne({
    userId,
    faculty: "",
    bio: "",
    interests : [],
    avatarUrl: "",
    avatarPublicId: "",
    isNewUser: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

// called when onboarding form is submitted
export async function completeOnboarding(
  userId: string,
  data: {
    faculty: string;
    bio: string;
    interests: string[];
    avatarUrl?: string;
    avatarPublicId?: string;
  },
): Promise<void> {
  await profileCollection().updateOne(
    { userId },
    {
      $set: {
        ...data,
        isNewUser: false,
        updatedAt: new Date(),
      },
    },
  );
}

// called on every login to decide where to redirect
export async function getProfile(
  userId: string,
): Promise<UserProfile | null> {
  const profile = await profileCollection().findOne({ userId });
  if (profile) return profile;

  // Fallback: jika user belum memiliki dokumen di collection profiles,
  // buatkan dokumen profil baru secara otomatis agar tidak undefined/null
  try {
    const newProfile: UserProfile = {
      userId,
      faculty: "",
      bio: "",
      interests: [],
      avatarUrl: "",
      avatarPublicId: "",
      isNewUser: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await profileCollection().insertOne(newProfile);
    return newProfile;
  } catch {
    return null;
  }
}