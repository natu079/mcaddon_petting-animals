export const GLOVE_ID = "petting_animals:petting_glove";

export const MAX_LEVEL = 3;
export const PET_COOLDOWN_TICKS = 15;
export const GIFT_COOLDOWN_LEVEL2_TICKS = 20 * 60 * 10;
export const GIFT_COOLDOWN_LEVEL3_TICKS = 20 * 60 * 5;

export type Lang = "ja" | "en";

export interface Gift {
  id: string;
  label: string;
  labelEn: string;
}

export interface Species {
  name: string;
  nameEn: string;
  gifts: Gift[];
}

export const SPECIES: ReadonlyMap<string, Species> = new Map<string, Species>([
  ["minecraft:cat", { name: "ねこ", nameEn: "Cat", gifts: [{ id: "minecraft:string", label: "毛糸", labelEn: "Yarn" }, { id: "minecraft:cod", label: "さかな", labelEn: "Fish" }] }],
  ["minecraft:wolf", { name: "おおかみ", nameEn: "Wolf", gifts: [{ id: "minecraft:bone", label: "ほね", labelEn: "Bone" }, { id: "minecraft:cooked_beef", label: "ステーキ", labelEn: "Steak" }] }],
  ["minecraft:cow", { name: "うし", nameEn: "Cow", gifts: [{ id: "minecraft:leather", label: "なめし革", labelEn: "Leather" }, { id: "minecraft:beef", label: "生肉", labelEn: "Raw Beef" }] }],
  ["minecraft:sheep", { name: "ひつじ", nameEn: "Sheep", gifts: [{ id: "minecraft:white_wool", label: "白い羊毛", labelEn: "White Wool" }, { id: "minecraft:mutton", label: "生羊肉", labelEn: "Raw Mutton" }] }],
  ["minecraft:pig", { name: "ぶた", nameEn: "Pig", gifts: [{ id: "minecraft:porkchop", label: "生豚肉", labelEn: "Raw Porkchop" }, { id: "minecraft:carrot", label: "にんじん", labelEn: "Carrot" }] }],
  ["minecraft:chicken", { name: "にわとり", nameEn: "Chicken", gifts: [{ id: "minecraft:egg", label: "たまご", labelEn: "Egg" }, { id: "minecraft:feather", label: "はね", labelEn: "Feather" }] }],
  ["minecraft:rabbit", { name: "うさぎ", nameEn: "Rabbit", gifts: [{ id: "minecraft:rabbit_hide", label: "うさぎの皮", labelEn: "Rabbit Hide" }, { id: "minecraft:rabbit_foot", label: "うさぎの足", labelEn: "Rabbit's Foot" }, { id: "minecraft:carrot", label: "にんじん", labelEn: "Carrot" }] }],
  ["minecraft:fox", { name: "きつね", nameEn: "Fox", gifts: [{ id: "minecraft:sweet_berries", label: "スイートベリー", labelEn: "Sweet Berries" }, { id: "minecraft:glow_berries", label: "グローベリー", labelEn: "Glow Berries" }] }],
  ["minecraft:horse", { name: "うま", nameEn: "Horse", gifts: [{ id: "minecraft:wheat", label: "小麦", labelEn: "Wheat" }, { id: "minecraft:hay_block", label: "干し草の俵", labelEn: "Hay Bale" }] }],
  ["minecraft:donkey", { name: "ろば", nameEn: "Donkey", gifts: [{ id: "minecraft:wheat", label: "小麦", labelEn: "Wheat" }, { id: "minecraft:hay_block", label: "干し草の俵", labelEn: "Hay Bale" }] }],
  ["minecraft:mule", { name: "ラバ", nameEn: "Mule", gifts: [{ id: "minecraft:wheat", label: "小麦", labelEn: "Wheat" }, { id: "minecraft:hay_block", label: "干し草の俵", labelEn: "Hay Bale" }] }],
  ["minecraft:llama", { name: "ラマ", nameEn: "Llama", gifts: [{ id: "minecraft:wheat", label: "小麦", labelEn: "Wheat" }, { id: "minecraft:white_wool", label: "白い羊毛", labelEn: "White Wool" }] }],
  ["minecraft:goat", { name: "ヤギ", nameEn: "Goat", gifts: [{ id: "minecraft:wheat", label: "小麦", labelEn: "Wheat" }, { id: "minecraft:apple", label: "りんご", labelEn: "Apple" }] }],
  ["minecraft:parrot", { name: "オウム", nameEn: "Parrot", gifts: [{ id: "minecraft:wheat_seeds", label: "小麦の種", labelEn: "Wheat Seeds" }, { id: "minecraft:poppy", label: "ポピー", labelEn: "Poppy" }] }],
  ["minecraft:panda", { name: "パンダ", nameEn: "Panda", gifts: [{ id: "minecraft:bamboo", label: "竹", labelEn: "Bamboo" }] }],
  ["minecraft:polar_bear", { name: "ホッキョクグマ", nameEn: "Polar Bear", gifts: [{ id: "minecraft:salmon", label: "さけ", labelEn: "Salmon" }, { id: "minecraft:cod", label: "さかな", labelEn: "Fish" }] }],
  ["minecraft:bee", { name: "ミツバチ", nameEn: "Bee", gifts: [{ id: "minecraft:honeycomb", label: "ハニカム", labelEn: "Honeycomb" }, { id: "minecraft:poppy", label: "ポピー", labelEn: "Poppy" }] }],
  ["minecraft:turtle", { name: "カメ", nameEn: "Turtle", gifts: [{ id: "minecraft:seagrass", label: "海草", labelEn: "Seagrass" }, { id: "minecraft:turtle_scute", label: "カメのウロコ", labelEn: "Turtle Scute" }] }],
  ["minecraft:camel", { name: "ラクダ", nameEn: "Camel", gifts: [{ id: "minecraft:cactus", label: "サボテン", labelEn: "Cactus" }, { id: "minecraft:hay_block", label: "干し草の俵", labelEn: "Hay Bale" }] }],
  ["minecraft:armadillo", { name: "アルマジロ", nameEn: "Armadillo", gifts: [{ id: "minecraft:spider_eye", label: "クモの目", labelEn: "Spider Eye" }] }],
  ["minecraft:frog", { name: "カエル", nameEn: "Frog", gifts: [{ id: "minecraft:slime_ball", label: "スライムボール", labelEn: "Slimeball" }] }],
  ["minecraft:axolotl", { name: "ウーパールーパー", nameEn: "Axolotl", gifts: [{ id: "minecraft:tropical_fish", label: "熱帯魚", labelEn: "Tropical Fish" }] }],
  ["minecraft:ocelot", { name: "ヤマネコ", nameEn: "Ocelot", gifts: [{ id: "minecraft:cod", label: "さかな", labelEn: "Fish" }] }],
  ["minecraft:sniffer", { name: "スニッファー", nameEn: "Sniffer", gifts: [{ id: "minecraft:torchflower_seeds", label: "トーチフラワーの種", labelEn: "Torchflower Seeds" }] }],
]);

export function clampHearts(hearts: number): number {
  if (!Number.isFinite(hearts)) return 0;
  return Math.max(0, Math.min(MAX_LEVEL, Math.floor(hearts)));
}

export function heartsBar(level: number): string {
  const value = clampHearts(level);
  return `§c${"♥".repeat(value)}§7${"♡".repeat(MAX_LEVEL - value)}`;
}

export function levelTitle(level: number, lang: Lang = "ja"): string {
  const value = clampHearts(level);
  if (lang === "en") {
    switch (value) {
      case 1:
        return "Friend";
      case 2:
        return "Gift-Giver";
      case 3:
        return "Best Friend";
      default:
        return "Stranger";
    }
  }
  switch (value) {
    case 1:
      return "ともだち";
    case 2:
      return "おれいずき";
    case 3:
      return "なかよし";
    default:
      return "はじめまして";
  }
}

export function giftCooldownForLevel(level: number): number | null {
  const value = clampHearts(level);
  if (value >= 3) return GIFT_COOLDOWN_LEVEL3_TICKS;
  if (value === 2) return GIFT_COOLDOWN_LEVEL2_TICKS;
  return null;
}

export interface DailyHeartsResult {
  hearts: number;
  decayed: number;
  lastEvalDay: number;
}

/**
 * マイクラの1日単位でハートを精算します。
 * lastEvalDay から today の前日まで、なでられなかった日を1日につき♥1つ減らします。
 */
export function applyDailyHearts(
  hearts: number,
  lastCareDay: number | undefined,
  lastEvalDay: number | undefined,
  today: number
): DailyHeartsResult {
  let current = clampHearts(hearts);
  if (lastEvalDay === undefined) {
    return { hearts: current, decayed: 0, lastEvalDay: today };
  }
  let decayed = 0;
  if (today > lastEvalDay) {
    const lastCare = lastCareDay ?? -1;
    let missed = 0;
    for (let day = lastEvalDay; day < today; day++) {
      if (lastCare !== day) missed += 1;
    }
    const next = Math.max(0, current - missed);
    decayed = current - next;
    current = next;
  }
  return { hearts: current, decayed, lastEvalDay: today };
}
