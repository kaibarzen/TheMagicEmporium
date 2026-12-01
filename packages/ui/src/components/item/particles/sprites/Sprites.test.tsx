import { describe, expect, it } from "bun:test";
import { render } from "@testing-library/react";
import { Sprites } from "./Sprites";

describe("Sprites", () => {
	it("is hidden from assistive technology", () => {
		// ARRANGE & ACT
		const view = render(
			<Sprites
				motion="CRAWL"
				images={["spider.png"]}
				size="SMALL"
				amount={4}
				flap={null}
			/>,
		);

		// ASSERT
		const layer = view.container.querySelector('[data-sprites="CRAWL"]');
		expect(layer?.getAttribute("aria-hidden")).toBe("true");
	});

	it("draws nothing before its images have loaded", () => {
		// ARRANGE & ACT
		const view = render(
			<Sprites
				motion="FALL"
				images={["petal.png"]}
				size="SMALL"
				amount={4}
				flap={null}
			/>,
		);

		// ASSERT
		expect(view.container.querySelector("canvas")).toBeNull();
	});
});
