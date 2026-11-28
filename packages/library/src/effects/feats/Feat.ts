import { namespace } from "@tme/shared/src/namespaceConfig";
import { ItemType } from "@tme/shared/src/types/item5e";
import { merge } from "ts-deepmerge";
import { Icon } from "../../item/icon";
import { logger } from "../../logger";
import { generateIconUrl } from "../../misc/generateIconUrl";
import type { Flavor } from "../../modifiers/modifier.schema";
import type { ActivitySchema } from "../../schemas/parts/activity.schema";
import {
	type FeatSchema,
	type FeatSystem,
	validateFeatSchema,
} from "../../schemas/parts/feat.schema";
import { Activity } from "../activity/Activity";

type DocumentSystem = Omit<FeatSystem, "activities"> & {
	type: { value: "feat" };
	activities?: Record<string, ActivitySchema & { _id: string }>;
};

interface Document {
	name: string;
	type: "feat";
	img: string;
	system: DocumentSystem;
	flags: {
		[namespace.core.id]: {
			hash: string;
			type: ItemType;
		};
	};
}

type CreateDefinition = FeatSchema &
	Required<Pick<FeatSchema, "title" | "description" | "disclaimer">>;

export class Feat {
	public document: Document = {
		name: "Unnamed Feat",
		type: "feat",
		img: generateIconUrl(Icon.Fallback),
		system: {
			type: { value: "feat" },
		},
		flags: {
			[namespace.core.id]: {
				hash: "identifier",
				type: ItemType.TemporaryItem,
			},
		},
	};

	/**
	 * Pass an array of unknown data and create an array of feat instances <br/>
	 * Schema mismatches will be logged as warning, an instance will still be created
	 * @param definitions
	 * @param defaultFlavor
	 * @param icon
	 */
	public static createMultiple = (
		definitions: unknown[],
		defaultFlavor: Flavor,
		icon: Icon,
	): Feat[] => {
		return definitions.map((definition) => {
			if (!validateFeatSchema(definition)) {
				void logger.notification.gm.warn(
					"Feat definition has mismatched properties, proceeding anyway",
					{
						definition,
						errors: validateFeatSchema.errors,
					},
				);
			}
			return Feat.create(
				{ ...defaultFlavor, ...(definition as FeatSchema) },
				icon,
			);
		});
	};

	private static create = (definition: CreateDefinition, icon: Icon): Feat => {
		let descriptionHtml = `<p><strong>${definition.description}</strong></p>`;
		if (definition.disclaimer !== "" && definition.disclaimer !== null) {
			descriptionHtml = `${descriptionHtml}<p><em>${definition.disclaimer}</em></p>`;
		}

		const base: Partial<Document> = {
			name: definition.title,
			img: generateIconUrl(icon),
		};

		if (definition.system) {
			const { activities, ...systemWithoutActivities } = definition.system;
			base.system = systemWithoutActivities as DocumentSystem;

			if (activities && activities.length > 0) {
				base.system = {
					...base.system,
					activities: Activity.activitiesToRecord(
						Activity.createMultiple(activities),
					),
				};
			}
		}

		const feat = new Feat(base);

		if (!definition.system?.description?.value) {
			feat.document = merge(feat.document, {
				system: { description: { value: descriptionHtml } },
			}) as Document;
		}

		return feat;
	};

	constructor(props: Partial<Document>) {
		this.document = merge(this.document, props) as Document;
	}

	public export = (hash: string): object => {
		this.document.flags[namespace.core.id].hash = hash;
		return this.document;
	};
}
