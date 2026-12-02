/**
 * Rolls a float between 0 and 1. Luck rolls extra times and keeps the best
 * roll, bad luck keeps the worst; a fraction is the chance of one more roll.
 * @example 0 = one roll
 * @example 1 = best of two
 * @example -1.5 = worst of two, half the time worst of three
 */
export const rollFloat = (luck: number): number => {
	const floor = Math.trunc(luck);
	const fraction = Math.abs(luck - floor);
	const sign = luck >= 0 ? 1 : -1;
	const amountRolled = Math.random() < fraction ? floor + sign : floor;

	if (amountRolled === 0) {
		return Math.random();
	}
	const rolls = Array.from({ length: Math.abs(amountRolled) + 1 }, Math.random);
	return amountRolled > 0 ? Math.max(...rolls) : Math.min(...rolls);
};
