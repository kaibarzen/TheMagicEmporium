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
