import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParameterTooltip } from "./ParameterTooltip";
import { ParameterDetailKind } from "./parameter.types";

/**
 * Explanation card for a rail parameter. It anchors to the left of its row,
 * so the story places it inside a positioned box at the right edge.
 */
const meta = {
	title: "Components/Gacha/Parameters/ParameterTooltip",
	component: ParameterTooltip,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		id: "parameter-tooltip-story",
		label: "Rarity Luck",
		value: "+1",
		description: "Makes rarer items more likely.",
		details: {
			kind: ParameterDetailKind.Text,
			title: "How it works",
			text: "Each item's rarity is rolled once, plus once more for every full point of luck, and the rarest result is kept.",
		},
		locked: false,
	},
	render: (args) => (
		<div
			className="dark"
			style={{
				padding: "320px 40px 40px 320px",
				background: "#07091a",
			}}
		>
			<div style={{ position: "relative", width: "20px", height: "20px" }}>
				<ParameterTooltip
					id={args.id}
					label={args.label}
					value={args.value}
					description={args.description}
					details={args.details}
					locked={args.locked}
				/>
			</div>
		</div>
	),
} satisfies Meta<typeof ParameterTooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const VisibilityLocked: Story = {
	args: {
		label: "Visibility",
		value: "Moderate",
		description: "What you can see of each item before you choose:",
		details: {
			kind: ParameterDetailKind.Checklist,
			entries: [
				{ text: "Image", included: true },
				{ text: "Name and type", included: true },
				{ text: "Rarity", included: false },
				{ text: "Modifiers", included: false },
			],
		},
		locked: true,
	},
};

export const EquipmentRestricted: Story = {
	args: {
		label: "Equipment",
		value: "9 types",
		description: "Which kinds of equipment can be drawn.",
		details: {
			kind: ParameterDetailKind.List,
			title: "Included",
			entries: [
				"Club",
				"Greatclub",
				"Light Hammer",
				"Mace",
				"Quarterstaff",
				"Sling",
				"Flail",
				"Maul",
				"Warhammer",
			],
		},
		locked: false,
	},
};

export const EquipmentUnrestricted: Story = {
	args: {
		label: "Equipment",
		value: "All",
		description: "Which kinds of equipment can be drawn.",
		details: {
			kind: ParameterDetailKind.Text,
			title: "Included",
			text: "Every type of equipment.",
		},
		locked: false,
	},
};
