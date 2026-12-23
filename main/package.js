import { lib, game, ui, get, ai, _status } from '../../../noname.js';
import { extBasic } from '../isExtContent/main.js';
const extensionInfo = await lib.init.promises.json(`${extBasic.extBasicPath()}info.json`);
const extPackage = {
    character: {
		connect: true,
        character: {},
        translate: {},
    },
    card: {
		connect: true,
        card: {},
        translate: {},
        list: [],
    },
    skill: {
		connect: true,
        skill: {},
        translate: {},
    },
};
Object.keys(extensionInfo).filter(key => key != "name").forEach(key => (extPackage[key] = extensionInfo[key]));
const author = extPackage['author'], intro = extPackage['intro'];
const setStyle = (str) =>{
    if(!str || typeof str != 'string') return;
    return `<small><font color= #00FFFF>${str}</font></small>`
};
if(author && typeof author == 'string') {
    extPackage['author'] = setStyle(author);
}
if(intro && typeof intro == 'string') {
    extPackage['intro'] = setStyle(intro);
}
export const extensionDefaultPackage = async function () {
	return extPackage;
};
