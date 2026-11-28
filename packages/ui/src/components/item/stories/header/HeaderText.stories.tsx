import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	baseRareFixture,
	withHeaderText,
} from "../../../../fixtures/items/baseRareFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { itemDisplayParameters, renderItemDisplay } from "../itemDisplayStory";

const DESCRIPTION =
	"Warm to the touch, as if someone took it off a moment ago.";
const LORE =
	"Sewn for a court that burned in a single night. Its wearers still smell smoke on cold mornings, and sometimes hear their names called from an empty hall.";

/**
 * description and lore: an optional line under the name, and an optional
 * backstory on a plate that closes the header.
 */
const meta = {
	title: "Components/Item/ItemDisplay/Header/Text",
	component: ItemDisplay,
	parameters: { ...itemDisplayParameters },
	args: { item: baseRareFixture },
	render: renderItemDisplay,
} satisfies Meta<typeof ItemDisplay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Neither: the header ends on the base and price. */
export const Default: Story = {};

/** Description only: a line between the divider and the base and price. */
export const Description: Story = {
	args: { item: withHeaderText(DESCRIPTION, null) },
};

/** Lore only: a plate below the base and price. */
export const Lore: Story = {
	args: { item: withHeaderText(null, LORE) },
};

/** Both the description and the lore plate. */
export const DescriptionAndLore: Story = {
	args: { item: withHeaderText(DESCRIPTION, LORE) },
};
