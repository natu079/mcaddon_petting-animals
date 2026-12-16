# Petting Animals

![Petting Animals icon](art/pack_icon_512.png)

A Minecraft Bedrock Edition add-on for petting animals.
Use the **Petting Glove** to pet animals and raise their friendship through three heart levels. Higher friendship lets you give them a name, receive thank-you gifts, and heal nearby players.

## Installation

1. Download `petting-animals_vX.Y.Z.mcaddon` from Releases and open it.
2. Or import both the BP and RP `.mcpack` files and enable both in the world settings.
3. Craft the Petting Glove or take it from the creative inventory.

## Features

| Item | Description |
| --- | --- |
| Petting Glove | Pet animals with it. Sneak while using it to open the menu (Rename) |

## How to use

1. **Craft the Petting Glove** (or take it from the creative inventory).
2. Hold the glove and tap / right-click an animal, or tap the screen while aiming at one to pet it.
   - Hearts appear and friendship increases.
   - **Friendship can increase only once per Minecraft day.**
   - Petting the same animal again that day shows "Already petted today. Come back tomorrow!"
3. **Sneak while using the glove on an animal** to open the **Petting Menu**:
   - **Pet**
   - **Rename**: available from ♥1, up to 24 characters
   - **Close**
4. **If you do not pet an animal for a day, it loses one heart the next day** (down to 0).
5. Friendship unlocks thank-you gifts and healing.

### Heart levels

| Hearts | Title | Perks |
| --- | --- | --- |
| ♥1 | Friend | Can be renamed from the menu |
| ♥2 | Gift-Giver | Drops a thank-you gift when petted (once every 10 minutes) |
| ♥3 | Best Friend | Gifts refresh every 5 minutes. Players nearby slowly regenerate health |

### Daily system

- Each Minecraft day (about 20 minutes), petting raises friendship by one heart
- If an animal is not petted for a full day, it loses one heart the next day
- Petting more than once in a day still only raises friendship once
- To advance the day for testing, use `/time add 24000` (with cheats enabled)

### Supported animals

Cat / Wolf / Cow / Sheep / Pig / Chicken / Rabbit / Fox / Horse / Donkey / Mule / Llama / Goat / Parrot / Panda / Polar Bear / Bee / Turtle / Camel / Armadillo / Frog / Axolotl / Ocelot / Sniffer

### Example gifts

- Cat → Yarn, Fish
- Rabbit → Rabbit Hide, Rabbit's Foot, Carrot
- Panda → Bamboo
- Bee → Honeycomb, Poppy
- Horse / Donkey / Mule → Wheat, Hay Bale

Each animal drops one random item from its own gift list.

## Recipe

Petting Glove:

```text
    L
  L D L
    L
```

- `L` = Leather ×4
- `D` = Pink Dye ×1

## Notes

- Hearts, name, gift cooldown, and last petted day are saved per animal
- Names can be up to 24 characters
- Using the glove on a supported animal never deals damage; it pets or opens the menu instead
- The glove has no durability loss
- Unsupported mobs and monsters cannot be petted
- No photos or images are saved

## Language

- Displays in Japanese when the player's client language is Japanese (`ja_JP`, etc.), and in English for all other languages
- Chat, action bar, menu, and form text switch per player
- Item names switch via `ja_JP.lang` / `en_US.lang` (other languages fall back to English)

## Requirements

- Minecraft Bedrock 1.26.70 or newer
- Uses stable Script API `@minecraft/server` 2.12.0 / `@minecraft/server-ui` 2.4.0
- No experimental toggles required

## Build and test

```sh
npm install
npm run build      # creates .mcaddon / .mcpack in dist/
npm run typecheck
npm test           # unit tests
npm run test:bds   # BDS integration test (only while BDS is stopped)
```

Regenerate the art (pack icon, thumbnail, and item texture):

```sh
python3 scripts/gen-art.py
```

## Structure

- `src/main.ts` — events, menu, effects, daily processing
- `src/logic.ts` — friendship levels, animal data, gifts, daily calculations
- `packs/BP/` — behavior pack (items, recipes)
- `packs/RP/` — resource pack (textures, language files)
- `scripts/gen-art.py` — pixel-art asset generator
- `test/logic.test.ts` — logic unit tests

## License

MIT
