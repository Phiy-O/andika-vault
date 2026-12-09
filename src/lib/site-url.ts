const FALLBACK_SITE_URL = "https://andika-portfolio.my.id";

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    FALLBACK_SITE_URL;

  return configured.replace(/\/+$/, "");
}

export const DEFAULT_OG_IMAGE = "/images/og-default.jpg";

export const DEFAULT_SITE_TITLE =
  "Andika Vio Pratama | Software Engineer and Informatics Student";

export const DEFAULT_SITE_DESCRIPTION =
  "The portfolio and journal of Andika Vio Pratama, a software engineer and Informatics student creating thoughtful digital products.";
