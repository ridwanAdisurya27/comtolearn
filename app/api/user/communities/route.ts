import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getUserCommunities } from "@/lib/models/membership";
import { getCommunityById } from "@/lib/models/community";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const memberships = await getUserCommunities(session.user.id);

  // fetch community details for each membership
  const communities = await Promise.all(
    memberships.map((m) => getCommunityById(m.communityId)),
  );

  // filter out any nulls (deleted communities)
  return NextResponse.json({
    communities: communities.filter(Boolean),
  });
}