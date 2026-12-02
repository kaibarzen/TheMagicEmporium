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
	"identifier": "TME.ASHEN_VOW",
	"name": "The Ashen Vow",
	"base": {
		"equipment": "GREATSWORD",
		"foundry": { "system": { "damage": { "base": { "types": ["slashing", "fire"] } } } }
	},
	"currency": 12000,
	"description": "Warm to the touch, and the edge never quite stops smoking.",
	"lore": "Quenched in the pyre of the last Ember Knight...",
	"tags": [],
	"appearance": {
		"background": { "image": "{backgroundPath}/fireSpirits.jpg" },
		"effects": { "smoke": "BLACK", "embers": "FIRE" }
	},
	"modifiers": [
		{ "type": "FIXED", "slot": "PRIMARY", "identifier": "TME.RUNNING_HOT", "float": { "type": "SET", "value": 1 } },
		{ "type": "POOL", "slot": "TERTIARY", "pool": ["TME.ESCALATING_EDGE", "TME.BLOOD_LUST"], "float": { "type": "RANDOM", "luck": 0.5 } },
		{ "type": "RANDOM", "slot": "PRIMARY", "restrictions": ["SECONDARY"], "tags": ["WEAPON_MELEE"], "float": { "type": "RANDOM", "luck": 1 } }
	]
}
```

### Forging One

From the console, as GM:

```js
game.modules.get("the-magic-emporium").api.forgeArtifact("TME.ASHEN_VOW");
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
| `identifier` | yes | Unique key, `SOURCE.SCREAMING_SNAKE_CASE`: `TME.ASHEN_VOW` |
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
| `icon` | The Foundry item image, a path inside the module's `icons` folder. The card's header art looks for a `*.cutout.png` next to it |
| `tags` | The preset's tags, replaced whole |
| `foundry` | The Foundry data: `type`, `system` and `activities` |

`foundry` merges into the preset field by field, but arrays are replaced whole: `"system": { "properties": ["mgc"] }` drops the preset's properties, and `activities` replaces the preset's activities. For a wondrous item, start from `RELIC` or whichever preset is closest.

### Appearance

`appearance` uses exactly the format stored on items (see `ItemAppearance` in `packages/shared/src/types/itemAppearance.ts`). There are no pools: what is written is what the item gets. Unlike a theme, it may also set `colors` and both background edges (`top` and `bottom`). Image paths support `{backgroundPath}`. Fields left out keep their default, mostly `AUTO`, so the artifact card's storm clouds, heat haze, runes and chase border stay unless the artifact turns them off.

Artifacts are never themed: their look is this preset.

---

## Modifiers

Every entry has a `type`, the `slot` the modifier lands in and a `float`. The slot may differ from the modifier's own restriction: a SECONDARY modifier can sit in a PRIMARY slot.

`FIXED` entries are added first, then `POOL` and `RANDOM` entries in the order written. Draws therefore see the tags that fixed modifiers apply through `applies`.

| `type` | Picks | Fields |
|---|---|---|
| `FIXED` | Always the same modifier | `identifier` |
| `POOL` | One modifier from a list, each equally likely | `pool`: identifiers |
| `RANDOM` | A weighted draw from every rollable modifier, like the forge | `restrictions` (optional), `tags` (optional) |

- `FIXED` and `POOL` skip restriction, tag and weight rules: the designer chose the modifiers. A `POOL` never picks a modifier that is already on the item.
- `RANDOM` follows the forge's rules. It draws only modifiers whose restriction is one of `restrictions` (default: the slot), that are not on the item yet, and whose `whitelistedBy`/`blacklistedBy` pass the item's tags plus the entry's `tags`. `tags` count for this draw only. `"tags": ["WEAPON_MELEE"]` opens up melee modifiers even on a non-melee base.
- When a `POOL` or `RANDOM` entry finds nothing left to pick, the slot gets the "loot pool exhausted" modifier, as on rolled items.

Artifacts never define modifiers themselves. A modifier that should only ever appear on artifacts goes in a modifier pack with `"weight": 0`. It never rolls on random items, but `FIXED` and `POOL` entries can still name it.

Every identifier an artifact names is checked once all packs are loaded. The GM is told about any that no enabled pack defines, and forging such an artifact fails with an error.

### Floats

`float` is always an object:

| `type` | Example | Float |
|---|---|---|
| `SET` | `{ "type": "SET", "value": 1 }` | Always this value, 0 to 1 |
| `RANDOM` | `{ "type": "RANDOM", "luck": 1 }` | Rolled on every forge. `luck` works like a template's: 0 is one roll, 1 the best of two, -1 the worst of two, and fractions are the chance of one more roll |

`1` reaches every modifier's highest breakpoint.
