/** The given classes as one class attribute, or undefined when there are none */
export const joinClasses = (
	classes: (string | undefined)[],
): string | undefined => {
	const present = classes.filter(
		(name: string | undefined): name is string => name !== undefined,
	);
	return present.length > 0 ? present.join(" ") : undefined;
};
