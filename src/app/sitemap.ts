import type { MetadataRoute } from "next";
import { entities } from "@/data/codex";
import { movies, seriesTitles, titles } from "@/data/titles";
import { getCastNames } from "@/lib/filmography";
import { getPersonSlug } from "@/lib/people";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastTitle = titles[titles.length - 1];
  const lastModified = lastTitle
    ? new Date(`${lastTitle.releaseDate}T00:00:00Z`)
    : new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...movies.map((item) => ({
      url: `${siteUrl}/movies/${item.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    ...seriesTitles.map((item) => ({
      url: `${siteUrl}/series/${item.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
    {
      url: `${siteUrl}/people`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    ...getCastNames().map((name) => ({
      url: `${siteUrl}/people/${getPersonSlug(name)}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    {
      url: `${siteUrl}/codex`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    ...entities.map((entity) => ({
      url: `${siteUrl}/codex/${entity.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
