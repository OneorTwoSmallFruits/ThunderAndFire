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
            const targets = get.info(`fruit_one`).logTarget(event, player);
            return targets.length ? event.num : 0;
        },
        logTarget:(event, player) => {
            return [... new Set([event.player, event.source])].filter(target => {
                if(!target.isAlive()) return false;
                const cards = target.getCards('h', card => !card.isTurnedOver());
                return cards.length > 0;
            });
        },
        line:'fire',
        async content(event, trigger, player) {
            const targets = get.info(`fruit_one`).logTarget(trigger, player);
            await Promise.all(targets.map(async target => {
                const cards = target.getCards('h', card => !card.isTurnedOver());
                if(cards.length) {
                    const card = extFunction.randomGet(cards);
                    await card.turnOver(player);
                }
            }));
        },
        "_priority": 0,
    },
    fruit_two: {
        audio: "ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if (!player.storage[skill]) player.storage[skill] = [];
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        filter:(event, player) => {
            const cards = player.getCards('h', card => card.isTurnedOver());
            if(!cards.length) return false;
            const used = player.storage['fruit_two'] || [];
            const viewAs = extGet.viewAsCards('fruit_two', card => {
                if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                const type = get.type(card,null,player);
                return type === 'basic' || type === "trick";
            });
            if(!viewAs.length) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return viewAs.some(card => event.filterCard(card, player, event));
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖β〗：请选择视为使用或打出的牌(每回合每种牌名限一次)：");
                const list = [];
                const used = player.storage['fruit_two'] || [];
                const viewAs = extGet.viewAsCards('fruit_two', card => {
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    const type = get.type(card,null,player);
                    return type === 'basic' || type === "trick";
                });
                for(const card of viewAs) {
                    if(!event.filterCard(card, player, event)) continue;
                    list.push(card);
                }
                return ui.create.dialog(prompt, [list, "vcard"]);
            },
            check: (button) => {

            },
            backup: function (links, player) {
                const viewAs = links[0];
                return {
                    audio: 'fruit_two',
                    popname: true,
                    filterCard: (card, player) =>  {
                        return card.isTurnedOver();
                    },
                    selectCard: 1,
                    position:`h`,
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        const card = event?.result?.card;
                        if(card) {
                            const used = player.storage[`fruit_two`] || [];
                            const name = card.name, nature = card.nature;
                            if(!used.some(card => card.name === name && card.nature === nature)) {
                                player.storage[`fruit_two`].push(card);
                                player.when({ global:["roundEnd"] }).filter((event2, player2, name2) => {
                                    return true;
                                }).step(async (event2, trigger2, player2) => {
                                    player2.storage[`fruit_two`] = [];
                                });
                            }
                        }
                    },
                };
            },
            prompt(links, player){
                const viewAs = links[0];
                const name = get.translation(viewAs.name), nature = get.translation(viewAs.nature) || "";
                let cardName = name;
                if(viewAs.name == "sha") cardName = nature + name;
                return `是否要将一张背置牌当作「${cardName}」使用或打出？`;
            },
        },
        hiddenCard: (player, name) => {
            const cards = player.getCards('h', card => card.isTurnedOver());
            if(!cards.length) return false;
            const used = player.storage['fruit_two'] || [];
            const viewAs = extGet.viewAsCards('fruit_two', card => {
                if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                const type = get.type(card,null,player);
                return type === 'basic' || type === "trick";
            });
            if(!viewAs.length) return false;
            for(const card of viewAs) {
                if(name === get.name(card,player)) return true;
            }
            return false;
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
            return extGet.cardsForm('cardPile').length > 0 && !player.storage['fruit_three'];
        },
        async content(event, trigger, player) {
            player.awakenSkill('fruit_three');
            const cards = extGet.specifyCards('number', 'cardPile', true, 13, (card) => !card.isTurnedOver());
            await Promise.all(cards.map(async card => {
                await card.turnOver(player,true);
                card.storage[`noTurnover`] = true;
            }));
        },
        ai:{
            order: 13,
            result: {
                player: function (player, target, card) {
                    const cards = extGet.specifyCards('number', 'cardPile', true, 13, (card) => !card.isTurnedOver());
                    return cards.length > 10 ? 1 : 0;
                },
            },
        },
        "_priority": 0,
    },
};
