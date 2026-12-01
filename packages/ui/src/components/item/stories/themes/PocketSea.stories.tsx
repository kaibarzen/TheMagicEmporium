import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Pocket Sea theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Pocket Sea",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.POCKET_SEA_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: always a new name; a swell or coral edge along the bottom, and the whale or whirlpool art, are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.POCKET_SEA_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always a swell or coral edge along the bottom; good chances for the whale or whirlpool art, a few big fish and whales gliding slowly over the card, pale sea mist, a gleam and mild sparkles. */
export const Moderate: Story = {
	args: { identifier: "TME.POCKET_SEA_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: rippling (wobbling) or parallax sea art, a bottom edge, big fish and whales gliding slowly over the card (or, one in three, rising stars instead), sea mist, a holo or sweep gleam, sparkles and a strong tilt. */
export const Loud: Story = {
	args: { identifier: "TME.POCKET_SEA_LOUD", rarity: Rarity.Legendary },
};
