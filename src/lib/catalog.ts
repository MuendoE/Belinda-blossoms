// Catalogue vocabulary shared by pages, filters and the seed.

export const CATEGORIES = {
  bouquet: { label: "Bouquets", single: "Bouquet" },
  arrangement: { label: "Arrangements", single: "Arrangement" },
  plant: { label: "Plants", single: "Plant" },
  hamper: { label: "Hampers", single: "Hamper" },
  tribute: { label: "Sympathy tributes", single: "Tribute" },
  extra: { label: "Little extras", single: "Extra" },
} as const;

export type CategoryId = keyof typeof CATEGORIES;

/** Groups a sender can offer on a gift link. */
export const GIFT_LINK_GROUPS = {
  flowers: { label: "Flowers", categories: ["bouquet", "arrangement"] },
  plants: { label: "Plants", categories: ["plant"] },
  hampers: { label: "Hampers", categories: ["hamper"] },
  extras: { label: "Little extras", categories: ["extra"] },
} as const;

export type GiftLinkGroup = keyof typeof GIFT_LINK_GROUPS;

export const MAIN_CATEGORIES: CategoryId[] = ["bouquet", "arrangement", "plant", "hamper", "tribute"];

export const COLOURS: Record<string, string> = {
  red: "#C8102E",
  pink: "#EE7FA6",
  blush: "#F5C6CF",
  white: "#FFFFFF",
  cream: "#F3E9D2",
  yellow: "#F6C531",
  orange: "#F08A24",
  coral: "#F2735E",
  purple: "#8C5BB5",
  blue: "#5B8FD6",
  burgundy: "#7A1F3D",
  green: "#5E9A5B",
};

export const STYLES: Record<string, string> = {
  classic: "Classic",
  romantic: "Romantic",
  garden: "Garden-picked",
  modern: "Modern",
  luxe: "Luxe",
  fynbos: "Fynbos & wild",
};

export const FEELINGS = {
  love: { label: "Love & romance", tone: "#F9DDE6" },
  sorry: { label: "Saying sorry", tone: "#E9E2F6" },
  comfort: { label: "Comfort & sympathy", tone: "#E2ECE6" },
  thanks: { label: "Thank you", tone: "#FCEDC8" },
  celebrate: { label: "Celebrations", tone: "#FFE3D1" },
  work: { label: "Work & colleagues", tone: "#DDEAF4" },
} as const;

export type FeelingId = keyof typeof FEELINGS;

export const ADDRESS_TYPES = {
  home: "Home",
  office: "Office",
  hospital: "Hospital",
  service: "Funeral home or place of worship",
} as const;
