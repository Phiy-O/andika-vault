import { siteSettingRepo } from "@/src/repositories";
import {
  siteSettingsSchema,
  type SiteSettings,
} from "@/src/lib/validations/site-settings";
import { withTransientRetry } from "@/src/lib/prisma-retry";

export const siteSettingService = {
  async get() {
    return siteSettingRepo.getAll();
  },

  async update(input: SiteSettings) {
    const parsed = siteSettingsSchema.parse(input);
    // Upserts are idempotent, so a dropped pooler connection can be retried
    // without risking duplicate rows or partial settings.
    await withTransientRetry(() => siteSettingRepo.upsertMany(parsed));
    return parsed;
  },
};
