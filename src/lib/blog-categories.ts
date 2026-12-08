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
