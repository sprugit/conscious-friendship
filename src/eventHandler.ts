import {moment, Plugin, TAbstractFile, TFile} from "obsidian";
import MyPlugin from "./main";
import { error } from "./logger";

type EventHandlerFunc = (file: TAbstractFile) => any;
type EventHandlerBuilder = (p : Plugin) => EventHandlerFunc;

export const createEventBuilder : EventHandlerBuilder = (plugin : MyPlugin) : EventHandlerFunc  => {
	return async function (file: TAbstractFile) {
		let tfile = file instanceof TFile ? file : null;
		if(tfile == null){
			return;
		}
		if(file.path.toLowerCase().contains(plugin.settings.log_dir.toLowerCase())) {
			plugin.app.fileManager.processFrontMatter(tfile, (fm) => {
				fm.createdDate = moment().format('YYYY-MM-DD HH:mm');
			})
		} else if (file.path.toLowerCase().contains(plugin.settings.contact_dir.toLowerCase())) {
			if(plugin.settings.contact_template == undefined){
				return;
			}
			//todo IMPROVE template fetching mechanism
			let template_file : TFile | null = plugin.app.vault.getFileByPath(plugin.settings.contact_template);
			if(template_file == null){
				error(`Template located at ${plugin.settings.contact_template} doesn't exist.`, plugin.settings.log_level);
				return;
			}
			let template_contents = await plugin.app.vault.cachedRead(template_file);
			plugin.app.vault.append(tfile, template_contents, { mtime : moment.now() });
		}
	}
}

export const modifyEventBuilder : EventHandlerBuilder = (plugin : MyPlugin) : EventHandlerFunc => {
	return function (file: TAbstractFile) {
		let tfile = file instanceof TFile ? file : null;
		if(!file.path.toLowerCase().contains(plugin.settings.log_dir.toLowerCase()) || tfile == null){
			return;
		}
		let cache = plugin.app.metadataCache.getFileCache(tfile);
		if(cache == null || cache.frontmatter == null || cache.frontmatter.contacts == null || cache.frontmatter.createdDate == null){
			return;
		}
		let timestamp : moment.Moment = moment(cache.frontmatter.createdDate);
		let contacts : string[] = cache.frontmatter.contacts;
		contacts.forEach(async (link : string) => {
			let contact = plugin.app.metadataCache.getFirstLinkpathDest(link.replace(/^\[\[|\]\]$/g, ""),
								plugin.settings.contact_dir);
			if(contact == null){
				return;
			}
			let ccache = plugin.app.metadataCache.getFileCache(contact);
			if(ccache == null || ccache.frontmatter == null) {
				return;
			}
			await plugin.app.fileManager.processFrontMatter(contact, (fm) => {
				const current : moment.Moment = moment(fm[plugin.settings.lastContactProp]);
				if(timestamp.isAfter(current)) {
					fm[plugin.settings.lastContactProp] = timestamp;
				}
			}, {
				mtime: Date.now(),
			});
		})
	}
}
