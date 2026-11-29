import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParameterDetailsView } from "./ParameterDetailsView";
import { ParameterDetailKind } from "./parameter.types";

/**
 * The detail block shared by parameter tooltips and envelope and wish
 * tooltips: a checklist, a titled list or a titled paragraph.
 */
const meta = {
	title: "Components/Gacha/Parameters/ParameterDetailsView",
	component: ParameterDetailsView,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		details: {
			kind: ParameterDetailKind.List,
			title: "Equipment included",
			entries: ["Club", "Greatclub", "Light Hammer", "Mace", "Maul"],
		},
	},
	render: (args) => (
		<div
			className="dark"
			style={{ width: "232px", padding: "24px", background: "#07091a" }}
		>
			<ParameterDetailsView details={args.details} />
		</div>
	),
} satisfies Meta<typeof ParameterDetailsView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checklist: Story = {
	args: {
		details: {
			kind: ParameterDetailKind.Checklist,
			entries: [
				{ text: "Image", included: true },
				{ text: "Name and type", included: true },
				{ text: "Rarity", included: false },
				{ text: "Modifiers", included: false },
			],
		},
	},
};

export const Text: Story = {
	args: {
		details: {
			kind: ParameterDetailKind.Text,
			title: "How it works",
			text: "Each item's rarity is rolled once, plus once more for every full point of luck, the rarest result is kept.",
		},
	},
};
