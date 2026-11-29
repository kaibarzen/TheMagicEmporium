import type { JSX } from "react";
import styles from "./ParameterDetailsView.module.css";
import { ParameterDetailKind, type ParameterDetails } from "./parameter.types";

interface ParameterDetailsViewProps {
	details: ParameterDetails;
}

/**
 * Extra content under a description: a checklist of what is and isn't
 * included, or a titled list or paragraph in its own divided section
 */
export const ParameterDetailsView = (
	props: ParameterDetailsViewProps,
): JSX.Element | null => {
	const details = props.details;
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
