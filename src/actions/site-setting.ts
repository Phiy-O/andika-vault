"use server";

import { revalidatePath } from "next/cache";
import { siteSettingService } from "@/src/services";
import { siteSettingsSchema } from "@/src/lib/validations/site-settings";
import type { SiteSettings } from "@/src/lib/validations/site-settings";
import { requireAdmin } from "@/src/lib/auth";
import { revalidatePublicContent } from "@/src/lib/revalidate-public";
import { actionError } from "./action-error";

type ActionResult<T> = { data?: T; error?: string };

export async function getSiteSettings(): Promise<ActionResult<SiteSettings>> {
  try {
    const settings = await siteSettingService.get();
    return { data: settings };
  } catch (e) {
    console.error("[site-setting] failed to load settings", e);
    return { error: actionError(e, "Failed to fetch settings") };
  }
}

export async function updateSiteSettings(
  input: SiteSettings
): Promise<ActionResult<SiteSettings>> {
  if (!(await requireAdmin())) return { error: "Unauthorized" };
  try {
    const parsed = siteSettingsSchema.parse(input);
    const settings = await siteSettingService.update(parsed);
    revalidatePublicContent();
    // The admin layout reads the profile (name, role, avatar) from the
    // database, so its cached RSC payload must be refreshed as well. Without
    // this the sidebar/navbar keep the profile from the last build/deploy.
    revalidatePath("/admin", "layout");
    return { data: settings };
  } catch (e) {
    // The client only receives a safe fallback, so the real cause has to be
    // visible in server logs (connection limits, validation, revalidation).
    console.error("[site-setting] failed to update settings", e);
    return { error: actionError(e, "Failed to update settings") };
  }
}
