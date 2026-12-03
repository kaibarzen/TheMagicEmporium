import type { Meta, StoryObj } from "@storybook/react-vite";
import { artifactRegistry } from "@tme/library/src/artifacts/ArtifactRegistry";
import type { JSX } from "react";
import {
	ArtifactShowcase,
	type ArtifactShowcaseProps,
} from "./ArtifactShowcase";

/**
 * Every shipped artifact, forged the way the GM forges it. Artifacts are read
 * from the global registry (populated in .storybook/preview.ts). Reforge
 * rolls the floats and modifiers an artifact leaves open again.
 */
const meta = {
	title: "Catalog/Artifacts",
	component: ArtifactShowcase,
	parameters: {
		layout: "fullscreen",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#040510" }],
		},
	},
	argTypes: {
		identifier: {
			control: { type: "select" },
			options: Object.keys(artifactRegistry.mapped),
		},
	},
	args: { identifier: "TME.SWEETFROST" },
	render: (props: ArtifactShowcaseProps): JSX.Element => {
		return (
			<div className="dark" style={{ background: "#040510", padding: "40px" }}>
				<ArtifactShowcase identifier={props.identifier} />
			</div>
		);
	},
} satisfies Meta<typeof ArtifactShowcase>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every registered artifact side by side */
export const Default: Story = {
	render: (): JSX.Element => {
		return (
			<div
				className="dark"
				style={{
					background: "#040510",
					padding: "40px",
					display: "flex",
					flexWrap: "wrap",
					gap: "40px",
				}}
			>
				{Object.keys(artifactRegistry.mapped).map(
					(identifier: string): JSX.Element => (
						<ArtifactShowcase key={identifier} identifier={identifier} />
					),
				)}
			</div>
		);
	},
};

/** Bonk's Stick of Diplomancy: a greatclub with the same +1 bludgeoning modifier five times, from tme.artifacts.json */
export const StickOfDiplomancy: Story = {
	args: { identifier: "TME.STICK_OF_DIPLOMANCY" },
};

/** Ventor's Gamble: a ring rolling each ability score from -3 to +3 on a neutral float, from tme.artifacts.json */
export const VentorsGamble: Story = {
	args: { identifier: "TME.VENTORS_GAMBLE" },
};

/** Sweetfrost: a popsicle greatsword whose wielder freezes every creature they kill into an ice statue, plus three random primary or secondary weapon modifiers, from tme.artifacts.json */
export const Sweetfrost: Story = {
	args: { identifier: "TME.SWEETFROST" },
};

/** Aether Ambrosia: a bottle of nectar from Olympus, resting on a cloud, that heals like a potion once per long rest and then refills, from tme.artifacts.json */
export const AetherAmbrosia: Story = {
	args: { identifier: "TME.AETHER_AMBROSIA" },
};

/** Mageblood: a belt that keeps one potion's effect on its wearer for good, who can no longer use potions, from tme.artifacts.json */
export const Mageblood: Story = {
	args: { identifier: "TME.MAGEBLOOD" },
};

/** Hell's Last Sale: a glowing-eyed horned helmet that lets you consume any number of consumables in one action, from tme.artifacts.json */
export const HellsLastSale: Story = {
	args: { identifier: "TME.HELLS_LAST_SALE" },
};

/** Isabelle's Scale: a scratched gold dragon scale that lets you decide who is friend or foe, and leaves no one neutral, from tme.artifacts.json */
export const IsabellesScale: Story = {
	args: { identifier: "TME.ISABELLES_SCALE" },
};

/** Lord Shaxx's Battle Standard: a war shield that always acts first, adds 2 AC and never flees, from tme.artifacts.json */
export const ShaxxsBattleStandard: Story = {
	args: { identifier: "TME.SHAXXS_BATTLE_STANDARD" },
};
