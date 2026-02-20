import {moment} from "obsidian";

export interface contact_details {
	name: string,
	last_contact: moment.Moment | null;
	last_contact_topic : string | null;
//	birthday: Date | null;
}

export interface contact_file extends contact_details {
	path: string,
}

export type cache_struct = Record<string, contact_details>;

export const pathToCache : (configDir : string) => string = (configDir : string) : string => {
	return `${configDir}/plugins/conscious-friendship/cache.json`;
}
