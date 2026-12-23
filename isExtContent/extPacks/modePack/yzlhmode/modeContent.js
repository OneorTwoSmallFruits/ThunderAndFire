import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevelMap} yzlhLevelMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhStorage} yzlhStorage */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhMengjunMap} yzlhMengjunMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevel} yzlhLevel */
import { modeGet } from "./modeGet.js";
import { modeGame } from './modeGame.js';
export const modeContent = {
    /**@param {GameEvent} event */
    async yzlhMode_gameStart(event) {
        console.log(event);
        debugger;
        const mengjuns = event.mengjuns;
        const shenqis = event.shenqis;
        game.prepareArena(mengjuns.length + shenqis.length);
        console.log(game.players);
        debugger;
        game.players.sort((a, b) => parseInt(a.dataset.position) - parseInt(b.dataset.position));
        /**@type {Player[]} 盟军阵营 */
        const mengjuns_Npc = game.players.slice(0, mengjuns.length);
        /**@type {Player[]} 神祇阵营 */
        const shenqis_Npc = game.players.slice(mengjuns.length, game.players.length);
        for(let i = 0; i < mengjuns_Npc.length; i++) {
            const npc = mengjuns_Npc[i];
            npc.getId();
            npc.identity = 'TAF_mengjun';
            npc.side = 'TAF_mengjun';
            npc.node.identity.classList.remove('guessing');
            npc.identityShown = true;
            npc.ai.shown = 1;
            npc.setIdentity();
            npc.init(mengjuns[i]);
            if(i == 0) game.me = npc;
            npc.hp = npc.hp + 1;
            npc.maxHp = npc.maxHp + 1;
            npc.update();
        }
        for(let i = 0; i < shenqis_Npc.length; i++) {
            const npc = shenqis_Npc[i];
            npc.getId();
            npc.identity ='TAF_shenqi';
            npc.side ='TAF_shenqi';
            npc.node.identity.classList.remove('guessing');
            npc.identityShown = true;
            npc.ai.shown = 1;
            npc.setIdentity();
            npc.init(shenqis[i]);
        }
        game.players.forEach(npc => {
            const seatNum = parseInt(npc.dataset.position) + 1;
            npc.setSeatNum(seatNum);
        });
        await modeGame.yzlhMode_saveConfig_init(event);
        await modeGame.yzlhMode_addRuleSkills();
        await event.trigger('gameStart');
        const firstPlayer = game.players[0];
        await game.gameDraw(firstPlayer, 4);
        await game.phaseLoop(firstPlayer);
    },
};