import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Spectral theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Spectral",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.SPECTRAL_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: a new name, wind or ruyi clouds, diamond corners. */
export const Quiet: Story = {
	args: { identifier: "TME.SPECTRAL_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: softened art, pale smoke and a sweeping gleam. */
export const Moderate: Story = {
	args: { identifier: "TME.SPECTRAL_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: drifting art, full pale smoke, wisps and holo foil. */
export const Loud: Story = {
	args: { identifier: "TME.SPECTRAL_LOUD", rarity: Rarity.Legendary },
};
