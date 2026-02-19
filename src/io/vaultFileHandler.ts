import {App, DataWriteOptions, Stat, TAbstractFile, Vault} from 'obsidian';
import PlugLogger from "../utils/PlugLogger";

export class VaultFileHandler {

	vault : Vault;
	logger: PlugLogger

	constructor(vault : Vault, logger : PlugLogger) {
		this.vault = vault;
		this.logger = logger;
	}

	async read<T> (path : string)  : Promise<T | null> {
		try {
			const cacheContents : string = await this.vault.adapter.read(path);
			return JSON.parse(cacheContents);
		} catch (err : any) {
			this.logger.error(err.message);
			return null;
		}
	}

	async write<T>(path : string, data : T) : Promise<boolean> {
		try {
			const file_exists: boolean = await this.vault.adapter.exists(path, false);
			let create_time: number = Date.now();
			const modified_time: number = create_time;
			if (file_exists) {
				const stats: Stat | null = await this.vault.adapter.stat(path);
				if (stats != null) {
					create_time = stats.ctime;
				}
			}
			const options: DataWriteOptions = {
				ctime: create_time,
				mtime: modified_time
			}
			await this.vault.adapter.write(path, JSON.stringify(data), options);
			return true;
		} catch (err : any) {
			this.logger.error(err);
			return false;
		}
	}

	list(path : string) : Array<TAbstractFile> | null {
		try {
			const folder = this.vault.getFolderByPath(path);

			if(folder == null) {
				throw Error(`Folder ${path} not found.`);
			}
			return folder.children;

		} catch (err : any) {
			this.logger.error(err);
			return null;
		}
	}

	async exists(path : string) {
		let ret : boolean;
		if (path.contains(this.vault.configDir)) {
			ret = await this.vault.adapter.exists(path);
		} else {
			ret = this.vault.getAbstractFileByPath(path) != null;
		}
		return ret;
	}

	/* Sort of useless but it is weird so there must be something to be learnt here */
	async readAll<T>(paths : string[]) : Promise<T[]> {
		const files : (T | null)[] =
			await Promise.all(
				paths
					.map((path : string) : Promise<T | null> => this.read(path)));
		return files.filter((file : T ) : file is T => file != null);
	}
}
