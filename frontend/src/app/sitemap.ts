import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";
import { BLOG_ARTICLES } from "@/data/blogs";
import { fetchPublicBootstrap } from "@/lib/public-api";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date("2026-06-18");
  const { rooms } = await fetchPublicBootstrap();

  const staticRoutes: Array<{
    path: string;
    priority: number;
  }> = [
      { path: "", priority: 1.0 },
      { path: "/about", priority: 0.9 },
      { path: "/rooms", priority: 0.9 },
      { path: "/amenities", priority: 0.9 },
      { path: "/gallery", priority: 0.9 },
      { path: "/attractions", priority: 0.9 },
      { path: "/blogs", priority: 0.9 },
      { path: "/faqs", priority: 0.9 },
      { path: "/contactus", priority: 0.9 },
      { path: "/privacy-policy", priority: 0.9 },
      { path: "/terms-and-conditions", priority: 0.9 },
      { path: "/cancellation-policy", priority: 0.9 },
    ];

  const roomRoutes = rooms.map((room) => ({
    url: `${SITE_URL}/${room.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  }));

  const blogRoutes = BLOG_ARTICLES.map((article, idx) => ({
    url: `${SITE_URL}/${article.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: idx < 2 ? 0.9 : 0.8,
  }));

  return [
    ...staticRoutes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: route.priority,
    })),
    ...roomRoutes,
    ...blogRoutes,
  ];
}

