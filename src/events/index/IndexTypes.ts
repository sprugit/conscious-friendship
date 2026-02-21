import {LEVEL} from "../../logger/LoggerTypes";
import MyPlugin from "../../main";

export interface file {
	name: string;
	path: string;
	creationDate: moment.Moment;
}

export interface file_details{
	link: string
	path: string,
	creationDate: moment.Moment | null,
}
export class Index {

	plugin : MyPlugin;
	map : Record<string, file_details[]>;

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
		this.map = {};
	}

	_sortContact(contact : string) : void {
		if(contact in this.map){
			this.map[contact]!.sort((a : file_details , b : file_details) : number =>
				a.creationDate!.isBefore(b.creationDate!) ? 1 : -1 );
		}
	}

	_sort() : void{
		Object.keys(this.map).forEach((contact : string) => this._sortContact(contact));
	}

	add(file_key : string, file : file_details  ) : void {
		if(file_key in this.map) {
			this.plugin.loggerHandler.pluginLogger.debug(`Key ${file_key} exists in Index. Adding ${JSON.stringify(file)} to index cache.`);
			this.map[file_key]!.push(file);
			this._sortContact(file_key);
		} else {
			this.plugin.loggerHandler.pluginLogger.debug(`Key ${file_key} does not exist in Index. Creating it and adding ${JSON.stringify(file)} to index cache.`);
			this.map[file_key] = [file];
		}
	}

	update(file_key : string, file : file_details ) : void {
		if(file_key in this.map) {
			this.plugin.loggerHandler.pluginLogger.debug(`Key ${file_key} exists in Index. Updating entry for ${JSON.stringify(file)} to index cache.`);
			let toUpdate = this.map[file_key]!.filter(value => file.path == value.path).first();
			if(toUpdate != undefined) {
				toUpdate.creationDate = file.creationDate;
			} else {
				this.plugin.loggerHandler.pluginLogger.warn(`File ${file.path} doesn't exist in Index for key ${file_key}.`);
			}
			this._sortContact(file_key);
		} else {
			this.plugin.loggerHandler.pluginLogger.warn(`Key ${file_key} doesn't exist in Index.`);
		}
	}

	remove(file_key : string, file : file_details ) : void {
		if(file_key in this.map) {
			let toRemove = this.map[file_key]!.filter(value => file.path == value.path).first();
			if(toRemove != undefined) {
				this.map[file_key]!.remove(toRemove);
				this._sortContact(file_key);
			} else {
				this.plugin.loggerHandler.pluginLogger.warn(`File ${file.path} doesn't exist in Index for key ${file_key}.`);
			}
		} else {
			this.plugin.loggerHandler.pluginLogger.warn(`Key ${file_key} doesn't exist in Index.`);
			Object.keys(this.map).forEach(value => {
				this.map[value]!.forEach(fd => {
					if(fd.path == file.path){
						this.map[value]!.remove(fd);
					}
				})
			})
		}
	}
}

export const pathToIndex : (confDir : string) => string = (configDir : string) : string => {
	return `${configDir}/plugins/conscious-friendship/index.json`;
}

export enum DateFilterUnit {
	HOUR = 'hour',
	DAY = 'day',
	WEEK = 'week',
	MONTH = 'month',
	YEAR = 'year',
}

export function valueOf( unit : string) : DateFilterUnit {
	switch (unit) {
		case 'hour':
			return DateFilterUnit.HOUR;
		case 'day':
			return DateFilterUnit.DAY;
		case 'week':
			return DateFilterUnit.WEEK;
		case 'month':
			return DateFilterUnit.MONTH;
		case 'year':
			return DateFilterUnit.YEAR;
		default:
			return DateFilterUnit.MONTH;
	};
}

export interface IndexSettings {
	dateFilterValue: number;
	dateFilterUnit: DateFilterUnit;
}

export const DEFAULT_INDEX_SETTINGS : IndexSettings = {
	dateFilterUnit: DateFilterUnit.MONTH,
	dateFilterValue: 3,
}

export interface filemetadata {
	name: string,
	link: string,
	path: string,
	creationDate: number | null,
	contacts: string[] | null
}
