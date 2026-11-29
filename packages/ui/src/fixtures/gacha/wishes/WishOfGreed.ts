import { namespace } from "@tme/shared/src/namespaceConfig";
import {
	Field,
	type GachaItem5e,
	GachaItemType,
	NumberOperation,
	type WishFlag,
} from "@tme/shared/src/types/GachaItem5e";

export const wishOfGreedFixture: GachaItem5e<WishFlag> = {
	id: "fixture-wish-of-greed",
	img: "modules/the-magic-emporium/gacha/wishes/wishOfGreed.jpg",
	name: "Wish of Greed",
	isOwner: true,
	system: {
		quantity: 99,
		description: {
			value: "More. Always more. +2 Pulls, -1 Luck to Rarity, -1 Wish",
		},
	},
	flags: {
		[namespace.gacha.id]: {
			type: GachaItemType.Wish,
			id: "wish-of-greed",
			operations: [
				{ field: Field.PickAmount, op: NumberOperation.Add, value: 2 },
				{ field: Field.RarityLuck, op: NumberOperation.Subtract, value: 1 },
				{ field: Field.WishAmount, op: NumberOperation.Subtract, value: 1 },
			],
		},
	},
	update: async (data) => {
		if (data.system?.quantity !== undefined) {
			wishOfGreedFixture.system.quantity = data.system.quantity;
		}
	},
	delete: async () => {},
};
