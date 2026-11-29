import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { Rarity } from "@tme/library/src/item/item.types";
import type { JSX } from "react";
import { ThemeIcons } from "./ThemeIcons";
import { DOCS_ZOOM, ThemeLineup, type ThemeLineupProps } from "./ThemeLineup";

/**
 * The Tentacled theme, applied exactly as the forge applies it: its icon
 * frames, then a row of cards per strength. Every pool rolls again on
 * reload, so reload a few times to see its variants.
 */
const meta = {
	title: "Themes/Tentacled",
	component: ThemeLineup,
	parameters: { layout: "fullscreen" },
	args: { identifier: "TME.TENTACLED_MODERATE", rarity: Rarity.Rare },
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

/** Quiet, at common: always a new name; tentacles at the top or bottom and the tentacle art are each only a chance. */
export const Quiet: Story = {
	args: { identifier: "TME.TENTACLED_QUIET", rarity: Rarity.Common },
};

/** Moderate, at rare: always tentacles at the top or bottom; good chances for the tentacle art and black smoke. */
export const Moderate: Story = {
	args: { identifier: "TME.TENTACLED_MODERATE", rarity: Rarity.Rare },
};

/** Loud, at legendary: everything at once: wobbling tentacle art, tentacles at the top or bottom, black embers and smoke. */
export const Loud: Story = {
	args: { identifier: "TME.TENTACLED_LOUD", rarity: Rarity.Legendary },
};
