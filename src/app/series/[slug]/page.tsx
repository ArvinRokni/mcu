import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TitleDetail } from "@/components/title-detail";
import { getTitleBySlug, seriesTitles } from "@/data/titles";
import { buildTitleMetadata } from "@/lib/seo";

type SeriesPageProps = {
  params: Promise<{ slug: string }>;
};

export const ensureStatic = "navigation";
// Unknown slugs wait for a static result (404), so navigation is not instant for them.
export const instant = false;

export function generateStaticParams() {
  return seriesTitles.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: SeriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getTitleBySlug(slug);

  if (!item || item.kind !== "series") {
    return {
      title: "سریال پیدا نشد",
    };
  }

  return buildTitleMetadata(item);
}

export default async function SeriesPage({ params }: SeriesPageProps) {
  const { slug } = await params;
  const item = getTitleBySlug(slug);

  if (!item || item.kind !== "series") {
    notFound();
  }

  return <TitleDetail item={item} />;
}
