import test from "node:test";
import assert from "node:assert/strict";
import { MinecraftEntityTypes, MinecraftItemTypes } from "@minecraft/vanilla-data";
import {
  GIFT_COOLDOWN_LEVEL2_TICKS,
  GIFT_COOLDOWN_LEVEL3_TICKS,
  MAX_LEVEL,
  SPECIES,
  applyDailyHearts,
  clampHearts,
  giftCooldownForLevel,
  heartsBar,
  levelTitle,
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
    assert.ok(species.nameEn.length > 0, `empty nameEn: ${id}`);
    assert.ok(species.gifts.length > 0, `no gifts: ${id}`);
    for (const gift of species.gifts) {
      assert.ok(itemIds.has(gift.id), `unknown item: ${id} -> ${gift.id}`);
      assert.ok(gift.label.length > 0, `empty gift label: ${id} -> ${gift.id}`);
      assert.ok(gift.labelEn.length > 0, `empty gift labelEn: ${id} -> ${gift.id}`);
    }
  }
});

test("ハートの範囲は 0〜3", () => {
  assert.equal(MAX_LEVEL, 3);
  assert.equal(clampHearts(-1), 0);
  assert.equal(clampHearts(0), 0);
  assert.equal(clampHearts(2), 2);
  assert.equal(clampHearts(3), 3);
  assert.equal(clampHearts(99), 3);
  assert.equal(clampHearts(Number.NaN), 0);
});

test("ハート表示", () => {
  for (let level = 0; level <= MAX_LEVEL; level++) {
    const bar = heartsBar(level);
    assert.equal((bar.match(/♥/g) ?? []).length, level);
    assert.equal((bar.match(/♡/g) ?? []).length, MAX_LEVEL - level);
  }
});

test("ハートごとの呼び名（日本語・英語）", () => {
  assert.equal(levelTitle(0), "はじめまして");
  assert.equal(levelTitle(1), "ともだち");
  assert.equal(levelTitle(2), "おれいずき");
  assert.equal(levelTitle(3), "なかよし");
  assert.equal(levelTitle(0, "en"), "Stranger");
  assert.equal(levelTitle(1, "en"), "Friend");
  assert.equal(levelTitle(2, "en"), "Gift-Giver");
  assert.equal(levelTitle(3, "en"), "Best Friend");
});

test("お礼のクールダウンは ♥2 で10分、♥3 で5分", () => {
  assert.equal(giftCooldownForLevel(0), null);
  assert.equal(giftCooldownForLevel(1), null);
  assert.equal(giftCooldownForLevel(2), GIFT_COOLDOWN_LEVEL2_TICKS);
  assert.equal(giftCooldownForLevel(3), GIFT_COOLDOWN_LEVEL3_TICKS);
  assert.equal(GIFT_COOLDOWN_LEVEL2_TICKS, 20 * 60 * 10);
  assert.equal(GIFT_COOLDOWN_LEVEL3_TICKS, 20 * 60 * 5);
});

test("初めて見る動物は評価日の初期化だけ", () => {
  const result = applyDailyHearts(0, undefined, undefined, 10);
  assert.deepEqual(result, { hearts: 0, decayed: 0, lastEvalDay: 10 });
});

test("同じ日になでた場合は減らない", () => {
  const result = applyDailyHearts(2, 10, 10, 11);
  assert.deepEqual(result, { hearts: 2, decayed: 0, lastEvalDay: 11 });
});

test("1日なでないとハートが1つ減る", () => {
  const result = applyDailyHearts(3, 9, 9, 11);
  assert.deepEqual(result, { hearts: 2, decayed: 1, lastEvalDay: 11 });
});

test("複数日なでないとその分減り、0未満にはならない", () => {
  assert.deepEqual(applyDailyHearts(3, 5, 5, 8), {
    hearts: 1,
    decayed: 2,
    lastEvalDay: 8,
  });
  assert.deepEqual(applyDailyHearts(1, 5, 5, 9), {
    hearts: 0,
    decayed: 1,
    lastEvalDay: 9,
  });
});
