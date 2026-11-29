import type { JSX } from "react";

export interface HeatHazeProps {
	/** Id of the filter; apply it with `filter: url(#id)` */
	id: string;
}

/**
 * An SVG filter that makes whatever wears it ripple like air over a forge:
 * slow, smooth noise bends the image a few pixels side to side and up and
 * down. Renders nothing visible itself.
 */
export const HeatHaze = (props: HeatHazeProps): JSX.Element => {
	return (
		<svg
			width="0"
			height="0"
			aria-hidden="true"
			style={{ position: "absolute" }}
		>
			<filter
				id={props.id}
				x="-10%"
				y="-10%"
				width="120%"
				height="120%"
				colorInterpolationFilters="sRGB"
			>
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.008 0.022"
					numOctaves={1}
					seed={7}
					result="noise"
				>
					<animate
						attributeName="baseFrequency"
						dur="6s"
						values="0.008 0.022;0.011 0.03;0.008 0.022"
						repeatCount="indefinite"
					/>
				</feTurbulence>
				<feDisplacementMap
					in="SourceGraphic"
					in2="noise"
					scale={5}
					xChannelSelector="R"
					yChannelSelector="G"
					result="displaced"
				/>
				{/* Displacement samples without smoothing; a touch of blur softens the stepped edges */}
				<feGaussianBlur in="displaced" stdDeviation={0.4} />
			</filter>
		</svg>
	);
};
