/**
 * Picks one entry at random, each entry as likely as its weight. Entries
 * weighing 0 or less never get picked; returns null when nothing can be.
 */
export const pickWeighted = <T>(
	pool: readonly T[],
	weight: (entry: T) => number,
): T | null => {
	const candidates = pool.filter((entry) => weight(entry) > 0);
	const total = candidates.reduce((sum, entry) => sum + weight(entry), 0);
	if (candidates.length === 0) {
		return null;
	}

	let remaining = Math.random() * total;
	for (const entry of candidates) {
		remaining -= weight(entry);
		if (remaining < 0) {
			return entry;
		}
	}
	// Floating point rounding can leave a sliver past the last entry
	return candidates[candidates.length - 1];
};
