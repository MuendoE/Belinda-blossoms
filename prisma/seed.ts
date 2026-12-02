/* eslint-disable no-console */
// Seeds the catalogue, occasions and a demo sender with some history so the
// personalisation features have something to show.
//
// Demo sign-in (local development only):
//   email:    demo@belindablossoms.test
//   password: blossoms-demo
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { ArtRecipe } from "../src/lib/art";
import { addDays, saNow } from "../src/lib/delivery";
import { giftLinkToken, orderReference } from "../src/lib/ids";
import { FEELINGS, type FeelingId } from "../src/lib/catalog";
import { productPhotoUrl } from "./product-photos";

const prisma = new PrismaClient();

type ProductSeed = {
  slug: string;
  name: string;
  category: "bouquet" | "arrangement" | "plant" | "hamper" | "tribute" | "extra";
  price: number;
  short: string;
  description: string;
  colours: string;
  flowers: string;
  style: string;
  seasons?: string;
  art: ArtRecipe;
  bestseller?: boolean;
};

const GYP = (n: number): [ "gypsophila", string, number ] => ["gypsophila", "#FFFFFF", n];
const FYN = (n: number): [ "fynbos", string, number ] => ["fynbos", "#7C8F4E", n];

const PRODUCTS: ProductSeed[] = [
  // Bouquets ------------------------------------------------------------
  {
    slug: "red-rose-promise", name: "The Red Rose Promise", category: "bouquet", price: 749,
    short: "A dozen long-stem red roses with gypsophila and eucalyptus.",
    description: "Twelve long-stem red roses from growers in Mpumalanga, softened with clouds of gypsophila and silver eucalyptus and wrapped in natural paper. The classic way to say what you mean.",
    colours: "red", flowers: "rose", style: "romantic", bestseller: true,
    art: { c: "wrap", w: "#E8DCC8", rb: "#7A1F3D", b: [["rose", "#C8102E", 12], GYP(5), ["eucalyptus", "#8FA89B", 3]] },
  },
  {
    slug: "blush-and-bashful", name: "Blush & Bashful", category: "bouquet", price: 649,
    short: "Blush and pink roses with white lisianthus.",
    description: "Soft blush and pink roses mixed with ruffled white lisianthus. It's gentle and romantic without trying too hard.",
    colours: "blush,pink,white", flowers: "rose,lisianthus", style: "romantic", bestseller: true,
    art: { c: "wrap", w: "#F3E6EA", rb: "#E0457B", b: [["rose", "#F5C6CF", 7], ["lisianthus", "#FFFFFF", 4], ["rose", "#EE7FA6", 3], GYP(3)] },
  },
  {
    slug: "sunflower-sunday", name: "Sunflower Sunday", category: "bouquet", price: 499,
    short: "Free State sunflowers with eucalyptus, wrapped in kraft paper.",
    description: "Big, honest sunflowers at the height of summer, tied with eucalyptus and kraft paper. Nobody stays grumpy around these.",
    colours: "yellow", flowers: "sunflower", style: "garden", seasons: "summer", bestseller: true,
    art: { c: "wrap", w: "#D9B98C", rb: "#4F8058", b: [["sunflower", "#F5B921", 6], ["eucalyptus", "#8FA89B", 3]] },
  },
  {
    slug: "cape-fynbos-wild", name: "Cape Fynbos Wild", category: "bouquet", price: 899,
    short: "King proteas, pincushions and wild fynbos from the Western Cape.",
    description: "A wild, textured bouquet of king proteas, orange pincushions and fynbos foliage, picked as they come into season. It dries beautifully, so it keeps going long after the vase.",
    colours: "pink,orange,green", flowers: "protea,pincushion,fynbos", style: "fynbos", seasons: "autumn,winter,spring",
    art: { c: "wrap", w: "#CDBA96", rb: "#2F5D3E", b: [["protea", "#E0457B", 2], ["pincushion", "#F08A24", 3], FYN(4), ["eucalyptus", "#8FA89B", 2]] },
  },
  {
    slug: "pincushion-sunrise", name: "Pincushion Sunrise", category: "bouquet", price: 599,
    short: "Orange and yellow pincushions with fynbos.",
    description: "Fiery leucospermum pincushions in sunrise shades with fine fynbos sprays. Local, long-lasting and full of character.",
    colours: "orange,yellow", flowers: "pincushion,fynbos", style: "fynbos", seasons: "winter,spring",
    art: { c: "wrap", w: "#E6D3B3", rb: "#C9792B", b: [["pincushion", "#F08A24", 5], ["pincushion", "#F6C531", 3], FYN(3)] },
  },
  {
    slug: "the-king", name: "The King", category: "bouquet", price: 429,
    short: "One magnificent king protea, simply wrapped.",
    description: "Our national flower, on its own. A single king protea is a statement that lasts for weeks and dries into something you'll keep.",
    colours: "pink", flowers: "protea", style: "modern", seasons: "autumn,winter,spring",
    art: { c: "single", w: "#D9B98C", b: [["protea", "#E0457B", 1]] },
  },
  {
    slug: "pastel-tulips", name: "Pastel Tulip Bunch", category: "bouquet", price: 699,
    short: "Twenty tulips in pink, white, lemon and lilac.",
    description: "Twenty Western Cape tulips in soft pastels. They keep growing in the vase and arch towards the light.",
    colours: "pink,white,yellow,purple", flowers: "tulip", style: "garden", seasons: "winter,spring",
    art: { c: "wrap", w: "#EAF0E6", rb: "#9C7CC4", b: [["tulip", "#F5C6CF", 6], ["tulip", "#FFFFFF", 5], ["tulip", "#FBE29A", 5], ["tulip", "#C9A4E0", 4]] },
  },
  {
    slug: "lily-grace", name: "Lily Grace", category: "bouquet", price: 629,
    short: "White oriental lilies with eucalyptus.",
    description: "Pure white lilies that open over several days and fill the room with fragrance. Calm, dignified and right for many moments.",
    colours: "white", flowers: "lily", style: "classic",
    art: { c: "wrap", w: "#E8EDE6", rb: "#8FA89B", b: [["lily", "#FFFFFF", 6], ["eucalyptus", "#8FA89B", 3], GYP(2)] },
  },
  {
    slug: "gerbera-joy", name: "Gerbera Joy", category: "bouquet", price: 449,
    short: "Bright gerberas in orange, pink, coral and yellow.",
    description: "A burst of cheerful gerberas. Pure colour, very long-lasting, and impossible not to smile at.",
    colours: "orange,pink,yellow,coral", flowers: "gerbera", style: "garden", bestseller: true,
    art: { c: "wrap", w: "#F6E7C8", rb: "#F08A24", b: [["gerbera", "#F08A24", 3], ["gerbera", "#EE7FA6", 3], ["gerbera", "#F6C531", 3], ["gerbera", "#F2735E", 2]] },
  },
  {
    slug: "peony-cloud", name: "Peony Cloud", category: "bouquet", price: 1199,
    short: "Lush pink peonies, for their short spring season only.",
    description: "Peonies have a short season, from October to November, and people wait all year for them. These are full, blousy and generous.",
    colours: "pink,blush", flowers: "peony", style: "luxe", seasons: "spring",
    art: { c: "wrap", w: "#F7EEF0", rb: "#E0457B", b: [["peony", "#F5C6CF", 5], ["peony", "#EE7FA6", 3], ["eucalyptus", "#8FA89B", 2]] },
  },
  {
    slug: "agapanthus-skies", name: "Agapanthus Skies", category: "bouquet", price: 549,
    short: "Blue agapanthus with white daisies.",
    description: "December in South Africa is agapanthus season. These blue globes, with crisp white daisies, look like a summer sky.",
    colours: "blue,white", flowers: "agapanthus,daisy", style: "garden", seasons: "summer",
    art: { c: "wrap", w: "#E3ECF2", rb: "#5B8FD6", b: [["agapanthus", "#5B8FD6", 4], ["daisy", "#FFFFFF", 5]] },
  },
  {
    slug: "hydrangea-heaven", name: "Hydrangea Heaven", category: "bouquet", price: 699,
    short: "Big blue and white hydrangea heads.",
    description: "Generous heads of blue and white hydrangea. It looks like an armful from the garden in the best possible way.",
    colours: "blue,white", flowers: "hydrangea", style: "classic", seasons: "summer,autumn",
    art: { c: "wrap", w: "#EEF2EA", rb: "#5B8FD6", b: [["hydrangea", "#9DB8E8", 3], ["hydrangea", "#FFFFFF", 2]] },
  },
  {
    slug: "autumn-chrysanthemums", name: "Autumn Chrysanthemums", category: "bouquet", price: 459,
    short: "Bronze, gold and burgundy chrysanthemums.",
    description: "Warm autumn tones in hardy chrysanthemums that last up to three weeks.",
    colours: "orange,yellow,burgundy", flowers: "chrysanthemum", style: "garden", seasons: "autumn",
    art: { c: "wrap", w: "#D9B98C", rb: "#7A1F3D", b: [["chrysanthemum", "#C9792B", 4], ["chrysanthemum", "#F6C531", 3], ["chrysanthemum", "#7A1F3D", 2]] },
  },
  {
    slug: "namaqualand-spring", name: "Namaqualand Spring", category: "bouquet", price: 429,
    short: "Orange and white daisies, inspired by the West Coast bloom.",
    description: "A cheerful handful of orange and white daisies that open with the morning light and close at night, just like the real thing.",
    colours: "orange,white", flowers: "daisy", style: "garden", seasons: "spring",
    art: { c: "wrap", w: "#F3EAD8", rb: "#F08A24", b: [["daisy", "#F08A24", 7], ["daisy", "#FFFFFF", 6]] },
  },
  {
    slug: "ranunculus-romance", name: "Ranunculus Romance", category: "bouquet", price: 789,
    short: "Coral and pink ranunculus with gypsophila.",
    description: "Layer after paper-thin layer of coral and pink ranunculus. They open slowly over five days, so it keeps getting better.",
    colours: "coral,pink", flowers: "ranunculus", style: "romantic", seasons: "winter,spring",
    art: { c: "wrap", w: "#F6E4DF", rb: "#F2735E", b: [["ranunculus", "#F2735E", 6], ["ranunculus", "#F5C6CF", 4], GYP(2)] },
  },
  {
    slug: "two-dozen-rainbow", name: "Two Dozen Rainbow", category: "bouquet", price: 999,
    short: "Twenty-four roses in every colour.",
    description: "Two dozen roses in red, pink, yellow, orange and white. When you can't decide on one colour, don't.",
    colours: "red,pink,yellow,orange,white", flowers: "rose", style: "classic", bestseller: true,
    art: { c: "wrap", w: "#E8DCC8", rb: "#D6336C", b: [["rose", "#C8102E", 5], ["rose", "#EE7FA6", 5], ["rose", "#F6C531", 5], ["rose", "#F08A24", 4], ["rose", "#FFFFFF", 5]] },
  },
  {
    slug: "bird-of-paradise", name: "Bird of Paradise", category: "arrangement", price: 689,
    short: "Strelitzias and monstera leaves in a glass vase.",
    description: "Proudly South African strelitzias with sculptural monstera leaves. It's bold, modern, and lasts for two weeks.",
    colours: "orange,blue,green", flowers: "strelitzia", style: "modern",
    art: { c: "vase", w: "#DDE8E4", b: [["strelitzia", "#F08A24", 3], ["monstera", "#2F6B45", 2]] },
  },
  {
    slug: "lavender-calm", name: "Lavender Calm", category: "bouquet", price: 529,
    short: "Fragrant lavender with white stock and lisianthus.",
    description: "Overberg lavender with white stock and lisianthus. It's soothing to look at and lovely to smell.",
    colours: "purple,white", flowers: "lavender,stock,lisianthus", style: "garden", seasons: "summer",
    art: { c: "wrap", w: "#ECE6F2", rb: "#8C5BB5", b: [["lavender", "#8C5BB5", 9], ["stock", "#FFFFFF", 3], ["lisianthus", "#FFFFFF", 3]] },
  },
  {
    slug: "iceland-poppies", name: "Iceland Poppies", category: "bouquet", price: 479,
    short: "Crinkled poppies in sunset shades.",
    description: "Tissue-paper petals in orange, gold and pink that unfurl from fuzzy buds. A winter tonic.",
    colours: "orange,yellow,pink", flowers: "poppy", style: "garden", seasons: "winter,spring",
    art: { c: "wrap", w: "#F3EAD8", rb: "#F08A24", b: [["poppy", "#F08A24", 4], ["poppy", "#F6C531", 3], ["poppy", "#EE7FA6", 3]] },
  },
  {
    slug: "dahlia-drama", name: "Dahlia Drama", category: "bouquet", price: 729,
    short: "Burgundy and coral dahlias in dark wrap.",
    description: "Deep burgundy and coral dahlias, wrapped in charcoal paper with a gold ribbon. Moody and luxurious.",
    colours: "burgundy,coral", flowers: "dahlia", style: "luxe", seasons: "summer,autumn",
    art: { c: "wrap", w: "#34343C", rb: "#C9A44C", b: [["dahlia", "#7A1F3D", 5], ["dahlia", "#F2735E", 3], ["eucalyptus", "#8FA89B", 2]] },
  },

  // Arrangements --------------------------------------------------------
  {
    slug: "velvet-hatbox", name: "Velvet Hatbox", category: "arrangement", price: 1499,
    short: "Thirty red roses in a black hatbox.",
    description: "Thirty premium red roses set close together in a black hatbox with a gold band. No vase needed, and very hard to forget.",
    colours: "red", flowers: "rose", style: "luxe", bestseller: true,
    art: { c: "box", w: "#1F1F26", rb: "#C9A44C", b: [["rose", "#C8102E", 22]] },
  },
  {
    slug: "blush-hatbox", name: "Blush Hatbox", category: "arrangement", price: 1299,
    short: "Blush roses and white hydrangea in a white hatbox.",
    description: "Pale pink and blush roses with white hydrangea in a white hatbox with a pink band. Soft, elegant and photogenic.",
    colours: "blush,pink,white", flowers: "rose,hydrangea", style: "luxe",
    art: { c: "box", w: "#FAFAF7", rb: "#EE7FA6", b: [["rose", "#F5C6CF", 10], ["rose", "#EE7FA6", 5], ["hydrangea", "#FFFFFF", 2]] },
  },
  {
    slug: "vase-of-sunshine", name: "A Vase of Sunshine", category: "arrangement", price: 849,
    short: "Sunflowers and yellow roses in a glass vase.",
    description: "Sunflowers and golden roses arranged in a glass vase, ready to put straight on the table.",
    colours: "yellow", flowers: "sunflower,rose", style: "classic",
    art: { c: "vase", w: "#E6EFE0", b: [["sunflower", "#F5B921", 3], ["rose", "#F6C531", 6], GYP(2)] },
  },
  {
    slug: "calla-elegance", name: "Calla Elegance", category: "arrangement", price: 899,
    short: "White arum lilies in a tall vase.",
    description: "Sculptural white arum lilies, the Cape's wild calla, arranged tall and simple. Elegant for weddings, condolences and modern homes.",
    colours: "white", flowers: "calla", style: "modern", seasons: "winter,spring",
    art: { c: "vase", w: "#E5ECEA", b: [["calla", "#F7F3EA", 7], ["eucalyptus", "#8FA89B", 2]] },
  },
  {
    slug: "little-jar-posy", name: "Little Jar Posy", category: "arrangement", price: 349,
    short: "A small garden posy in a glass jar.",
    description: "A hand-tied posy of blush roses, daisies, freesias and lavender in a glass jar tied with twine. Small enough for a desk and sweet enough for anyone.",
    colours: "pink,white,purple", flowers: "rose,daisy,freesia,lavender", style: "garden", bestseller: true,
    art: { c: "jar", b: [["rose", "#F5C6CF", 2], ["daisy", "#FFFFFF", 3], ["freesia", "#C9A4E0", 2], ["lavender", "#8C5BB5", 2]] },
  },

  // Plants --------------------------------------------------------------
  {
    slug: "white-orchid", name: "White Phalaenopsis Orchid", category: "plant", price: 649,
    short: "A double-stem white orchid in a ceramic pot.",
    description: "An elegant white moth orchid in a ceramic pot. It flowers for up to three months and needs very little care.",
    colours: "white", flowers: "orchid", style: "modern",
    art: { c: "pot", w: "#F2F0EA", b: [["orchid", "#FFFFFF", 6]] },
  },
  {
    slug: "orchid-duo", name: "Pink Orchid Duo", category: "plant", price: 849,
    short: "Two stems of pink orchids in a charcoal pot.",
    description: "Two arching stems of pink phalaenopsis in a matte charcoal pot. A living gift that keeps blooming.",
    colours: "pink", flowers: "orchid", style: "modern",
    art: { c: "pot", w: "#2F3A35", b: [["orchid", "#E7A1C4", 8]] },
  },
  {
    slug: "succulent-garden", name: "Succulent Garden", category: "plant", price: 429,
    short: "A mini succulent garden in a stone bowl.",
    description: "A little landscape of echeverias and friends in a stone-look bowl. It's happy with sunlight and a splash of water every two weeks.",
    colours: "green", flowers: "succulent", style: "modern",
    art: { c: "pot", w: "#C9C2B6", b: [["succulent", "#8DB596", 2], ["succulent", "#B7CFAE", 2], ["succulent", "#9FB7C9", 2]] },
  },
  {
    slug: "peace-lily", name: "Peace Lily", category: "plant", price: 399,
    short: "A glossy peace lily with white blooms.",
    description: "Glossy leaves and white spathes. It's easy to care for, cleans the air and suits homes, offices and quiet moments.",
    colours: "white,green", flowers: "calla", style: "classic",
    art: { c: "pot", w: "#E8E4DC", b: [["calla", "#F7F3EA", 3]] },
  },
  {
    slug: "spekboom", name: "Spekboom", category: "plant", price: 299,
    short: "A hardy, local succulent in a clay pot.",
    description: "Portulacaria afra, the Eastern Cape's hardy succulent shrub. It's practically unkillable, grows happily indoors and out, and is famous for cleaning the air.",
    colours: "green", flowers: "succulent", style: "modern",
    art: { c: "pot", w: "#C77B55", b: [["jade", "#6E9F55", 1]] },
  },

  // Hampers ---------------------------------------------------------------
  {
    slug: "rooibos-pamper", name: "Rooibos Pamper Hamper", category: "hamper", price: 899,
    short: "Rooibos tea, bath salts, a fynbos candle and a blush posy.",
    description: "A slow-Sunday basket: rooibos tea, rose bath salts, a fynbos soy candle and a little posy of blush roses.",
    colours: "pink,white", flowers: "rose,lisianthus", style: "classic",
    art: { c: "basket", w: "#C79A62", g: [["tin", "#B5482A"], ["jar", "#F2D7DE"], ["bottle", "#E9DCC9"]], b: [["rose", "#F5C6CF", 4], ["lisianthus", "#FFFFFF", 2], GYP(2)] },
  },
  {
    slug: "get-well-hamper", name: "Get Well Hamper", category: "hamper", price: 799,
    short: "Honey, rooibos, rusks and sunny gerberas.",
    description: "A comforting basket of raw honey, rooibos, buttermilk rusks and bright gerberas.",
    colours: "yellow,orange", flowers: "gerbera", style: "garden",
    art: { c: "basket", w: "#C79A62", g: [["jar", "#F6C531"], ["tin", "#B5482A"], ["box", "#4F8058"]], b: [["gerbera", "#F6C531", 3], ["gerbera", "#F08A24", 2]] },
  },
  {
    slug: "biltong-and-blooms", name: "Biltong & Blooms", category: "hamper", price: 949,
    short: "Biltong, droëwors, craft ginger beer and sunflowers.",
    description: "Beef biltong, droëwors, craft ginger beer and a few sunflowers in a basket. For dads, colleagues and anyone who prefers a snack to a vase.",
    colours: "yellow", flowers: "sunflower", style: "garden",
    art: { c: "basket", w: "#B98B55", g: [["bag", "#C9A47A"], ["bottle", "#8A5A2B"], ["bag", "#B8936A"]], b: [["sunflower", "#F5B921", 3]] },
  },
  {
    slug: "sweet-treats-hamper", name: "Sweet Treats Hamper", category: "hamper", price: 749,
    short: "Chocolates, macarons, fudge and a pink posy.",
    description: "Belgian chocolates, macarons and handmade fudge with a posy of pink carnations and white roses. It's made for sharing.",
    colours: "pink,white", flowers: "carnation,rose", style: "classic",
    art: { c: "basket", w: "#D8B27E", g: [["box", "#6B3A2A"], ["box", "#F5C6CF"], ["jar", "#E9C46A"]], b: [["carnation", "#EE7FA6", 3], ["rose", "#FFFFFF", 2]] },
  },
  {
    slug: "welcome-little-one", name: "Welcome, Little One", category: "hamper", price: 1099,
    short: "A muslin blanket, soft toy and pastel posy for a new baby.",
    description: "An organic muslin blanket, a soft toy, baby-safe balm for mum and a pastel posy, all in a keepsake basket.",
    colours: "blush,blue,white", flowers: "carnation,daisy,hydrangea", style: "garden",
    art: { c: "basket", w: "#E9DCC4", g: [["box", "#C8E1F5"], ["box", "#F5C6CF"], ["jar", "#FFFFFF"]], b: [["carnation", "#F5C6CF", 2], ["daisy", "#FFFFFF", 3], ["hydrangea", "#C8E1F5", 1]] },
  },

  // Sympathy tributes -------------------------------------------------------
  {
    slug: "eternal-peace-wreath", name: "Eternal Peace Wreath", category: "tribute", price: 1499,
    short: "A white wreath of lilies and roses for the service.",
    description: "A traditional wreath of white lilies and cream roses on a bed of mixed foliage, delivered on a stand to the service venue.",
    colours: "white,green", flowers: "lily,rose", style: "classic",
    art: { c: "wreath", rb: "#F5F2EA", b: [["lily", "#FFFFFF", 4], ["rose", "#FFFFFF", 5], ["rose", "#F7F3EA", 4]] },
  },
  {
    slug: "casket-spray", name: "White & Green Casket Spray", category: "tribute", price: 2499,
    short: "A full casket spray of white roses, lilies and chrysanthemums.",
    description: "A full-length casket spray of white roses, lilies and chrysanthemums with trailing foliage, made the morning of the service.",
    colours: "white,green", flowers: "rose,lily,chrysanthemum", style: "classic",
    art: { c: "spray", b: [["rose", "#FFFFFF", 8], ["lily", "#FFFFFF", 3], ["chrysanthemum", "#F7F3EA", 3], ["eucalyptus", "#8FA89B", 3]] },
  },
  {
    slug: "gentle-sympathy-basket", name: "Gentle Sympathy Basket", category: "tribute", price: 999,
    short: "White lilies, roses and soft lilac in a low basket.",
    description: "A low basket of white lilies and roses with soft lilac lisianthus and stock. Suitable for the service or the family's home.",
    colours: "white,purple", flowers: "lily,rose,lisianthus,stock", style: "classic",
    art: { c: "basket", w: "#E9E4DA", b: [["lily", "#FFFFFF", 3], ["lisianthus", "#C9A4E0", 3], ["rose", "#FFFFFF", 3], ["stock", "#C9A4E0", 2]] },
  },

  // Little extras -----------------------------------------------------------
  { slug: "belgian-chocolates", name: "Belgian Chocolates", category: "extra", price: 189, short: "A 250g box of assorted pralines.", description: "Twelve assorted Belgian pralines in a gold box.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "chocolates" } },
  { slug: "cuddly-teddy", name: "Cuddly Teddy", category: "extra", price: 229, short: "A soft 30cm bear with a pink bow tie.", description: "A soft 30cm teddy bear with a pink bow tie.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "teddy" } },
  { slug: "heart-balloon", name: "Heart Balloon", category: "extra", price: 129, short: "A helium foil heart balloon.", description: "A helium-filled foil heart that floats for about a week.", colours: "red", flowers: "", style: "classic", art: { c: "extra", k: "balloon", w: "#D6336C" } },
  { slug: "fynbos-candle", name: "Fynbos Soy Candle", category: "extra", price: 249, short: "Hand-poured soy candle scented with buchu and fynbos.", description: "A hand-poured soy candle scented with buchu, rose geranium and fynbos. It burns for about 40 hours.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "candle" } },
  { slug: "glass-vase", name: "Glass Vase", category: "extra", price: 179, short: "A clear glass vase sized for our bouquets.", description: "A clear glass vase sized for our bouquets, so they can go straight into water.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "vase" } },
  { slug: "sparkling-grape", name: "Sparkling Grape Juice", category: "extra", price: 159, short: "Non-alcoholic sparkling red grape, 750ml.", description: "Non-alcoholic sparkling red grape juice from the Breede River Valley, 750ml.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "bottle", w: "#5B2A4A" } },
  { slug: "macarons", name: "Macarons", category: "extra", price: 169, short: "A box of six pastel macarons.", description: "Six macarons in raspberry, pistachio, lavender, lemon, peach and blueberry.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "macarons" } },
  { slug: "thank-you-mug", name: "Thank-You Mug", category: "extra", price: 149, short: "A ceramic mug with a hand-drawn apple.", description: "A white ceramic mug with a hand-drawn apple, a classic for teachers.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "mug" } },
  { slug: "handwritten-card", name: "Handwritten Card", category: "extra", price: 59, short: "Your message, written by hand on a botanical card.", description: "We write your message by hand on a botanical card. Printed message cards are always free.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "card" } },
  { slug: "rooibos-tin", name: "Rooibos Tea Tin", category: "extra", price: 119, short: "Cederberg rooibos in a keepsake tin.", description: "Organic Cederberg rooibos, 40 bags, in a keepsake tin.", colours: "", flowers: "", style: "classic", art: { c: "extra", k: "tea", w: "#B5482A" } },
];

type OccasionSeed = {
  slug: string;
  name: string;
  feeling: FeelingId;
  tagline: string;
  description: string;
  cards: [string, string, string];
  tip?: string;
  suggested: string[];
  packages: [tier: string, name: string, blurb: string, items: string[]][];
};

const OCCASIONS: OccasionSeed[] = [
  // Love
  {
    slug: "valentines", name: "Valentine's Day", feeling: "love",
    tagline: "The fourteenth, done properly.",
    description: "From a sweet first Valentine's to a grand gesture, every package arrives with a handwritten card.",
    cards: ["Every day with you is the best day. Happy Valentine's.", "Still choosing you. Always will.", "To my favourite person, with all my love."],
    tip: "Valentine's Day is our busiest day of the year. Order by 10 February to be sure of your delivery date.",
    suggested: ["red-rose-promise", "two-dozen-rainbow", "velvet-hatbox", "blush-and-bashful"],
    packages: [
      ["Sweet", "Sweetheart", "Blush & Bashful roses with Belgian chocolates.", ["blush-and-bashful", "belgian-chocolates"]],
      ["Heartfelt", "Head over heels", "A dozen red roses, a teddy and a heart balloon.", ["red-rose-promise", "cuddly-teddy", "heart-balloon"]],
      ["Grand gesture", "All in", "Thirty roses in a velvet hatbox, sparkling grape and chocolates.", ["velvet-hatbox", "sparkling-grape", "belgian-chocolates"]],
    ],
  },
  {
    slug: "the-proposal", name: "Will you marry me?", feeling: "love",
    tagline: "For the question you've been practising in the mirror.",
    description: "Flowers set the scene. We'll time the delivery so the room is ready before you are, or you can collect it yourself and keep the secret close.",
    cards: ["Every story I tell from here on, I want you in it.", "You, me and forever. What do you say?", "I've loved you for a long time. I'd like to keep going."],
    tip: "Choose a timed window or collect from the studio. Write \"Surprise, don't call the recipient\" in the delivery instructions and we'll keep quiet.",
    suggested: ["velvet-hatbox", "red-rose-promise", "peony-cloud"],
    packages: [
      ["Heartfelt", "The set-up", "A dozen red roses, a fynbos candle and sparkling grape.", ["red-rose-promise", "fynbos-candle", "sparkling-grape"]],
      ["Grand gesture", "The big question", "Thirty roses in a hatbox, candlelight, sparkling grape and chocolates.", ["velvet-hatbox", "fynbos-candle", "sparkling-grape", "belgian-chocolates"]],
    ],
  },
  {
    slug: "anniversary", name: "Anniversary", feeling: "love",
    tagline: "Another year of choosing each other.",
    description: "Whether it's one year or forty, mark it with something as considered as the person you're celebrating.",
    cards: ["Here's to us, and every year still to come.", "Happy anniversary to the one who knows me best.", "Year after year, still my favourite."],
    suggested: ["ranunculus-romance", "peony-cloud", "blush-hatbox", "red-rose-promise"],
    packages: [
      ["Sweet", "Another year", "Ranunculus Romance with Belgian chocolates.", ["ranunculus-romance", "belgian-chocolates"]],
      ["Grand gesture", "Still the one", "The Blush Hatbox with sparkling grape.", ["blush-hatbox", "sparkling-grape"]],
    ],
  },
  {
    slug: "miles-apart", name: "Long-distance love", feeling: "love",
    tagline: "Miles apart, close at heart.",
    description: "When you can't be there, send something that arrives at their door. With midnight delivery in Johannesburg and Cape Town, you can be the first to say it.",
    cards: ["Counting down the days until I see you.", "Wish I could deliver these myself.", "Distance means so little when someone means so much."],
    tip: "Choose a midnight surprise for birthdays and anniversaries so yours is the first gift of the day.",
    suggested: ["little-jar-posy", "blush-and-bashful", "lavender-calm"],
    packages: [
      ["Sweet", "Thinking of you", "A little jar posy and a handwritten card.", ["little-jar-posy"]],
      ["Heartfelt", "Wish you were here", "Blush & Bashful, a fynbos candle and macarons.", ["blush-and-bashful", "fynbos-candle", "macarons"]],
    ],
  },
  {
    slug: "after-first-date", name: "After the first date", feeling: "love",
    tagline: "So, same time next week?",
    description: "Keep it light. A little posy says \"I had a great time\" without saying too much.",
    cards: ["I had a really good time. Same again soon?", "Still smiling about last night.", "Coffee next time? My treat."],
    suggested: ["little-jar-posy", "gerbera-joy", "iceland-poppies"],
    packages: [
      ["Sweet", "Keep it light", "A little jar posy.", ["little-jar-posy"]],
      ["Heartfelt", "Make an impression", "Gerbera Joy with a box of macarons.", ["gerbera-joy", "macarons"]],
    ],
  },
  // Sorry
  {
    slug: "sorry-my-love", name: "Sorry, my love", feeling: "sorry",
    tagline: "For when you were wrong, and you know it.",
    description: "An apology lands better with something in hand. Start small for a forgotten errand, or go all out for the big ones. The words matter most, so every package includes a handwritten card.",
    cards: ["I was wrong, and you were patient with me anyway. I'm sorry.", "No excuses. Just flowers and a promise to do better.", "I'd rather be close to you than be right. Forgive me?"],
    tip: "Surprise them at work: choose a timed morning window and their office address.",
    suggested: ["blush-and-bashful", "red-rose-promise", "ranunculus-romance", "peony-cloud"],
    packages: [
      ["Small slip", "Forgot the milk", "Blush & Bashful and a handwritten card.", ["blush-and-bashful"]],
      ["Proper apology", "I was wrong", "A dozen red roses and Belgian chocolates.", ["red-rose-promise", "belgian-chocolates"]],
      ["Really messed up", "Please forgive me", "Thirty roses in a velvet hatbox, chocolates and a teddy to hold until you're home.", ["velvet-hatbox", "belgian-chocolates", "cuddly-teddy"]],
    ],
  },
  {
    slug: "sorry-friend", name: "Sorry, friend", feeling: "sorry",
    tagline: "For the friend you owe one.",
    description: "Friendships hit bumps. Something cheerful and unfussy says you'd like to move past it.",
    cards: ["I was out of line. Coffee's on me?", "Sorry I've been a terrible friend lately. I miss you.", "Can we pretend that never happened?"],
    suggested: ["sunflower-sunday", "gerbera-joy", "little-jar-posy"],
    packages: [
      ["Sweet", "Peace offering", "Sunflower Sunday and a tin of rooibos.", ["sunflower-sunday", "rooibos-tin"]],
      ["Heartfelt", "Let's make up", "Gerbera Joy with a box of macarons.", ["gerbera-joy", "macarons"]],
    ],
  },
  {
    slug: "belated", name: "Late but heartfelt", feeling: "sorry",
    tagline: "I missed your big day.",
    description: "Forgot a birthday? It happens. Bright flowers and a balloon make up for lost time.",
    cards: ["Late, but I mean every word. Happy birthday!", "Better late than never. Hope your day was wonderful.", "I owe you cake. In the meantime, flowers."],
    suggested: ["gerbera-joy", "vase-of-sunshine", "two-dozen-rainbow"],
    packages: [
      ["Sweet", "Oops", "Gerbera Joy and a heart balloon.", ["gerbera-joy", "heart-balloon"]],
      ["Heartfelt", "Making it up to you", "A Vase of Sunshine with Belgian chocolates.", ["vase-of-sunshine", "belgian-chocolates"]],
    ],
  },
  // Comfort
  {
    slug: "sympathy", name: "Funeral & sympathy", feeling: "comfort",
    tagline: "With deepest sympathy.",
    description: "Tributes for the service and gentle arrangements for the family's home. We deliver to funeral homes, churches, mosques, temples and homes across our delivery areas.",
    cards: ["With deepest sympathy. Thinking of you and your family.", "Forever in our hearts. Rest in peace.", "May the memories you shared bring you comfort."],
    tip: "For a service, choose a timed morning window. Add the venue, the service time and the family name in the delivery instructions.",
    suggested: ["lily-grace", "calla-elegance", "peace-lily", "white-orchid"],
    packages: [
      ["For the home", "Thinking of you all", "Lily Grace and a tin of rooibos for the family.", ["lily-grace", "rooibos-tin"]],
      ["For the home", "Gentle basket", "A low basket of white lilies, roses and soft lilac.", ["gentle-sympathy-basket"]],
      ["For the service", "Eternal peace", "A white wreath of lilies and roses.", ["eternal-peace-wreath"]],
      ["For the service", "Casket tribute", "A full white-and-green casket spray.", ["casket-spray"]],
    ],
  },
  {
    slug: "get-well", name: "Get well soon", feeling: "comfort",
    tagline: "Rest up. We're thinking of you.",
    description: "Cheerful colour and comfort food for the recovery room.",
    cards: ["Sending sunshine for a speedy recovery.", "Rest, heal, and know you're missed.", "Get well soon. Things aren't the same without you."],
    tip: "Some hospital wards, including ICU, don't allow flowers. For hospitals, choose a plant or hamper, or deliver to their home after discharge.",
    suggested: ["gerbera-joy", "sunflower-sunday", "succulent-garden"],
    packages: [
      ["Sweet", "Bright start", "Gerbera Joy and a tin of rooibos.", ["gerbera-joy", "rooibos-tin"]],
      ["Heartfelt", "Recovery hamper", "Honey, rooibos, rusks and sunny gerberas.", ["get-well-hamper"]],
    ],
  },
  {
    slug: "pet-loss", name: "For a loyal friend", feeling: "comfort",
    tagline: "When someone loses a pet.",
    description: "Losing a pet is losing family. A soft, calm gesture tells them you understand.",
    cards: ["Thinking of you and the very good friend you lost.", "They were so loved. Sending you a hug.", "Paw prints on our hearts, forever."],
    suggested: ["lavender-calm", "peace-lily", "little-jar-posy"],
    packages: [
      ["Sweet", "Gentle", "Lavender Calm and a fynbos candle.", ["lavender-calm", "fynbos-candle"]],
      ["Heartfelt", "Something lasting", "A peace lily to keep.", ["peace-lily"]],
    ],
  },
  {
    slug: "fresh-start", name: "A fresh start", feeling: "comfort",
    tagline: "For break-ups, setbacks and new chapters.",
    description: "Sometimes the kindest thing is a reminder that brighter days are coming. Upbeat flowers, no pity.",
    cards: ["New chapter. Fresh flowers. You've got this.", "Proud of you for choosing yourself.", "Brighter days are already on their way."],
    suggested: ["sunflower-sunday", "gerbera-joy", "iceland-poppies"],
    packages: [
      ["Sweet", "Chin up", "Sunflower Sunday and Belgian chocolates.", ["sunflower-sunday", "belgian-chocolates"]],
      ["Heartfelt", "Treat yourself", "The Rooibos Pamper Hamper.", ["rooibos-pamper"]],
    ],
  },
  {
    slug: "thinking-of-you", name: "Thinking of you", feeling: "comfort",
    tagline: "No reason. Just because.",
    description: "The best flowers are often the unexpected ones.",
    cards: ["Just because.", "Saw these and thought of you.", "Hope today is kind to you."],
    suggested: ["little-jar-posy", "agapanthus-skies", "hydrangea-heaven", "pastel-tulips"],
    packages: [
      ["Sweet", "Small hello", "A little jar posy.", ["little-jar-posy"]],
      ["Heartfelt", "Big hug", "Agapanthus Skies and a fynbos candle.", ["agapanthus-skies", "fynbos-candle"]],
    ],
  },
  // Thanks
  {
    slug: "thank-a-teacher", name: "Thank a teacher", feeling: "thanks",
    tagline: "For the patience, the marking and the belief.",
    description: "The school year ends in early December, so say thank you before the holidays start. Every package fits on a classroom desk.",
    cards: ["Thank you for believing in me, even on the hard days.", "You made this year special. Thank you, teacher!", "For all the patience, kindness and red pens. Thank you."],
    tip: "Deliver on a weekday morning to the school office, and add the teacher's name and class in the delivery instructions.",
    suggested: ["little-jar-posy", "gerbera-joy", "succulent-garden"],
    packages: [
      ["Sweet", "Desk posy", "A little jar posy and a thank-you mug.", ["little-jar-posy", "thank-you-mug"]],
      ["Heartfelt", "Top of the class", "Gerbera Joy, a thank-you mug and macarons.", ["gerbera-joy", "thank-you-mug", "macarons"]],
    ],
  },
  {
    slug: "thank-the-nurses", name: "Thank the nurses & doctors", feeling: "thanks",
    tagline: "For the night shifts and the kindness.",
    description: "Treats the whole ward can share, delivered to the nurses' station.",
    cards: ["Thank you for the care, the kindness and the night shifts.", "You made a hard time easier. We're so grateful.", "To the best team on the ward, thank you."],
    suggested: ["sweet-treats-hamper", "biltong-and-blooms", "sunflower-sunday"],
    packages: [
      ["Sweet", "For the ward", "The Sweet Treats Hamper, made for sharing.", ["sweet-treats-hamper"]],
      ["Heartfelt", "Big thank you", "Biltong & Blooms with macarons.", ["biltong-and-blooms", "macarons"]],
    ],
  },
  {
    slug: "thank-you", name: "Thank you", feeling: "thanks",
    tagline: "For hosts, helpers and good neighbours.",
    description: "A simple, generous way to say it meant something.",
    cards: ["Thank you. It meant more than you know.", "You're a star. Thank you!", "With gratitude, for everything."],
    suggested: ["hydrangea-heaven", "vase-of-sunshine", "pastel-tulips", "white-orchid"],
    packages: [
      ["Sweet", "Simple thanks", "Hydrangea Heaven.", ["hydrangea-heaven"]],
      ["Heartfelt", "So grateful", "A Vase of Sunshine and a tin of rooibos.", ["vase-of-sunshine", "rooibos-tin"]],
    ],
  },
  {
    slug: "for-mom", name: "For Mom", feeling: "thanks",
    tagline: "Because she'd never ask.",
    description: "For Mother's Day, her birthday or a random Tuesday. Mothers deserve flowers more often than they get them.",
    cards: ["For the woman who taught me everything. Love you, Ma.", "Thank you for always being there.", "Just because you're my mom, and you're the best."],
    tip: "Mother's Day in South Africa is the second Sunday in May. We deliver on the Saturday before.",
    suggested: ["blush-and-bashful", "orchid-duo", "peony-cloud", "pastel-tulips"],
    packages: [
      ["Sweet", "Just because", "Blush & Bashful.", ["blush-and-bashful"]],
      ["Grand gesture", "Spoil her", "The Rooibos Pamper Hamper and a pink orchid duo.", ["rooibos-pamper", "orchid-duo"]],
    ],
  },
  // Celebrate
  {
    slug: "birthday", name: "Birthday", feeling: "celebrate",
    tagline: "Make it a day to remember.",
    description: "Colour, balloons and something sweet. Birthdays are no time for subtle.",
    cards: ["Happy birthday! Here's to your best year yet.", "Another trip around the sun. Celebrate big!", "Wishing you a day as bright as these flowers."],
    suggested: ["gerbera-joy", "two-dozen-rainbow", "sunflower-sunday", "vase-of-sunshine"],
    packages: [
      ["Sweet", "Party starter", "Gerbera Joy and a heart balloon.", ["gerbera-joy", "heart-balloon"]],
      ["Grand gesture", "Big day", "Two dozen rainbow roses, chocolates and a balloon.", ["two-dozen-rainbow", "belgian-chocolates", "heart-balloon"]],
    ],
  },
  {
    slug: "new-baby", name: "New baby", feeling: "celebrate",
    tagline: "Welcome to the world, little one.",
    description: "Soft colours and something for the baby and the parents.",
    cards: ["Welcome to the world, little one!", "Congratulations on your beautiful new arrival.", "So much love for your growing family."],
    tip: "New mums are often discharged within two days. If you're not sure, deliver to their home.",
    suggested: ["little-jar-posy", "pastel-tulips", "hydrangea-heaven"],
    packages: [
      ["Sweet", "Tiny hello", "A little jar posy and a cuddly teddy.", ["little-jar-posy", "cuddly-teddy"]],
      ["Grand gesture", "Welcome home", "The Welcome, Little One hamper.", ["welcome-little-one"]],
    ],
  },
  {
    slug: "matric-and-graduation", name: "Matric results & graduation", feeling: "celebrate",
    tagline: "You did it!",
    description: "From matric results in January to graduation in autumn, celebrate the hard work.",
    cards: ["You did it! So proud of you.", "All those late nights paid off. Congratulations!", "The world's ready for you. Go get it."],
    suggested: ["sunflower-sunday", "vase-of-sunshine", "bird-of-paradise"],
    packages: [
      ["Sweet", "Proud of you", "Sunflower Sunday and a heart balloon.", ["sunflower-sunday", "heart-balloon"]],
      ["Grand gesture", "Top achiever", "A Vase of Sunshine and sparkling grape.", ["vase-of-sunshine", "sparkling-grape"]],
    ],
  },
  {
    slug: "new-home", name: "New home", feeling: "celebrate",
    tagline: "Keys in hand, plants on the sill.",
    description: "Living gifts for a new space, and something to make it smell like home.",
    cards: ["Welcome home! May it be full of love and laughter.", "New home, new memories. Congratulations!", "Here's to your new front door."],
    suggested: ["succulent-garden", "spekboom", "white-orchid", "peace-lily"],
    packages: [
      ["Sweet", "Housewarming", "A succulent garden.", ["succulent-garden"]],
      ["Grand gesture", "Settle in", "A spekboom, a white orchid and a fynbos candle.", ["spekboom", "white-orchid", "fynbos-candle"]],
    ],
  },
  {
    slug: "good-luck", name: "Good luck", feeling: "celebrate",
    tagline: "Exams, interviews and first days.",
    description: "A little vote of confidence before the big moment.",
    cards: ["You've got this. Go show them.", "Good luck. Not that you need it.", "Deep breath. You're ready."],
    suggested: ["spekboom", "gerbera-joy", "little-jar-posy"],
    packages: [
      ["Sweet", "Small boost", "A spekboom for their desk.", ["spekboom"]],
      ["Heartfelt", "Big day", "Gerbera Joy and macarons.", ["gerbera-joy", "macarons"]],
    ],
  },
  {
    slug: "wedding", name: "Wedding congratulations", feeling: "celebrate",
    tagline: "To the happy couple.",
    description: "Elegant gifts for the newlyweds, delivered to their home after the big day.",
    cards: ["Congratulations to the happy couple!", "Wishing you a lifetime of love.", "Here's to love, laughter and happily ever after."],
    suggested: ["calla-elegance", "white-orchid", "blush-hatbox"],
    packages: [
      ["Sweet", "Elegant", "A white phalaenopsis orchid.", ["white-orchid"]],
      ["Grand gesture", "Celebration", "Calla Elegance and sparkling grape.", ["calla-elegance", "sparkling-grape"]],
    ],
  },
  {
    slug: "festive-season", name: "Festive season", feeling: "celebrate",
    tagline: "Season's greetings, summer style.",
    description: "December in South Africa means sunshine. Send something bright to family, clients and colleagues before everyone heads off on holiday.",
    cards: ["Wishing you a joyful festive season and a restful break.", "Season's greetings from all of us.", "Thank you for a great year. Enjoy the holidays!"],
    tip: "Order by 20 December to beat the holiday rush.",
    suggested: ["agapanthus-skies", "sunflower-sunday", "rooibos-pamper"],
    packages: [
      ["Sweet", "Festive cheer", "Agapanthus Skies and macarons.", ["agapanthus-skies", "macarons"]],
      ["Grand gesture", "Summer hamper", "The Rooibos Pamper Hamper.", ["rooibos-pamper"]],
    ],
  },
  // Work
  {
    slug: "colleague", name: "For a colleague", feeling: "work",
    tagline: "Desk-friendly and office-appropriate.",
    description: "Birthdays, welcomes and \"thanks for covering for me\". Sized for desks and safe for open-plan offices.",
    cards: ["Happy birthday from the whole team!", "Thanks for always having our backs.", "Welcome to the team! We're glad you're here."],
    suggested: ["succulent-garden", "sunflower-sunday", "little-jar-posy", "spekboom"],
    packages: [
      ["Sweet", "Desk buddy", "A succulent garden.", ["succulent-garden"]],
      ["Heartfelt", "Brighten the office", "Sunflower Sunday and macarons.", ["sunflower-sunday", "macarons"]],
      ["Team gift", "Team treat", "The Sweet Treats Hamper, for sharing.", ["sweet-treats-hamper"]],
    ],
  },
  {
    slug: "promotion", name: "New job & promotion", feeling: "work",
    tagline: "Onwards and upwards.",
    description: "Something bold for the new desk or corner office.",
    cards: ["Congratulations on the new role. Well deserved!", "Onwards and upwards!", "They're lucky to have you."],
    suggested: ["bird-of-paradise", "white-orchid", "succulent-garden"],
    packages: [
      ["Heartfelt", "Corner office", "Bird of Paradise in a glass vase.", ["bird-of-paradise"]],
      ["Grand gesture", "Big move", "A white orchid and sparkling grape.", ["white-orchid", "sparkling-grape"]],
    ],
  },
  {
    slug: "farewell-retirement", name: "Farewell & retirement", feeling: "work",
    tagline: "For the last day and the next chapter.",
    description: "Send them off with something generous.",
    cards: ["Thank you for everything. You'll be missed.", "Happy retirement! Enjoy every slow morning.", "The office won't be the same without you."],
    suggested: ["hydrangea-heaven", "biltong-and-blooms", "white-orchid"],
    packages: [
      ["Sweet", "Fond farewell", "Hydrangea Heaven.", ["hydrangea-heaven"]],
      ["Grand gesture", "The send-off", "Biltong & Blooms.", ["biltong-and-blooms"]],
    ],
  },
];

function packagePrice(sum: number) {
  return Math.round((sum * 0.9) / 10) * 10 - 1;
}

async function main() {
  console.log("Clearing old data…");
  await prisma.notification.deleteMany();
  await prisma.giftLinkItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.giftLink.deleteMany();
  await prisma.reminder.deleteMany();
  await prisma.recipient.deleteMany();
  await prisma.user.deleteMany();
  await prisma.packageItem.deleteMany();
  await prisma.package.deleteMany();
  await prisma.occasion.deleteMany();
  await prisma.product.deleteMany();

  console.log(`Seeding ${PRODUCTS.length} products…`);
  const productBySlug = new Map<string, { id: string; price: number; name: string }>();
  for (const [i, p] of PRODUCTS.entries()) {
    const created = await prisma.product.create({
      data: {
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: p.price,
        shortDescription: p.short,
        description: p.description,
        colours: p.colours,
        flowers: p.flowers,
        style: p.style,
        seasons: p.seasons ?? "",
        art: JSON.stringify(p.art),
        image: productPhotoUrl(p.slug),
        bestseller: p.bestseller ?? false,
        sameDay: p.category !== "tribute",
        sortOrder: i,
      },
    });
    productBySlug.set(p.slug, created);
  }

  const need = (slug: string) => {
    const p = productBySlug.get(slug);
    if (!p) throw new Error(`Unknown product ${slug}`);
    return p;
  };

  console.log(`Seeding ${OCCASIONS.length} occasions…`);
  const packageBySlug = new Map<string, { id: string; price: number; name: string }>();
  for (const [i, o] of OCCASIONS.entries()) {
    o.suggested.forEach(need);
    const occasion = await prisma.occasion.create({
      data: {
        slug: o.slug,
        name: o.name,
        feeling: o.feeling,
        tagline: o.tagline,
        description: o.description,
        tone: FEELINGS[o.feeling].tone,
        cardMessages: JSON.stringify(o.cards),
        deliveryTip: o.tip,
        suggested: o.suggested.join(","),
        sortOrder: i,
      },
    });
    for (const [j, [tier, name, blurb, items]] of o.packages.entries()) {
      // Every package includes a handwritten card.
      const slugs = items.includes("handwritten-card") ? items : [...items, "handwritten-card"];
      const sum = slugs.reduce((n, s) => n + need(s).price, 0);
      const pkgSlug = `${o.slug}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
      const pkg = await prisma.package.create({
        data: {
          slug: pkgSlug,
          occasionId: occasion.id,
          name,
          tier,
          blurb,
          price: packagePrice(sum),
          sortOrder: j,
          items: { create: slugs.map((s) => ({ productId: need(s).id, quantity: 1 })) },
        },
      });
      packageBySlug.set(pkgSlug, pkg);
    }
  }

  console.log("Seeding demo sender…");
  const today = saNow().date;
  const md = (ymd: string) => ymd.slice(5);
  const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000);

  const user = await prisma.user.create({
    data: {
      name: "Lerato Mokoena",
      email: "demo@belindablossoms.test",
      phone: "082 555 0100",
      passwordHash: await bcrypt.hash("blossoms-demo", 10),
      // The demo account doubles as studio staff so /admin can be tried locally.
      isAdmin: true,
      createdAt: daysAgo(120),
    },
  });

  const thandi = await prisma.recipient.create({
    data: {
      userId: user.id, name: "Thandi Nkosi", relationship: "Partner", phone: "082 555 0101",
      addressLine: "12 Jacaranda Avenue", suburb: "Parkhurst", city: "johannesburg", postalCode: "2193", addressType: "home",
      likedColours: "coral,pink,blush", likedFlowers: "ranunculus,peony",
      notes: "Allergic to lilies.",
    },
  });
  const ma = await prisma.recipient.create({
    data: {
      userId: user.id, name: "Grace Mokoena", relationship: "Mom", phone: "082 555 0102",
      addressLine: "45 Protea Road", suburb: "Claremont", city: "cape-town", postalCode: "7708", addressType: "home",
    },
  });
  const teacher = await prisma.recipient.create({
    data: {
      userId: user.id, name: "Ms Pillay", relationship: "Teacher", phone: "011 555 0103",
      addressLine: "Greenside Primary School, 1 Gleneagles Road", suburb: "Greenside", city: "johannesburg", postalCode: "2193", addressType: "office",
    },
  });
  const sipho = await prisma.recipient.create({
    data: { userId: user.id, name: "Sipho Dlamini", relationship: "Colleague" },
  });

  await prisma.reminder.createMany({
    data: [
      { userId: user.id, recipientId: ma.id, label: "Ma's birthday", monthDay: md(addDays(today, 11)), occasionSlug: "birthday" },
      { userId: user.id, recipientId: teacher.id, label: "End of the school year", monthDay: md(addDays(today, 4)), occasionSlug: "thank-a-teacher" },
      { userId: user.id, recipientId: thandi.id, label: "Our anniversary", monthDay: "02-03", occasionSlug: "anniversary" },
    ],
  });

  type Line = { product?: string; pkg?: string; qty?: number };
  async function pastOrder(o: {
    daysAgo: number; recipient: typeof thandi; occasion: string; lines: Line[]; option: string; card: string;
  }) {
    const items = o.lines.map((l) => {
      if (l.product) {
        const p = need(l.product);
        return { productId: p.id, name: p.name, unitPrice: p.price, quantity: l.qty ?? 1 };
      }
      const pkg = packageBySlug.get(l.pkg!);
      if (!pkg) throw new Error(`Unknown package ${l.pkg}`);
      return { packageId: pkg.id, name: pkg.name, unitPrice: pkg.price, quantity: l.qty ?? 1 };
    });
    const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
    const deliveryFee = subtotal >= 1200 ? 0 : 99;
    const date = addDays(today, -o.daysAgo + 1);
    await prisma.order.create({
      data: {
        reference: orderReference(),
        userId: user.id,
        recipientId: o.recipient.id,
        occasionSlug: o.occasion,
        status: "delivered",
        senderName: user.name,
        senderEmail: user.email,
        senderPhone: user.phone,
        recipientName: o.recipient.name,
        recipientPhone: o.recipient.phone ?? "082 555 0000",
        addressLine: o.recipient.addressLine,
        suburb: o.recipient.suburb,
        city: o.recipient.city ?? "johannesburg",
        postalCode: o.recipient.postalCode,
        addressType: o.recipient.addressType,
        deliveryOption: o.option,
        deliveryDate: date,
        cardMessage: o.card,
        cardSignOff: "Lerato",
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod: "card",
        createdAt: daysAgo(o.daysAgo),
        items: { create: items },
      },
    });
  }

  await pastOrder({ daysAgo: 96, recipient: thandi, occasion: "thinking-of-you", lines: [{ product: "blush-and-bashful" }], option: "next-day", card: "Just because. Love you." });
  await pastOrder({ daysAgo: 61, recipient: thandi, occasion: "anniversary", lines: [{ pkg: "anniversary-another-year" }], option: "timed", card: "Here's to us, and every year still to come." });
  await pastOrder({ daysAgo: 40, recipient: ma, occasion: "for-mom", lines: [{ product: "peony-cloud" }], option: "scheduled", card: "Thinking of you, Ma. See you soon." });
  await pastOrder({ daysAgo: 12, recipient: thandi, occasion: "sorry-my-love", lines: [{ product: "blush-hatbox" }, { product: "handwritten-card" }], option: "same-day", card: "I'd rather be close to you than be right. Forgive me?" });

  // Live orders for the studio board at /admin. One belongs to the demo
  // sender (so status changes reach their notifications; still Bloom tier),
  // the rest are guest checkouts.
  async function liveOrder(o: {
    member?: boolean; sender?: string; recipient: string; phone: string; address?: [string, string, string, string, string];
    occasion: string; lines: Line[]; option: string; date: string; window?: string; status: string;
    card?: string; signOff?: string; anonymous?: boolean; instructions?: string;
  }) {
    const items = o.lines.map((l) => {
      const p = need(l.product!);
      return { productId: p.id, name: p.name, unitPrice: p.price, quantity: l.qty ?? 1 };
    });
    const subtotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
    const deliveryFee = o.option === "collect" ? 0 : 149;
    const [addressLine, suburb, city, postalCode, addressType] = o.address ?? [null, null, "johannesburg", null, null];
    await prisma.order.create({
      data: {
        reference: orderReference(),
        userId: o.member ? user.id : null,
        occasionSlug: o.occasion,
        status: o.status,
        senderName: o.member ? user.name : o.sender ?? "Guest sender",
        senderEmail: o.member ? user.email : `${(o.sender ?? "guest").split(" ")[0].toLowerCase()}@example.test`,
        senderPhone: o.member ? user.phone : "083 555 0199",
        recipientName: o.recipient,
        recipientPhone: o.phone,
        addressLine, suburb, city, postalCode, addressType,
        deliveryInstructions: o.instructions,
        deliveryOption: o.option,
        deliveryDate: o.date,
        deliveryWindow: o.window,
        cardMessage: o.card,
        cardSignOff: o.signOff,
        anonymous: o.anonymous ?? false,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        paymentMethod: "card",
        createdAt: daysAgo(0.3),
        items: { create: items },
      },
    });
  }

  await liveOrder({
    member: true, recipient: "Grace Mokoena", phone: "082 555 0102", address: ["45 Protea Road", "Claremont", "cape-town", "7708", "home"],
    occasion: "for-mom", lines: [{ product: "peony-cloud" }, { product: "handwritten-card" }], option: "same-day", date: today, status: "paid",
    card: "Happy early birthday, Ma. Can't wait to see you on Sunday.", signOff: "Lerato",
  });
  await liveOrder({
    sender: "Johan van Wyk", recipient: "Annelie van Wyk", phone: "072 555 0141", address: ["8 Oak Lane", "Rosebank", "johannesburg", "2196", "office"],
    occasion: "anniversary", lines: [{ product: "ranunculus-romance" }], option: "same-day", date: today, status: "preparing",
    card: "Ten years and I'd choose you every single day.", signOff: "Johan", instructions: "Reception on the 3rd floor. Ask for Annelie.",
  });
  await liveOrder({
    sender: "Naledi Khumalo", recipient: "Bongani Khumalo", phone: "071 555 0177",
    occasion: "birthday", lines: [{ product: "hydrangea-heaven" }], option: "collect", date: today, status: "paid",
    card: "Happy birthday, big brother!", signOff: "Naledi",
  });
  await liveOrder({
    sender: "A secret admirer", recipient: "Zanele Mthembu", phone: "076 555 0123", address: ["22 Kloof Street", "Gardens", "cape-town", "8001", "home"],
    occasion: "thinking-of-you", lines: [{ product: "blush-and-bashful" }], option: "midnight", date: today, status: "paid",
    card: "Thinking of you as the clock strikes twelve.", anonymous: true,
  });
  await liveOrder({
    sender: "Priya Naidoo", recipient: "St Mary's Chapel", phone: "031 555 0110", address: ["3 Chapel Road", "Morningside", "durban", "4001", "service"],
    occasion: "sympathy", lines: [{ product: "white-orchid" }], option: "timed", window: "morning", date: addDays(today, 1), status: "paid",
    card: "With love and deepest sympathy. Forever in our hearts.", signOff: "The Naidoo family", instructions: "Service starts at 10am. Deliver to the side entrance.",
  });

  console.log("Seeding gift links…");
  const chosen = await prisma.giftLink.create({
    data: {
      token: giftLinkToken(),
      userId: user.id,
      recipientId: thandi.id,
      recipientName: "Thandi",
      occasionId: (await prisma.occasion.findUnique({ where: { slug: "thinking-of-you" } }))!.id,
      budget: 900,
      categories: "flowers,extras",
      message: "Saw the jacarandas and thought of you. Pick whatever makes you smile, it's on me.",
      status: "chosen",
      expiresAt: new Date(Date.now() + 6 * 86_400_000),
      openedAt: daysAgo(0.2),
      chosenAt: daysAgo(0.05),
      responseNote: "You know I can't resist ranunculus. Thank you, my love!",
      likedColours: "coral,pink",
      preferredDate: addDays(today, 3) ,
      phone: "082 555 0101",
      addressLine: "12 Jacaranda Avenue",
      suburb: "Parkhurst",
      city: "johannesburg",
      postalCode: "2193",
      addressType: "home",
      createdAt: daysAgo(1),
      items: { create: [{ productId: need("ranunculus-romance").id }, { productId: need("handwritten-card").id }] },
    },
  });
  await prisma.giftLink.create({
    data: {
      token: giftLinkToken(),
      userId: user.id,
      recipientId: sipho.id,
      recipientName: "Sipho",
      occasionId: (await prisma.occasion.findUnique({ where: { slug: "promotion" } }))!.id,
      budget: 650,
      categories: "flowers,plants",
      message: "Congratulations on the promotion! Choose something for the new office.",
      status: "opened",
      expiresAt: new Date(Date.now() + 5 * 86_400_000),
      openedAt: daysAgo(0.5),
      createdAt: daysAgo(2),
    },
  });

  await prisma.notification.createMany({
    data: [
      { userId: user.id, title: "Thandi has made her choice", body: "Ranunculus Romance and a handwritten card. Review her picks and pay to send them.", href: `/account/gift-links/${chosen.id}`, createdAt: daysAgo(0.05) },
      { userId: user.id, title: "Sipho opened your gift link", body: "They're choosing now. We'll let you know when they've picked.", href: "/account/gift-links", read: true, createdAt: daysAgo(0.5) },
      { userId: user.id, title: "Delivered to Thandi", body: "The Blush Hatbox was delivered.", href: "/account/orders", read: true, createdAt: daysAgo(11) },
    ],
  });

  console.log("Done. Demo sign-in: demo@belindablossoms.test / blossoms-demo");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
