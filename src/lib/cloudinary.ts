import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const CLOUDINARY_FOLDER = "andika-vault";

// Signed-upload params: client uploads directly to Cloudinary using this
// signature, so the API secret never leaves the server.
// NOTE: Cloudinary EXCLUDES api_key, resource_type, cloud_name and file from
// signature verification — so they must not be part of the signed payload.
export function getUploadSignature() {
  const timestamp = Math.round(Date.now() / 1000);
  const params = {
    timestamp,
    folder: CLOUDINARY_FOLDER,
  };
  const signature = cloudinary.utils.api_sign_request(
    params,
    cloudinary.config().api_secret!
  );
  return { timestamp, signature };
}

// Delete an asset by its public_id. Returns true if deleted.
export async function deleteCloudinaryAsset(publicId: string, resourceType: "image" | "raw" = "image") {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
    return result.result === "ok";
  } catch {
    return false;
  }
}

// Signed download URL for raw PDF assets. Direct raw PDF delivery is blocked
// on free Cloudinary accounts, but the authenticated download endpoint works.
export function getResumeDownloadUrl(publicId: string) {
  return cloudinary.utils.private_download_url(publicId, "pdf", {
    resource_type: "raw",
    type: "upload",
    expires_at: Math.round(Date.now() / 1000) + 60 * 60,
  });
}

export function resourceTypeFromUrl(url: string): "image" | "raw" {
  try {
    return new URL(url).pathname.includes("/raw/upload/") ? "raw" : "image";
  } catch {
    return "image";
  }
}

// Extract public_id from a Cloudinary image or raw URL.
export function publicIdFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== `res.cloudinary.com`) return null;
    if (parsed.pathname.split("/")[1] !== process.env.CLOUDINARY_CLOUD_NAME) return null;
    // Locate our folder marker directly so optional transformation segments
    // (f_auto,q_auto, c_fill,w_300, ...) and version prefixes are irrelevant.
    const marker = `/${CLOUDINARY_FOLDER}/`;
    const index = parsed.pathname.indexOf(marker);
    const resourceType = resourceTypeFromUrl(url);
    if (index === -1 || (!parsed.pathname.includes("/image/upload/") && !parsed.pathname.includes("/raw/upload/"))) return null;
    const publicId = parsed.pathname.slice(index + marker.length);
    return `${CLOUDINARY_FOLDER}/${resourceType === "image" ? publicId.replace(/\.[a-z0-9]+$/i, "") : publicId}`;
  } catch {
    return null;
  }
}

export default cloudinary;
