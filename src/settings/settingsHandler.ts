import {VaultFileHandler} from "../io/vaultFileHandler";
import PlugLogger from "../utils/PlugLogger";

interface SettingsMap {
	[subplugin : string] : any;
}

export default class SettingsHandler {

	fileHandler : VaultFileHandler;
	logger : PlugLogger;
	settingsPathSupplier: () => string;
	settings : SettingsMap;

	async getSettings(subplugin : string) : Promise<any> {
		return this.settings[subplugin];
	}

	async load() {
		let check : boolean = await this.fileHandler.exists(this.settingsPathSupplier());
		if (!check) {
			this.logger.error("Settings file does not exist.");
			return;
		}
		this.settings = this.fileHandler.read<SettingsMap>(this.settingsPathSupplier());
	}

	async save() {
		await this.fileHandler.write<SettingsMap>(this.settingsPathSupplier(), this.settings);
	}

}
