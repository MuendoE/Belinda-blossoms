// Product photos from Unsplash (https://unsplash.com/license): free for commercial
// use, no permission needed. Only free photos are used, none from Unsplash+.
// Credits are listed in IMAGE_CREDITS.md. Replace these with your own photography
// when you have it: set Product.image in the admin area or here and reseed.
//
// photo: the images.unsplash.com file name after "photo-"; id: the photo page
// (https://unsplash.com/photos/<id>); by: the photographer.

export type ProductPhoto = { photo: string; id: string; by: string };

export const PRODUCT_PHOTOS: Record<string, ProductPhoto> = {
  // Bouquets
  "red-rose-promise": { photo: "1767824122857-9a1521db58d3", id: "K8XS3UMU_4o", by: "Cansu Hangül" },
  "blush-and-bashful": { photo: "1523693916903-027d144a2b7d", id: "QLuleNy8LMM", by: "jessie daniella" },
  "sunflower-sunday": { photo: "1601884928885-92a922f7962f", id: "nl5WAIXa9bs", by: "Eugenia Clara" },
  "cape-fynbos-wild": { photo: "1684310980716-315dee494630", id: "Yw5UNn54Mo4", by: "Colin Watts" },
  "pincushion-sunrise": { photo: "1760029855755-3f91d421dc0e", id: "hgqlXvW87Fo", by: "Michala Li" },
  "the-king": { photo: "1579101403119-6aff2d2d3fdb", id: "La1fLaF05no", by: "Katsia Jazwinska" },
  "pastel-tulips": { photo: "1587154054432-afa704d3ae80", id: "wGUw_1nIxY0", by: "Liis Glükmann" },
  "lily-grace": { photo: "1700542875427-9f29143e7e14", id: "l0QA9TXfnVI", by: "Carolina Gallon Londono" },
  "gerbera-joy": { photo: "1577090727079-a854293d7cd6", id: "7Dd3gALrwus", by: "ekrem osmanoglu" },
  "peony-cloud": { photo: "1575178094668-132dc931ad35", id: "_C9XM02Y5ZE", by: "Rebecca" },
  "agapanthus-skies": { photo: "1588899377893-cfa6a830e00e", id: "41ZoIZrNGKA", by: "Deb Dowd" },
  "hydrangea-heaven": { photo: "1501577316686-a5cbf6c1df7e", id: "coIBOiWBPjk", by: "Annie Spratt" },
  "autumn-chrysanthemums": { photo: "1658081681826-36292bcbf011", id: "56Wm4nhaAQk", by: "Chiral A" },
  "namaqualand-spring": { photo: "1668685712164-0cf8028b9ec3", id: "MeSZ-HJn5n8", by: "David Clode" },
  "ranunculus-romance": { photo: "1651592279151-f84dea81a03d", id: "pcNSxfP5NxI", by: "Zoe Richardson" },
  "two-dozen-rainbow": { photo: "1556712691-5c39e0e32a8e", id: "sycOtFg3SBc", by: "Waldemar Brandt" },
  "lavender-calm": { photo: "1566114310145-37ac933c6c69", id: "hll896RjUSs", by: "Nicole Pearce" },
  "iceland-poppies": { photo: "1633651078630-ad73fb71f9a4", id: "0ZF5Rl7jRsk", by: "Lauren J" },
  "dahlia-drama": { photo: "1521543832500-49e69fb2bea2", id: "295NLwGdrKM", by: "Thomas AE" },
  // Arrangements
  "bird-of-paradise": { photo: "1555803741-1ac759ac2f53", id: "0DLKy4IPoc8", by: "David Brooke Martin" },
  "velvet-hatbox": { photo: "1548094967-e25a127d1f6d", id: "ehGgVnHc-1Q", by: "Bence Balla-Schottner" },
  "blush-hatbox": { photo: "1660885900184-fe13ca69392c", id: "FuBahGDCi3s", by: "Viacheslav Volodin" },
  "vase-of-sunshine": { photo: "1560881088-30da8d6e1378", id: "fnIHKGHWa4g", by: "Lotte de Jong" },
  "calla-elegance": { photo: "1744296813791-5344fbf16af8", id: "p0fN8hn_bng", by: "Madalina Zamfira" },
  "little-jar-posy": { photo: "1546045465-a32f4e5f198c", id: "5NcEo_vvKiA", by: "Tatiana Rodriguez" },
  // Plants
  "white-orchid": { photo: "1710524784485-5c77ae822ecc", id: "7XRgAlSd7EQ", by: "Antonio Calissi" },
  "orchid-duo": { photo: "1610397648930-477b8c7f0943", id: "PN8Un1ywbE8", by: "Zoltan Tasi" },
  "succulent-garden": { photo: "1578687595593-31fafb682273", id: "ffeizQYKpe4", by: "Fallon Michael" },
  "peace-lily": { photo: "1620310252507-c65943dbd411", id: "WIm09WwRuMM", by: "feey" },
  spekboom: { photo: "1621552330975-f5f9c85dc9c9", id: "Q0w0LGkHokE", by: "Susan Wilkinson" },
  // Hampers
  "rooibos-pamper": { photo: "1608145264900-e9905d0d6de8", id: "6p72iURpK4c", by: "BATCH by Wisconsin Hemp Scientific" },
  "get-well-hamper": { photo: "1697617827377-7888babca908", id: "IskrcaslPxM", by: "Yu-Yi Tsai" },
  "biltong-and-blooms": { photo: "1593026238161-ac5f86e5ef79", id: "qpOem3wkkW8", by: "Kelly Sikkema" },
  "sweet-treats-hamper": { photo: "1771580824774-a1910891af35", id: "MUa927g0BZ0", by: "Bayu Syaits" },
  "welcome-little-one": { photo: "1559454403-b8fb88521f11", id: "Zzgmde4_lYU", by: "kids&me Germany" },
  // Tributes
  "eternal-peace-wreath": { photo: "1601929045700-0f4aff15a8b4", id: "dDdGrEvaxbo", by: "Arno Senoner" },
  "casket-spray": { photo: "1704438563862-49be6f537b0f", id: "LJMBVQSUfvk", by: "Duong Ngan" },
  "gentle-sympathy-basket": { photo: "1610247672792-2cdf792445f1", id: "a6MJzsJlGJs", by: "Fiona Murray-deGraaff" },
  // Extras
  "belgian-chocolates": { photo: "1687795097254-f019f9d7fd17", id: "Kfdvn0cW9FE", by: "sooji min" },
  "cuddly-teddy": { photo: "1556012018-50c5c0da73bf", id: "S5pFhDxUXyw", by: "Sandy Millar" },
  "heart-balloon": { photo: "1673553587445-885f2b596555", id: "uMDw_8xTBw8", by: "TSD Studio" },
  "fynbos-candle": { photo: "1602607202679-d4a5e8d2b524", id: "Br2BwCBA-s0", by: "Luma Candles" },
  "glass-vase": { photo: "1526998482116-b73831d363fc", id: "nbTn0tq5bKs", by: "NON" },
  "sparkling-grape": { photo: "1613477581402-306fa9dc6b95", id: "f54dnkSRSMc", by: "Oliver Sherwin" },
  macarons: { photo: "1572928899385-6dc3b05531ce", id: "2Zlvt-Uf73s", by: "Taylor Vick" },
  "thank-you-mug": { photo: "1775029676778-5a43b2edc4bd", id: "k3n-fZb4TH0", by: "Aleksandra Dementeva" },
  "handwritten-card": { photo: "1535381273077-21e00c27b1b7", id: "q_xMu61sntM", by: "lexie janney" },
  "rooibos-tin": { photo: "1692813060267-aaa871995e5d", id: "OZZTEU1Pn1w", by: "Deeliver" },
};

/** Square, compressed and auto-formatted (WebP/AVIF) by Unsplash's image CDN. */
export function productPhotoUrl(slug: string): string | null {
  const p = PRODUCT_PHOTOS[slug];
  return p ? `https://images.unsplash.com/photo-${p.photo}?auto=format&fit=crop&w=800&h=800&q=75` : null;
}
