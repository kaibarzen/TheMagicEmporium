import type { Meta, StoryObj } from "@storybook/react-vite";
import { Padlock } from "./Padlock";

/**
 * The padlock used on gems, in tooltips and in lock notes. Shown large here;
 * in the UI it is 9 to 11px.
 */
const meta = {
	title: "Components/Gacha/Parameters/Padlock",
	component: Padlock,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		open: false,
		strokeWidth: 3,
		label: "Locked",
	},
	render: (args) => (
		<div
			className="dark"
			style={{ padding: "24px", background: "#07091a", color: "#f0c96a" }}
		>
			<div style={{ width: "48px", height: "48px" }}>
				<Padlock
					open={args.open}
					strokeWidth={args.strokeWidth}
					label={args.label}
				/>
			</div>
		</div>
	),
} satisfies Meta<typeof Padlock>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = {
	args: { open: true, label: "Unlocks" },
};
