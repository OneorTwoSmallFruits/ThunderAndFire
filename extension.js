import { lib, game, ui, get, ai, _status } from "../../noname.js";
import { extBasic } from './isExtContent/main.js';//←想修改背景音乐和背景图跟着我来哈，点这里
import { arenaReady } from './main/arenaReady.js';
import { content } from './main/content.js';
import { prepare } from './main/prepare.js';
import { precontent } from './main/precontent.js';
import { config } from './main/config.js';
import { help } from './main/help.js';
import { extensionDefaultPackage } from './main/package.js';
const extensionInfo = await lib.init.promises.json(`${extBasic.extBasicPath()}info.json`);
export const type = "extension";
const extension = {
    name: extensionInfo.name,
    editable: false,
    connect: true,
    arenaReady : arenaReady,
    content: content,
    prepare: prepare,
    precontent: precontent,
    config: await extBasic.resolve(config),
    help: await extBasic.resolve(help),
    package: await extBasic.resolve(extensionDefaultPackage),
    files: { character: [], card: [], skill: [], audio: [] },
};
export default async function () {
    return extension;
};
//哈哈哈？？