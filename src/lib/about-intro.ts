import { sanitizeContent } from "./sanitize";
import { SITE_SETTINGS_DEFAULTS } from "./validations/site-settings";

const DEFAULT_INTRO_HTML = `<p>${SITE_SETTINGS_DEFAULTS.aboutIntro}</p>`;

function hasVisibleText(html: string): boolean {
  return (
    html
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/gi, " ")
      .replace(/\s+/g, " ")
      .trim().length > 0
  );
}

export function resolveAboutIntroHtml(value: string): string {
  const sanitized = sanitizeContent(value ?? "");
  if (!hasVisibleText(sanitized)) return DEFAULT_INTRO_HTML;
  return sanitized;
}
