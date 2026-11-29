import type { Meta, StoryObj } from "@storybook/react-vite";
import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	type EnvelopeFlag,
	Field,
	type GachaItem5e,
	NumberOperation,
} from "@tme/shared/src/types/GachaItem5e";
import type { JSX } from "react";
import { useMemo } from "react";
import { GachaContext } from "../../../context/gacha/GachaContextProvider";
import { Gacha } from "../../../context/gacha/library/Gacha";
import { MAX_WISH_SLOTS } from "../../../context/gacha/library/PullProcess";
import { envelopeOfTheAstralTideFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheAstralTide";
import { WishInput } from "./WishInput";

/**
 * The Astral Tide envelope with its wish slots limited to `openSlots`
 */
const limitWishSlots = (openSlots: number): GachaItem5e<EnvelopeFlag> => {
	const flag = envelopeOfTheAstralTideFixture.flags[namespace.gacha.id];
	return {
		...envelopeOfTheAstralTideFixture,
		flags: {
			[namespace.gacha.id]: {
				...flag,
				operations: [
					...flag.operations,
					{
						field: Field.WishAmount,
						op: NumberOperation.Set,
						value: openSlots,
					},
				],
			},
		},
	};
};

interface WishInputStoryProps {
	index: number;
	openSlots: number;
}

const WishInputStory = (props: WishInputStoryProps): JSX.Element => {
	const context = useMemo((): Gacha => {
		const instance = new Gacha();
		instance.inventory.setEnvelope(limitWishSlots(props.openSlots));
		return instance;
	}, [props.openSlots]);

	return (
		<GachaContext.Provider value={context}>
			<div className="dark" style={{ padding: "220px 240px" }}>
				<div style={{ display: "flex", gap: "16px" }}>
					<WishInput index={props.index} />
				</div>
			</div>
		</GachaContext.Provider>
	);
};

/**
 * Slot for selecting a wish to apply to a draw. `index` identifies which of the
 * four wish slots this input represents, `openSlots` how many slots the pull
 * opens. A slot past that count is closed and can't hold a wish.
 */
const meta = {
	title: "Components/Gacha/Input/WishInput",
	component: WishInputStory,
	parameters: {
		layout: "centered",
	},
	args: {
		index: 0,
		openSlots: MAX_WISH_SLOTS,
	},
	argTypes: {
		index: {
			control: { type: "range", min: 0, max: MAX_WISH_SLOTS - 1, step: 1 },
		},
		openSlots: {
			control: { type: "range", min: 0, max: MAX_WISH_SLOTS, step: 1 },
		},
	},
	render: (args) => {
		return <WishInputStory index={args.index} openSlots={args.openSlots} />;
	},
} satisfies Meta<typeof WishInputStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Closed: Story = {
	args: { index: 3, openSlots: 2 },
};
