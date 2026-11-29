/**
 * Item rarities. The values are the keys dnd5e uses for system.rarity
 * (CONFIG.DND5E.itemRarity), so they write straight onto Foundry items.
 */
export enum Rarity {
	Common = "common",
	Uncommon = "uncommon",
	Rare = "rare",
	VeryRare = "veryRare",
	Legendary = "legendary",
	/**
	 * One of a kind: a hand-made item with a fixed name, lore and modifiers,
	 * never rolled by the forge
	 */
	Artifact = "artifact",
}
