import {App, Editor, MarkdownView, Modal, Notice, Plugin, TFile, moment} from 'obsidian';
import {DEFAULT_SETTINGS, Settings, SampleSettingTab} from "./settings";
import { createEventBuilder, modifyEventBuilder} from "./eventHandler"

// Remember to rename these classes and interfaces!

export default class MyPlugin extends Plugin {
	settings: Settings;

	async onload() {
		await this.loadSettings();

		this.app.workspace.onLayoutReady(() => {
			this.registerEvent(
				this.app.vault.on("create", createEventBuilder(this))
			);

			this.registerEvent(
				this.app.vault.on("modify", modifyEventBuilder(this))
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
