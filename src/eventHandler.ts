import {CachedMetadata, moment, Plugin, TAbstractFile, TFile} from "obsidian";
import MyPlugin from "./main";
import { debug,error } from "./logger";
import { nameToLink, linkToName} from "./utils";

type EventHandlerFunc = (file: TAbstractFile) => any;
type EventHandlerBuilder = (p : Plugin) => EventHandlerFunc;

export const createEventBuilder : EventHandlerBuilder = (plugin : MyPlugin) : EventHandlerFunc  => {
	return async function (file: TAbstractFile) {
		let tfile = file instanceof TFile ? file : null;
		if(tfile == null){
			return;
		}
		if(file.path.toLowerCase().contains(plugin.settings.log_dir.toLowerCase())) {
			debug(`Created file is interaction: ${tfile.path}`, plugin.settings.log_level);
			plugin.app.fileManager.processFrontMatter(tfile, (fm) => {
				fm[plugin.settings.createdProp] = moment().format('YYYY-MM-DD HH:mm');
			})
		} else if (file.path.toLowerCase().contains(plugin.settings.contact_dir.toLowerCase())) {
			plugin.app.fileManager.processFrontMatter(tfile, (fm) => {
				fm[plugin.settings.lastContactProp] = undefined;
			})
			debug(`Marked Contact ${file.name}'s ${plugin.settings.lastContactProp}`, plugin.settings.log_level);
			if(plugin.settings.contact_template == undefined){
				debug(`No defined template for Contact creation.`, plugin.settings.log_level);
				return;
			}
			//todo IMPROVE template fetching mechanism
			let template_file : TFile | null = plugin.app.vault.getFileByPath(plugin.settings.contact_template);
			if(template_file == null){
				error(`Template located at ${plugin.settings.contact_template} doesn't exist.`, plugin.settings.log_level);
				return;
			}
			let template_contents = await plugin.app.vault.cachedRead(template_file);
			await plugin.app.vault.append(tfile, template_contents, { mtime : moment.now() });
		}
	}
}

export const modifyEventBuilder : EventHandlerBuilder = (plugin : MyPlugin) : EventHandlerFunc => {
	return function (file: TAbstractFile) {
		let tfile = file instanceof TFile ? file : null;
		debug(`Is triggered modify event source a folder: ${tfile==null}`, plugin.settings.log_level);
		if(!file.path.toLowerCase().contains(plugin.settings.log_dir.toLowerCase()) || tfile == null){
			return;
		}
		debug(`Triggered file path: ${tfile.path}`, plugin.settings.log_level);
		let tfilename : string = tfile.name;
		let cache = plugin.app.metadataCache.getFileCache(tfile);
		if(cache == null || cache.frontmatter == null || cache.frontmatter.contacts == null || cache.frontmatter[plugin.settings.createdProp] == null){
			return;
		}
		debug(`Source file event is contact interaction. Cache: ${cache}`, plugin.settings.log_level);
		let ttimestamp : moment.Moment = moment(cache.frontmatter[plugin.settings.createdProp]);
		debug(`Contact interaction: Timestamp for file creation: ${ttimestamp}`, plugin.settings.log_level);
		let contacts : string[] = cache.frontmatter.contacts;
		debug(`Contact interaction: Contacts: ${tfile==null}`, plugin.settings.log_level);
		contacts.forEach(async (link : string) => {
			let contact = plugin.app.metadataCache.getFirstLinkpathDest(linkToName(link),
								plugin.settings.contact_dir);
			if(contact == null){
				return;
			}
			debug(`Refreshing contact ${contact.name}'s last contact timestamp.`, plugin.settings.log_level);
			let ccache = plugin.app.metadataCache.getFileCache(contact);
			if(ccache == null || ccache.frontmatter == null) {
				return;
			}
			debug(`Refreshing user's : ${contact.name}`, plugin.settings.log_level);
			await plugin.app.fileManager.processFrontMatter(contact, (fm) => {
				let last_log_link : string | undefined = fm[plugin.settings.lastContactProp];
				debug(`Contact has last log: ${last_log_link == null} `, plugin.settings.log_level);
				if(last_log_link != null){
					const last_log_file : TFile | null = plugin.app.metadataCache.getFirstLinkpathDest(linkToName(last_log_link),
						plugin.settings.contact_dir);
					if(last_log_file != null) {
						let last_log_cache : CachedMetadata | null = plugin.app.metadataCache.getFileCache(last_log_file);
						if(last_log_cache != null){
							let last_log_timestamp : moment.Moment = moment(last_log_cache.frontmatter?[plugin.settings.createdProp] : NaN);
							if(last_log_timestamp.isBefore(ttimestamp)) {
								last_log_link = nameToLink(tfilename);
							}
						}
					}
				} else {
					last_log_link = nameToLink(tfilename);
				}
				fm[plugin.settings.lastContactProp] = last_log_link;
			}, {
				mtime: Date.now(),
			});
		})
		// todo merge this with cache and make it so we can load previous time stamps in case of deletion
		// finally scriptable companion
	}
}
