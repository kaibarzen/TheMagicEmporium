/** A colour as red, green and blue channels (0..255) */
export type Rgb = [number, number, number];

/** The tint when none can be read, such as outside a browser */
export const NO_TINT: Rgb = [255, 255, 255];

let probe: CanvasRenderingContext2D | null | undefined;

/** A one-pixel canvas to paint colours on and read them back, made on first use */
const getProbe = (): CanvasRenderingContext2D | null => {
	if (probe === undefined) {
		const canvas = document.createElement("canvas");
		canvas.width = 1;
		canvas.height = 1;
		probe = canvas.getContext("2d", { willReadFrequently: true });
	}
	return probe;
};

/**
 * The colour the element is drawn in (its CSS `color`) as RGB. The computed
 * colour can be any CSS colour, such as the color-mix a colour cycle
 * resolves to, so it is painted onto one pixel and read back.
 */
export const readTint = (element: Element): Rgb => {
	const ctx = getProbe();
	const color = getComputedStyle(element).color;
	if (ctx === null || color === "") {
		return NO_TINT;
	}
	ctx.clearRect(0, 0, 1, 1);
	ctx.fillStyle = color;
	ctx.fillRect(0, 0, 1, 1);
	const pixel = ctx.getImageData(0, 0, 1, 1).data;
	return [pixel[0], pixel[1], pixel[2]];
};
