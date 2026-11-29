import { AnimatePresence } from "framer-motion";
import type { JSX } from "react";
import { useId, useState } from "react";
import { type Glyph, ParameterGlyph } from "./ParameterGlyph";
import styles from "./ParameterRow.module.css";
import { ParameterTooltip } from "./ParameterTooltip";
import type { ParameterDetails } from "./parameter.types";

export interface ParameterRowProps {
	label: string;
	value: string;
	glyph: Glyph;
	locked: boolean;
	description: string;
	details: ParameterDetails;
}

/**
 * One entry of the parameter rail: faint label, value and a gem holding the
 * parameter's glyph. Open gems are solid gold, locked gems turn black and
 * carry a small padlock. Hovering or focusing the row explains the parameter.
 */
export const ParameterRow = (props: ParameterRowProps): JSX.Element => {
	const [isOpen, setOpen] = useState<boolean>(false);
	const tooltipId = useId();
	const accessibleName = props.locked
		? `${props.label}: ${props.value} (locked)`
		: `${props.label}: ${props.value}`;

	const open = (): void => {
		setOpen(true);
	};

	const close = (): void => {
		setOpen(false);
	};

	return (
		<div className={styles.root} onMouseEnter={open} onMouseLeave={close}>
			<span className={styles.label} aria-hidden="true">
				{props.label}
			</span>
			<span className={styles.value} aria-hidden="true">
				{props.value}
			</span>
			<button
				type="button"
				className={styles.gem}
				aria-label={accessibleName}
				aria-describedby={isOpen ? tooltipId : undefined}
				onFocus={open}
				onBlur={close}
			>
				<span
					className={`${styles.diamond} ${props.locked ? styles.diamondLocked : ""}`}
				/>
				<span
					className={`${styles.glyph} ${props.locked ? styles.glyphLocked : ""}`}
				>
					<ParameterGlyph glyph={props.glyph} />
				</span>
				{props.locked && (
					<span className={styles.lock}>
						<svg
							className={styles.lockIcon}
							viewBox="0 0 24 24"
							role="img"
							aria-label="Locked"
						>
							<rect
								x="5"
								y="11"
								width="14"
								height="10"
								rx="1"
								fill="none"
								stroke="currentColor"
								strokeWidth={3.6}
							/>
							<path
								d="M8 11V8a4 4 0 0 1 8 0v3"
								fill="none"
								stroke="currentColor"
								strokeWidth={3.6}
								strokeLinecap="round"
							/>
						</svg>
					</span>
				)}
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
