import type { Meta, StoryObj } from "@storybook/react-vite";
import { equipmentDetails } from "@tme/library/src/item/equipment/equipment.details";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { PIP_LAYOUTS } from "@tme/shared/src/types/itemAppearance";
import { veilpiercerFixture } from "../../../fixtures/items/veilpiercerFixture";
import { Header, type HeaderProps } from "./Header";

/** The item card header: name, rarity, base equipment type, and price. */
const meta = {
	title: "Components/Item/Parts/Header",
	component: Header,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#040510" }],
		},
	},
	argTypes: {
		pips: { control: "select", options: PIP_LAYOUTS },
	},
	render: (props: HeaderProps) => (
		<div style={{ background: "#040510", width: "460px", padding: "28px" }}>
			<Header
				name={props.name}
				rarity={props.rarity}
				baseTitle={props.baseTitle}
				currency={props.currency}
				description={props.description}
				lore={props.lore}
				pips={props.pips}
			/>
		</div>
	),
} satisfies Meta<typeof Header>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		name: veilpiercerFixture.name,
		rarity: veilpiercerFixture.rarity,
		baseTitle: veilpiercerFixture.getEquipmentLabel(),
		currency: veilpiercerFixture.currency,
	},
};

/** Low-value common equipment. */
export const Common: Story = {
	args: {
		name: "Iron Dagger",
		rarity: Rarity.Common,
		baseTitle: equipmentDetails[Equipment.Dagger].title,
		currency: 2,
	},
};

/** Uncommon equipment: no background glow. */
export const Uncommon: Story = {
	args: {
		name: "Thornwhisper",
		rarity: Rarity.Uncommon,
		baseTitle: equipmentDetails[Equipment.Rapier].title,
		currency: 250,
	},
};

/** Mid-tier rare equipment. */
export const Rare: Story = {
	args: {
		name: "Stormcaller Bow",
		rarity: Rarity.Rare,
		baseTitle: equipmentDetails[Equipment.Longbow].title,
		currency: 500,
	},
};

/** Very rare equipment: stronger glow, no shimmer yet. */
export const VeryRare: Story = {
	args: {
		name: "Gloamweave Cloak",
		rarity: Rarity.VeryRare,
		baseTitle: equipmentDetails[Equipment.Relic].title,
		currency: 8000,
	},
};

/** High-value legendary equipment: shimmering gold name and price. */
export const Legendary: Story = {
	args: {
		name: "Dawnbreaker",
		rarity: Rarity.Legendary,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 50000,
	},
};

/** An artifact: six diamonds, tiled into a cluster unless the appearance picks another layout. */
export const Artifact: Story = {
	args: {
		name: "The Ashen Vow",
		rarity: Rarity.Artifact,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 250000,
		pips: "CLUSTER",
	},
};

/** An artifact whose diamonds swell toward the middle. */
export const ArtifactGraduated: Story = {
	args: {
		name: "The Ashen Vow",
		rarity: Rarity.Artifact,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 250000,
		pips: "GRADUATED",
	},
};

/** An artifact whose diamonds turn outward in a ring. */
export const ArtifactRosette: Story = {
	args: {
		name: "The Ashen Vow",
		rarity: Rarity.Artifact,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 250000,
		pips: "ROSETTE",
	},
};

/** A short description between the divider and the base and price. */
export const WithDescription: Story = {
	args: {
		name: "Stormcaller Bow",
		rarity: Rarity.Rare,
		baseTitle: equipmentDetails[Equipment.Longbow].title,
		currency: 500,
		description: "The string thrums before every storm.",
	},
};

/** Lore on a plate that closes the header. */
export const WithLore: Story = {
	args: {
		name: "Dawnbreaker",
		rarity: Rarity.Legendary,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 50000,
		lore: "Forged on the first morning after the long night, it has never once been sheathed in darkness.",
	},
};

/** Both a description and lore. */
export const WithDescriptionAndLore: Story = {
	args: {
		name: "Dawnbreaker",
		rarity: Rarity.Legendary,
		baseTitle: equipmentDetails[Equipment.Greatsword].title,
		currency: 50000,
		description: "A gilded blade that hums softly when drawn.",
		lore: "Forged on the first morning after the long night, it has never once been sheathed in darkness.",
	},
};
