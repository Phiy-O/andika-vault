import { NextResponse } from "next/server";
import { requireAdmin } from "@/src/lib/auth";
import {
  getUploadSignature,
  CLOUDINARY_FOLDER,
} from "@/src/lib/cloudinary";

const RESOURCE_TYPES = new Set(["image", "raw"]);

export async function GET(request: Request) {
  if (!(await requireAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const resourceType = new URL(request.url).searchParams.get("resourceType") ?? "image";
  if (!RESOURCE_TYPES.has(resourceType)) {
    return NextResponse.json({ error: "Unsupported resource type" }, { status: 400 });
  }

  const { timestamp, signature } = getUploadSignature();

  return NextResponse.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    folder: CLOUDINARY_FOLDER,
    resourceType,
    timestamp,
    signature,
  });
}
