export const GLOVE_ID = "petting_animals:petting_glove";

export const MAX_LEVEL = 5;
export const LEVEL_THRESHOLDS = [0, 1, 3, 6, 10, 15] as const;
export const PET_COOLDOWN_TICKS = 15;
export const AFFECTION_COOLDOWN_TICKS = 20 * 15;
export const GIFT_COOLDOWN_LEVEL4_TICKS = 20 * 60 * 10;
export const GIFT_COOLDOWN_LEVEL5_TICKS = 20 * 60 * 5;

export interface Gift {
  id: string;
  label: string;
}

export interface Species {
  name: string;
  gifts: Gift[];
}

export const SPECIES: ReadonlyMap<string, Species> = new Map<string, Species>([
  ["minecraft:cat", { name: "ねこ", gifts: [{ id: "minecraft:string", label: "毛糸" }, { id: "minecraft:cod", label: "さかな" }] }],
  ["minecraft:wolf", { name: "おおかみ", gifts: [{ id: "minecraft:bone", label: "ほね" }, { id: "minecraft:cooked_beef", label: "ステーキ" }] }],
  ["minecraft:cow", { name: "うし", gifts: [{ id: "minecraft:leather", label: "なめし革" }, { id: "minecraft:beef", label: "生肉" }] }],
  ["minecraft:sheep", { name: "ひつじ", gifts: [{ id: "minecraft:white_wool", label: "白い羊毛" }, { id: "minecraft:mutton", label: "生羊肉" }] }],
  ["minecraft:pig", { name: "ぶた", gifts: [{ id: "minecraft:porkchop", label: "生豚肉" }, { id: "minecraft:carrot", label: "にんじん" }] }],
  ["minecraft:chicken", { name: "にわとり", gifts: [{ id: "minecraft:egg", label: "たまご" }, { id: "minecraft:feather", label: "はね" }] }],
  ["minecraft:rabbit", { name: "うさぎ", gifts: [{ id: "minecraft:rabbit_hide", label: "うさぎの皮" }, { id: "minecraft:rabbit_foot", label: "うさぎの足" }, { id: "minecraft:carrot", label: "にんじん" }] }],
  ["minecraft:fox", { name: "きつね", gifts: [{ id: "minecraft:sweet_berries", label: "スイートベリー" }, { id: "minecraft:glow_berries", label: "グローベリー" }] }],
  ["minecraft:horse", { name: "うま", gifts: [{ id: "minecraft:wheat", label: "小麦" }, { id: "minecraft:hay_block", label: "干し草の俵" }] }],
  ["minecraft:donkey", { name: "ろば", gifts: [{ id: "minecraft:wheat", label: "小麦" }, { id: "minecraft:hay_block", label: "干し草の俵" }] }],
  ["minecraft:mule", { name: "ラバ", gifts: [{ id: "minecraft:wheat", label: "小麦" }, { id: "minecraft:hay_block", label: "干し草の俵" }] }],
  ["minecraft:llama", { name: "ラマ", gifts: [{ id: "minecraft:wheat", label: "小麦" }, { id: "minecraft:white_wool", label: "白い羊毛" }] }],
  ["minecraft:goat", { name: "ヤギ", gifts: [{ id: "minecraft:wheat", label: "小麦" }, { id: "minecraft:apple", label: "りんご" }] }],
  ["minecraft:parrot", { name: "オウム", gifts: [{ id: "minecraft:wheat_seeds", label: "小麦の種" }, { id: "minecraft:poppy", label: "ポピー" }] }],
  ["minecraft:panda", { name: "パンダ", gifts: [{ id: "minecraft:bamboo", label: "竹" }] }],
  ["minecraft:polar_bear", { name: "ホッキョクグマ", gifts: [{ id: "minecraft:salmon", label: "さけ" }, { id: "minecraft:cod", label: "さかな" }] }],
  ["minecraft:bee", { name: "ミツバチ", gifts: [{ id: "minecraft:honeycomb", label: "ハニカム" }, { id: "minecraft:poppy", label: "ポピー" }] }],
  ["minecraft:turtle", { name: "カメ", gifts: [{ id: "minecraft:seagrass", label: "海草" }, { id: "minecraft:turtle_scute", label: "カメのウロコ" }] }],
  ["minecraft:camel", { name: "ラクダ", gifts: [{ id: "minecraft:cactus", label: "サボテン" }, { id: "minecraft:hay_block", label: "干し草の俵" }] }],
  ["minecraft:armadillo", { name: "アルマジロ", gifts: [{ id: "minecraft:spider_eye", label: "クモの目" }] }],
  ["minecraft:frog", { name: "カエル", gifts: [{ id: "minecraft:slime_ball", label: "スライムボール" }] }],
  ["minecraft:axolotl", { name: "ウーパールーパー", gifts: [{ id: "minecraft:tropical_fish", label: "熱帯魚" }] }],
  ["minecraft:ocelot", { name: "ヤマネコ", gifts: [{ id: "minecraft:cod", label: "さかな" }] }],
  ["minecraft:sniffer", { name: "スニッファー", gifts: [{ id: "minecraft:torchflower_seeds", label: "トーチフラワーの種" }] }],
]);

export function levelForPoints(points: number): number {
  let level = 0;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    const threshold = LEVEL_THRESHOLDS[i];
    if (threshold !== undefined && points >= threshold) level = i;
  }
  return level;
}

export function nextLevelPoints(level: number): number | null {
  if (level >= MAX_LEVEL) return null;
  return LEVEL_THRESHOLDS[level + 1] ?? null;
}

export function heartsBar(level: number): string {
  const filled = Math.max(0, Math.min(MAX_LEVEL, level));
  return `§c${"♥".repeat(filled)}§7${"♡".repeat(MAX_LEVEL - filled)}`;
}

export function progressText(points: number, level: number): string {
  const next = nextLevelPoints(level);
  if (next === null) return "§dなかよし！";
  return `§7あと${Math.max(1, next - points)}回`;
}

export function levelTitle(level: number): string {
  switch (level) {
    case 0:
      return "はじめまして";
    case 1:
      return "ともだち";
    case 2:
      return "ごきげん";
    case 3:
      return "おともだち";
    case 4:
      return "おれいずき";
    default:
      return "なかよし";
  }
}

export function giftCooldownForLevel(level: number): number | null {
  if (level >= MAX_LEVEL) return GIFT_COOLDOWN_LEVEL5_TICKS;
  if (level >= 4) return GIFT_COOLDOWN_LEVEL4_TICKS;
  return null;
}
