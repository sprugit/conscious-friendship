import {App, CachedMetadata, FrontMatterCache, MetadataCache, Stat, TAbstractFile, TFile} from "obsidian";
import {VaultFileHandler} from "../io/vaultFileHandler";
import PlugLogger from "../utils/PlugLogger";

interface contact_details {
	name: string,
	last_contact: number | null;
	birthday: number | null;
}

interface contacts_map {
	[path : string] : contact_details;
}

interface contacts_cache {
	names : Array<string>,
	map: contacts_map;
}


export class ContactsHandler {

	fileHandler : VaultFileHandler;
	metadata_cache : MetadataCache;
	logger: PlugLogger;
	contactsPathSupplier: () => string ;
	contactsCachePathSupplier: () => string ;
	contacts: Array<string>;
	contact_metadata : contacts_map;

	_getFileMetadata(contact_path : string) : CachedMetadata | null {
		return this.metadata_cache.getCache(contact_path);
	}

	_getDateFromMetadata(frontmatter : FrontMatterCache | undefined, key : string) : number | null {
		return frontmatter != undefined ? key in frontmatter ? frontmatter[key] : null : null;
	}

	async build() {
		const contacts : Array<TAbstractFile> | null = this.fileHandler.list(this.contactsPathSupplier());

		if (contacts == null) {
			this.logger.error("No contacts found.");
			return;
		}

		this.contacts = contacts.map(afile => afile.name );
		contacts.forEach(contactFile => {

			const fmeta = this._getFileMetadata(contactFile.path);
			if (fmeta == null) {
				this.logger.error(`Could not find file ${contactFile.path} metadata.`);
				return;
			}

			this.contact_metadata[contactFile.path] = {
				name : contactFile.name,
				birthday : this._getDateFromMetadata(fmeta.frontmatter, "birthday"),
				last_contact: this._getDateFromMetadata(fmeta.frontmatter, "last_contact"),
			}
		});
	}

	async load() {
		let file_contents : contacts_cache | null = await this.fileHandler.read<contacts_cache>(this.contactsCachePathSupplier());
		if(file_contents == null){
			this.logger.error("Could not load contacts cache from disk.");
			return;
		}
		this.contacts = file_contents.names;
		this.contact_metadata = file_contents.map;
	}

	async save() {
		this.fileHandler.write<contacts_cache>(this.contactsCachePathSupplier(), {
			names: this.contacts,
			map: this.contact_metadata,
		})
	}


}
