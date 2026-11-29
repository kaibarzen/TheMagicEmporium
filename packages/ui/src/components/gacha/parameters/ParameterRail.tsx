import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import type { JSX } from "react";
import type { Gacha, PullPreview } from "../../../context/gacha/library/Gacha";
import { useGachaContext } from "../../../context/gacha/useGachaContext";
import { buildParameterRows } from "./buildParameterRows";
import {
	type ComparedParameterRow,
	compareParameterRows,
} from "./compareParameterRows";
import styles from "./ParameterRail.module.css";
import { ParameterRow } from "./ParameterRow";

/**
 * The rows to show: the current pull, or the hovered pick compared against it.
 * Without a current envelope there is nothing meaningful to compare against,
 * so a previewed envelope shows its values plainly.
 */
const resolveRows = (
	context: Gacha,
	preview: PullPreview | null,
): ComparedParameterRow[] => {
	const current = buildParameterRows(
		context.pullProcess,
		context.getVisibility(),
	);
	if (preview === null) {
		return current.map((row) => ({ row, change: null }));
	}
	const next = buildParameterRows(preview.process, preview.visibility);
	if (context.inventory.envelopeSelected === null) {
		return next.map((row) => ({ row, change: null }));
	}
	return compareParameterRows(current, next);
};

const describePreview = (preview: PullPreview): string => {
	if (preview.replaces === null) {
		return `With ${preview.item.name}`;
	}
	return `${preview.item.name} replaces ${preview.replaces.name}`;
};

/**
 * Vertical readout of the resolved pull parameters (wishes, reveals, pulls,
 * visibility, luck, equipment) and their lock state. Only shown once an
 * envelope is selected or previewed, since the parameters are meaningless
 * without one. While an envelope or wish is hovered it previews the pull
 * that pick would produce.
 */
export const ParameterRail = observer((): JSX.Element => {
	const context = useGachaContext();
	const preview = context.getPreview();
	const hasEnvelope =
		context.inventory.envelopeSelected !== null ||
		(preview !== null && preview.selection.envelope !== null);
	const comparing =
		preview !== null && context.inventory.envelopeSelected !== null;

	return (
		<AnimatePresence>
			{hasEnvelope && (
				<motion.div
					className={styles.root}
					initial={{ opacity: 0, x: 12 }}
					animate={{ opacity: 1, x: 0 }}
					exit={{ opacity: 0, x: 12 }}
					transition={{ duration: 0.4, ease: "easeOut" }}
				>
					<AnimatePresence>
						{preview !== null && (
							<motion.div
								key="preview"
								className={styles.previewHeader}
								initial={{ opacity: 0, y: 4 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: 4 }}
								transition={{ duration: 0.15, ease: "easeOut" }}
							>
								<span className={styles.previewTitle}>
									<span className={styles.previewDiamond} />
									Preview
								</span>
								<span className={styles.previewSubtitle}>
									{describePreview(preview)}
								</span>
							</motion.div>
						)}
					</AnimatePresence>
					<div className={styles.rows}>
						{resolveRows(context, preview).map((compared) => (
							<ParameterRow
								key={compared.row.id}
								label={compared.row.label}
								value={compared.row.value}
								glyph={compared.row.glyph}
								locked={compared.row.locked}
								description={compared.row.description}
								details={compared.row.details}
								comparing={comparing}
								change={compared.change}
							/>
						))}
					</div>
				</motion.div>
			)}
		</AnimatePresence>
	);
});
