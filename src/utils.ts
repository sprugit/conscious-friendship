
export const linkToName : (link : string) => string = (link : string) : string => {
	return link.replace(/^\[\[|\]\]$/g, "");
}

export const nameToLink : (name : string) => string = (name : string) : string => {
	return `[[${name}]]`;
}
