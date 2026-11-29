import { AnimatePresence, motion } from "framer-motion";
import { observer } from "mobx-react-lite";
import type { JSX } from "react";
import { useGachaContext } from "../../../context/gacha/useGachaContext";
import { buildParameterRows } from "./buildParameterRows";
import styles from "./ParameterRail.module.css";
import { ParameterRow } from "./ParameterRow";

/**
 * Vertical readout of the resolved pull parameters (reveals, pulls,
 * visibility, luck, equipment) and their lock state. Only shown once an
 * envelope is selected, since the parameters are meaningless without one.
 */
export const ParameterRail = observer((): JSX.Element => {
	const context = useGachaContext();
	const hasEnvelope = context.inventory.envelopeSelected !== null;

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
					{buildParameterRows(context.pullProcess, context.getVisibility()).map(
						(row) => (
							<ParameterRow
								key={row.id}
								label={row.label}
								value={row.value}
								glyph={row.glyph}
								locked={row.locked}
								description={row.description}
								details={row.details}
							/>
						),
					)}
				</motion.div>
			)}
		</AnimatePresence>
	);
});
