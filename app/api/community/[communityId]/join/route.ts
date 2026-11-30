import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { joinCommunity, isMember } from "@/lib/models/membership";
import { getCommunityById } from "@/lib/models/community";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> },
) {
  const { communityId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const community = await getCommunityById(communityId);
  if (!community) {
    return NextResponse.json({ error: "Community not found." }, { status: 404 });
  }

  await joinCommunity(session.user.id, communityId, "member");

  return NextResponse.json({ success: true, communityId });
}