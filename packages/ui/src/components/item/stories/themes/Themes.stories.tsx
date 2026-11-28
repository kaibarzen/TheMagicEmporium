import type { Meta, StoryObj } from "@storybook/react-vite";
import { themedWeaponFixture } from "../../../../fixtures/items/themedWeaponFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

/**
 * A legendary greatsword themed by each shipped theme from tme.themes.json,
 * applied exactly as the forge applies it. Themes pick every value from a
 * pool, so reloading the story rolls a different variant of the same theme.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Themes",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: { item: themedWeaponFixture("TME.INFERNAL") },
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Infernal: fire art, fire or bright embers, sometimes black smoke. */
export const Default: Story = {};

/** Bloodbound: the blood skull art with its edges and heavy black smoke. */
export const Bloodbound: Story = {
	args: { item: themedWeaponFixture("TME.BLOODBOUND") },
};

/** Spectral: keeps the art, adds pale smoke, wisps and sometimes holo foil. */
export const Spectral: Story = {
	args: { item: themedWeaponFixture("TME.SPECTRAL") },
};

/** Gilded: gold metal, golden embers, ornate corners and a sweeping gleam. */
export const Gilded: Story = {
	args: { item: themedWeaponFixture("TME.GILDED") },
};
