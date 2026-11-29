import { motion } from "framer-motion";
import type { JSX } from "react";
import styles from "./ParameterTooltip.module.css";
import { ParameterDetailKind, type ParameterDetails } from "./parameter.types";

export interface ParameterTooltipProps {
	id: string;
	label: string;
	value: string;
	description: string;
	details: ParameterDetails;
	locked: boolean;
}

const renderDetails = (details: ParameterDetails): JSX.Element | null => {
	switch (details.kind) {
		case ParameterDetailKind.None:
			return null;
		case ParameterDetailKind.Checklist:
			return (
				<ul className={styles.checklist}>
					{details.entries.map((entry) => (
						<li
							key={entry.text}
							className={`${styles.checkEntry} ${entry.included ? "" : styles.checkEntryHidden}`}
						>
							<svg
								className={styles.checkIcon}
								viewBox="0 0 24 24"
								role="img"
								aria-label={entry.included ? "Visible" : "Hidden"}
							>
								<path
									d={
										entry.included
											? "M5 12.5l4.5 4.5L19 7.5"
											: "M7 7l10 10M17 7L7 17"
									}
									fill="none"
									stroke="currentColor"
									strokeWidth={2.6}
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
							{entry.text}
						</li>
					))}
				</ul>
			);
		case ParameterDetailKind.List:
			return (
				<div className={styles.section}>
					<span className={styles.sectionTitle}>{details.title}</span>
					<ul className={styles.list}>
						{details.entries.map((entry) => (
							<li key={entry} className={styles.listEntry}>
								{entry}
							</li>
						))}
					</ul>
				</div>
			);
		case ParameterDetailKind.Text:
			return (
				<div className={styles.section}>
					<span className={styles.sectionTitle}>{details.title}</span>
					<p className={styles.sectionText}>{details.text}</p>
				</div>
			);
	}
};

/**
 * Hover card for a rail parameter: what it does, its current value, any
 * details (what is visible, which equipment is included) and its lock state
 */
export const ParameterTooltip = (props: ParameterTooltipProps): JSX.Element => {
	return (
		<motion.div
			id={props.id}
			role="tooltip"
			className={styles.root}
			initial={{ opacity: 0, x: 6 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: 6 }}
			transition={{ duration: 0.15, ease: "easeOut" }}
		>
			<div className={styles.card}>
				<div className={styles.header}>
					<span className={styles.name}>{props.label}</span>
					<span className={styles.value}>{props.value}</span>
				</div>
				<div className={styles.divider}>
					<div className={styles.dividerLine} />
					<div className={styles.dividerDiamond} />
					<div className={styles.dividerLine} />
				</div>
				<p className={styles.desc}>{props.description}</p>
				{renderDetails(props.details)}
				{props.locked && (
					<div className={styles.locked}>
						<svg
							className={styles.lockIcon}
							viewBox="0 0 24 24"
							aria-hidden="true"
						>
							<rect
								x="5"
								y="11"
								width="14"
								height="10"
								rx="1"
								fill="none"
								stroke="currentColor"
								strokeWidth={3}
							/>
							<path
								d="M8 11V8a4 4 0 0 1 8 0v3"
								fill="none"
								stroke="currentColor"
								strokeWidth={3}
								strokeLinecap="round"
							/>
						</svg>
						Locked. Other wishes can't change this value.
					</div>
				)}
			</div>
		</motion.div>
	);
};
