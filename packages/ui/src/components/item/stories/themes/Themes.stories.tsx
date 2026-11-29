import type { Meta, StoryObj } from "@storybook/react-vite";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { themedItemFixture } from "../../../../fixtures/items/themedItemFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

/**
 * An item in each shipped theme from tme.themes.json, applied exactly as
 * the forge applies it. Every theme family comes in three strengths (see
 * documentation/Themes.md): QUIET on common and uncommon items, MODERATE on
 * rare and very rare ones, LOUD on very rare and legendary ones. Each story
 * shows a strength at its lower rarity, LOUD at legendary, on a greatsword,
 * or on a breastplate for themes that leave weapons out. Themes pick every
 * value from a pool, so reloading a story rolls a different variant.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Themes",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: {
		item: themedItemFixture(
			"TME.INFERNAL_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Infernal, moderate (rare): fire art and sometimes black smoke. */
export const Default: Story = {};

/** Infernal, quiet (common): only a new name and wind clouds. */
export const InfernalQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.INFERNAL_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Infernal, loud (legendary): fire art that wobbles, embers and smoke. */
export const InfernalLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.INFERNAL_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Spectral, quiet (common): a new name, wind or ruyi clouds, diamond corners. */
export const SpectralQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.SPECTRAL_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Spectral, moderate (rare): softened art, pale smoke and a sweeping gleam. */
export const SpectralModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.SPECTRAL_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Spectral, loud (legendary): drifting art, full pale smoke, wisps and holo foil. */
export const SpectralLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.SPECTRAL_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Bloodbound, quiet (common): a new name, band or diamond clouds, studded corners. */
export const BloodboundQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBOUND_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Bloodbound, moderate (rare): the blood skull art with black smoke. */
export const BloodboundModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBOUND_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Bloodbound, loud (legendary): the blood skull art, heavy black smoke and embers. */
export const BloodboundLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBOUND_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Gilded, quiet (common): a new name, star clouds and ornate corners. */
export const GildedQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.GILDED_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Gilded, moderate (rare): star clouds, ornate corners, a gleam and a few sparkles. */
export const GildedModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.GILDED_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Gilded, loud (legendary): golden embers, sparkles and a sweeping or holo gleam. */
export const GildedLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.GILDED_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Tentacled, quiet (common): always a new name; tentacles at the top or bottom and the tentacle art are each only a chance. */
export const TentacledQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.TENTACLED_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Tentacled, moderate (rare): always tentacles at the top or bottom; good chances for the tentacle art and black smoke. */
export const TentacledModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.TENTACLED_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Tentacled, loud (legendary): everything at once: wobbling tentacle art, tentacles at the top or bottom, black embers and smoke. */
export const TentacledLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.TENTACLED_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Forest wisps, quiet (common): always a new name; roots or ferns at the bottom or vines or a branch at the top, and the forest art, are each only a chance. */
export const ForestWispsQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_WISPS_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Forest wisps, moderate (rare): always roots or ferns at the bottom or vines or a branch at the top; good chances for the forest art, pale mist and mild sparkles. */
export const ForestWispsModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_WISPS_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Forest wisps, loud (legendary): everything at once: parallax forest art, an edge at the top or bottom, drifting wisps, pale mist and a strong tilt. */
export const ForestWispsLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_WISPS_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Witchfire, quiet (common): always a new name; a stake or flames at the bottom or burning ropes or a beam at the top, and the pyre art, are each only a chance. */
export const WitchfireQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.WITCHFIRE_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Witchfire, moderate (rare): always a stake or flames at the bottom or burning ropes or a beam at the top; good chances for the pyre art and black smoke. */
export const WitchfireModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.WITCHFIRE_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Witchfire, loud (legendary): everything at once: wobbling pyre art, an edge at the top or bottom, fire embers, black smoke and a strong tilt. */
export const WitchfireLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.WITCHFIRE_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Iron, quiet (common): always a new name; iron bars or tongs at the bottom or chains or a hook at the top, and the smithy art, are each only a chance. */
export const IronQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.IRON_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Iron, moderate (rare only, the family has no loud strength): always bars or tongs at the bottom or chains or a hook at the top; good chances for the smithy art, black smoke and a sweeping gleam. */
export const IronModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.IRON_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Bloodbath, quiet (common, never on weapons): always a new name; a blood-soaked post or gauntlet at the bottom or drips or a hanging helmet at the top, and the blood pool art, are each only a chance. */
export const BloodbathQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBATH_QUIET",
			Rarity.Common,
			Equipment.Breastplate,
		),
	},
};

/** Bloodbath, moderate (rare, never on weapons): always a blood-soaked post or gauntlet at the bottom or drips or a hanging helmet at the top; good chances for the blood pool art and black smoke. */
export const BloodbathModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBATH_MODERATE",
			Rarity.Rare,
			Equipment.Breastplate,
		),
	},
};

/** Bloodbath, loud (legendary, never on weapons): everything at once: rippling blood pool art, an edge at the top or bottom, black smoke and a strong tilt. */
export const BloodbathLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.BLOODBATH_LOUD",
			Rarity.Legendary,
			Equipment.Breastplate,
		),
	},
};

/** Hoard, quiet (common): always a new name; a coin heap or dragon claw at the bottom or a hanging amulet at the top, and the hoard art, are each only a chance. */
export const HoardQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.HOARD_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Hoard, moderate (rare): always a coin heap or dragon claw at the bottom or a hanging amulet at the top; good chances for the hoard art, a sweeping gleam and mild sparkles. */
export const HoardModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.HOARD_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Hoard, loud (legendary): everything at once: parallax hoard art, an edge at the top or bottom, golden embers, a holo or sweeping gleam, sparkles and a strong tilt. */
export const HoardLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.HOARD_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Honeycomb, quiet (common): always a new name; sheets of comb hanging at the top or a heap of broken comb at the bottom, and the hive art, are each only a chance. */
export const HoneycombQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.HONEYCOMB_QUIET",
			Rarity.Common,
			Equipment.Breastplate,
		),
	},
};

/** Honeycomb, moderate (rare): always sheets of comb hanging at the top or a heap of broken comb at the bottom; good chances for the hive art, white beekeeper's smoke and a sweeping gleam. */
export const HoneycombModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.HONEYCOMB_MODERATE",
			Rarity.Rare,
			Equipment.Breastplate,
		),
	},
};

/** Honeycomb, loud (legendary): everything at once: wobbling or parallax hive art, an edge at the top or bottom, golden embers, white smoke, a sweeping or holo gleam, sparkles and a strong tilt. */
export const HoneycombLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.HONEYCOMB_LOUD",
			Rarity.Legendary,
			Equipment.Breastplate,
		),
	},
};

/** Forest floor, quiet (common): always a new name; drooping ferns or a mossy branch with shelf fungi at the top, toadstools in moss or a mossy stone at the bottom, and the forest floor art, are each only a chance. */
export const ForestFloorQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_FLOOR_QUIET",
			Rarity.Common,
			Equipment.LeatherArmor,
		),
	},
};

/** Forest floor, moderate (rare): always ferns or a mossy branch at the top, or toadstools or a mossy stone at the bottom; good chances for the forest floor art, white morning mist and mild sparkles. */
export const ForestFloorModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_FLOOR_MODERATE",
			Rarity.Rare,
			Equipment.LeatherArmor,
		),
	},
};

/** Forest floor, loud (legendary): everything at once: parallax forest floor art, an edge at the top or bottom, golden motes drifting like pollen in sunlight, white mist, a sweeping gleam, sparkles and a strong tilt. */
export const ForestFloorLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.FOREST_FLOOR_LOUD",
			Rarity.Legendary,
			Equipment.LeatherArmor,
		),
	},
};

/** Popsicle, quiet (common): always a new name; a giant pastel ice pop hanging from the top or standing at the bottom, and the ice pop art, are each only a chance. */
export const PopsicleQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.POPSICLE_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Popsicle, moderate (rare): always a giant ice pop at the top or bottom; good chances for the ice pop art, white cold mist and mild sparkles. */
export const PopsicleModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.POPSICLE_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Popsicle, loud (legendary): everything at once: melting (wobbling) or parallax ice pop art, an edge, colour-shifting wisps, cold mist, a holo foil, sparkles and a strong tilt. */
export const PopsicleLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.POPSICLE_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};

/** Ivory Desert, quiet (common): always a new name; a terracotta mesa or ivory ruin along the top or bottom, and the desert art, are each only a chance. */
export const IvoryDesertQuiet: Story = {
	args: {
		item: themedItemFixture(
			"TME.IVORY_DESERT_QUIET",
			Rarity.Common,
			Equipment.Greatsword,
		),
	},
};

/** Ivory Desert, moderate (rare): always a mesa or ivory ruin at the top or bottom; good chances for the desert art, dust, a sun gleam and mild sparkles. */
export const IvoryDesertModerate: Story = {
	args: {
		item: themedItemFixture(
			"TME.IVORY_DESERT_MODERATE",
			Rarity.Rare,
			Equipment.Greatsword,
		),
	},
};

/** Ivory Desert, loud (legendary): everything at once: shimmering (wobbling) or parallax desert art, an edge, blowing golden sand, dust, a gleam, sparkles and a strong tilt. */
export const IvoryDesertLoud: Story = {
	args: {
		item: themedItemFixture(
			"TME.IVORY_DESERT_LOUD",
			Rarity.Legendary,
			Equipment.Greatsword,
		),
	},
};
