import { namespace } from "@tme/shared/src/namespaceConfig";

/**
 * URL of an image in the module's icons folder
 * @param icon Path inside the icons folder, such as an Icon
 */
export const generateIconUrl = (icon: string): string => {
	return `modules/${namespace.core.id}/icons/${icon}`;
};
