import { isRarity, RARITY_COLOR } from "@tme/library/src/item/rarity";
import type { Actor5e } from "@tme/shared/src/types/actor5e.ts";

export const registerRarityBorderColors = (): void => {
	Hooks.on(
		"renderActorSheetV2",
		(_sheet: unknown, html: HTMLElement, actor: Actor5e, _token: unknown) => {
			html.querySelectorAll(".item").forEach((_element: Element) => {
				const element = _element as HTMLElement;
				const uuid = element.dataset["uuid"];

				const data = actor.items.find((item) => item.uuid === uuid);

				if (!data) {
					return;
				}

				const rarity = data.system.rarity;
				if (!isRarity(rarity)) {
					return;
				}

				const img = element.querySelector("img") as HTMLImageElement;
				img.style.borderColor = RARITY_COLOR[rarity];
			});
		},
	);
};
