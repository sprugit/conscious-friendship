import {DataWriteOptions, Stat, TAbstractFile, TFile, moment} from 'obsidian';
import MyPlugin from "../main";

export class PluginFileHandler {

	plugin : MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	/* Use this to read files from miscellaneous directories like plugins and such */
	async readStructure<T> (path : string)  : Promise<T | null> {
		try {
			const cacheContents : string = await this.plugin.app.vault.adapter.read(path);
			return JSON.parse(cacheContents);
		} catch (err : any) {
			this.plugin.loggerHandler.pluginLogger.error(err.message);
			return null;
		}
	}

	async read(path : string) : Promise<string | null> {
		const file : TFile | null = this.plugin.app.vault.getFileByPath(path);
		return file != null ? await this.plugin.app.vault.cachedRead(file) : null;
	}

	async writeStructure<T>(path : string, data : T) : Promise<boolean> {
		try {
			const file_exists: boolean = await this.plugin.app.vault.adapter.exists(path, false);
			let create_time: number = Date.now();
			const modified_time: number = create_time;
			if (file_exists) {
				const stats: Stat | null = await this.plugin.app.vault.adapter.stat(path);
				if (stats != null) {
					create_time = stats.ctime;
				}
			}
			const options: DataWriteOptions = {
				ctime: create_time,
				mtime: modified_time
			}
			await this.plugin.app.vault.adapter.write(path, JSON.stringify(data), options);
			return true;
		} catch (err : any) {
			this.plugin.loggerHandler.pluginLogger.error(err);
			return false;
		}
	}

	async write(path : string, data : string, append : boolean) : Promise<void> {
		const file : TFile | null = this.plugin.app.vault.getFileByPath(path);
		if (file instanceof TFile) {
			if(append){
				await this.plugin.app.vault.append(file, data, {mtime: moment.now()})
			} else {
				await this.plugin.app.vault.modify(file, data, {mtime: moment.now()})
			}
		} else {
			await this.plugin.app.vault.create(path, data, {ctime: moment.now(), mtime: moment.now()});
		}
	}

	list(path : string) : Array<TAbstractFile> | null {
		try {
			const folder = this.plugin.app.vault.getFolderByPath(path);

			if(folder == null) {
				throw Error(`Folder ${path} not found.`);
			}
			return folder.children;

		} catch (err : any) {
			this.plugin.loggerHandler.pluginLogger.error(err);
			return null;
		}
	}

	async exists(path : string) {
		let ret : boolean;
		if (path.contains(this.plugin.app.vault.configDir)) {
			ret = await this.plugin.app.vault.adapter.exists(path);
		} else {
			ret = this.plugin.app.vault.getAbstractFileByPath(path) != null;
		}
		return ret;
	}

	linkToName : (link : string) => string = (link : string) : string => {
		return link.replace(/^\[\[|\]\]$/g, "");
	}

	nameToLink : (name : string) => string = (name : string) : string => {
		return `[[${name}]]`;
	}
}
