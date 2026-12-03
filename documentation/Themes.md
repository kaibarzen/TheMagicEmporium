# Themes

A reference for writing item themes. What a theme is, how the forge applies it, and the conventions every theme should follow.

---

## What a Theme Is

A theme is a hand-picked look for a card: background art, effects, decoration and optionally a new name and description. The forge rolls a theme onto random items, so two items with the same modifiers can still look different.

Themes live in pack files under `themes`, next to `modifiers` and `templates`. The built-in ones are in `apps/core/public/packs/tme.themes.json`.

```json
{
	"identifier": "TME.WITCHFIRE_MODERATE",
	"application": {
		"weight": 1024,
		"rarities": ["rare", "veryRare"],
		"whitelistedBy": [],
		"blacklistedBy": []
	},
	"name": ["{rarity} Witchfire {base}", "{rarity} {adjective} {base} of the Pyre"],
	"description": ["It hums a low chant in a voice like crackling wood.", "Embers smoulder deep inside it and never quite go out."],
	"appearance": {
		"background": { "image": ["{backgroundPath}/themes/witchfire/witchfire.jpg"], "blur": ["PARTIAL"] },
		"effects": { "smoke": ["BLACK", null] }
	}
}
```

### How the Forge Applies a Theme

1. The forge template decides **how often** an item rolls a theme (`appearance.theme`, a 0–1 chance per template).
2. Among the themes whose `application` fits the item (its rarity and tags), the forge picks one by `weight`.
3. The theme's appearance is laid over the item's own. Fields the theme leaves out keep what the item already has, such as the background of its modifiers or `AUTO`. Every field the theme rolls replaces the item's value whole: a rolled edge or set of sprites never mixes with the one it replaces (an old `size` or `blur` doesn't leak through, image lists don't add up).
4. If the theme has `name` patterns, one of them names the item.
5. If the theme has `description`s, one of them describes the item.
6. The rolled look, name and description are stored on the item, along with the theme's identifier. Changing a theme later only affects items forged afterwards, so never rename or delete art a shipped theme points at: forged items keep its path.

Themes roll after modifiers, so tags a modifier adds through `applies` count for `whitelistedBy` and `blacklistedBy`.

Artifacts are never themed. They carry a preset look of their own (see [Artifacts](Artifacts.md)), so `rarities` cannot name `artifact`, and a theme with empty `rarities` still never applies to one.

### Pools

Every appearance value is a list, and the forge picks one entry at random. A `null` entry leaves the field as it is. `"smoke": ["BLACK", null]` means "black smoke half the time, otherwise whatever the item already had". Repeat an entry to make it more likely.

A pool entry can be a whole object where the field takes one: every entry of a `sprites` pool is a complete set of sprites (motion, images, size, amount), and `"NONE"` turns them off. `{backgroundPath}` works in every string inside such an object.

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

Themes only set the description, never the lore: a theme rolls onto many items, and lore belongs to one. Follow the [description rules](ItemText.md#description) and write them as described in [Descriptions Are Vivid, Not Backstory](#descriptions-are-vivid-not-backstory).

---

## Conventions

### The Higher the Rarity, the More a Theme Changes

Every rarity can roll a theme, but how much a theme changes scales with rarity. Two rules decide it:

1. **Cool effects stay very rare and legendary.** Embers, full smoke, `HOLO`, `PARALLAX`, `WOBBLE`, `GLITCH`, `SHATTERED` and strong tilt only appear in LOUD themes.
2. **Lower rarities get a chance, higher rarities get a guarantee.** Art (background and one edge) can roll at every strength. A QUIET theme makes each piece a chance, so most common cards get one or two changes. A lucky one gets several at once, which is fine: it's rare, and that makes it a nice find. The higher the strength, the more of the pieces are guaranteed, until a LOUD theme always stacks all of them.

Themes come in three strengths. Each strength covers two neighbouring rarities, and very rare sits in two of them: a very rare item rolls either a moderate or a loud theme.

| Strength     | Rarities             | Art (name, background, edges)                                        | Effects                                                                                                        |
|--------------|----------------------|----------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| **QUIET**    | Common, Uncommon     | Name guaranteed, every other piece a chance                          | None                                                                                                           |
| **MODERATE** | Rare, Very Rare      | Name and the theme's main piece guaranteed, the rest a good chance   | Mild ones, each a chance: `LIGHT` / `PARTIAL` blur, bottom smoke (`WHITE`, `BLACK`), `SWEEP` gleam, `MILD` sparkles, a few `MILD` sprites |
| **LOUD**     | Very Rare, Legendary | Everything guaranteed, all at once                                   | Loud ones, several at once: embers, full smoke, `HOLO`, `PARALLAX`, `WOBBLE`, `GLITCH`, `SHATTERED`, strong tilt, sprites at full strength |

How often an item rolls a theme at all is set per forge template (`appearance.theme`).

Make a piece a chance by padding its pool with `null` misses: the background keeps the item's own, and the card shows no edge. Two hits and four misses is a 1 in 3 chance.

```json
"background": {
	"image": ["{backgroundPath}/themes/tentacled/tentacled.jpg", "{backgroundPath}/themes/tentacled/tentacledAbyss.jpg", null, null, null, null],
	"edge": [
		{ "side": "TOP", "image": "{backgroundPath}/themes/tentacled/tentacledTop.9x16.png" },
		{ "side": "BOTTOM", "image": "{backgroundPath}/themes/tentacled/tentacledBottom.9x16.png" },
		null
	]
}
```

#### One Edge at a Time

A themed card shows art along its top edge or its bottom edge, never both: two big edges and a background were too cluttered. So themes have no `top` and `bottom` pools, only one `edge` pool, and each entry names its `side`. Picking an edge shows it on its side and turns the other side off. That also stops `AUTO` from adding a `*.top.png` or `*.bottom.png` from the background on the other side.

- `null` is a miss and turns both edges off. Unlike in other pools, it doesn't keep the item's own edges: those would be `AUTO`, which could show a background's `*.top.png` and `*.bottom.png` at once.
- To keep the item's own edges, leave the `edge` pool out.
- An entry may set its own `blur` (`"AUTO"`, `"LIGHT"`, `"MEDIUM"`, `"NONE"`).

Put every top and bottom image of the family into the one pool, so either side can roll at every strength.

Give every piece of art at least two images, so two cards with the same theme rarely look alike.

#### Sprites or Embers, Not Both

Two layers of things moving over the text are too busy (Infested's crawling spiders under rising specks). Nothing in the card stops it: every effect a theme rolls is shown, so keeping a card calm is the theme's job. Pools roll independently, so a theme with sprites leaves `embers` out entirely; padding both pools with `null` still lets some cards roll both. Infested LOUD always crawls with spiders and has no embers.

Smoke and sparkles can stay next to sprites: smoke is a haze behind the text and sparkles are faint twinkles, so neither competes with sprites.

#### Every Strength Frames the Icon

`icon.frame` is a square image laid over the item's icon on the pull cards, art around the borders with a clear centre. It is how a player tells a themed item apart before opening it, so it is **guaranteed at every strength**: never pad its pool with `null`. Every theme family needs **at least two frames**, shared by all its strengths, so two themed items rarely carry the same one. Give them different compositions, never symmetrical, painted as rough as the item icons they sit on, not as detailed as the background art. Follow [Recipe for icon frames](../tools/comfy/README.md#recipe-for-icon-frames) to get them right on the first run.

```json
"icon": {
	"frame": [
		"{backgroundPath}/themes/tentacled/tentacledFrame.png",
		"{backgroundPath}/themes/tentacled/tentacledFrameWrap.png",
		"{backgroundPath}/themes/tentacled/tentacledFrameCurl.png"
	]
}
```

#### Sprites Belong to the Theme

`effects.sprites` sends small painted things over the card: the theme's own creatures or bits, such as Infested's spiders crawling along the border. They are what makes a theme's motion its own, where embers and smoke look alike on every theme, so give a theme sprites whenever it has something that could move.

```json
"sprites": [
	{
		"motion": "CRAWL",
		"images": [
			"{backgroundPath}/themes/infested/infestedSpider1.png",
			"{backgroundPath}/themes/infested/infestedSpider2.png",
			"{backgroundPath}/themes/infested/infestedSpider3.png",
			"{backgroundPath}/themes/infested/infestedSpider4.png"
		],
		"size": "SMALL",
		"amount": "STRONG"
	},
	null
]
```

- **`motion`** picks how they move. Pick the one the real thing would do:

  | Motion | How it moves | Fits |
  |---|---|---|
  | `CRAWL` | walks along the inside of the border in fits and starts | spiders, beetles, ants |
  | `FALL` | flutters down from the top, swaying and tumbling | petals, leaves, ash, snow |
  | `RISE` | floats up from the bottom, upright | bubbles, souls |
  | `WANDER` | winds over the whole card, fading in and out | fireflies, moths, motes |
  | `SWIM` | glides slowly over the whole card on long, gentle curves, fading in and out | fish, whales, eels |
  | `DRIP` | swells on the top border, then falls faster and faster and fades | blood, honey, syrup, slime |
  | `SPROUT` | pops out of the border, stays a while, shrinks away | toadstools, buds, frost crystals, eyes |
  | `GUST` | blows across from left to right in gusts, tumbling | sand, ash, cinders, leaves |
  | `BUZZ` | hovers, darts a short hop, hovers again | bees, flies, gnats |
  | `ORBIT` | circles the header art on a tilted ring, passing behind and in front of it | sigils, wisps, coins |

  `ORBIT` needs header art: a card without any shows no sprites. Its amount doesn't grow with the card, since the header art is the same size on every card.
- **`images`**: all four sprites of the theme's sprite sheet, so they don't look cloned. Every sprite is painted facing up: `CRAWL`, `WANDER`, `SWIM`, `BUZZ` and `ORBIT` turn it to face where it goes, `SPROUT` points it away from the border it grows out of (so paint its base at the bottom), and `DRIP` keeps it upright (so paint a drop with its tip up).
- **`flap`** (`WINGS` or `COIN`, default `NONE`) squashes the sprite across its width as it moves. `WINGS` beats quickly, for butterflies and moths seen from above. `COIN` turns it over slowly, showing its back mirrored, for coins, leaves or cards. It works with every motion.
- **`size`** (`TINY` to `LARGE`, default `SMALL`) is a range, and every sprite rolls its own size in it, mostly toward the small end. A few big ones among many small ones comes for free.
- **`amount`** (`MILD` to `EXTREME`, default `MEDIUM`) grows with the card like the sparkles.
- Sprites are an effect, so they follow the rarity rules: none on QUIET, a chance of `MILD` ones on MODERATE, and on LOUD guaranteed, in place of embers (see [Sprites or Embers, Not Both](#sprites-or-embers-not-both)). They sit above the text, so keep MODERATE's to `TINY` or `SMALL`.

Make the sprites with the [sprite sheet recipe](../tools/comfy/README.md#recipe-for-sprite-sheets): one run paints all four. How sprites are built, and how to add a motion, is in [Card Effects](CardEffects.md#sprites).

Leave `header.deco` and `corners` out of themes. They belong to the card's frame, which stays the same on every card. Custom ones were tried and clashed with it.

#### Names Are Always Themed

A themed item always gets a themed name: leave `null` out of `name`. The look and the default name side by side read as a mismatch.

### Descriptions Are Vivid, Not Backstory

Only one description rolls, so each one has to tell the player what is going on by itself. A line like "Faintly damp." is accurate but forgettable. Good descriptions name something concrete the item is made of or carries, then show what it does.

#### Two Kinds of Line

**Pure description**, at least half of every pool. What the item is and does right now, with no past at all:

1. **Material.** What the item is made of or what lives in it, concretely: squid skin, a knot of tentacle, a wisp, moss.
2. **Behavior.** What that does, something you can see, feel, smell or hear, with an unsettling or wondrous twist.

**Mild origin**, at most half of every pool. One hint at where the material came from or where the item has been, then the behavior:

- Keep the hint small and generic: "cut from a squid's arm", "dug out of a fairy ring", "pulled from the roots of a fallen oak".
- Any random copy of the item could have that origin. An origin is never a whole tale with a cast and a plot; that is [lore](ItemText.md#lore).

| | Line |
|---|---|
| Good, pure | "The grip is three octopus arms braided together. They clench when anyone else reaches for it." |
| Good, pure | "Moss grows on it in the shapes of names. They are the names of people who went missing in the woods." |
| Good, mild origin | "It was dug out of a fairy ring. Mushrooms push up wherever it is left overnight." |
| Bad, a label | "Half of it is living tentacle." (says what it is without showing it) |
| Bad, flat | "Faintly damp to the touch." (true, but nothing to picture) |
| Bad, a tale | "A woodcutter traded his name for it at a crossroads of lights." (a story about one item, that's lore) |

When the theme changes what the item is made of, the material is what makes that clear. Show it ("The pommel is a knot of tentacle tied off with wire") and the player gets it without being told.

#### Don't Overdo It

- **Not every line is a climax.** Most lines are a strange, quiet detail ("Moths gather on it at dusk and leave at dawn."). Save the big, grim lines for a few per pool, mostly on LOUD.
- **One idea per line.** Two short sentences at most. If a line needs a third sentence to land, it is trying to be lore.
- **Count the origins.** Before you finish a pool, tally the mild-origin lines. More than half means rewrite some as pure description.

#### Plan an Arc Across the Strengths

Before writing, decide what each strength shows. It escalates, the same way the art does:

| Family | QUIET | MODERATE | LOUD |
|---|---|---|---|
| Tentacled | Only the grip is flesh, and it barely moves | The flesh is winning over the metal | More creature than weapon, and the rest of the creature wants it back |
| Forest Wisps | The forest has started reclaiming it: moss, roots, one faint light | Wisps live in it, and they were once lost travelers | Fey-haunted, and the whole forest reaches for it |
| Witchfire | Soot, warmth and the smell of a pyre, one faint sigil | The ash and sigils of burned witches and mages are in it, and they still stir | The fire never went out, and the burned want the ones who lit it |
| Iron | Plain crude iron, heavy, rusty and still marked by the hammer | Cold iron of folklore: the forge, the fey and the dead still feel it | (none) |
| Bloodbath | Stains that won't wash out, the smell of copper, a drop or two | Soaked through, fresh blood over old, never dry | It bleeds without end, and blood pools and floods wherever it rests |
| Hoard | Gold leaf, a fused coin, the smell of old money | It lay in a dragon's hoard: gold creeps over it, coins cling to it, and everyone covets it | The dragon wants it back: scales grow on it, gold pours from it, and something huge is searching |
| Honeycomb | A glaze of honey that never dries, a curl of wax, one bee that keeps coming back | Comb grows on it and a colony lives in it, droning with its owner's mood | It is a hive: a queen sleeps inside, honey pours out, and the swarm treats its owner as one of its own |
| Forest Floor | A cushion of moss, a toadstool that grows back, dew and the smell of damp earth | A little patch of forest floor grows on it, and it brings deep, restful sleep | It is the forest floor: moss spreads around it, animals bed down near it, and a drowsy green quiet follows it |
| Popsicle | Pastel frost that never melts, a sweet smell, a drop of syrup that comes back | Broad stripes of pastel ice grow over it, it drips without end and keeps its owner cool | It is a giant ice pop: pastel melt pools around it and an endless summer night follows it |
| Ivory Desert | Sand that trickles from its seams, a chip of sun-warmed ivory stone, a shadow shaped like a tower | Blocky ivory stone grows over it like a tower wall, sand pours from it and empty halls echo inside it | It is a piece of the last tower: dunes gather around it and a lone tower waits on every horizon |
| Midnight Flower | One glowing bud, a dusting of silver pollen, and it always looks as if it lay in shade | Glowing irises bloom out of it, vines wrap it and it drinks the light: around it, it is always midnight | It is more garden than item: night falls wherever it rests, stars come out above it and silver pollen falls like snow |
| Infested | A tiny sigil-marked spider that keeps coming back, silk that gathers overnight, something skittering just out of sight | Moonlight silk wraps it, glowing egg sacs nest in it and a brood of sigil-marked spiders pours out when it moves | It is a nest: webs spin themselves around it, the sigils spell a shifting word and a brood mother sleeps inside |
| Pocket Sea | A film of seawater that never dries, the smell of salt and one tiny fish that keeps coming back | A thick layer of living sea wraps it: swarms of fish dart through it and a whale calf sings in it at night | It carries a small, bright ocean: a full-grown whale swims in it, a whirlpool opens when it is drawn and the tide follows its owner |
| Bubblegum | Streaks and swirls of pink and white bubblegum, a sugary smell, a tiny bubble that blows itself | Most of it is pink-and-white gum: it stretches and springs back, blows bubbles with stars inside and a candy-floss cloud rests on it | It is made entirely of bubblegum and brings its own candy sky: clouds follow its owner and star-filled bubbles stream from it |

Pick two or three directions for the family first, write a sample line for each, and choose the arc from those. Mixing two directions often works best: Forest Wisps combines "reclaimed by the forest" with "lost souls".

#### Rules

- **Fit every base the theme can roll on.** A weapon-only theme can name the grip, handle, pommel or steel, which every weapon has, but never the blade. A theme for any base describes what grows on or lives in the item, never its parts.
- **Every line is different.** Vary the material and the opening words. Ten lines that all start with "The grip is..." read like one line said ten times.
- **No names.** People stay unnamed and in the background ("a traveler", "a lost child"). A named person or place fits only one item.
- **Flavor, not rules.** The behavior may have a mild feel ("has to be pried loose, sucker by sucker") but nothing quantifiable and nothing that affects anyone besides the item and its wielder.
- **Go as dark as the family wants.** Tentacled is body horror; Forest Wisps is eerie folklore; Witchfire is a grim, vengeful witch hunt; Iron is plain and earthy, a village smithy with a little folklore; Bloodbath is the wet, sticky aftermath of a slaughter; Hoard is glittering greed with a dragon's menace behind it; Honeycomb is warm, sticky and droning, a hive's sweetness with a swarm's quiet menace; Forest Floor is the one gentle family, a sunlit, restful patch of moss with no menace at all, kept apart from Forest Wisps' eerie night woods by its daylight and calm; Popsicle is cool, sweet and light-hearted, a pastel summer night whose only bite is a brain freeze. Ivory Desert is vast, silent and sun-bleached, the awe of empty monuments on red mesas: lonely rather than menacing, with heat, sand and echoes in place of a threat. Midnight Flower is still, luminous wonder, a garden at midnight that nobody else is awake to see: lovely, with one faint uncanny note in how the item drinks the light around it, and kept apart from Forest Wisps by having no ghosts or lost souls, from Forest Floor by its night and glow, and from Popsicle by its deep, quiet calm. Infested is skittering, whispering arcane creepiness, a moonlit lair of black spiders with glowing sigils on their backs: unsettling and strange rather than gory, kept apart from Tentacled's body horror by its dry silk and many small legs, and from Witchfire by being a living brood, not a curse. Pocket Sea is bright, playful wonder, a sunlit sea that wraps the item in clear water full of swarming fish and tiny singing whales: no menace at all, kept apart from Tentacled's dark deep by its sunlit shallows and gentle creatures, and from Forest Floor by its sparkle and motion where Forest Floor is still and drowsy. Bubblegum is sweet, soft and silly, the item itself turned into stretchy pink-and-white bubblegum under a lavender candy sky of cotton-candy clouds: no menace at all, kept apart from Popsicle's cool pastel ice by being warm, chewy and airy, and from Pocket Sea by its sky and sugar where Pocket Sea is water. Keep each family's tone distinct, so two themes never read alike.

Pool size: nine or ten lines per strength. QUIET adds one `null`, so now and then a common item has no description.

### One Theme per Strength

When a theme should exist at several strengths, write one theme per strength instead of one theme that changes with rarity. The JSON repeats a little, but every theme stays flat and easy to read.

The stronger versions of a theme keep its wording and art and add to them.

### Identifiers Follow `SOURCE.FAMILY_STRENGTH`

A theme's identifier is its family followed by its strength, so it's obvious which themes are the same idea at different strengths:

```
TME.WITCHFIRE_QUIET      common, uncommon
TME.WITCHFIRE_MODERATE   rare, very rare
TME.WITCHFIRE_LOUD       very rare, legendary
```

A family doesn't need all three strengths, but the strength it has must match its `rarities`. Always list `rarities` explicitly.

A plain family may stop short of the top: it can leave out a strength and drop the upper rarity of its highest one. `IRON` is a basic material theme that has no place on very rare or legendary items, so it has no LOUD and its MODERATE is rare only. A strength never gains a rarity it doesn't cover.

The built-in families:

| Family            | QUIET | MODERATE | LOUD | Status   |
|-------------------|:-----:|:--------:|:----:|----------|
| `TENTACLED`       |   ✓   |    ✓     |  ✓   | active   |
| `FOREST_WISPS`    |   ✓   |    ✓     |  ✓   | active   |
| `WITCHFIRE`       |   ✓   |    ✓     |  ✓   | active   |
| `IRON`            |   ✓   | rare only |      | active   |
| `BLOODBATH`       |   ✓   |    ✓     |  ✓   | active   |
| `HOARD`           |   ✓   |    ✓     |  ✓   | active   |
| `HONEYCOMB`       |   ✓   |    ✓     |  ✓   | active   |
| `FOREST_FLOOR`    |   ✓   |    ✓     |  ✓   | active   |
| `POPSICLE`        |   ✓   |    ✓     |  ✓   | active   |
| `IVORY_DESERT`    |   ✓   |    ✓     |  ✓   | active   |
| `MIDNIGHT_FLOWER` |   ✓   |    ✓     |  ✓   | active   |
| `INFESTED`        |   ✓   |    ✓     |  ✓   | active   |
| `POCKET_SEA`      |   ✓   |    ✓     |  ✓   | active   |
| `BUBBLEGUM`       |   ✓   |    ✓     |  ✓   | active   |

### Theme Art

Art made for a theme lives in `apps/core/public/backgrounds/themes/<family>/` and is referenced through `{backgroundPath}`, which works for the background and the edges alike:

```json
"edge": [{ "side": "BOTTOM", "image": "{backgroundPath}/themes/tentacled/tentacledBottom.9x16.png" }]
```

The prompts that made it are in `tools/comfy/themes/theme-art.json`, so it can be regenerated or extended later. A theme whose art only makes sense on some items narrows itself with `whitelistedBy`: the `TENTACLED` family shows a weapon grip swallowed by tentacles, so it only rolls on `WEAPON` items. `FOREST_WISPS` (mossy roots, ferns and vines holding glowing wisps) fits anything, so it has no whitelist. Neither has `WITCHFIRE` (a charred pyre stake, scorched rope and swirling coral flames under an indigo night sky). A theme that fits all but a few items leaves them out with `blacklistedBy` instead: `IRON` (crude bars, chains, tongs and an anvil) makes the item out of iron, which suits weapons, armor and trinkets but not clothes, so it blacklists `ARMOR_CLOTHES`. `BLOODBATH` (pools of blood and blood-drenched gear: a helmet hanging from a chain, a tabard and helmet on a post, a gauntlet reaching up) soaks gear in blood: it is meant for everything but weapons, so it blacklists `WEAPON` and rolls on armor, clothes and accessories. `HOARD` (a dragon's lair of gold: a gold chain with a ruby amulet, a coin heap with a tipped goblet, a dragon claw clutching a ruby) buries the item in treasure, which suits anything, so it has no whitelist or blacklist. Neither has `HONEYCOMB` (a wild hive of comb and running honey: flat sheets of comb hanging from the top, a heap of broken comb slabs at the bottom), since honey and wax can grow over anything. Nor has `FOREST_FLOOR` (a calm, sunlit forest floor: moss cushions, red toadstools, ferns, shelf fungi on a mossy branch, a snail on a mossy stone), since moss grows on anything. Nor has `POPSICLE` (giant pastel ice pops in broad white, sky-blue and pink stripes, melting on a dusky night): frost and ice cover anything. Every Popsicle image shows one giant ice pop, two at most with the second one small, so the cards stay uncluttered. Nor has `IVORY_DESERT` (brutalist towers and aqueducts of stark ivory stone on burnt-orange mesas and ochre dunes under a slate dusk sky, after the palette of a desert style study): sand and sun-bleached stone suit anything. Its edges and frames are largely ivory, so they are all painted on the green backdrop. Nor has `MIDNIGHT_FLOWER` (twisting vines and glowing iris-like flowers in a light-drinking indigo night, shedding silver pollen, after the mood of a painting of glowing irises): flowers can grow out of anything. Its art shows only plants, never an item, and its edges and frames stay on the white backdrop, since a green backdrop would key out the sage-green vines. Nor has `INFESTED` (black spiders of every size with glowing violet sigils on their backs, crawling over white moonlight cobwebs in a deep purple gloom): spiders can move into anything. Its edges and frames are painted on the green backdrop, since Recraft would cut the white webs away with a white one. Nor has `POCKET_SEA` (a bright turquoise sea full of translucent whales with coral-gold shimmer and swarms of tiny white fish, and a whirlpool seen from above, after the mood of a painting of sky-whales over a sea): water can wrap anything. Its fish are always painted as clumped swarms, never a single stream. Its edges and frames are painted on the green backdrop to keep their white foam, and its edges show a close-up swell and coral, never the background's whales. It has bottom edges only: waves overhanging the top border never fitted the cards. Nor has `BUBBLEGUM` (swirled pink-and-white bubblegum and puffy cotton-candy clouds in a lavender twilight sky, with bubbles that each hold a tiny star): gum sticks to anything. Its backgrounds show the clouds and bubbles, so its edges never repeat them: they are close-up gum, a slab dripping strands, a popped bubble's skin, a heap of gumballs and a wad pulled into taffy strings. Its gum is largely white, so its edges and frames are painted on the green backdrop. Its sprites are pink gum bubbles with a star inside, floating up with `RISE`.

### Themes Never Change Colours

Random items always keep their rarity's colours (accent and metal), so a card's colour always tells its rarity at a glance. Themes can't set `colors`; the schema rejects them.

Hand-made items, such as uniques and relics of past characters, are the only items that set their own colours. That freedom is what sets them apart from random items.

That includes colour cycles: give `accent` or `metal` a list of two or more colours instead of one, and it loops slowly through them, blending from each into the next and from the last back into the first (`"colors": { "accent": ["#ff1a1a", "#7a0000"], "metal": ["#ff1a1a", "#7a0000"] }`). Accent and metal change in step; the metal is tempered toward grey. Keep every colour light enough to read on the card's dark backdrop. Cycles are colours, not effects, so only hand-made items can wear them. The Colors stories hold ready-made palettes (rainbow, opal, ember, aurora, frost, blood and more) to copy from.

Themes set their mood through everything else: the art, edges, smoke and ember colours, the gleam and the name.

---

## Making a New Theme

The steps below are how `TENTACLED` was made. It is the reference theme: when in doubt, copy its structure (`tme.themes.json`), its art set (`apps/core/public/backgrounds/themes/tentacled/`) and its prompts (`tools/comfy/themes/theme-art.json`).

### 1. Pin Down the Idea

Write the theme as one concrete image, not a mood: "a magic weapon whose grip has been swallowed by living black slime tentacles" works, "dark and creepy" doesn't. The image decides:

- **Which items it fits.** If the idea only makes sense on some items, narrow it with `whitelistedBy` (Tentacled: `WEAPON`).
- **The palette.** Two or three colours plus an accent that reads on the dark card. A black subject needs a coloured sheen, or it disappears: Tentacled is near-black slime with violet and acid-green highlights, and the violet matches the `BLACK` embers' glow.
- **The family name**, one word that becomes the identifier: `TME.TENTACLED_QUIET`.

#### Always Something Special

A theme dresses a magic item, so it is never just its plain, everyday subject. Every theme gets a magical, out-of-the-ordinary twist that makes the subject feel strange and wondrous: something no ordinary cellar, forest or desert has. Put the twist into the idea before the first background, in two places:

- **A magical element in the scene.** Glowing sigils, moonlight silk, light-drinking flowers, wisps, a fire that never goes out. One clear element is enough; it should be visible in every piece of art, not only in the descriptions.
- **A bold, non-naturalistic palette.** Pick colours that the real subject would never have, so the card reads as enchanted at a glance.

Infested shows the difference. Its first background painted the subject as it really is: brown spiders on dusty grey cobwebs in an olive gloom. It was well made but ordinary. The approved one made the spiders jet-black with glowing violet sigils on their backs, spun the webs from stark white moonlight silk and set them in a deep purple gloom. The subject stayed the same; the twist made it a theme.

### 2. Plan the Art Set

A full theme needs at least eight images: two of every card piece and at least two icon frames, so cards with the same theme rarely look alike:

| Piece       | Count | Format                         | Tentacled                                                 |
|-------------|:-----:|--------------------------------|-----------------------------------------------------------|
| Background  |   2   | 2:3 jpg                        | a sword swallowed by tentacles; an abyss of tentacles     |
| Bottom edge |   2   | 9:16 transparent png           | two tentacles twisted like a grip; one coiled tentacle    |
| Top edge    |   2   | 9:16 transparent png           | three dripping tentacles; a hook and a loop               |
| Icon frame  |  2+   | 1:1 transparent png            | one along the top; one down the side; one wrapping        |
| Sprites     |   4   | one 1:1 sheet, sliced          | (Infested: four spiders seen from above)                  |

Make both top and bottom edges even though a card only ever shows one of them: it keeps cards with the same theme varied.

Vary the composition between the two images of a piece (one subject against two, a spiral against hooks), not only the seed. Never make an edge or frame symmetrical: no mirrored pairs and no evenly spaced rows. Give the parts different sizes and lengths. Lopsided art looked much better on every card compared.

Use big 9:16 edges at every strength. A small edge, such as a 1:1 knot padded to a strip, looks lost and ugly on the card. Edges are always dimmed behind the text, so a big one doesn't hurt readability.

Don't add header decos or corners for a theme. Custom tentacle corners and a tentacle header deco were tried and looked bad next to the card's frame. Leave both on `AUTO` so the frame stays consistent across cards.

#### Edges Are Foreground, Not a Second Scene

An edge sits in front of the background, so paint it as something **right in front of the viewer**: nearer and much bigger than anything in the background art. It is never a second, smaller copy of the scene.

- **Never repeat the background's subject.** If the backgrounds show towers, an edge shows no tower. Stacked on the background, it reads as a duplicate standing in front of the original.
- **No whole buildings, landscapes, horizons or sky** in an edge. Those belong to the background's depth. An edge shows a close-up part of something, cut off by the border: a fragment, a texture, an overhang.
- **A top edge has to hang or overhang.** It is something that really comes down from above the viewer, attached to the top border (and usually a side border too, so it is held up): a ceiling, the underside of an arch, cloth, branches, roots, comb, tentacles. Never something that stands on the ground, moved to the top: it floats.
- **A bottom edge is close-up ground clutter** at a bigger scale than the background: rubble, a dune crest, roots, a heap of coins. Not a hill with a building on it.

Themes without a scene, such as Tentacled or Honeycomb, meet this on their own: tentacles and comb can come in from any border at any size. Themes with a landscape, such as Ivory Desert, need the rule. Its first edges were a tower on a mesa and a cliff with a facade: the tower stood exactly on top of the background's own tower, and the cliff floated in the sky. They were repainted as foreground: the underside of an archway the viewer stands under, a torn awning hanging from a beam across the top, and a broken column drum on a close-up dune crest. The toppled monolith half-buried in sand already worked: it is one huge close-up fragment, not a second scene.

### 3. Generate the Art

Follow [Theme art](../tools/comfy/README.md#theme-art) in the ComfyUI README. In short:

1. Generate **one background first**, then stop: show it together with the theme's description (idea, tone, palette, arc) and wait for consent before going any further. See [One Background, Then Consent](#one-background-then-consent).
2. Once the background is approved, add every other image's entry to `tools/comfy/themes/theme-art.json`. The approved background is the style anchor: every edge uses it as its `styleReference`, so edges are painted in the same brushwork.
3. Generate the edges and the second background one at a time, reviewing each result before the next run. `theme_art.py` lays each new edge over every background of its family; check that sheet, not only the cutout (see [Edges Are Foreground](#edges-are-foreground-not-a-second-scene)).
4. Generate at least two icon frames with the [icon frame recipe](../tools/comfy/README.md#recipe-for-icon-frames). They do **not** use the background as `styleReference`: they sit on the item icon at 130px, so they are painted in the icon style. Check each one's 130px preview before the next run.
5. If the theme has something that could move, generate one sprite sheet with the [sprite sheet recipe](../tools/comfy/README.md#recipe-for-sprite-sheets) and check its preview at card sizes.
6. A full art set costs about nine partner runs at 1K (ten with a sprite sheet), plus a retry or two for results with obvious flaws. One 1K run costs about 14 credits (Infested, 2026-12-01).

#### One Background, Then Consent

A weak background makes every edge after it weak, and redoing a whole set costs far more than redoing one image. So a new theme always starts with exactly one background and a written theme description, and nothing else is generated until that background is approved:

- **Make it fit the existing themes first.** Compare it side by side with the other themes' backgrounds (Honeycomb and Forest Floor are good references): the same big flat blocks of colour, chunky dry-brush strokes and simple shapes. A reference image from outside the project sets the mood and palette, never the rendering. Don't ask for more detail, and paint glow and light as flat strokes of light colour, not a soft airbrushed haze.
- **Show only the theme's own subject.** No weapons, armour or other items in the scene unless the theme is about them.
- **Iterate on the one background** until it is approved, rerunning the same entry. Revisions only touch that entry in `theme-art.json`.
- **Only after consent** add the remaining entries and generate the second background, the edges and the frames.

Midnight Flower took three runs to get here. The first painted irises around a sword in a finer, softer style. The second dropped the sword but its airbrushed glow and extra detail still didn't fit. The third was painted in flat, graphic gouache with the flowers growing at random spots along vines.

#### Credit Budget: 120 per Theme

Every partner run spends Comfy credits, so a new theme's art has a hard budget of **120 credits**, retries included.

- **Before the first run**, note the account's credit balance and what one run of each workflow costs, so the eight or more images plus retries can be planned against the budget. `comfy cloud status` shows the balance (`credit_balance_credits`). It updates a run or two late, so a single before-and-after reading can make a run look free. At about 14 credits per 1K run, 120 covers about eight runs, one short of a full set: plan to ask before the last frame or two.
- **Keep a running tally** after every run: what it cost and what is left of the 120.
- **Stop and ask before any run that would go past 120.** Say how much is spent, what is still missing and roughly how much more it needs. Never go over on your own, not even for a "last quick retry".
- **When the budget runs low, retry less.** Accept a result with small flaws that cropping or the card's dimming hides, and save the credits for images that are clearly wrong.

Reworking the art of an existing theme gets the same budget, counted separately from the original.

### 4. Write the Three Strengths

Lay out the pools by the [rarity rules](#the-higher-the-rarity-the-more-a-theme-changes). Tentacled's, for reference:

| Strength     | Background        | Edge (top or bottom) | Effects                                                       |
|--------------|-------------------|:--------------------:|---------------------------------------------------------------|
| **QUIET**    | 1 in 3            |        2 in 3        | none                                                          |
| **MODERATE** | 2 in 3, `PARTIAL` |        always        | `BLACK` smoke 1 in 2                                          |
| **LOUD**     | always, `WOBBLE`  |        always        | `BLACK` embers, `BLACK` or `BLACK_FULL` smoke, strong tilt 1 in 2 |

The edge pool holds all four edge images, two top and two bottom, every one equally likely; QUIET adds two `null`.

The escalation is what makes a theme feel right. Higher rarities show more of the theme at once, so the card gets busier the rarer it is, while a common card usually shows a piece or two. The edge doesn't escalate past one: the background and the effects do.

Names: seven to nine patterns per strength, all themed, no `null`. The stronger strengths reuse a few of the weaker names and add grander ones (Tentacled QUIET: "Slimy", "Squirming"; LOUD: "Devouring", "Kraken-Hilted", "{adjective} {base} of a Thousand Arms").

Descriptions: plan the arc first, then write nine or ten lines per strength following [Descriptions Are Vivid, Not Backstory](#descriptions-are-vivid-not-backstory), at most half of them with a mild origin. Tentacled QUIET: "The pommel is a knot of tentacle tied off with wire. It twitches in its sheath at night." LOUD: "It is a tentacle wearing a weapon like a shell. It breathes slowly and wetly, even when sheathed."

Weigh smoke toward the plain `BLACK`/`WHITE` style on LOUD: `_FULL` smoke drifts over the whole card and hides the edges.

### 5. Add Stories and Check the Cards

Add a story file for the family to `packages/ui/src/components/item/stories/themes/<Family>.stories.tsx`, copying an existing one (title `Themes/<Family>`). Its `Icons` story (the `Default` export) lays every icon frame the theme rolls over the icons of a few bases through `ThemeIcons`. Its `Quiet`, `Moderate` and `Loud` stories show each strength at common, rare and legendary through `ThemeLineup`, which applies the theme to two different bases side by side. Look at every story in Storybook. Every reload rolls the pools again, so reload a few times per story. Check that:

- every image request returns 200
- no card shows art along both its top and bottom edge
- no edge repeats a background's subject or floats in its sky. Check every edge against every background at once with `python3 tools/comfy/scripts/theme_art.py --sheet <family>`
- the modifier text reads cleanly over the art at every strength, including a QUIET card without a background
- the edges look painted into the background, not pasted on top. Outlined, glossy "sticker" edges mean the edge was made without the background as its `styleReference`
- a QUIET card looks calm next to an untouched card of its rarity, and a LOUD card looks like a spectacle

Finally run the library tests (`shippedPacks.test.ts` validates every shipped theme) and biome on the pack.

