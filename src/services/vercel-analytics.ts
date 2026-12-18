const API_BASE = "https://api.vercel.com";

export type AnalyticsRange = "7d" | "30d";

export type AnalyticsMetricRow = {
  label: string;
  pageviews: number;
  visitors: number;
};

export type AnalyticsDailyPoint = {
  date: string;
  pageviews: number;
  visitors: number;
};

export type AnalyticsSummary = {
  configured: boolean;
  range: AnalyticsRange;
  since: string;
  until: string;
  totals: {
    pageviews: number;
    visitors: number;
  };
  daily: AnalyticsDailyPoint[];
  topPages: AnalyticsMetricRow[];
  topReferrers: AnalyticsMetricRow[];
  topCountries: AnalyticsMetricRow[];
  devices: AnalyticsMetricRow[];
  browsers: AnalyticsMetricRow[];
  generatedAt: string;
};

type AggregateRow = {
  timestamp?: string;
  pageviews?: number;
  visitors?: number;
  requestPath?: string;
  referrerHostname?: string;
  country?: string;
  deviceType?: string;
  browserName?: string;
};

type AggregateResponse = {
  data?: AggregateRow[];
};

type CountResponse = {
  data?: {
    visitors?: number;
    pageviews?: number;
  };
};

type AnalyticsConfig = {
  token: string;
  projectId: string;
  teamId?: string;
  teamSlug?: string;
};

export class VercelAnalyticsError extends Error {
  readonly status: number;

  constructor(status: number, detail: string) {
    super(detail || `Vercel Analytics request failed with status ${status}`);
    this.name = "VercelAnalyticsError";
    this.status = status;
  }
}

function getConfig(): AnalyticsConfig | null {
  const token = process.env.VERCEL_TOKEN?.trim();
  const projectId = process.env.VERCEL_PROJECT_ID?.trim();

  if (!token || !projectId) return null;

  return {
    token,
    projectId,
    teamId: process.env.VERCEL_TEAM_ID?.trim() || undefined,
    teamSlug: process.env.VERCEL_TEAM_SLUG?.trim() || undefined,
  };
}

function toDateString(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getWindow(range: AnalyticsRange) {
  const days = range === "7d" ? 7 : 30;
  const until = new Date();
  const since = new Date(until);
  since.setUTCDate(since.getUTCDate() - (days - 1));

  return { since: toDateString(since), until: toDateString(until) };
}

function emptySummary(
  range: AnalyticsRange,
  since: string,
  until: string
): AnalyticsSummary {
  return {
    configured: false,
    range,
    since,
    until,
    totals: { pageviews: 0, visitors: 0 },
    daily: [],
    topPages: [],
    topReferrers: [],
    topCountries: [],
    devices: [],
    browsers: [],
    generatedAt: new Date().toISOString(),
  };
}

async function requestAggregate(
  config: AnalyticsConfig,
  window: { since: string; until: string },
  options: { by?: string; limit?: number; revalidate?: number } = {}
): Promise<AggregateResponse> {
  const search = new URLSearchParams({
    projectId: config.projectId,
    since: window.since,
    until: window.until,
  });

  if (options.by) search.set("by", options.by);
  if (options.limit) search.set("limit", String(options.limit));
  if (config.teamId) search.set("teamId", config.teamId);
  else if (config.teamSlug) search.set("slug", config.teamSlug);

  const response = await fetch(
    `${API_BASE}/v1/query/web-analytics/visits/aggregate?${search.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      ...(options.revalidate
        ? { next: { revalidate: options.revalidate } }
        : { cache: "no-store" as const }),
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new VercelAnalyticsError(response.status, detail);
  }

  return (await response.json()) as AggregateResponse;
}

async function requestCount(
  config: AnalyticsConfig,
  window: { since: string; until: string }
): Promise<CountResponse> {
  const search = new URLSearchParams({
    projectId: config.projectId,
    since: window.since,
    until: window.until,
  });

  if (config.teamId) search.set("teamId", config.teamId);
  else if (config.teamSlug) search.set("slug", config.teamSlug);

  const response = await fetch(
    `${API_BASE}/v1/query/web-analytics/visits/count?${search.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new VercelAnalyticsError(response.status, detail);
  }

  return (await response.json()) as CountResponse;
}

function countryLabel(code: string) {
  try {
    return (
      new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ??
      code
    );
  } catch {
    return code;
  }
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function toNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function toRows(
  rows: AggregateRow[] | undefined,
  key: keyof AggregateRow,
  options: { fallback?: string; mapLabel?: (value: string) => string } = {}
): AnalyticsMetricRow[] {
  const { fallback = "Unknown", mapLabel } = options;

  return (rows ?? [])
    .map((row) => {
      const raw = row[key];
      const value = typeof raw === "string" ? raw.trim() : "";

      return {
        label: value ? (mapLabel ? mapLabel(value) : value) : fallback,
        pageviews: toNumber(row.pageviews),
        visitors: toNumber(row.visitors),
      };
    })
    .filter((row) => row.pageviews > 0 || row.visitors > 0)
    .sort((a, b) => b.pageviews - a.pageviews);
}

export function mapBlogPostViews(
  rows: AggregateRow[] | undefined,
): Record<string, number> {
  const views: Record<string, number> = {};

  for (const row of rows ?? []) {
    const raw =
      typeof row.requestPath === "string" ? row.requestPath.trim() : "";
    if (!raw) continue;

    const path = raw.split(/[?#]/)[0];
    const match = path.match(/^\/blog\/([^/]+)\/?$/);
    if (!match) continue;

    const slug = match[1];
    views[slug] = (views[slug] ?? 0) + toNumber(row.pageviews);
  }

  return views;
}

export const vercelAnalyticsService = {
  async getSummary(range: AnalyticsRange): Promise<AnalyticsSummary> {
    const { since, until } = getWindow(range);
    const config = getConfig();

    if (!config) return emptySummary(range, since, until);

    const [daily, pages, referrers, countries, devices, browsers, count] =
      await Promise.all([
        requestAggregate(config, { since, until }, { by: "day", limit: 31 }),
        requestAggregate(
          config,
          { since, until },
          { by: "requestPath", limit: 6 }
        ),
        requestAggregate(
          config,
          { since, until },
          { by: "referrerHostname", limit: 5 }
        ),
        requestAggregate(config, { since, until }, { by: "country", limit: 5 }),
        requestAggregate(
          config,
          { since, until },
          { by: "deviceType", limit: 3 }
        ),
        requestAggregate(
          config,
          { since, until },
          { by: "browserName", limit: 5 }
        ),
        requestCount(config, { since, until }).catch(() => null),
      ]);

    const dailyPoints = (daily.data ?? [])
      .map((row) => ({
        date: row.timestamp ?? "",
        pageviews: toNumber(row.pageviews),
        visitors: toNumber(row.visitors),
      }))
      .filter((point) => point.date)
      .sort((a, b) => a.date.localeCompare(b.date));

    const summed = dailyPoints.reduce(
      (acc, point) => ({
        pageviews: acc.pageviews + point.pageviews,
        visitors: acc.visitors + point.visitors,
      }),
      { pageviews: 0, visitors: 0 }
    );

    const countData = count?.data;
    const totalValues = countData
      ? {
          pageviews:
            countData.pageviews === undefined
              ? summed.pageviews
              : toNumber(countData.pageviews),
          visitors:
            countData.visitors === undefined
              ? summed.visitors
              : toNumber(countData.visitors),
        }
      : summed;

    return {
      configured: true,
      range,
      since,
      until,
      totals: totalValues,
      daily: dailyPoints,
      topPages: toRows(pages.data, "requestPath"),
      topReferrers: toRows(referrers.data, "referrerHostname", {
        fallback: "Direct / none",
      }),
      topCountries: toRows(countries.data, "country", {
        mapLabel: countryLabel,
      }),
      devices: toRows(devices.data, "deviceType", {
        mapLabel: titleCase,
      }),
      browsers: toRows(browsers.data, "browserName"),
      generatedAt: new Date().toISOString(),
    };
  },

  async getBlogPostViews(): Promise<Record<string, number>> {
    const config = getConfig();
    if (!config) return {};

    const { since, until } = getWindow("30d");

    try {
      const response = await requestAggregate(
        config,
        { since, until },
        { by: "requestPath", limit: 100, revalidate: 3600 }
      );
      return mapBlogPostViews(response.data);
    } catch {
      return {};
    }
  },
};
