import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { getAllCommunities, communityCollection, createCommunity } from "@/lib/models/community";
import { joinCommunity } from "@/lib/models/membership";

export async function GET(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || "";
    const tag = searchParams.get("tag")?.trim() || "";

    const query: Record<string, any> = {};

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: "i" } },
        { bio: { $regex: q, $options: "i" } },
      ];
    }

    if (tag && tag.toLowerCase() !== "semua") {
      query.tags = { $regex: `^${tag}$`, $options: "i" };
    }

    const communities = await communityCollection()
      .find(query, { sort: { createdAt: -1 } })
      .toArray();

    return NextResponse.json({ communities });
  } catch (error: any) {
    console.error("Error fetching communities:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      bio,
      tags,
      isPrivate,
      photoProfileCommunity,
      photoProfilePublicId,
      bannerCommunity,
      bannerPublicId,
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Nama komunitas wajib diisi." },
        { status: 400 }
      );
    }

    const community = await createCommunity(session.user.id, {
      name: name.trim(),
      bio: bio ? bio.trim() : "",
      tags: Array.isArray(tags) ? tags : [],
      isPrivate: Boolean(isPrivate),
      photoProfileCommunity: photoProfileCommunity ?? "",
      photoProfilePublicId: photoProfilePublicId ?? "",
      bannerCommunity: bannerCommunity ?? "",
      bannerPublicId: bannerPublicId ?? "",
    });

    await joinCommunity(session.user.id, community.communityId, "founder");

    return NextResponse.json({ success: true, community });
  } catch (error: any) {
    console.error("Error creating community:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
