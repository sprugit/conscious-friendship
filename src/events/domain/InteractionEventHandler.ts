import MyPlugin from "../../main";
import {moment} from "obsidian";

export class InteractionEventHandler {

	plugin: MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	async onCreate() : Promise<void> {

		this.plugin.loggerHandler.pluginLogger.error(`Created file is interaction: ${tfile.path}`);
		await this.plugin.frontmatterHandler.set(tfile.path
		await this.plugin.frontmatterHandler.set(tfile.path,
			this.plugin.settings.frontmatterSettings.interaction.contactsProp,
			[]);
			this.plugin.settings.frontmatterSettings.interaction.creationDateProp,
			moment().format('YYYY-MM-DD HH:mm:ss'));

		await this.plugin.frontmatterHandler.set(tfile.path,
			this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag,
			[]);

	}

	onModify() : void {

	}

	onDelete() : void {

	}

}
