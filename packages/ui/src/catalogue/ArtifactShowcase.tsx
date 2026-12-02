import { Forge } from "@tme/library/src/forge/Forge";
import type { AbstractItem } from "@tme/library/src/item/AbstractItem";
import { type CSSProperties, type JSX, useMemo, useState } from "react";
import { FoundryIcon } from "../components/item/FoundryIcon";
import { ItemDisplay } from "../components/item/ItemDisplay";

export interface ArtifactShowcaseProps {
	/** Identifier of a registered artifact, such as "TME.SWEETFROST" */
	identifier: string;
}

const columnStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	alignItems: "center",
	gap: "16px",
};

const labelStyle: CSSProperties = {
	fontFamily: "Cinzel Decorative, serif",
	fontSize: "10px",
	letterSpacing: "1.5px",
	textTransform: "uppercase",
	color: "rgba(212,166,74,0.7)",
};

const buttonStyle: CSSProperties = {
	...labelStyle,
	background: "transparent",
	border: "1px solid rgba(212,166,74,0.4)",
	borderRadius: "4px",
	padding: "6px 14px",
	cursor: "pointer",
};

const forgeArtifact = (identifier: string): AbstractItem => {
	return Forge.artifact(identifier).abstractItem;
};

/**
 * One artifact, forged the way the GM forges it: its card and its Foundry
 * inventory icon. Reforge rolls the floats and modifiers its definition
 * leaves open again.
 */
export const ArtifactShowcase = (props: ArtifactShowcaseProps): JSX.Element => {
	const forged = useMemo((): AbstractItem => {
		return forgeArtifact(props.identifier);
	}, [props.identifier]);
	const [reforged, setReforged] = useState<AbstractItem | null>(null);

	// A reforge only counts for the artifact it was forged from
	const item = reforged?.artifact === props.identifier ? reforged : forged;

	return (
		<div style={columnStyle}>
			<span style={labelStyle}>{props.identifier}</span>
			<ItemDisplay item={item} />
			<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
				<FoundryIcon item={item} />
				<button
					type="button"
					style={buttonStyle}
					onClick={(): void => setReforged(forgeArtifact(props.identifier))}
				>
					Reforge
				</button>
			</div>
		</div>
	);
};
