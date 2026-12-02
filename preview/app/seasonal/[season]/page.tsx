import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SEASONS, SEASON_ORDER, type SeasonId } from "@/lib/seasons";
import { SeasonView } from "../../../components/SeasonView";

type Params = { params: Promise<{ season: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SEASON_ORDER.map((season) => ({ season }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { season } = await params;
  return season in SEASONS ? { title: `${SEASONS[season as SeasonId].name} flowers in South Africa` } : {};
}

export default async function PreviewSeasonPage({ params }: Params) {
  const { season } = await params;
  if (!(season in SEASONS)) notFound();
  return <SeasonView seasonId={season as SeasonId} />;
}
