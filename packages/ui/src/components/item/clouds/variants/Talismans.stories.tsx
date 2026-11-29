import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { CloudStoryFrame } from "../CloudStoryFrame";
import { Talismans } from "./Talismans";

/**
 * Yellow paper talismans hanging from a cord, written in cinnabar and fluttering, as if the item had to be sealed.
 */
const meta = {
	title: "Components/Item/Parts/Clouds/Variants/Talismans",
	component: Talismans,
	parameters: {
		layout: "centered",
	},
	render: () => (
		<CloudStoryFrame rarity={Rarity.Artifact}>
			<Talismans />
		</CloudStoryFrame>
	),
} satisfies Meta<typeof Talismans>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
