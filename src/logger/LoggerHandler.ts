import Logger from './Logger';
import {MODE, LEVEL, valueOf, LoggerSettings} from './LoggerTypes';
import MyPlugin from "../main";

export class LoggerHandler {

	pluginLogger: Logger;

	constructor(plugin : MyPlugin) {
		this.pluginLogger = new Logger(plugin);
	}

	setLevel(level : LEVEL) : void {
		this.pluginLogger.plugin.settings.loggerSettings.level = level;
	}

	setMode(mode : MODE) : void {
		this.pluginLogger.plugin.settings.loggerSettings.mode = mode;
	}

	load(settings : LoggerSettings) : void {
		this.pluginLogger.plugin.settings.loggerSettings = settings;
	}

}
