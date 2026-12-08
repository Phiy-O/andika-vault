import {
  ArrowUpRight,
  Eye,
  Globe2,
  MousePointerClick,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
  AnalyticsDailyPoint,
  AnalyticsMetricRow,
  AnalyticsSummary,
} from "@/src/services/vercel-analytics";

const numberFormat = new Intl.NumberFormat("en-US");

function formatNumber(value: number) {
  return numberFormat.format(value);
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatGeneratedAt(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
}

export function AnalyticsDashboard({ data }: { data: AnalyticsSummary }) {
  const topPage = data.topPages[0]?.label ?? "No traffic yet";
  const topCountry = data.topCountries[0]?.label ?? "No data";

  return (
    <div className="space-y-6">
      {data.totals.pageviews === 0 && data.totals.visitors === 0 ? (
        <div className="border-2 border-dashed border-line bg-surface p-4">
          <p className="font-jet text-[9px] uppercase tracking-[.14em] text-muted">
            Awaiting first traffic
          </p>
          <p className="mt-1 text-sm leading-[1.6] text-muted">
            No Web Analytics data is recorded for this range yet. Deploy the
            updated site, then check back after the first production visits.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Visitors"
          value={formatNumber(data.totals.visitors)}
          icon={Users}
          accent="#6b8fe8"
        />
        <StatCard
          label="Page views"
          value={formatNumber(data.totals.pageviews)}
          icon={Eye}
          accent="#e76f51"
        />
        <StatCard
          label="Top page"
          value={topPage}
          icon={MousePointerClick}
          accent="#50a878"
          compact
        />
        <StatCard
          label="Top country"
          value={topCountry}
          icon={Globe2}
          accent="#c58a56"
          compact
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <div className="space-y-6">
          <section className="border-2 border-foreground bg-background shadow-[4px_4px_0_var(--foreground)]">
            <PanelHeader
              title="Traffic trend"
              meta={`${data.since} to ${data.until}`}
            />
            <div className="p-4">
              {data.daily.length ? (
                <TrafficTrendChart
                  daily={data.daily}
                  since={data.since}
                  until={data.until}
                />
              ) : (
                <EmptyState text="No page views in this range yet. Visit the live site and check back after the first production traffic." />
              )}
            </div>
          </section>

          <section className="border-2 border-foreground bg-background shadow-[4px_4px_0_var(--foreground)]">
            <PanelHeader title="Top pages" meta="By page views" />
            {data.topPages.length ? (
              <div className="divide-y divide-line">
                {data.topPages.map((row, index) => (
                  <div
                    key={`${row.label}-${index}`}
                    className="grid gap-2 px-4 py-3 sm:grid-cols-[28px_1fr_90px_90px] sm:items-center"
                  >
                    <span className="font-jet text-[10px] text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="truncate font-space text-sm font-medium">
                      {row.label}
                    </span>
                    <span className="font-jet text-[9px] uppercase tracking-[.08em] text-muted">
                      {formatNumber(row.pageviews)} views
                    </span>
                    <span className="font-jet text-[9px] uppercase tracking-[.08em] text-muted">
                      {formatNumber(row.visitors)} visitors
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState text="No page data yet." />
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <RankedList
            title="Referrers"
            rows={data.topReferrers}
            empty="No referrers yet."
          />
          <RankedList
            title="Countries"
            rows={data.topCountries}
            empty="No country data yet."
          />
          <RankedList
            title="Devices"
            rows={data.devices}
            empty="No device data yet."
          />
          <RankedList
            title="Browsers"
            rows={data.browsers}
            empty="No browser data yet."
          />

          <section className="border-2 border-foreground bg-surface p-4 shadow-[4px_4px_0_var(--foreground)]">
            <div className="mb-3 flex items-center justify-between border-b-2 border-foreground pb-2">
              <h2 className="text-base font-semibold">Speed Insights</h2>
              <span className="font-jet text-[9px] uppercase tracking-[.1em] text-muted">
                Collecting
              </span>
            </div>
            <p className="text-sm leading-[1.6] text-muted">
              Core Web Vitals are collected on every page. Open the Vercel
              dashboard for the full report after the first production visits.
            </p>
            <a
              href="https://vercel.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1 border-2 border-foreground bg-background px-3 py-2 font-jet text-[9px] font-bold uppercase tracking-[.08em] transition-colors hover:bg-purple"
            >
              Open dashboard
              <ArrowUpRight size={12} aria-hidden="true" />
            </a>
          </section>
        </aside>
      </div>

      <p className="border-t-2 border-line pt-4 font-jet text-[9px] uppercase tracking-[.12em] text-muted">
        Source: Vercel Web Analytics. Fetched{" "}
        {formatGeneratedAt(data.generatedAt)} UTC.
      </p>
    </div>
  );
}

function PanelHeader({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b-2 border-foreground px-4 py-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      <span className="font-jet text-[9px] uppercase tracking-[.1em] text-muted">
        {meta}
      </span>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
  compact = false,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  accent: string;
  compact?: boolean;
}) {
  return (
    <div className="border-2 border-foreground bg-background p-4 shadow-[4px_4px_0_var(--foreground)]">
      <div className="mb-7 flex items-start justify-between gap-3">
        <span className="font-jet text-[9px] uppercase tracking-[.12em] text-muted">
          {label}
        </span>
        <span
          className="border border-foreground p-2"
          style={{ backgroundColor: accent }}
        >
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>
      <strong
        className={`block truncate font-semibold tracking-[-.06em] ${
          compact ? "text-2xl" : "text-4xl"
        }`}
        title={value}
      >
        {value}
      </strong>
    </div>
  );
}

function RankedList({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: AnalyticsMetricRow[];
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.pageviews));

  return (
    <section className="border-2 border-foreground bg-background shadow-[4px_4px_0_var(--foreground)]">
      <div className="flex items-center justify-between border-b-2 border-foreground px-4 py-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <span className="font-jet text-[9px] uppercase tracking-[.1em] text-muted">
          Top {rows.length || 0}
        </span>
      </div>
      {rows.length ? (
        <div className="space-y-3 p-4">
          {rows.map((row, index) => (
            <div key={`${row.label}-${index}`}>
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="truncate text-xs font-medium">{row.label}</span>
                <span className="font-jet text-[9px] uppercase tracking-[.08em] text-muted">
                  {formatNumber(row.pageviews)}
                </span>
              </div>
              <div className="h-1.5 border border-foreground bg-surface">
                <div
                  className="h-full bg-purple"
                  style={{
                    width: `${Math.max(4, (row.pageviews / max) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="px-4 py-5 text-sm text-muted">{empty}</p>
      )}
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="border-2 border-dashed border-line bg-surface p-6 text-center">
      <p className="font-jet text-[9px] uppercase tracking-[.14em] text-muted">
        Queue zero state
      </p>
      <p className="mt-2 text-sm leading-[1.6] text-muted">{text}</p>
    </div>
  );
}

// The API only returns days that had traffic. Fill the gaps with zeros so a
// quiet day shows as a dip instead of being silently skipped by the line.
function zeroFillDays(
  daily: AnalyticsDailyPoint[],
  since: string,
  until: string
): AnalyticsDailyPoint[] {
  const byDate = new Map(daily.map((point) => [point.date.slice(0, 10), point]));
  const start = Date.parse(`${since}T00:00:00Z`);
  const end = Date.parse(`${until}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
    return daily;
  }

  const points: AnalyticsDailyPoint[] = [];
  for (let time = start; time <= end; time += 86_400_000) {
    const date = new Date(time).toISOString().slice(0, 10);
    points.push(byDate.get(date) ?? { date, pageviews: 0, visitors: 0 });
  }
  return points;
}

function TrafficTrendChart({
  daily,
  since,
  until,
}: {
  daily: AnalyticsDailyPoint[];
  since: string;
  until: string;
}) {
  const points = zeroFillDays(daily, since, until);
  const max = Math.max(
    1,
    ...points.flatMap((point) => [point.pageviews, point.visitors])
  );
  const count = points.length;
  // Percentage coordinates: the SVG stretches to the panel, the dots are HTML
  // so they stay round at any width.
  const x = (index: number) => (count > 1 ? (index / (count - 1)) * 100 : 50);
  const y = (value: number) => 100 - (value / max) * 100;

  const pageviewLine = points
    .map((point, index) => `${x(index)},${y(point.pageviews)}`)
    .join(" ");
  const visitorLine = points
    .map((point, index) => `${x(index)},${y(point.visitors)}`)
    .join(" ");
  const area = `M ${count > 1 ? 0 : 50},100 L ${pageviewLine
    .split(" ")
    .join(" L ")} L ${count > 1 ? 100 : 50},100 Z`;

  const totalPageviews = points.reduce((sum, point) => sum + point.pageviews, 0);
  const totalVisitors = points.reduce((sum, point) => sum + point.visitors, 0);

  return (
    <div>
      <div
        className="relative h-56 border-b-2 border-line"
        role="img"
        aria-label={`Traffic from ${since} to ${until}: ${formatNumber(
          totalPageviews
        )} page views and ${formatNumber(totalVisitors)} visitors`}
      >
        {[0, 50, 100].map((position) => (
          <div
            key={position}
            aria-hidden="true"
            className="absolute inset-x-0 border-t border-dashed border-line/60"
            style={{ top: `${position}%` }}
          />
        ))}

        <svg
          className="absolute inset-0 h-full w-full overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={area} className="fill-purple/15" />
          <polyline
            points={pageviewLine}
            fill="none"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            className="stroke-purple"
          />
          <polyline
            points={visitorLine}
            fill="none"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            className="stroke-amber"
          />
        </svg>

        {points.map((point, index) => (
          <span
            key={`views-${point.date}`}
            className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 border border-foreground bg-purple"
            style={{ left: `${x(index)}%`, top: `${y(point.pageviews)}%` }}
            title={`${formatDate(point.date)}: ${formatNumber(
              point.pageviews
            )} views`}
          />
        ))}
        {points.map((point, index) => (
          <span
            key={`visitors-${point.date}`}
            className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 border border-foreground bg-amber"
            style={{ left: `${x(index)}%`, top: `${y(point.visitors)}%` }}
            title={`${formatDate(point.date)}: ${formatNumber(
              point.visitors
            )} visitors`}
          />
        ))}
      </div>

      <div className="mt-2 flex justify-between font-jet text-[8px] uppercase tracking-[.1em] text-muted">
        <span>{formatDate(since)}</span>
        <span>{formatDate(until)}</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 font-jet text-[8px] uppercase tracking-[.1em] text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 border border-foreground bg-purple" aria-hidden="true" />
          Page views
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 border border-foreground bg-amber" aria-hidden="true" />
          Visitors
        </span>
      </div>
    </div>
  );
}
