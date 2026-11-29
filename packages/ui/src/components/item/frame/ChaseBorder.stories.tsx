import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { CornerStoryFrame } from "../corners/CornerStoryFrame";
import { ChaseBorder } from "./ChaseBorder";

/**
 * CHASE: the card's border glowing, with two streaks of light
 * chasing each other round it.
 */
const meta = {
	title: "Components/Item/Parts/Effects/ChaseBorder",
	component: ChaseBorder,
	parameters: {
		layout: "centered",
	},
	render: () => (
		<CornerStoryFrame rarity={Rarity.Artifact}>
			<ChaseBorder />
		</CornerStoryFrame>
	),
} satisfies Meta<typeof ChaseBorder>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
