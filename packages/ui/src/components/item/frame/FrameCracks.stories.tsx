import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { CRACK_STYLES } from "@tme/shared/src/types/itemAppearance";
import { CornerStoryFrame } from "../corners/CornerStoryFrame";
import { FrameCracks, type FrameCracksProps } from "./FrameCracks";

/**
 * Glowing cracks in an artifact's frame, in each crack style. Off unless an
 * artifact asks for them. The seed lays them out, so one item always cracks
 * the same way.
 */
const meta = {
	title: "Components/Item/Parts/Effects/FrameCracks",
	component: FrameCracks,
	parameters: {
		layout: "centered",
	},
	args: {
		style: "GEMS",
		seed: "The Ashen Vow",
	},
	argTypes: {
		style: { control: "select", options: CRACK_STYLES },
	},
	render: (props: FrameCracksProps) => (
		<CornerStoryFrame rarity={Rarity.Artifact}>
			<FrameCracks style={props.style} seed={props.seed} />
		</CornerStoryFrame>
	),
} satisfies Meta<typeof FrameCracks>;

export default meta;

type Story = StoryObj<typeof meta>;

/** GEMS: fractures spread from the corner gems along the edges */
export const Default: Story = {};
