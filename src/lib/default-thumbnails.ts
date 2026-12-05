// Central default thumbnails. Keep these paths in sync with public/images/thumbnails.
export const DEFAULT_BLOG_THUMBNAIL = "/images/thumbnails/blog-default.webp";
export const DEFAULT_ACHIEVEMENT_THUMBNAIL =
  "/images/thumbnails/achievements-default.webp";
export const DEFAULT_PROJECT_THUMBNAIL =
  "/images/thumbnails/project-default.webp";

// Older placeholder files that no longer exist in public/images/thumbnails.
const LEGACY_DEFAULT_THUMBNAILS = new Set([
  "/images/thumbnails/achievements-default.png",
  "/images/thumbnails/blog-default.png",
  "/images/thumbnails/projects-thumbnail.png",
  "/images/thumbnails/blog-ai.png",
  "/images/thumbnails/blog-web.png",
  "/images/thumbnails/blog-personal.png",
  "/images/thumbnails/blog-tutorial.png",
]);

// Use the stored thumbnail when present, otherwise fall back to the shared default.
export function resolveThumbnail(
  value: string | null | undefined,
  fallback: string,
): string {
  const thumbnail = value?.trim();
  if (!thumbnail || LEGACY_DEFAULT_THUMBNAILS.has(thumbnail)) return fallback;
  return thumbnail;
}
