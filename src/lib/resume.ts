const PLACEHOLDER_RESUME_URL = "/resume/dummy-resume.pdf";

export function isResumeAvailable(url: string | null | undefined): url is string {
  if (!url) return false;
  return url !== PLACEHOLDER_RESUME_URL;
}
