/*import {App, PluginSettingTab} from "obsidian";
import MyPlugin from "./main";
import {LoggerLevelSetting, LoggerModeSetting} from "./logger/LoggerSettingsTab";
import {DEFAULT_LOGGER_SETTINGS, LoggerSettings} from "./logger/LoggerTypes";
import {
	ContactDirectoryPathSetting,
	ContactPropertySetting,
	ContactTemplatePathSetting, InteractionDateCreationPropertySetting,
	InteractionDirectoryPathSetting,
	InteractionRelevantContactsPropertySetting
} from "./events/EventSettingsTab";
import {DEFAULT_INDEX_SETTINGS, IndexSettings} from "./events/index/IndexTypes";
import {IndexFilterSettings} from "./events/index/IndexSettingsTab";
import {DEFAULT_PATH_SETTINGS, EventPathSettings} from "./events/PathSettings";
import {DEFAULT_FRONTMATTER_SETTINGS, FrontmatterSettings} from "./events/FrontMatterSettings";


export interface Settings {
	loggerSettings : LoggerSettings;
	indexSettings: IndexSettings;
	pathSettings: EventPathSettings;
	frontmatterSettings : FrontmatterSettings;

}

export const DEFAULT_SETTINGS: Settings = {
	loggerSettings: DEFAULT_LOGGER_SETTINGS,
	indexSettings: DEFAULT_INDEX_SETTINGS,
	frontmatterSettings: DEFAULT_FRONTMATTER_SETTINGS,
	pathSettings: DEFAULT_PATH_SETTINGS
}

export class SampleSettingTab extends PluginSettingTab {
	plugin: MyPlugin;

	constructor(app: App, plugin: MyPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;

		containerEl.empty();

		ContactPropertySetting(containerEl, this.plugin);
		InteractionDateCreationPropertySetting(containerEl, this.plugin);
		InteractionRelevantContactsPropertySetting(containerEl, this.plugin);
		ContactDirectoryPathSetting(containerEl, this.plugin);
		InteractionDirectoryPathSetting(containerEl, this.plugin);
		ContactTemplatePathSetting(containerEl, this.plugin);
		LoggerLevelSetting(containerEl, this.plugin);
		LoggerModeSetting(containerEl, this.plugin);
		IndexFilterSettings(containerEl, this.plugin);
	}
}
*/

import {TAbstractFile, TFile} from "obsidian";

export interface FrontmatterSettings {
	previousContact: string,
	contacts: string,
	creationDate: string,
	lastContact: string,
}

export const DEFAULT_FRONTMATTER_SETTINGS : FrontmatterSettings = {
	previousContact: 'previous_contact',
	contacts: 'contacts',
	creationDate: 'creation_date',
	lastContact: 'last_contact',
}

export interface PathSettings {
	contacts: string,
	interactions: string,
}

export const DEFAULT_PATH_SETTINGS : PathSettings = {
	contacts: '',
	interactions: '',
}

export interface PluginSettings {
	path: PathSettings;
	fm: FrontmatterSettings;
	contactTemplate: string | null;
}

export const DEFAULT_PLUGIN_SETTINGS : PluginSettings = {
	path: DEFAULT_PATH_SETTINGS,
	fm: DEFAULT_FRONTMATTER_SETTINGS,
	contactTemplate: null,
}
