import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import {
  Dimension,
  Entity,
  EntityDamageCause,
  ItemStack,
  Player,
  Vector3,
  system,
  world,
} from "@minecraft/server";
import {
  GLOVE_ID,
  Lang,
  MAX_LEVEL,
  PET_COOLDOWN_TICKS,
  SPECIES,
  Species,
  applyDailyHearts,
  clampHearts,
  giftCooldownForLevel,
  heartsBar,
  levelTitle,
} from "./logic";

const DP_HEARTS = "petting_animals:hearts";
const DP_LAST_CARE_DAY = "petting_animals:last_care_day";
const DP_LAST_EVAL_DAY = "petting_animals:last_eval_day";
const DP_LAST_PET = "petting_animals:last_pet";
const DP_LAST_GIFT = "petting_animals:last_gift";

function langOf(player: Player): Lang {
  try {
    return player.clientSystemInfo.locale.toLowerCase().startsWith("ja") ? "ja" : "en";
  } catch {
    return "en";
  }
}

function prefixOf(lang: Lang): string {
  return lang === "en" ? "§d[Petting]§r" : "§d[なでなで]§r";
}

function getNumber(entity: Entity, key: string): number {
  const value = entity.getDynamicProperty(key);
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function getTick(entity: Entity, key: string): number {
  const value = entity.getDynamicProperty(key);
  return typeof value === "number" && Number.isFinite(value) ? value : -100000;
}

function getStoredDay(entity: Entity, key: string): number | undefined {
  const value = entity.getDynamicProperty(key);
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function getHearts(entity: Entity): number {
  return clampHearts(getNumber(entity, DP_HEARTS));
}

function formatName(entity: Entity, species: Species, lang: Lang): string {
  const custom = entity.nameTag?.trim();
  const base = lang === "en" ? species.nameEn : species.name;
  if (!custom) return base;
  return lang === "en" ? `${base} "§f${custom}§r"` : `${base}「§f${custom}§r」`;
}

function spawnHearts(dimension: Dimension, location: Vector3, count: number): void {
  for (let i = 0; i < count; i++) {
    const offsetX = (Math.random() - 0.5) * 0.9;
    const offsetY = Math.random() * 0.45;
    const offsetZ = (Math.random() - 0.5) * 0.9;
    try {
      dimension.spawnParticle("minecraft:heart_particle", {
        x: location.x + offsetX,
        y: location.y + offsetY,
        z: location.z + offsetZ,
      });
    } catch {
      // パーティクル上限などで失敗しても続行します。
    }
  }
}

/**
 * マイクラの1日単位で、なでられなかった日のぶんハートを減らします。
 * 呼ぶたびに「前回評価した日から今日の前日まで」を精算します。
 */
function settleDailyHearts(entity: Entity, today: number): { hearts: number; decayed: number } {
  const result = applyDailyHearts(
    getHearts(entity),
    getStoredDay(entity, DP_LAST_CARE_DAY),
    getStoredDay(entity, DP_LAST_EVAL_DAY),
    today
  );
  if (getNumber(entity, DP_HEARTS) !== result.hearts) {
    entity.setDynamicProperty(DP_HEARTS, result.hearts);
  }
  if (getStoredDay(entity, DP_LAST_EVAL_DAY) !== result.lastEvalDay) {
    entity.setDynamicProperty(DP_LAST_EVAL_DAY, result.lastEvalDay);
  }
  return { hearts: result.hearts, decayed: result.decayed };
}

function maybeGiveGift(player: Player, target: Entity, species: Species, hearts: number): void {
  const cooldown = giftCooldownForLevel(hearts);
  if (cooldown === null) return;

  const now = system.currentTick;
  if (now - getTick(target, DP_LAST_GIFT) < cooldown) return;

  const gift = species.gifts[Math.floor(Math.random() * species.gifts.length)];
  if (!gift) return;

  target.setDynamicProperty(DP_LAST_GIFT, now);

  const dimension = target.dimension;
  const location = target.location;
  try {
    const item = dimension.spawnItem(new ItemStack(gift.id, 1), {
      x: location.x,
      y: location.y + 0.6,
      z: location.z,
    });
    item.applyImpulse({
      x: (Math.random() - 0.5) * 0.06,
      y: 0.18,
      z: (Math.random() - 0.5) * 0.06,
    });
  } catch {
    // アイテムを落とせなくてもメッセージだけ続けます。
  }
  try {
    dimension.spawnParticle("minecraft:heart_particle", {
      x: location.x,
      y: location.y + 1.2,
      z: location.z,
    });
    dimension.playSound("random.orb", location, { volume: 0.6, pitch: 1.2 });
  } catch {
    // 演出の失敗は無視します。
  }

  const lang = langOf(player);
  const prefix = prefixOf(lang);
  const name = formatName(target, species, lang);
  const label = lang === "en" ? gift.labelEn : gift.label;
  if (lang === "en") {
    player.sendMessage(`${prefix} ${name} gave you a thank-you gift: §f${label}§r`);
  } else {
    player.sendMessage(`${prefix} ${name} から おれいをもらったよ: §f${label}§r`);
  }
}

function petAnimal(player: Player, target: Entity): void {
  if (!target.isValid) return;
  const species = SPECIES.get(target.typeId);
  if (!species) return;

  const now = system.currentTick;
  if (now - getTick(target, DP_LAST_PET) < PET_COOLDOWN_TICKS) return;
  target.setDynamicProperty(DP_LAST_PET, now);

  const head = target.getHeadLocation();
  const dimension = target.dimension;
  const lang = langOf(player);
  const prefix = prefixOf(lang);
  const name = formatName(target, species, lang);

  try {
    target.lookAt(player.getHeadLocation());
  } catch {
    // 向きの変更に失敗しても続行します。
  }

  const today = world.getDay();
  const settled = settleDailyHearts(target, today);
  let hearts = settled.hearts;

  // 今日はもうなでた日
  if (getStoredDay(target, DP_LAST_CARE_DAY) === today) {
    spawnHearts(dimension, head, 1);
    try {
      dimension.playSound("random.pop", head, {
        volume: 0.25,
        pitch: 0.9 + Math.random() * 0.2,
      });
    } catch {
      // 無視します。
    }
    const bar = heartsBar(hearts);
    player.onScreenDisplay.setActionBar(
      lang === "en"
        ? `${prefix} ${name} ${bar} §7Already petted today. Come back tomorrow!`
        : `${prefix} ${name} ${bar} §7今日はもうなでたよ。あしたまたなでてね`
    );
    return;
  }

  const oldHearts = hearts;
  hearts = Math.min(MAX_LEVEL, hearts + 1);
  target.setDynamicProperty(DP_HEARTS, hearts);
  target.setDynamicProperty(DP_LAST_CARE_DAY, today);
  target.setDynamicProperty(DP_LAST_EVAL_DAY, today);

  const leveledUp = hearts > oldHearts;
  spawnHearts(dimension, head, leveledUp ? 7 : 1 + hearts);
  try {
    dimension.playSound("random.pop", head, {
      volume: 0.45,
      pitch: 1.0 + hearts * 0.08 + Math.random() * 0.1,
    });
  } catch {
    // 効果音が鳴らなくても続行します。
  }

  const bar = heartsBar(hearts);
  const title = levelTitle(hearts, lang);
  player.onScreenDisplay.setActionBar(`${prefix} ${name} ${bar} ${title}`);

  if (settled.decayed > 0) {
    if (lang === "en") {
      const unit = settled.decayed > 1 ? "hearts" : "heart";
      player.sendMessage(
        `${prefix} ${name} lost ${settled.decayed} ${unit} while you were away...`
      );
    } else {
      player.sendMessage(
        `${prefix} ${name} は なでない日がつづいて ♥が${settled.decayed}つ 下がっていたみたい…`
      );
    }
  }

  if (hearts === 1 && oldHearts === 0) {
    player.sendMessage(
      lang === "en"
        ? `${prefix} Sneak + tap with the glove to open the menu and give them a name.`
        : `${prefix} スニークしながら手袋でタップすると、名前を変えられるよ`
    );
  }

  if (leveledUp) {
    try {
      dimension.playSound("random.levelup", head, { volume: 0.7, pitch: 1.0 });
    } catch {
      // 無視します。
    }
    if (lang === "en") {
      const levelMessage =
        hearts === 1
          ? "♥1 Friend! Sneak + use the glove to open the menu and give them a name."
          : hearts === 2
            ? "♥2 Gift-Giver! Petting now gives a gift every 10 minutes."
            : "♥3 Best Friend! Gifts now come every 5 minutes, and you slowly heal while nearby.";
      player.sendMessage(`${prefix} ${name} reached ${levelMessage}`);
    } else {
      const levelMessage =
        hearts === 1
          ? "♥1 ともだち！ スニーク＋手袋のメニューで 名前を変えられるよ"
          : hearts === 2
            ? "♥2 おれいずき！ なでると 10分に1回 おれいをくれるよ"
            : "♥3 なかよし！ おれいが5分に1回になって、そばにいると 体力が回復するよ";
      player.sendMessage(`${prefix} ${name} のなつき度が ${levelMessage}`);
    }
  }

  if (hearts >= 2) {
    maybeGiveGift(player, target, species, hearts);
  }
}

function openRenameForm(player: Player, entity: Entity, species: Species): void {
  const lang = langOf(player);
  const prefix = prefixOf(lang);
  const current = entity.nameTag ?? "";
  const form = new ModalFormData()
    .title(lang === "en" ? "Name your friend" : "名前をつける")
    .textField(
      lang === "en" ? "Name (up to 24 chars)" : "名前（24文字まで）",
      lang === "en" ? "e.g. Mochi" : "例: ミケ",
      { defaultValue: current }
    )
    .submitButton(lang === "en" ? "Save" : "保存");

  form
    .show(player)
    .then((response) => {
      if (response.canceled || !response.formValues) return;
      if (!entity.isValid) {
        player.sendMessage(`${prefix} ${lang === "en" ? "They're not here anymore." : "その子は もういないみたい。"}`);
        return;
      }
      const nextName = String(response.formValues[0] ?? "").trim().slice(0, 24);
      entity.nameTag = nextName;
      const speciesName = lang === "en" ? species.nameEn : species.name;
      if (nextName) {
        player.sendMessage(
          lang === "en"
            ? `${prefix} ${speciesName} is now named "§f${nextName}§r".`
            : `${prefix} ${speciesName} の名前を「§f${nextName}§r」にしたよ。`
        );
      } else {
        player.sendMessage(
          lang === "en"
            ? `${prefix} Cleared the name for ${speciesName}.`
            : `${prefix} ${speciesName} の名前を消したよ。`
        );
      }
      try {
        player.playSound("random.click", { volume: 0.5 });
      } catch {
        // 無視します。
      }
    })
    .catch(() => {});
}

function openAnimalMenu(player: Player, entity: Entity): void {
  if (!entity.isValid) return;
  const species = SPECIES.get(entity.typeId);
  if (!species) return;

  const lang = langOf(player);
  const prefix = prefixOf(lang);
  const { hearts } = settleDailyHearts(entity, world.getDay());
  const giftText =
    lang === "en"
      ? hearts >= 3
        ? "every 5 min (heals nearby)"
        : hearts === 2
          ? "every 10 min"
          : "unlocks at ♥2"
      : hearts >= 3
        ? "5分ごと（体力回復つき）"
        : hearts === 2
          ? "10分ごと"
          : "♥2で解禁";
  const giftLabel = lang === "en" ? "Gift" : "おれい";
  const form = new ActionFormData()
    .title(lang === "en" ? "Petting Menu" : "なでなでメニュー")
    .body(
      `${formatName(entity, species, lang)}  ${heartsBar(hearts)} ${levelTitle(hearts, lang)}\n` +
        `${giftLabel}: ${hearts >= 2 ? `§a${giftText}` : `§8${giftText}`}`
    )
    .button(lang === "en" ? "Pet" : "なでる")
    .button(lang === "en" ? "Rename" : "名前を変える")
    .button(lang === "en" ? "Close" : "閉じる");

  form
    .show(player)
    .then((response) => {
      if (response.canceled || response.selection === undefined) return;
      if (!entity.isValid) {
        player.sendMessage(`${prefix} ${lang === "en" ? "They're not here anymore." : "その子は もういないみたい。"}`);
        return;
      }
      if (response.selection === 0) {
        petAnimal(player, entity);
      } else if (response.selection === 1) {
        const currentHearts = getHearts(entity);
        if (currentHearts < 1) {
          player.sendMessage(
            `${prefix} ${lang === "en" ? "Pet them first to become friends!" : "まずは なでて ともだちになろう！"}`
          );
        } else {
          openRenameForm(player, entity, species);
        }
      }
    })
    .catch(() => {});
}

function updateDailyStates(): void {
  const today = world.getDay();
  for (const player of world.getPlayers()) {
    if (!player.isValid) continue;
    let nearby: Entity[];
    try {
      nearby = player.dimension.getEntities({
        location: player.location,
        maxDistance: 32,
      });
    } catch {
      continue;
    }
    for (const entity of nearby) {
      if (!entity.isValid || !SPECIES.has(entity.typeId)) continue;
      settleDailyHearts(entity, today);
    }
  }
}

function updateFriendAura(): void {
  for (const player of world.getPlayers()) {
    if (!player.isValid) continue;
    let nearby: Entity[];
    try {
      nearby = player.dimension.getEntities({ location: player.location, maxDistance: 6 });
    } catch {
      continue;
    }
    let hasBestFriend = false;
    for (const entity of nearby) {
      if (!entity.isValid || !SPECIES.has(entity.typeId)) continue;
      if (getHearts(entity) >= MAX_LEVEL) {
        hasBestFriend = true;
        break;
      }
    }
    if (hasBestFriend) {
      try {
        player.addEffect("minecraft:regeneration", 80, {
          amplifier: 0,
          showParticles: false,
        });
      } catch {
        // 効果付与に失敗しても続行します。
      }
    }
  }
}

const gloveActionAt = new Map<string, number>();

function useGloveOnAnimal(player: Player, target: Entity): void {
  if (!target.isValid) return;
  if (!SPECIES.has(target.typeId)) return;
  const now = system.currentTick;
  const last = gloveActionAt.get(player.id);
  if (last !== undefined && now - last < 4) return;
  gloveActionAt.set(player.id, now);

  if (player.isSneaking) {
    openAnimalMenu(player, target);
  } else {
    petAnimal(player, target);
  }
}

function getHeldItemId(player: Player): string | undefined {
  try {
    const inventory = player.getComponent("minecraft:inventory");
    const container = inventory?.container;
    if (!container) return undefined;
    return container.getItem(player.selectedSlotIndex)?.typeId;
  } catch {
    return undefined;
  }
}

function findTargetAnimal(player: Player): Entity | undefined {
  const origin = player.location;
  const eye = player.getHeadLocation();
  const view = player.getViewDirection();
  const candidates = player.dimension
    .getEntities({ location: origin, maxDistance: 5.5 })
    .filter((entity) => entity.isValid && SPECIES.has(entity.typeId));

  let best: Entity | undefined;
  let bestScore = -Infinity;
  for (const entity of candidates) {
    const loc = entity.location;
    const dx = loc.x - eye.x;
    const dy = loc.y + 0.5 - eye.y;
    const dz = loc.z - eye.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.01 || dist > 5.0) continue;
    const dot = (dx * view.x + dy * view.y + dz * view.z) / dist;
    if (dot < 0.15) continue;
    const score = dot * 2 - dist * 0.15;
    if (score > bestScore) {
      bestScore = score;
      best = entity;
    }
  }
  return best;
}

function handleGloveUse(player: Player): void {
  const target = findTargetAnimal(player);
  if (target) {
    useGloveOnAnimal(player, target);
  } else {
    const lang = langOf(player);
    player.onScreenDisplay.setActionBar(
      lang === "en"
        ? `${prefixOf(lang)} Look at an animal and use the glove.`
        : `${prefixOf(lang)} なでたい動物に ねらいを合わせて つかってね`
    );
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  console.log("[petting-animals] loaded");
});

system.runInterval(updateDailyStates, 100);
system.runInterval(updateFriendAura, 40);

system.beforeEvents.startup.subscribe(({ itemComponentRegistry }) => {
  itemComponentRegistry.registerCustomComponent("petting_animals:petting_items", {
    onBeforeDurabilityDamage: (event) => {
      // 手袋は何度使っても壊れないようにします。
      event.durabilityDamage = 0;
    },
    onUse: (event) => {
      if (event.itemStack?.typeId === GLOVE_ID) {
        handleGloveUse(event.source);
      }
    },
    onHitEntity: (event) => {
      const attacker = event.attackingEntity;
      const target = event.hitEntity;
      if (!(attacker instanceof Player) || !target.isValid) return;
      if (event.itemStack?.typeId !== GLOVE_ID || !SPECIES.has(target.typeId)) return;
      system.run(() => useGloveOnAnimal(attacker, target));
    },
  });
});

world.beforeEvents.entityHurt.subscribe((event) => {
  if (event.damageSource.cause !== EntityDamageCause.entityAttack) return;
  const attacker = event.damageSource.damagingEntity;
  const target = event.hurtEntity;
  if (!(attacker instanceof Player) || !target.isValid || !SPECIES.has(target.typeId)) return;
  if (getHeldItemId(attacker) !== GLOVE_ID) return;

  event.cancel = true;
  system.run(() => useGloveOnAnimal(attacker, target));
});

world.afterEvents.playerInteractWithEntity.subscribe((event) => {
  const itemId = event.beforeItemStack?.typeId ?? event.itemStack?.typeId;
  if (itemId !== GLOVE_ID) return;
  useGloveOnAnimal(event.player, event.target);
});

world.afterEvents.itemUse.subscribe((event) => {
  if (event.itemStack?.typeId !== GLOVE_ID) return;
  handleGloveUse(event.source);
});
