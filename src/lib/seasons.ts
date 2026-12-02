// Southern-hemisphere flower seasons for South Africa.
import { saNow } from "./delivery";

export type SeasonId = "summer" | "autumn" | "winter" | "spring";

export type SeasonalFlower = { name: string; note: string; care: string; colour: string };

export type Season = {
  id: SeasonId;
  name: string;
  months: string;
  monthNumbers: number[];
  intro: string;
  tone: string;
  flowers: SeasonalFlower[];
};

export const SEASONS: Record<SeasonId, Season> = {
  summer: {
    id: "summer",
    name: "Summer",
    months: "December to February",
    monthNumbers: [12, 1, 2],
    intro:
      "Long days push the brightest stems of the year. Sunflowers stand tall, agapanthus lines every verge, and hydrangeas come in heavy and blue.",
    tone: "#FFE9B8",
    flowers: [
      { name: "Sunflowers", note: "Grown in the Free State and at their tallest right now.", care: "Give them deep water and a sturdy vase. They drink a lot.", colour: "#F6C531" },
      { name: "Agapanthus", note: "Our own blue lily. Each globe holds up to a hundred small blooms.", care: "Snip off spent florets and it keeps going for two weeks.", colour: "#5B8FD6" },
      { name: "Hydrangeas", note: "Big, soft heads in blue, white and blush.", care: "If a head droops, submerge it in cool water for an hour.", colour: "#9DB8E8" },
      { name: "Gerberas", note: "Cheerful and long-lasting in every colour.", care: "Use shallow water. Their stems soften if they sit too deep.", colour: "#F2735E" },
      { name: "Lavender", note: "Fragrant bunches from the Overberg.", care: "Lovely fresh, and it dries beautifully if you hang it upside down.", colour: "#8C5BB5" },
      { name: "Dahlias", note: "Late-summer show-offs in burgundy and coral.", care: "Cut stems under water and keep them out of direct sun.", colour: "#7A1F3D" },
    ],
  },
  autumn: {
    id: "autumn",
    name: "Autumn",
    months: "March to May",
    monthNumbers: [3, 4, 5],
    intro:
      "The light softens and the palette turns warm: bronze chrysanthemums, the last of the dahlias, and Cape nerines that bloom as the nights cool.",
    tone: "#F7D9BF",
    flowers: [
      { name: "Chrysanthemums", note: "Bronze, gold and rust. The stems last up to three weeks.", care: "Strip any leaves below the waterline.", colour: "#C9792B" },
      { name: "Dahlias", note: "The season's final, fullest heads.", care: "Change the water every second day.", colour: "#7A1F3D" },
      { name: "Nerines", note: "Shimmering pink Cape lilies that flower as days shorten.", care: "Keep them cool and they'll open slowly over a week.", colour: "#EE7FA6" },
      { name: "Antique hydrangeas", note: "Summer blooms aged on the bush into dusky greens and plums.", care: "They also dry well. Just let the water run out.", colour: "#8FA89B" },
      { name: "Autumn roses", note: "The second flush, smaller and more fragrant.", care: "Recut the stems at an angle every few days.", colour: "#F2735E" },
      { name: "Early proteas", note: "The first of the fynbos season arrives.", care: "Remove the lower leaves, which go dark first.", colour: "#E0457B" },
    ],
  },
  winter: {
    id: "winter",
    name: "Winter",
    months: "June to August",
    monthNumbers: [6, 7, 8],
    intro:
      "The Cape's wet winter is fynbos season. King proteas, pincushions and arum lilies peak, and ranunculus and Iceland poppies bring colour to grey days.",
    tone: "#F4D5DF",
    flowers: [
      { name: "King proteas", note: "Our national flower, at its biggest and best in winter.", care: "Very little water needed. They last for weeks and dry well.", colour: "#E0457B" },
      { name: "Pincushions", note: "Fiery orange leucospermums from the Western Cape.", care: "Recut and keep in fresh, shallow water.", colour: "#F08A24" },
      { name: "Arum lilies", note: "Elegant white callas that grow wild in Cape vleis.", care: "Handle the stems gently. They bruise easily.", colour: "#F5F2EA" },
      { name: "Ranunculus", note: "Layer upon layer of paper-thin petals.", care: "They open fully over five days. Be patient.", colour: "#F2735E" },
      { name: "Iceland poppies", note: "Crinkled petals in sunset shades.", care: "Seal the stem ends and they'll last much longer.", colour: "#F6C531" },
      { name: "Tulips", note: "Western Cape tulips arrive in late winter.", care: "They keep growing in the vase. Trim them to taste.", colour: "#F5C6CF" },
    ],
  },
  spring: {
    id: "spring",
    name: "Spring",
    months: "September to November",
    monthNumbers: [9, 10, 11],
    intro:
      "Namaqualand flowers in orange and white, peonies have their brief and much-awaited season, and freesias scent the whole room.",
    tone: "#E3F0D8",
    flowers: [
      { name: "Namaqualand daisies", note: "Orange and white, inspired by the famous West Coast bloom.", care: "They close at night and open again with the light.", colour: "#F08A24" },
      { name: "Peonies", note: "A short season, from October to November. Order them while you can.", care: "Buds open in a day or two in a warm room.", colour: "#F5C6CF" },
      { name: "Freesias", note: "Small blooms with a big, sweet scent.", care: "Pinch off the lowest florets as they fade.", colour: "#F6C531" },
      { name: "Sweet peas", note: "Ruffled pastels with an old-fashioned perfume.", care: "Keep away from fruit, which shortens their life.", colour: "#C9A4E0" },
      { name: "Tulips", note: "Still going strong in early spring.", care: "Wrap them in paper for an hour to straighten the stems.", colour: "#EE7FA6" },
      { name: "Garden roses", note: "Full, scented spring roses.", care: "Remove the guard petals for a fuller look.", colour: "#C8102E" },
    ],
  },
};

export const SEASON_ORDER: SeasonId[] = ["summer", "autumn", "winter", "spring"];

export function seasonForMonth(month: number): SeasonId {
  return SEASON_ORDER.find((id) => SEASONS[id].monthNumbers.includes(month)) ?? "summer";
}

export function currentSeason(now: Date = new Date()): Season {
  const month = Number(saNow(now).date.slice(5, 7));
  return SEASONS[seasonForMonth(month)];
}

export function nextSeason(id: SeasonId): Season {
  const i = SEASON_ORDER.indexOf(id);
  return SEASONS[SEASON_ORDER[(i + 1) % SEASON_ORDER.length]];
}

export function isInSeason(productSeasons: string, season: SeasonId): boolean {
  return productSeasons.split(",").map((s) => s.trim()).includes(season);
}
