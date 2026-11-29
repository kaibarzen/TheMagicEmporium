import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { Item as RealItem } from "@tme/library/src/item/Item";
import { namespace } from "@tme/shared/src/namespaceConfig";
import type { Actor5e } from "@tme/shared/src/types/actor5e";
import {
	type EnvelopeFlag,
	type GachaItem5e,
	GachaItemType,
	type WishFlag,
} from "@tme/shared/src/types/GachaItem5e";
import { makeAutoObservable, runInAction } from "mobx";
import { envelopeOfCommonFolkFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfCommonFolk";
import { envelopeOfHighBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfHighBlessing";
import { envelopeOfSealedCrimsonBlessingFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfSealedCrimsonBlessing";
import { envelopeOfTheSilkRoadFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfTheSilkRoad";
import { envelopeOfUnfoundPotentialFixture } from "../../../fixtures/gacha/envelopes/EnvelopeOfUnfoundPotential";
import { wishOfCertaintyFixture } from "../../../fixtures/gacha/wishes/WishOfCertainty";
import { wishOfCrackedFateFixture } from "../../../fixtures/gacha/wishes/WishOfCrackedFate";
import { wishOfDewdropFixture } from "../../../fixtures/gacha/wishes/WishOfDewdrop";
import { wishOfDisciplineFixture } from "../../../fixtures/gacha/wishes/WishOfDiscipline";
import { wishOfGreedFixture } from "../../../fixtures/gacha/wishes/WishOfGreed";
import { wishOfRisingLanternsFixture } from "../../../fixtures/gacha/wishes/WishOfRisingLanterns";
import { wishOfTheBlindMonkFixture } from "../../../fixtures/gacha/wishes/WishOfTheBlindMonk";
import type { Gacha } from "./Gacha";
import { MAX_WISH_SLOTS, PullProcess } from "./PullProcess";

export type Envelope = GachaItem5e<EnvelopeFlag>;

export type Wish = GachaItem5e<WishFlag>;

export interface AvailableWish {
	item: Wish;
	locked: boolean;
}

/**
 * The envelope and wishes that feed a pull, in the order their operations apply
 */
export interface InputSelection {
	envelope: Envelope | null;
	wishes: (Wish | null)[];
}

/**
 * A hovered envelope or wish, and the selection the pull would have if it were
 * picked. `replaces` is whatever currently sits in that slot.
 */
export interface InputPreview {
	item: Envelope | Wish;
	replaces: Envelope | Wish | null;
	selection: InputSelection;
}

export class Inventory {
	private gacha: Gacha;
	private readonly actor: Actor5e | null = null;

	/**
	 * Doing any sort of animation during foundry document updates causes them to massively lag <br/>
	 * We queue up all updates and push them during artificial downtime where no animation is running <br/>
	 * Currently there is no safeguard against abuse, the user can reload the page before confirming for free previews
	 */
	private foundryQueue: (() => Promise<unknown>)[] = [];
	public isSyncing: boolean = false;

	public envelopeSelected: Envelope | null = null;
	public isEnvelopeSelectOpen: boolean = false;

	public wishesSelected: (GachaItem5e<WishFlag> | null)[] = Array.from(
		{ length: MAX_WISH_SLOTS },
		() => null,
	);
	public isWishSelectOpen: boolean[] = Array.from(
		{ length: MAX_WISH_SLOTS },
		() => false,
	);

	/**
	 * Set while the player hovers an envelope or wish they could pick, so the
	 * parameter rail can show what that pick would change
	 */
	public preview: InputPreview | null = null;

	/**
	 * Foundry mutates item documents outside MobX, so observers reading
	 * item data (e.g. quantities) never re-render on their own. Item getters
	 * read this counter and Foundry's document hooks bump it, turning every
	 * item change into a MobX update.
	 */
	private itemsVersion: number = 0;
	private hookIds: { hook: string; id: number }[] = [];

	constructor(gacha: Gacha, actor?: Actor5e) {
		makeAutoObservable(this);
		this.gacha = gacha;
		this.actor = actor ?? null;
		this.registerFoundryHooks();
	}

	private registerFoundryHooks = (): void => {
		// No actor means fixture mode (Storybook), where Hooks doesn't exist
		if (!this.actor || typeof Hooks === "undefined") {
			return;
		}
		const actorId = this.actor.id;
		for (const hook of ["createItem", "updateItem", "deleteItem"]) {
			const id = Hooks.on(hook, (item: { actor?: { id: string } | null }) => {
				if (item.actor?.id === actorId) {
					this.invalidateItems();
				}
			});
			this.hookIds.push({ hook, id });
		}
	};

	public invalidateItems = (): void => {
		this.itemsVersion += 1;
	};

	public dispose = (): void => {
		for (const entry of this.hookIds) {
			Hooks.off(entry.hook, entry.id);
		}
		this.hookIds = [];
	};

	public getActorEnvelopes = (): GachaItem5e<EnvelopeFlag>[] => {
		// Subscribe observers to Foundry-driven item changes (see itemsVersion)
		void this.itemsVersion;
		if (!this.actor) {
			return [
				envelopeOfCommonFolkFixture,
				envelopeOfTheSilkRoadFixture,
				envelopeOfUnfoundPotentialFixture,
				envelopeOfHighBlessingFixture,
				envelopeOfSealedCrimsonBlessingFixture,
			];
		}
		return this.actor.items.filter((item) => {
			if (item.system.quantity <= 0) {
				return false;
			}

			return (
				(item as unknown as GachaItem5e).flags[namespace.gacha.id]?.type ===
				GachaItemType.Envelope
			);
		}) as unknown as GachaItem5e<EnvelopeFlag>[];
	};

	public getActorWishes = (): GachaItem5e<WishFlag>[] => {
		// Subscribe observers to Foundry-driven item changes (see itemsVersion)
		void this.itemsVersion;
		if (!this.actor) {
			return [
				wishOfGreedFixture,
				wishOfCertaintyFixture,
				wishOfCrackedFateFixture,
				wishOfRisingLanternsFixture,
				wishOfDewdropFixture,
				wishOfDisciplineFixture,
				wishOfTheBlindMonkFixture,
			];
		}
		return this.actor.items.filter((item) => {
			if (item.system.quantity <= 0) {
				return false;
			}

			return (
				(item as unknown as GachaItem5e).flags[namespace.gacha.id]?.type ===
				GachaItemType.Wish
			);
		}) as unknown as GachaItem5e<WishFlag>[];
	};

	public setEnvelope(envelope: Envelope | null): void {
		this.envelopeSelected = envelope;
		this.preview = null;
		this.gacha.onInputUpdate();
	}

	public setWish = (index: number, item: Wish | null): void => {
		this.wishesSelected[index] = item;
		this.preview = null;
		this.gacha.onInputUpdate();
	};

	/**
	 * Previews picking `envelope` in place of the current one. Hovering the
	 * envelope that is already selected changes nothing, so it clears the preview.
	 */
	public previewEnvelope = (envelope: Envelope): void => {
		if (envelope.id === this.envelopeSelected?.id) {
			this.preview = null;
			return;
		}
		this.preview = {
			item: envelope,
			replaces: this.envelopeSelected,
			selection: { envelope, wishes: [...this.wishesSelected] },
		};
	};

	/**
	 * Previews putting `wish` into slot `index`. Hovering the wish already in
	 * that slot changes nothing, so it clears the preview.
	 */
	public previewWish = (index: number, wish: Wish): void => {
		const current = this.getWish(index);
		if (wish.id === current?.id) {
			this.preview = null;
			return;
		}
		const wishes = [...this.wishesSelected];
		wishes[index] = wish;
		this.preview = {
			item: wish,
			replaces: current,
			selection: { envelope: this.envelopeSelected, wishes },
		};
	};

	public clearPreview = (): void => {
		this.preview = null;
	};

	public getWish = (index: number): GachaItem5e<WishFlag> | null => {
		return this.wishesSelected[index] ?? null;
	};

	public getAvailableWishes = (index: number): AvailableWish[] => {
		return this.getActorWishes().map((wish) => ({
			item: wish,
			locked: this.wishesSelected.some((selected, slotIndex) => {
				if (!selected || !wish) {
					return false;
				}

				return (
					selected.flags[namespace.gacha.id].id ===
						wish.flags[namespace.gacha.id].id && slotIndex !== index
				);
			}),
		}));
	};

	/**
	 * Resolves the pull a selection produces: the envelope's operations first,
	 * then each open wish slot's in order
	 */
	public resolve = (selection: InputSelection): PullProcess => {
		return PullProcess.fromSlots(
			selection.envelope?.flags[namespace.gacha.id].operations ?? [],
			selection.wishes.map(
				(wish) => wish?.flags[namespace.gacha.id].operations ?? [],
			),
		);
	};

	public resolveSelected = (): PullProcess => {
		return this.resolve({
			envelope: this.envelopeSelected,
			wishes: this.wishesSelected,
		});
	};

	/**
	 * Empties and closes every wish slot from `open` onwards. Those slots never
	 * apply to the pull, so clearing them leaves the pull unchanged.
	 */
	public closeWishSlotsFrom = (open: number): void => {
		for (let index = open; index < MAX_WISH_SLOTS; index++) {
			this.wishesSelected[index] = null;
			this.isWishSelectOpen[index] = false;
		}
	};

	public queueConsumeItem = (): void => {
		if (!this.actor) {
			return;
		}

		const items = [...this.wishesSelected, this.envelopeSelected];
		const toUpdate: { _id: string; system: { quantity: number } }[] = [];
		const toDelete: string[] = [];

		for (const item of items) {
			if (!item) {
				continue;
			}
			if (item.system.quantity >= 2) {
				toUpdate.push({
					_id: item.id,
					system: { quantity: item.system.quantity - 1 },
				});
			} else {
				toDelete.push(item.id);
			}
		}

		runInAction(() => {
			if (
				this.envelopeSelected !== null &&
				toDelete.includes(this.envelopeSelected.id)
			) {
				this.envelopeSelected = null;
			}
			this.wishesSelected.forEach((wish, i) => {
				if (wish !== null && toDelete.includes(wish.id)) {
					this.wishesSelected[i] = null;
				}
			});
		});
		this.gacha.onInputUpdate();

		const actor = this.actor;
		if (toUpdate.length > 0) {
			this.foundryQueue.push(() =>
				actor.updateEmbeddedDocuments("Item", toUpdate),
			);
		}
		if (toDelete.length > 0) {
			this.foundryQueue.push(() =>
				actor.deleteEmbeddedDocuments("Item", toDelete),
			);
		}
	};

	public flushQueue = async (): Promise<void> => {
		return new Promise((resolve) => {
			if (this.foundryQueue.length === 0) {
				resolve();
			}
			runInAction(() => {
				// Changes trigger animations, so we wait before and after that
				this.isSyncing = true;
			});
			setTimeout(() => {
				Promise.all(this.foundryQueue.map((op) => op())).then(() => {
					runInAction(() => {
						this.foundryQueue = [];

						setTimeout(() => {
							runInAction(() => {
								this.isSyncing = false;
							});
							resolve();
						}, 600);
					});
				});
			}, 600);
		});
	};

	public closeAll = async (): Promise<void> => {
		this.preview = null;
		const closingActions: (() => void)[] = [];

		if (this.isEnvelopeSelectOpen) {
			closingActions.push(() => {
				this.isEnvelopeSelectOpen = false;
			});
		}

		this.isWishSelectOpen.forEach((isOpen, index) => {
			if (isOpen) {
				closingActions.push(() => {
					this.isWishSelectOpen[index] = false;
				});
			}
		});

		if (closingActions.length === 0) {
			return;
		}

		const delay = (): Promise<void> =>
			new Promise((resolve) => setTimeout(resolve, 200));

		for (const action of closingActions.reverse()) {
			await delay();
			runInAction(action);
		}

		await delay();
	};

	public queueAwardItems = (items: AbstractItem[]): void => {
		if (!this.actor) {
			return;
		}

		const toCreate = items.map((item) => RealItem.create(item).export());
		const actor = this.actor;
		this.foundryQueue.push(() =>
			actor.createEmbeddedDocuments("Item", toCreate),
		);
	};
}
