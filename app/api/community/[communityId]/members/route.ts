import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getMembersByCommunity, isMember, updateMemberRole } from "@/lib/models/membership";
import { db } from "@/lib/mongodb";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> },
) {
  const { communityId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // only members of the community can see the member list
  const member = await isMember(session.user.id, communityId);
  if (!member) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const members = await getMembersByCommunity(communityId);

  // group by role for the sidebar's section structure
  const founders = members.filter((m) => m.role === "founder");
  const mentors = members.filter((m) => m.role === "mentor");
  const regularMembers = members.filter((m) => m.role === "member");

  return NextResponse.json({ founders, mentors, members: regularMembers });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> },
) {
  const { communityId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Verify that requester is founder of this community
  const community = await db.collection("communities").findOne({ communityId });
  if (!community) {
    return NextResponse.json({ error: "Komunitas tidak ditemukan." }, { status: 404 });
  }

  const requesterMembership = await db.collection("memberships").findOne({
    communityId,
    userId: session.user.id,
  });

  const isFounder =
    community.founder === session.user.id || requesterMembership?.role === "founder";

  if (!isFounder) {
    return NextResponse.json(
      { error: "Hanya founder yang berhak mempromosikan atau mendemosikan anggota." },
      { status: 403 },
    );
  }

  const body = await req.json();
  const { targetUserId, role } = body;

  if (!targetUserId || !["mentor", "member"].includes(role)) {
    return NextResponse.json({ error: "Role tidak valid." }, { status: 400 });
  }

  if (targetUserId === community.founder) {
    return NextResponse.json(
      { error: "Tidak dapat mengubah role founder." },
      { status: 400 },
    );
  }

  await updateMemberRole(communityId, targetUserId, role);

  // Update denormalized message senderRole in this community
  await db.collection("messages").updateMany(
    { communityId, senderId: targetUserId },
    { $set: { senderRole: role } },
  );

  return NextResponse.json({ success: true, targetUserId, role });
}