/**
 * Picks one entry of a non-empty list at random, every entry equally likely
 */
export const pickRandom = <T>(pool: readonly T[]): T => {
	return pool[Math.floor(Math.random() * pool.length)];
};
