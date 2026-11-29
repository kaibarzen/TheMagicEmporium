import type { Meta, StoryObj } from "@storybook/react-vite";
import { Glyph, ParameterGlyph } from "./ParameterGlyph";

/** The icon set used by the parameter rail, one glyph per pull parameter. */
const meta = {
	title: "Components/Gacha/Parameters/ParameterGlyph",
	component: ParameterGlyph,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		glyph: Glyph.Reveal,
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
			style={{
				padding: "40px",
				background: "#07091a",
				color: "#f0c96a",
				width: "48px",
				height: "48px",
			}}
		>
			<ParameterGlyph glyph={args.glyph} />
		</div>
	),
} satisfies Meta<typeof ParameterGlyph>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EyeClosed: Story = {
	args: { glyph: Glyph.EyeClosed },
};
