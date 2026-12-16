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
  AFFECTION_COOLDOWN_TICKS,
  GLOVE_ID,
  MAX_LEVEL,
  PET_COOLDOWN_TICKS,
  SPECIES,
  Species,
  giftCooldownForLevel,
  heartsBar,
  levelForPoints,
  levelTitle,
  progressText,
} from "./logic";

const PREFIX = "§d[なでなで]§r";
const DP_POINTS = "petting_animals:points";
const DP_LAST_PET = "petting_animals:last_pet";
const DP_LAST_AFFECTION = "petting_animals:last_affection";
const DP_LAST_GIFT = "petting_animals:last_gift";
const DP_FOLLOW = "petting_animals:follow";
const DP_OWNER = "petting_animals:follow_owner";

const FOLLOW_STOP_DISTANCE = 3.2;
const FOLLOW_TELEPORT_DISTANCE = 12;
const FOLLOW_OWNER_RADIUS = 32;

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

function maybeGiveGift(player: Player, target: Entity, species: Species, level: number): void {
  const cooldown = giftCooldownForLevel(level);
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
  const head = target.getHeadLocation();
  const dimension = target.dimension;
  const name = formatName(target, species);

  try {
    target.lookAt(player.getHeadLocation());
  } catch {
    // 向きの変更に失敗しても続行します。
  }

  const sinceAffection = now - getTick(target, DP_LAST_AFFECTION);
  if (oldPoints > 0 && sinceAffection < AFFECTION_COOLDOWN_TICKS) {
    // まだ次の♥には届きませんが、なでた反応だけ返します。
    spawnHearts(dimension, head, 1);
    try {
      dimension.playSound("random.pop", head, {
        volume: 0.25,
        pitch: 0.9 + Math.random() * 0.2,
      });
    } catch {
      // 無視します。
    }
    const remaining = Math.ceil((AFFECTION_COOLDOWN_TICKS - sinceAffection) / 20);
    player.onScreenDisplay.setActionBar(
      `${PREFIX} ${name} ${heartsBar(oldLevel)} §7ごきげん♪ つぎの♥まで あと${remaining}秒`
    );
    return;
  }

  const points = oldPoints + 1;
  target.setDynamicProperty(DP_POINTS, points);
  target.setDynamicProperty(DP_LAST_AFFECTION, now);
  const level = levelForPoints(points);

  const leveledUp = level > oldLevel;
  const heartCount = Math.min(10, Math.min(7, 1 + level) + (leveledUp ? 4 : 0));
  spawnHearts(dimension, head, heartCount);
  try {
    dimension.playSound("random.pop", head, {
      volume: 0.45,
      pitch: 1.0 + level * 0.06 + Math.random() * 0.1,
    });
  } catch {
    // 効果音が鳴らなくても続行します。
  }

  if (level >= 2) {
    try {
      if (target.isOnGround) {
        target.applyImpulse({ x: 0, y: leveledUp ? 0.22 : 0.18, z: 0 });
      }
    } catch {
      // ジャンプできなくても続行します。
    }
  }

  player.onScreenDisplay.setActionBar(
    `${PREFIX} ${name} ${heartsBar(level)} ${levelTitle(level)} ${progressText(points, level)}`
  );

  if (oldPoints === 0) {
    player.sendMessage(
      `${PREFIX} スニークしながら手袋でタップすると、名前や ついてくるを設定できるよ`
    );
  }

  if (leveledUp) {
    try {
      dimension.playSound("random.levelup", head, { volume: 0.7, pitch: 1.0 });
    } catch {
      // 無視します。
    }
    const levelMessage =
      level === 1
        ? "ともだちになった！"
        : level === 2
          ? "ごきげん！ なでると よろこんで はねるよ"
          : level === 3
            ? "おともだち！ スニーク＋手袋のメニューで ついてくるを選べるよ"
            : level === 4
              ? "おれいずき！ なでると おれいをくれるよ（10分に1回）"
              : "なかよし！ おれいが5分に1回になって、そばにいると 少しずつ回復するよ";
    player.sendMessage(
      `${PREFIX} ${name} のなつき度が ${heartsBar(level)} ${levelMessage}`
    );
  }

  if (level >= 4) {
    maybeGiveGift(player, target, species, level);
  }
}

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

function toggleFollow(player: Player, entity: Entity, species: Species, level: number): void {
  const name = formatName(entity, species);
  if (level < 3) {
    player.sendMessage(`${PREFIX} ${name} は まだ ついてきてくれないみたい。なつき度♥3まで仲良くなろう！`);
    return;
  }
  const following =
    entity.getDynamicProperty(DP_FOLLOW) === true &&
    entity.getDynamicProperty(DP_OWNER) === player.id;

  if (following) {
    entity.setDynamicProperty(DP_FOLLOW, false);
    entity.setDynamicProperty(DP_OWNER, undefined);
    player.sendMessage(`${PREFIX} ${name} は そこで待つことにした。`);
    return;
  }

  entity.setDynamicProperty(DP_FOLLOW, true);
  entity.setDynamicProperty(DP_OWNER, player.id);
  player.sendMessage(`${PREFIX} ${name} は ついてくるようになった！`);
  try {
    entity.lookAt(player.getHeadLocation());
    entity.dimension.spawnParticle("minecraft:heart_particle", {
      x: entity.location.x,
      y: entity.location.y + 1.0,
      z: entity.location.z,
    });
    player.playSound("random.pop", { volume: 0.5, pitch: 1.2 });
  } catch {
    // 演出の失敗は無視します。
  }
}

function openAnimalMenu(player: Player, entity: Entity): void {
  if (!entity.isValid) return;
  const species = SPECIES.get(entity.typeId);
  if (!species) return;

  const points = getNumber(entity, DP_POINTS);
  const level = levelForPoints(points);
  const following =
    entity.getDynamicProperty(DP_FOLLOW) === true &&
    entity.getDynamicProperty(DP_OWNER) === player.id;
  const canFollow = level >= 3;
  const giftText =
    level >= MAX_LEVEL ? "5分ごと" : level >= 4 ? "10分ごと" : "♥4で解禁";
  const form = new ActionFormData()
    .title("なでなでメニュー")
    .body(
      `${formatName(entity, species)}  ${heartsBar(level)} ${levelTitle(level)}\n` +
        `ついてくる: ${canFollow ? (following ? "§aON" : "§7OFF") : "§8♥3で解禁"}\n` +
        `おれい: ${level >= 4 ? `§a${giftText}` : "§8♥4で解禁"}`
    )
    .button("なでる")
    .button("名前を変える")
    .button(canFollow ? (following ? "そこで待つ" : "ついてくる") : "ついてくる（♥3で解禁）")
    .button("閉じる");

  form
    .show(player)
    .then((response) => {
      if (response.canceled || response.selection === undefined) return;
      if (!entity.isValid) {
        player.sendMessage(`${PREFIX} その子は もういないみたい。`);
        return;
      }
      if (response.selection === 0) {
        petAnimal(player, entity);
      } else if (response.selection === 1) {
        if (level < 1) {
          player.sendMessage(`${PREFIX} まずは なでて ともだちになろう！`);
        } else {
          openRenameForm(player, entity, species);
        }
      } else if (response.selection === 2) {
        toggleFollow(player, entity, species, level);
      }
    })
    .catch(() => {});
}

function updateFollowers(): void {
  for (const player of world.getPlayers()) {
    if (!player.isValid) continue;
    const pLoc = player.location;
    let nearby: Entity[];
    try {
      nearby = player.dimension.getEntities({
        location: pLoc,
        maxDistance: FOLLOW_OWNER_RADIUS,
      });
    } catch {
      continue;
    }
    for (const entity of nearby) {
      if (!entity.isValid || !SPECIES.has(entity.typeId)) continue;
      if (entity.getDynamicProperty(DP_FOLLOW) !== true) continue;
      if (entity.getDynamicProperty(DP_OWNER) !== player.id) continue;

      const loc = entity.location;
      const dx = pLoc.x - loc.x;
      const dz = pLoc.z - loc.z;
      const dy = pLoc.y - loc.y;
      const dist = Math.hypot(dx, dz);
      if (dist <= FOLLOW_STOP_DISTANCE && Math.abs(dy) < 3) continue;

      if (dist > FOLLOW_TELEPORT_DISTANCE || Math.abs(dy) > 4) {
        if (!player.isOnGround) continue;
        const dir = player.getViewDirection();
        const horizontal = Math.hypot(dir.x, dir.z) || 1;
        const bx = pLoc.x - (dir.x / horizontal) * 2.2;
        const bz = pLoc.z - (dir.z / horizontal) * 2.2;
        try {
          entity.teleport({ x: bx, y: pLoc.y, z: bz });
          entity.lookAt(pLoc);
          player.dimension.spawnParticle("minecraft:heart_particle", {
            x: bx,
            y: pLoc.y + 1.0,
            z: bz,
          });
        } catch {
          // テレポートに失敗しても続行します。
        }
        continue;
      }

      try {
        if (!entity.isOnGround) continue;
        const horizontal = Math.hypot(dx, dz) || 1;
        const strength = Math.min(0.22, 0.06 + dist * 0.012);
        entity.applyImpulse({
          x: (dx / horizontal) * strength,
          y: 0.1,
          z: (dz / horizontal) * strength,
        });
        entity.lookAt({ x: pLoc.x, y: player.getHeadLocation().y, z: pLoc.z });
      } catch {
        // 移動に失敗しても続行します。
      }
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
      if (levelForPoints(getNumber(entity, DP_POINTS)) >= MAX_LEVEL) {
        hasBestFriend = true;
        break;
      }
    }
    if (hasBestFriend) {
      try {
        player.addEffect("minecraft:regeneration", 80, { amplifier: 0, showParticles: false });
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
    player.onScreenDisplay.setActionBar(`${PREFIX} なでたい動物に ねらいを合わせて つかってね`);
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  console.log("[petting-animals] loaded");
});

system.runInterval(updateFollowers, 10);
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
