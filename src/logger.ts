import { Notice } from 'obsidian';

type console_method = (message?: any, ...optionalParams: any[]) => void;

const log = (message : string, current : LEVEL, effective : LEVEL, logging_method : console_method) : void => {
	if (current <= effective ) {
		new Notice(message);
	}
	logging_method(message);
}

export enum LEVEL {
	DEBUG = 0,
	INFO = 1,
	WARN = 2,
	ERROR = 3,
	NONE = 4,
}

export function valueOf( level : LEVEL) : string {
	switch (level) {
		case LEVEL.DEBUG:
			return 'DEBUG';
		case LEVEL.INFO:
			return 'INFO';
		case LEVEL.WARN:
			return 'WARN';
		case LEVEL.ERROR:
			return 'ERROR';
		case LEVEL.NONE:
			return 'NONE';
		default:
			return 'NONE';
	};
}

export const debug = (message : string, current : LEVEL) : void => {
	log(`DEBUG: ${message}`, current, LEVEL.DEBUG, console.debug);
}

export const info = (message : string, current : LEVEL) : void => {
	log(`INFO: ${message}`,current, LEVEL.INFO, console.info);
}

export const warn = (message : string, current : LEVEL) : void => {
	log(`WARN: ${message}`,current, LEVEL.WARN, console.warn);
}

export const error = (message : string, current : LEVEL) : void => {
	log(`ERROR: ${message}`,current, LEVEL.ERROR, console.error);
}
