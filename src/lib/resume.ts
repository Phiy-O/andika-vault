const PLACEHOLDER_RESUME_URL = "/resume/dummy-resume.pdf";

export function isResumeAvailable(url: string | null | undefined): url is string {
  if (!url) return false;
  return url !== PLACEHOLDER_RESUME_URL;
}

// Cloudinary free accounts block direct PDF delivery. Raw Cloudinary PDFs
// are served through the app route, which redirects to a signed download URL.
export function getResumeHref(url: string | null | undefined): string | null {
  if (!isResumeAvailable(url)) return null;
  try {
    const parsed = new URL(url);
    if (
      parsed.hostname === "res.cloudinary.com" &&
      parsed.pathname.includes("/raw/upload/")
    ) {
      return "/api/resume";
    }
  } catch {
    // Local paths and relative URLs pass through unchanged.
  }
  return url;
}
