import {App, Editor, MarkdownView, Modal, Notice, Plugin, TFile, moment} from 'obsidian';
import {DEFAULT_SETTINGS, Settings, SampleSettingTab} from "./settings";
import {LoggerHandler} from "./logger/LoggerHandler";
import {EventHandler} from "./events/EventHandler";
import {FrontmatterHandler} from "./io/FrontmatterHandler";
import {PluginFileHandler} from "./io/PluginFileHandler";
import {CacheHandler} from "./domain/CacheHandler";
import Logger from "./logger/Logger";

// Remember to rename these classes and interfaces!

export default class MyPlugin extends Plugin {
	settings: Settings;
	loggerHandler: LoggerHandler;
	eventHandler: EventHandler;
	frontmatterHandler: FrontmatterHandler;
	pluginFileHandler: PluginFileHandler;
	cacheHandler: CacheHandler;

	async onload() {
		await this.loadSettings();
		this.loggerHandler = new LoggerHandler(this);
		this.eventHandler = new EventHandler(this);
		this.frontmatterHandler = new FrontmatterHandler(this);
		this.pluginFileHandler = new PluginFileHandler(this);
		this.cacheHandler = new CacheHandler(this);

		/* onLayoutReady to keep already existing files from unnecessarily triggering rewrites when opening Obsidian */
		this.app.workspace.onLayoutReady(() => {
			this.registerEvent(
				this.app.vault.on("create", this.eventHandler.onCreate)
			);

			this.registerEvent(
				this.app.metadataCache.on("changed", this.eventHandler.onModify)
				//this.app.vault.on("modify", this.eventHandler.onModify)
			)
		})

		// This adds a settings tab so the user can configure various aspects of the plugin
		this.addSettingTab(new SampleSettingTab(this.app, this));

	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<Settings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
