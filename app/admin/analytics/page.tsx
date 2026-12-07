import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { getAnalytics } from "@/src/actions/analytics";
import type { AnalyticsRange } from "@/src/services/vercel-analytics";
import { AnalyticsDashboard } from "./_components/AnalyticsDashboard";
import { AnalyticsError, AnalyticsSetup } from "./_components/AnalyticsStates";

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawRange = Array.isArray(params.range) ? params.range[0] : params.range;
  const range: AnalyticsRange = rawRange === "30d" ? "30d" : "7d";
  const { data, error } = await getAnalytics(range);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b-2 border-foreground pb-7">
        <div>
          <p className="mb-3 font-jet text-[10px] uppercase tracking-[.16em] text-amber">
            Workspace / Analytics
          </p>
          <h1 className="text-[clamp(34px,5vw,58px)] font-semibold uppercase leading-[.9] tracking-[-.07em]">
            Traffic, <em>measured.</em>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-[1.7] text-muted">
            Vercel Web Analytics for the public portfolio and studio. Data is
            fetched live from Vercel.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <RangeLink range="7d" active={range === "7d"} />
          <RangeLink range="30d" active={range === "30d"} />
          <a
            href={`/admin/analytics?range=${range}`}
            className="grid size-[46px] place-items-center border-2 border-foreground bg-background shadow-[3px_3px_0_var(--foreground)] transition-transform hover:-translate-y-0.5"
            aria-label="Refresh analytics"
            title="Refresh analytics"
          >
            <RefreshCw size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      {error ? (
        <AnalyticsError message={error} />
      ) : !data || !data.configured ? (
        <AnalyticsSetup />
      ) : (
        <AnalyticsDashboard data={data} />
      )}
    </div>
  );
}

function RangeLink({
  range,
  active,
}: {
  range: AnalyticsRange;
  active: boolean;
}) {
  return (
    <Link
      href={`/admin/analytics?range=${range}`}
      aria-current={active ? "page" : undefined}
      className={`border-2 border-foreground px-4 py-3 font-jet text-[10px] font-bold uppercase tracking-[.1em] transition-colors ${
        active
          ? "bg-purple shadow-[3px_3px_0_var(--foreground)]"
          : "bg-background hover:bg-surface"
      }`}
    >
      Last {range === "7d" ? "7 days" : "30 days"}
    </Link>
  );
}
