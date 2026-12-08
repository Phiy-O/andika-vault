const FALLBACK_SITE_URL = "https://andika-portfolio.my.id";

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXTAUTH_URL ||
    FALLBACK_SITE_URL;

  return configured.replace(/\/+$/, "");
}

export const DEFAULT_OG_IMAGE = "/images/og-default.jpg";

export const DEFAULT_SITE_TITLE = "Andika | Portofolio";

export const DEFAULT_SITE_DESCRIPTION =
  "The portfolio and journal of Andika, a software engineer creating thoughtful digital products.";
