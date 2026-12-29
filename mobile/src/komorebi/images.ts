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
  bento: { source: require("../../assets/komorebi/bento.jpg"), ratio: 900 / 675, caption: "Makunouchi, a classic Japanese boxed lunch, with a pickled plum on the rice.", credit: "Kanko* · CC BY 2.0 · Wikimedia Commons" },
  sencha: { source: require("../../assets/komorebi/sencha.jpg"), ratio: 900 / 900, caption: "Sencha, everyday green tea: the leaves of a first harvest from Kagoshima, 2017.", credit: "Difference engine · CC BY-SA 4.0 · Wikimedia Commons" },
  mizuOrder: { source: require("../../assets/komorebi/mizu-order.gif"), ratio: 300 / 300, caption: "水 (mizu, water): a stream down the middle, with a splash on each side.", credit: "Wikimedia Commons stroke-order project · CC BY 3.0", diagram: true },
  konbini: { source: require("../../assets/komorebi/konbini.jpg"), ratio: 900 / 601, caption: "A FamilyMart konbini in Sumida, Tokyo.", credit: "Donnie28 · CC BY-SA 4.0 · Wikimedia Commons" },
  ramen: { source: require("../../assets/komorebi/ramen.jpg"), ratio: 900 / 675, caption: "Tokyo-style shōyu (soy sauce) ramen. Oishisō!", credit: "Quercus acuta · CC BY-SA 4.0 · Wikimedia Commons" },
  kinkaku: { source: require("../../assets/komorebi/kinkakuji-snow.jpg"), ratio: 900 / 675, caption: "Kinkaku-ji, the Golden Pavilion in Kyoto, after snow. Kirei desu ne.", credit: "Manish Prabhune · CC BY-SA 3.0 · Wikimedia Commons" },
  h5: { source: require("../../assets/komorebi/shinkansen-h5.jpg"), ratio: 900 / 556, caption: "A green H5 shinkansen, coming into Ōmiya station with a Komachi train behind it.", credit: "Toshinori baba · CC BY-SA 4.0 · Wikimedia Commons" },
  takoyaki: { source: require("../../assets/komorebi/takoyaki.jpg"), ratio: 900 / 675, caption: "Takoyaki with sauce and mayonnaise.", credit: "jetalone · CC BY 2.0 · Wikimedia Commons" },
  tatami: { source: require("../../assets/komorebi/tatami-room.jpg"), ratio: 900 / 670, caption: "A clean, empty room with tatami mats and a paper shōji screen. Kirei na heya.", credit: "Fg2 · public domain · Wikimedia Commons" },
  takoyakiStall: { source: require("../../assets/komorebi/takoyaki-dotonbori.jpg"), ratio: 900 / 598, caption: "Cooks at Honke Ōtako, a takoyaki shop in Dōtonbori, Osaka.", credit: "chou_i_ci · CC BY 2.0 · Wikimedia Commons" },
  laketown: { source: require("../../assets/komorebi/aeon-laketown.jpg"), ratio: 900 / 363, caption: "AEON LakeTown in 2008, the year it opened: the view from one mall building to the next.", credit: "パリカール · CC BY-SA 3.0 · Wikimedia Commons" },
  liberty: { source: require("../../assets/komorebi/odaiba-liberty.jpg"), ratio: 900 / 676, caption: "The Statue of Liberty in Odaiba, with the Rainbow Bridge behind.", credit: "Zairon · CC BY-SA 4.0 · Wikimedia Commons" },
  toyosu: { source: require("../../assets/komorebi/toyosu-market.jpg"), ratio: 900 / 505, caption: "Toyosu Market from the air, on Tokyo Bay.", credit: "Arne Müseler · CC BY-SA 3.0 DE · Wikimedia Commons" },
  fuji0: { source: require("../../assets/komorebi/shinkansen-fuji.jpg"), ratio: 900 / 612, caption: "The first shinkansen model, the 0 series, passing Mount Fuji in 1999.", credit: "Shellparakeet · CC0 · Wikimedia Commons" },
  awaOdori: { source: require("../../assets/komorebi/awa-odori.jpg"), ratio: 900 / 675, caption: "Awa Odori, a summer dance festival. Tanoshii desu!", credit: "Paulman · CC BY-SA 3.0 · Wikimedia Commons" },
  christmas: { source: require("../../assets/komorebi/christmas-marunouchi.jpg"), ratio: 900 / 652, caption: "A Christmas tree in Marunouchi, Tokyo, with a few Santas in the crowd.", credit: "François Rejeté · CC BY 2.0 · Wikimedia Commons" },
  kakigori: { source: require("../../assets/komorebi/kakigori.jpg"), ratio: 900 / 849, caption: "Atsui desu ne. Kakigōri, shaved ice with syrup, is what people eat in the summer heat.", credit: "Blue Lotus · CC BY 2.0 · Wikimedia Commons" },
  monkeys: { source: require("../../assets/komorebi/snow-monkeys.jpg"), ratio: 900 / 675, caption: "Samui desu ne. Wild monkeys warm up in a hot spring at Jigokudani, Nagano.", credit: "Yosemite · CC BY-SA 3.0 · Wikimedia Commons" },
  n700s: { source: require("../../assets/komorebi/shinkansen-n700s.jpg"), ratio: 900 / 601, caption: "Atarashii shinkansen: an N700S, a model running between Tokyo and Osaka since 2020.", credit: "MaedaAkihiko · CC BY-SA 4.0 · Wikimedia Commons" },
  skytree: { source: require("../../assets/komorebi/tokyo-skytree.jpg"), ratio: 618 / 1100, caption: "Takai desu ne. Tokyo Skytree is 634 meters tall.", credit: "Akonnchiroll · CC0 · Wikimedia Commons" },
  honOrder: { source: require("../../assets/komorebi/hon-order.gif"), ratio: 300 / 300, caption: "本 (hon, book): a tree, 木, with one short line across its root.", credit: "Wikimedia Commons stroke-order project · public domain", diagram: true },
  ryokan: { source: require("../../assets/komorebi/ryokan-room.jpg"), ratio: 900 / 599, caption: "Suteki na heya: a room in a traditional inn at Tamatsukuri hot springs, Shimane.", credit: "663highland · CC BY 2.5 · Wikimedia Commons" },
  tomoOrder: { source: require("../../assets/komorebi/tomo-order.gif"), ratio: 300 / 300, caption: "友, the first character of tomodachi (friend), stroke by stroke.", credit: "Unixmonkeys · CC BY 3.0 · Wikimedia Commons", diagram: true },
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
  "u13-34-1": IMG.bento, // 食べ物
  "u13-34-3": IMG.sencha, // お茶
  "u13-34-4": IMG.mizuOrder, // 水
  "u13-35-4": IMG.konbini, // コンビニ
  "u13-36-1": IMG.ramen, // おいしい
  "u13-36-4": IMG.kinkaku, // きれい
  "u13-36-6": IMG.h5, // 新幹線
  "u13-37-1": IMG.takoyaki, // たこ焼き
  "u13-37-2": IMG.h5, // 新幹線
  "u13-37-3": IMG.tatami, // 部屋
  "u13-37-4": IMG.takoyakiStall, // Takoyaki, the taste of Osaka
  "u13-37-5": IMG.laketown, // A mall the size of a town
  "u13-37-6": IMG.liberty, // Why is the Statue of Liberty in Tokyo?
  "u13-37-7": IMG.toyosu, // Toyosu, Tokyo's fish market
  "u13-37-8": IMG.fuji0, // The shinkansen
  "u13-39-1": IMG.awaOdori, // 楽しい
  "u13-39-6": IMG.christmas, // Christmas was a lot of fun
  "u13-39-8": IMG.kakigori, // 暑い
  "u13-39-9": IMG.monkeys, // 寒い
  "u13-40-1": IMG.n700s, // 新しい
  "u13-40-2": IMG.skytree, // 高い
  "u13-40-3": IMG.honOrder, // The new book was expensive
  "u13-40-5": IMG.ryokan, // 素敵
  "u13-40-6": IMG.tatami, // 部屋
  "u13-40-7": IMG.tomoOrder, // My friend's room
};
