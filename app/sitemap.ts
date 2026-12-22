import { MetadataRoute } from "next";
import { businessInfo } from "@/lib/config";
import { services } from "@/lib/services-data";
import { landingPages } from "@/lib/landing-pages-data";
import { articles } from "@/lib/articles-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/about",
    "/services",
    "/solutions",
    "/solutions/business-communication",
    "/solutions/web-cloud",
    "/solutions/infrastructure",
    "/solutions/security-continuity",
    "/contact",
    "/resources",
    "/privacy-policy",
    "/cookie-policy",
    "/terms",
    "/acceptable-use",
    "/refund-policy",
    "/service-delivery",
    "/data-processing",
    "/disclaimer",
    "/accessibility",
    "/email",
    "/domains",
    "/servers",
    "/it-services",
  ];

  const pages = routes.map((route) => ({
    url: `${businessInfo.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "/" ? 1 : 0.8,
  }));

  const articlePages = articles.map((article) => ({
    url: `${businessInfo.siteUrl}/resources/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const servicePages = services.map((service) => ({
    url: `${businessInfo.siteUrl}/services/${service.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const landingPageRoutes = landingPages
    .filter((page) => !page.noIndex)
    .map((page) => ({
      url: `${businessInfo.siteUrl}/it-services/${page.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

  return [...pages, ...servicePages, ...landingPageRoutes, ...articlePages];
}
