import {App, PluginSettingTab, Setting} from "obsidian";
import MyPlugin from "./main";
import {LEVEL, valueOf} from "./logger";

export interface Settings {
	contact_dir: string;
	log_dir: string;
	lastContactProp: string;
	createdProp: string;
	contact_template: string | undefined;
	log_level : LEVEL;
}

export const DEFAULT_SETTINGS: Settings = {
	contact_dir: "/",
	log_dir: "/",
	lastContactProp: "lastContact",
	createdProp: "createdDate",
	contact_template: undefined,
	log_level : LEVEL.ERROR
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

		new Setting(containerEl)
			.setName('Contacts Directory')
			.setDesc('Directory containing the contacts.')
			.addDropdown(component => {
				this.app.vault.getAllFolders(true)
					.map(folder => component.addOption(folder.path,folder.path));
				component.onChange( async (selected) => {
					this.plugin.settings.contact_dir = selected;
					await this.plugin.saveSettings();
				});
				component.setValue(this.plugin.settings.contact_dir);
			});

		new Setting(containerEl)
			.setName('Interaction Logs Directory')
			.setDesc('Directory containing the interaction logs.')
			.addDropdown(component => {
				this.app.vault.getAllFolders(true)
					.map(folder => component.addOption(folder.path,folder.path));
				component.onChange( async (selected) => {
					this.plugin.settings.log_dir = selected;
					await this.plugin.saveSettings()
				});
				component.setValue(this.plugin.settings.log_dir);
			});

		new Setting(containerEl)
			.setName('Contact Template Note')
			.setDesc('Note to apply when creating a new Contact.')
			.addText(component => {
				component.onChange( async (selected) => {
					this.plugin.settings.contact_template = selected;
					await this.plugin.saveSettings()
				});
				let displayed : string = this.plugin.settings.contact_template != undefined ? this.plugin.settings.contact_dir : "";
				component.setValue(displayed);
			});


		new Setting(containerEl)
			.setName('Date Creation Frontmatter Property')
			.setDesc('Date used to timestamp interaction creation. Used as reference for Last Contact')
			.addText(text => text
				.setPlaceholder(this.plugin.settings.lastContactProp)
				.setValue(this.plugin.settings.lastContactProp)
				.onChange(async (value) => {
					this.plugin.settings.lastContactProp = value;
					await this.plugin.saveSettings();
				}));


		new Setting(containerEl)
			.setName('Last Contact Frontmatter Property')
			.setDesc("Date used to timestamp a contact's most recent interaction.")
			.addText(text => text
				.setPlaceholder(this.plugin.settings.createdProp)
				.setValue(this.plugin.settings.createdProp)
				.onChange(async (value) => {
					this.plugin.settings.createdProp = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Notice LOG Level')
			.setDesc('Configure the logging level for this plugin. Affects the notifications user receives regarding possible errors.')
			.addDropdown(component => {
				component.addOption(String(LEVEL.DEBUG),"DEBUG");
				component.addOption(String(LEVEL.INFO),"INFO");
				component.addOption(String(LEVEL.WARN), "WARN");
				component.addOption(String(LEVEL.ERROR),"ERROR");
				component.addOption(String(LEVEL.NONE),"NONE");
				component.onChange( async (selected) => {
					this.plugin.settings.log_level = Number(selected);
					await this.plugin.saveSettings()
				});
				// Value needs to be first field of addOption parameters
				component.setValue(String(this.plugin.settings.log_level));
			});
	}
}
