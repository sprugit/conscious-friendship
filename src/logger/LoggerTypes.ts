export const enum MODE {
	CONSOLE_ONLY,
	CONSOLE_AND_NOTICE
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

export interface LoggerSettings{
	mode: MODE,
	level: LEVEL,
}

export const DEFAULT_LOGGER_SETTINGS : LoggerSettings = {
	mode: MODE.CONSOLE_ONLY,
	level: LEVEL.ERROR,
}
