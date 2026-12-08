# Traffic Trend Line Chart Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the bar chart in the admin analytics "Traffic trend" panel with a dependency-free SVG line chart that plots page views and visitors over time.

**Architecture:** The chart stays a server-rendered component inside `AnalyticsDashboard.tsx`. Lines and the area fill are drawn in a stretched SVG (`preserveAspectRatio="none"`, `vector-effect="non-scaling-stroke"`), while the per-day dot markers are absolutely positioned HTML elements so they stay round at any panel width. Missing days in the range are zero-filled so gaps do not distort the trend.

**Tech Stack:** React 19 server components, Tailwind CSS v4 tokens, inline SVG. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-08-analytics-traffic-line-chart-design.md` (short design approved in conversation)

## Global Constraints

- No new dependencies: do not install a chart library.
- Reuse existing design tokens (`purple`, `amber`, `line`, `foreground`, `muted`, `surface`).
- Keep the existing panel header, date range, empty state, and accessible `role="img"` label.
- Preserve the neobrutalist visual language: visible borders, square corners, restrained shadows.

## Review Focus

- A range where every day is zero: the chart must not divide by zero and must stay flat at the baseline.
- A single day with data: no polygon line, but the dot and tooltip must still render.
- Days with no traffic inside the range: they must appear as zero points, not be skipped.
- A very large page-view spike: the smaller visitors series must stay visible and not clip.
- The chart at narrow mobile widths: dots must stay round and the line must remain crisp.

---

### Task 1: Line chart for the traffic trend

**Files:**
- Modify: `app/admin/analytics/_components/AnalyticsDashboard.tsx`

**Interfaces:**
- Consumes: `AnalyticsDailyPoint[]` (`{ date: string; pageviews: number; visitors: number }`) and the `since` / `until` date strings from `AnalyticsSummary`.
- Produces: local `TrafficTrendChart({ daily, since, until })` component, used only inside `AnalyticsDashboard`.

- [ ] **Step 1: Add the zero-fill and chart component**

Add `zeroFill(daily, since, until)` that maps points by `date.slice(0, 10)` and walks the UTC days from `since` to `until` inclusive, substituting `{ pageviews: 0, visitors: 0 }` for missing days. Add `TrafficTrendChart`:
- `max = Math.max(1, ...points.flatMap((p) => [p.pageviews, p.visitors]))`
- `x(i) = count > 1 ? (i / (count - 1)) * 100 : 50`, `y(v) = 100 - (v / max) * 100`
- SVG polyline for page views (`stroke-purple`, width 2) and visitors (`stroke-amber`, width 1.5), both `vector-effect="non-scaling-stroke"`
- Area path under the page views line (`fill-purple/15`), closed at the baseline
- Gridlines at 0, 50, 100 percent
- Dot markers positioned with `left`/`top` percentages and `title` tooltips
- Legend for both series

- [ ] **Step 2: Swap the bar markup for the chart**

In the "Traffic trend" section, keep `data.daily.length ? ... : <EmptyState ... />` and render `<TrafficTrendChart daily={data.daily} since={data.since} until={data.until} />`, keeping the first/last date labels.

- [ ] **Step 3: Verify**

Run: `pnpm exec tsc --noEmit; pnpm exec eslint app/admin/analytics/_components/AnalyticsDashboard.tsx`
Expected: no output, exit code 0.

- [ ] **Step 4: Render the page locally**

Start the production server, forge an admin session, request `/admin/analytics`, and confirm the response is 200 and contains either the line chart (`<polyline`) or the existing empty state, with no error boundary output.

- [ ] **Step 5: Commit**

```bash
git add app/admin/analytics/_components/AnalyticsDashboard.tsx
git commit -m "feat: show traffic trend as a line chart"
```
