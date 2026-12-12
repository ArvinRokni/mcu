import type { MetadataRoute } from "next";
import { films } from "@/data/films";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastFilm = films[films.length - 1];
  const lastModified = new Date(`${lastFilm.releaseDate}T00:00:00Z`);

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...films.map((film) => ({
      url: `${siteUrl}/movies/${film.slug}`,
      lastModified,
      changeFrequency: "yearly" as const,
      priority: 0.7,
    })),
  ];
}
