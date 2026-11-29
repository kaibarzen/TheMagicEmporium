import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_COLOR } from "@tme/library/src/item/rarity";
import type { CSSProperties } from "react";
import { RuneRing } from "./RuneRing";

/**
 * The ring of eight trigrams that turns behind an artifact's header art, with
 * a dotted inner ring turning the other way.
 */
const meta = {
	title: "Components/Item/Parts/Effects/RuneRing",
	component: RuneRing,
	parameters: {
		layout: "centered",
	},
	render: () => (
		<div
			style={
				{
					"--rarity-color": RARITY_COLOR[Rarity.Artifact],
					position: "relative",
					width: "360px",
					height: "360px",
					// The ring centres 50px above its container's top, where the header art sits
					paddingTop: "230px",
					boxSizing: "border-box",
					background: "#07091a",
				} as CSSProperties
			}
		>
			<div style={{ position: "relative" }}>
				<RuneRing />
			</div>
		</div>
	),
} satisfies Meta<typeof RuneRing>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
