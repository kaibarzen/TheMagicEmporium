import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParameterGem } from "./ParameterGem";
import { Glyph } from "./ParameterGlyph";

/**
 * The gem shared by the parameter rail and the envelope and wish tooltips.
 * It fills its parent, so the story gives it the rail's 20px box.
 */
const meta = {
	title: "Components/Gacha/Parameters/ParameterGem",
	component: ParameterGem,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		glyph: Glyph.Reveal,
		locked: false,
		unlocks: false,
		highlighted: false,
	},
	argTypes: {
		glyph: {
			control: "select",
			options: Object.values(Glyph),
		},
	},
	render: (args) => (
		<div className="dark" style={{ padding: "40px", background: "#07091a" }}>
			<div style={{ width: "20px", height: "20px" }}>
				<ParameterGem
					glyph={args.glyph}
					locked={args.locked}
					unlocks={args.unlocks}
					highlighted={args.highlighted}
				/>
			</div>
		</div>
	),
} satisfies Meta<typeof ParameterGem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Locked: Story = {
	args: { glyph: Glyph.EyeClosed, locked: true },
};

export const Highlighted: Story = {
	args: { highlighted: true },
};

export const Unlocks: Story = {
	args: { unlocks: true },
};

export const UnlocksAndRelocks: Story = {
	args: { glyph: Glyph.EyeClosed, locked: true, unlocks: true },
};
