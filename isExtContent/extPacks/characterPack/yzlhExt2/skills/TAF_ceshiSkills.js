import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill>}*/
export const TAF_ceshiSkills = {
    fruit_one: {
        trigger: {
            player: [],
        },
        forced: true,
        filter(event, player, name, target) {
            return true
        },
        async content(event, trigger, player) {

        },
        "_priority": 0,
    },
    fruit_two: {
        trigger: {
            player: [],
        },
        forced: true,
        filter(event, player, name, target) {
            return true
        },
        async content(event, trigger, player) {

        },
        "_priority": 0,
    },
    fruit_three: {
        trigger: {
            player: [],
        },
        forced: true,
        filter(event, player, name, target) {
            return true
        },
        async content(event, trigger, player) {

        },
        "_priority": 0,
    },
};
