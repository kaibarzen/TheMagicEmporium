import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Bloodbath theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Bloodbath",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.BLOODBATH_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: always a new name; a blood-soaked post or gauntlet at the bottom or drips or a hanging helmet at the top, and the blood pool art, are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.BLOODBATH_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always a blood-soaked post or gauntlet at the bottom or drips or a hanging helmet at the top; good chances for the blood pool art and black smoke. */
export const Moderate: Story = {
	args: { identifier: "TME.BLOODBATH_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: rippling blood pool art, an edge at the top or bottom, black smoke and a strong tilt. */
export const Loud: Story = {
	args: { identifier: "TME.BLOODBATH_LOUD", rarity: Rarity.Legendary },
};
