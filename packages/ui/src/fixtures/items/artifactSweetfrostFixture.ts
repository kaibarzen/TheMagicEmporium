import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { independentRevenantFixture } from "../modifiers/independent/independentRevenant";
import { linearFortitudeFixture } from "../modifiers/linear/linearFortitude";
import { tieredFuryFixture } from "../modifiers/tiered/tieredFury";
import { uniqueSoulboundFixture } from "../modifiers/unique/uniqueSoulbound";

/**
 * A one-of-a-kind artifact: a hand-written name, description and lore, and
 * modifiers chosen and rolled by hand rather than by the forge.
 */
export const artifactSweetfrostFixture = new AbstractItem();
artifactSweetfrostFixture.name = "Sweetfrost";
artifactSweetfrostFixture.rarity = Rarity.Artifact;
artifactSweetfrostFixture.base = Equipment.Greatsword;
artifactSweetfrostFixture.currency = 6000;
artifactSweetfrostFixture.description =
	"A giant striped ice pop on a wooden stick, long as a greatsword. It never melts, and its edge is sharp as steel.";
artifactSweetfrostFixture.lore =
	"Climbers found it frozen in the ice near the snowy peaks of the Thunderkeep, with only its wooden stick showing. No one knows who left it there.";

artifactSweetfrostFixture.primary = [
	{ modifier: uniqueSoulboundFixture, float: 1 },
];

artifactSweetfrostFixture.secondary = [
	{ modifier: tieredFuryFixture, float: 1 },
	{ modifier: independentRevenantFixture, float: 1 },
	{ modifier: linearFortitudeFixture, float: 1 },
];
