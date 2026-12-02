import { artifactRegistry } from "@tme/library/src/artifacts/ArtifactRegistry.ts";
import { Forge } from "@tme/library/src/forge/Forge.ts";
import { templateRegistry } from "@tme/library/src/forge/TemplateRegistry.ts";
import { registry } from "@tme/library/src/registry/Registry.ts";
import { registerPacks } from "@tme/library/src/registry/registerPacks.ts";
import { themeRegistry } from "@tme/library/src/themes/ThemeRegistry.ts";
import { namespace } from "@tme/shared/src/namespaceConfig";
import { registerFancyModifierIcons } from "./hooks/registerFancyModifierIcons.ts";
import { registerGacha } from "./hooks/registerGacha.ts";
import { registerRarityBorderColors } from "./hooks/registerRarityBorderColors.ts";
import { registerTooltip } from "./hooks/registerTooltip.ts";
import { registerValidator } from "./hooks/registerValidator.ts";
import { logger } from "./logger.ts";
import { packLoader } from "./packLoader/PackLoader.ts";
import { Utility } from "./utility/Utility.ts";

Hooks.once("init", async () => {
	logger.log("Initializing");

	const packs = await packLoader.load();
	logger.log("Loaded packs", packs);

	registerPacks(packs);
	logger.log("Registered packs", {
		registry,
		themeRegistry,
		templateRegistry,
		artifactRegistry,
	});

	/**
	 * Grab the dev utility with
	 * game.modules.get("the-magic-emporium").api.utility
	 *
	 * Forge an artifact into the item folder with
	 * game.modules.get("the-magic-emporium").api.forgeArtifact("TME.SWEETFROST")
	 */
	// biome-ignore lint/style/noNonNullAssertion: Required for FoundryVTT
	game.modules.get(namespace.core.id)!.api = {
		registry: registry,
		themeRegistry: themeRegistry,
		templateRegistry: templateRegistry,
		artifactRegistry: artifactRegistry,
		forgeArtifact: async (identifier: string): Promise<void> => {
			await Forge.artifact(identifier).addToFolder();
		},
		utility: new Utility(),
	};
});

Hooks.once("ready", async () => {
	registerValidator();
	registerFancyModifierIcons();
	registerRarityBorderColors();
	registerTooltip();
	registerGacha();
});

// @ts-expect-error
window.debug = Forge;
