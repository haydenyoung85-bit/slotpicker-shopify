import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const pages: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/shopify-bakery-pickup", changeFrequency: "weekly", priority: 0.9 },
  { path: "/shopify-florist-delivery", changeFrequency: "weekly", priority: 0.9 },
  { path: "/shopify-meal-prep-delivery", changeFrequency: "weekly", priority: 0.9 },
  { path: "/bird-alternative", changeFrequency: "weekly", priority: 0.9 },
  { path: "/zapiet-alternative", changeFrequency: "weekly", priority: 0.8 },
  { path: "/demo", changeFrequency: "monthly", priority: 0.7 },
  { path: "/support", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-26");
  return pages.map((page) => ({
    url: page.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${page.path}`,
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
