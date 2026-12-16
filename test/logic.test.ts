import test from "node:test";
import assert from "node:assert/strict";
import { MinecraftEntityTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";
import {
  AFFECTION_COOLDOWN_TICKS,
  GIFT_COOLDOWN_LEVEL4_TICKS,
  GIFT_COOLDOWN_LEVEL5_TICKS,
  LEVEL_THRESHOLDS,
  MAX_LEVEL,
  SPECIES,
  giftCooldownForLevel,
  heartsBar,
  levelForPoints,
  levelTitle,
  nextLevelPoints,
  progressText,
} from "../src/logic";

const entityIds = new Set<string>(Object.values(MinecraftEntityTypes));
const itemIds = new Set<string>(Object.values(MinecraftItemTypes));

test("すべての対象動物が Bedrock に存在する", () => {
  for (const id of SPECIES.keys()) {
    assert.ok(entityIds.has(id), `unknown entity: ${id}`);
  }
});

test("すべての贈り物アイテムが Bedrock に存在する", () => {
  for (const [id, species] of SPECIES) {
    assert.ok(species.name.length > 0, `empty name: ${id}`);
    assert.ok(species.gifts.length > 0, `no gifts: ${id}`);
    for (const gift of species.gifts) {
      assert.ok(itemIds.has(gift.id), `unknown item: ${id} -> ${gift.id}`);
      assert.ok(gift.label.length > 0, `empty gift label: ${id} -> ${gift.id}`);
    }
  }
});

test("なつき度のしきい値", () => {
  assert.equal(levelForPoints(0), 0);
  assert.equal(levelForPoints(1), 1);
  assert.equal(levelForPoints(2), 1);
  assert.equal(levelForPoints(3), 2);
  assert.equal(levelForPoints(5), 2);
  assert.equal(levelForPoints(6), 3);
  assert.equal(levelForPoints(9), 3);
  assert.equal(levelForPoints(10), 4);
  assert.equal(levelForPoints(14), 4);
  assert.equal(levelForPoints(15), 5);
  assert.equal(levelForPoints(99), MAX_LEVEL);
});

test("しきい値は単調増加する", () => {
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    assert.ok(LEVEL_THRESHOLDS[i]! > LEVEL_THRESHOLDS[i - 1]!);
  }
});

test("次のレベルまでのポイント", () => {
  assert.equal(nextLevelPoints(0), 1);
  assert.equal(nextLevelPoints(1), 3);
  assert.equal(nextLevelPoints(4), 15);
  assert.equal(nextLevelPoints(5), null);
});

test("ハート表示", () => {
  for (let level = 0; level <= MAX_LEVEL; level++) {
    const bar = heartsBar(level);
    assert.equal((bar.match(/♥/g) ?? []).length, level);
    assert.equal((bar.match(/♡/g) ?? []).length, MAX_LEVEL - level);
  }
});

test("進捗テキスト", () => {
  assert.equal(progressText(1, 1), "§7あと2回");
  assert.equal(progressText(15, 5), "§dなかよし！");
});

test("なつき度アップのクールダウン", () => {
  assert.equal(AFFECTION_COOLDOWN_TICKS, 20 * 15);
});

test("お礼のクールダウンは ♥4 と ♥5 で変わる", () => {
  assert.equal(giftCooldownForLevel(3), null);
  assert.equal(giftCooldownForLevel(4), GIFT_COOLDOWN_LEVEL4_TICKS);
  assert.equal(giftCooldownForLevel(5), GIFT_COOLDOWN_LEVEL5_TICKS);
  assert.ok(GIFT_COOLDOWN_LEVEL5_TICKS < GIFT_COOLDOWN_LEVEL4_TICKS);
});

test("ハートごとの呼び名", () => {
  assert.equal(levelTitle(0), "はじめまして");
  assert.equal(levelTitle(1), "ともだち");
  assert.equal(levelTitle(2), "ごきげん");
  assert.equal(levelTitle(3), "おともだち");
  assert.equal(levelTitle(4), "おれいずき");
  assert.equal(levelTitle(5), "なかよし");
});
