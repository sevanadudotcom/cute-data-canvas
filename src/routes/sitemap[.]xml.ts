import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { officialServicesList } from "@/services-data";

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const baseUrl = "https://sewanadu.in";
        const lastmod = new Date().toISOString().split("T")[0];

        const staticEntries: SitemapEntry[] = [
          { path: "/", changefreq: "daily", priority: "1.0" },
          { path: "/civic-exchange", changefreq: "daily", priority: "0.9" },
          { path: "/build", changefreq: "daily", priority: "0.9" },
          { path: "/developers", changefreq: "weekly", priority: "0.9" },
          { path: "/guides", changefreq: "daily", priority: "0.9" },
          { path: "/advisor", changefreq: "weekly", priority: "0.85" },
          { path: "/faq", changefreq: "weekly", priority: "0.8" },
          { path: "/faq/documents", changefreq: "weekly", priority: "0.7" },
          { path: "/faq/status", changefreq: "weekly", priority: "0.7" },
          { path: "/faq/locker", changefreq: "weekly", priority: "0.7" },
          { path: "/faq/general", changefreq: "weekly", priority: "0.7" },
          { path: "/category/popular", changefreq: "daily", priority: "0.85" },
          { path: "/category/identity", changefreq: "weekly", priority: "0.85" },
          { path: "/category/health", changefreq: "weekly", priority: "0.8" },
          { path: "/category/agriculture", changefreq: "weekly", priority: "0.8" },
          { path: "/category/finance", changefreq: "weekly", priority: "0.85" },
          { path: "/category/education", changefreq: "weekly", priority: "0.8" },
          { path: "/category/welfare", changefreq: "weekly", priority: "0.85" },
          { path: "/category/land", changefreq: "weekly", priority: "0.8" },
          { path: "/category/labour", changefreq: "weekly", priority: "0.8" },
          { path: "/rti", changefreq: "weekly", priority: "0.8" },
          { path: "/status", changefreq: "daily", priority: "0.8" },
          { path: "/about", changefreq: "monthly", priority: "0.7" },
          { path: "/contact", changefreq: "monthly", priority: "0.6" },
          { path: "/privacy", changefreq: "monthly", priority: "0.5" },
          { path: "/terms", changefreq: "monthly", priority: "0.5" },
          { path: "/cookies", changefreq: "monthly", priority: "0.4" },
          { path: "/disclaimer", changefreq: "monthly", priority: "0.4" },
        ];

        const serviceEntries: SitemapEntry[] = officialServicesList.map((svc) => ({
          path: `/services/${encodeURIComponent(svc.id)}`,
          changefreq: "weekly",
          priority: svc.jurisdictionId ? "0.7" : "0.85",
        }));

        const entries = [...staticEntries, ...serviceEntries];

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${escapeXml(`${baseUrl}${e.path}`)}</loc>`,
            `    <lastmod>${lastmod}</lastmod>`,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
