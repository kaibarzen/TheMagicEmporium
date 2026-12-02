# Descriptions and Lore

A reference for the two optional text fields on an item card: what each one is for and how to write it.

---

## The Two Fields

Both live on the item (`AbstractItem.description` and `AbstractItem.lore`), are saved with it, and are `null` when unset. A card shows each one only when it is set.

| Field | Shown | Used for |
|---|---|---|
| `description` | An italic line between the rarity divider and the base and price | The item's physical properties |
| `lore` | A plate that closes the header, edged in the card's metal | The story of one specific item |

An item can have either, both or neither.

Themes can carry a pool of descriptions that the forge picks from (see [Themes](Themes.md#descriptions)). Lore is never rolled: it is only written by hand, as on [artifacts](Artifacts.md).

---

## Description

Describes the item's properties: how it looks, feels, sounds or behaves. The same description can appear on many items, so it never says anything that only fits one of them.

A property may have a mild effect on play, like light to see by or a hilt you would rather not hold for long. It is never quantifiable: no numbers, dice, ranges or durations, and nothing a rule has to resolve. Anything that works like a rule belongs in a modifier.

- Good: "Glows gently.", "Nearly too hot to touch.", "Hums softly when drawn."
- Bad: "Sheds bright light in a 20-foot radius." (quantified, that's a modifier)
- Bad: "Forged by Queen Ilsa for her last stand." (fits only one item, that's lore)

A description may hint at where an item came from, as long as the hint is small and could be true of every copy: "It was dug out of a fairy ring" is a description, "Dug out of the fairy ring at Hollow Mere by Old Tam" is lore. Use origins sparingly. Most descriptions describe the item as it is now, see [Themes](Themes.md#descriptions-are-vivid-not-backstory).

## Lore

Reserved for custom or unique items. A direct lore entry about this one item: what makes it special, how or why it was crafted, who owned it before.

Because lore names a single item's history, it never goes on items that can roll more than once. If the text would still be true on a second copy of the item, it is a description.

- Good: "Forged on the first morning after the long night, it has never once been sheathed in darkness."
- Good: "Carried by Captain Maren until the *Gull* went down. It washed ashore a year later, still dry."

Lore about a character may be written in that character's own voice. Bonk's Stick of Diplomancy tells its story the way Bonk would: "Bonk find magic stick in big broken tower. Evil mage come, do bad magic. Bonk bonk evil mage. Evil mage stop." Artifact lore always refers to a historic event, a campaign character or another game, see [Artifacts](Artifacts.md#every-artifact-is-a-reference).
