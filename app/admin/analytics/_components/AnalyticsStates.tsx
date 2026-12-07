import { AlertTriangle, BarChart3, ExternalLink } from "lucide-react";

export function AnalyticsSetup() {
  return (
    <section className="border-2 border-foreground bg-surface shadow-[4px_4px_0_var(--foreground)]">
      <div className="flex items-center justify-between border-b-2 border-foreground px-4 py-3">
        <div className="flex items-center gap-2">
          <BarChart3 size={16} aria-hidden="true" />
          <h2 className="text-lg font-semibold">Connect Vercel Analytics</h2>
        </div>
        <span className="font-jet text-[9px] uppercase tracking-[.1em] text-muted">
          Setup required
        </span>
      </div>
      <div className="grid gap-6 p-4 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="max-w-2xl text-sm leading-[1.7] text-muted">
            The dashboard reads traffic directly from the Vercel Web Analytics
            API. Add the project credentials to your environment, then
            redeploy.
          </p>
          <ol className="mt-5 space-y-3 text-sm leading-[1.6]">
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center border-2 border-foreground bg-purple font-jet text-[10px] font-bold">
                01
              </span>
              <span>
                Create a Vercel access token with access to this project&apos;s
                scope.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center border-2 border-foreground bg-purple font-jet text-[10px] font-bold">
                02
              </span>
              <span>
                Vercel provides <code>VERCEL_PROJECT_ID</code> automatically in
                production. For local runs, copy it from Project Settings and
                add the variables shown here.
              </span>
            </li>
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center border-2 border-foreground bg-purple font-jet text-[10px] font-bold">
                03
              </span>
              <span>
                Redeploy, then reload this page. Data appears after the first
                production visits.
              </span>
            </li>
          </ol>
        </div>
        <div className="border-2 border-foreground bg-background p-4">
          <p className="mb-3 font-jet text-[9px] uppercase tracking-[.14em] text-muted">
            Environment variables
          </p>
          <div className="space-y-2 font-jet text-[11px] leading-5">
            <p>VERCEL_TOKEN</p>
            <p>VERCEL_PROJECT_ID</p>
            <p className="text-muted">VERCEL_TEAM_ID (optional)</p>
            <p className="text-muted">VERCEL_TEAM_SLUG (optional)</p>
          </div>
          <a
            href="https://vercel.com/account/tokens"
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1 border-2 border-foreground bg-background px-3 py-2 font-jet text-[9px] font-bold uppercase tracking-[.08em] transition-colors hover:bg-purple"
          >
            Create token
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function AnalyticsError({ message }: { message: string }) {
  return (
    <section
      className="border-2 border-foreground bg-surface shadow-[4px_4px_0_var(--foreground)]"
      role="alert"
    >
      <div className="flex items-center gap-2 border-b-2 border-foreground px-4 py-3">
        <AlertTriangle size={16} aria-hidden="true" />
        <h2 className="text-lg font-semibold">Analytics unavailable</h2>
        <span className="ml-auto font-jet text-[9px] uppercase tracking-[.1em] text-admin-alert">
          API error
        </span>
      </div>
      <div className="p-4">
        <p className="max-w-2xl text-sm leading-[1.7]">{message}</p>
        <p className="mt-4 font-jet text-[9px] uppercase tracking-[.12em] text-muted">
          Update the environment variables and redeploy, then refresh this page.
        </p>
      </div>
    </section>
  );
}
