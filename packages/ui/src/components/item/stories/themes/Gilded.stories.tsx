import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Gilded theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Gilded",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.GILDED_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: a new name, star clouds and ornate corners. */
export const Quiet: Story = {
	args: { identifier: "TME.GILDED_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: star clouds, ornate corners, a gleam and a few sparkles. */
export const Moderate: Story = {
	args: { identifier: "TME.GILDED_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: golden embers, sparkles and a sweeping or holo gleam. */
export const Loud: Story = {
	args: { identifier: "TME.GILDED_LOUD", rarity: Rarity.Legendary },
};
