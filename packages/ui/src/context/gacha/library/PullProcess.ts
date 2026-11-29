import { type AllOperations, Field } from "@tme/shared/src/types/GachaItem5e";
import { makeAutoObservable } from "mobx";
import { EquipmentInput } from "./EquipmentInput";
import { NumberInput } from "./NumberInput";

/**
 * Wish slots a pull has at most. A wish amount above this has no effect.
 */
export const MAX_WISH_SLOTS = 4;

export class PullProcess {
	public equipmentWhitelist = new EquipmentInput();
	public rarityLuck = new NumberInput({});
	public floatLuck = new NumberInput({});
	public revealAmount = new NumberInput({});
	public pickAmount = new NumberInput({});
	public visibilityLevel = new NumberInput({ default: 1 });
	public wishAmount = new NumberInput({});

	constructor() {
		makeAutoObservable(this);
	}

	/**
	 * Resolves a fresh pull process by applying the operations in order
	 */
	public static fromOperations = (operations: AllOperations[]): PullProcess => {
		const process = new PullProcess();
		for (const operation of operations) {
			process.applyOperation(operation);
		}
		return process;
	};

	/**
	 * Resolves a pull from the envelope's operations followed by each wish
	 * slot's. A slot only applies while it is open, so a wish can open or close
	 * the slots after its own, but never its own or an earlier one.
	 */
	public static fromSlots = (
		envelope: AllOperations[],
		wishSlots: AllOperations[][],
	): PullProcess => {
		const process = PullProcess.fromOperations(envelope);
		wishSlots.forEach((operations, index) => {
			if (index >= process.getWishSlots()) {
				return;
			}
			for (const operation of operations) {
				process.applyOperation(operation);
			}
		});
		return process;
	};

	public applyOperation = (operation: AllOperations): void => {
		switch (operation.field) {
			case Field.RarityLuck:
				this.rarityLuck.doOperation(operation);
				break;

			case Field.FloatLuck:
				this.floatLuck.doOperation(operation);
				break;

			case Field.RevealAmount:
				this.revealAmount.doOperation(operation);
				break;

			case Field.PickAmount:
				this.pickAmount.doOperation(operation);
				break;

			case Field.VisibilityLevel:
				this.visibilityLevel.doOperation(operation);
				break;

			case Field.EquipmentWhitelist:
				this.equipmentWhitelist.doOperation(operation);
				break;

			case Field.WishAmount:
				this.wishAmount.doOperation(operation);
				break;
		}
	};

	/**
	 * Number of open wish slots: the wish amount as a whole number between 0
	 * and MAX_WISH_SLOTS
	 */
	public getWishSlots = (): number => {
		return Math.min(
			MAX_WISH_SLOTS,
			Math.max(0, Math.floor(this.wishAmount.getValue())),
		);
	};

	/**
	 * Checks if a pull process is possible, doesn't account for an envelope to be required
	 */
	public isPossible = (): boolean => {
		if (this.revealAmount.getValue() <= 0) {
			return false;
		}

		if (this.pickAmount.getValue() <= 0) {
			return false;
		}

		if (this.equipmentWhitelist.getValue().length === 0) {
			return false;
		}

		return true;
	};
}
