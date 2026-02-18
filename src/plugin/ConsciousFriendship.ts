import {Plugin} from "obsidian";
import {ContactsHandler} from "../domain/contactsHandler";
import SettingsHandler from "../settings/settingsHandler";
import PlugLogger from "../utils/PlugLogger";

export default class ConsciousFriendship extends Plugin {

	contactsHandler : ContactsHandler;
	settingsHandler : SettingsHandler;
	globalLogger : PlugLogger;

	constructor() {
		super();
	}


}
