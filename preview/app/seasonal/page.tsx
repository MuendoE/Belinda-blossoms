import type { Metadata } from "next";
import { currentSeason } from "@/lib/seasons";
import { SeasonView } from "../../components/SeasonView";

export const metadata: Metadata = { title: "Seasonal flowers in South Africa" };

export default function PreviewSeasonalPage() {
  return <SeasonView seasonId={currentSeason().id} />;
}
