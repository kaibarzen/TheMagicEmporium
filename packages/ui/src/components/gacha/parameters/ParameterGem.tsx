import type { JSX } from "react";
import { Padlock } from "./Padlock";
import styles from "./ParameterGem.module.css";
import { type Glyph, ParameterGlyph } from "./ParameterGlyph";

interface ParameterGemProps {
	glyph: Glyph;
	locked: boolean;
	/**
	 * Shows an open padlock: the envelope or wish breaks any existing lock on
	 * this parameter. A wish can unlock, change and lock again, so both
	 * padlocks may show at once.
	 */
	unlocks: boolean;
	/**
	 * Adds a halo, used while a preview changes this parameter
	 */
	highlighted: boolean;
}

/**
 * The diamond that carries a parameter's glyph. Open gems are solid gold,
 * locked gems turn black and carry a small padlock top right. An open padlock
 * bottom left marks a parameter whose locks get broken. Fills its parent, which
 * sets the size (20px on the rail).
 */
export const ParameterGem = (props: ParameterGemProps): JSX.Element => {
	const diamondClasses = [
		styles.diamond,
		props.locked ? styles.diamondLocked : "",
		props.highlighted ? styles.diamondHighlighted : "",
	].join(" ");

	return (
		<span className={styles.root}>
			<span className={diamondClasses} />
			<span
				className={`${styles.glyph} ${props.locked ? styles.glyphLocked : ""}`}
			>
				<ParameterGlyph glyph={props.glyph} />
			</span>
			{props.locked && (
				<span className={styles.lock}>
					<Padlock
						className={styles.lockIcon}
						open={false}
						strokeWidth={3.6}
						label={"Locked"}
					/>
				</span>
			)}
			{props.unlocks && (
				<span className={styles.unlock}>
					<Padlock
						className={styles.lockIcon}
						open={true}
						strokeWidth={3.6}
						label={"Unlocks"}
					/>
				</span>
			)}
		</span>
	);
};
