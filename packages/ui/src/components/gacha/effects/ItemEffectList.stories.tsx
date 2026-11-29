import type { Meta, StoryObj } from "@storybook/react-vite";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { buildItemEffects } from "./buildItemEffects";
import { ItemEffectList } from "./ItemEffectList";

/**
 * Body of the envelope and wish tooltips: what the item does to the pull,
 * equipment it allows and the locks it sets or breaks.
 */
const meta = {
	title: "Components/Gacha/Effects/ItemEffectList",
	component: ItemEffectList,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		effects: buildItemEffects(envelopeOfTheHeavyStrikeFixture),
	},
	render: (args) => (
		<div
			className="dark"
			style={{ width: "234px", padding: "24px", background: "#07091a" }}
		>
			<ItemEffectList effects={args.effects} />
		</div>
	),
} satisfies Meta<typeof ItemEffectList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WishWithLock: Story = {
	args: {
		effects: buildItemEffects(wishOfTheBlindMonkFixture),
	},
};
