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
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            source: ['damageAfter'],
            player: ['damageAfter'],
        },
        forced: true,
        getIndex:(event, player, name) => {
            const source = event.source;
            if(!source || !event.num || typeof event.num !== 'number') return 0;
            /**@type {Player} */
            let target;
            if(source === player) target = event.player;
            else target = source;
            if(!target || !target.isAlive()) return 0;
            const cards = target.getCards('h', card => !card.isTurnedOver());
            if(cards.length) return event.num;
            return 0;
        },
        logTarget:(event, player) => {
            return event.source === player ? event.player : event.source;
        },
        async content(event, trigger, player) {
            const target = trigger.source === player ? trigger.player : trigger.source;
            const cards = target.getCards('h', card => !card.isTurnedOver());
            if(cards.length) {
                const card = extFunction.randomGet(cards);
                await card.turnOver(player);
            }
        },
        "_priority": 0,
    },
    fruit_two: {
        audio: "ext:银竹离火/audio/character/skill:2",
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
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #FF2400>γ</font>",
        intro: {
            content: "limited",
            name: "<font color= #FF2400>γ·限定技</font>",
        },
        init: async function (player, skill) {
            if (!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable: "phaseUse",
        limited: true,
        skillAnimation: true,
        animationColor: "fire",
        filter(event, player, name, target) {
            return extGet.cardsForm('cardPile').length >= 2 && !player.storage['fruit_three'];
        },
        async content(event, trigger, player) {
            player.awakenSkill('fruit_three');
            const cards = extGet.cardsForm('cardPile');
            const toTurnOverCards = cards.filter((card, index) => index % 2 === 1);
            await Promise.all(toTurnOverCards.map(async card => {
                if(card.isTurnedOver()) return;
                await card.turnOver(player);
            }));
        },
        "_priority": 0,
    },
};
