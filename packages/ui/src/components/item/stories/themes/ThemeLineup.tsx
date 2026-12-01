import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import type { Rarity } from "@tme/library/src/item/item.types";
import { type JSX, useMemo } from "react";
import { themedItemFixture } from "../../../../fixtures/items/themedItemFixture";
import { ItemDisplay } from "../../ItemDisplay";
import { pickThemeBases } from "./pickThemeBases";

/**
 * How many cards a lineup shows. Two cards sit side by side without
 * wrapping, so a story stays one card tall in the docs page.
 */
const CARD_COUNT = 2;

/** Scale that fits two cards side by side in the docs page's column */
export const DOCS_ZOOM = 0.85;

export interface ThemeLineupProps {
	/** Identifier of a shipped theme, such as "TME.WITCHFIRE_LOUD" */
	identifier: string;
	/** Rarity of every card; must be one the theme rolls on */
	rarity: Rarity;
	/** Scales the cards, so both fit narrow places such as the docs page. Defaults to 1 */
	zoom?: number;
}

/**
 * One shipped theme applied, the way the forge applies it, to two different
 * bases side by side. Every mount rolls the theme's pools again, so
 * reloading the story shows other variants.
 */
export const ThemeLineup = (props: ThemeLineupProps): JSX.Element => {
	const items = useMemo((): AbstractItem[] => {
		return pickThemeBases(props.identifier, props.rarity, CARD_COUNT).map(
			(base) => {
				return themedItemFixture(props.identifier, props.rarity, base);
			},
		);
	}, [props.identifier, props.rarity]);

	return (
		<div
			style={{
				display: "flex",
				flexWrap: "nowrap",
				alignItems: "flex-start",
				gap: "32px",
				padding: "40px",
				background: "#040510",
				zoom: props.zoom ?? 1,
			}}
		>
			{items.map((item) => (
				<ItemDisplay key={item.base} item={item} />
			))}
		</div>
	);
};
