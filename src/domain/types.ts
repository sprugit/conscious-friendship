export interface contact_details {
	name: string,
	last_contact: Date | null;
	birthday: Date | null;
}

export interface contact_file extends contact_details {
	path: string,
}

interface ConsciousFriendshipSettings {
	contacts_path: string,
	interactions_path: string,
}

