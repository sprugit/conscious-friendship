import MyPlugin from "../../main";
import {Plugin} from "obsidian";

export class ContactEventHandler {

	plugin: MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	_getContactTemplate : () => Promise<string | null> = async () : Promise<string | null> => {
		return this.plugin.settings.eventSettings.contactTemplatePath != null ?
			await this.plugin.pluginFileHandler.read(this.plugin.settings.eventSettings.contactTemplatePath) : null;
	}

	async onCreate() : void {

		this.plugin.app.workspace.

		this.plugin.frontmatterHandler.set(tfile.path,
			this.plugin.settings.eventSettings.frontmatterSettings.lastContactTag,
			null);

		this.plugin.loggerHandler.pluginLogger.debug(this.plugin.settings.eventSettings.frontmatterSettings.lastContactTag);
		if(this.plugin.settings.eventSettings.contactTemplatePath == undefined){
			this.plugin.loggerHandler.pluginLogger.warn(`No defined template for Contact creation.`);
			return;
		}

		let template = await this._getContactTemplate()
		if(template == null){
			this.plugin.loggerHandler.pluginLogger.error(
				`Template located at ${this.plugin.settings.eventSettings.contactTemplatePath} doesn't exist.`);
			return;
		}
		await this.plugin.app.vault.append(tfile, template, { mtime : moment.now() });

	}

}
