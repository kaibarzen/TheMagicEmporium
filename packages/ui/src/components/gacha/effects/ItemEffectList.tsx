import type { JSX } from "react";
import { Padlock } from "../parameters/Padlock";
import { ParameterDetailsView } from "../parameters/ParameterDetailsView";
import { ParameterGem } from "../parameters/ParameterGem";
import { ParameterDetailKind } from "../parameters/parameter.types";
import type { ItemEffects } from "./buildItemEffects";
import styles from "./ItemEffectList.module.css";

interface ItemEffectListProps {
	effects: ItemEffects;
}

/**
 * What an envelope or wish does, one gem row per effect, followed by any
 * equipment lists and notes about the locks it sets or breaks
 */
export const ItemEffectList = (props: ItemEffectListProps): JSX.Element => {
	const withDetails = props.effects.effects.filter(
		(effect) => effect.details.kind !== ParameterDetailKind.None,
	);

	return (
		<div className={styles.root}>
			{props.effects.effects.length > 0 && (
				<div className={styles.section}>
					<span className={styles.title}>{props.effects.title}</span>
					<ul className={styles.rows}>
						{props.effects.effects.map((effect) => (
							<li key={effect.key} className={styles.row}>
								<span className={styles.gem}>
									<ParameterGem
										glyph={effect.glyph}
										locked={effect.locked}
										unlocks={effect.unlocks}
										highlighted={false}
									/>
								</span>
								<span className={styles.label}>{effect.label}</span>
								<span
									className={`${styles.value} ${effect.worse ? styles.valueWorse : ""}`}
								>
									{effect.value}
								</span>
							</li>
						))}
					</ul>
				</div>
			)}
			{withDetails.map((effect) => (
				<ParameterDetailsView key={effect.key} details={effect.details} />
			))}
			{props.effects.notes.length > 0 && (
				<div className={styles.notes}>
					{props.effects.notes.map((note) => (
						<p key={note.text} className={styles.note}>
							<Padlock
								className={styles.lockIcon}
								open={note.unlocks}
								strokeWidth={3}
								label={null}
							/>
							{note.text}
						</p>
					))}
				</div>
			)}
		</div>
	);
};
