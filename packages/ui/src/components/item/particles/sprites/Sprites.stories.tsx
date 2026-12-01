import type { Meta, StoryObj } from "@storybook/react-vite";
import { generateBackgroundUrl } from "@tme/library/src/misc/generateBackgroundUrl";
import type { JSX } from "react";
import { Sprites, type SpritesProps } from "./Sprites";

const SPIDERS = [1, 2, 3, 4].map((index) => {
	return generateBackgroundUrl(
		`{backgroundPath}/themes/infested/infestedSpider${index}.png`,
	);
});

/**
 * Painted sprites moving over the card. `motion` picks how they move,
 * `size` the range every sprite rolls its size in and `amount` how many
 * there are. Shown with Infested's spiders on a plain card.
 */
const meta = {
	title: "Components/Item/Parts/Effects/Sprites",
	component: Sprites,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		motion: "CRAWL",
		images: SPIDERS,
		size: "SMALL",
		amount: 8,
		flap: null,
	},
	render: (props: SpritesProps): JSX.Element => {
		return (
			<div
				style={{
					position: "relative",
					width: "460px",
					height: "620px",
					background: "linear-gradient(180deg, #2a1838 0%, #120a1e 100%)",
					borderRadius: "4px",
					boxShadow: "inset 0 0 0 1px rgba(212, 166, 74, 0.35)",
				}}
			>
				<Sprites
					motion={props.motion}
					images={props.images}
					size={props.size}
					amount={props.amount}
					flap={props.flap}
				/>
			</div>
		);
	},
} satisfies Meta<typeof Sprites>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Crawling along the inside of the border in fits and starts. */
export const Default: Story = {};

/** A few big crawlers among the small ones. */
export const LargeCrawlers: Story = {
	args: { size: "LARGE", amount: 6 },
};

/** Fluttering down from the top, swaying and tumbling. */
export const Fall: Story = {
	args: { motion: "FALL", amount: 12 },
};

/** Floating up from the bottom, upright. */
export const Rise: Story = {
	args: { motion: "RISE", amount: 12 },
};

/** Winding over the whole card, fading in and out. */
export const Wander: Story = {
	args: { motion: "WANDER", size: "MEDIUM", amount: 6 },
};

/** Gliding slowly over the whole card on long, gentle curves. */
export const Swim: Story = {
	args: { motion: "SWIM", size: "LARGE", amount: 4 },
};

/** Swelling on the top border, then falling faster and faster. */
export const Drip: Story = {
	args: { motion: "DRIP", amount: 8 },
};

/** Popping out of the border, staying a while and shrinking away. */
export const Sprout: Story = {
	args: { motion: "SPROUT", size: "MEDIUM", amount: 8 },
};

/** Blowing across from left to right in gusts, tumbling. */
export const Gust: Story = {
	args: { motion: "GUST", size: "TINY", amount: 20 },
};

/** Hovering, darting a short hop and hovering again. */
export const Buzz: Story = {
	args: { motion: "BUZZ", amount: 6 },
};

/** Wandering with beating wings. */
export const WingsFlap: Story = {
	args: { motion: "WANDER", size: "MEDIUM", amount: 6, flap: "WINGS" },
};

/** Falling and turning over like coins. */
export const CoinFlap: Story = {
	args: { motion: "FALL", size: "MEDIUM", amount: 10, flap: "COIN" },
};
