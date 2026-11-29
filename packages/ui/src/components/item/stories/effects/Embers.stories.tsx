import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	baseRareFixture,
	withAppearance,
} from "../../../../fixtures/items/baseRareFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

/**
 * effects.embers: embers rising from the bottom edge, flickering and burning out.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Effects/Embers",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: { item: baseRareFixture },
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** AUTO: no embers, except STARS on artifacts. */
export const Default: Story = {};

/** BRIGHT: white-hot to orange to a dull red, like a campfire. */
export const Bright: Story = {
	args: { item: withAppearance({ effects: { embers: "BRIGHT" } }) },
};

/** FIRE: a deeper, angrier red. */
export const Fire: Story = {
	args: { item: withAppearance({ effects: { embers: "FIRE" } }) },
};

/** GOLDEN: pale gold to amber. */
export const Golden: Story = {
	args: { item: withAppearance({ effects: { embers: "GOLDEN" } }) },
};

/** BLACK: void-black specks in a cold violet glow. */
export const Black: Story = {
	args: { item: withAppearance({ effects: { embers: "BLACK" } }) },
};

/** WISPS: every colour, each slowly shifting hue. */
export const Wisps: Story = {
	args: { item: withAppearance({ effects: { embers: "WISPS" } }) },
};

/** STARS: four-pointed stars in the card's accent colour, turning slowly as they rise. */
export const Stars: Story = {
	args: { item: withAppearance({ effects: { embers: "STARS" } }) },
};

/** STARS follow the accent a theme gives the card. */
export const StarsThemed: Story = {
	args: {
		item: withAppearance({
			colors: { accent: "#3fd0c9" },
			effects: { embers: "STARS" },
		}),
	},
};

/** STARS follow a colour cycle as it loops. */
export const StarsCycling: Story = {
	args: {
		item: withAppearance({
			colors: { accent: ["#ff6ad5", "#8c6cff", "#3fd0c9"] },
			effects: { embers: "STARS" },
		}),
	},
};
