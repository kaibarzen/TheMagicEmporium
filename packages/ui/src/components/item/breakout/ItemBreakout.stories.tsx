import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@tme/library/src/item/icon";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_COLOR } from "@tme/library/src/item/rarity";
import { generateBackgroundUrl } from "@tme/library/src/misc/generateBackgroundUrl";
import { HAZE_STYLES, RUNE_STYLES } from "@tme/shared/src/types/itemAppearance";
import { CloudVariant, DEFAULT_CLOUD_VARIANT } from "../clouds/CloudDecoration";
import { metalStyle } from "../metal/metal";
import { getCutoutUrl } from "./cutoutUrl";
import { ItemBreakout } from "./ItemBreakout";

/**
 * Item art breaking out above the top of the card, resting on a golden line
 * with a cloud decoration.
 */
const meta = {
	title: "Components/Item/Parts/Breakout",
	component: ItemBreakout,
	parameters: {
		layout: "centered",
	},
	args: {
		src: getCutoutUrl(Icon.RoyalClothes),
		alt: "Royal clothes",
		rarityColor: "#ee7e3e",
		cloudVariant: DEFAULT_CLOUD_VARIANT,
		haze: null,
		runes: null,
		orbit: null,
	},
	argTypes: {
		cloudVariant: { control: "select", options: Object.values(CloudVariant) },
		rarityColor: { control: "color" },
		haze: { control: "select", options: [null, ...HAZE_STYLES] },
		runes: { control: "select", options: [null, ...RUNE_STYLES] },
	},
	render: (args) => (
		<div
			style={{
				...metalStyle(Rarity.VeryRare),
				width: "460px",
				padding: "278px 28px 40px",
				background: "linear-gradient(180deg, #0e1124 0%, #07091a 100%)",
			}}
		>
			<ItemBreakout
				src={args.src}
				alt={args.alt}
				rarityColor={args.rarityColor}
				cloudVariant={args.cloudVariant}
				haze={args.haze}
				runes={args.runes}
				orbit={args.orbit}
			/>
		</div>
	),
} satisfies Meta<typeof ItemBreakout>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With the star decoration */
export const Stars: Story = {
	args: { cloudVariant: CloudVariant.Stars },
};

/** No cloud decoration, just the golden line */
export const WithoutClouds: Story = {
	args: { cloudVariant: null },
};

/** Artifact: the item ripples like hot air over a forge */
export const HeatHaze: Story = {
	args: {
		src: getCutoutUrl(Icon.Greatsword),
		alt: "Greatsword",
		rarityColor: RARITY_COLOR[Rarity.Artifact],
		haze: "HEAT",
	},
};

/** Artifact: a ring of trigrams turns slowly behind the item */
export const RuneRing: Story = {
	args: {
		src: getCutoutUrl(Icon.Greatsword),
		alt: "Greatsword",
		rarityColor: RARITY_COLOR[Rarity.Artifact],
		runes: "TRIGRAMS",
	},
};

/** The ring writes each trigram as its Chinese name */
export const HanziRuneRing: Story = {
	args: {
		src: getCutoutUrl(Icon.Greatsword),
		alt: "Greatsword",
		rarityColor: RARITY_COLOR[Rarity.Artifact],
		runes: "HANZI",
	},
};

/** Sprites circling the item on a tilted ring, behind it on the far side and in front on the near side */
export const Orbit: Story = {
	args: {
		src: getCutoutUrl(Icon.Greatsword),
		alt: "Greatsword",
		rarityColor: RARITY_COLOR[Rarity.Legendary],
		orbit: {
			images: [1, 2, 3, 4].map((index) => {
				return generateBackgroundUrl(
					`{backgroundPath}/themes/infested/infestedSpider${index}.png`,
				);
			}),
			size: "MEDIUM",
			amount: 6,
			flap: null,
		},
	},
};
