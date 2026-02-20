import {Notice} from "obsidian";
import {LEVEL, LoggerSettings, MODE} from "./LoggerTypes";
import MyPlugin from "../main";

type console_method = (message?: any, ...optionalParams: any[]) => void;

export default class Logger {

	plugin : MyPlugin;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
	}

	_produceLogconst(formatted_message : string, effective : LEVEL, logging_method : console_method) : void {
		if(this.plugin.settings.loggerSettings.level >= effective ){
			if(this.plugin.settings.loggerSettings.mode === MODE.CONSOLE_AND_NOTICE) {
				new Notice(formatted_message);
			}
			logging_method(formatted_message);
		}
	}

	debug(message : string) : void {
		let formatted_message : string = `DEBUG: ${message}`;
		this._produceLogconst(formatted_message, LEVEL.DEBUG, console.debug)
	}

	info(message: string) {
		let formatted_message : string = `INFO: ${message}`;
		this._produceLogconst(formatted_message, LEVEL.INFO, console.log);
	}

	warn(message: string) {
		let formatted_message : string = `WARN: ${message}`;
		this._produceLogconst(formatted_message, LEVEL.WARN, console.warn);
	}


	error(message: string) {
		let formatted_message : string = `ERROR: ${message}`;
		this._produceLogconst(formatted_message, LEVEL.ERROR, console.error);
	}

}
