# Gacha Configuration

## Modifiers

| Field | Type | Description                                       | Naming Scheme |
|-------|------|---------------------------------------------------|---------------|
| Equipment Pool Whitelist | `Array` | Available Equipment                               | Equipment |
| Rarity Luck | `Float` | Changes the chance to draw rarity                 | Luck to Rarity |
| Float Luck | `Float` | Changes the luck generation on items              | Luck to Modifiers |
| Reveal | `Number` | How many items to reveal to the player            | Reveals |
| Pick | `Number` | How many items the user can pick in total | Pulls |
| Wish Amount | `Number` | How many wishes the user can add (default `0`) | Wishes |

Example: +2 Reveals, +1 Pull

## Wishes

`WISH_AMOUNT` is a whole number of open wish slots, `0`–`4`. The default is `0`, so every envelope should set it. Values above `4` have no effect.

Operations apply in order: the envelope first, then each open wish slot from left to right. A wish only opens or closes the slots after its own, so a wish in slot 2 that sets Wishes to `1` still applies itself but closes slots 3 and 4. When a slot closes, the wish in it is removed and isn't consumed.

Example: Wishes set to 2, +1 Pull

### Wish Amount Philosophy

Wish slots are power. Every slot lets the player push the pull further, so more wishes make an envelope stronger. An envelope with more wishes has to pay for them in at least one of these ways:

- **Higher rarity:** it's rarer and more expensive.
- **More restrictive:** it narrows the pool or locks a lever (a whitelist, forced blind).
- **Weaker base:** its own levers are lower or carry a penalty (fewer reveals, negative luck), or it needs wishes to work at all.

Likewise, an envelope with an exceptionally strong base lever (+2 Luck to Rarity, Perfect Visibility) gets fewer wishes than its rarity alone would give.

Keep wishes scarce. A normal envelope has `1` or `2`. `3` is for very strong, very rare or legendary envelopes only. `4` is for a very rare or legendary envelope that is built around its wishes: its own levers are plain on purpose, so the player does the shaping (*Envelope of True Neutral*).

As a starting point, use the rarity baseline below. Add one slot when the envelope is restrictive or has a weak base. Remove one when it has an exceptionally strong base lever. Only very rare and legendary envelopes can reach `3`.

| Rarity | Baseline Wishes |
|--------|-----------------|
| Common | 1 |
| Uncommon | 1 |
| Rare | 1 |
| Very Rare | 2 |
| Legendary | 2 |

Examples: *Envelope of Common Folk* (uncommon, restricted to accessories and clothes) gets 2. *Envelope of the Lone Star* (legendary, Perfect Visibility) gets 1. *Envelope of Unfound Potential* (very rare, 0 Reveals) gets 3, because it needs wishes to work at all.

The reverse also holds: an envelope with `0` wishes is fixed as it comes, so it gets a clearly better base than others of its rarity (*Envelope of the Steady Hand*, *Envelope of the Final Decree*).

## Visibility

A numeric value (`0`–`4`) controlling how much information is shown to the player before picking.

| Value | Level | Revealed to player |
|-------|-------|--------------------|
| `0` | Blind | Nothing |
| `1` | Low | Image |
| `2` | Moderate | Name and type |
| `3` | High | Rarity |
| `4` | Perfect | Modifiers |

## Locking

`force` writes a value and locks the field. It's important to use force only for low values, and unlock before setting the value and locking again.

Accepted terms: *locked in*, *locked*, *forced*.

Example: +2 Reveals, Forces you to be blind
