import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
import { config } from './config.js';
import { modeSkills } from './skills.js';
import { modePlayer } from './modePlayer.js';
import { modeGame } from './modeGame.js';
import { modeGet } from './modeGet.js';
import { modeContent } from './modeContent.js';
import { translates } from "./translate.js";
const yzlhMode = {
    name: "yzlhMode",
    splash: 'ext:银竹离火/image/author/ThunderAndFire_1.png',
    async init() {
        await modeGame.yzlhMode_init();
    },
    async start(event) {
        await modeGame.yzlhMode_Home();
    },
    element: {
        player: {...modePlayer},
        content: {...modeContent},
    },
    game: { ...modeGame },
    get: { ...modeGet },
    skill: { ...modeSkills },
    translate: { ...translates },
};
const yzlhMode_config = {
    translate: '银竹离火',
    config: {...config},
};
const yzlhModeInfo = {
    name: yzlhMode.name,
    type: "mode",
    translate: {
        yzlhMode: yzlhMode_config.translate,
    },
    pack: yzlhMode,
    config: yzlhMode_config,
};
export { yzlhModeInfo };