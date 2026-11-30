import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/session";
import { headers } from "next/headers";
import { uploadImage } from "@/lib/cloudinary";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: NextRequest) {
  // check session
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const type = formData.get("type") as string | null; // "profile" or "banner"

  if (!file || !type) {
    return NextResponse.json({ error: "Missing file or type." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP are accepted." },
      { status: 400 },
    );
  }

  if (file.size > MAX_SIZE_BYTES) {
    return NextResponse.json(
      { error: "File must be under 5 MB." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const folder = type === "banner"
    ? "comtolearn/banners"
    : "comtolearn/communities";

  const { url, publicId } = await uploadImage(buffer, folder);

  return NextResponse.json({ url, publicId });
}