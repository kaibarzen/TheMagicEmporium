import { AnimatePresence } from "framer-motion";
import type { JSX } from "react";
import { useId, useState } from "react";
import { ParameterGem } from "./ParameterGem";
import type { Glyph } from "./ParameterGlyph";
import styles from "./ParameterRow.module.css";
import { ParameterTooltip } from "./ParameterTooltip";
import {
	ChangeDirection,
	type ParameterChange,
	type ParameterDetails,
} from "./parameter.types";

export interface ParameterRowProps {
	label: string;
	value: string;
	glyph: Glyph;
	locked: boolean;
	description: string;
	details: ParameterDetails;
	/**
	 * True while the rail previews a hovered envelope or wish
	 */
	comparing: boolean;
	/**
	 * How the previewed pick changes this parameter, null when it doesn't
	 */
	change: ParameterChange | null;
}

const directionClasses: Record<ChangeDirection, string> = {
	[ChangeDirection.Better]: styles.better,
	[ChangeDirection.Worse]: styles.worse,
	[ChangeDirection.Neutral]: styles.neutral,
};

const describeRow = (props: ParameterRowProps): string => {
	const lock = props.locked ? " (locked)" : "";
	const previous =
		props.change !== null && props.change.from !== null
			? `, was ${props.change.from}`
			: "";
	return `${props.label}: ${props.value}${lock}${previous}`;
};

const rowClassName = (props: ParameterRowProps): string => {
	if (!props.comparing) {
		return styles.root;
	}
	if (props.change === null) {
		return `${styles.root} ${styles.comparing} ${styles.unchanged}`;
	}
	return `${styles.root} ${styles.comparing} ${styles.changed} ${directionClasses[props.change.direction]}`;
};

/**
 * One entry of the parameter rail: faint label, value and a gem holding the
 * parameter's glyph. Hovering or focusing the row explains the parameter.
 * While a hovered envelope or wish is previewed, changed rows show the old
 * value struck through and unchanged rows fade back.
 */
export const ParameterRow = (props: ParameterRowProps): JSX.Element => {
	const [isOpen, setOpen] = useState<boolean>(false);
	const tooltipId = useId();

	const open = (): void => {
		setOpen(true);
	};

	const close = (): void => {
		setOpen(false);
	};

	return (
		<div
			className={rowClassName(props)}
			onMouseEnter={open}
			onMouseLeave={close}
		>
			<span className={styles.label} aria-hidden="true">
				{props.label}
			</span>
			<span className={styles.value} aria-hidden="true">
				{props.change !== null && props.change.from !== null && (
					<>
						<span className={styles.previous}>{props.change.from}</span>
						<span className={styles.arrow}>→</span>
					</>
				)}
				<span className={styles.current}>{props.value}</span>
			</span>
			<button
				type="button"
				className={styles.gem}
				aria-label={describeRow(props)}
				aria-describedby={isOpen ? tooltipId : undefined}
				onFocus={open}
				onBlur={close}
			>
				<ParameterGem
					glyph={props.glyph}
					locked={props.locked}
					unlocks={false}
					highlighted={props.change !== null}
				/>
			</button>
			<AnimatePresence>
				{isOpen && (
					<ParameterTooltip
						id={tooltipId}
						label={props.label}
						value={props.value}
						description={props.description}
						details={props.details}
						locked={props.locked}
					/>
				)}
			</AnimatePresence>
		</div>
	);
};
