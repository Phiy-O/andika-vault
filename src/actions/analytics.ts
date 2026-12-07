"use server";

import { requireAdmin } from "@/src/lib/auth";
import {
  VercelAnalyticsError,
  vercelAnalyticsService,
} from "@/src/services";
import type {
  AnalyticsRange,
  AnalyticsSummary,
} from "@/src/services/vercel-analytics";
import { actionError } from "./action-error";

type ActionResult<T> = { data?: T; error?: string };

export async function getAnalytics(
  range: AnalyticsRange = "7d"
): Promise<ActionResult<AnalyticsSummary>> {
  if (!(await requireAdmin())) return { error: "Unauthorized" };

  try {
    return { data: await vercelAnalyticsService.getSummary(range) };
  } catch (error) {
    if (error instanceof VercelAnalyticsError) {
      if (error.status === 401 || error.status === 403) {
        return {
          error:
            "Vercel rejected the analytics token. Create a new token with access to this project's scope, then update VERCEL_TOKEN and redeploy.",
        };
      }

      if (error.status === 404) {
        return {
          error:
            "Vercel could not find this project. Check VERCEL_PROJECT_ID and VERCEL_TEAM_ID or VERCEL_TEAM_SLUG.",
        };
      }

      if (error.status === 429) {
        return {
          error: "Vercel Analytics rate limit reached. Try again in a minute.",
        };
      }
    }

    return { error: actionError(error, "Failed to load analytics") };
  }
}
