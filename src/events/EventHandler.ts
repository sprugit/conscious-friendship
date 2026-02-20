import { moment, TAbstractFile, TFile} from "obsidian";
import MyPlugin from "../main";
import {EventHandlerFunc} from "./EventTypes";

export class EventHandler {

	plugin: MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	_isInContactDirectory : (path : string) => boolean = (path : string) : boolean => {
		return path.toLowerCase().contains(this.plugin.settings.eventSettings.pathSettings.contactPath);
	}

	_isInInteractionsDirectory : (path : string) => boolean = (path : string) : boolean => {
		return path.toLowerCase().contains(this.plugin.settings.eventSettings.pathSettings.interactionPath);
	}

	_getContactTemplate : () => Promise<string | null> = async () : Promise<string | null> => {
		return this.plugin.settings.eventSettings.contactTemplatePath != null ?
			await this.plugin.pluginFileHandler.read(this.plugin.settings.eventSettings.contactTemplatePath) : null;
	}

	onCreate : EventHandlerFunc =  async (file: TAbstractFile) : Promise<any> =>  {
		let tfile = file instanceof TFile ? file : null;
		if(tfile == null){
			return;
		}
		if(this._isInInteractionsDirectory(file.path)) {

			this.plugin.loggerHandler.pluginLogger.error(`Created file is interaction: ${tfile.path}`);
			await this.plugin.frontmatterHandler.set(tfile.path,
				this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag,
				moment().format('YYYY-MM-DD HH:mm:ss'));
			await this.plugin.frontmatterHandler.set(tfile.path,
				this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag,
				[]);

		} else if (this._isInContactDirectory(file.path)) {

			this.plugin.frontmatterHandler.set(tfile.path,
				this.plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag,
				null);

			this.plugin.loggerHandler.pluginLogger.debug(this.plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag);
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

	onModify : EventHandlerFunc = async (file: TAbstractFile) : Promise<any> => {
		let tfile: TFile | null = file instanceof TFile ? file : null;

		this.plugin.loggerHandler.pluginLogger.debug(`Is triggered modify event source a folder: ${tfile == null}`);
		if (!this._isInInteractionsDirectory(file.path) || tfile == null) {
			return;
		}
		this.plugin.loggerHandler.pluginLogger.debug(`Triggered file path: ${tfile.path}`)

		const frontmatter_keys = [this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag,
			this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag];

		// Store the filename of the interaction that triggered this script and fetch its frontmatter data (related contacts and creation time)
		let interaction_file_name: string = tfile.name;
		let interaction_file_frontmatter: Record<string, any> | null = this.plugin.frontmatterHandler.getKeys(tfile.path, frontmatter_keys);

		if (interaction_file_frontmatter == null ||
			interaction_file_frontmatter[this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag] == undefined ||
			interaction_file_frontmatter[this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag] == undefined
		) {
			this.plugin.loggerHandler.pluginLogger.debug(
				`File at ${tfile.path} doesn't have '${JSON.stringify(frontmatter_keys)}' property`);
			return;
		}

		this.plugin.loggerHandler.pluginLogger.debug(
			`Source file event is contact interaction. Cache: ${JSON.stringify(interaction_file_frontmatter)}`);


		// Fetch the contacts tagged in this interaction file
		let contacts_file_names: string[] =
			interaction_file_frontmatter[this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag];

		let candidate_timestamp: moment.Moment = moment(
			interaction_file_frontmatter[this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag]);

		// for each contact, grab the last_contact note, check its date. If it is previous to this file, replace it with a link to this file
		for (const contact_file_name of contacts_file_names) {

			// Assume the timestamp of the file that triggered the interaction is the most recent
			let final_timestamp: moment.Moment = candidate_timestamp;
			let final_link: string = this.plugin.pluginFileHandler.nameToLink(interaction_file_name);
			let current_timestamp: moment.Moment;

			// Fetch contact file
			let parsed_name: string = this.plugin.pluginFileHandler.linkToName(contact_file_name);
			let contact_file: TFile | null = this.plugin.app.metadataCache.getFirstLinkpathDest(parsed_name,
				this.plugin.settings.eventSettings.pathSettings.contactPath);

			if (contact_file == null) {
				this.plugin.loggerHandler.pluginLogger.error(`Contact with name ${parsed_name} does not exist.`);
				continue;
			}

			// get last interaction from contact
			let last_contact: string | null = this.plugin.frontmatterHandler.get(contact_file.path,
				this.plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag);

			if (last_contact != null) {

				this.plugin.loggerHandler.pluginLogger.debug(`Found last interaction ${last_contact} for contact ${parsed_name}`);
				let last_contact_name: string = this.plugin.pluginFileHandler.linkToName(last_contact);
				let last_contact_file: TFile | null = this.plugin.app.metadataCache.getFirstLinkpathDest(
					last_contact_name,
					this.plugin.settings.eventSettings.pathSettings.contactPath);
				if (last_contact_file instanceof TFile) {
					let found_timestamp: string | null = this.plugin.frontmatterHandler.get(last_contact_file.path,
						this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag);
					if (found_timestamp != null) {
						current_timestamp = moment(found_timestamp);
						if (current_timestamp.isAfter(final_timestamp)) {
							final_link = last_contact;
						}
					}
				}
			}

			await this.plugin.frontmatterHandler.set(contact_file.path,
				this.plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag,
				final_link);
		}
		this.plugin.cacheHandler.persist();
	}

}
