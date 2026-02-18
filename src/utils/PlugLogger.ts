import {Notice} from "obsidian";

export const enum Mode {
	CONSOLE_ONLY,
	CONSOLE_AND_NOTICE
}

export default class PlugLogger {

	current: Mode;

	_notify(formatted_message : string, console_method : (message?: any, ...optionalParams: any[]) => void) {
		if(this.current === Mode.CONSOLE_AND_NOTICE) {
			new Notice(formatted_message);
		}
		console_method(formatted_message);
	}

	info(message: string) {
		let formatted_message : string = `Info: ${message}`;
		this._notify(formatted_message, console.log);
	}

	error(message: string) {
		let formatted_message : string = `Error: ${message}`;
		this._notify(formatted_message, console.error);
	}

}
