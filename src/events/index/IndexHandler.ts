import MyPlugin from "../../main";
import {TAbstractFile, moment, TFile} from "obsidian";
import {pathToIndex, Index, filemetadata, file_details} from "./IndexTypes";

export class IndexHandler {

	plugin : MyPlugin;
	inMemory : Index

	constructor(plugin : MyPlugin) {
		this.plugin = plugin;
		this.inMemory = new Index(plugin);
	}

	_isAfterFilter(date : moment.Moment) : boolean {
		return moment(moment.now())
			.diff(date, this.plugin.settings.indexSettings.dateFilterUnit) < this.plugin.settings.indexSettings.dateFilterValue;
	}

	build() : void {
		const interactions =
			this.plugin.pluginFileHandler
				// get all interactions
				.list(this.plugin.settings.eventSettings.pathSettings.interactionPath)
				// obtain desired frontmatter and build the structure for each ( singular read from frontmatter)
				?.map((interaction) : filemetadata => {
					let fm = this.plugin.frontmatterHandler.getKeys(interaction.path,
						[
							this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag,
							this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag,
						]);
					return {
						name: interaction.name,
						link: this.plugin.pluginFileHandler.nameToLink(interaction.name),
						path: interaction.path,
						creationDate: fm != null ? fm[this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag] : null,
						contacts: fm != null ? fm[this.plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag] : null
					};
				})
				// filter out all older than property provided filter
				// filter out garbage files without valid creationDate and contacts
				?.filter( (meta : filemetadata) : boolean => {
					if(meta.creationDate == null || meta.contacts == null) {
						this.plugin.loggerHandler.pluginLogger.warn(`${meta.path} doesn't contain valid creation date tag
						'${this.plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag}'`);
						return false;
					}
					return this._isAfterFilter(moment(meta.creationDate));
				})
				// iterate over each one and build the cache
				.forEach((meta : filemetadata) : void => {
					this.inMemory.add(meta.name, {
						path: meta.path,
						link: meta.link,
						creationDate: moment(meta.creationDate),
					})
				});
	}

	onModify(file : filemetadata) : void {

		let indexed_files : file_details[] | undefined = this.inMemory.map[file.name];
		if(indexed_files != undefined) {
			this.plugin.loggerHandler.pluginLogger.debug(`Found index for ${file.name}.`);
			let indexed_filemetadata : file_details | undefined = indexed_files.filter(value => value.path == file.path).first();
			if(indexed_filemetadata == undefined){
				this.plugin.loggerHandler.pluginLogger.debug(`File doesn't exist in the index.`);
				this.inMemory.add(file.name, {
					path: file.path,
					link: file.link,
					creationDate: moment(file.creationDate),
				});
			} else {
				this.plugin.loggerHandler.pluginLogger.debug(`File exists in the index. Updating data`);
				this.inMemory.update(file.name, {
					path: file.path,
					link: file.link,
					creationDate: moment(file.creationDate),
				});
			}
		} else {
			this.plugin.loggerHandler.pluginLogger.debug(`Provided key ${file.name} does not exist in the index.`);
			this.inMemory.add(file.name, {
				path: file.path,
				link: file.link,
				creationDate: moment(file.creationDate),
			});
		}
	}

	onDelete(file : filemetadata) : void {
		this.inMemory.remove(file.name, {
			path: file.path,
			link: file.link,
			creationDate: moment(file.creationDate),
		} )
	}


	save() : void {
		this.plugin.loggerHandler.pluginLogger.debug("Initialized index saving mechanism.");
		this.plugin.pluginFileHandler.writeStructure<Index>(pathToIndex(this.plugin.app.vault.configDir),
			this.inMemory);
	}

	async load() : Promise<void> {
		this.plugin.loggerHandler.pluginLogger.debug("Initialized index loading mechanism.");
		let input : Index | null = await this.plugin.pluginFileHandler.readStructure<Index>(pathToIndex(this.plugin.app.vault.configDir));
		if(input == null){
			this.plugin.loggerHandler.pluginLogger.warn("Couldn't load contacts index from file.");
			return
		}
		this.inMemory = input;
	}
}
