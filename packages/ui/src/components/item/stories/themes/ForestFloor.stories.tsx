import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Forest Floor theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Forest Floor",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.FOREST_FLOOR_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: always a new name; drooping ferns or a mossy branch with shelf fungi at the top, toadstools in moss or a mossy stone at the bottom, and the forest floor art, are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.FOREST_FLOOR_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always ferns or a mossy branch at the top, or toadstools or a mossy stone at the bottom; good chances for the forest floor art, white morning mist and mild sparkles. */
export const Moderate: Story = {
	args: { identifier: "TME.FOREST_FLOOR_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: parallax forest floor art, an edge at the top or bottom, golden motes drifting like pollen in sunlight, white mist, a sweeping gleam, sparkles and a strong tilt. */
export const Loud: Story = {
	args: { identifier: "TME.FOREST_FLOOR_LOUD", rarity: Rarity.Legendary },
};
