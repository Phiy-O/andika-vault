# Blog Top Category Stat Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Highlight the blog's top category in the `/blog` hero stat row.

**Architecture:** A pure `getTopBlogCategory` helper in `src/lib/blog-categories.ts` picks the category with the most visible posts, using a deterministic tie-break. `BlogContent.tsx` derives its counts from props (already computed), calls the helper, and renders the result through the existing `Stat` component in place of TOPIC GROUPS. No new queries, schema changes, or dependencies.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, `tsx` script tests.

**Spec:** Approved short design in the 2026-12-18 session (TOP CATEGORY stat card).

## Global Constraints

- Use `pnpm` exclusively.
- Never use the U+2014 character in code comments or copy.
- Reuse the existing `Stat` component and the existing palette: ink `#1b1b1b`, coral `#a9362e`, muted `#8b716e`.
- Counts cover all visible posts, never the filtered subset.
- Keep `"use client"` and the existing memo structure; no new state.
- Blog categories are free text in the admin form (`src/lib/validations/blog-post.ts`), so unknown values must render, not vanish.

## Review Focus

1. Unknown category from free-text admin input: displayed uppercased, never dropped.
2. Tie between categories: deterministic order (fixed category order, then alphabetical).
3. Empty archive: shows `N/A`, no crash, card height matches its siblings.
4. Long label (`PRODUCTIVITY & EDUCATION [12]`) on mobile: wraps without horizontal overflow.
5. Hydration: everything derives from props, no browser-only APIs, so server and client agree.

---

### Task 1: `getTopBlogCategory` helper

**Files:**
- Modify: `src/lib/blog-categories.ts`
- Test: `scripts/test-blog-top-category.ts`
- Modify: `package.json` (add `test:blog-top-category` script)

**Interfaces:**
- Consumes: `BLOG_CATEGORIES` from `src/lib/blog-categories.ts`.
- Produces:
  ```ts
  export type TopBlogCategory = { label: string; count: number };
  export function getTopBlogCategory(
    counts: Record<string, number>,
  ): TopBlogCategory | null;
  ```

- [ ] **Step 1: Write the failing test**

Create `scripts/test-blog-top-category.ts` with `assert` cases for: highest count wins; ties prefer the fixed category order (Technology before Hobbies); unknown categories still win when they have the most posts and render uppercased; an empty record returns `null`; zero-count entries are ignored.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm exec tsx scripts/test-blog-top-category.ts`
Expected: FAIL, `getTopBlogCategory` is not exported (or module has no such export).

- [ ] **Step 3: Implement `getTopBlogCategory` in `src/lib/blog-categories.ts`**

Sort entries by count descending, then fixed order, then `localeCompare`; skip counts `<= 0`; map known values through `BLOG_CATEGORIES` labels and uppercase unknown ones.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm exec tsx scripts/test-blog-top-category.ts`
Expected: PASS, prints `blog top category tests passed`.

- [ ] **Step 5: Register the test script**

Add `"test:blog-top-category": "tsx scripts/test-blog-top-category.ts"` to `package.json` scripts.

- [ ] **Step 6: Commit**

```bash
git add src/lib/blog-categories.ts scripts/test-blog-top-category.ts package.json
git commit -m "feat(blog): add top category selector helper"
```

---

### Task 2: TOP CATEGORY stat in the blog hero

**Files:**
- Modify: `components/blog/BlogContent.tsx`

**Interfaces:**
- Consumes: `getTopBlogCategory(counts)` from Task 1; existing `categoryCounts: Record<string, number>`; `Stat({ label, value, color? })`.
- Produces: nothing downstream.

- [ ] **Step 1: Import the helper**

Add `getTopBlogCategory` to the existing `@/src/lib/blog-categories` import.

- [ ] **Step 2: Add the `topCategory` memo**

After the `categoryCounts` memo: `const topCategory = useMemo(() => getTopBlogCategory(categoryCounts), [categoryCounts]);`

- [ ] **Step 3: Replace the TOPIC GROUPS stat**

```tsx
<Stat
  label="TOP CATEGORY"
  value={
    topCategory
      ? `${topCategory.label} [${String(topCategory.count).padStart(2, "0")}]`
      : "N/A"
  }
  color={topCategory ? "text-[#a9362e]" : "text-[#8b716e]"}
/>
```

- [ ] **Step 4: Remove the now-unused `topicCount`**

Delete `const topicCount = Object.keys(categoryCounts).length;` so lint stays clean.

- [ ] **Step 5: Verify types, lint, and build**

Run: `pnpm exec tsc --noEmit` (expected: no errors)
Run: `pnpm run lint` (expected: no new warnings)
Run: `pnpm run build` (expected: successful production build)

- [ ] **Step 6: Visual check**

`pnpm dev`, open `/blog` at 375px, 768px, 1280px. Confirm the card shows the highest-count category, does not change when a filter is applied, and shows `N/A` when the archive is empty.

- [ ] **Step 7: Commit**

```bash
git add components/blog/BlogContent.tsx
git commit -m "feat(blog): show top category in the hero stats"
```
