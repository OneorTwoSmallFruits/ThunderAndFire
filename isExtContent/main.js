import { lib, game, ui, get, ai, _status } from "../../../noname.js";
import { extLib } from "../isExtContent/extLib/extLib.js";
import { extSkillTips } from "../isExtContent/extLib/settings/yzlhSkillTips/yzlhSkillTips.js";
import { extFunction } from "../isExtContent/extFunction/extFunction.js";
import { extGame } from "../isExtContent/extGame/extGame.js";//←想修改背景音乐和背景图跟着我来哈，点这里
import { extGet } from "../isExtContent/extGet/extGet.js";
import { extCard } from "../isExtContent/extCard/extCard.js";
import { extPlayer } from "../isExtContent/extPlayer/extPlayer.js";
import { extAI } from "../isExtContent/extAI/extAI.js";
import { extSkin } from "../isExtContent/extSkin/extSkin.js";
import { extContent } from "../isExtContent/extContent/extContent.js";
/*****分界线 */
import { myCopyFuncs } from "../isExtContent/myCopyFuncs/myCopyFuncs.js";
import { changeNewContent } from "../isExtContent/changeNewContent/changeNewContent.js";
const extlist = [ extLib, extFunction, extGame, extGet, extCard, extPlayer, extAI, extSkin, extContent ];
const extBasic = {
    extBasicPath(js = 'extension', hasEnd = false) {
        let basicPath = lib.init.getCurrentFileLocation(import.meta.url);
        const list = ['extLib', 'extFunction', 'extGame', 'extGet', 'extCard', 'extPlayer', 'extAI', 'extSkin', 'extContent'];
        if(js && typeof js === 'string') {
            if(list.includes(js)) {
                const funcName = js + 'BasicPath';
                for (const cls of extlist) {
                    if (cls[funcName] && typeof cls[funcName] === 'function') {
                        basicPath = cls[funcName]();
                    }
                }
            } else if(js === 'extension') {
                let newPath = basicPath.slice(0, basicPath.lastIndexOf("isExtContent/main.js"));
                basicPath = newPath + 'extension.js';
            }
        }
        if(!hasEnd) {
            const lastSlashIndex = basicPath.lastIndexOf('/');
            if(lastSlashIndex !== -1) {
                basicPath = basicPath.substring(0, lastSlashIndex + 1);
            }
        }
        return basicPath;
    },
	resolve(obj) {
		if (typeof obj == "function") {
			return Promise.resolve(obj());
		} else {
			return Promise.resolve(obj);
		}
	},
};
export {
    extLib,
    extSkillTips,
    extFunction,
    extGame,
    extGet,
    extCard,
    extPlayer,
    extAI,
    extSkin,
    extContent,
    myCopyFuncs,
    changeNewContent,
    extBasic,
};
