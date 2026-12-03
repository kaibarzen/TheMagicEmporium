import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Bubblegum theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Bubblegum",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.BUBBLEGUM_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: always a new name; a gum edge along the top or bottom, and the cloud or bubble art, are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.BUBBLEGUM_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always a gum edge along the top or bottom; good chances for the cloud or bubble art, a few small bubbles floating up, pale mist, a gleam and mild sparkles. */
export const Moderate: Story = {
	args: { identifier: "TME.BUBBLEGUM_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: parallax or wobbling candy-sky art, a gum edge, star-filled bubbles floating up the card, mist, a holo or sweep gleam, sparkles and a strong tilt. */
export const Loud: Story = {
	args: { identifier: "TME.BUBBLEGUM_LOUD", rarity: Rarity.Legendary },
};
