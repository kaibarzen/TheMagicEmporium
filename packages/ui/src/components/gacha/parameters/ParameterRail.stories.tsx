import type { Meta, StoryObj } from "@storybook/react-vite";
import type {
	EnvelopeFlag,
	GachaItem5e,
	WishFlag,
} from "@tme/shared/src/types/GachaItem5e";
import type { JSX } from "react";
import { useMemo } from "react";
import { GachaContext } from "../../../context/gacha/GachaContextProvider";
import { Gacha } from "../../../context/gacha/library/Gacha";
import { envelopeOfSealedCrimsonBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfSealedCrimsonBlessing";
import { envelopeOfTheAstralTideFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheAstralTide";
import { envelopeOfTheHeavyStrikeFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheHeavyStrike";
import { wishOfCrackedFateFixture } from "../../../fixtures/gacha/wishes/WishOfCrackedFate";
import { wishOfRisingLanternsFixture } from "../../../fixtures/gacha/wishes/WishOfRisingLanterns";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import { ParameterRail } from "./ParameterRail";

enum Scenario {
	Open = "Astral Tide",
	EnvelopeLock = "Sealed Crimson + Rising Lanterns",
	WishLock = "Astral Tide + Cracked Fate",
	NoEnvelope = "No envelope",
	PreviewEnvelope = "Astral Tide, hovering Heavy Strike",
	PreviewWish = "Astral Tide, hovering Blind Monk",
}

interface ScenarioInput {
	envelope: GachaItem5e<EnvelopeFlag> | null;
	wishes: GachaItem5e<WishFlag>[];
	hoveredEnvelope?: GachaItem5e<EnvelopeFlag>;
	hoveredWish?: GachaItem5e<WishFlag>;
}

const scenarios: Record<Scenario, ScenarioInput> = {
	[Scenario.Open]: { envelope: envelopeOfTheAstralTideFixture, wishes: [] },
	[Scenario.EnvelopeLock]: {
		envelope: envelopeOfSealedCrimsonBlessingFixture,
		wishes: [wishOfRisingLanternsFixture],
	},
	[Scenario.WishLock]: {
		envelope: envelopeOfTheAstralTideFixture,
		wishes: [wishOfCrackedFateFixture],
	},
	[Scenario.NoEnvelope]: { envelope: null, wishes: [] },
	[Scenario.PreviewEnvelope]: {
		envelope: envelopeOfTheAstralTideFixture,
		wishes: [],
		hoveredEnvelope: envelopeOfTheHeavyStrikeFixture,
	},
	[Scenario.PreviewWish]: {
		envelope: envelopeOfTheAstralTideFixture,
		wishes: [],
		hoveredWish: wishOfTheBlindMonkFixture,
	},
};

/**
 * The rail resolves everything from the gacha context, so each story seeds a
 * standalone Gacha with an envelope and wishes, exactly like a player would.
 */
const buildContext = (scenario: Scenario): Gacha => {
	const instance = new Gacha();
	const input = scenarios[scenario];
	instance.inventory.setEnvelope(input.envelope);
	input.wishes.forEach((wish, index) => {
		instance.inventory.setWish(index, wish);
	});
	if (input.hoveredEnvelope) {
		instance.inventory.previewEnvelope(input.hoveredEnvelope);
	}
	if (input.hoveredWish) {
		instance.inventory.previewWish(input.wishes.length, input.hoveredWish);
	}
	return instance;
};

interface ParameterRailStoryProps {
	scenario: Scenario;
}

const ParameterRailStory = (props: ParameterRailStoryProps): JSX.Element => {
	const context = useMemo(() => buildContext(props.scenario), [props.scenario]);
	return (
		<GachaContext.Provider value={context}>
			<div className="dark" style={{ padding: "48px", background: "#07091a" }}>
				<ParameterRail />
			</div>
		</GachaContext.Provider>
	);
};

/**
 * Bottom-right readout of the resolved pull parameters. Gold gems are open,
 * black gems with a padlock are locked by the envelope or a wish.
 */
const meta = {
	title: "Components/Gacha/Parameters/ParameterRail",
	component: ParameterRailStory,
	parameters: {
		layout: "centered",
		backgrounds: {
			default: "dark",
			values: [{ name: "dark", value: "#07091a" }],
		},
	},
	args: {
		scenario: Scenario.Open,
	},
	argTypes: {
		scenario: {
			control: "select",
			options: Object.values(Scenario),
		},
	},
	render: (args) => <ParameterRailStory scenario={args.scenario} />,
} satisfies Meta<typeof ParameterRailStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LockedByEnvelope: Story = {
	args: { scenario: Scenario.EnvelopeLock },
};

export const LockedByWish: Story = {
	args: { scenario: Scenario.WishLock },
};

export const PreviewingEnvelope: Story = {
	args: { scenario: Scenario.PreviewEnvelope },
};

export const PreviewingWish: Story = {
	args: { scenario: Scenario.PreviewWish },
};
