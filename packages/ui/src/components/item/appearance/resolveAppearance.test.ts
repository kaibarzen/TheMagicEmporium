import { describe, expect, it } from "bun:test";
import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { RARITY_COLOR } from "@tme/library/src/item/rarity";
import { legendarySkulltakerFixture } from "../../../fixtures/items/legendarySkulltakerFixture";
import { veryRarePerfectFixture } from "../../../fixtures/items/veryRarePerfectFixture";
import { CloudVariant } from "../clouds/CloudDecoration";
import { CornerVariant } from "../corners/CardCorners";
import { CornerDetail } from "../corners/cornerDetail";
import { metalFromColor, RARITY_METAL } from "../metal/metal";
import {
	emberAmount,
	fullSmokeAmount,
	SMOKE_AMOUNT,
	spriteAmount,
} from "../particles/particleAmount";
import { sparkleAmount } from "../sparkles/sparkleDensity";
import { cycleAccent, cycleMetal } from "./colorCycle";
import { resolveAppearance } from "./resolveAppearance";

describe("resolveAppearance", () => {
	it("gives artifacts HEAT haze, TRIGRAMS runes and a CHASE border on AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.haze).toBe("HEAT");
		expect(appearance.header.runes).toBe("TRIGRAMS");
		expect(appearance.effects.border).toBe("CHASE");
		expect(appearance.effects.cracks).toBeNull();
	});

	it("leaves haze, runes, border and cracks off other rarities on AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Legendary;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.haze).toBeNull();
		expect(appearance.header.runes).toBeNull();
		expect(appearance.effects.border).toBeNull();
		expect(appearance.effects.cracks).toBeNull();
	});

	it("tiles artifact diamonds into a CLUSTER on AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.pips).toBe("CLUSTER");
	});

	it("keeps the diamond layout the appearance asks for", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;
		item.appearance = { header: { pips: "ROSETTE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.pips).toBe("ROSETTE");
	});

	it("gives any rarity the haze, runes, border and cracks it asks for", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Rare;
		item.appearance = {
			header: { haze: "HEAT", runes: "TRIGRAMS" },
			effects: { border: "CHASE", cracks: "GEMS" },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.haze).toBe("HEAT");
		expect(appearance.header.runes).toBe("TRIGRAMS");
		expect(appearance.effects.border).toBe("CHASE");
		expect(appearance.effects.cracks).toBe("GEMS");
	});

	it("turns off what an artifact would wear when set to NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;
		item.appearance = {
			header: { haze: "NONE", runes: "NONE" },
			effects: { border: "NONE" },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.haze).toBeNull();
		expect(appearance.header.runes).toBeNull();
		expect(appearance.effects.border).toBeNull();
	});

	it("gives any rarity socketed corners when asked for", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Uncommon;
		item.appearance = { corners: "SOCKETED" };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.corners?.detail).toBe(CornerDetail.Socketed);
	});

	it("gives artifacts socketed corners", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.corners?.detail).toBe(CornerDetail.Socketed);
	});

	it("shows no background by default, whatever the modifiers", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(legendarySkulltakerFixture);

		// ASSERT
		expect(appearance.background.image).toBeNull();
	});

	it("uses an explicit background URL", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { background: { image: "art/custom.jpg" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.image).toBe("art/custom.jpg");
	});

	it("hides the background when set to NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { background: { image: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.image).toBeNull();
	});

	it("blurs the background partially by default", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.background.blur).toBe("PARTIAL");
	});

	it("uses the chosen background blur", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { background: { blur: "FULL" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.blur).toBe("FULL");
	});

	it("shows no edge images by default", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.background.top).toBeNull();
		expect(appearance.background.bottom).toBeNull();
	});

	it("softens an edge image LIGHT unless it asks for another blur", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: {
				top: { image: "art/roots.png" },
				bottom: { image: "art/rubble.png", blur: "MEDIUM" },
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top).toEqual({
			image: "art/roots.png",
			blur: "LIGHT",
			guess: false,
		});
		expect(appearance.background.bottom).toEqual({
			image: "art/rubble.png",
			blur: "MEDIUM",
			guess: false,
		});
	});

	it("looks for no AUTO edge images without background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { top: { image: "AUTO" }, bottom: { image: "AUTO" } },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top).toBeNull();
		expect(appearance.background.bottom).toBeNull();
	});

	it("looks for AUTO edge images next to the background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { background: { image: "backgrounds/cave.jpg" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top).toEqual({
			image: "backgrounds/cave.top.png",
			blur: "LIGHT",
			guess: true,
		});
		expect(appearance.background.bottom).toEqual({
			image: "backgrounds/cave.bottom.png",
			blur: "LIGHT",
			guess: true,
		});
	});

	it("turns an edge off when its image is NONE, even with background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { image: "backgrounds/cave.jpg", top: { image: "NONE" } },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top).toBeNull();
		expect(appearance.background.bottom?.image).toBe(
			"backgrounds/cave.bottom.png",
		);
	});

	it("prefers an explicit edge image over the one next to the background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: {
				image: "backgrounds/cave.jpg",
				top: { image: "art/roots.png" },
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top?.image).toBe("art/roots.png");
		expect(appearance.background.top?.guess).toBe(false);
	});

	it("softens an edge image LIGHT when its blur is AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { top: { image: "art/roots.png", blur: "AUTO" } },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top?.blur).toBe("LIGHT");
	});

	it("hides an edge whose image is NONE, whatever its blur", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { top: { image: "NONE", blur: "LIGHT" } },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.background.top).toBeNull();
	});

	it("looks for no AUTO icon frame without background art", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.icon.frame).toBeNull();
	});

	it("looks for an AUTO icon frame next to the background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { background: { image: "art/cave.jpg" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.icon.frame).toEqual({
			image: "art/cave.frame.png",
			guess: true,
		});
	});

	it("lays the chosen frame over the icon", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { image: "art/cave.jpg" },
			icon: { frame: "art/frame.png" },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.icon.frame).toEqual({
			image: "art/frame.png",
			guess: false,
		});
	});

	it("drops the icon frame when set to NONE, even with background art", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			background: { image: "art/cave.jpg" },
			icon: { frame: "NONE" },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.icon.frame).toBeNull();
	});

	it("looks for a cut-out of the base icon as header art by default", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.base = Equipment.Longsword;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.image).toEndWith(".cutout.png");
	});

	it("drops the header art when set to NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { header: { image: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.image).toBeNull();
	});

	it("decorates the header by rarity when left on AUTO", () => {
		// ARRANGE
		const common = new AbstractItem();
		common.rarity = Rarity.Common;
		const legendary = new AbstractItem();
		legendary.rarity = Rarity.Legendary;

		// ACT
		const commonAppearance = resolveAppearance(common);
		const legendaryAppearance = resolveAppearance(legendary);

		// ASSERT
		expect(commonAppearance.header.deco).toBeNull();
		expect(legendaryAppearance.header.deco).toBe(CloudVariant.Puffy);
	});

	it("decorates the header with the chosen cloud design", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Common;
		item.appearance = { header: { deco: "RUYI" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.deco).toBe(CloudVariant.Ruyi);
	});

	it("leaves the header line bare when the deco is NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { header: { deco: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.header.deco).toBeNull();
	});

	it("tilts by rarity when left on AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Legendary;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.tilt).toBe("STRONG");
	});

	it("tilts a common card when told to", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Common;
		item.appearance = { effects: { tilt: "MILD" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.tilt).toBe("MILD");
	});

	it("sparkles and reveals a perfect roll when left on AUTO", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.secondary = veryRarePerfectFixture.secondary;
		item.tertiary = veryRarePerfectFixture.tertiary;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).toEqual({
			style: "MAGIC",
			amount: sparkleAmount("MEDIUM", 4),
		});
		expect(appearance.effects.reveal).toBe("CIRCLE");
	});

	it("sparkles artifacts in their accent colour whatever they rolled", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).toEqual({
			style: "ACCENT",
			amount: sparkleAmount("MEDIUM", item.getModifiers().length),
		});
	});

	it("sparkles in the chosen colour", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;
		item.appearance = { effects: { sparkleStyle: "MAGIC" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles?.style).toBe("MAGIC");
	});

	it("keeps an artifact free of sparkles when they are NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Artifact;
		item.appearance = { effects: { sparkles: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).toBeNull();
	});

	it("keeps an ordinary roll free of sparkles and reveal", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.effects.sparkles).toBeNull();
		expect(appearance.effects.reveal).toBeNull();
	});

	it("sparkles at the chosen intensity and reveals along with it", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.appearance = { effects: { sparkles: "STRONG" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles?.amount).toBe(
			sparkleAmount("STRONG", item.primary.length),
		);
		expect(appearance.effects.reveal).toBe("CIRCLE");
	});

	it("silences a perfect roll when sparkles are NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.secondary = veryRarePerfectFixture.secondary;
		item.tertiary = veryRarePerfectFixture.tertiary;
		item.appearance = { effects: { sparkles: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).toBeNull();
		expect(appearance.effects.reveal).toBeNull();
	});

	it("reveals without sparkles when a reveal is chosen", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { reveal: "CIRCLE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).toBeNull();
		expect(appearance.effects.reveal).toBe("CIRCLE");
	});

	it("uses fret corners that grow more elaborate with rarity when left on AUTO", () => {
		// ARRANGE
		const common = new AbstractItem();
		common.rarity = Rarity.Common;
		const legendary = new AbstractItem();
		legendary.rarity = Rarity.Legendary;

		// ACT
		const commonAppearance = resolveAppearance(common);
		const legendaryAppearance = resolveAppearance(legendary);

		// ASSERT
		expect(commonAppearance.corners).toEqual({
			variant: CornerVariant.Fret,
			detail: CornerDetail.Bracket,
		});
		expect(legendaryAppearance.corners).toEqual({
			variant: CornerVariant.Fret,
			detail: CornerDetail.Ornate,
		});
	});

	it("uses the chosen fret corners whatever the rarity", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Common;
		item.appearance = { corners: "ORNATE" };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.corners).toEqual({
			variant: CornerVariant.Fret,
			detail: CornerDetail.Ornate,
		});
	});

	it("uses the diamond corners when chosen", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { corners: "DIAMOND" };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.corners?.variant).toBe(CornerVariant.Diamond);
	});

	it("leaves the corners bare when set to NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { corners: "NONE" };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.corners).toBeNull();
	});

	it("skips the reveal of a perfect roll when set to NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.secondary = veryRarePerfectFixture.secondary;
		item.tertiary = veryRarePerfectFixture.tertiary;
		item.appearance = { effects: { reveal: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sparkles).not.toBeNull();
		expect(appearance.effects.reveal).toBeNull();
	});

	it("shows no smoke when left on AUTO", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.effects.smoke).toBeNull();
	});

	it("shows no smoke when it is NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { smoke: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.smoke).toBeNull();
	});

	it("fills the bottom of the card with smoke of the chosen colour", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { smoke: "WHITE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.smoke).toEqual({
			style: "WHITE",
			amount: SMOKE_AMOUNT,
		});
	});

	it("fills the whole card with smoke that grows with the card", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { smoke: "BLACK_FULL" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.smoke).toEqual({
			style: "BLACK_FULL",
			amount: fullSmokeAmount(item.getModifiers().length),
		});
	});

	it("shows no embers when left on AUTO", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.effects.embers).toBeNull();
	});

	it("shows no embers when they are NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { embers: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.embers).toBeNull();
	});

	it("sends up embers of the chosen colour, more on longer cards", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.appearance = { effects: { embers: "GOLDEN" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.embers).toEqual({
			style: "GOLDEN",
			amount: emberAmount(item.primary.length),
		});
	});

	it("shows no sprites when left on AUTO", () => {
		// ARRANGE & ACT
		const appearance = resolveAppearance(new AbstractItem());

		// ASSERT
		expect(appearance.effects.sprites).toBeNull();
	});

	it("shows no sprites when they are NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { sprites: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites).toBeNull();
	});

	it("sends small, flat sprites at a medium amount unless told otherwise", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.primary = veryRarePerfectFixture.primary;
		item.appearance = {
			effects: { sprites: { motion: "CRAWL", images: ["spider.png"] } },
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites).toEqual({
			motion: "CRAWL",
			images: ["spider.png"],
			size: "SMALL",
			amount: spriteAmount("CRAWL", "MEDIUM", item.primary.length),
			flap: null,
		});
	});

	it("keeps the chosen flap", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			effects: {
				sprites: { motion: "WANDER", images: ["moth.png"], flap: "WINGS" },
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites?.flap).toBe("WINGS");
	});

	it("keeps sprites flat when their flap is NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			effects: {
				sprites: { motion: "FALL", images: ["coin.png"], flap: "NONE" },
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites?.flap).toBeNull();
	});

	it("shows sprites instead of embers when both are set", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			effects: {
				embers: "BLACK",
				sprites: { motion: "CRAWL", images: ["spider.png"] },
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites?.motion).toBe("CRAWL");
		expect(appearance.effects.embers).toBeNull();
	});

	it("keeps the embers when the sprites are NONE", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { embers: "BLACK", sprites: "NONE" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.embers?.style).toBe("BLACK");
	});

	it("keeps the chosen sprite size and amount", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = {
			effects: {
				sprites: {
					motion: "FALL",
					images: ["petal.png"],
					size: "LARGE",
					amount: "STRONG",
				},
			},
		};

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.sprites?.size).toBe("LARGE");
		expect(appearance.effects.sprites?.amount).toBe(
			spriteAmount("FALL", "STRONG", 0),
		);
	});

	it("keeps a holo gleam as chosen", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { effects: { gleam: "HOLO" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.effects.gleam).toBe("HOLO");
	});

	it("colours the card by its rarity by default", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.VeryRare;

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors).toEqual({
			accent: RARITY_COLOR[Rarity.VeryRare],
			metal: RARITY_METAL[Rarity.VeryRare],
			cycles: false,
		});
	});

	it("uses the chosen accent colour", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Legendary;
		item.appearance = { colors: { accent: "#3fd0c9" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors.accent).toBe("#3fd0c9");
		expect(appearance.colors.metal).toBe(RARITY_METAL[Rarity.Legendary]);
	});

	it("mixes the metal from the chosen metal colour", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Common;
		item.appearance = { colors: { accent: "AUTO", metal: "#7f9bb8" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors.accent).toBe(RARITY_COLOR[Rarity.Common]);
		expect(appearance.colors.metal).toEqual(metalFromColor("#7f9bb8"));
	});

	it("loops the accent through the listed colours", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Rare;
		item.appearance = { colors: { accent: ["#ffd166", "#9d0208"] } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors.accent).toBe(cycleAccent(["#ffd166", "#9d0208"]));
		expect(appearance.colors.metal).toBe(RARITY_METAL[Rarity.Rare]);
		expect(appearance.colors.cycles).toBe(true);
	});

	it("loops the metal through the listed colours", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.rarity = Rarity.Rare;
		item.appearance = { colors: { metal: ["#3fd0c9", "#7f9bb8"] } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors.accent).toBe(RARITY_COLOR[Rarity.Rare]);
		expect(appearance.colors.metal).toEqual(
			metalFromColor(cycleMetal(["#3fd0c9", "#7f9bb8"])),
		);
		expect(appearance.colors.cycles).toBe(true);
	});

	it("holds still with fixed colours", () => {
		// ARRANGE
		const item = new AbstractItem();
		item.appearance = { colors: { accent: "#3fd0c9", metal: "#7f9bb8" } };

		// ACT
		const appearance = resolveAppearance(item);

		// ASSERT
		expect(appearance.colors.cycles).toBe(false);
	});
});
