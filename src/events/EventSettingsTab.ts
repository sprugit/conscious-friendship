import MyPlugin from "../main";
import {Setting} from "obsidian";

export const ContactPropertySetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Last Contact Frontmatter Property')
		.setDesc("Date used to timestamp a contact's most recent interaction.")
		.addText(text => text
			.setPlaceholder(plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag)
			.setValue(plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag)
			.onChange(async (value) => {
				plugin.settings.eventSettings.frontmatterSettings.lastContactFrontmatterTag = value;
				await plugin.saveSettings();
			}));
}

export const InteractionDateCreationPropertySetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Date Creation Frontmatter Property')
		.setDesc('Date used to timestamp interaction creation. Used as reference for Last Contact')
		.addText(text => text
			.setPlaceholder(plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag)
			.setValue(plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag)
			.onChange(async (value) => {
				plugin.settings.eventSettings.frontmatterSettings.interactionDateFrontmatterTag = value;
				await plugin.saveSettings();
			}));
}

export const InteractionRelevantContactsPropertySetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Relevant Contacts Frontmatter Property')
		.setDesc('Property used to refer to the Contacts who are relevant to an interaction')
		.addText(text => text
			.setPlaceholder(plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag)
			.setValue(plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag)
			.onChange(async (value) => {
				plugin.settings.eventSettings.frontmatterSettings.relevantContactsFrontmmatterTag = value;
				await plugin.saveSettings();
			}));
}

export const ContactDirectoryPathSetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Contacts Directory')
		.setDesc('Directory containing the contacts.')
		.addDropdown(component => {
			plugin.app.vault.getAllFolders(true)
				.map(folder => component.addOption(folder.path,folder.path));
			component.onChange( async (selected) => {
				plugin.settings.eventSettings.pathSettings.contactPath = selected;
				await plugin.saveSettings();
			});
			component.setValue(plugin.settings.eventSettings.pathSettings.contactPath);
		});
}

export const InteractionDirectoryPathSetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return 	new Setting(containerEl)
		.setName('Interaction Logs Directory')
		.setDesc('Directory containing the interaction logs.')
		.addDropdown(component => {
			plugin.app.vault.getAllFolders(true)
				.map(folder => component.addOption(folder.path,folder.path));
			component.onChange( async (selected) => {
				plugin.settings.eventSettings.pathSettings.interactionPath = selected;
				await plugin.saveSettings();
			});
			component.setValue(plugin.settings.eventSettings.pathSettings.interactionPath);
		});
}

export const ContactTemplatePathSetting : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return 	new Setting(containerEl)
		.setName('Contact Template Note')
		.setDesc('Note to apply when creating a new Contact.')
		.addText(component => {
			component.onChange( async (selected) => {
				plugin.settings.eventSettings.contactTemplatePath = selected;
				await plugin.saveSettings();
			});
			let displayed : string = plugin.settings.eventSettings.contactTemplatePath != undefined ?
				plugin.settings.eventSettings.contactTemplatePath : "";
			component.setValue(displayed);
		});
}
