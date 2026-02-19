import PlugLogger from "../utils/PlugLogger";

export default class InteractionsHandler {

	logger : PlugLogger;
	interactionsFolderPathSupplier : () => string;

	isInteraction(path : string) : boolean {
		return path.contains(this.interactionsFolderPathSupplier());
	}
	

}
