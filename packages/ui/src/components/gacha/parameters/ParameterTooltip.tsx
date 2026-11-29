import { motion } from "framer-motion";
import type { JSX } from "react";
import { Padlock } from "./Padlock";
import { ParameterDetailsView } from "./ParameterDetailsView";
import styles from "./ParameterTooltip.module.css";
import type { ParameterDetails } from "./parameter.types";

export interface ParameterTooltipProps {
	id: string;
	label: string;
	value: string;
	description: string;
	details: ParameterDetails;
	locked: boolean;
}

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
				<ParameterDetailsView details={props.details} />
				{props.locked && (
					<div className={styles.locked}>
						<Padlock
							className={styles.lockIcon}
							open={false}
							strokeWidth={3}
							label={null}
						/>
						Locked. Other wishes can't change this value.
					</div>
				)}
			</div>
		</motion.div>
	);
};
