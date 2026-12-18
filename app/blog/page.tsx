import type { Metadata } from "next";
import { BlogContent } from "../../components/blog/BlogContent";
import { PublicShell } from "../../components/layout/PublicShell";
import { blogPostService, vercelAnalyticsService } from "@/src/services";
import { DEFAULT_OG_IMAGE } from "@/src/lib/site-url";

export const revalidate = 3600;

const BLOG_DESCRIPTION =
  "Notes on technology, hobbies and entertainment, and productivity and education from Andika Vio Pratama.";

export const metadata: Metadata = {
  title: "Blog | Andika",
  description: BLOG_DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Blog | Andika",
    description: BLOG_DESCRIPTION,
    siteName: "Andika Vio Pratama | Software Engineer and Informatics Student",
    images: [{ url: DEFAULT_OG_IMAGE, alt: "Andika Vio Pratama" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog | Andika",
    description: BLOG_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function BlogPage() {
  const [posts, views] = await Promise.all([
    blogPostService.getVisible(),
    vercelAnalyticsService.getBlogPostViews(),
  ]);

  return (
    <PublicShell>
      <BlogContent posts={posts} views={views} />
    </PublicShell>
  );
}
