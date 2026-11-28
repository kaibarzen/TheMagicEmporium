import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { themedWeaponFixture } from "../../../../fixtures/items/themedWeaponFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

/**
 * A greatsword in each shipped theme from tme.themes.json, applied exactly as
 * the forge applies it. Every theme family comes in three strengths (see
 * documentation/Themes.md): QUIET on common and uncommon items, MODERATE on
 * rare and very rare ones, LOUD on very rare and legendary ones. Each story
 * shows a strength at its lower rarity, LOUD at legendary. Themes pick every
 * value from a pool, so reloading a story rolls a different variant.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Themes",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: { item: themedWeaponFixture("TME.INFERNAL_MODERATE", Rarity.Rare) },
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Infernal, moderate (rare): fire art and sometimes black smoke. */
export const Default: Story = {};

/** Infernal, quiet (common): only a new name and wind clouds. */
export const InfernalQuiet: Story = {
	args: { item: themedWeaponFixture("TME.INFERNAL_QUIET", Rarity.Common) },
};

/** Infernal, loud (legendary): fire art that wobbles, embers and smoke. */
export const InfernalLoud: Story = {
	args: { item: themedWeaponFixture("TME.INFERNAL_LOUD", Rarity.Legendary) },
};

/** Spectral, quiet (common): a new name, wind or ruyi clouds, diamond corners. */
export const SpectralQuiet: Story = {
	args: { item: themedWeaponFixture("TME.SPECTRAL_QUIET", Rarity.Common) },
};

/** Spectral, moderate (rare): softened art, pale smoke and a sweeping gleam. */
export const SpectralModerate: Story = {
	args: { item: themedWeaponFixture("TME.SPECTRAL_MODERATE", Rarity.Rare) },
};

/** Spectral, loud (legendary): drifting art, full pale smoke, wisps and holo foil. */
export const SpectralLoud: Story = {
	args: { item: themedWeaponFixture("TME.SPECTRAL_LOUD", Rarity.Legendary) },
};

/** Bloodbound, quiet (common): a new name, band or diamond clouds, studded corners. */
export const BloodboundQuiet: Story = {
	args: { item: themedWeaponFixture("TME.BLOODBOUND_QUIET", Rarity.Common) },
};

/** Bloodbound, moderate (rare): the blood skull art with black smoke. */
export const BloodboundModerate: Story = {
	args: { item: themedWeaponFixture("TME.BLOODBOUND_MODERATE", Rarity.Rare) },
};

/** Bloodbound, loud (legendary): the blood skull art, heavy black smoke and embers. */
export const BloodboundLoud: Story = {
	args: {
		item: themedWeaponFixture("TME.BLOODBOUND_LOUD", Rarity.Legendary),
	},
};

/** Gilded, quiet (common): a new name, star clouds and ornate corners. */
export const GildedQuiet: Story = {
	args: { item: themedWeaponFixture("TME.GILDED_QUIET", Rarity.Common) },
};

/** Gilded, moderate (rare): star clouds, ornate corners, a gleam and a few sparkles. */
export const GildedModerate: Story = {
	args: { item: themedWeaponFixture("TME.GILDED_MODERATE", Rarity.Rare) },
};

/** Gilded, loud (legendary): golden embers, sparkles and a sweeping or holo gleam. */
export const GildedLoud: Story = {
	args: { item: themedWeaponFixture("TME.GILDED_LOUD", Rarity.Legendary) },
};

/** Tentacled, quiet (common): always a new name; tentacles at the top or bottom and the tentacle art are each only a chance. */
export const TentacledQuiet: Story = {
	args: { item: themedWeaponFixture("TME.TENTACLED_QUIET", Rarity.Common) },
};

/** Tentacled, moderate (rare): always tentacles at the top or bottom; good chances for the tentacle art and black smoke. */
export const TentacledModerate: Story = {
	args: { item: themedWeaponFixture("TME.TENTACLED_MODERATE", Rarity.Rare) },
};

/** Tentacled, loud (legendary): everything at once: wobbling tentacle art, tentacles at the top or bottom, black embers and smoke. */
export const TentacledLoud: Story = {
	args: { item: themedWeaponFixture("TME.TENTACLED_LOUD", Rarity.Legendary) },
};

/** Forest wisps, quiet (common): always a new name; roots or ferns at the bottom or vines or a branch at the top, and the forest art, are each only a chance. */
export const ForestWispsQuiet: Story = {
	args: { item: themedWeaponFixture("TME.FOREST_WISPS_QUIET", Rarity.Common) },
};

/** Forest wisps, moderate (rare): always roots or ferns at the bottom or vines or a branch at the top; good chances for the forest art, pale mist and mild sparkles. */
export const ForestWispsModerate: Story = {
	args: { item: themedWeaponFixture("TME.FOREST_WISPS_MODERATE", Rarity.Rare) },
};

/** Forest wisps, loud (legendary): everything at once: parallax forest art, an edge at the top or bottom, drifting wisps, pale mist and a strong tilt. */
export const ForestWispsLoud: Story = {
	args: {
		item: themedWeaponFixture("TME.FOREST_WISPS_LOUD", Rarity.Legendary),
	},
};

/** Witchfire, quiet (common): always a new name; a stake or flames at the bottom or burning ropes or a beam at the top, and the pyre art, are each only a chance. */
export const WitchfireQuiet: Story = {
	args: { item: themedWeaponFixture("TME.WITCHFIRE_QUIET", Rarity.Common) },
};

/** Witchfire, moderate (rare): always a stake or flames at the bottom or burning ropes or a beam at the top; good chances for the pyre art and black smoke. */
export const WitchfireModerate: Story = {
	args: { item: themedWeaponFixture("TME.WITCHFIRE_MODERATE", Rarity.Rare) },
};

/** Witchfire, loud (legendary): everything at once: wobbling pyre art, an edge at the top or bottom, fire embers, black smoke and a strong tilt. */
export const WitchfireLoud: Story = {
	args: { item: themedWeaponFixture("TME.WITCHFIRE_LOUD", Rarity.Legendary) },
};

/** Iron, quiet (common): always a new name; iron bars or tongs at the bottom or chains or a hook at the top, and the smithy art, are each only a chance. */
export const IronQuiet: Story = {
	args: { item: themedWeaponFixture("TME.IRON_QUIET", Rarity.Common) },
};

/** Iron, moderate (rare only, the family has no loud strength): always bars or tongs at the bottom or chains or a hook at the top; good chances for the smithy art, black smoke and a sweeping gleam. */
export const IronModerate: Story = {
	args: { item: themedWeaponFixture("TME.IRON_MODERATE", Rarity.Rare) },
};
