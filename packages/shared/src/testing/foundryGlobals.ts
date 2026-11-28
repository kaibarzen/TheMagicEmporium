/**
 * Inert stand-ins for the Foundry VTT globals that shared modules touch at
 * import time (e.g. the Logger's Hooks.once("ready", ...)). Preloaded by the
 * test runners; never imported by module code.
 */
const foundryGlobals = globalThis as unknown as {
	Hooks?: unknown;
	game?: unknown;
	ui?: unknown;
};
if (foundryGlobals.Hooks === undefined) {
	foundryGlobals.Hooks = {
		on: () => 0,
		off: () => undefined,
		once: () => 0,
		call: () => true,
		callAll: () => true,
	};
}
if (foundryGlobals.game === undefined) {
	foundryGlobals.game = { user: null };
}
if (foundryGlobals.ui === undefined) {
	foundryGlobals.ui = {
		notifications: {
			warn: () => undefined,
			error: () => undefined,
			info: () => undefined,
		},
	};
}
