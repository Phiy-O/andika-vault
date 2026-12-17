export const BLOG_CATEGORIES = [
  { value: "technology", label: "TECHNOLOGY" },
  { value: "hobbies & entertainment", label: "HOBBIES & ENTERTAINMENT" },
  { value: "productivity & education", label: "PRODUCTIVITY & EDUCATION" },
] as const;

export const BLOG_CATEGORY_FILTERS = [
  { value: "all", label: "ALL" },
  ...BLOG_CATEGORIES,
] as const;

export type BlogCategoryFilter =
  (typeof BLOG_CATEGORY_FILTERS)[number]["value"];

export const BLOG_CATEGORY_NAMES = [
  "Technology",
  "Hobbies & Entertainment",
  "Productivity & Education",
] as const;

export type BlogCategoryName = (typeof BLOG_CATEGORY_NAMES)[number];

export type TopBlogCategory = { label: string; count: number };

export function getTopBlogCategory(
  counts: Record<string, number>,
): TopBlogCategory | null {
  const entries = Object.entries(counts).filter(([, count]) => count > 0);
  if (entries.length === 0) return null;

  const rank = (value: string) => {
    const index = BLOG_CATEGORIES.findIndex((item) => item.value === value);
    return index === -1 ? BLOG_CATEGORIES.length : index;
  };

  const [value, count] = entries.sort(
    ([aValue, aCount], [bValue, bCount]) =>
      bCount - aCount ||
      rank(aValue) - rank(bValue) ||
      (aValue < bValue ? -1 : aValue > bValue ? 1 : 0),
  )[0];

  const label =
    BLOG_CATEGORIES.find((item) => item.value === value)?.label ??
    value.toUpperCase();

  return { label, count };
}
