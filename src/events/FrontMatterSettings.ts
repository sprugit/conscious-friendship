export interface InteractionPropSettings {
	lastLinkProp: string,
	contactsProp: string,
	creationDateProp: string,
}

export interface ContactPropSettings {
	lastContactProp : string,
}

export interface FrontmatterSettings {
	interaction: InteractionPropSettings;
	contact: ContactPropSettings;
}

const DEFAULT_INTERACTION_SETTINGS : InteractionPropSettings = {
	lastLinkProp: 'last_interaction',
	creationDateProp: 'creation_date',
	contactsProp: 'contacts',
}

const DEFAULT_CONTACT_SETTINGS : ContactPropSettings = {
	lastContactProp: 'last_contact',
}

export const DEFAULT_FRONTMATTER_SETTINGS : FrontmatterSettings = {
	contact: DEFAULT_CONTACT_SETTINGS,
	interaction: DEFAULT_INTERACTION_SETTINGS,
}
