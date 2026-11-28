import { GlobalRegistrator } from "@happy-dom/global-registrator";
import { plugin } from "bun";
// The shared Logger and Inventory hooks reach for Foundry VTT globals at
// import time; inert stubs keep those side effects from throwing in tests
import "../shared/src/testing/foundryGlobals";

// This file is preloaded BEFORE test-setup.ts so that the DOM globals exist
// before `@testing-library/dom`'s `screen` captures `document.body` at import
// time. Keeping the registration in its own module (with no testing-library
// imports) guarantees the ordering, since ES imports are hoisted within a
// single module but each preload file is evaluated in sequence.

// Components import CSS modules (`import styles from "./X.module.css"`). bun has
// no CSS-module handling for tests, so stub every `.css` import with a proxy
// that echoes the requested class name (styles.pip -> "pip"). This keeps
// `className` assertions meaningful without bundling real CSS.
plugin({
	name: "css-module-stub",
	setup(build) {
		build.onLoad({ filter: /\.css$/ }, () => {
			return {
				contents:
					"export default new Proxy({}, { get: (_target, key) => (typeof key === 'string' ? key : '') });",
				loader: "js",
			};
		});
	},
});

// Provide a DOM (window/document/etc.) for React Testing Library. happy-dom is
// lighter than jsdom and registers the globals onto globalThis.
GlobalRegistrator.register();

// happy-dom does not implement ResizeObserver, which some components observe in
// effects. Provide an inert stub so those effects mount without throwing.
const resizeObserverHost = globalThis as unknown as {
	ResizeObserver?: unknown;
};
if (resizeObserverHost.ResizeObserver === undefined) {
	resizeObserverHost.ResizeObserver = class {
		public observe(): void {}
		public unobserve(): void {}
		public disconnect(): void {}
	};
}
