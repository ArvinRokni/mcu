import type { Metadata } from "next";
import type { Title } from "@/data/types";
import { siteUrl } from "./site";

const openGraphType = {
  movie: "video.movie",
  series: "video.tv_show",
} as const;

export function getTitlePath(item: Title): string {
  return `${item.kind === "series" ? "/series" : "/movies"}/${item.slug}`;
}

export function buildTitleMetadata(item: Title): Metadata {
  const path = getTitlePath(item);
  const displayTitle = `${item.titleFa} (${item.title})`;

  return {
    title: displayTitle,
    description: item.synopsis,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: openGraphType[item.kind],
      url: path,
      title: displayTitle,
      description: item.synopsis,
      releaseDate: item.releaseDate,
    },
    twitter: {
      card: "summary",
      title: displayTitle,
      description: item.synopsis,
    },
  };
}

export function getTitleJsonLd(item: Title) {
  const path = getTitlePath(item);

  const base = {
    "@context": "https://schema.org",
    name: item.title,
    alternateName: item.titleFa,
    description: item.synopsis,
    datePublished: item.releaseDate,
    inLanguage: "en",
    url: `${siteUrl}${path}`,
    actor: item.cast.map((member) => ({
      "@type": "Person",
      name: member.name,
    })),
  };

  if (item.kind === "series") {
    return {
      ...base,
      "@type": "TVSeries",
      creator: {
        "@type": "Person",
        name: item.creator,
      },
      numberOfSeasons: 1,
      ...(item.episodes ? { numberOfEpisodes: item.episodes } : {}),
      productionCompany: {
        "@type": "Organization",
        name: "Marvel Studios",
      },
    };
  }

  return {
    ...base,
    "@type": "Movie",
    director: {
      "@type": "Person",
      name: item.director,
    },
  };
}
