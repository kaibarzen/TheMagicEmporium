# ComfyUI workflows

ComfyUI workflows used to generate The Magic Emporium's art: the painted backgrounds behind modifier tiers (`apps/core/public/backgrounds/`) and item icons. They replace the old Leonardo AI setup.

All workflows are in ComfyUI's **API format** (`*.api.json`) under [`workflows/`](workflows). Drag one onto the ComfyUI canvas to open it, or run it with `comfy run --workflow tools/comfy/workflows/<file>`.

```
tools/comfy/
├── workflows/   ComfyUI workflows (*.api.json)
├── styles/      style reference images, uploaded to ComfyUI's input folder
├── icons/       clean source icons, their render scripts, item-icons.json (every item icon's prompt)
│               and gacha-icons.json (every envelope's and wish's prompt)
├── themes/      theme-art.json (every theme background's, edge's and icon frame's prompt)
├── scripts/     item_icon.py: generate or repaint an item icon and its cutout (or envelope/wish art) in one command;
│               theme_art.py: generate a theme background, edge or icon frame from theme-art.json
└── out/         script output: previews, backups, filled-in workflows (git-ignored)
```

## Partner nodes only

Generation runs on **partner API nodes** (Nano Banana, Recraft, …) through the local ComfyUI. Keep the local side lightweight:

- No local checkpoints, diffusion models or LoRAs. Image generation always goes through a partner node.
- Small local helper models are fine, such as a background remover (BiRefNet `RemoveBackground`). For cutouts, prefer `RecraftRemoveBackgroundNode`, though: it gave much cleaner edges.
- Don't download large models or install heavy custom node packs to make a workflow run.
- Don't provision anything that costs money beyond the per-run partner credits: no Comfy Cloud runs, rented GPUs or other hosted compute. Run with `--where local`, since a stored API key otherwise makes comfy-cli send runs to Comfy Cloud.

If no partner node can do a job, ask before reaching for anything else.

## Workflows

| File | Output | What it does |
| --- | --- | --- |
| [`armor-background.api.json`](workflows/armor-background.api.json) | `output/tme/armor_*.png` | Generates a single 1:1 armor background from a text description, styled after the base style. |
| [`background-edge.api.json`](workflows/background-edge.api.json) | `output/tme/edge_*.png`, `output/tme/edge_cutout_*.png` | Paints one big, close-up subject growing out of the top or bottom edge of an item card (`appearance.background.top`/`bottom`), as a rough sketch on flat white, and also saves its transparent cutout. |
| [`sprite-sheet.api.json`](workflows/sprite-sheet.api.json) | `output/tme/sprites_*.png` | Paints four copies of one small subject in a 2×2 grid, seen from above and facing up, as rough icon-style sprites; `theme_art.py` keys them out and slices them (see [Recipe for sprite sheets](#recipe-for-sprite-sheets)). |
| [`modifier-icon.api.json`](workflows/modifier-icon.api.json) | `output/tme/modifier_*.png` | Repaints an existing modifier icon (linear, unique, …) in the base style, cut out to a transparent PNG. |
| [`item-icon.api.json`](workflows/item-icon.api.json) | `output/tme/icon_*.png`, `output/tme/icon_cutout_*.png` | Paints a new item icon on a coloured brush-burst background, as a rough, low-detail concept sketch, and also saves its transparent cutout. |
| [`item-repaint.api.json`](workflows/item-repaint.api.json) | `output/tme/repaint_*.png`, `output/tme/repaint_cutout_*.png` | Edits an existing item icon from a one-line instruction (new material, colours, a fixed part) while keeping its outline and composition, and also saves its transparent cutout. |
| [`item-recompose.api.json`](workflows/item-recompose.api.json) | `output/tme/recompose_*.png`, `output/tme/recompose_cutout_*.png` | Redraws an existing item icon in a new pose from a one-line `Pose:` (keeping its design, colours and background) so only its lower end leaves the image, at the bottom, and also saves its transparent cutout. |
| [`item-cutout.api.json`](workflows/item-cutout.api.json) | `output/tme/cutout_*.png` | Cuts an existing item image out of its painted background into a transparent PNG with Recraft Remove Background. |
| [`item-ink-dissolve.api.json`](workflows/item-ink-dissolve.api.json) | `output/tme/dissolve_*.png` | Repaints an existing item so the parts cut off by the image border dissolve into dry-brush strokes and splatter instead, then cuts it out to a transparent PNG. |
| [`weapon-icon.api.json`](workflows/weapon-icon.api.json) | `output/tme/weapon_*.png` | Generates a weapon icon from three weapon style references and cuts it out to a transparent PNG with Recraft Remove Background. |

### armor-background

1. **Style reference** loads `rough-brush.jpg`.
2. **Nano Banana 2.1** (`GeminiNanoBanana2V2`) generates the image at 1:1, 1K, medium thinking level.
3. **SaveImage** writes it to `output/tme/armor_*.png`.

For each new piece, edit these two lines of the prompt:

```
Description: A silhouette of a breastplate, 45 degree angle, close up
Use following color palette: mystical bright gold, mystic blood red background
```

Change the seed to get variations of the same prompt.

### background-edge

Edge images sit along the top or bottom of an item card, in front of the background art (`appearance.background.top` / `.bottom`). The card stretches them to its width (460px) at their own proportions and shows them whole, so the aspect ratio decides how far up the card the subject reaches.

1. **Style references** load the same three images as `item-icon` (`rough-brush.jpg`, `warhammer.jpg`, `greatsword.jpg`), with the same rough, low-detail style wording.
2. **Nano Banana 2.1** paints at **1K** (cheapest; every result stays under Recraft's 4096px limit, so there's no resize step) ONE subject in extreme close-up, growing out of the edge named in the `Edge:` line, on flat white. Only that edge may cut it; the other three borders stay clear.
3. **SaveImage** writes the painted image; **Recraft Remove Background** cuts it out and a second **SaveImage** writes the transparent PNG.

For each new edge, edit these lines of the prompt and the node's aspect ratio:

```
Edge: bottom
Subject: One single giant octopus tentacle, thick as a tree trunk at its base, rising up and curling over into a loose spiral near its tip, with rows of big round suckers along its inner side
Use following color palette: deep violet and magenta skin, pale pink suckers, a few dark indigo shadow strokes
```

Every example edge's prompt lines are kept in [`edges/background-edges.json`](edges/background-edges.json), keyed by its file name next to the stories: `edge`, `aspect`, `resolution`, `seed`, `subject`, `palette`, and `detail`, the subject-specific sentence of the moderate-detail block below (`null` for the base, low-detail prompt). A `postprocess` note records any manual fix made after generation. A `composition` field replaces the prompt's whole `Composition:` paragraph, for subjects that aren't one shape growing from the edge (the eyes swarm: densest along the edge, thinning out, every eye a bold solid shape so Recraft keeps it).

#### Theme art

Theme art (the backgrounds and edges a theme in `tme.themes.json` points at) lives in `apps/core/public/backgrounds/themes/<family>/`. Every image's prompt is kept in [`themes/theme-art.json`](themes/theme-art.json), keyed by file name, with the `file` it is saved to and the `workflow` that makes it. [`scripts/theme_art.py`](scripts/theme_art.py) runs one entry and writes its file, backing up the old one:

```sh
python3 tools/comfy/scripts/theme_art.py tentacledBottom.9x16            # rerun from theme-art.json
python3 tools/comfy/scripts/theme_art.py tentacledBottom.9x16 --seed 7   # same prompt, new variation
python3 tools/comfy/scripts/theme_art.py --sheet tentacled                 # every edge over every background, no run
```

Backgrounds (`armor-background`) use the `description`, `palette` and `aspect` (2:3, the size of the other backgrounds) lines. Edges (`background-edge`) use the same fields as `background-edges.json`, plus:

- **`styleReference`**: paint the edge in the brushwork of this image, normally the theme's own background. It replaces the two item icon references (rough-brush.jpg stays as the second one). Always set it for theme edges: with the item icons as references, edges come out as clean outlined stickers that don't match the loose background art behind them.
- **`style`**: a sentence added after the LOW-detail style block. The Tentacled edges ask to match the first reference's brushwork and to draw no outline, letting the shape's edge break up into dry-brush strokes while the body stays opaque for the cutout.
- **`crop`**: `{"height": N}` keeps only the top N pixels, to cut away a solid band the subject grew out of (see below). `{"top": N}` cuts N pixels off the top instead, for a top edge that hangs a little below the border. Both can be combined.
- **`backdrop`**: `"green"` paints the subject on flat chroma-key green and keys it out locally instead of with Recraft. Use it for subjects that are largely white: on the white backdrop, Recraft cuts their white parts away with it (the first `popsicleFrame` lost its whole milky-white stripe). Don't hand Recraft the green painting instead: it couldn't find the subject and returned an empty frame. A green-backdrop run spends no Recraft credits, and `--rekey` cuts the saved raw painting out again without a new run.

Keep theme edges at LOW detail (`detail: null`) even at 9:16: the background art they sit on is rough too.

Icon frames (`icon-frame`) take the same fields as a theme edge, without `edge` and `crop`, at `1:1`. See [Recipe for icon frames](#recipe-for-icon-frames).

Sprite sheets (`sprite-sheet`) take the same fields as an icon frame, plus a required `"backdrop": "green"` and an optional `turn`. See [Recipe for sprite sheets](#recipe-for-sprite-sheets).

Rock-like subjects (crystals, ice) tend to grow out of a solid mound or band along the edge, which looks bad on the card. Crop it off so the shards run straight off the border, or add "no ground, no mound, no base" to the subject.

##### Recipe for theme art

This is what produced the Tentacled set; start new themes from its entries in `theme-art.json`.

**Order.** Generate one background first, show it with the theme's description and **wait for consent** before generating anything else (see [One Background, Then Consent](../../documentation/Themes.md#one-background-then-consent)). Then point every edge's `styleReference` at it. The background is the style anchor, so a weak background means weak edges.

**Background `style`.** An optional sentence added after the workflow's rough-sketch style sentence, like an edge's `style`. Midnight Flower uses it to keep its glow flat and graphic ("the glow is painted as flat strokes of light colour, never as a soft airbrushed haze or bloom"), which glowing subjects otherwise drift into. Don't use it to ask for more detail: that pulls the background away from the other themes.

**Background `description`.** One concrete scene seen close up, with the subject pushed to the top and/or bottom and the middle left as "mostly dark open space": the card's modifier text sits there. Tentacled: "A dark abyss seen close up, where a writhing mass of black slime tentacles coils upward from the bottom and wraps around the hilt of a lone sword in the centre, its grip swallowed by the tentacles; the upper half stays mostly dark open space".

**`palette`.** Name the subject's colour, its highlight colours and the background's colour. A dark subject needs coloured highlights to read on the dark card: "near-black slime, streaky violet and acid-green highlights, deep indigo shadows". Ask for *streaky* highlights, not *glossy* ones: "glossy" turns into smooth, cartoon shine.

**Edge `subject`.** One or two big shapes, described by their silhouette and how they move ("twisted tightly around each other like the wrapped grip of a giant weapon, then splitting apart in the upper half and curling outward into loose hooks"), followed by guards against what Recraft can't cut out.

Edges are foreground: never the background's subject again, never a whole building, landscape or horizon, and a top edge only shows something that really hangs from above (see [Edges Are Foreground](../../documentation/Themes.md#edges-are-foreground-not-a-second-scene)). Say so in the subject: where the viewer is ("seen from directly below, as if standing under it"; "in the extreme foreground, much larger than anything in the distance"), what holds the shape up ("anchored to the top and left borders"), and "no buildings, no horizon, no sky" for a theme with a landscape. Guards:

- "… in heavy strands that stay attached, no loose drops": anything dripping or stretching must stay connected to the subject
- for top edges: "start AT the very top border and are cut off only by it, no stump or flat cut anywhere else". Without it, a tentacle can start from a flat cut in mid-air
- say "exactly two" when the count matters; the model likes to add a third
- never symmetrical: describe parts of different sizes and lengths ("one huge … and one much smaller …", "of different heights"), never a mirrored or evenly spaced pair. The workflow asks for an asymmetric composition too; lopsided art looked much better than balanced art on every frame and edge compared

**Edge `style`.** Use the Tentacled sentence as is:

```
Match the FIRST reference image's brushwork exactly, it is the painting this subject will sit in: the same loose, scratchy dry-brush strokes, broken streaky highlights and rough painterly edges. Draw NO outline around the subject: its edges break up into rough dry-brush strokes, while its body stays solid and opaque.
```

Leave `detail` at `null`. Words like "glossy", "simple rings with a rim" or "a fat rounded bulge" in the subject or detail pull the result back towards clean sticker art.

**Review every result before the next run**, then retry right away with a new seed (and a guard in the subject) if it shows one of these:

| Flaw | Fix |
| --- | --- |
| A part starts from a flat cut away from its border (a stump) | New seed; add the "start AT the border" guard |
| A solid band or puddle along its own border | Measure where the band starts and set `crop` (Tentacled bottom: `{"height": 1236}`) |
| A gap between a top edge and the top border | Measure where the subject starts and set `crop.top`; on a bottom edge, a gap below it is cut with `crop.height` |
| A dark outline around the shape, smooth gloss, neat round details | Missing `styleReference`, or gloss words in the prompt |
| Small floating drops, specks or strands | Fine if few; Recraft drops most. Add "no loose drops" if they're big |
| A mirrored or evenly balanced arrangement | New seed; give the parts different sizes and lengths in the subject |
| White parts of the subject missing from the cutout | Set `"backdrop": "green"` and run again |
| A low heap or drift painted as a floating block, with margins on every side and a straight lower edge | New seed; say it runs off the bottom border and both side borders "with no margin" and has "no straight lower edge above the border" (`infestedBottomSwarm`) |
| A wave or swirl rolls into a big curl or spiral over most of the card | Open the subject with "Only the lower part of the image is painted, nothing reaches higher than about a quarter of the way up" and say "a low swell, not a tall curling wave, tube or spiral" (`pocketSeaBottom.9x16`); a big spiral reads as a second whirlpool |
| On the edge sheet, the edge repeats a background's subject or floats in its sky | Rewrite the subject as foreground: a close-up fragment or overhang, anchored to its borders |

Judge edges on the art they'll sit on, not on white. After an edge run, `theme_art.py` lays the new edge over every background of its family at card size and writes the sheet to `tools/comfy/out/previews/<key>.jpg`; look at it before accepting the edge. `--sheet <family>` writes the same check for all of a family's edges at once, without a run, to `tools/comfy/out/previews/<family>-edges.jpg`.

Retries spend credits too. A theme's art has a budget of 120 credits, retries included: keep a tally and ask before any run that would go past it. See [Credit budget](../../documentation/Themes.md#credit-budget-120-per-theme).

##### Recipe for icon frames

An icon frame is a square laid over the item icon on the pull cards, where it is only **130px wide**. Every frame in `theme-art.json` (`tentacledFrame`, `forestWispsFrameBranch`, `witchfireFrameFlames`, `ironFrame`, `bloodbathFrameRun`, …) was made with this recipe; copy one of their entries and change only the `subject` and `palette`.

**Style: like an item icon, not like the theme's art.** Leave out `styleReference` and `style`, so the frame is painted with the item icon references, and keep `detail: null`. The first Tentacled frame used the background as `styleReference`: it looked great at full size but was far too detailed at 130px, with thin strands and lots of suckers that turned to noise next to the rough icon.

**Never symmetrical.** Every frame is lopsided: one big shape and one much smaller one, starting at different corners and running different lengths. Mirrored pairs (two tentacles hanging down both sides) and equal pairs from opposite corners were all redone: they looked stiff next to the lopsided ones. The workflow asks for an asymmetric frame, but say it in the subject too.

**At least two frames per theme family, each a different composition.** All strengths of the family share them. Pick from these, so frames differ in silhouette and not only in the seed:

| Composition | Example `subject` start |
| --- | --- |
| One big shape along one border, one small one in the opposite corner | Tentacled: "One very thick black slime tentacle, hugging the borders closely and staying within the outer fifth of the image, creeping in from the top-left corner and curling along the top border, ending in one big simple curl near the top-right corner; and one much shorter, thick tentacle curling up out of the bottom-right corner into a small curl" |
| One big shape down one side border, one small tip in the far corner | Tentacled: "One very thick black slime tentacle, hugging …, hanging down from the top-right corner along the right border to about two thirds of the way down, its tip curling inward into one big simple curl; and one much smaller tentacle tip poking in from the bottom-left corner" |
| One shape wrapping three sides | Tentacled: "Exactly one very thick black slime tentacle, hugging …, rising from the bottom-left corner, running up along the left border, across the top border and curling down into one big simple curl near the top-right corner" |
| One big shape round a corner, one small object in the far corner | Iron: "One heavy crude iron chain made of a few big, chunky, uneven hand-forged links, hugging …, hanging from the top-left corner, sagging along the top border and dangling down the right border to about halfway, ending in one big crude rusty hook; and one small thick crude iron ring lying in the bottom-left corner, cut off by the borders" |

**`subject`.** Name the exact count ("exactly two"), the corner or border each shape starts at and which borders it runs along. Then add these guards, each of which fixes a flaw a Tentacled run had:

- "one … and one much smaller …": keeps the frame lopsided
- "very thick" and "one big simple curl": a few chunky shapes stay readable at 130px; anything thinner than a finger disappears
- "with no twigs or side branches" for branches and roots: Forest Wisps came out twiggy, and the twigs vanished at 130px
- "slim, no wider than a fifth of the image" for soft shapes like flames: the first Witchfire flame swelled over a third of the icon
- name what must not appear ("no wood, no logs, no rope" for flames, "no splatter, no specks" for blood): the model likes to add the theme's props
- "just a few broad blobs suggest suckers" (or the theme's surface detail): a row of small details turns into noise
- "hugging the borders closely and staying within the outer fifth of the image" for any shape that runs along more than one border: without it, the wrapping tentacle swung far into the middle
- "every tentacle starts AT a border or corner and is cut off only by it, no stump or flat cut anywhere else, no dripping strands": the same stump guard as for edges, and strands are too thin to survive the downscale

The workflow already forbids painting any object in the empty middle. Keep that sentence if you edit its prompt: the item icon references make the model fill the middle with an item (two Tentacled runs painted a key and a dagger there).

**Check every result.** `theme_art.py` checks each icon frame after the run. It prints how much of the middle (the central three fifths) is opaque and writes a 130px preview over two item icons to `tools/comfy/out/previews/<key>.png`. The coverage decides what happens next:

| Covered | What to do |
| --- | --- |
| Up to 15% | Fine: keep it if the preview has none of the flaws below |
| 15–25% | Prints `CONFIRM`: show the preview to the user and ask before keeping it |
| Over 25% | Prints `WARNING`: it covers the icon, retry with a new seed |

Accepted frames cover 0–14% (`midnightFlowerFrame` covers 14%: only the edge of a corner bloom reaches in). The number alone doesn't decide, though: a frame under 15% is still redone when the coverage is an object or a shape swinging into the middle (the 14% `witchfireFrameFlames` run was a flame swelling over the left third). Look at the preview, not at the full-size painting: the frame has to read at card size. Then retry right away with a new seed if it shows one of these:

| Flaw | Fix |
| --- | --- |
| An item or object in the middle | New seed; check the workflow's "Do NOT paint an item" sentence is still there |
| A shape swinging into the middle | New seed; add "hugging the borders closely and staying within the outer fifth" |
| Thin strands, small suckers, fine detail in the preview | Missing guard words, or a `styleReference` was set |
| A shape starting from a flat cut away from the border | New seed; add the "starts AT a border" guard |
| A mirrored or evenly balanced pair | New seed; make one shape "much smaller" and start it at a different corner |

##### Recipe for sprite sheets

Sprites are the small painted things that move over a card (`effects.sprites`, see [Sprites Belong to the Theme](../../documentation/Themes.md#sprites-belong-to-the-theme)). One `sprite-sheet` run paints four of them in a 2×2 grid at 1K; `theme_art.py` keys out the green, cuts the grid into its four cells, trims each sprite to its subject, scales it to at most 160px and saves it next to the entry's file with its number (`infestedSpider.png` → `infestedSpider1.png` … `infestedSpider4.png`). The card draws them at 6–60px. `infestedSpider` is the reference entry.

**Style: like an item icon.** Like the icon frames, a sprite sheet uses the item icon references and no `styleReference`, with `detail: null`. Sprites are even smaller than a frame, so the workflow asks for a few thick, chunky shapes and nothing thinner than a finger.

**Always on green.** Set `"backdrop": "green"`: the sheet is keyed out locally, which spends no Recraft credits and can't drop one of the four subjects. The script refuses a sprite sheet without it.

**`subject`.** One subject, which the workflow paints four times, seen from directly above and facing up. For `SPROUT` sprites, "facing up" means standing with their base at the bottom (a toadstool, a bud); for `DRIP`, a drop with its tip up; for `WINGS`, wings spread wide to both sides, since the flap squashes across the width. Describe its silhouette with thick parts ("eight very thick, chunky, bent legs") and name the props that must not come with it ("no web, no thread, no shadow").

**Contrast.** Sprites move over the theme's own backgrounds, so a dark subject needs bright marks to stand out: Infested's black spiders read on its purple art through their glowing magenta sigils and violet highlights, and almost vanish on the plain dark preview. Name those bright marks in the `palette`.

**Check the preview.** The script writes every sprite at 12, 22, 36 and 60px to `tools/comfy/out/previews/<key>.png`. Every sprite must read at the smallest size, and every one must face up, since `CRAWL`, `WANDER` and `SWIM` turn the sprite to face where it goes; a sprite facing down walks backwards.

| Flaw | Fix |
| --- | --- |
| A sprite faces down or sideways | Set `turn` to the clockwise degrees per sprite number (`{"2": 180}`) and run with `--rekey`: it re-cuts the saved painting, without a new run |
| `WARNING: sprite N touches the edge of its cell` | Look at the preview: it may be cut off or carry part of a neighbour. New seed if it does |
| Thin legs or strands that vanish at 12px | New seed; add "very thick, chunky" to the parts in the subject |
| An empty cell (the script stops) | New seed; the model painted fewer than four |

#### Aspect ratio

The example tentacles are in [`packages/ui/src/components/item/stories/background/edges/`](../../packages/ui/src/components/item/stories/background/edges), one tentacle per ratio (**Edges/Tentacle**) and eight 9:16 examples (**Edges/Examples**: spider, angel wing, crystal cluster, thorned vine, ice, fire, eyes, purple eyes).

| Ratio | Height on the card | Use it for |
| --- | --- | --- |
| **1:1** | ~460px | **Default for small and medium details.** The level of detail fits well. |
| **9:16** | ~820px | **Default for large details**, when you want to go big on a theme. Too rough with the base prompt at this size: use the more-detailed style below. |
| **1:4** | ~1840px | Stretching one subject over the WHOLE card. Needs more detail than the base prompt gives. |

Don't use **1:8**: the subject turns into a thin, unusable sliver.

#### More detail for large edges

The base prompt keeps detail LOW, which suits 1:1 but looks a bit too rough on 9:16 and 1:4 for the example edges. (Theme edges are the exception: they stay LOW to match their rough background, see [Recipe for theme art](#recipe-for-theme-art).) For those, replace the prompt's `Keep detail LOW: … no smooth gradients.` sentences with this (the 9:16 and 1:4 tentacle examples use it, seeds 7 and 42):

```
Keep detail MODERATE, only a little above a quick sketch: big simple shapes and broad planes of colour, blocked in with confident strokes, plus a simple light side and shadow side to give the form some volume. Paint the suckers as simple rings with a dark centre, a few strokes each, and hint at a couple of skin folds with single strokes. Most of the surface stays flat, loose brushwork. Edges may be rough and painterly. No polished rendering, no fine linework, no smooth gradients, no texture covering the whole surface.
```

The second sentence is about the tentacle; describe the subject's own few details there for other subjects. Only go a little above the base prompt: asking for fully modelled forms, rim light, textured skin and highlights everywhere overshoots into a polished, over-detailed painting that no longer matches the item icons.

### modifier-icon

1. **Source icons** load the four clean modifier icons (`linear.png`, `unique.png`, `tiered.png`, `independent.png`) from [`icons/modifiers/`](icons/modifiers). Each one is placed on a flat white canvas by its own **on white** node. Only one is connected at a time (`linear` by default); to repaint another, drag its **on white** output into the Nano Banana `image_1` input.
2. **Style reference** loads `rough-brush.jpg`.
3. **Nano Banana 2.1** repaints the icon, keeping its shape and colours but using the base style's brushwork, on a flat white background.
4. **Recraft Remove Background** (partner node) cuts the white away. It gave much cleaner edges than the local BiRefNet `RemoveBackground`.
5. **SaveImage** writes a transparent PNG to `output/tme/modifier_*.png`.

There is no prompt to edit per icon: the shape and colours come from the source image.

#### Clean source icons

`icons/modifiers/*.png` are 1024px transparent renders of `apps/core/public/icons/modifiers/*.svg` **without the soft halo**, which the model otherwise tries to paint as a smudge. Regenerate them with:

```sh
python3 tools/comfy/icons/render_modifier_icons.py tools/comfy/icons/modifiers
```

The shapes are hard-coded from the SVGs, so update the script if an SVG changes.

#### Foundry feat icons

`apps/core/public/icons/modifiers/*.png` (the icons on modifier feats in Foundry) are the item card's brush characters, not ComfyUI output. Regenerate them with the [Ma Shan Zheng](https://fonts.google.com/specimen/Ma+Shan+Zheng) font file:

```sh
python3 tools/comfy/icons/render_modifier_marks.py <MaShanZheng-Regular.ttf> apps/core/public/icons/modifiers
```

The characters and colours are hard-coded to match `ModifierMark` in the modifier displays, so update the script if those change.

### Item icons

Item icons live in `apps/core/public/icons/` as `<name>.jpg`, with a transparent `<name>.cutout.png` next to each (the item card's breakout art, see `getCutoutUrl`). Every icon's prompt is kept in [`icons/item-icons.json`](icons/item-icons.json), so any icon can be regenerated or tweaked later.

Artifact icons are item icons too, one folder per artifact: `icons/artifacts/<camelCaseName>/icon.jpg` and `icon.cutout.png`, keyed `artifacts/<camelCaseName>/icon` in `item-icons.json` (see [Artifacts](../../documentation/Artifacts.md#icon)). The script creates a new folder itself.

#### Running it

[`scripts/item_icon.py`](scripts/item_icon.py) does the whole loop for one icon: uploads the references, fills in the workflow, runs it on the local ComfyUI, saves `<name>.jpg` and `<name>.cutout.png`, backs up the old files to `out/backups/` and writes a preview sheet to `out/previews/<name>.jpg` (icon, cutout on a checkerboard, 64px and 40px).

```sh
python3 tools/comfy/scripts/item_icon.py melee/martial/glaive             # rerun from item-icons.json
python3 tools/comfy/scripts/item_icon.py melee/martial/glaive --seed 7    # same prompt, new variation
python3 tools/comfy/scripts/item_icon.py melee/martial/pike --repaint "make the head polished gold"
python3 tools/comfy/scripts/item_icon.py melee/martial/longsword --recompose "the sword points down, ..."
```

To make a new icon or rework one, edit its entry in `item-icons.json` first, then run the script. Entries use one of two methods:

- **`generate`** ([`item-icon.api.json`](workflows/item-icon.api.json)) paints a brand-new icon from `item` (the prompt's `Item:` line) and `palette`. Use it when the old icon is bad or you want a new design.
- **`repaint`** ([`item-repaint.api.json`](workflows/item-repaint.api.json)) edits the **current** icon from an `instruction` and keeps its outline, crop and composition. Use it when the shape is good and only the material, colours or one part need to change ("outline is great, texture is terrible"). A `generate` entry can carry a follow-up `repaint` to fix one detail of the generated image, or a list of them, run in order.
- **`recompose`** ([`item-recompose.api.json`](workflows/item-recompose.api.json)) redraws the **current** icon in a new pose from a `pose` line, keeping its design, colours and background. Use it when the design is good but the item runs off the wrong border. A `generate` entry can carry a follow-up `recompose` (run before any follow-up `repaint`).

**Alternates.** A runner-up design worth keeping (e.g. for a future magic item) goes in an `alternates` map on the icon's entry, keyed by a short name, with its `seed`, `item`, `palette` and `notes`. Its files are copied to `icons/alternates/<key>.<name>.jpg` / `.cutout.png` (tracked, unlike `out/`). The script ignores `alternates`; to regenerate one, copy its fields into the entry temporarily.

Always look at the preview sheet: the cutout on the checkerboard and the 40px icon. If a result is clearly bad, change the prompt or seed and run again.

**Removing a part.** `repaint` can take a part away, not only recolour it: Bonk's Stick of Diplomancy (`artifacts/stickOfDiplomancy/icon`) was generated with a lump of concrete as its head, and one repaint ("Remove the chunk of concrete … the top of the bar is now just the plain, slightly bent end … Fill where the concrete was with the same background strokes") left just the stick, with the same angle, colours and background. Name what to keep, what to remove, and what fills the gap.

**Recording a one-off run.** A quick `--repaint "…"` from the command line is not saved anywhere. Once you keep the result, copy the instruction into the entry as a follow-up `repaint`, so `item-icons.json` still reproduces the shipped icon. Note that rerunning such an entry runs every step again (generate, then repaint) and pays for each.

#### Envelope and wish art

Envelope and wish images (`apps/core/public/gacha/envelopes/`, `apps/core/public/gacha/wishes/`) use the same workflows and the same rough style as item icons. Their prompts live in [`icons/gacha-icons.json`](icons/gacha-icons.json), keyed by path under `apps/core/public/gacha/` without the extension, in the same entry format as `item-icons.json`. Run them with `--set gacha`:

```sh
python3 tools/comfy/scripts/item_icon.py --set gacha wishes/wishOfKindling
```

They are shown only as plain squares, so the script skips the Recraft cutout (no `.cutout.png`, no Recraft credits) and the preview sheet shows only the image and its small sizes.

Keep them in line with the existing set:

- **Envelopes:** one whole, tall gift envelope tilted at a slight angle, with one emblem or one twist (split black and white, a giant wax seal) that names it. No lettering.
- **Wishes:** the object the wish is named after, with one magical twist (dandelion seeds as tiny stars, a crown as a crossguard). Wishes that change the equipment pool are a glowing gold weapon or armour piece on deep purple strokes, like Iron Garden and Iron Wall.

#### item-icon

1. **Style references** load the base style `rough-brush.jpg` (from [`styles/`](styles)) and copies of the two roughest finished icons, `warhammer.jpg` and `greatsword.jpg` (also in `styles/`, frozen so redesigning those icons doesn't change the style of every later generation). Avoid polished icons such as `plate.jpg` as references, because they pull the result towards fine detail.
2. **Nano Banana 2.1** paints the item as a rough, low-detail concept sketch, as a close crop of its most recognisable part filling 80–90% of the frame, on a burst of saturated strokes that fills the whole background.
3. **SaveImage** writes the icon; **Recraft Remove Background** cuts the same image out and a second **SaveImage** writes the cutout.

Only the `Item:` and `Use following color palette:` lines change per icon; the rest of the prompt is the approved baseline. Don't loosen its style or composition rules.

#### item-repaint

1. **Icon to repaint** loads the current icon; **Style reference** loads `rough-brush.jpg`.
2. **Nano Banana 2.1** keeps the composition, crop, outline and background, and only applies the `Instruction:` line.
3. Same two outputs as `item-icon`.

The repaint keeps the old background unless the instruction says otherwise, so if the old background is the problem (an item the same colour as its background), say so explicitly: "Recolour the whole background … fill the ENTIRE frame edge to edge with …".

#### item-recompose

1. **Icon to recompose** loads the current icon; **Style reference** loads `rough-brush.jpg`.
2. **Nano Banana 2.1** redraws the same item in the `Pose:` line's pose, with the top, left and right borders left clear and only the item's lower end running off the bottom border. It draws the item smaller if it would not fit otherwise.
3. Same two outputs as `item-icon`.

The model tends to keep the source image's scale, so a long item can still run off the top. If it does, say so in the pose ("draw the sword a little SMALLER … a clear band of background between the pommel and the top border"), or recompose from the original rather than from an earlier recompose.

#### What makes a good icon

The look the set is going for (see `clothes/royal.jpg`, `melee/martial/glaive.jpg`, `melee/martial/battleaxe.jpg`, `melee/simple/greatclub.jpg`):

- **Rough, not detailed.** Big flat planes of colour, chunky dry-brush strokes; chain links, scales, wood grain and engravings only hinted at. Polished rendering, fine linework and texture detail are the most common failure. If a repaint comes out too clean, add an explicit block: "VERY ROUGH, LOW DETAIL: big flat planes of colour blocked in with a few chunky dry-brush strokes. No wood grain, no fine texture, no small scratches, no rivets, no polished rendering."
- **Only the bottom border may cut the item.** The item card shows the cutout breaking out of the card, so a cut along the top, left or right border shows as a hard, ugly edge. Long items point down (a sword's hilt at the top, its blade running off the bottom). `item-icon.api.json`'s composition rule still allows any border, so check new icons and fix them with `recompose`.
- **Zoom: close crop, not the whole item.** The icons are shown small, so a whole sword squeezed into the frame is unreadable. Show the most recognisable part filling 80–90% of the frame and let the rest run off the border: a sword's hilt and upper blade, an axe head with the top of the haft, a coat from collar to waist, a chestpiece without sleeves. Don't go further than that (just a shoulder stops reading as a coat). Small items (handaxe, light hammer, dagger) can be shown whole, as long as they fill the frame.
- **One bold idea per item.** The best icons have a single twist that reads at 40px: a crystal blade, a blood-moon double axe, a black hole warping an energy blade, a giant dragon skull on a tiny stick, an iron skull flail, gold wings as trident prongs. Say the proportions out loud when they matter ("GIANT skull on a TINY stick, like a popsicle; the stick comes out where the spine would be").
- **Armour:** a close-up chestpiece at a slight three-quarter angle reads much better than a full suit with sleeves and legs.
- **Inspiration images** (e.g. Guild Wars 2 wiki icons) are for us, not the model: look at them, then describe the shape, materials and colours in words in the `Item:` line. Don't feed them to the workflow.

#### What makes a clean cutout

Recraft decides what is "item" and what is "background" from contrast and shape. Every cutout problem so far came from one of these:

- **Contrast.** Name the item's colours, then two background colours that clearly differ from them (pale bone or ice on deep red/violet; dark iron on mint; gold on blue or teal; red fire on blue). An item in the same hue as its background (a maroon club on maroon) loses half its outline.
- **Fill the frame with background.** A compact burst floating on black is treated as part of the item and stays in the cutout. The workflow prompt already asks for strokes filling the entire frame; repeat it in a repaint instruction if needed.
- **Parts running off the border must be bold.** A plain grey blade fading off the edge is cut away as background. Make it bright and outlined: "bold, solid, brilliant white-silver with a gold-edged outline, clearly part of the item".
- **Keep effects tight and solid.** Glows, flames and magic must hug the item and be opaque ("the glow stays inside the crystal", "a thin, tight, solid band of flames that clings to the edges", "no loose sparks, embers or smoke"). Loose flames drag background strokes into the cutout; faint magic wisps either vanish or turn into a pale haze.
- **Nothing small and floating.** Floating shards, sparks and particles get dropped. Separate floating parts work only if each one is big and solid (the rapier's grip, guard and blade).
- **Thin details need weight.** Spider legs, chains and filigree survive when they are thick and chunky; a little background colour inside pierced shapes (filigree holes, between teeth) is fine.

- **Seed:** change it to get variations of the same prompt. The partner models aren't fully deterministic, so a rerun with the same seed can still differ a little.

## Base style

Every image uses the same look: **rough, painterly concept art sketches**.

- Bold, loose dry-brush strokes with visible bristle texture
- Chunky, angular brushwork that radiates outward in bursts
- Scattered paint specks and splatter
- The subject is mostly flat with little interior detail, set inside the strokes (backgrounds use a dark silhouette; item icons use the item's own colours, see [Item icons](#item-icons))
- A limited, saturated palette of two or three colours per image, chosen for the item's theme
- No text, borders or frames

The reference images that define this style are kept in [`styles/`](styles):

| File | Source |
| --- | --- |
| `styles/rough-brush.jpg` | `backgrounds/tertiary/unendingSelfImmolation.jpg` |
| `styles/warhammer.jpg` | `icons/melee/martial/warhammer.jpg` (original item icon) |
| `styles/greatsword.jpg` | `icons/melee/martial/greatsword.jpg` (original item icon) |

The style reference is only used for rendering. The prompt explicitly tells the model not to copy its subject or composition, so the subject comes entirely from the description.

## Troubleshooting

- **`comfy launch` says "ComfyUI is already running in background" but nothing answers on port 8188.** comfy-cli still remembers the process of an earlier session that has since died. `comfy stop` clears the stale record; then launch again.
- **A run finished but saving failed** (for example a crash in `save()`). The partner credits are already spent, so don't rerun: ComfyUI keeps every output in its `output/tme/icons/` folder as `<flat>_00001_.png` and `<flat>_cutout_00001_.png` (`<flat>` is the key with `/` replaced by `_`, prefixed with `gacha_` for `--set gacha`, plus `_repaint` or `_recompose` for edits). Pass those bytes to the script's `save()` and `preview()` to finish the job.

## Setup

1. Install comfy-cli and start the local ComfyUI on `127.0.0.1:8188`. `item_icon.py` finds `comfy` on the `PATH`, in `$COMFY_BIN`, or at `~/.local/share/uv/tools/comfy-mcp/bin/comfy` (where the comfy-mcp tool installs it).
2. Store a Comfy API key (create one at <https://platform.comfy.org/profile/api-keys>). The Gemini and Recraft nodes are **partner API nodes**, so every run spends Comfy credits:
   ```sh
   comfy cloud set-key --key <your-key>
   ```
   With a key stored, comfy-cli sends runs to Comfy Cloud by default, which the free tier refuses (`FREE_TIER_NOT_ALLOWED`). Always run with `--where local`; `item_icon.py` already does.
3. For the other workflows, upload the style references into ComfyUI's `input` folder, keeping their filenames (`LoadImage` looks them up by name). `item_icon.py` uploads its own references.
   ```sh
   comfy upload tools/comfy/styles/*.jpg --overwrite
   ```
4. For `modifier-icon`, also upload the source icons:
   ```sh
   comfy upload tools/comfy/icons/modifiers/*.png --overwrite
   ```
