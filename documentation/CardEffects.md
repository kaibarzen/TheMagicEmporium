# Card Effects

A reference for the moving effects on item cards: embers, smoke and painted sprites. How they are built, how to add a new one, and what to watch out for. For when a theme should use which effect, see [Themes](Themes.md).

---

## How an Effect Gets onto the Card

Every effect goes through the same three steps:

1. **Data.** `ItemAppearance.effects` in `packages/shared/src/types/itemAppearance.ts` holds the value (`embers: "BLACK"`, `sprites: { motion: "CRAWL", … }`). Themes set it through pools, validated by `themeAppearance.schema.ts` in the library.
2. **Resolution.** `resolveAppearance.ts` turns the value into something the card can draw: it fills in defaults (sprites are `SMALL`, `MEDIUM`, without a flap unless told otherwise), works out the amount from the number of modifiers, and applies the card-wide rules, such as [one particle layer at a time](#one-particle-layer-at-a-time).
3. **Drawing.** `ItemDisplay.tsx` renders a component for each resolved effect. Every particle effect runs on a `<canvas>` through `useParticleCanvas`.

Add a new value in that order, back to front: the type and its `*_STYLES`/`*_MOTIONS` list, the schema, the resolver and its tests, then the component, its tests and its story.

---

## Particle Systems

`particles/useParticleCanvas.ts` runs any `ParticleSystem<P>`: `spawn` makes a particle for a canvas of a given size, `step` advances it and says whether it is still alive, `draw` paints it. The hook keeps `amount` particles alive, replacing each one as it dies, follows the canvas's CSS size at the device pixel ratio, and draws a single still frame when the viewer prefers reduced motion. A system never touches React.

Build systems once (a `Record` per style, or `useMemo` on their inputs): a new system object restarts the loop.

### Layered Canvases

`useLayeredParticleCanvas` runs one set of particles across a back and a front canvas of the same size. Its system adds `layer(particle)`, which says `"BACK"` or `"FRONT"` for this frame, so a particle can pass behind something and come out in front of it. `ORBIT` sprites use it to circle the header art.

For the two canvases to land on either side of the header art, they must share the art's stacking context:

- The header art sits at `z-index: 2` in `ItemBreakout`; the back canvas is at 1 and the front one at 3.
- **Every box between the canvases and that context must make no stacking context of its own**: no `z-index`, `transform`, `translate`, `opacity` or `filter`. Position such a box with `left`/`top` and `calc()`, never with `translate: -50% -50%`. One `translate` on the wrapper puts both canvases in front of the art.

---

## Sprites

Sprites are painted images moving over the card. They are split into small parts in `particles/sprites/`, so a new motion touches nothing else:

| Part | File | Job |
|---|---|---|
| Mover | `mover.ts` | The `Mover` interface: `step(dt)` and `pose()`. A pose is where the sprite is (`x`, `y`), its turn (`angle`, 0 = as painted, facing up), `alpha`, `scale` and whether it is `behind` the header art |
| Motions | `crawl.ts`, `drift.ts` (`FALL`, `RISE`), `wander.ts` (`WANDER`, `SWIM`), `drip.ts`, `sprout.ts`, `gust.ts`, `buzz.ts`, `orbit.ts` | One `MoverFactory` each: `(width, height, size, scattered) => Mover`. Pure maths, no canvas |
| System | `spriteSystem.ts` | Picks an image and rolls a size for each sprite, looks the motion up in `MOVERS`, applies the flap, draws the pose |
| Loading | `useSpriteImages.ts` | Loads every image once per page, shared by all cards; nothing draws until they load |
| Components | `Sprites.tsx`, `OrbitSprites.tsx` | One canvas over the card; two canvases round the header art |

### Adding a Motion

1. Add its name to `SPRITE_MOTIONS` with a line in the type's doc comment (how it moves, what it suits).
2. Write `<motion>.ts` exporting a `MoverFactory`. Keep it pure: everything it needs comes from its arguments and `Math.random()`. Share the helpers in `mover.ts` (`between`, `facing`, `turnToward`, `lifeAlpha`) and spread `FLAT` into the pose unless the motion changes `scale` or `behind`.
3. Register it in `MOVERS` in `spriteSystem.ts`, and give it an amount in `SPRITES_AT_MEDIUM` in `particleAmount.ts`. Most motions spread over the card, so their amount is per modifier; one tied to something of a fixed size (`ORBIT` and the header art) has a fixed amount.
4. Write `<motion>.test.ts` and add a story to `Sprites.stories.tsx`.
5. Add it to the motion table in [Themes](Themes.md#sprites-belong-to-the-theme), including which way its sprites must be painted.

The schema and resolver pick a new motion up from `SPRITE_MOTIONS` on their own. A motion that needs something outside the card (as `ORBIT` needs the header art) also needs its own component and a branch in `ItemDisplay.tsx`.

### Rules Every Motion Follows

- **Sprites are painted facing up.** A motion that has a direction turns the sprite to face it with `facing(dx, dy)`, easing the turn with `turnToward` so it rounds corners instead of snapping.
- **`scattered` starts the sprite anywhere along its life**, so a card is full from its first frame. A motion with phases (swell then fall, grow then stay) picks a random age; one that crosses the card picks a random progress.
- **Fade in and out.** No sprite pops in or vanishes at full opacity: fade by age (`lifeAlpha`), by distance to the edge it leaves, or by scale.
- **Stay on the card.** A motion that wanders keeps a margin of its own size and turns back toward the middle when it strays.
- **Unused arguments are prefixed** (`_size`), not dropped, so every factory keeps the same signature.

### Flap

`flap` squashes a sprite across its width as it moves, in `spriteSystem.ts` (`flapScale`), so it works with every motion: `WINGS` beats between 30% and full width, `COIN` runs from full width through an edge to its mirrored back. It is drawn with `ctx.scale(flap, 1)` after the turn, so it squashes across the sprite, not across the screen.

---

## One Particle Layer at a Time

A card shows sprites or embers, never both: `resolveAppearance` drops the embers whenever sprites resolve. Two layers of things moving over the text were too busy (Infested's spiders under rising specks). The rule lives in the resolver, not in the theme data, because an item's look can come from a theme, its modifiers or a hand-made unique: only the resolver sees the final combination. It also lets a theme write "one or the other" with a `null` in its sprites pool (see [Themes](Themes.md#one-particle-layer-at-a-time)).

Smoke and sparkles aren't affected: smoke is a haze behind the text, sparkles are faint twinkles.

---

## Testing Random Motion

Motions roll their speeds, timings and spots at random, so a test that passes once can still fail one run in ten:

- **Run new motion tests many times** before trusting them: `for i in $(seq 1 30); do bun test src/components/item/particles/sprites | grep "(fail)"; done`. Two flaky tests were caught this way.
- **Assert behaviour over a whole life, not one frame.** Step a mover until `step` returns false and check every pose: it stays on the card, it has faded out by the end, it always moves the right way.
- **Give the test enough room to see the behaviour.** A gust on a 300px card crosses it before one full gust has passed; the gust test uses a 3000px card.
- **Never compare computed sizes exactly.** Use `toBeCloseTo`: `size * (200 / 200)` is not always `size`.
- **Leave out the cases the motion blurs.** An orbiting sprite bobs 4px, so "behind" is only checked for sprites clearly above or below the ring's middle.
- **Pin `Math.random`** (`spyOn(Math, "random").mockReturnValue(0)`) for a test about one specific roll, such as which border a sprout grows from, and restore it in `afterEach`.

---

## Stories

Every effect has a story under **Components/Item/Parts/Effects**, and the themes that use it show it on full cards under **Themes/<Family>**.

- **Show sprites on a plain card gradient, not on theme art.** Over Infested's background, the moving spiders were lost among the painted ones.
- Each motion and flap gets its own story with `args`, all sharing one `render`.
- A new story file is only picked up after Storybook re-indexes: if a story fails with `importers[path] is not a function`, reload the page.
