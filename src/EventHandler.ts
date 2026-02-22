import MyPlugin from "./main";
import {
	CachedMetadata,
	DropdownComponent,
	moment,
	PluginSettingTab,
	Setting,
	SettingTab,
	TAbstractFile,
	TFile,
	TFolder
} from "obsidian";
import test from "node:test";

interface SettingProps {
	name : string;
	desc : string;
}

interface PathSetting extends SettingProps {
	textPlaceholder : string;
	setValue : string | null;
	onChange : (value: string) => void;
}

interface DropdownSetting extends SettingProps {
	options : () => Record<string, string>;
	setValue : string;
	onChange : (value : string) => void;
}

class SettingsHandler {

	plugin: MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	_buildTextSetting(containerEl : HTMLElement, props : PathSetting) : Setting {
		return new Setting(containerEl)
			.setName(props.name)
			.setDesc(props.desc)
			.addText(text => text
				.setPlaceholder(props.textPlaceholder)
				.setValue(props.setValue != null ? props.setValue : "")
				.onChange(props.onChange)
			);
	}

	_buildDropdownSetting(containerEl : HTMLElement, props : DropdownSetting) : Setting {
		return 	new Setting(containerEl)
			.setName('Interaction Logs Directory')
			.setDesc('Directory containing the interaction logs.')
			.addDropdown( (component : DropdownComponent) => {
				component.addOptions(props.options());
				component.onChange(async (selected : string) : Promise<void> => props.onChange(selected));
				component.setValue(props.setValue);
			});
	}

	buildContactsDirectory(containerEl : HTMLElement) : Setting {
		return this._buildDropdownSetting(containerEl, {
			name: "Contacts Directory",
			desc: "Defines the directory to look for contacts",
			options :  () => {
				let ret : Record<string,string> = {};
				this.plugin.app.vault.getAllFolders(false).forEach(value => ret[value.name] = value.path);
				return ret;
			},
			setValue: this.plugin.settings.path.contacts,
			onChange: async (value: string) => { this.plugin.settings.path.contacts = value;  await this.plugin.saveSettings()}
		})
	}

	buildInteractionsDirectory(containerEl : HTMLElement) : Setting {
		return this._buildDropdownSetting(containerEl, {
			name: "Interactions Directory",
			desc: "Defines the directory to look for interactions",
			options :  () => {
				let ret : Record<string,string> = {};
				this.plugin.app.vault.getAllFolders(false).forEach(value => ret[value.name] = value.path);
				return ret;
			},
			setValue: this.plugin.settings.path.interactions,
			onChange: async (value: string) => { this.plugin.settings.path.interactions = value; await this.plugin.saveSettings() }
		})
	}

	buildFrontmatterSettings(containerEl : HTMLElement) {
		this._buildTextSetting(containerEl, {
			name: "Contacts Property",
			desc: "Property field that relates an interaction to a Contact.",
			textPlaceholder: this.plugin.settings.fm.contacts,
			onChange: async (value : string) => {
				this.plugin.settings.fm.contacts = value;
				await this.plugin.saveSettings();
			},
			setValue: this.plugin.settings.fm.contacts,
		});
		this._buildTextSetting(containerEl, {
			name: "Previous Log Property",
			desc: "Property field that relates an interaction to a previous interaction.",
			textPlaceholder: this.plugin.settings.fm.previousContact,
			onChange: async (value : string) => {
				this.plugin.settings.fm.previousContact = value;
				await this.plugin.saveSettings();
			},
			setValue: this.plugin.settings.fm.previousContact,
		});
		this._buildTextSetting(containerEl, {
			name: "Last Contact Property",
			desc: "Property field that relates a Contact to the last interaction had with them.",
			textPlaceholder: this.plugin.settings.fm.lastContact,
			onChange: async (value : string) => {
				this.plugin.settings.fm.lastContact = value;
				await this.plugin.saveSettings();
			},
			setValue: this.plugin.settings.fm.lastContact,
		});
		this._buildTextSetting(containerEl, {
			name: "Creation Date Property",
			desc: "Timestamp for the creation of an Interaction.",
			textPlaceholder: this.plugin.settings.fm.creationDate,
			onChange: async (value : string) => {
				this.plugin.settings.fm.creationDate = value;
				await this.plugin.saveSettings();
			},
			setValue: this.plugin.settings.fm.creationDate,
		});
	}

	buildContactTemplateSetting(containerEl : HTMLElement) : void {
		this._buildTextSetting(containerEl, {
			name: "Template for Contact",
			desc: "Path to the note file containing the template to be loaded on Contact creation",
			setValue: this.plugin.settings.contactTemplate,
			textPlaceholder: this.plugin.settings.contactTemplate != null ? this.plugin.settings.contactTemplate : "",
			onChange: async (value : string) => {
				this.plugin.settings.contactTemplate = value;
				await this.plugin.saveSettings();
			}
		})
	}
}

export class EventHandlerSettingsTab extends PluginSettingTab {

	settingsHandler : SettingsHandler;

	constructor(plugin : MyPlugin) {
		super(plugin.app, plugin);
		this.settingsHandler = new SettingsHandler(plugin);
	}

	async display() {
		this.containerEl.empty();
		this.settingsHandler.buildContactsDirectory(this.containerEl);
		this.settingsHandler.buildInteractionsDirectory(this.containerEl);
		this.settingsHandler.buildFrontmatterSettings(this.containerEl);
		this.settingsHandler.buildContactTemplateSetting(this.containerEl);
	}

}

export class EventHandler {

	plugin : MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
		this.initialize();
	}

	initialize() : void {
		this.plugin.app.workspace.onLayoutReady( () : void => {
			this.plugin.registerEvent(
				this.plugin.app.vault.on("create", this.onCreate)
			)

			this.plugin.registerEvent(
				this.plugin.app.metadataCache.on("changed", this.onModify)
			)

			this.plugin.registerEvent(
				this.plugin.app.metadataCache.on("deleted", this.onDelete)
			)
		});



		this.plugin.addSettingTab(new EventHandlerSettingsTab(this.plugin));
	}


	async _onCreateContact(file : TFile) : Promise<void> {
		await this.plugin.app.fileManager.processFrontMatter(file, (fm) => {
			fm[this.plugin.settings.fm.lastContact] = null
		}, {
			ctime: moment.now(),
			mtime: moment.now()
		});
		if(this.plugin.settings.contactTemplate != null) {
			let template = this.plugin.app.vault.getFileByPath(this.plugin.settings.contactTemplate);
			if(template instanceof TFile) {
				const template_data: string = await this.plugin.app.vault.cachedRead(template);
				await this.plugin.app.vault.append(file, template_data);
			}
		}
	}

	async _onCreateInteraction(file : TFile) : Promise<void> {
		await this.plugin.app.fileManager.processFrontMatter(file, (fm) => {
			fm[this.plugin.settings.fm.creationDate] = moment.now();
			fm[this.plugin.settings.fm.contacts] = null;
			fm[this.plugin.settings.fm.previousContact] = null;
		}, {
			ctime: moment.now(),
			mtime: moment.now()
		});
	}

	async onModify(file: TFile, data: string, cache: CachedMetadata) : Promise<void> {
		console.log(file);
		console.log(cache);
	}

	async onDelete(file: TFile, prevCache: CachedMetadata | null) : Promise<void> {
		console.log(file);
		console.log(prevCache);
	}

	onCreate = async (file : TAbstractFile) : Promise<any> => {
		if(file instanceof TFile) {
			if(file.path.startsWith(this.plugin.settings.path.contacts)){
				await this._onCreateContact(file);
			} else if (file.path.startsWith(this.plugin.settings.path.interactions)){
				await this._onCreateInteraction(file);
			}
		}
	}
}
