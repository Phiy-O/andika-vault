import {
  SITE_SETTINGS_DEFAULTS,
  type SiteSettings,
} from "@/src/lib/validations/site-settings";
import {
  DEFAULT_SITE_DESCRIPTION,
  getSiteUrl,
} from "./site-url";

type JsonLdObject = Record<string, unknown>;

type BreadcrumbItem = {
  name: string;
  url: string;
};

type BlogPostingInput = {
  title: string;
  excerpt: string;
  slug: string;
  category: string;
  tags: string[];
  publishedAt: Date | string;
  updatedAt: Date | string;
  image?: string | null;
  authorName?: string;
};

function resolveSettings(settings?: SiteSettings | null): SiteSettings {
  return settings ?? SITE_SETTINGS_DEFAULTS;
}

function absoluteUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  const siteUrl = getSiteUrl();
  return `${siteUrl}${value.startsWith("/") ? "" : "/"}${value}`;
}

function socialProfiles(settings: SiteSettings): string[] {
  return [
    settings.linkedinUrl,
    settings.githubUrl,
    settings.instagramUrl,
    settings.threadsUrl,
  ]
    .map((value) => absoluteUrl(value))
    .filter((value): value is string => Boolean(value));
}

function isoDate(value: Date | string): string | undefined {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
}

export function buildWebsiteSchema(
  settings?: SiteSettings | null
): JsonLdObject {
  const resolved = resolveSettings(settings);
  const siteUrl = getSiteUrl();

  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Andika Portfolio",
    alternateName: ["Andika Vio Pratama", "andika-portfolio.my.id"],
    url: siteUrl,
    description: DEFAULT_SITE_DESCRIPTION,
    inLanguage: "id",
    publisher: {
      "@type": "Person",
      name: resolved.aboutName,
      url: siteUrl,
    },
  };
}

export function buildPersonSchema(
  settings?: SiteSettings | null
): JsonLdObject {
  const resolved = resolveSettings(settings);
  const siteUrl = getSiteUrl();
  const image = absoluteUrl(resolved.adminAvatarUrl);
  const profiles = socialProfiles(resolved);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resolved.aboutName,
    url: siteUrl,
    ...(image ? { image } : {}),
    jobTitle: resolved.aboutRole,
    description: resolved.aboutFocus,
    alumniOf: "Universitas Alma Ata",
    ...(profiles.length > 0 ? { sameAs: profiles } : {}),
  };
}

export function buildBlogPostingSchema(
  post: BlogPostingInput
): JsonLdObject {
  const siteUrl = getSiteUrl();
  const postUrl = `${siteUrl}/blog/${post.slug}`;
  const published = isoDate(post.publishedAt);
  const modified = isoDate(post.updatedAt);
  const image = absoluteUrl(post.image);
  const authorName = post.authorName?.trim() || "Andika Vio Pratama";

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    url: postUrl,
    headline: post.title,
    description: post.excerpt,
    ...(image ? { image: [image] } : {}),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: { "@type": "Person", name: authorName, url: siteUrl },
    publisher: { "@type": "Person", name: authorName, url: siteUrl },
    articleSection: post.category,
    ...(post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
    inLanguage: "id",
  };
}

export function buildBreadcrumbSchema(
  items: BreadcrumbItem[]
): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
