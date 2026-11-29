import type { Meta, StoryObj } from "@storybook/react-vite";
import { Glyph } from "./ParameterGlyph";
import { ParameterRow } from "./ParameterRow";
import { ChangeDirection, ParameterDetailKind } from "./parameter.types";

/**
 * A single parameter of the rail: label, value and its open or locked gem.
 * Hover the row (or focus the gem) to open its explanation tooltip.
 */
const meta = {
	title: "Components/Gacha/Parameters/ParameterRow",
	component: ParameterRow,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		label: "Reveals",
		value: "8",
		glyph: Glyph.Reveal,
		locked: false,
		description:
			"How many items are drawn and laid out in front of you to choose from.",
		details: { kind: ParameterDetailKind.None },
		comparing: false,
		change: null,
	},
	argTypes: {
		glyph: {
			control: "select",
			options: Object.values(Glyph),
		},
	},
	render: (args) => (
		<div
			className="dark"
			style={{ padding: "40px 40px 40px 340px", background: "#07091a" }}
		>
			<ParameterRow
				label={args.label}
				value={args.value}
				glyph={args.glyph}
				locked={args.locked}
				description={args.description}
				details={args.details}
				comparing={args.comparing}
				change={args.change}
			/>
		</div>
	),
} satisfies Meta<typeof ParameterRow>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Locked: Story = {
	args: {
		label: "Visibility",
		value: "Blind",
		glyph: Glyph.EyeClosed,
		locked: true,
		description: "What you can see of each item before you choose:",
		details: {
			kind: ParameterDetailKind.Checklist,
			entries: [
				{ text: "Image", included: false },
				{ text: "Name and type", included: false },
				{ text: "Rarity", included: false },
				{ text: "Modifiers", included: false },
			],
		},
	},
};

export const PreviewWorse: Story = {
	args: {
		value: "6",
		comparing: true,
		change: { from: "8", direction: ChangeDirection.Worse },
	},
};

export const PreviewBetter: Story = {
	args: {
		label: "Rarity Luck",
		value: "+2",
		glyph: Glyph.Star,
		description: "Makes rarer items more likely.",
		comparing: true,
		change: { from: "+1", direction: ChangeDirection.Better },
	},
};

export const PreviewUnchanged: Story = {
	args: {
		comparing: true,
		change: null,
	},
};
