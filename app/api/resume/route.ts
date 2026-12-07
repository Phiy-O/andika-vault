import { NextResponse } from "next/server";
import { siteSettingService } from "@/src/services";
import { getResumeDownloadUrl, publicIdFromUrl } from "@/src/lib/cloudinary";
import { isResumeAvailable } from "@/src/lib/resume";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const settings = await siteSettingService.get();
  if (!isResumeAvailable(settings.resumeUrl)) {
    return new NextResponse("Resume not available", { status: 404 });
  }

  const publicId = publicIdFromUrl(settings.resumeUrl);
  const target = publicId
    ? getResumeDownloadUrl(publicId)
    : new URL(settings.resumeUrl, request.url);

  const response = NextResponse.redirect(target);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
