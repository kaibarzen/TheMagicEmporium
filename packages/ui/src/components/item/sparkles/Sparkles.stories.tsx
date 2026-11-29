import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_COLOR } from "@tme/library/src/item/rarity";
import type { CSSProperties } from "react";
import { Sparkles } from "./Sparkles";

/**
 * Decorative animated sparkle overlay for item cards; `amount` controls the
 * number of particles, `style` their colours. The frame wears the artifact
 * accent, which ACCENT sparkles take their colour from.
 */
const meta = {
	title: "Components/Item/Parts/Effects/Sparkles",
	component: Sparkles,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		amount: 30,
		style: "MAGIC",
	},
	render: (args) => (
		<div
			style={
				{
					position: "relative",
					width: "460px",
					height: "300px",
					background: "linear-gradient(180deg, #0e1124 0%, #07091a 100%)",
					borderRadius: "4px",
					boxShadow: "inset 0 0 0 1px rgba(212, 166, 74, 0.35)",
					"--rarity-color": RARITY_COLOR[Rarity.Artifact],
				} as CSSProperties
			}
		>
			<Sparkles amount={args.amount} style={args.style} />
		</div>
	),
} satisfies Meta<typeof Sparkles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Default density of 30 particles. */
export const Default: Story = {};

/** In the card's accent colour, here the artifact's. */
export const Accent: Story = {
	args: {
		style: "ACCENT",
	},
};

/** Sparse — only a handful of particles. */
export const Few: Story = {
	args: {
		amount: 10,
	},
};

/** Dense — a heavy shower of particles. */
export const Many: Story = {
	args: {
		amount: 60,
	},
};
