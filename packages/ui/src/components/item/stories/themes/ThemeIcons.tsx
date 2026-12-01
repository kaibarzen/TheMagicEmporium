import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import type { Rarity } from "@tme/library/src/item/item.types";
import { type JSX, useMemo } from "react";
import {
	framedItemFixture,
	shippedThemeFrames,
	themedItemFixture,
} from "../../../../fixtures/items/themedItemFixture";
import { PullItem } from "../../../gacha/pull/PullItem";
import { pickThemeBases } from "./pickThemeBases";

/** How many icons each frame row shows */
const ICON_COUNT = 4;

export interface ThemeIconsProps {
	/** Identifier of a shipped theme, such as "TME.WITCHFIRE_MODERATE" */
	identifier: string;
	/** Rarity of every item; must be one the theme rolls on */
	rarity: Rarity;
}

interface FrameRow {
	/** File name of the frame, or a note that the theme has none */
	label: string;
	items: AbstractItem[];
}

/** The file name at the end of a frame URL */
const fileName = (url: string): string => {
	return url.slice(url.lastIndexOf("/") + 1);
};

/**
 * Every icon frame a shipped theme can roll, one row per frame, laid over
 * the icons of a few different bases. A theme without frame art shows one
 * row of its rolled items, so the icons appear bare.
 */
export const ThemeIcons = (props: ThemeIconsProps): JSX.Element => {
	const rows = useMemo((): FrameRow[] => {
		const bases = pickThemeBases(props.identifier, props.rarity, ICON_COUNT);
		const frames = shippedThemeFrames(props.identifier);
		if (frames.length === 0) {
			return [
				{
					label: "No icon frames",
					items: bases.map((base) => {
						return themedItemFixture(props.identifier, props.rarity, base);
					}),
				},
			];
		}
		return frames.map((frame) => {
			return {
				label: fileName(frame),
				items: bases.map((base) => {
					return framedItemFixture(props.identifier, props.rarity, base, frame);
				}),
			};
		});
	}, [props.identifier, props.rarity]);

	return (
		<div
			className="dark"
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "40px",
				padding: "40px",
				background: "#07091a",
			}}
		>
			{rows.map((row) => (
				<section key={row.label}>
					<h3
						style={{
							margin: "0 0 16px",
							color: "#8a8fb0",
							font: "12px monospace",
							letterSpacing: "0.08em",
						}}
					>
						{row.label}
					</h3>
					<div style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}>
						{row.items.map((item) => (
							<PullItem key={item.base} item={item} visibility={4} />
						))}
					</div>
				</section>
			))}
		</div>
	);
};
