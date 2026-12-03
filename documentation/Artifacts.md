# Artifacts

A reference for writing artifacts: what an artifact is, how it is forged, and every field of its definition.

---

## What an Artifact Is

An artifact is a one-of-a-kind item, like a unique in Path of Exile. It has a fixed name, base, lore and look, and a modifier list written by hand. The forge never rolls one: the GM forges it on purpose, by identifier.

Two things may still vary between two copies of the same artifact, and only where its definition allows it:

- **Floats**: each modifier's float is either set or rolled with luck.
- **Modifiers**: each entry is either a fixed modifier, one picked from a list, or a random draw.

Artifacts live in pack files under `artifacts`, next to `modifiers`, `themes` and `templates`. The built-in ones are in `apps/core/public/packs/tme.artifacts.json`. The schema is `packages/library/src/schemas/artifacts/artifact.schema.ts`.

```json
{
	"identifier": "TME.SWEETFROST",
	"name": "Sweetfrost",
	"base": {
		"equipment": "GREATSWORD",
		"icon": "artifacts/sweetfrost/icon.jpg",
		"foundry": { "system": { "damage": { "base": { "types": ["slashing", "cold"] } } } }
	},
	"currency": 6000,
	"description": "A giant striped ice pop on a wooden stick, long as a greatsword...",
	"lore": "Climbers found it frozen in the ice near the snowy peaks of the Thunderkeep...",
	"appearance": {
		"background": { "image": "{backgroundPath}/themes/popsicle/popsicle.jpg" },
		"effects": { "smoke": "WHITE" }
	},
	"modifiers": [
		{ "type": "FIXED", "slot": "PRIMARY", "identifier": "TME.FLASH_FROZEN", "float": { "type": "SET", "value": 1 } },
		{ "type": "RANDOM", "slot": "SECONDARY", "restrictions": ["PRIMARY", "SECONDARY"], "whitelistedBy": ["WEAPON", "WEAPON_MELEE"], "float": { "type": "RANDOM", "luck": 1 } }
	]
}
```

### Every Artifact Is a Reference

Every artifact refers to something the table will recognise. It is one of:

- **A historic event**, real or from the world's history.
- **A character from the campaign**: their weapon, their keepsake, the thing they are known for.
- **Another game**: a nod to a famous item, character or moment.

The name, description and lore together make the reference clear. An artifact with a story that refers to nothing, however good, is not finished: find what it is a reference to first.

The built-in artifacts:

| Artifact | Reference | Idea |
|---|---|---|
| `TME.STICK_OF_DIPLOMANCY` Bonk's Stick of Diplomancy | Bonk, the campaign's ogre who solves every problem by bonking it | A plain iron stick with the same `+1` bludgeoning modifier five times, one for every evil mage Bonk bonked |
| `TME.VENTORS_GAMBLE` Ventor's Gamble | Path of Exile's Ventor's Gamble, the unique ring whose every roll may land above or below zero | A gold ring with all six `TME.GAMBLED_*` score modifiers, each rolled on a neutral float from `-3` to `+3`: a ruin, a mixed bag, or a jackpot |
| `TME.SWEETFROST` Sweetfrost | The Thunderkeep, a place in the campaign: climbers found it frozen in the ice of its snowy peaks | A popsicle greatsword with the artifact-only, unique `TME.FLASH_FROZEN` (every creature you kill freezes into an ice statue that melts away in the summer heat, flavour only) in its primary slot, and three random primary or secondary modifiers in its secondary slots, drawn from weapon modifiers only, so the card keeps the set modifier apart from the rolled ones. Its card uses the Popsicle theme's background |
| `TME.AETHER_AMBROSIA` Aether Ambrosia | Hades: Ambrosia, the rare nectar the gods of Olympus send down to the House of Hades as a gift | A bottle of nectar resting on a white cloud (`RELIC` base) with the artifact-only `TME.AMBROSIA` in its primary slot: a heal activity worth a Greater Restorative (4 Hit Dice + 4 HP) whose single use refills on a long rest, so it never runs out like a potion would |
| `TME.MAGEBLOOD` Mageblood | Path of Exile's Mageblood, the most sought-after unique belt, which keeps its wearer's flask effects up for good | A yellow potion strapped to clip onto a belt, sipped through a curly flamingo cocktail straw (`RELIC` base) with the artifact-only `TME.MAGEBLOOD` (pour one lasting potion into its flask and its effect applies for as long as you wear it, until another potion replaces it) and the drawback `TME.SATURATED_BLOOD`, both in tertiary slots: you can no longer use potions, not even on others |
| `TME.HELLS_LAST_SALE` Hell's Last Sale | Skyrim's Dragonborn, who pauses mid-fight to eat and drink everything in the bag, and Hell, the campaign's broke baker of Prinas whose sweetrolls are baked with souls | A horned iron helmet with golden light in its eye slits (`RELIC` base) with the artifact-only `TME.GLUTTONY` in its primary slot: as an action, you can consume any number of consumables you carry |
| `TME.ISABELLES_SCALE` Isabelle's Scale | Isabelle, the campaign's naive young companion whom the party stabbed in her sleep: she was secretly a young gold dragon, burned down their tower and nearly wiped the party | One of her gold scales, scratched where the dagger glanced off (`RELIC` base), with the artifact-only `TME.FRIEND_OR_FOE` in its primary slot (you decide which creatures are your allies and which are hostile) and the drawback `TME.NO_NEUTRAL_GROUND` in a tertiary slot: no creature is neutral to you anymore |
| `TME.SHAXXS_BATTLE_STANDARD` Lord Shaxx's Battle Standard | Destiny's Lord Shaxx, the Crucible's shouting handler, who sends Guardians into the fight and cheers every kill | A towering crimson war banner (`SHIELD` base for its `+2` AC) with three artifact-only modifiers in tertiary slots that read like his battle cries: `TME.GET_IN_THERE` (`+30` initiative, so you nearly always act first), the independent `TME.HOLD_THE_LINE` (the standard acts as a `+2` shield, for 4 AC in total) and `TME.SHOW_THEM_WHAT_YOURE_MADE_OF` (you can't be frightened and never flee). Red `FIRE` embers rise over its card |

### Let the Modifiers Tell the Joke

An artifact's modifier list is part of its story, not only its power. Bonk's Stick of Diplomancy gets nothing clever: it lists the artifact-only modifier `TME.REINFORCED` (`+1` bludgeoning damage, weight 0) five times. The card shows five identical lines, and the lore explains them ("every bonk, stick get more bonk"). When the mechanics and the lore say the same thing, the item lands at the table.

### Drawbacks

A modifier can hurt. A `TIERED` modifier's breakpoint values and tier `min`s may be negative, so tiers below 0 are drawbacks. Ventor's Gamble uses six of them, `TME.GAMBLED_STRENGTH` to `TME.GAMBLED_CHARISMA`: seven breakpoints give `-3` to `+3`, from Cursed through Fated (no change) to Blessed. The breakpoints lean positive: each step from `-3` to `0` covers `0.1` of the float (`0`, `0.1`, `0.2`, `0.3`) and each positive step `0.2` (`0.4`, `0.6`, `0.8`). With `"luck": 0` the float rolls neutrally, so a score has a 30% chance to drop, 10% to stay and 60% to rise, about `+0.6` on average, and the table finds out what it got. A drawback still has to stay on the player's own character.

### Writing the Text

- **Voice:** an artifact about a character may be written in that character's voice. Bonk's lore is in Bonk's words: "Bonk find magic stick in big broken tower. … Stick work very good. Bonk very happy now."
- **Name:** the name alone should point at the reference (*Bonk's* Stick of Diplomancy). A pun is welcome if it still reads as a name.
- **Description** stays a property of the item, see [Descriptions and Lore](ItemText.md); for an artifact it may be in the same voice as the lore ("Bonk talk to bad man with stick. Bad man agree.").

### Adding One

1. Find the reference and write the name, description and lore.
2. Add the entry to `tme.artifacts.json`. Any modifier it needs that should not roll on random items goes in `tme.artifactModifiers.json` with `"weight": 0`.
3. Give it its own icon in its own folder (see [Icon](#icon)).
4. Add a story to `packages/ui/src/catalogue/ArtifactCatalog.stories.tsx` (`args: { identifier: "TME.…" }`) and check the card in Storybook.
5. Run the library tests: `shippedPacks.test.ts` loads every built-in artifact and fails if it names a modifier no pack defines.

### Forging One

From the console, as GM:

```js
game.modules.get("the-magic-emporium").api.forgeArtifact("TME.SWEETFROST");
```

The item is created in the module's item folder. In code, `Forge.artifact(identifier)` returns the `ForgeProcess` without saving it.

### What a Forged Artifact Stores

The forge combines the base with its override and bakes the result into the Foundry item: image, price, `system` data and activities. The override itself is not saved. When the card is shown again, it reads the image from the Foundry item, and the name is the Foundry item's name.

The item's flags store the rest of the artifact: base equipment, appearance, description, lore, and the artifact's identifier as a record of where it came from. It never needs the artifact definition again, so changing or removing an artifact only affects artifacts forged afterwards.

Modifiers are stored like on every other item: as a reference, `{ identifier, float }`, never as a definition. They resolve through the loaded modifier packs, so a modifier an artifact uses must stay in an enabled or disabled pack. A disabled pack still loads its modifiers for lookups; it only stops them from rolling.

---

## Fields

| Field | Required | What it does |
|---|---|---|
| `identifier` | yes | Unique key, `SOURCE.SCREAMING_SNAKE_CASE`: `TME.SWEETFROST` |
| `name` | yes | The item's name, used as it is: no rarity or adjective is added |
| `base` | yes | The base equipment and any of its fields to override, see [Base](#base) |
| `currency` | yes | Gold on top of the base's value |
| `description` | no | Short line under the name, see [Descriptions and Lore](ItemText.md) |
| `lore` | no | The item's story, see [Descriptions and Lore](ItemText.md) |
| `tags` | no | Tags added to the item on top of its base's. They decide what `RANDOM` entries may draw |
| `appearance` | no | The card look, see [Appearance](#appearance) |
| `modifiers` | yes | The modifier entries, see [Modifiers](#modifiers) |

The rarity is always `artifact`.

### Base

`base.equipment` names a preset base equipment, such as `GREATSWORD` or `RELIC`. Every other field is optional and overrides that preset's value. Anything left out is inherited, so a greatsword dealing fire damage keeps its 2d6 dice and its attack activity without restating them. The forge applies the override while building the Foundry item; it is not stored on the item. To give the item its own name, use the artifact's `name`.

| Field | Overrides |
|---|---|
| `value` | The gold the base adds to the price |
| `icon` | The Foundry item image, a path inside the module's `icons` folder. The card's header art looks for a `*.cutout.png` next to it. For artifacts, see [Icon](#icon) |
| `tags` | The preset's tags, replaced whole |
| `foundry` | The Foundry data: `type`, `system` and `activities` |

`foundry` merges into the preset field by field, but arrays are replaced whole: `"system": { "properties": ["mgc"] }` drops the preset's properties, and `activities` replaces the preset's activities. For a wondrous item, start from `RELIC` or whichever preset is closest.

### Icon

Every artifact gets its own icon through `base.icon`, so it never looks like the plain base item. Each artifact keeps its art in a folder of its own, `apps/core/public/icons/artifacts/<camelCaseName>/`: the item image is `icon.jpg`, with its transparent `icon.cutout.png` next to it for the card's header art.

```json
"base": { "equipment": "GREATCLUB", "icon": "artifacts/stickOfDiplomancy/icon.jpg" }
```

The icon is made with the same workflow and style as every other item icon: add an entry keyed `artifacts/<camelCaseName>/icon` to `tools/comfy/icons/item-icons.json` and run `tools/comfy/scripts/item_icon.py` with that key (see [Item icons](../tools/comfy/README.md#item-icons)).

The icon follows the same reference as the text. A joke item can stay plain: Bonk's stick is just a rusty rebar bar with a cloth grip. The first version had a lump of concrete as the club head, and it read as an ordinary club instead of "really just a stick".

### Appearance

`appearance` uses exactly the format stored on items (see `ItemAppearance` in `packages/shared/src/types/itemAppearance.ts`). There are no pools: what is written is what the item gets. Unlike a theme, it may also set `colors` and both background edges (`top` and `bottom`). Image paths support `{backgroundPath}`. Fields left out keep their default, mostly `AUTO`, so the artifact card's storm clouds, heat haze, runes and chase border stay unless the artifact turns them off.

Artifacts are never themed: their look is this preset.

#### Shared Artifact Backgrounds

An artifact has no background image unless it sets one. For an artifact that doesn't get custom background art, pick one of the shared backgrounds in `apps/core/public/backgrounds/artifacts/`. They are painted in the artifact card's own colours (bloodrust copper and ember red on midnight navy), with the middle kept dark for the modifier text. None is applied automatically.

```json
"appearance": { "background": { "image": "{backgroundPath}/artifacts/artifactEmberClouds.jpg" } }
```

| File | Scene |
|---|---|
| `artifactEmberClouds.jpg` | Curling xiangyun clouds at the top and bottom, like the card's cloud bands |
| `artifactBloodrustStars.jpg` | Copper-red nebula strokes on a starry night sky |

Their prompts are in `tools/comfy/themes/theme-art.json` under the same names; regenerate one with `python3 tools/comfy/scripts/theme_art.py <name>`.

---

## Modifiers

Every entry has a `type`, the `slot` the modifier lands in and a `float`. The slot may differ from the modifier's own restriction: a SECONDARY modifier can sit in a PRIMARY slot.

`FIXED` entries are added first, then `POOL` and `RANDOM` entries in the order written. Draws therefore see the tags that fixed modifiers apply through `applies`.

| `type` | Picks | Fields |
|---|---|---|
| `FIXED` | Always the same modifier | `identifier` |
| `POOL` | One modifier from a list, each equally likely | `pool`: identifiers |
| `RANDOM` | A weighted draw from every rollable modifier, like the forge | `restrictions` (optional), `tags` (optional), `whitelistedBy` (optional) |

- `FIXED` and `POOL` skip restriction, tag and weight rules: the designer chose the modifiers. A `POOL` never picks a modifier that is already on the item.
- The same `FIXED` modifier may be listed more than once. Each entry adds another copy to the item and their changes stack: five copies of a `+1` damage modifier give `+5`.
- `RANDOM` follows the forge's rules. It draws only modifiers whose restriction is one of `restrictions` (default: the slot), that are not on the item yet, and whose `whitelistedBy`/`blacklistedBy` pass the item's tags plus the entry's `tags`. `tags` count for this draw only. `"tags": ["WEAPON_MELEE"]` opens up melee modifiers even on a non-melee base.
- `whitelistedBy` narrows a `RANDOM` draw to modifiers whose own `whitelistedBy` names one of its tags. Many modifiers have an empty whitelist and fit any item (skills, most of `tme.misc.json`); `"whitelistedBy": ["WEAPON", "WEAPON_MELEE"]` leaves them out and draws weapon modifiers only, as Sweetfrost does. It filters only: the item's own tags and blacklists still apply.
- When a `POOL` or `RANDOM` entry finds nothing left to pick, the slot gets the "loot pool exhausted" modifier, as on rolled items.

Artifacts never define modifiers themselves. A modifier that should only ever appear on artifacts goes in `apps/core/public/packs/tme.artifactModifiers.json` with `"weight": 0`, so every artifact-only modifier is in one place. It never rolls on random items, but `FIXED` and `POOL` entries can still name it. `shippedPacks.test.ts` fails if a modifier in that file has any other weight. An artifact may also name ordinary rollable modifiers from the other packs.

Every identifier an artifact names is checked once all packs are loaded. The GM is told about any that no enabled pack defines, and forging such an artifact fails with an error.

### Floats

`float` is always an object:

| `type` | Example | Float |
|---|---|---|
| `SET` | `{ "type": "SET", "value": 1 }` | Always this value, 0 to 1 |
| `RANDOM` | `{ "type": "RANDOM", "luck": 1 }` | Rolled on every forge. `luck` works like a template's: 0 is one roll, 1 the best of two, -1 the worst of two, and fractions are the chance of one more roll |

`1` reaches every modifier's highest breakpoint.
