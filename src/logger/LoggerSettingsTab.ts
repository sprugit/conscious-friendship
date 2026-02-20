import {Setting} from "obsidian";
import {LEVEL, MODE} from "./LoggerTypes";
import MyPlugin from "../main";

export const LoggerLevelSetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Logger Level')
		.setDesc('Configure the logging level for this plugin. Affects the notifications user receives regarding possible errors.')
		.addDropdown(component => {
			component.addOption(String(LEVEL.DEBUG),"DEBUG");
			component.addOption(String(LEVEL.INFO),"INFO");
			component.addOption(String(LEVEL.WARN), "WARN");
			component.addOption(String(LEVEL.ERROR),"ERROR");
			component.addOption(String(LEVEL.NONE),"NONE");
			component.onChange( async (selected) => {
				plugin.loggerHandler.setLevel(Number(selected));
				await plugin.saveSettings()
			});
			// Value needs to be first field of addOption parameters
			component.setValue(String(plugin.settings.loggerSettings.level));
		})
}

export const LoggerModeSetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Logger Mode')
		.setDesc("Configure the logging mode for this plugin. Affects whether the notifications a user receives show up as Obsidian Notices or show up exclusively in the developer's console.")
		.addDropdown(component => {
			component.addOption(String(MODE.CONSOLE_ONLY),"OUTPUT IN CONSOLE ONLY");
			component.addOption(String(MODE.CONSOLE_AND_NOTICE),"CONSOLE AND NOTICES");
			component.onChange( async (selected) => {
				plugin.loggerHandler.setMode(Number(selected));
				await plugin.saveSettings()
			});
			// Value needs to be first field of addOption parameters
			component.setValue(String(plugin.settings.loggerSettings.mode));
		})
}
