import {Plugin} from "obsidian";

const applyRegsitry = (plugin : Plugin) => {

	plugin.registerEvent(
		plugin.app.vault.on("create", (file) => {

		})
	)

}
