import type { Meta, StoryObj } from "@storybook/react-vite";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { buildItemEffects } from "../effects/buildItemEffects";
import { Tooltip } from "./Tooltip";

/**
 * Hover card of an envelope or wish in the selection orbit. The gold dot
 * is the orbit's center; the card grows away from it past the hovered item.
 */
const meta = {
	title: "Components/Gacha/Input/Tooltip",
	component: Tooltip,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		name: envelopeOfTheHeavyStrikeFixture.name,
		description: envelopeOfTheHeavyStrikeFixture.system.description.value,
		quantity: envelopeOfTheHeavyStrikeFixture.system.quantity,
		effects: buildItemEffects(envelopeOfTheHeavyStrikeFixture),
		position: { x: 160, y: 0 },
	},
	render: (args) => (
		<div
			className="dark"
			style={{ padding: "260px 320px", background: "#07091a" }}
		>
			<div style={{ position: "relative", width: "0", height: "0" }}>
				<div
					style={{
						position: "absolute",
						left: "-3px",
						top: "-3px",
						width: "6px",
						height: "6px",
						borderRadius: "50%",
						background: "#d4a64a",
					}}
				/>
				<Tooltip
					name={args.name}
					description={args.description}
					quantity={args.quantity}
					effects={args.effects}
					position={args.position}
					scaleFactor={args.scaleFactor}
				/>
			</div>
		</div>
	),
} satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Wish: Story = {
	args: {
		name: wishOfTheBlindMonkFixture.name,
		description: wishOfTheBlindMonkFixture.system.description.value,
		quantity: wishOfTheBlindMonkFixture.system.quantity,
		effects: buildItemEffects(wishOfTheBlindMonkFixture),
		position: { x: 0, y: -160 },
	},
};
