import {TAbstractFile} from "obsidian";

export type EventHandlerFunc = (file: TAbstractFile) => any;

export interface EventFrontmatterSettings {
	lastContactFrontmatterTag : string,
	relevantContactsFrontmmatterTag: string,
	interactionDateFrontmatterTag: string,
}

export interface EventPathSettings {
	contactPath : string,
	interactionPath : string,
}

export interface EventSettings {
	frontmatterSettings : EventFrontmatterSettings;
	pathSettings : EventPathSettings;
	contactTemplatePath: string | undefined;
}

export const DEFAULT_EVENT_SETTINGS : EventSettings = {
	frontmatterSettings: {
		lastContactFrontmatterTag: "lastContact",
		relevantContactsFrontmmatterTag: "contacts",
		interactionDateFrontmatterTag: "createdDate",
	},
	pathSettings: {
		contactPath: "/",
		interactionPath: "/",
	},
	contactTemplatePath: undefined,
}
