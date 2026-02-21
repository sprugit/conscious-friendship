import MyPlugin from "../../main";
import {Setting} from "obsidian";
import {DateFilterUnit, valueOf} from "./IndexTypes";

export const IndexFilterSettings : (containerEl : HTMLElement, plugin : MyPlugin) => Setting
	= (containerEl : HTMLElement, plugin : MyPlugin) : Setting => {
	return new Setting(containerEl)
		.setName('Index Generation Filter')
		.setDesc('Property used to define a time unit and value to filter out recent index candidates. Useful mostly when building or rebuilding an index.')
		.addText(text => text
			.setPlaceholder(String(plugin.settings.indexSettings.dateFilterValue))
			.setValue(String(plugin.settings.indexSettings.dateFilterValue))
			.onChange(async (value) => {
				plugin.settings.indexSettings.dateFilterValue = Number(value);
				await plugin.saveSettings();
			}))
		.addDropdown(component => {
			component.addOption(DateFilterUnit.HOUR, DateFilterUnit.HOUR);
			component.addOption(DateFilterUnit.DAY, DateFilterUnit.DAY);
			component.addOption(DateFilterUnit.WEEK, DateFilterUnit.WEEK);
			component.addOption(DateFilterUnit.MONTH, DateFilterUnit.MONTH);
			component.addOption(DateFilterUnit.YEAR, DateFilterUnit.YEAR);
			component.onChange( async (selected : string) => {
				plugin.settings.indexSettings.dateFilterUnit = valueOf(selected);
				await plugin.saveSettings();
			});
			component.setValue(String(plugin.settings.indexSettings.dateFilterUnit));
		})
		.addButton(component => {

		});
}
