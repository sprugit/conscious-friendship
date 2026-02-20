import MyPlugin from "../main";
import {CachedMetadata, moment, TFile} from "obsidian";

export class FrontmatterHandler {

	plugin : MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	get(path : string, key : string) : any | null {
		const cache : CachedMetadata | null = this.plugin.app.metadataCache.getCache(path);
		if(cache == null) {
			this.plugin.loggerHandler.pluginLogger.warn(`Cache for path ${path} doesn't exist.`);
			return null;
		}
		const frontmatter = cache.frontmatter;
		if(frontmatter == null) {
			this.plugin.loggerHandler.pluginLogger.warn(`Cache for path ${path} doesn't exist.`);
			return null;
		}
		if(!(key in frontmatter) ) {
			this.plugin.loggerHandler.pluginLogger.error(`${key} does not exist in cache for ${path}`);
			return null;
		}
		this.plugin.loggerHandler.pluginLogger.debug(`Returning ${JSON.stringify(frontmatter[key])} from ${path} cache.`);
		return frontmatter[key];
	}

	getKeys(path : string, key : string[]) : Record<string, any> | null {

		const cache : CachedMetadata | null = this.plugin.app.metadataCache.getCache(path);
		if(cache == null) {
			this.plugin.loggerHandler.pluginLogger.warn(`Cache for path ${path} doesn't exist.`);
			return null;
		}
		const frontmatter = cache.frontmatter;
		if(frontmatter == null) {
			this.plugin.loggerHandler.pluginLogger.warn(`Cache for path ${path} doesn't exist.`);
			return null;
		}

		const ret : Record<string, any> = {};
		key.forEach((key : string) => {
			if(!(key in frontmatter) ) {
				this.plugin.loggerHandler.pluginLogger.warn(`${key} does not exist in cache for ${path}`);
			}
			ret[key] = frontmatter[key];
		})


		this.plugin.loggerHandler.pluginLogger.debug(`Returning ${JSON.stringify(ret)} from ${path} cache.`);
		return ret;
	}

	async set(path : string, key : string,  value : any) : Promise<void> {
		const tfile : TFile | null = this.plugin.app.vault.getFileByPath(path);
		if (tfile == null) {
			this.plugin.loggerHandler.pluginLogger.error(`File at ${path} does not exist.`);
			return;
		}
		await this.plugin.app.fileManager.processFrontMatter(tfile, (fm) => {
			fm[key] = value;
		} , { mtime: moment.now()});
		this.plugin.loggerHandler.pluginLogger.debug(`Set ${path} cache key ${key} to value ${JSON.stringify(value)}`);
	}

}
