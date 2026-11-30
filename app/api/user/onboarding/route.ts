import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { completeOnboarding, getProfile } from "@/lib/models/user-profile";

// GET /api/user/onboarding — returns the current user's profile
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await getProfile(session.user.id);

  if (!profile) {
    return NextResponse.json({ error: "Profile not found." }, { status: 404 });
  }

  return NextResponse.json({ profile });
}

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { faculty, bio, interests, avatarUrl, avatarPublicId } = body;

  // basic validation
  if (!faculty ) {
    return NextResponse.json(
      { error: "NRP, fakultas, jurusan, dan angkatan wajib diisi." },
      { status: 400 },
    );
  }

  await completeOnboarding(session.user.id, {
    faculty,
    bio: bio ?? "",
    interests: Array.isArray(interests) ? interests : [],
    avatarUrl: avatarUrl ?? "",
    avatarPublicId: avatarPublicId ?? "",
  });

  return NextResponse.json({ success: true });
}