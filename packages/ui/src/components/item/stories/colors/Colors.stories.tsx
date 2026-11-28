import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import type { ColorCycle } from "@tme/shared/src/types/itemAppearance";
import {
	baseRareFixture,
	withAppearance,
} from "../../../../fixtures/items/baseRareFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

/**
 * colors.accent and colors.metal: recolouring the rarity accent and the frame metal,
 * with a fixed colour or a list of colours to loop through. Each cycle story
 * runs on both, changing in step.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Colors",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: { item: baseRareFixture },
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The fixture with accent and metal both looping through the given colours */
const cycling = (cycle: ColorCycle): AbstractItem => {
	return withAppearance({ colors: { accent: cycle, metal: cycle } });
};

/** AUTO: the rare accent on the rare metal. */
export const Default: Story = {};

/** A teal accent on the rare metal. */
export const Accent: Story = {
	args: { item: withAppearance({ colors: { accent: "#3fd0c9" } }) },
};

/** The rare accent on a steel-blue metal. */
export const Metal: Story = {
	args: { item: withAppearance({ colors: { metal: "#7f9bb8" } }) },
};

/** A teal accent on a steel-blue metal. */
export const AccentAndMetal: Story = {
	args: {
		item: withAppearance({ colors: { accent: "#3fd0c9", metal: "#7f9bb8" } }),
	},
};

/** Accent and metal loop through vivid rainbow hues. */
export const Rainbow: Story = {
	args: {
		item: cycling([
			"oklch(0.78 0.19 25)",
			"oklch(0.78 0.19 85)",
			"oklch(0.78 0.19 145)",
			"oklch(0.78 0.19 205)",
			"oklch(0.78 0.19 265)",
			"oklch(0.78 0.19 325)",
		]),
	},
};

/** Accent and metal loop through soft pastel hues, pearly and iridescent. */
export const Opal: Story = {
	args: {
		item: cycling([
			"oklch(0.88 0.08 25)",
			"oklch(0.88 0.08 85)",
			"oklch(0.88 0.08 145)",
			"oklch(0.88 0.08 205)",
			"oklch(0.88 0.08 265)",
			"oklch(0.88 0.08 325)",
		]),
	},
};

/** Accent and metal loop through gold, orange and deep red. */
export const Ember: Story = {
	args: {
		item: cycling([
			"oklch(0.86 0.15 90)",
			"oklch(0.75 0.18 55)",
			"oklch(0.63 0.21 30)",
		]),
	},
};

/** Accent and metal loop through green, teal and violet, like northern lights. */
export const Aurora: Story = {
	args: {
		item: cycling([
			"oklch(0.82 0.19 150)",
			"oklch(0.8 0.13 190)",
			"oklch(0.7 0.19 300)",
		]),
	},
};

/** Accent and metal loop through pale cyan, teal and soft violet, ghostly and cold. */
export const Spectral: Story = {
	args: {
		item: cycling([
			"oklch(0.9 0.08 200)",
			"oklch(0.8 0.12 185)",
			"oklch(0.75 0.13 290)",
		]),
	},
};

/** Accent and metal loop through rose, orange and gold. */
export const Sunset: Story = {
	args: {
		item: cycling([
			"oklch(0.74 0.17 0)",
			"oklch(0.76 0.17 50)",
			"oklch(0.86 0.15 85)",
		]),
	},
};

/** Accent and metal loop through deep blue, sea green and violet. */
export const Abyss: Story = {
	args: {
		item: cycling([
			"oklch(0.64 0.17 260)",
			"oklch(0.75 0.13 175)",
			"oklch(0.64 0.19 300)",
		]),
	},
};

/** Accent and metal loop through icy white, pale blue and silver-blue. */
export const Frost: Story = {
	args: {
		item: cycling([
			"oklch(0.96 0.02 230)",
			"oklch(0.85 0.08 230)",
			"oklch(0.75 0.06 250)",
		]),
	},
};

/** Accent and metal loop through acid green and yellow-green. */
export const Toxic: Story = {
	args: { item: cycling(["oklch(0.88 0.24 135)", "oklch(0.9 0.2 115)"]) },
};

/** Accent and metal loop through a bright and a dark blood red, pulsing like a heartbeat. */
export const Blood: Story = {
	args: { item: cycling(["oklch(0.6 0.25 28)", "oklch(0.44 0.18 27)"]) },
};
