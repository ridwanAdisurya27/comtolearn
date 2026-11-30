import { db } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import type { Community } from "@/lib/types/community";
import { joinCommunity } from "./membership";

// get the collection once, reuse everywhere
export function communityCollection() {
  return db.collection<Community>("communities");
}

// CREATE a new community
export async function createCommunity(
  founderId: string,
  data: {
    name: string;
    bio: string;
    tags: string[];
    isPrivate: boolean;
    photoProfileCommunity?: string;
    photoProfilePublicId?: string;
    bannerCommunity?: string;
    bannerPublicId?: string;
  },
): Promise<Community> {
  const now = new Date();

  const community: Community = {
    communityId: new ObjectId().toString(),
    founder: founderId,
    name: data.name,
    bio: data.bio,
    tags: data.tags,
    isPrivate: data.isPrivate,
    photoProfileCommunity: data.photoProfileCommunity ?? "",
    photoProfilePublicId: data.photoProfilePublicId ?? "",
    bannerCommunity: data.bannerCommunity ?? "",
    bannerPublicId: data.bannerPublicId ?? "",
    createdAt: now,
    updatedAt: now,
  };

  await communityCollection().insertOne(community);
    // auto-join creator as founder
  await joinCommunity(founderId, community.communityId, "founder");
  return community;
}

// READ one community by its ID
export async function getCommunityById(
  communityId: string,
): Promise<Community | null> {
  return communityCollection().findOne({ communityId });
}

// READ all communities (for the directory)
export async function getAllCommunities(): Promise<Community[]> {
  return communityCollection()
    .find({}, { sort: { createdAt: -1 } })
    .toArray();
}

// UPDATE community images (called after Cloudinary upload)
export async function updateCommunityImages(
  communityId: string,
  data: {
    photoProfileCommunity?: string;
    photoProfilePublicId?: string;
    bannerCommunity?: string;
    bannerPublicId?: string;
  },
): Promise<void> {
  await communityCollection().updateOne(
    { communityId },
    {
      $set: {
        ...data,
        updatedAt: new Date(),
      },
    },
  );
}

// UPDATE community info (name, bio, tags, isPrivate)
export async function updateCommunityInfo(
  communityId: string,
  data: {
    name?: string;
    bio?: string;
    tags?: string[];
    isPrivate?: boolean;
  },
): Promise<void> {
  await communityCollection().updateOne(
    { communityId },
    {
      $set: {
        ...data,
        updatedAt: new Date(),
      },
    },
  );
}

// DELETE a community
export async function deleteCommunity(communityId: string): Promise<void> {
  await communityCollection().deleteOne({ communityId });
}