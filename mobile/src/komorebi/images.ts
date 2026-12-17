// Pictures for Komorebi teaching cards: cultural immersion next to the words.
// Keyed by Komorebi item id (from the course in ./vendor). An item with no entry shows no picture.
// Files live in assets/komorebi/, downloaded from Wikimedia Commons (public domain or open licenses);
// the credit line is shown under each picture, as the CC BY / BY-SA licenses require.
// PRIVATE: import this only from src/screens/komorebi/ (see AGENTS.md, public/private split).
import type { ImageSource } from "expo-image";

export type KImage = {
  source: ImageSource | number;
  /** width / height, so the card reserves the right space before the file loads. */
  ratio: number;
  caption: string;
  credit: string;
  /** Diagrams with transparent backgrounds get a white backing so they read in dark mode. */
  diagram?: boolean;
};

const IMG = {
  hiraganaA: { source: require("../../assets/komorebi/hiragana-a.gif"), ratio: 320 / 240, caption: "Writing あ (a), stroke by stroke.", credit: "Sirgazil · CC0 · Wikimedia Commons", diagram: true },
  hiraganaOrigin: { source: require("../../assets/komorebi/hiragana-origin.png"), ratio: 960 / 939, caption: "Each hiragana (red) is a cursive kanji (black): 安 → あ, 加 → か.", credit: "Pmx · CC BY 2.5 · Wikimedia Commons", diagram: true },
  katakanaOrigin: { source: require("../../assets/komorebi/katakana-origin.png"), ratio: 960 / 1056, caption: "Each katakana (red) is a piece of a kanji: 加 → カ, 伊 → イ.", credit: "Pmx · CC BY-SA 3.0 · Wikimedia Commons", diagram: true },
  calligraphy: { source: require("../../assets/komorebi/calligraphy.jpg"), ratio: 640 / 480, caption: "Shodō (書道), brush calligraphy, practiced from a model.", credit: "Kanko from Nagasaki · CC BY 2.0 · Wikimedia Commons" },
  yamaOrder: { source: require("../../assets/komorebi/yama-order.gif"), ratio: 1, caption: "山 (yama, mountain): three peaks, drawn in three strokes.", credit: "Wikimedia Commons stroke-order project · CC BY 3.0", diagram: true },
  sakanaOrder: { source: require("../../assets/komorebi/sakana-order.gif"), ratio: 1, caption: "魚 (sakana): a head, a body with scales, and a tail of four dots.", credit: "Wikimedia Commons stroke-order project · CC BY 3.0", diagram: true },
  perry: { source: require("../../assets/komorebi/perry-landing.jpg"), ratio: 960 / 695, caption: "Perry lands at Yokohama in 1854, his black ships in the bay. Painted by an artist on the voyage.", credit: "Wilhelm Heine · public domain · Wikimedia Commons" },
  shuri: { source: require("../../assets/komorebi/shuri-castle.jpg"), ratio: 960 / 720, caption: "Shuri Castle, Okinawa: seat of the Ryukyu kings, whose languages are Japanese's only proven cousins.", credit: "Abasaa · public domain · Wikimedia Commons" },
  nobunaga: { source: require("../../assets/komorebi/nobunaga.jpg"), ratio: 402 / 900, caption: "Oda Nobunaga, painted by Kanō Sōshū around the time of his death in 1582.", credit: "Kanō Sōshū · public domain · Wikimedia Commons" },
  inoMap: { source: require("../../assets/komorebi/ino-map.jpg"), ratio: 960 / 556, caption: "A sheet of Inō Tadataka's map of Japan, finished in 1821 from his walked surveys.", credit: "Inō Tadataka · public domain · Library of Congress / Wikimedia Commons" },
  hina: { source: require("../../assets/komorebi/hina-dolls.jpg"), ratio: 900 / 600, caption: "Hina dolls for March 3: the emperor and empress on top, their court below (Asakusabashi Station, Tokyo).", credit: "Bject · CC BY 4.0 · Wikimedia Commons" },
  koinobori: { source: require("../../assets/komorebi/koinobori.jpg"), ratio: 512 / 384, caption: "Hundreds of koinobori strung over a river in spring, ready for Children's Day on May 5.", credit: "Taketaro · public domain · Wikimedia Commons" },
  hiroshige: { source: require("../../assets/komorebi/hiroshige-koinobori.jpg"), ratio: 588 / 900, caption: "Suidō Bridge and Surugadai: a giant carp streamer over Edo (Tokyo), with Mount Fuji behind. Hiroshige, One Hundred Famous Views of Edo, 1857.", credit: "Utagawa Hiroshige · public domain · Wikimedia Commons" },
  kadomatsu: { source: require("../../assets/komorebi/kadomatsu.jpg"), ratio: 675 / 900, caption: "Kadomatsu, New Year pine decorations, outside an Edo-era shop (museum reconstruction). Today they stand by doors from late December.", credit: "DryPot · CC BY 2.5 · Wikimedia Commons" },
  shimesaba: { source: require("../../assets/komorebi/shimesaba.jpg"), ratio: 800 / 533, caption: "Shime-saba: mackerel cured in salt and vinegar.", credit: "Arashiyama · CC BY-SA 3.0 · Wikimedia Commons" },
  shirasu: { source: require("../../assets/komorebi/shirasu-don.jpg"), ratio: 960 / 720, caption: "Shirasu-don: a bowl of rice topped with whitebait.", credit: "peisunmoon · CC BY-SA 2.0 · Wikimedia Commons" },
  fishMarket: { source: require("../../assets/komorebi/fish-market.jpg"), ratio: 960 / 731, caption: "Morning at Tokyo's old Tsukiji fish market (now moved to Toyosu).", credit: "Bernard Gagnon · CC BY-SA 3.0 · Wikimedia Commons" },
} satisfies Record<string, KImage>;

/** Which picture each teaching card shows. */
export const KOMOREBI_IMAGES: Record<string, KImage> = {
  "u13-1-7": IMG.hiraganaA, // Two scripts for sounds
  "u13-6-7": IMG.calligraphy, // Kanji are built like Greek words
  "u13-12-7": IMG.kadomatsu, // Nenmatsu nenshi
  "u13-13-1": IMG.calligraphy, // 漢字
  "u13-13-3": IMG.katakanaOrigin, // カタカナ
  "u13-13-4": IMG.perry, // 黒船
  "u13-13-7": IMG.shuri, // A language with one family
  "u13-13-8": IMG.hiraganaOrigin, // Kana grew out of kanji
  "u13-13-9": IMG.perry, // Perry and the black ships
  "u13-14-2": IMG.nobunaga, // 侍
  "u13-14-4": IMG.koinobori, // こいのぼり
  "u13-14-5": IMG.yamaOrder, // From pictures to kanji
  "u13-14-6": IMG.inoMap, // Two famous names
  "u13-14-7": IMG.hina, // Girls' Day
  "u13-14-8": IMG.hiroshige, // Children's Day
  "u13-15-1": IMG.sakanaOrder, // 魚
  "u13-15-3": IMG.shimesaba, // 鯖
  "u13-15-5": IMG.shirasu, // しらす
  "u13-15-8": IMG.fishMarket, // An island that eats the sea
};
