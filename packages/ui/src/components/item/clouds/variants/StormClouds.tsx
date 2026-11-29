import { type JSX, useId } from "react";
import { METAL } from "../../metal/metal";
import { cloudShape, drift, mirrored, svgId } from "../cloudParts";
import styles from "./StormClouds.module.css";

/**
 * The main bolt strikes down out of the large cloud, past the line and onto
 * the top of the card, forking on the way; a smaller one drops from the small
 * cloud. Both start behind the clouds, so they seem to break out of them.
 */
const MAIN_BOLT =
	"M42 80 L35 96 L42 98 L33 112 L39 113 L31 126 M35 96 L25 104 L27 109";
const SIDE_BOLT = "M110 84 L116 98 L110 100 L117 114";

/**
 * Dark storm clouds resting on the line like the puffy clouds, with
 * lightning striking down out of them now and then, over the top of the
 * card, and lighting them up from inside.
 */
export const StormClouds = (): JSX.Element => {
	const fillId = svgId(useId(), "fill");
	const fill = `url(#${fillId})`;

	const defs = (
		<linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#262a44" />
			<stop offset="100%" stopColor="#0c0d1c" />
		</linearGradient>
	);

	const side = (
		<>
			<ellipse
				className={`${styles.flash} ${styles.lit}`}
				cx={58}
				cy={66}
				rx={58}
				ry={24}
			/>
			<ellipse
				className={`${styles.flash} ${styles.late} ${styles.lit}`}
				cx={66}
				cy={36}
				rx={38}
				ry={16}
			/>
			{drift([
				<g key="main-bolt" className={styles.flash}>
					<path className={styles.boltGlow} d={MAIN_BOLT} />
					<path className={styles.bolt} d={MAIN_BOLT} />
				</g>,
				<g key="side-bolt" className={`${styles.flash} ${styles.late}`}>
					<path className={styles.boltGlow} d={SIDE_BOLT} />
					<path className={styles.bolt} d={SIDE_BOLT} />
				</g>,
				cloudShape({
					key: "back",
					x: 18,
					y: 20,
					width: 84,
					height: 32,
					fill,
					stroke: METAL.base,
					curlStroke: METAL.dim,
					opacity: 0.75,
				}),
				cloudShape({
					key: "large",
					x: -6,
					y: 44,
					width: 130,
					height: 50,
					fill,
					stroke: METAL.base,
					curlStroke: METAL.base,
				}),
				cloudShape({
					key: "small",
					x: 58,
					y: 58,
					width: 96,
					height: 37,
					fill,
					stroke: METAL.base,
					curlStroke: METAL.base,
				}),
			])}
		</>
	);

	return mirrored(side, defs);
};
