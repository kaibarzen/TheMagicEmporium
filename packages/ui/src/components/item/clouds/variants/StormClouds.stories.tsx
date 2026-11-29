import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { CloudStoryFrame } from "../CloudStoryFrame";
import { StormClouds } from "./StormClouds";

/**
 * Dark storm clouds riding high over the line, with lightning striking down out of them now and then.
 */
const meta = {
	title: "Components/Item/Parts/Clouds/Variants/Storm",
	component: StormClouds,
	parameters: {
		layout: "centered",
	},
	render: () => (
		<CloudStoryFrame rarity={Rarity.Artifact}>
			<StormClouds />
		</CloudStoryFrame>
	),
} satisfies Meta<typeof StormClouds>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
