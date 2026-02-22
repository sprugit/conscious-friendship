import {Plugin} from 'obsidian';
import {DEFAULT_PLUGIN_SETTINGS, PluginSettings} from "./settings";
import {LoggerHandler} from "./logger/LoggerHandler";

import {FrontmatterHandler} from "./io/FrontmatterHandler";
import {PluginFileHandler} from "./io/PluginFileHandler";
import {IndexHandler} from "./events/index/IndexHandler";
import {WidgetExportHandler} from "./events/widget/WidgetExportHandler";
import {EventHandler} from "./EventHandler";

// Remember to rename these classes and interfaces!

export default class MyPlugin extends Plugin {
	settings: PluginSettings;
	loggerHandler: LoggerHandler;
	eventHandler: EventHandler;
	frontmatterHandler: FrontmatterHandler;
	pluginFileHandler: PluginFileHandler;
	indexHandler: IndexHandler;
	widgetExportHandler: WidgetExportHandler;

	async onload() {
		await this.loadSettings();

		this.eventHandler = new EventHandler(this);

/*
		this.loggerHandler = new LoggerHandler(this);
		this.eventHandler = new EventHandler(this);
		this.frontmatterHandler = new FrontmatterHandler(this);
		this.pluginFileHandler = new PluginFileHandler(this);
		this.indexHandler = new IndexHandler(this);
		this.widgetExportHandler = new WidgetExportHandler(this);

		/* onLyoutReady to keep already existing files from unnecessarily triggering rewrites when opening Obsidian
		this.app.workspace.onLayoutReady(() => {
			this.registerEvent(
				this.app.vault.on("create", this.eventHandler.onCreate)
			);

			this.registerEvent(
				this.app.metadataCache.on("changed", //this.eventHandler.onModify)
					(file, data) => {
						console.log(this.app.metadataCache.getFileCache(file)?.frontmatter);
					})
			);



		});

		this.registerEvent(
			this.app.vault.on("delete", (file : TAbstractFile) : any => {
				console.log(this.app.metadataCache.getCache(file.path)?.frontmatter);
			} )
		);
		*/
		// This adds a settings tab so the user can configure various aspects of the plugin
		//this.addSettingTab(new SampleSettingTab(this.app, this));
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_PLUGIN_SETTINGS, await this.loadData() as Partial<PluginSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
