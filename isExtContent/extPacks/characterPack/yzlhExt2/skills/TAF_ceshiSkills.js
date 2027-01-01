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
            global: ['phaseAfter'],
            source: ['damageAfter'],
            player: ['damageAfter'],
        },
        forced: true,
        ceshiTag: true,
        getIndex:(event, player, name) => {
            if(name === 'phaseAfter') return 1;
            const source = event.source;
            if(!source || !event.num || typeof event.num !== 'number') return 0;
            const targets = get.info(`fruit_one`).logTarget(event, player, name);
            return targets.length ? event.num : 0;
        },
        logTarget:(event, player, name) => {
            if(name === 'phaseAfter') return [player];
            return [... new Set([event.player, event.source])].filter(target => {
                if(!target.isAlive()) return false;
                const cards = target.getCards('h', card => !card.isTurnedOver());
                return cards.length > 0;
            });
        },
        line:'fire',
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === 'phaseAfter') {
                const result = await player.draw().forResult();
                if(result.bool && result.cards && result.cards.length) {
                    await Promise.all(result.cards.map(async card => {
                        await card.turnOver(player);
                    }));
                }
            } else {
                const targets = get.info(`fruit_one`).logTarget(trigger, player, name);
                await Promise.all(targets.map(async target => {
                    const cards = target.getCards('h', card => !card.isTurnedOver());
                    if(cards.length) {
                        const card = extFunction.randomGet(cards);
                        await card.turnOver(player);
                    }
                }));
            }
        },
        "_priority": 0,
    },
    fruit_two: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue: (player, card, num) => {
                const cards = player.getCards('h', card => card.isTurnedOver());
                if(!cards.includes(card)) return num;
                const used = player.storage['fruit_two'] || [];
                const viewAs = extGet.viewAsCards('fruit_two', card => {
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    const type = get.type(card,null,player);
                    return type === 'basic' || type === "trick";
                });
                if(!viewAs.length) return num;
                const list = viewAs.map(card => extGet.olValue(card, player))
                return Math.max(...list);
            },
            aiUseful: (player, card, num) => {
                const cards = player.getCards('h', card => card.isTurnedOver());
                if(!cards.includes(card)) return num;
                const used = player.storage['fruit_two'] || [];
                const viewAs = extGet.viewAsCards('fruit_two', card => {
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    const type = get.type(card,null,player);
                    return type === 'basic' || type === "trick";
                });
                if(!viewAs.length) return num;
                const list = viewAs.map(card => extGet.olUseful(card, player))
                return Math.max(...list);
            },
        },
        init: async function (player, skill) {
            if (!player.storage[skill]) player.storage[skill] = [];
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        ceshiTag: (skill, player) => {
            return skill === 'fruit_two';
        },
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
                const thisCard = button.link;
                /**@type {Player} */
                const player = get.player();
                const cards = player.getCards('h', card => card.isTurnedOver());
                if(!cards.length) return false;
                const used = player.storage['fruit_two'] || [];
                const viewAs = extGet.viewAsCards('fruit_two', card => {
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    const type = get.type(card,null,player);
                    return type === 'basic' || type === "trick";
                });
                if(!viewAs.length) return false;
                const parent = get.event().getParent();
                const getFilter = () =>{
                    let filter = parent?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = parent?.filterCard;
                    }
                    return filter;
                };
                const filter = getFilter();
                if(!filter || typeof filter !== 'function') return false;
                const type = parent.type;
                let order = 0, valueCard;
                for(const card of viewAs) {
                    if(!filter(card, player, parent)) continue;
                    if(type === 'phase') {
                        const Vorder = get.order(card, player);
                        if (player.hasValueTarget(card)) {
                            if(Vorder > order) {
                                order = Vorder;
                                valueCard = card;
                            }
                        }
                    } else if(type === "dying") {
                        /**@type {Player} */
                        const dying = parent.dying;
                        if(get.attitude(player, dying) >= 2) {
                            valueCard = card;
                            break;
                        }
                    } else {
                        valueCard = card;
                        break;
                    }
                }
                if(valueCard) {
                    return get.name(valueCard) === get.name(thisCard) && get.nature(valueCard) === get.nature(thisCard);
                }
                return false;
            },
            backup: function (links, player) {
                const viewAs = links[0];
                return {
                    audio: 'fruit_two',
                    popname: true,
                    filterCard: (card, player) =>  {
                        const cards = player.getCards('h', card => card.isTurnedOver());
                        return cards.includes(card)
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
                return setColor(`是否要将一张背置牌当作「${cardName}」使用或打出？`);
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
        ai:{
            order: function (item, playerxx) {
                /**@type {Player} */
                let player = get.player();
                if(playerxx && get.itemtype(playerxx) === 'player') player = playerxx;
                const cards = player.getCards('h', card => card.isTurnedOver());
                if(!cards.length) return 0;
                const used = player.storage['fruit_two'] || [];
                const viewAs = extGet.viewAsCards('fruit_two', card => {
                    if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                    const type = get.type(card,null,player);
                    return type === 'basic' || type === "trick";
                });
                if(!viewAs.length) return 0;
                const event = get.event();
                const getFilter = () =>{
                    let filter = event?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = event?.filterCard;
                    }
                    return filter;
                };
                const filter = getFilter();
                if(!filter || typeof filter !== 'function') return 0;
                const type = event.type;
                let order = 0;
                for(const card of viewAs) {
                    if(!filter(card, player, event)) continue;
                    const Vorder = get.order(card, player);
                    if(type === 'phase') {
                        if (player.hasValueTarget(card)) {
                            if(Vorder > order) {
                                order = Vorder;
                            }
                        }
                    } else if(type === "dying") {
                        /**@type {Player} */
                        const dying = event.dying;
                        if(get.attitude(player, dying) >= 2) {
                            order = Vorder;
                            break;
                        }
                    } else {
                        order = 2;
                        break;
                    }
                }
                return order * 1.125;
            },
            result: {
                player: function (player, target, card) {
                    const cards = player.getCards('h', card => card.isTurnedOver());
                    if(!cards.length) return 0;
                    const used = player.storage['fruit_two'] || [];
                    const viewAs = extGet.viewAsCards('fruit_two', card => {
                        if(used.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) return false;
                        const type = get.type(card,null,player);
                        return type === 'basic' || type === "trick";
                    });
                    if(!viewAs.length) return 0;
                    if(_status.event.dying) {
                        return get.attitude(player, _status.event.dying);
                    }
                    return 1;
                },
            },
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
        ceshiTag: true,
        filter(event, player, name, target) {
            return extGet.cardsForm('cardPile').length > 0 && !player.storage['fruit_three'];
        },
        async content(event, trigger, player) {
            player.awakenSkill('fruit_three');
            const cards = extGet.specifyCards('number', 'cardPile', true, 13, (card) => !card.isTurnedOver());
            await Promise.all(cards.map(async card => {
                await card.turnOver(player,true);
                card.addNoTurnover();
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
