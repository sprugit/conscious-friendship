import MyPlugin from "../../main";
import {TAbstractFile, moment, TFile} from "obsidian";
import {cache_struct, pathToWidgetDisplay} from "./WidgetTypes";

/* Exports data to be displayed via widget onto json file */
export class WidgetExportHandler{

	plugin : MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	persist() : void {

		let cache : cache_struct = {};

		// for each contact
		this.plugin.pluginFileHandler.list(this.plugin.settings.eventSettings.pathSettings.contactPath)?.forEach(
			(afile: TAbstractFile) : void => {

				// get the last note contact link
				let lastContactLink : string =
					this.plugin.frontmatterHandler.get(afile.path, this.plugin.settings.eventSettings.frontmatterSettings.lastContactTag);

				let topic : string = "No topic";
				let timestamp : moment.Moment = moment.invalid({empty: true});

				let lastContactFile : TFile | null = this.plugin.app.metadataCache.getFirstLinkpathDest(
					this.plugin.pluginFileHandler.linkToName(lastContactLink),
					this.plugin.settings.eventSettings.pathSettings.interactionPath);

				if(lastContactFile instanceof TFile){
					let ts : string | null =
						this.plugin.frontmatterHandler
							.get(lastContactFile.path,
								this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag);
					if(ts != null){
						topic = lastContactFile.name;
						timestamp = moment(ts);
					}
				}

				cache[afile.path] = {
					name: afile.name,
					last_contact: timestamp,
					last_contact_topic: topic,
				};
			}
		)

		this.plugin.pluginFileHandler.writeStructure<cache_struct>(pathToWidgetDisplay(this.plugin.app.vault.configDir),
			cache);

	}

}
