import type { MetadataRoute } from "next";
import { blogPostService, projectService } from "@/src/services";
import { getSiteUrl } from "@/src/lib/site-url";

// Regenerate hourly so posts and projects published from the admin dashboard
// appear in the sitemap without waiting for the next deployment.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();

  const staticRoutes = ["", "/about", "/achievements", "/blog", "/contact", "/projects"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.8,
    })
  );

  const [posts, projects] = await Promise.all([
    blogPostService.getVisible(),
    projectService.getVisible(),
  ]);

  const postRoutes = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt ?? post.publishedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const projectRoutes = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: project.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...postRoutes, ...projectRoutes];
}
