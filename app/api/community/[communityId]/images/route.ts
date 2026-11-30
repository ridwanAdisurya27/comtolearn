import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import {
  getCommunityById,
  updateCommunityImages,
} from "@/lib/models/community";
import { deleteImage } from "@/lib/cloudinary";

export async function PATCH(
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

  // only the founder can change images
  if (community.founder !== session.user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { photoProfileCommunity, photoProfilePublicId, bannerCommunity, bannerPublicId } =
    await req.json();

  // delete old images from Cloudinary before replacing
  if (photoProfilePublicId && community.photoProfilePublicId) {
    await deleteImage(community.photoProfilePublicId);
  }
  if (bannerPublicId && community.bannerPublicId) {
    await deleteImage(community.bannerPublicId);
  }

  await updateCommunityImages(communityId, {
    photoProfileCommunity,
    photoProfilePublicId,
    bannerCommunity,
    bannerPublicId,
  });

  return NextResponse.json({ success: true });
}