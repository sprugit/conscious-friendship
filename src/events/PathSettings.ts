export interface EventPathSettings {
	contactPath : string,
	interactionPath : string,
	contactTemplatePath: string | undefined;
}

export const DEFAULT_PATH_SETTINGS : EventPathSettings = {
	contactPath: '/',
	interactionPath: '/',
	contactTemplatePath: undefined,
}
