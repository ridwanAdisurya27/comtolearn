import { db } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export type Membership = {
  communityId: string;
  userId: string;
  role: "founder" | "mentor" | "member";
  joinedAt: Date;
};

export type MemberWithProfile = {
  userId: string;
  role: Membership["role"];
  joinedAt: Date;
  name: string;
  email: string;
  avatarUrl: string;
};

export function membershipCollection() {
  return db.collection<Membership>("memberships");
}

// join a community as member
export async function joinCommunity(
  userId: string,
  communityId: string,
  role: Membership["role"] = "member",
): Promise<void> {
  const existing = await membershipCollection().findOne({ userId, communityId });
  if (existing) return; // already joined, skip

  await membershipCollection().insertOne({
    userId,
    communityId,
    role,
    joinedAt: new Date(),
  });
}

// get all communities a user has joined
export async function getUserCommunities(userId: string): Promise<Membership[]> {
  return membershipCollection()
    .find({ userId }, { sort: { joinedAt: 1 } })
    .toArray();
}

// check if user is already a member
export async function isMember(
  userId: string,
  communityId: string,
): Promise<boolean> {
  const doc = await membershipCollection().findOne({ userId, communityId });
  if (doc) return true;

  // founder is always member; auto-add to memberships if missing
  const comm = await db.collection("communities").findOne({ communityId });
  if (comm && comm.founder === userId) {
    await joinCommunity(userId, communityId, "founder");
    return true;
  }

  return false;
}



export async function getMembersByCommunity(
  communityId: string,
): Promise<MemberWithProfile[]> {
  const memberships = await membershipCollection()
    .find({ communityId }, { sort: { joinedAt: 1 } })
    .toArray();

  if (memberships.length === 0) return [];

  const userIds = memberships.map((m) => m.userId);

  // fetch from user collection using _id
  // try ObjectId first, fall back to plain string
  const objectIds = userIds.flatMap((id) => {
    try {
      return [new ObjectId(id)];
    } catch {
      return [];
    }
  });

  const users = await db
    .collection("user")
    .find({
      $or: [
        { _id: { $in: objectIds } },
        { _id: { $in: userIds as any } },
      ],
    })
    .toArray();

  // fetch avatarUrl from profiles collection
  const profiles = await db
    .collection("profiles")
    .find({ userId: { $in: userIds } })
    .toArray();

  // map using string version of _id
  const userMap = new Map(users.map((u) => [String(u._id), u]));
  const profileMap = new Map(profiles.map((p) => [p.userId, p]));

  return memberships.map((m) => ({
    userId: m.userId,
    role: m.role,
    joinedAt: m.joinedAt,
    name: userMap.get(m.userId)?.name ?? "Unknown",
    email: userMap.get(m.userId)?.email ?? "",
    avatarUrl: profileMap.get(m.userId)?.avatarUrl ?? "",
  }));
}

// update a member's role (promote/demote)
export async function updateMemberRole(
  communityId: string,
  userId: string,
  role: "mentor" | "member",
): Promise<void> {
  await membershipCollection().updateOne(
    { communityId, userId },
    { $set: { role } },
  );
}