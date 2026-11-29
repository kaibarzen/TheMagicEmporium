import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { CloudStoryFrame } from "../CloudStoryFrame";
import { BronzeCauldrons } from "./BronzeCauldrons";

/**
 * An ancient bronze ding on each side, with an inscription round its belly.
 */
const meta = {
	title: "Components/Item/Parts/Clouds/Variants/Cauldrons",
	component: BronzeCauldrons,
	parameters: {
		layout: "centered",
	},
	render: () => (
		<CloudStoryFrame rarity={Rarity.Artifact}>
			<BronzeCauldrons />
		</CloudStoryFrame>
	),
} satisfies Meta<typeof BronzeCauldrons>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
