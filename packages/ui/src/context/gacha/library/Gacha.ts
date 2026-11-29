import { namespace } from "@tme/shared/src/namespaceConfig";
import type { Actor5e } from "@tme/shared/src/types/actor5e";
import {
	type EnvelopeFlag,
	type GachaItem5e,
	GachaItemType,
	type WishFlag,
} from "@tme/shared/src/types/GachaItem5e";
import { makeAutoObservable } from "mobx";
import { type InputPreview, Inventory } from "./Inventory";
import { Orbiter } from "./Orbiter";
import { PullProcess } from "./PullProcess";
import { PullSelect } from "./PullSelect";

export type VisibilityLevel = 0 | 1 | 2 | 3 | 4;

/**
 * The pull a hovered envelope or wish would produce if it were picked
 */
export interface PullPreview extends InputPreview {
	process: PullProcess;
	visibility: VisibilityLevel;
}

/**
 * Clamps a raw visibility value onto the named levels
 */
export const toVisibilityLevel = (value: number): VisibilityLevel => {
	return Math.min(4, Math.max(0, Math.floor(value))) as VisibilityLevel;
};

/**
 * Without an envelope nothing hides the items, so everything is visible
 */
const resolveVisibility = (
	process: PullProcess,
	hasEnvelope: boolean,
): VisibilityLevel => {
	if (!hasEnvelope) {
		return 4;
	}
	return toVisibilityLevel(process.visibilityLevel.getValue());
};

export class Gacha {
	public orbiter: Orbiter = new Orbiter();
	public inventory: Inventory = new Inventory(this);
	public pullProcess = new PullProcess();
	public pullSelect = new PullSelect(this);

	public isOpen: boolean = true;

	constructor() {
		makeAutoObservable(this);
	}

	public onInputUpdate = (): void => {
		this.pullProcess = this.inventory.resolveSelected();
		this.inventory.closeWishSlotsFrom(this.pullProcess.getWishSlots());

		this.orbiter.adjustOrbiters(
			this.pullProcess.pickAmount.getValue(),
			this.pullProcess.revealAmount.getValue(),
		);
	};

	/**
	 * Whether wish slot `index` can hold a wish in the current pull
	 */
	public isWishSlotOpen = (index: number): boolean => {
		return index < this.pullProcess.getWishSlots();
	};

	public getVisibility = (): VisibilityLevel => {
		return resolveVisibility(
			this.pullProcess,
			this.inventory.envelopeSelected !== null,
		);
	};

	/**
	 * Resolves the hovered envelope or wish into the pull it would produce,
	 * or null while nothing is hovered
	 */
	public getPreview = (): PullPreview | null => {
		const preview = this.inventory.preview;
		if (preview === null) {
			return null;
		}
		const process = this.inventory.resolve(preview.selection);
		return {
			item: preview.item,
			replaces: preview.replaces,
			selection: preview.selection,
			process,
			visibility: resolveVisibility(
				process,
				preview.selection.envelope !== null,
			),
		};
	};

	/**
	 * Returns a value between -1 and 1 for UI and not the actual raw luck values
	 */
	public getLuck = () => {
		const totalLuck =
			this.pullProcess.floatLuck.getValue() +
			this.pullProcess.rarityLuck.getValue();
		return Math.min(1, Math.max(-1, totalLuck * 0.25)); // Internally cap it at -4 and +4 combined luck
	};

	public onConfirm = async () => {
		await this.inventory.closeAll();
		this.pullSelect.startProcess(this.pullProcess);
		this.inventory.queueConsumeItem();
		this.onInputUpdate();
	};

	public setOpen = (actor?: Actor5e, initial?: GachaItem5e) => {
		this.inventory.dispose();
		this.inventory = new Inventory(this, actor);
		this.onInputUpdate();

		if (
			initial &&
			initial.flags[namespace.gacha.id].type === GachaItemType.Envelope
		) {
			if (
				this.inventory
					.getActorEnvelopes()
					.includes(initial as GachaItem5e<EnvelopeFlag>)
			) {
				this.inventory.setEnvelope(initial as GachaItem5e<EnvelopeFlag>);
			}
		}

		if (
			initial &&
			initial.flags[namespace.gacha.id].type === GachaItemType.Wish
		) {
			if (
				this.inventory
					.getActorWishes()
					.includes(initial as GachaItem5e<WishFlag>)
			) {
				this.inventory.setWish(0, initial as GachaItem5e<WishFlag>);
			}
		}
		this.isOpen = true;
	};

	public setClosed = () => {
		this.inventory.dispose();
		this.isOpen = false;
	};
}

export const gacha = new Gacha();
