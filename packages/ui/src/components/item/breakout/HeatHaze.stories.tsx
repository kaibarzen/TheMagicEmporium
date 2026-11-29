import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@tme/library/src/item/icon";
import { getCutoutUrl } from "../breakout/cutoutUrl";
import { HeatHaze, type HeatHazeProps } from "./HeatHaze";

/**
 * The heat haze filter on its own: hot air rippling through the item art.
 * The filter renders nothing itself, so the story applies it to a cut-out.
 */
const meta = {
	title: "Components/Item/Parts/Effects/HeatHaze",
	component: HeatHaze,
	parameters: {
		layout: "centered",
	},
	args: {
		id: "heat-haze-story",
	},
	render: (props: HeatHazeProps) => (
		<div style={{ padding: "24px", background: "#07091a" }}>
			<HeatHaze id={props.id} />
			<img
				src={getCutoutUrl(Icon.Greatsword)}
				alt="Greatsword"
				width={280}
				height={280}
				style={{ filter: `url(#${props.id})` }}
			/>
		</div>
	),
} satisfies Meta<typeof HeatHaze>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
