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

function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Resolve rich-text intro HTML into a single plain-text sentence for compact
 * surfaces such as the article author card. Empty editor content falls back to
 * the default intro instead of leaking `<p class="lexkit-paragraph">` markup.
 */
export function resolveAboutIntroText(value: string): string {
  const text = htmlToText(sanitizeContent(value ?? ""));
  return text || SITE_SETTINGS_DEFAULTS.aboutIntro;
}
