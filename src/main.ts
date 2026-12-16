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
  BOOK_ID,
  GIFT_COOLDOWN_TICKS,
  GLOVE_ID,
  MAX_LEVEL,
  PET_COOLDOWN_TICKS,
  SPECIES,
  Species,
  heartsBar,
  levelForPoints,
  progressText,
} from "./logic";

const PREFIX = "§d[なでなで]§r";
const DP_POINTS = "petting_animals:points";
const DP_LAST_PET = "petting_animals:last_pet";
const DP_LAST_GIFT = "petting_animals:last_gift";
const BOOK_COOLDOWN_TICKS = 5;

function getNumber(entity: Entity, key: string): number {
  const value = entity.getDynamicProperty(key);
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function getTick(entity: Entity, key: string): number {
  const value = entity.getDynamicProperty(key);
  return typeof value === "number" && Number.isFinite(value) ? value : -100000;
}

function formatName(entity: Entity, species: Species): string {
  const custom = entity.nameTag?.trim();
  return custom ? `${species.name}「§f${custom}§r」` : species.name;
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

function maybeGiveGift(player: Player, target: Entity, species: Species): void {
  const now = system.currentTick;
  if (now - getTick(target, DP_LAST_GIFT) < GIFT_COOLDOWN_TICKS) return;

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
  player.sendMessage(
    `${PREFIX} ${formatName(target, species)} から おれいをもらったよ: §f${gift.label}§r`
  );
}

function petAnimal(player: Player, target: Entity): void {
  if (!target.isValid) return;
  const species = SPECIES.get(target.typeId);
  if (!species) return;

  const now = system.currentTick;
  if (now - getTick(target, DP_LAST_PET) < PET_COOLDOWN_TICKS) return;
  target.setDynamicProperty(DP_LAST_PET, now);

  const oldPoints = getNumber(target, DP_POINTS);
  const oldLevel = levelForPoints(oldPoints);
  const points = oldPoints + 1;
  target.setDynamicProperty(DP_POINTS, points);
  const level = levelForPoints(points);

  const head = target.getHeadLocation();
  const dimension = target.dimension;
  try {
    target.lookAt(player.getHeadLocation());
  } catch {
    // 向きの変更に失敗しても続行します。
  }

  const leveledUp = level > oldLevel;
  spawnHearts(dimension, head, leveledUp ? 7 : 2);
  try {
    dimension.playSound("random.pop", head, {
      volume: 0.45,
      pitch: 1.0 + Math.random() * 0.3,
    });
  } catch {
    // 効果音が鳴らなくても続行します。
  }

  const name = formatName(target, species);
  player.onScreenDisplay.setActionBar(
    `${PREFIX} ${name} ${heartsBar(level)} ${progressText(points, level)}`
  );

  if (leveledUp) {
    try {
      dimension.playSound("random.levelup", head, { volume: 0.7, pitch: 1.0 });
    } catch {
      // 無視します。
    }
    if (level >= MAX_LEVEL) {
      player.sendMessage(
        `${PREFIX} ${name} は あなたのことが だいすきになった！ ${heartsBar(level)}`
      );
    } else {
      player.sendMessage(`${PREFIX} ${name} のなつき度が ${heartsBar(level)} に上がった！`);
    }
  }

  if (level >= MAX_LEVEL) {
    maybeGiveGift(player, target, species);
  }
}

const bookOpenedAt = new Map<string, number>();

function openRenameForm(player: Player, entity: Entity, species: Species): void {
  const current = entity.nameTag ?? "";
  const form = new ModalFormData()
    .title("名前をつける")
    .textField("名前（24文字まで）", "例: ミケ", { defaultValue: current })
    .submitButton("保存");

  form
    .show(player)
    .then((response) => {
      if (response.canceled || !response.formValues) return;
      if (!entity.isValid) {
        player.sendMessage(`${PREFIX} その子は もういないみたい。`);
        return;
      }
      const nextName = String(response.formValues[0] ?? "").trim().slice(0, 24);
      entity.nameTag = nextName;
      if (nextName) {
        player.sendMessage(`${PREFIX} ${species.name} の名前を「§f${nextName}§r」にしたよ。`);
      } else {
        player.sendMessage(`${PREFIX} ${species.name} の名前を消したよ。`);
      }
      try {
        player.playSound("random.click", { volume: 0.5 });
      } catch {
        // 無視します。
      }
    })
    .catch(() => {});
}

function openBook(player: Player): void {
  const now = system.currentTick;
  const lastOpened = bookOpenedAt.get(player.id);
  if (lastOpened !== undefined && now - lastOpened < BOOK_COOLDOWN_TICKS) return;
  bookOpenedAt.set(player.id, now);

  const origin = player.location;
  const nearby = player.dimension
    .getEntities({ location: origin, maxDistance: 24 })
    .filter(
      (entity) =>
        entity.isValid && SPECIES.has(entity.typeId) && getNumber(entity, DP_POINTS) > 0
    )
    .sort((a, b) => {
      const levelDiff =
        levelForPoints(getNumber(b, DP_POINTS)) - levelForPoints(getNumber(a, DP_POINTS));
      if (levelDiff !== 0) return levelDiff;
      const al = a.location;
      const bl = b.location;
      const ad = (al.x - origin.x) ** 2 + (al.y - origin.y) ** 2 + (al.z - origin.z) ** 2;
      const bd = (bl.x - origin.x) ** 2 + (bl.y - origin.y) ** 2 + (bl.z - origin.z) ** 2;
      return ad - bd;
    })
    .slice(0, 14);

  if (nearby.length === 0) {
    new ActionFormData()
      .title("なでなでノート")
      .body("まだ近くに なでた動物がいないみたい。\nなでなで手袋で なでると ここに記録されるよ。")
      .button("閉じる")
      .show(player)
      .catch(() => {});
    return;
  }

  const form = new ActionFormData()
    .title("なでなでノート")
    .body(`なでた動物 ${nearby.length}匹\nタップすると名前を付けられるよ。`);
  for (const entity of nearby) {
    const species = SPECIES.get(entity.typeId);
    if (!species) continue;
    const level = levelForPoints(getNumber(entity, DP_POINTS));
    const custom = entity.nameTag?.trim();
    const label = `${species.name}${custom ? `「${custom}」` : ""}  ${heartsBar(level)}${
      level >= MAX_LEVEL ? " §dなかよし" : ""
    }`;
    form.button(label);
  }
  form.button("閉じる");

  form
    .show(player)
    .then((response) => {
      if (response.canceled || response.selection === undefined) return;
      if (response.selection >= nearby.length) return;
      const entity = nearby[response.selection];
      if (!entity) return;
      if (!entity.isValid) {
        player.sendMessage(`${PREFIX} その子は もういないみたい。`);
        return;
      }
      const species = SPECIES.get(entity.typeId);
      if (!species) return;
      openRenameForm(player, entity, species);
    })
    .catch(() => {});
}

const itemUseAt = new Map<string, number>();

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

function handleItemUse(player: Player, itemId: string | undefined): void {
  if (itemId !== GLOVE_ID && itemId !== BOOK_ID) return;
  const now = system.currentTick;
  const last = itemUseAt.get(player.id);
  if (last !== undefined && now - last < 4) return;
  itemUseAt.set(player.id, now);

  if (itemId === BOOK_ID) {
    openBook(player);
    return;
  }

  const target = findTargetAnimal(player);
  if (target) {
    petAnimal(player, target);
  } else {
    player.onScreenDisplay.setActionBar(`${PREFIX} なでたい動物に ねらいを合わせて つかってね`);
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  console.log("[petting-animals] loaded");
});

system.beforeEvents.startup.subscribe(({ itemComponentRegistry }) => {
  itemComponentRegistry.registerCustomComponent("petting_animals:petting_items", {
    onBeforeDurabilityDamage: (event) => {
      // 手袋とノートは何度使っても壊れないようにします。
      event.durabilityDamage = 0;
    },
    onUse: (event) => {
      handleItemUse(event.source, event.itemStack?.typeId);
    },
    onHitEntity: (event) => {
      const attacker = event.attackingEntity;
      const target = event.hitEntity;
      if (!(attacker instanceof Player) || !target.isValid) return;
      if (!SPECIES.has(target.typeId)) return;
      if (event.itemStack?.typeId === GLOVE_ID) {
        system.run(() => {
          if (target.isValid) petAnimal(attacker, target);
        });
      } else if (event.itemStack?.typeId === BOOK_ID) {
        system.run(() => handleItemUse(attacker, BOOK_ID));
      }
    },
  });
});

world.beforeEvents.entityHurt.subscribe((event) => {
  if (event.damageSource.cause !== EntityDamageCause.entityAttack) return;
  const attacker = event.damageSource.damagingEntity;
  const target = event.hurtEntity;
  if (!(attacker instanceof Player) || !target.isValid || !SPECIES.has(target.typeId)) return;
  const heldId = getHeldItemId(attacker);
  if (heldId !== GLOVE_ID && heldId !== BOOK_ID) return;

  event.cancel = true;
  if (heldId === GLOVE_ID) {
    system.run(() => {
      if (target.isValid) petAnimal(attacker, target);
    });
  } else {
    system.run(() => handleItemUse(attacker, BOOK_ID));
  }
});

world.afterEvents.playerInteractWithEntity.subscribe((event) => {
  const itemId = event.beforeItemStack?.typeId ?? event.itemStack?.typeId;
  if (itemId === GLOVE_ID) {
    petAnimal(event.player, event.target);
  } else if (itemId === BOOK_ID) {
    handleItemUse(event.player, BOOK_ID);
  }
});

world.afterEvents.itemUse.subscribe((event) => {
  handleItemUse(event.source, event.itemStack?.typeId);
});
