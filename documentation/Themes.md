# Themes

A reference for writing item themes. What a theme is, how the forge applies it, and the conventions every theme should follow.

---

## What a Theme Is

A theme is a hand-picked look for a card: background art, effects, decoration and optionally a new name and description. The forge rolls a theme onto random items, so two items with the same modifiers can still look different.

Themes live in pack files under `themes`, next to `modifiers` and `templates`. The built-in ones are in `apps/core/public/packs/tme.themes.json`.

```json
{
	"identifier": "TME.INFERNAL_MODERATE",
	"application": {
		"weight": 1024,
		"rarities": ["rare", "veryRare"],
		"whitelistedBy": [],
		"blacklistedBy": []
	},
	"name": ["{rarity} Infernal {base}", "{rarity} {adjective} {base} of Cinders"],
	"description": ["Warm to the touch.", "Smells faintly of smoke.", null],
	"appearance": {
		"background": { "image": ["{backgroundPath}/fireSpirits.jpg"], "blur": ["PARTIAL"] },
		"effects": { "smoke": ["BLACK", null] }
	}
}
```

### How the Forge Applies a Theme

1. The forge template decides **how often** an item rolls a theme (`appearance.theme`, a 0–1 chance per template).
2. Among the themes whose `application` fits the item (its rarity and tags), the forge picks one by `weight`.
3. The theme's appearance is laid over the item's own. Fields the theme leaves out keep what the item already has, such as the background of its modifiers or `AUTO`.
4. If the theme has `name` patterns, one of them names the item.
5. If the theme has `description`s, one of them describes the item.
6. The rolled look, name and description are stored on the item, along with the theme's identifier. Changing a theme later only affects items forged afterwards, so never rename or delete art a shipped theme points at: forged items keep its path.

Themes roll after modifiers, so tags a modifier adds through `applies` count for `whitelistedBy` and `blacklistedBy`.

### Pools

Every appearance value is a list, and the forge picks one entry at random. A `null` entry leaves the field as it is. `"smoke": ["BLACK", null]` means "black smoke half the time, otherwise whatever the item already had". Repeat an entry to make it more likely.

### Name Patterns

`name` is a pool of patterns. `null` keeps the default name (`{rarity} {adjective} {base}`).

| Placeholder   | Value                                            |
|---------------|--------------------------------------------------|
| `{rarity}`    | The rarity word, "Very Rare"                     |
| `{adjective}` | A random adjective of the base equipment, "Keen" |
| `{base}`      | The equipment name or one of its alt titles      |

Start every pattern with `{rarity}`, like the default name. Cards show the rarity on its own line and drop the rarity word from the name.

### Descriptions

`description` is a pool of short lines about the item's properties, shown under its name. `null` keeps the item's own description, and forged items have none, so a `null` entry means "no description this time". Leave the pool out and the theme never describes an item.

Themes only set the description, never the lore: a theme rolls onto many items, and lore belongs to one. Follow the [description rules](ItemText.md#description): how the item looks, feels or behaves, nothing quantifiable, nothing that fits only one item. Every description has to suit every base the theme can roll on, so describe the material or the magic rather than the shape ("Damp to the touch", not "The blade drips").

---

## Conventions

### The Higher the Rarity, the More a Theme Changes

Every rarity can roll a theme, but how much a theme changes scales with rarity. Two rules decide it:

1. **Cool effects stay very rare and legendary.** Embers, full smoke, `HOLO`, `PARALLAX`, `WOBBLE`, `GLITCH`, `SHATTERED` and strong tilt only appear in LOUD themes.
2. **Lower rarities get a chance, higher rarities get a guarantee.** Art (background, top and bottom edges) can roll at every strength. A QUIET theme makes each piece a chance, so most common cards get one or two changes. A lucky one gets several at once, which is fine: it's rare, and that makes it a nice find. The higher the strength, the more of the pieces are guaranteed, until a LOUD theme always stacks all of them.

Themes come in three strengths. Each strength covers two neighbouring rarities, and very rare sits in two of them: a very rare item rolls either a moderate or a loud theme.

| Strength     | Rarities             | Art (name, background, edges)                                        | Effects                                                                                                        |
|--------------|----------------------|----------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| **QUIET**    | Common, Uncommon     | Name guaranteed, every other piece a chance                          | None                                                                                                           |
| **MODERATE** | Rare, Very Rare      | Name and the theme's main piece guaranteed, the rest a good chance   | Mild ones, each a chance: `LIGHT` / `PARTIAL` blur, bottom smoke (`WHITE`, `BLACK`), `SWEEP` gleam, `MILD` sparkles |
| **LOUD**     | Very Rare, Legendary | Everything guaranteed, all at once                                   | Loud ones, several at once: embers, full smoke, `HOLO`, `PARALLAX`, `WOBBLE`, `GLITCH`, `SHATTERED`, strong tilt |

How often an item rolls a theme at all is set per forge template (`appearance.theme`).

Make a piece a chance by padding its pool with misses: `null` for the background (the item keeps its own) and `"NONE"` for edges. An edge left to `null` falls back to `AUTO`, which looks for a `*.top.png` next to whatever background rolled, so a theme with its own edges should miss with `"NONE"`. Two hits and four misses is a 1 in 3 chance.

```json
"background": {
	"image": ["{backgroundPath}/themes/tentacled/tentacled.jpg", "{backgroundPath}/themes/tentacled/tentacledAbyss.jpg", null, null, null, null],
	"bottom": { "image": ["{backgroundPath}/themes/tentacled/tentacledBottom.9x16.png", "{backgroundPath}/themes/tentacled/tentacledBottomCoil.9x16.png", "NONE"] }
}
```

Give every piece of art at least two images, so two cards with the same theme rarely look alike.

Leave `header.deco` and `corners` out of themes. They belong to the card's frame, which stays the same on every card. Custom ones were tried and clashed with it.

#### Names Are Always Themed

A themed item always gets a themed name: leave `null` out of `name`. The look and the default name side by side read as a mismatch.

### One Theme per Strength

When a theme should exist at several strengths, write one theme per strength instead of one theme that changes with rarity. The JSON repeats a little, but every theme stays flat and easy to read.

The stronger versions of a theme keep its wording and art and add to them.

### Identifiers Follow `SOURCE.FAMILY_STRENGTH`

A theme's identifier is its family followed by its strength, so it's obvious which themes are the same idea at different strengths:

```
TME.SPECTRAL_QUIET      common, uncommon
TME.SPECTRAL_MODERATE   rare, very rare
TME.SPECTRAL_LOUD       very rare, legendary
```

A family doesn't need all three strengths, but the strength it has must match its `rarities`. Always list `rarities` explicitly.

The built-in families. The placeholder families are disabled (`weight: 0`) until they're reworked to the rules above:

| Family         | QUIET | MODERATE | LOUD | Status   |
|----------------|:-----:|:--------:|:----:|----------|
| `SPECTRAL`     |   ✓   |    ✓     |  ✓   | disabled |
| `INFERNAL`     |   ✓   |    ✓     |  ✓   | disabled |
| `BLOODBOUND`   |   ✓   |    ✓     |  ✓   | disabled |
| `GILDED`       |   ✓   |    ✓     |  ✓   | disabled |
| `TENTACLED`    |   ✓   |    ✓     |  ✓   | active   |
| `FOREST_WISPS` |   ✓   |    ✓     |  ✓   | active   |

### Theme Art

Art made for a theme lives in `apps/core/public/backgrounds/themes/<family>/` and is referenced through `{backgroundPath}`, which works for the background and the top and bottom edges alike:

```json
"bottom": { "image": ["{backgroundPath}/themes/tentacled/tentacledBottom.9x16.png"] }
```

The prompts that made it are in `tools/comfy/themes/theme-art.json`, so it can be regenerated or extended later. A theme whose art only makes sense on some items narrows itself with `whitelistedBy`: the `TENTACLED` family shows a weapon grip swallowed by tentacles, so it only rolls on `WEAPON` items. `FOREST_WISPS` (mossy roots, ferns and vines holding glowing wisps) fits anything, so it has no whitelist.

### Themes Never Change Colours

Random items always keep their rarity's colours (accent and metal), so a card's colour always tells its rarity at a glance. Themes can't set `colors`; the schema rejects them.

Hand-made items, such as uniques and relics of past characters, are the only items that set their own colours. That freedom is what sets them apart from random items.

Themes set their mood through everything else: the art, edges, smoke and ember colours, the gleam and the name.

---

## Making a New Theme

The steps below are how `TENTACLED` was made. It is the reference theme: when in doubt, copy its structure (`tme.themes.json`), its art set (`apps/core/public/backgrounds/themes/tentacled/`) and its prompts (`tools/comfy/themes/theme-art.json`).

### 1. Pin Down the Idea

Write the theme as one concrete image, not a mood: "a magic weapon whose grip has been swallowed by living black slime tentacles" works, "dark and creepy" doesn't. The image decides:

- **Which items it fits.** If the idea only makes sense on some items, narrow it with `whitelistedBy` (Tentacled: `WEAPON`).
- **The palette.** Two or three colours plus an accent that reads on the dark card. A black subject needs a coloured sheen, or it disappears: Tentacled is near-black slime with violet and acid-green highlights, and the violet matches the `BLACK` embers' glow.
- **The family name**, one word that becomes the identifier: `TME.TENTACLED_QUIET`.

### 2. Plan the Art Set

A full theme needs six images, two of every piece, so cards with the same theme rarely look alike:

| Piece       | Count | Format                         | Tentacled                                                 |
|-------------|:-----:|--------------------------------|-----------------------------------------------------------|
| Background  |   2   | 2:3 jpg                        | a sword swallowed by tentacles; an abyss of tentacles     |
| Bottom edge |   2   | 9:16 transparent png           | two tentacles twisted like a grip; one coiled tentacle    |
| Top edge    |   2   | 9:16 transparent png           | three dripping tentacles; a hook and a loop               |

Vary the composition between the two images of a piece (one subject against two, a spiral against hooks), not only the seed.

Use big 9:16 edges at every strength. A small edge, such as a 1:1 knot padded to a strip, looks lost and ugly on the card. Edges are always dimmed behind the text, so a big one doesn't hurt readability.

Don't add header decos or corners for a theme. Custom tentacle corners and a tentacle header deco were tried and looked bad next to the card's frame. Leave both on `AUTO` so the frame stays consistent across cards.

### 3. Generate the Art

Follow [Theme art](../tools/comfy/README.md#theme-art) in the ComfyUI README. In short:

1. Add every image's entry to `tools/comfy/themes/theme-art.json` first.
2. Generate **one background first** and review it. It is the style anchor: every edge uses it as its `styleReference`, so edges are painted in the same brushwork.
3. Generate the edges and the second background one at a time, reviewing each result before the next run.
4. A full art set costs about six partner runs at 1K, plus a retry or two for results with obvious flaws.

### 4. Write the Three Strengths

Lay out the pools by the [rarity rules](#the-higher-the-rarity-the-more-a-theme-changes). Tentacled's, for reference:

| Strength     | Background        | Bottom edge | Top edge | Effects                                                       |
|--------------|-------------------|:-----------:|:--------:|---------------------------------------------------------------|
| **QUIET**    | 1 in 3            |   2 in 3    |  1 in 3  | none                                                          |
| **MODERATE** | 2 in 3, `PARTIAL` |   always    |  1 in 2  | `BLACK` smoke 1 in 2                                          |
| **LOUD**     | always, `WOBBLE`  |   always    |  always  | `BLACK` embers, `BLACK` or `BLACK_FULL` smoke, strong tilt 1 in 2 |

The escalation is what makes a theme feel right. Higher rarities show more of the theme at once, so the card gets busier and messier the rarer it is, while a common card usually shows a piece or two.

Names: seven to nine patterns per strength, all themed, no `null`. The stronger strengths reuse a few of the weaker names and add grander ones (Tentacled QUIET: "Slimy", "Squirming"; LOUD: "Devouring", "Kraken-Hilted", "{adjective} {base} of a Thousand Arms").

Descriptions: optional. If a theme has them, the stronger strengths describe more boldly ("Faintly damp" on QUIET, "Something stirs beneath the surface" on LOUD) and may add a `null` or two on QUIET so not every item is described.

Weigh smoke toward the plain `BLACK`/`WHITE` style on LOUD: `_FULL` smoke drifts over the whole card and hides the edges.

### 5. Add Stories and Check the Cards

Add a story per strength to `packages/ui/src/components/item/stories/themes/Themes.stories.tsx` (`themedWeaponFixture("TME.<FAMILY>_<STRENGTH>", <rarity>)`), then look at every strength in Storybook. Every reload rolls the pools again, so reload a few times per story. Check that:

- every image request returns 200. A 404 on a `*.top.png` or `*.bottom.png` means an edge pool missed with `null` instead of `"NONE"`
- the modifier text reads cleanly over the art at every strength, including a QUIET card without a background
- the edges look painted into the background, not pasted on top. Outlined, glossy "sticker" edges mean the edge was made without the background as its `styleReference`
- a QUIET card looks calm next to an untouched card of its rarity, and a LOUD card looks like a spectacle

Finally run the library tests (`shippedPacks.test.ts` validates every shipped theme) and biome on the pack.

