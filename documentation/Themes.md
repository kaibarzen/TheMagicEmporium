# Themes

A reference for writing item themes. What a theme is, how the forge applies it, and the conventions every theme should follow.

---

## What a Theme Is

A theme is a hand-picked look for a card: background art, effects, decoration and optionally a new name. The forge rolls a theme onto random items, so two items with the same modifiers can still look different.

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
	"name": ["{rarity} Infernal {base}", "{rarity} {adjective} {base} of Cinders", null],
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

---

## Conventions

### The Higher the Rarity, the More a Theme Changes

Every rarity can roll a theme, but how much a theme changes scales with rarity. Low rarities see themes often, but only quiet ones. A legendary item should be a spectacle.

Themes come in three strengths. Each strength covers two neighbouring rarities, and very rare sits in two of them: a very rare item rolls either a moderate or a loud theme.

| Strength     | Rarities             | What the theme may change                                                                                                                                       |
|--------------|----------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **QUIET**    | Common, Uncommon     | Name, top and bottom edge images, header deco, corners                                                                                                          |
| **MODERATE** | Rare, Very Rare      | Everything above, plus a background image, `LIGHT` / `PARTIAL` blur, bottom smoke (`WHITE`, `BLACK`), `SWEEP` gleam, `MILD` sparkles                             |
| **LOUD**     | Very Rare, Legendary | Everything above, plus loud effects, and several of them at once: embers, full smoke, `HOLO`, `PARALLAX`, `WOBBLE`, `GLITCH`, `SHATTERED`, strong tilt |

How often an item rolls a theme at all is set per forge template (`appearance.theme`).

#### Judge the Excitement, Not the Field

The table lists where each kind of change *usually* belongs. What actually counts is how exciting the change looks. A lower strength may use a field from a higher one when the result stays dull:

- An **iron** theme on a common item can swap in a plain, dark iron background. It's a background image, but a boring one, so it stays QUIET.
- A plain stone or wood background works the same way for QUIET themes, as long as the art is muted and doesn't draw the eye.

It never goes the other way: a striking background, colourful embers or stacked effects stay at their strength or above, however few fields they touch. When in doubt, ask whether the card would look out of place next to other cards of its rarity.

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

The built-in families:

| Family       | QUIET | MODERATE | LOUD |
|--------------|:-----:|:--------:|:----:|
| `SPECTRAL`   |   ✓   |    ✓     |  ✓   |
| `INFERNAL`   |   ✓   |    ✓     |  ✓   |
| `BLOODBOUND` |   ✓   |    ✓     |  ✓   |
| `GILDED`     |   ✓   |    ✓     |  ✓   |

### Themes Never Change Colours

Random items always keep their rarity's colours (accent and metal), so a card's colour always tells its rarity at a glance. Themes can't set `colors`; the schema rejects them.

Hand-made items, such as uniques and relics of past characters, are the only items that set their own colours. That freedom is what sets them apart from random items.

Themes set their mood through everything else: the art, edges, smoke and ember colours, the gleam and the name.
