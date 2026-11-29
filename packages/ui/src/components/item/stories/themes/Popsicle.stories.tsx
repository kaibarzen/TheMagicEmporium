import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Popsicle theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Popsicle",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.POPSICLE_MODERATE", rarity: Rarity.Rare },
	render: (
		props: ThemeLineupProps,
		context: StoryContext<ThemeLineupProps>,
	): JSX.Element => {
		return (
			<ThemeLineup
				identifier={props.identifier}
				rarity={props.rarity}
				zoom={context.viewMode === "docs" ? DOCS_ZOOM : 1}
			/>
		);
	},
} satisfies Meta<typeof ThemeLineup>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every icon frame the theme rolls, laid over the icons of a few bases. */
export const Default: Story = {
	name: "Icons",
	render: (props: ThemeLineupProps): JSX.Element => {
		return <ThemeIcons identifier={props.identifier} rarity={props.rarity} />;
	},
};

/** Quiet, at common: always a new name; a giant pastel ice pop hanging from the top or standing at the bottom, and the ice pop art, are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.POPSICLE_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always a giant ice pop at the top or bottom; good chances for the ice pop art, white cold mist and mild sparkles. */
export const Moderate: Story = {
	args: { identifier: "TME.POPSICLE_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: melting (wobbling) or parallax ice pop art, an edge, colour-shifting wisps, cold mist, a holo foil, sparkles and a strong tilt. */
export const Loud: Story = {
	args: { identifier: "TME.POPSICLE_LOUD", rarity: Rarity.Legendary },
};
