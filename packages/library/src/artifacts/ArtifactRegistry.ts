import { logger } from "../logger";
import type { Registry } from "../registry/Registry";
import { Artifact } from "./Artifact";

export class ArtifactRegistry {
	/** Artifacts of enabled packs, mapped by their identifier */
	public mapped: Record<string, Artifact> = {};

	/**
	 * Registers the artifact definitions of one pack. Artifacts of a disabled
	 * pack are skipped: a forged artifact carries everything it needs, so
	 * nothing ever has to look one up again.
	 */
	public register = (definitions: unknown[], enabled: boolean): void => {
		if (!enabled) {
			return;
		}
		for (const definition of definitions) {
			this.load(definition);
		}
	};

	/** Loads a single artifact definition */
	public load = (definition: unknown): Artifact | null => {
		const artifact = Artifact.create(definition);
		if (artifact === null) {
			return null;
		}
		if (this.mapped[artifact.identifier]) {
			logger.notification.gm.error(
				"Duplicate artifact identifier, skipping entry",
				{ identifier: artifact.identifier },
			);
			return null;
		}
		this.mapped[artifact.identifier] = artifact;
		return artifact;
	};

	/** The artifact with this identifier, or null when no enabled pack defines it */
	public get = (identifier: string): Artifact | null => {
		return this.mapped[identifier] ?? null;
	};

	/**
	 * Tells the GM about every modifier an artifact names that no pack
	 * defines. Run it once every pack is registered, since an artifact may
	 * name modifiers of any pack.
	 */
	public checkReferences = (modifiers: Registry): void => {
		for (const artifact of Object.values(this.mapped)) {
			const missing = artifact.missingReferences(modifiers);
			if (missing.length > 0) {
				logger.notification.gm.error(
					`Artifact ${artifact.identifier} names modifiers no enabled pack defines`,
					{ missing },
				);
			}
		}
	};
}

export const artifactRegistry = new ArtifactRegistry();
