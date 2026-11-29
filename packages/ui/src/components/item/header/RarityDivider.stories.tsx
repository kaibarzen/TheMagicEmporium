import type { Meta, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_COLOR } from "@tme/library/src/item/rarity";
import { metalStyle } from "../metal/metal";
import { arrangeArtifactPips, arrangeRow } from "./pipLayout";
import { RarityDivider, type RarityDividerProps } from "./RarityDivider";

/**
 * The divider under the item name. Every rarity shows its diamonds in a row;
 * artifacts may arrange their six as a graduated row, a rosette or a cluster.
 * Shown at three times its size.
 */
const meta = {
	title: "Components/Item/Parts/RarityDivider",
	component: RarityDivider,
	parameters: {
		layout: "centered",
	},
	args: {
		arrangement: arrangeArtifactPips("CLUSTER"),
		fill: RARITY_COLOR[Rarity.Artifact],
	},
	render: (props: RarityDividerProps) => (
		<div
			style={{
				...metalStyle(Rarity.Artifact),
				background: "#040510",
				padding: "28px",
				zoom: 3,
			}}
		>
			<RarityDivider arrangement={props.arrangement} fill={props.fill} />
		</div>
	),
} satisfies Meta<typeof RarityDivider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An artifact's diamonds tiled into a cluster, its default */
export const Default: Story = {};

/** Six diamonds in a plain row */
export const Row: Story = {
	args: { arrangement: arrangeArtifactPips("ROW") },
};

/** Diamonds swelling from small at the ends to large in the middle */
export const Graduated: Story = {
	args: { arrangement: arrangeArtifactPips("GRADUATED") },
};

/** Diamonds turned outward in a ring around a bright hub */
export const Rosette: Story = {
	args: { arrangement: arrangeArtifactPips("ROSETTE") },
};

/** A legendary's five diamonds in a row */
export const LegendaryRow: Story = {
	args: {
		arrangement: arrangeRow(5),
		fill: RARITY_COLOR[Rarity.Legendary],
	},
};
