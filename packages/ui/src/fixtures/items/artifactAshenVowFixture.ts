import { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { Equipment } from "@tme/library/src/item/equipment/equipment.types";
import { Rarity } from "@tme/library/src/item/item.types";
import { independentRevenantFixture } from "../modifiers/independent/independentRevenant";
import { linearFortitudeFixture } from "../modifiers/linear/linearFortitude";
import { tieredFuryFixture } from "../modifiers/tiered/tieredFury";
import { uniqueSoulboundFixture } from "../modifiers/unique/uniqueSoulbound";
import { uniqueWrathfulFixture } from "../modifiers/unique/uniqueWrathful";

/**
 * A one-of-a-kind artifact: a hand-written name, description and lore, and
 * modifiers chosen and rolled by hand rather than by the forge.
 */
export const artifactAshenVowFixture = new AbstractItem();
artifactAshenVowFixture.name = "The Ashen Vow";
artifactAshenVowFixture.rarity = Rarity.Artifact;
artifactAshenVowFixture.base = Equipment.Greatsword;
artifactAshenVowFixture.currency = 12000;
artifactAshenVowFixture.description =
	"Warm to the touch, and the edge never quite stops smoking.";
artifactAshenVowFixture.lore =
	"Quenched in the pyre of the last Ember Knight, who swore to burn until the war was won. The war ended a century ago. The blade did not get the message.";

artifactAshenVowFixture.primary = [
	{ modifier: uniqueSoulboundFixture, float: 1 },
	{ modifier: uniqueWrathfulFixture, float: 1 },
	{ modifier: tieredFuryFixture, float: 1 },
];

artifactAshenVowFixture.secondary = [
	{ modifier: independentRevenantFixture, float: 1 },
];

artifactAshenVowFixture.tertiary = [
	{ modifier: linearFortitudeFixture, float: 1 },
];
