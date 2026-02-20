import {App, PluginSettingTab} from "obsidian";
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
import {DEFAULT_EVENT_SETTINGS, EventSettings} from "./events/EventTypes";


export interface Settings {
	eventSettings: EventSettings;
	loggerSettings : LoggerSettings;
}

export const DEFAULT_SETTINGS: Settings = {
	eventSettings: DEFAULT_EVENT_SETTINGS,
	loggerSettings: DEFAULT_LOGGER_SETTINGS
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
	}
}
