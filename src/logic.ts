export const GLOVE_ID = "petting_animals:petting_glove";

export const MAX_LEVEL = 3;
export const PET_COOLDOWN_TICKS = 15;
export const GIFT_COOLDOWN_LEVEL2_TICKS = 20 * 60 * 10;
export const GIFT_COOLDOWN_LEVEL3_TICKS = 20 * 60 * 5;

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

export function clampHearts(hearts: number): number {
  if (!Number.isFinite(hearts)) return 0;
  return Math.max(0, Math.min(MAX_LEVEL, Math.floor(hearts)));
}

export function heartsBar(level: number): string {
  const value = clampHearts(level);
  return `§c${"♥".repeat(value)}§7${"♡".repeat(MAX_LEVEL - value)}`;
}

export function levelTitle(level: number): string {
  switch (clampHearts(level)) {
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
