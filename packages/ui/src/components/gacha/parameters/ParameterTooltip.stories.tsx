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
		description:
			"Shifts the odds toward rarer items. Negative luck favours common ones.",
		details: { kind: ParameterDetailKind.None },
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
		description: "Which kinds of equipment can be drawn. Currently included:",
		details: {
			kind: ParameterDetailKind.List,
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
