import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TitleDetail } from "@/components/title-detail";
import { getTitleBySlug, movies } from "@/data/titles";
import { buildTitleMetadata } from "@/lib/seo";

type MoviePageProps = {
  params: Promise<{ slug: string }>;
};

export const ensureStatic = "navigation";
// Unknown slugs wait for a static result (404), so navigation is not instant for them.
export const instant = false;

export function generateStaticParams() {
  return movies.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getTitleBySlug(slug);

  if (!item || item.kind !== "movie") {
    return {
      title: "فیلم پیدا نشد",
    };
  }

  return buildTitleMetadata(item);
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { slug } = await params;
  const item = getTitleBySlug(slug);

  if (!item || item.kind !== "movie") {
    notFound();
  }

  return <TitleDetail item={item} />;
}
