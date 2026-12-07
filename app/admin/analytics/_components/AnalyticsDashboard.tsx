import {
  ArrowUpRight,
  Eye,
  Globe2,
  MousePointerClick,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type {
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
  const maxDaily = Math.max(1, ...data.daily.map((point) => point.pageviews));
  const topPage = data.topPages[0]?.label ?? "No traffic yet";
  const topCountry = data.topCountries[0]?.label ?? "No data";
  const firstDay = data.daily[0];
  const lastDay = data.daily[data.daily.length - 1];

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
                <>
                  <div
                    className="flex h-56 items-end gap-1.5 border-b-2 border-line pb-2"
                    role="img"
                    aria-label={`Page views per day from ${data.since} to ${data.until}`}
                  >
                    {data.daily.map((point) => (
                      <div
                        key={point.date}
                        className="group relative flex h-full flex-1 items-end"
                        title={`${formatDate(point.date)}: ${formatNumber(
                          point.pageviews
                        )} views`}
                      >
                        <div
                          className="w-full border-2 border-foreground bg-purple transition-colors group-hover:bg-amber"
                          style={{
                            height: `${Math.max(
                              4,
                              (point.pageviews / maxDaily) * 100
                            )}%`,
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-between font-jet text-[8px] uppercase tracking-[.1em] text-muted">
                    <span>{firstDay ? formatDate(firstDay.date) : data.since}</span>
                    <span>{lastDay ? formatDate(lastDay.date) : data.until}</span>
                  </div>
                </>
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
