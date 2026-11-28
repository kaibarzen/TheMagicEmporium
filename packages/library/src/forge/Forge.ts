import { equipmentRarity } from "../item/equipment/equipment.adjectives";
import { equipmentDetails } from "../item/equipment/equipment.details";
import { Equipment } from "../item/equipment/equipment.types";
import { Rarity } from "../item/item.types";
import { logger } from "../logger";
import { generateBackgroundUrl } from "../misc/generateBackgroundUrl";
import { pickRandom } from "../misc/pickRandom";
import type { Modifier } from "../modifiers/Modifier";
import type { Restriction } from "../modifiers/modifier.schema";
import { registry } from "../registry/Registry";
import type { Template } from "../schemas/forge/template.schema";
import { themeRegistry } from "../themes/ThemeRegistry";
import { ForgeProcess } from "./ForgeProcess";
import { DEFAULT_NAME_PATTERN, formatItemName } from "./itemName";
import { templateRegistry } from "./TemplateRegistry";

export interface GachaRevealProps {
	equipmentWhitelist: Equipment[];
	rarityLuck: number;
	modifierLuck: number;
	forcedRarity?: Rarity;
}

// TODO The forge is in a desperate need of a rework
export class Forge {
	/**
	 * Generate a complete random magic item, optionally forcing equipment type or rarity.
	 */
	public static random = (
		equipment?: Equipment,
		rarity?: Rarity,
		luck = 0,
	): ForgeProcess => {
		const template = Forge.getTemplate(luck, rarity);
		const process = new ForgeProcess();

		process.setBase(equipment ?? Forge.pickRandomEquipment());
		process.setRarity(template.rarity);
		Forge.generateGoldValue(process, template);
		Forge.generateModifiers(process, template);
		Forge.generateBackground(process, template);
		const namePattern = Forge.generateTheme(process, template);
		Forge.generateName(process, namePattern);

		return process;
	};

	public static getGachaAbstractItem = (props: GachaRevealProps) => {
		const process = new ForgeProcess();
		const template = this.getTemplate(props.rarityLuck, props.forcedRarity);
		const internalTemplate = {
			...template,
			luck: template.luck + props.modifierLuck,
		};

		process.setBase(
			props.equipmentWhitelist[
				Math.floor(Math.random() * props.equipmentWhitelist.length)
			],
		);
		process.setRarity(internalTemplate.rarity);
		Forge.generateGoldValue(process, internalTemplate);
		Forge.generateModifiers(process, internalTemplate);
		Forge.generateBackground(process, internalTemplate);
		const namePattern = Forge.generateTheme(process, internalTemplate);
		Forge.generateName(process, namePattern);

		return process.abstractItem;
	};

	/**
	 * Gives the item the background of its rolled modifiers, as often as the
	 * template's chance allows. Later modifiers win.
	 */
	private static generateBackground = (
		process: ForgeProcess,
		template: Template,
	): void => {
		if (Math.random() >= template.appearance.modifierBackground) {
			return;
		}
		const item = process.abstractItem;
		for (const applied of [
			...item.primary,
			...item.secondary,
			...item.tertiary,
		].reverse()) {
			const background = applied.modifier.getBackground(applied.float);
			if (background) {
				item.appearance = {
					...item.appearance,
					background: { image: generateBackgroundUrl(background) },
				};
				return;
			}
		}
	};

	/**
	 * Rolls a theme onto the item, as often as the template's chance allows,
	 * and lays its appearance over the item's. Returns the name pattern the
	 * theme picked, or null to keep the default name.
	 */
	private static generateTheme = (
		process: ForgeProcess,
		template: Template,
	): string | null => {
		if (Math.random() >= template.appearance.theme) {
			return null;
		}
		const theme = themeRegistry.pick(process.tags, process.abstractItem.rarity);
		if (theme === null) {
			return null;
		}
		return theme.applyTo(process.abstractItem);
	};

	private static rarityOrder = [
		Rarity.Common,
		Rarity.Uncommon,
		Rarity.Rare,
		Rarity.VeryRare,
		Rarity.Legendary,
	];

	private static getTemplate = (
		luck: number,
		forcedRarity?: Rarity,
	): Template => {
		const absLuck = Math.abs(luck);
		const floor = Math.trunc(absLuck);
		const fraction = absLuck - floor;
		const extraRolls = Math.random() < fraction ? floor + 1 : floor;
		const count = extraRolls + 1;

		const candidates = Array.from({ length: count }, () =>
			Forge.pickTemplate(forcedRarity),
		);

		if (count === 1) {
			return candidates[0];
		}

		return candidates.reduce((best, current) => {
			const bestRank = Forge.rarityOrder.indexOf(best.rarity);
			const currentRank = Forge.rarityOrder.indexOf(current.rarity);
			return luck > 0
				? currentRank > bestRank
					? current
					: best
				: currentRank < bestRank
					? current
					: best;
		});
	};

	private static pickTemplate = (rarity?: Rarity): Template => {
		const template = templateRegistry.pick(rarity);
		if (template === null) {
			const error = `No forge template can roll${rarity === undefined ? "" : ` for rarity ${rarity}`}, check that a template pack is enabled`;
			logger.notification.gm.error(error);
			throw new Error(error);
		}
		return template;
	};

	// ── Private generation steps ──────────────────────────────────────────────

	private static generateModifiers = (
		process: ForgeProcess,
		template: Template,
	): void => {
		const slots = [...template.slots];
		let remainingPoints = template.points;

		while (remainingPoints > 0 && slots.length > 0) {
			const index = Math.floor(Math.random() * slots.length);
			const slot = slots[index];
			slots.splice(index, 1);

			const modifier = Forge.getRandomModifier(process, slot);
			const float = Forge.generateFloat(template.luck);

			process.addModifier(slot, modifier, float);

			remainingPoints -= float;
		}
	};

	private static getRandomModifier = (
		process: ForgeProcess,
		slot: Restriction,
	): Modifier => {
		const totalWeight = registry.weighted.reduce(
			(sum, mod) => sum + mod.application.weight,
			0,
		);

		for (let attempt = 0; attempt < 10000; attempt++) {
			let remaining = Math.random() * totalWeight;

			for (const mod of registry.weighted) {
				remaining -= mod.application.weight;
				if (remaining <= 0) {
					if (process.canAdd(mod, slot)) return mod;
					break;
				}
			}
		}

		logger.notification.all.error(
			"Could not find a valid modifier for slot after 10000 attempts",
			{
				process,
			},
		);
		return registry.mapped["INTERNAL_EXHAUSTED"];
	};

	private static generateFloat = (luck: number): number => {
		const floor = Math.trunc(luck);
		const fraction = Math.abs(luck - floor);
		const sign = luck >= 0 ? 1 : -1;
		const amountRolled = Math.random() < fraction ? floor + sign : floor;

		if (amountRolled === 0) {
			return Math.random();
		}
		const rolls = Array.from(
			{ length: Math.abs(amountRolled) + 1 },
			Math.random,
		);
		return amountRolled > 0 ? Math.max(...rolls) : Math.min(...rolls);
	};

	private static generateGoldValue = (
		process: ForgeProcess,
		template: Template,
	): void => {
		const equipmentValue = equipmentDetails[process.abstractItem.base].value;
		process.abstractItem.currency = Math.floor(
			template.gold.min +
				Math.random() * template.gold.additional +
				equipmentValue * template.gold.equipmentValueImpact,
		);
	};

	/**
	 * Names the item after a pattern, the default one unless a theme picked
	 * another
	 */
	private static generateName = (
		process: ForgeProcess,
		pattern: string | null,
	): void => {
		const details = equipmentDetails[process.abstractItem.base];
		const base = details.altTitles?.length
			? pickRandom(details.altTitles)
			: details.title;
		const adjective = details.adjectives?.length
			? pickRandom(details.adjectives)
			: "";

		process.abstractItem.name = formatItemName(
			pattern ?? DEFAULT_NAME_PATTERN,
			{
				rarity: equipmentRarity[process.abstractItem.rarity],
				adjective,
				base,
			},
		);
	};

	private static pickRandomEquipment = (): Equipment => {
		const all = Object.values(Equipment);
		return all[Math.floor(Math.random() * all.length)];
	};
}
