import type { JSX } from "react";

interface PadlockProps {
	/**
	 * Draws the shackle lifted clear of the body
	 */
	open: boolean;
	strokeWidth: number;
	/**
	 * Accessible name, or null when the padlock is decoration next to text
	 * that already says the same
	 */
	label: string | null;
	className?: string;
}

const closedShackle = "M8 11V8a4 4 0 0 1 8 0v3";

/**
 * Swung free on the right, so it reads as open even at 9px
 */
const openShackle = "M8 11V7a4 4 0 0 1 7.8-1.2";

/**
 * Stroke padlock colored by `currentColor`, closed for a locked parameter and
 * open for one whose locks get broken
 */
export const Padlock = (props: PadlockProps): JSX.Element => {
	return (
		<svg
			className={props.className}
			viewBox="0 0 24 24"
			role={props.label === null ? undefined : "img"}
			aria-label={props.label ?? undefined}
			aria-hidden={props.label === null ? true : undefined}
		>
			<rect
				x="5"
				y="11"
				width="14"
				height="10"
				rx="1"
				fill="none"
				stroke="currentColor"
				strokeWidth={props.strokeWidth}
			/>
			<path
				d={props.open ? openShackle : closedShackle}
				fill="none"
				stroke="currentColor"
				strokeWidth={props.strokeWidth}
				strokeLinecap="round"
			/>
		</svg>
	);
};
