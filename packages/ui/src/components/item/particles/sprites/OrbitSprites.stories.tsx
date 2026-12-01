import type { Meta, StoryObj } from "@storybook/react-vite";
import { generateBackgroundUrl } from "@tme/library/src/misc/generateBackgroundUrl";
import type { JSX } from "react";
import { OrbitSprites, type OrbitSpritesProps } from "./OrbitSprites";

const SPIDERS = [1, 2, 3, 4].map((index) => {
	return generateBackgroundUrl(
		`{backgroundPath}/themes/infested/infestedSpider${index}.png`,
	);
});

/**
 * Painted sprites circling the middle of their box on a tilted ring, behind
 * whatever sits at z-index 2 on the far half and in front of it on the near
 * half. On the card the box is centred on the header art; here a plain disc
 * stands in for it.
 */
const meta = {
	title: "Components/Item/Parts/Effects/OrbitSprites",
	component: OrbitSprites,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		images: SPIDERS,
		size: "SMALL",
		amount: 6,
		flap: null,
	},
	render: (props: OrbitSpritesProps): JSX.Element => {
		return (
			<div style={{ position: "relative", width: "360px", height: "220px" }}>
				<div
					style={{
						position: "absolute",
						left: "110px",
						top: "40px",
						width: "140px",
						height: "140px",
						borderRadius: "50%",
						background: "radial-gradient(circle, #c9a2ff 0%, #5b2a8a 70%)",
						zIndex: 2,
					}}
				/>
				<OrbitSprites
					images={props.images}
					size={props.size}
					amount={props.amount}
					flap={props.flap}
				/>
			</div>
		);
	},
} satisfies Meta<typeof OrbitSprites>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Circling the disc, passing behind it and in front of it. */
export const Default: Story = {};

/** Turning over like coins as they circle. */
export const Coins: Story = {
	args: { flap: "COIN", size: "MEDIUM" },
};
