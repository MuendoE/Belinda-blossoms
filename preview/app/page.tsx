// Preview home: the shop's home page without the signed-in "Welcome back" shelf.
import { BestsellersSection, DeliverySection, FeelingsSection, LetThemChooseBand, loadHome, SeasonSection } from "@/components/HomeSections";
import { MoodHero } from "@/components/MoodHero";

export default async function PreviewHome() {
  const home = await loadHome();
  return (
    <>
      <MoodHero moods={home.moods} />
      <LetThemChooseBand cta="How it works" />
      <FeelingsSection feelings={home.feelings} />
      <SeasonSection season={home.season} products={home.seasonal} noMorph={home.noMorph.seasonal} />
      <BestsellersSection products={home.bestsellers} noMorph={home.noMorph.bestsellers} />
      <DeliverySection />
    </>
  );
}
