import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { saveMessage, getMessages } from "@/lib/models/message";
import { isMember, membershipCollection } from "@/lib/models/membership";
import { getProfile } from "@/lib/models/user-profile";

// GET /api/community/:communityId/messages
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> },
) {
  const { communityId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const member = await isMember(session.user.id, communityId);
  if (!member) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const messages = await getMessages(communityId);
  return NextResponse.json({ messages });
}

// POST /api/community/:communityId/messages
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> },
) {
  const { communityId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // check membership and get role
  const isUserMember = await isMember(session.user.id, communityId);
  if (!isUserMember) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const membership = await membershipCollection().findOne({
    userId: session.user.id,
    communityId,
  });

  const body = await req.json();
  const { content } = body;

  if (!content || typeof content !== "string" || content.trim().length === 0) {
    return NextResponse.json({ error: "Message cannot be empty." }, { status: 400 });
  }

  if (content.trim().length > 2000) {
    return NextResponse.json(
      { error: "Message must be under 2000 characters." },
      { status: 400 },
    );
  }

  // get avatar from profile
  const profile = await getProfile(session.user.id);

  const message = await saveMessage({
    communityId,
    senderId: session.user.id,
    senderName: session.user.name,
    senderRole: membership?.role ?? "member",
    senderAvatar: profile?.avatarUrl ?? "",
    content: content.trim(),
  });

  return NextResponse.json({ message }, { status: 201 });
}