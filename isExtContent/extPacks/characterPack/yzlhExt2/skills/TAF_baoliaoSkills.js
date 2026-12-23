import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
import { oltianshu } from'../../../../extGet/oltianshu.js';
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill>}*/
export const TAF_baoliaoSkills = {
    //铁木真
    icetianjiao: {
        audio: "ext:银竹离火/audio/character/skill:2",
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        mod: {
            cardUsableTarget(card, player, target) {
                if(target !== player && target.getCards('h').length >= player.getCards('h').length) return true;
            },
            targetInRange(card, player, target) {
                if(target !== player && target.getCards('h').length >= player.getCards('h').length) return true;
            }
        },
        trigger: {
            global: ["washCard", "useSkill", "logSkillBegin"],
        },
        locked: false,
        filter(event, player, name) {
            if(!player.countCards('he')) return false;
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const cards = extGet.viewAsCards('icetianjiao',(card) => get.type(card) === 'basic' && targets.some(target => player.canUse(card, target)));
            if(!cards.length) return false;
            if (name === "useSkill" || name === "logSkillBegin") {
                const skill = get.sourceSkillFor(event);
                if(!skill || typeof skill !== 'string') return false;
                if(skill === 'icetianjiao') return false;
                return targets.some(o => o.countSkills().includes(skill));
            } else {
                return true;
            }
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const cards = extGet.viewAsCards('icetianjiao',(card) => get.type(card) === 'basic' && targets.some(target => player.canUse(card, target)));
            if(cards.length) {
                const funcAi = () => {
                    const value = [];
                    const sortedCards = cards.sort((a,b) => player.getUseValue(b) - player.getUseValue(a));
                    const card = sortedCards[0];
                    if(player.getUseValue(card) > 0) {
                        if(player.hasSkill('icetonghe_setCards')) {
                            value.push(card);
                        } else {
                            const cards = player.getCards('he');
                            const canAliveCards = player.getCanAliveCards('he');
                            const otherCards = cards.filter(card => !canAliveCards.includes(card));
                            if(otherCards.length > 0) {
                                value.push(card);
                            }
                        }
                    }
                    return value;
                };
                const valueCards = funcAi();
                const prompt = setColor('〖天骄〗：是否将至少一张牌当做任意基本牌使用？');
                const list = [prompt,[cards,'vcard']];
                const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                    return true;
                }).set('selectButton', 1).set('ai', (button) => {
                    const card = button.link;
                    return valueCards.includes(card);
                }).forResult();
                if(chooseButton.bool) {
                    const cards = chooseButton.links;
                    event.result = { 
                        bool: true, 
                        cost_data: cards, 
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            if(cards && Array.isArray(cards) && cards.length > 0) {
                const card = cards[0];
                const getCards = player.getCards('he');
                if(getCards.length) {
                    await player.viewAsToUse(card, 'he', [1, Infinity],  true);
                }
            }
        },
        "_priority": 0,
    },
    icehaozheng: {
        audio: "ext:银竹离火/audio/character/skill:2",
        async init(player, skill) {
            const result = await get.info('icehaozheng').createGameOver_rule();
        },
        async onremove(player, skill) {
            /**@type {Player[]} */
            const allPlayers = game.players.filter(Boolean);
            const bool = allPlayers.some(o => o !== player && o.hasSkill('icehaozheng',null,null,false));
            if(!bool) {
                const result = await get.info('icehaozheng').createGameOver_rule(true);
            }
            if(get.info('icehaozheng').checkGameOver()) game.over("平局");
        },
        trigger: {
            player: ["phaseAnyBegin"],
        },
        locked: true,
        ondisable: true,
        filter(event, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            return targets.some(o => o.countCards('he') > 0);
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o.isIn());
            const skillTargets = targets.filter(o => o.countCards('he') > 0);
            const funcAi = () => {
                const enemies = getEnemies(player,skillTargets,true,true);
                const friends = getFriends(player,skillTargets,true,true);
                return enemies.concat(friends).slice(0,1);
            };
            const valueTargets = funcAi();
            const prompt = setColor('〖豪征〗：是否令一名角色将一张牌移出游戏？');
            const Targetresult = await player.chooseTarget(prompt,1, (card, player, target) => {
                return skillTargets.includes(target);
            }).set('ai', (target) => {
                return valueTargets.includes(target);
            }).forResult();
            if(Targetresult.bool) {
                event.result = { 
                    bool: true, 
                    targets: Targetresult.targets, 
                    cost_data: Targetresult.targets[0], 
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.cost_data;
            if(target && get.itemtype(target) === 'player') {
                const cards = target.getCards('he');
                if(cards.length) {
                    const prompt = setColor("〖豪征〗：请选择一张牌移除游戏。");
                    const funcAi = () => {
                        const result = cards.sort((a,b) => get.value(a,target) - get.value(b,target));
                        return result.slice(0,1);
                    };
                    const valueCards = funcAi();
                    const result = await target.chooseCard(prompt, 'he', 1, (card) => {
                        return cards.includes(card);
                    }).set('ai', (card) => {
                        return valueCards.includes(card);
                    }).forResult();
                    if(result.bool) {
                        const cardx = result.cards[0];
                        if(!cardx.storage[event.name]) cardx.storage[event.name] = true;
                        await game.cardsGotoSpecial(cardx);
                        game.log(cardx, "被移出了游戏");
                        target.directgains(target.getCards('h'));
                        game.updateRoundNumber();
                        game.delayx();
                    }
                }
            }
        },
        /**
         * @example
         * 调试完毕！
         * game.cardsGotoSpecial(Array.from(ui.cardPile.children));
         * game.cardsGotoSpecial(_status.iceTongHe_cardPile);
         * 然后拿无中测一下
         */
        async createGameOver_rule(isClear = false) {
            game.broadcastAll((lib, game, get, isClear) => {
                const get_funcs = ['cards','bottomCards'];
                if(!isClear) {
                    const original_Cards = get.cards;
                    if(original_Cards && typeof original_Cards === 'function') {
                        if(!lib['icehaozheng_Cards']) {
                            lib['icehaozheng_Cards'] = original_Cards;
                            const newFunc = get.info('icehaozheng').newCards;
                            if(newFunc && typeof newFunc === 'function') {
                                get.cards = newFunc;
                            }
                        }
                    }
                    const original_BottomCards = get.bottomCards;
                    if(original_BottomCards && typeof original_BottomCards === 'function') {
                        if(!lib['icehaozheng_BottomCards']) {
                            lib['icehaozheng_BottomCards'] = original_BottomCards;
                            const newFunc = get.info('icehaozheng').newBottomCards;
                            if(newFunc && typeof newFunc === 'function') {
                                get.bottomCards = newFunc;
                            }
                        }
                    }
                } else {
                    const original_Cards = lib['icehaozheng_Cards'];
                    if(original_Cards && typeof original_Cards === 'function') {
                        get.cards = original_Cards;
                        delete lib['icehaozheng_Cards'];
                    }
                    const original_BottomCards = lib['icehaozheng_BottomCards'];
                    if(original_BottomCards && typeof original_BottomCards === 'function') {
                        get.bottomCards = original_BottomCards;
                        delete lib['icehaozheng_BottomCards'];
                    }
                }
            }, lib, game, get, isClear);
            return [get.cards, get.bottomCards];
        },
        checkGameOver() {
            const uiEmpty = !ui.cardPile.hasChildNodes() && !ui.discardPile.hasChildNodes();
            const cardPile = _status.iceTongHe_cardPile;
            const discardPile = _status.iceTongHe_discardPile;
            const dataEmpty = !cardPile?.length && !discardPile?.length;
            return uiEmpty && dataEmpty;
        },
        /**
         * 返回牌堆顶的牌
         * @param {number} [num = 1]  
         * @param {boolean} [putBack] 是否放回牌堆顶
         * @returns { Card[] }
         */
        newCards(num, putBack) {
            if (_status.waitingForCards) {
                ui.create.cards.apply(ui.create, _status.waitingForCards);
                delete _status.waitingForCards;
            }
            const list = [];
            if (typeof num != "number") num = 1;
            if (num <= 0) return [];
            while (num > 0) {
                if (ui.cardPile.hasChildNodes() == false) {
                    game.washCard();
                }
                if (ui.cardPile.hasChildNodes() == false) {
                    if(get.info('icehaozheng').checkGameOver()) {
                        game.over("平局");
                        return [];
                    } else {
                        break;
                    }
                }
                const cardx = ui.cardPile.removeChild(ui.cardPile.firstChild);
                cardx.original = "c";
                list.push(cardx);
                num--;
            }
            if (putBack) {
                for (let i = list.length - 1; i >= 0; i--) {
                    ui.cardPile.insertBefore(list[i], ui.cardPile.firstChild);
                }
            }
            game.updateRoundNumber();
            return list;
        },
        /**
         * 获取牌堆底的牌
         * @param {number} [num = 1]  
         * @param {boolean} [putBack] 是否放回牌堆底
         * @returns { Card[] }
         */
        newBottomCards(num, putBack) {
            if (_status.waitingForCards) {
                ui.create.cards.apply(ui.create, _status.waitingForCards);
                delete _status.waitingForCards;
            }
            const list = [];
            if (typeof num != "number") num = 1;
            if (num <= 0) return [];
            while (num > 0) {
                if (ui.cardPile.hasChildNodes() == false) {
                    game.washCard();
                }
                if (ui.cardPile.hasChildNodes() == false) {
                    if(get.info('icehaozheng').checkGameOver()) {
                        game.over("平局");
                        return [];
                    } else {
                        break;
                    }
                }
                const cardx = ui.cardPile.removeChild(ui.cardPile.lastChild);
                cardx.original = "c";
                list.push(cardx);
                num--;
            }
            if (putBack) {
                for (let i = list.length - 1; i >= 0; i--) {
                    ui.cardPile.appendChild(list[i]);
                }
            }
            game.updateRoundNumber();
            return list;
        },
        group:['icehaozheng_die'],
        subSkill: {
            die:{
                trigger: {
                    player: ["dieBegin"],
                },
                forceDie: true,
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced: true,
                filter(event, player) {
                    return true;
                },
                async content(event, trigger, player) {
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(Boolean);
                    const bool = allPlayers.some(o => o !== player && o.hasSkill('icehaozheng',null,null,false));
                    if(!bool) {
                        const result = await get.info('icehaozheng').createGameOver_rule(true);
                    }
                    if(get.info('icehaozheng').checkGameOver()) game.over("平局");
                },
                sub: true,
                sourceSkill: "icehaozheng",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icetonghe: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        limited: true,
        skillAnimation: true,
        animationColor: "thunder",
        intro: {
            content: "limited",
        },
        enable: "phaseUse",
        async init(player, skill) {
            if (!player.storage[skill]) player.storage[skill] = false;
            await player.addSkill("icetonghe_record");
        },
        async onremove(player, skill) {
            delete player.storage[skill];
        },
        filter(event, player) {
            return !player.storage.icetonghe;
        },
        async content(event, trigger, player) {
            player.awakenSkill(event.name);
            const gainCards = async () => {
                const div = ui.special;
                if(div && div.childNodes && div.childNodes.length) {
                    const cards = Array.from(div.childNodes);
                    const xCards = cards.filter(item => {
                        return get.itemtype(item) === 'card' && item.storage['icehaozheng'];
                    });
                    if(xCards.length) await player.gain(xCards,'gain2');
                }
            };
            await gainCards();
            await player.addSkill('icetonghe_setCards');
            await player.changeCardsTo(1);
        },
        ai: {
            order: 15,
            threaten: 3,
            result: {
                player: function (player, target) {
                    return player.countCards('h') < 3 ? 1 : 0;
                },
            },
        },
        subSkill: {
            setCards: {
                audio: "ext:银竹离火/audio/character/skill:2",
                trigger: {
                    global: [
                        "useSkill", "logSkillBegin",
                        "changeHpAfter","gainMaxHpAfter","loseMaxHpAfter","cardsGotoSpecialAfter",
                        "equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"
                    ],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced: true,
                filter(event, player) {
                    if(!player.storage.icetonghe) return false;
                    return player.getCards('h').length !== 1;
                },
                async content(event, trigger, player) {
                    await player.changeCardsTo(1);
                },
                sub: true,
                sourceSkill: "icetonghe",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icetonghe_record: {
        mark: true,
        marktext: "💫",
        intro: {
            name: "统合牌堆",
            markcount(storage, player) {
                const cardPile = _status.iceTongHe_cardPile, discardPile = _status.iceTongHe_discardPile;
                if (!cardPile || !discardPile) {
                    return 0;
                }
                return "" + (cardPile.length || 0) + "/" + (discardPile.length || 0);
            },
            mark(dialog, storage, player) {
                const cardPile = _status.iceTongHe_cardPile, discardPile = _status.iceTongHe_discardPile;
                if (cardPile.length) {
                    dialog.addText("牌堆");
                    dialog.addText(`共${cardPile.length}张牌`);
                }
                if (discardPile.length) {
                    dialog.addText("弃牌堆");
                    dialog.addSmall(discardPile);
                }
                if (!cardPile.length && !cardPile.length) {
                    dialog.addText("空空如也");
                }
            },
        },
        async init(player, skill) {
            if (!lib.commonArea.has("iceTongHe_cardPile")) {
                lib.commonArea.set("iceTongHe_cardPile", {
                    translate: "统合牌堆",
                    areaStatusName: "iceTongHe_cardPile",
                    isUnseen: true,
                    toName: "toIceTongHe_cardPile",
                    fromName: "fromIceTongHe_cardPile",
                    async addHandeler(event, trigger, player) {
                        const { cards } = event;
                        if(!cards || !Array.isArray(cards) || cards.length === 0) return;
                        const getCards = cards.filter((card) => !card.willBeDestroyed("iceTongHe_cardPile", null, event.relatedEvent) && card.storage.isIceTonghe);
                        if(getCards.length){
                            _status.iceTongHe_cardPile.addArray(getCards);
                            const logP = setColor("共有" + get.cnNumber(getCards.length) + "张牌，被移入〖统合〗牌堆。");
                            game.log(logP);
                            get.info('icetonghe_record').update();
                        }
                    },
                    /** 处理从相应区域中移出的卡牌*/
                    async removeHandeler(event, trigger, player) {
                        _status.iceTongHe_cardPile.removeArray(event.cards);
                        get.info('icetonghe_record').update();
                    },
                });
            }
            if (!lib.commonArea.has("iceTongHe_discardPile")) {
                lib.commonArea.set("iceTongHe_discardPile", {
                    translate: "统合弃牌堆",
                    areaStatusName: "iceTongHe_discardPile",
                    toName: "toIceTongHe_discardPile",
                    fromName: "fromIceTongHe_discardPile",
                    async addHandeler(event, trigger, player) {
                        const { cards } = event;
                        if(!cards || !Array.isArray(cards) || cards.length === 0) return;
                        const getCards = cards.filter((card) => !card.willBeDestroyed("iceTongHe_discardPile", null, event.relatedEvent) && card.storage.isIceTonghe);
                        if(getCards.length){
                            for(let i = getCards.length -1; i >= 0; i--) {
                                _status.iceTongHe_discardPile.unshift(getCards[i]);
                            }
                            const logP = setColor("被移入〖统合〗弃牌堆。");
                            game.log(getCards.reverse(), logP);
                            get.info('icetonghe_record').update();
                        }
                    },
                    /** 处理从相应区域中移出的卡牌*/
                    async removeHandeler(event, trigger, player) {
                        _status.iceTongHe_discardPile.removeArray(event.cards);
                        get.info('icetonghe_record').update();
                    },
                });
            }
            if (!_status.iceTongHe_cardPile) {
                get.info('icetonghe_record').initPile();
            }
        },
        async onremove(player, skill) {

        },
        trigger: {
            player: ["drawBegin"],
            global: ["gameDrawBegin", "replaceHandcardsBegin"],
        },
        lastDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced: true,
        filter(event, player) {
            if(!player.storage.icetonghe) return false;
            if (event.name == "draw") {
                return event.num > 0;
            }
            return true;
        },
        async content(event, trigger, player) {
            if (trigger.name == "draw") {
                trigger.set("otherGetCards", lib.skill.icetonghe_record.getCards);
            } else {
                if (!trigger.otherPile) {
                    trigger.set("otherPile", {});
                }
                //第一个元素放获得牌相关的，第二个放弃置牌相关的
                trigger.otherPile[player.playerid] = {
                    getCards: lib.skill.icetonghe_record.getCards,
                    discard: lib.skill.icetonghe_record.discard,
                };
            }
        },
        initPile(nocardpile) {
            if (nocardpile) {
                game.broadcastAll(() => {
                    _status.iceTongHe_cardPile ??= [];
                    _status.iceTongHe_discardPile ??= [];
                });
            } else {
                game.broadcastAll((extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin) => {
                    const cards = [];
                    const list = lib?.card?.list;
                    if(list && Array.isArray(list) && list.length) {
                        const newList = extFunction.fyShuffle(list);
                        for(const item of newList) {
                            const suit = item[0] || undefined;
                            const number = item[1] || undefined;
                            const name = item[2] || undefined;
                            const nature = item[3] || undefined;
                            if(name && typeof name === 'string') {
                                /**@type {Card} card */
                                const card = game.createCard2(name, suit, number, nature);
                                if(!card.storage.isIceTonghe) card.storage.isIceTonghe = true;
                                card.destroyed = (card, position, player, event) => {
                                    if (card.storage.isIceTonghe) {
                                        if (position == "discardPile") {
                                            game.cardsGotoSpecial(card, "toIceTongHe_discardPile");
                                        } else if (position == "cardPile") {
                                            game.cardsGotoSpecial(card, "toIceTongHe_cardPile");
                                        } else if (position == "special") {
                                            if(event && get.itemtype(event) === "event") {
                                                if(!event.toIceTongHe_cardPile && !event.toIceTongHe_discardPile) {//不是进入〖统合〗牌堆/弃牌堆
                                                    const cardPile = _status.iceTongHe_cardPile, discardPile = _status.iceTongHe_discardPile;
                                                    if(cardPile && cardPile.includes(card)) cardPile.remove(card);
                                                    if(discardPile && discardPile.includes(card)) discardPile.remove(card);
                                                    get.info('icetonghe_record').update();
                                                }
                                            }
                                        }
                                    }
                                    return false;
                                };
                                cards.push(card);
                            }
                        }
                    }
                    _status.iceTongHe_cardPile ??= cards;
                    _status.iceTongHe_discardPile ??= [];
                    game.cardsGotoSpecial(cards, "toIceTongHe_cardPile");
                }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin);
            }
            get.info('icetonghe_record').update();
        },
        update() {
            game.broadcast((cardPile, discardPile) => {
                _status.iceTongHe_cardPile = cardPile;
                _status.iceTongHe_discardPile = discardPile;
            }, _status.iceTongHe_cardPile, _status.iceTongHe_discardPile);
            game.filterPlayer(target => target.hasSkill("icetonghe_record")).forEach(target => target.markSkill("icetonghe_record"));
        },
        washCard() {
            let next = game.createEvent("iceTongHe_washCard");
            if (!_status.iceTongHe_cardPile || !_status.iceTongHe_discardPile) {
                get.info('icetonghe_record').initPile(true);
            }
            next.iceTongHe_cardPile = _status.iceTongHe_cardPile;
            next.iceTongHe_discardPile = _status.iceTongHe_discardPile;
            next.setContent(async function(event, trigger, player) {
                game.broadcastAll((extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin) => {
                    if(_status.iceTongHe_cardPile.length || _status.iceTongHe_discardPile.length) {
                        const logP = setColor("〖统合〗牌堆/弃牌堆，开始洗牌。");
                        game.log(logP);
                        event.trigger("washCard");
                        const cards = _status.iceTongHe_cardPile.concat(_status.iceTongHe_discardPile);
                        const newCards = extFunction.fyShuffle(cards);
                        _status.iceTongHe_discardPile = [];
                        _status.iceTongHe_cardPile = newCards;
                        game.cardsGotoSpecial(newCards, "toIceTongHe_cardPile");
                    } else {
                        _status.iceTongHe_discardPile = [];
                        _status.iceTongHe_cardPile = [];
                        if(get.info('icehaozheng').checkGameOver()) {
                            const logP = setColor("默认牌堆/弃牌堆、〖统合〗牌堆/弃牌堆，无牌可用。");
                            game.over(logP);
                        }
                    }
                    get.info('icetonghe_record').update();
                }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin);
            });
            return next;
        },
        /**@param {number} num @param {boolean} bottom */
		getCards(num, bottom = false) {
			if (typeof num != "number") num = 1;
			if (num <= 0) return [];
            const list = [];
            while (num > 0) {
                if (!_status.iceTongHe_cardPile.length) {
                    get.info('icetonghe_record').washCard();
                }
                if (!_status.iceTongHe_cardPile.length) {
                    break;
                }
                const cardx = bottom ? _status.iceTongHe_cardPile.pop() : _status.iceTongHe_cardPile.shift();
				if (!cardx || get.itemtype(cardx) !== "card") {
					break;
				}
                cardx.original = "s";
                list.push(cardx);
                num--;
            }
            if (list.length) {
                get.info('icetonghe_record').update();
            }
            if (num > 0) {
                if(bottom) {
                    list.addArray(get.bottomCards(num, true));
                } else {
                    list.addArray(get.cards(num, true));
                }
            }
            if(get.info('icehaozheng').checkGameOver()) {
                const logP = setColor("默认牌堆/弃牌堆、〖统合〗牌堆/弃牌堆，无牌可用。");
                game.over(logP);
                return [];
            }
            game.updateRoundNumber();
            return list;
        },
        /**@param {Card} card @param {boolean} noinsert */
        discard(card, noinsert) {
            if (!card.storage.isIceTonghe) {
                card.discard(false);
                return;
            }
            if (noinsert) {
                game.cardsGotoSpecial(card, "toIceTongHe_discardPile");
            } else {
                ui.special.appendChild(card);
                _status.iceTongHe_cardPile.splice(get.rand(0, _status.iceTongHe_cardPile.length - 1), 0, card);
                get.info('icetonghe_record').update();
            }
        },
        "_priority": -1314,
    },
    //OL界曹金玉
    thunderchunhui: {
        audio: "ext:银竹离火/audio/character/skill:2",
        async init(player, skill) {
            if(!player.storage.thunderchunhui) player.storage.thunderchunhui = { one: 'red', two: 'black',};
        },
        
        async onremove(player, skill) {
            delete player.storage.thunderchunhui;
        },
        trigger: {
            global: ["useCardAfter"],
        },
        global: [ "thunderchunhui_useCardAI" ],
        forced: true,
        filter: function(event, player, name) {
            if(!player.storage.thunderchunhui) return false;
            const setColors = ["red", "black"];
            const nowcolor = get.color(event.card, event.player);
            if (!setColors.includes(nowcolor)) return false;
            const evts = event.player.getRoundHistory("useCard", evt => {
                if(evt.player === event.player) {
                    return get.color(evt.card, evt.player) === nowcolor;
                }
                return false;
            });
            const {one, two} = player.storage.thunderchunhui;
            if(nowcolor === one) {
                return evts.length === 1 && player.isDamaged();//再说，先这样
            } else if(nowcolor === two) {
                return evts.length === 1;
            } else {
                return false;
            }
        },
        async content(event, trigger, player) {
            const {one, two} = player.storage.thunderchunhui;
            const color = get.color(trigger.card, trigger.player);
            if (color === one) {
                await player.recover();
            } else if (color === two) {
                await player.draw();
            }
        },
        subSkill: {
            useCardAI: {
                mod: {
                    aiOrder:function (player, card, num) {
                        const olcaojinyus = game.players.filter(o => o.isIn() && o.hasSkill("thunderchunhui"));
                        if(olcaojinyus.length === 0) return num;
                        const cards = player.getCards("hes");
                        if (cards.length === 0 || !cards.includes(card)) return num;
                        const color = get.color(card, player);
                        const setColors = ["red", "black"];
                        if (!setColors.includes(color)) return num;
                        let colorMap = {red: 0, black: 0};
                        const boolfunc = (color) => {
                            const evts = player.getRoundHistory("useCard", evt => {
                                if(evt.player === player) {
                                    return get.color(evt.card, evt.player) === color;
                                }
                                return false;
                            });
                            return evts.length === 0;
                        };
                        for(const olcaojinyu of olcaojinyus) {
                            const att = get.attitude(player, olcaojinyu);
                            const {one, two} = olcaojinyu.storage.thunderchunhui;
                            if(att >= 2) {
                                if(olcaojinyu.isDamaged() && boolfunc(one)) colorMap[one]++;
                                if(boolfunc(two)) colorMap[two]++;
                            } else {
                                if(olcaojinyu.isDamaged() && boolfunc(one)) colorMap[one]--;
                                if(boolfunc(two)) colorMap[two]--;
                            }
                        }
                        for(const color in colorMap) {
                            if(get.color(card, player) === color) {
                                const coef = colorMap[color] > 0 ? 1.15 : (colorMap[color] === 0 ? 1 : 0.95);
                                return num * coef;
                            }
                        }
                        return num;
                    },
                },
                ai:{
                    effect: {
                        player: function (card, player, target) {
                            if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                            if (get.tag(card, 'damage') && get.attitude(player, target) >= 2) return;
                            const olcaojinyus = game.players.filter(o => o.isIn() && o.hasSkill("thunderchunhui"));
                            if(olcaojinyus.length === 0) return;
                            let colorMap = {red: 0, black: 0};
                            const boolfunc = (color) => {
                                const evts = player.getRoundHistory("useCard", evt => {
                                    if(evt.player === player) {
                                        return get.color(evt.card, evt.player) === color;
                                    }
                                    return false;
                                });
                                return evts.length === 0;
                            };
                            for(const olcaojinyu of olcaojinyus) {
                                const att = get.attitude(player, olcaojinyu);
                                const {one, two} = olcaojinyu.storage.thunderchunhui;
                                if(att >= 2) {
                                    if(olcaojinyu.isDamaged() && boolfunc(one)) colorMap[one]++;
                                    if(boolfunc(two)) colorMap[two]++;
                                } else {
                                    if(olcaojinyu.isDamaged() && boolfunc(one)) colorMap[one]--;
                                    if(boolfunc(two)) colorMap[two]--;
                                }
                            }
                            for(const color in colorMap) {
                                if(get.color(card, player) === color) {
                                    const coef = colorMap[color] > 0 ? 1 : (colorMap[color] === 0 ? 0 : - 0.5);
                                    return [1, coef];
                                }
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "thunderchunhui",
                "_priority": -25,
            },
        },
        "_priority": 0,
    },
    thunderxiasheng: {
        audio: "ext:银竹离火/audio/character/skill:2",
        
        async init(player, skill) {
            if(!player.storage.thunderxiasheng) player.storage.thunderxiasheng = { one: 'red', two: 'black',};
        },
        
        async onremove(player, skill) {
            delete player.storage.thunderxiasheng;
        },
        trigger: {
            player: ["phaseZhunbeiBegin",'damageEnd'],
        },
        filter: function(event, player, name) {
            if(!player.storage.thunderxiasheng) return false;
            const targets = game.players.filter(o => o.isIn() && o.getCards('he').length > 0);
            if(targets.length === 0) return false;
            if(name && typeof name === 'string') {
                if(name === 'phaseZhunbeiBegin') {
                    return true;
                } else if(name === 'damageEnd') {
                    if(!event.source) return false;
                    return event.num > 0;
                }
            }
            return false;
        },
        async cost(event, trigger, player) {
            const targets = game.players.filter(o => o.isIn() && o.getCards('he').length > 0);
            const {one, two} = player.storage.thunderxiasheng;
            const color1 = get.translation(one), color2 = get.translation(two);
            const prompt1 = "〖夏晟〗：是否令一名角色交给你一张牌？";
            const prompt2 = "若此牌为" + color2 + "，本轮你与其下一次使用" + color1 + "牌时，你可为此牌增加或减少一个目标（至多减至1）。";
            const prompt = prompt1 + prompt2;
            const Targetresult = await player.chooseTarget(prompt,1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', (target) => {
                /**@param {Player} target --- 是否选择友方的判断*/
                const getValueCards = (target) => {
                    if(get.attitude(player, target) < 2) return false;
                    if(target.hasSkill("thunderxiasheng_useCard")) return false;
                    const oneCards = target.getCards('hes').filter(card => get.color(card, target) === one);
                    const twoCards = target.getCards('hes').filter(card => get.color(card, target) === two);
                    const maxCardsNum = Math.max(...game.players.filter(o => get.attitude(player, o) < 2).map(o => o.getCards('hes').length));
                    const bool1 = target.getCards('hes').length > maxCardsNum;
                    const bool2 = target.getCards('hes').length > Math.max(target.maxHp, 3);
                    const mode = get.mode();
                    const inPhase = _status.currentPhase === target;
                    if(mode === "identity") {
                        if(target === player) {
                            const useValueCards = oneCards.filter((card) => get.color(card, target) === one && target.getUseValue(card) > 0);
                            return inPhase ? (useValueCards.length > 0 && twoCards.length > 0) : false;
                        } else {
                            return inPhase ? (bool1 === true && bool2 === true) : false;
                        }
                    } else {//不考虑那些了，非身份场均透视！
                        const useValueCards = oneCards.filter((card) => get.color(card, target) === one && target.getUseValue(card) > 0);
                        if(useValueCards.length > 0) {
                            if(target === player) {
                                return inPhase ? twoCards.length > 0 : false;
                            } else {
                                return inPhase ? (useValueCards.length > 1 && twoCards.length > 0) : (bool1 === true && bool2 === true);
                            }
                        } else {
                            return false;
                        }
                    }
                };
                const getValueTatgets = () => {
                    const friends = targets.filter(item => get.attitude(player, item) >= 2);
                    const values = friends.filter(item => getValueCards(item)).sort((a, b) => {
                        const a_hs = a.getCards('hs').length, b_hs = b.getCards('hs').length;
                        const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                        if (a_hs !== b_hs) return b_hs - a_hs;
                        if (a_es !== b_es) return b_es - a_es;
                        return b.hp - a.hp;
                    }).slice(0, 1);
                    const enemies = targets.filter(item => !friends.includes(item)).sort((a, b) => {
                        const a_hs = a.getCards('hs').length, b_hs = b.getCards('hs').length;
                        const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                        if (a_hs !== b_hs) return a_hs - b_hs;
                        if (a_es !== b_es) return a_es - b_es;
                        return a.hp - b.hp;
                    }).slice(0, 1);//先就这样：恶心 状态不好的敌方角色！
                    if(values.length > 0) return values;
                    if(enemies.length > 0) return enemies;
                    return [];
                };
                if(getValueTatgets().includes(target)) return 1;
                else return 0;
            }).forResult();
            if(Targetresult.bool) {
                /**@type {Player} */
                const target = Targetresult.targets[0];
                const result = await target.chooseCard("he", 1, true, `请选择交给${get.translation(player)}一张牌`).set('ai', (card) => {
                    const getValueCards = () => {
                        const allCards = target.getCards('he');
                        const targetCards = allCards.filter(card => get.color(card, target) === two).sort((a,b) => {
                            return get.value(a, target) - get.value(b, target);
                        });
                        const otherCards = allCards.filter(card => !targetCards.includes(card)).sort((a,b) => {
                            return get.value(a, target) - get.value(b, target);
                        });
                        if(get.attitude(target, player) >= 2) {
                            return targetCards.concat(otherCards).slice(0, 1);
                        } else {
                            //上帝角度，优化对立方决策。
                            const values = otherCards.concat(targetCards).slice(0, 1);
                            if(get.value(values[0], target) >= get.value({name: "tao"}, target)) {
                                return allCards.sort((a,b) => get.value(a, target) - get.value(b, target)).slice(0, 1);
                            } else {
                                return values;
                            }
                        }
                    };
                    if(getValueCards().includes(card)) return 1;
                    else return 0;
                }).forResult();
                if (result.bool) {
                    const cards = result.cards;
                    const map = { cards: cards, target: target, color: get.color(cards[0], target) };
                    event.result = { 
                        bool: true, 
                        targets: [target],//log日志
                        cost_data: map, 
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const {one, two} = player.storage.thunderxiasheng;
            const {cards, target, color} = event.cost_data;
            if (cards && Array.isArray(cards) && cards.length > 0) {
                await target.give(cards, player);
                const setColors = ["red", "black"];
                if(setColors.includes(color)) {
                    if (color === two) {
                        if(!player.storage.thunderxiasheng_useCard) player.storage.thunderxiasheng_useCard = {};
                        if(!Object.keys(player.storage.thunderxiasheng_useCard).includes(player.playerid)) {
                            player.storage.thunderxiasheng_useCard[player.playerid] = true;
                        } else {
                            player.markSkill('thunderxiasheng_useCard');
                        }
                        if(!target.storage.thunderxiasheng_useCard) target.storage.thunderxiasheng_useCard = {};
                        if(!Object.keys(target.storage.thunderxiasheng_useCard).includes(player.playerid)) {
                            target.storage.thunderxiasheng_useCard[player.playerid] = true;
                        } else {
                            target.markSkill('thunderxiasheng_useCard');
                        }
                        if(!player.hasSkill('thunderxiasheng_useCard',null,null,false)) {
                            await player.addTempSkill('thunderxiasheng_useCard', {global: "roundStart"});
                        }
                        if(!target.hasSkill('thunderxiasheng_useCard',null,null,false)) {
                            await target.addTempSkill('thunderxiasheng_useCard', {global: "roundStart"});
                        }
                    }
                }
            }
        },
        subSkill: {
            useCard: {
                async init(player, skill) {
                    if(!player.storage.thunderxiasheng_useCard) player.storage.thunderxiasheng_useCard = {};
                    player.markSkill('thunderxiasheng_useCard');
                },
                async onremove(player, skill) {
                    player.unmarkSkill('thunderxiasheng_useCard');
                    delete player.storage.thunderxiasheng_useCard;
                },
                mod: {
                    aiOrder:function (player, card, num) {
                        if(!player.storage.thunderxiasheng_useCard) return num;
                        const cards = player.getCards("hs");
                        if (cards.length === 0 || !cards.includes(card)) return num;
                        const color = get.color(card, player);
                        const setColors = ["red", "black"];
                        if (!setColors.includes(color)) return num;
                        const cardinfo = get.info(card, false);
                        if (cardinfo.allowMultiple === false) return num;
                        if (cardinfo.multitarget === false) return num;
                        let colorMap = {red: 0, black: 0};
                        for(const id in player.storage.thunderxiasheng_useCard) {
                            /**@type {Player} */
                            const olcaojinyu = game.players.find(o => o.playerid === id && o.isIn() && o.hasSkill('thunderxiasheng'));
                            if(olcaojinyu) {
                                const {one, two} = olcaojinyu.storage.thunderxiasheng;
                                if(player.storage.thunderxiasheng_useCard[id] === true) {
                                    const att = get.attitude(player, olcaojinyu);
                                    if(att >= 2) {
                                        colorMap[one]++;
                                    } else {
                                        colorMap[one]--;
                                    }
                                }
                            }
                        }
                        for(const color in colorMap) {
                            if(get.color(card, player) === color) {
                                const coef = colorMap[color] > 0 ? 1.25 : (colorMap[color] === 0 ? 1 : 0.95);
                                return num * coef;
                            }
                        }
                        return num;
                    },
                },
                mark: true,
                marktext: "晟",
                intro: {
                    name:"夏晟",
                    onunmark: true,
                    content: function (storage, player) {
                        const start = "夏晟：";
                        const strLists = [];
                        const map = player.storage.thunderxiasheng_useCard || {};
                        if(map) {
                            for(const id in map) {
                                /**@type {Player} */
                                const olcaojinyu = game.players.find(o => o.playerid === id && o.isIn() && o.hasSkill('thunderxiasheng'));
                                if(olcaojinyu) {
                                    const {one, two} = olcaojinyu.storage.thunderxiasheng;
                                    const color1 = get.translation(one), color2 = get.translation(two);
                                    const target = olcaojinyu === player ? "你" : get.translation(olcaojinyu);
                                    if(player.storage.thunderxiasheng_useCard[id] === true) {
                                        const str = "本轮你下一次使用" + color1 + "牌时，" + target + "可为此牌增加或减少一个目标（至多减至1）";
                                        strLists.push(str);
                                    }
                                }
                            }
                        }
                        return strLists.length > 0 ? start + strLists.join("；") + "。" : start + "已使用或无效果。";
                    },
                },
                trigger: {
                    player: ["useCard"],
                },
                charlotte: true,
                popup: false,
                filter: function(event, player) {
                    if(!player.storage.thunderxiasheng_useCard) return false;
                    const color = get.color(event.card, player);
                    const setColors = ["red", "black"];
                    if (!setColors.includes(color)) return false;
                    for(const id in player.storage.thunderxiasheng_useCard) {
                        /**@type {Player} */
                        const olcaojinyu = game.players.find(o => o.playerid === id && o.isIn() && o.hasSkill('thunderxiasheng'));
                        if(olcaojinyu) {
                            const {one, two} = olcaojinyu.storage.thunderxiasheng;
                            return color === one && player.storage.thunderxiasheng_useCard[id] === true;
                        }
                    }
                    return false;
                },
                async cost(event, trigger, player) {
                    const map = {bool: false, choice: { add: [], reduce: [] }, thunderxiasheng: {}};
                    const color = get.color(trigger.card, player);
                    let skillTargets = trigger.targets.slice();//复制一份，避免修改原数组
                    for(const id in player.storage.thunderxiasheng_useCard) {
                        /**@type {Player} */
                        const olcaojinyu = game.players.find(o => o.playerid === id && o.isIn() && o.hasSkill('thunderxiasheng'));
                        if(olcaojinyu) {
                            const {one, two} = olcaojinyu.storage.thunderxiasheng;
                            if(color === one) {
                                player.storage.thunderxiasheng_useCard[id] = false;
                                player.markSkill('thunderxiasheng_useCard');
                                const goon = () => {
                                    const cardinfo = get.info(trigger.card, false);
                                    if (cardinfo.allowMultiple === false) return false;
                                    if (cardinfo.multitarget === false) return false;
                                    const targets = trigger.targets;
                                    if (targets.length > 1) return true;
                                    const addTargets = game.players.filter(o => !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o));
                                    if (addTargets.length > 0) return true;
                                    return false;
                                };
                                if(!goon()) continue;
                                const addTargets = game.players.filter(o => !skillTargets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o));
                                let text1, text2;
                                text1 = addTargets.length > 0 ? "〖选项①〗：为" + get.translation(trigger.card) + "增加一个目标。" : "〖选项①〗：无此选项。";
                                text2 = skillTargets.length > 1 ? "〖选项②〗：为" + get.translation(trigger.card) + "减少一个目标。" : "〖选项②〗：无此选项。";
                                const list = [text1, text2];
                                const prompt = "〖夏晟〗：请选择一个选项执行之：";                      
                                const chooseButton = await olcaojinyu.chooseButton([prompt,
                                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                                ]).set("filterButton", (button) => {
                                    if (button.link === 0) {
                                        return addTargets.length > 0;
                                    } else if (button.link === 1) {
                                        return skillTargets.length > 1;
                                    }
                                }).set("selectButton", 1).set("ai", (button) => {
                                    function getlinks () {
                                        let links = [];
                                        if (addTargets.length > 0) links.push(0);
                                        if (skillTargets.length > 1) links.push(1);
                                        return links;
                                    }
                                    function getValueLinks() {
                                        const links = getlinks();
                                        if(links.length === 0) return -1;
                                        if(links.length === 1) {
                                            if(links.includes(0)) {
                                                const getValueTS = addTargets.filter(o => get.effect(o, trigger.card, olcaojinyu, olcaojinyu) > 0);
                                                if(getValueTS.length > 0) return 0;
                                            } else {
                                                const getValueTS = skillTargets.filter(o => get.effect(o, trigger.card, olcaojinyu, olcaojinyu) <= 0);
                                                if(getValueTS.length > 0) return 1;
                                            }
                                            return -1;
                                        } else {
                                            const addValueTS = addTargets.filter(o => get.effect(o, trigger.card, olcaojinyu, olcaojinyu) > 0);
                                            const reduceValueTS = skillTargets.filter(o => get.effect(o, trigger.card, olcaojinyu, olcaojinyu) <= 0);
                                            if(reduceValueTS.length > 0 && get.effect(olcaojinyu, trigger.card, olcaojinyu, olcaojinyu) <= 0) return 1;//优先保队友。
                                            if(addValueTS.length > 0 && get.effect(olcaojinyu, trigger.card, olcaojinyu, olcaojinyu) > 0) return 0;
                                            if(addValueTS.length > 0) return 0;
                                            if(reduceValueTS.length > 0) return 1;
                                            return -1;
                                        }
                                    }
                                    if (getValueLinks() === -1) return false;
                                    return button.link === getValueLinks();
                                }).forResult();
                                if (chooseButton.bool) {
                                    const choices = chooseButton.links;
                                    map.bool = true;
                                    const skillprompt = "〖夏晟〗：请为"+ get.translation(trigger.card) + (choices.includes(0) ? "增加一个目标。" : "减少一个目标。");
                                    const chooseTargets = choices.includes(0) ? addTargets : skillTargets;
                                    const result = await olcaojinyu.chooseTarget(skillprompt, (card, player, target) => {
                                        return chooseTargets.includes(target);
                                    }).set("ai", (o) => {
                                        return choices.includes(0) ? get.effect(o, trigger.card, olcaojinyu, olcaojinyu) > 0 : get.effect(o, trigger.card, olcaojinyu, olcaojinyu) <= 0;
                                    }).set('forced', true).forResult();
                                    if (result.bool) {
                                        const choosedTarget = result.targets[0];
                                        if (choices.includes(0)) {
                                            if(!map.choice.add.includes(choosedTarget)) {
                                                map.choice.add.push(choosedTarget);
                                                if(!skillTargets.includes(choosedTarget)) {
                                                    //虚拟更新卡牌目标增加，为下个曹金玉提供选择。
                                                    skillTargets.push(choosedTarget);
                                                }
                                                const id = olcaojinyu.playerid;
                                                if(!map.thunderxiasheng[id]) map.thunderxiasheng[id] = {add: [], reduce: []};
                                                if(!map.thunderxiasheng[id].add.includes(choosedTarget)) map.thunderxiasheng[id].add.push(choosedTarget);
                                                if(map.choice.reduce.includes(choosedTarget)) {
                                                    map.choice.reduce.splice(map.choice.reduce.indexOf(choosedTarget), 1);
                                                }
                                            }
                                        } else {
                                            if(!map.choice.reduce.includes(choosedTarget)) {
                                                map.choice.reduce.push(choosedTarget);
                                                if(skillTargets.includes(choosedTarget)) {
                                                    //虚拟更新卡牌目标减少，为下个曹金玉提供选择。
                                                    skillTargets.splice(skillTargets.indexOf(choosedTarget), 1);
                                                }
                                                const id = olcaojinyu.playerid;
                                                if(!map.thunderxiasheng[id]) map.thunderxiasheng[id] = {add: [], reduce: []};
                                                if(!map.thunderxiasheng[id].reduce.includes(choosedTarget)) map.thunderxiasheng[id].reduce.push(choosedTarget);
                                                if(map.choice.add.includes(choosedTarget)) {
                                                    map.choice.add.splice(map.choice.add.indexOf(choosedTarget), 1);
                                                }
                                            }
                                        }
                                    }
                                } else {
                                    continue;
                                }
                            }
                        }
                    }
                    if(map.bool === true) {
                        event.result = { 
                            bool: true, 
                            cost_data: map, 
                        };
                    }
                },
                async content(event, trigger, player) { 
                    const {choice, thunderxiasheng} = event.cost_data;
                    if(thunderxiasheng && typeof thunderxiasheng === 'object') {
                        for(const id in thunderxiasheng) {
                            /** @type {Player} */
                            const olcaojinyu = game.players.find(o => o.playerid === id);
                            if(olcaojinyu && get.itemtype(olcaojinyu) === "player") {
                                const {add, reduce} = thunderxiasheng[id];
                                if(add && Array.isArray(add) && add.length > 0) { 
                                    const target = add[0];
                                    olcaojinyu.logSkill("thunderxiasheng", target, 'thunder');
                                    game.log(olcaojinyu, "为", get.translation(trigger.card) + "增加了一个目标：", target, "。");
                                } else if(reduce && Array.isArray(reduce) && reduce.length > 0) {
                                    const target = reduce[0];
                                    olcaojinyu.logSkill("thunderxiasheng", target, 'fire');
                                    game.log(olcaojinyu, "为", get.translation(trigger.card) + "减少一个目标：", target, "。");
                                }
                            }
                        }
                    };
                    if(choice && typeof choice === 'object') {
                        const {add, reduce} = choice;
                        if(add && Array.isArray(add) && add.length > 0) {
                            for(const target of add) {
                                if(!trigger.targets.includes(target)) trigger.targets.push(target);
                            }
                        }
                        if(reduce && Array.isArray(reduce) && reduce.length > 0) {
                            for(const target of reduce) {
                                if(trigger.targets.includes(target)) trigger.targets.splice(trigger.targets.indexOf(target), 1);
                            }
                        }
                        const fanyi = trigger.targets.map(o => get.translation(o)).join("、");
                        game.log(player, "使用", get.translation(trigger.card), "的最终目标结果修改为：", fanyi , "。");
                    };
                },
                ai:{
                    effect: {
                        player: function (card, player, target) {
                            if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                            if (get.tag(card, 'damage') && get.attitude(player, target) >= 2) return;
                            if(!player.storage.thunderxiasheng_useCard) return;
                            const color = get.color(card, player);
                            const setColors = ["red", "black"];
                            if (!setColors.includes(color)) return;
                            const cardinfo = get.info(card, false);
                            if (cardinfo.allowMultiple === false) return;
                            if (cardinfo.multitarget === false) return;
                            let colorMap = {red: 0, black: 0};
                            for(const id in player.storage.thunderxiasheng_useCard) {
                                /**@type {Player} */
                                const olcaojinyu = game.players.find(o => o.playerid === id && o.isIn() && o.hasSkill('thunderxiasheng'));
                                if(olcaojinyu) {
                                    const {one, two} = olcaojinyu.storage.thunderxiasheng;
                                    if(player.storage.thunderxiasheng_useCard[id] === true) {
                                        const att = get.attitude(player, olcaojinyu);
                                        if(att >= 2) {
                                            colorMap[one]++;
                                        } else {
                                            colorMap[one]--;
                                        }
                                    }
                                }
                            }
                            for(const color in colorMap) {
                                if(get.color(card, player) === color) {
                                    const coef = colorMap[color] > 0 ? 1.5 : (colorMap[color] === 0 ? 0 : - 0.5);
                                    return [1, coef];
                                }
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "thunderxiasheng",
                "_priority": -25,
            },
        },
        "_priority": 0,
    },
    thunderqiumu: {
        audio: "ext:银竹离火/audio/character/skill:2",
        
        async init(player, skill) {
            if(!player.storage.thunderqiumu) player.storage.thunderqiumu = { one: 'red', two: 'black',};
        },
        
        async onremove(player, skill) {
            delete player.storage.thunderqiumu;
        },
        trigger: {
            player: ["dyingAfter"],
        },
        forced: true,
        filter: function(event, player, name) {
            if(!player.storage.thunderqiumu) return false;
            const {one, two} = player.storage.thunderqiumu;
            return player.isAlive() && player.getCards('he').filter((card) => {
                return get.color(card) === one && player.canRecast(card);
            }).length > 0;
        },
        async content(event, trigger, player) {
            const {one, two} = player.storage.thunderqiumu;
            const cards = player.getCards('he').filter((card) => {
                return get.color(card) === one && player.canRecast(card);
            });
            await player.recast(cards);
            const skills = ['thunderchunhui', 'thunderxiasheng', 'thunderqiumu'];
            for(const skill of skills) {
                if(player.hasSkill(skill,null,null,false)) {
                    const {one, two} = player.storage[skill];
                    player.storage[skill] = { one: two, two: one,};
                }
            }
        },
        "_priority": 0,
    },
    //武吕蒙
    waterjuxian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            ignoredHandcard: function(card, player) {
                if (card.hasGaintag("waterjuxian")) return true;
            },
            cardDiscardable: function(card, player, name) {
                if (card.hasGaintag("waterjuxian")) return false;
            },
        },
        trigger: {
            player: ["useCardToPlayered"],
            global: ["phaseAfter"],
        },
        forced: true,
        async init(player, skill) {
            if (!player.getJuxianCards) player.getJuxianCards = function() {
                const piles = ["cardPile"];
                let gainCards = [];
                for (const pile of piles) {
                    const cards = ui[pile].childNodes;
                    for (const card of cards) {
                        const number = get.number(card);
                        if (number === 6) {
                            if (!gainCards.includes(card)) gainCards.push(card);
                            if (gainCards.length > 0) break;
                        }
                    }
                    if (gainCards.length > 0) break;
                }
                return gainCards;
            };
        },
        filter: function(event, player, name) {
            if (name == "useCardToPlayered") {
                return event.targets && event.targets.length == 1;
            } else if (name == "phaseAfter") {
                player.removeGaintag("waterjuxian");
                return;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time !== "useCardToPlayered") return;
            const cards = player.getJuxianCards();
            if (cards && cards.length > 0) {
                await player.gain(cards, "gain2");
                player.addGaintag(cards, "waterjuxian");
            } else {
                const drawResult = await player.draw().forResult();
                if(drawResult.bool) {
                    player.addGaintag(drawResult.cards, "waterjuxian");
                }
            }
        },
        ai:{
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
        },
        "_priority": 0,
    },
    watershiji: {
        audio: "ext:银竹离火/audio/character/skill:4",
        mod: {
            cardUsable: function (card, player, num) {
                if (card.watershiji) return Infinity;
            },
            aiValue: function(player, card, num) {
                const number = get.number(card, player);
                if(!number) return num;
                if (number !== 6) return num;
                const color = get.color(card, player);
                let Vcard;
                switch (color) {
                    case "red": Vcard = { name: "sha", nature: "fire", isCard: true, watershiji: true }; break;
                    case "black": Vcard = { name: "sha", nature: "thunder", isCard: true, watershiji: true }; break;
                    default: return num;
                }
                return Math.max(num, get.value(Vcard, player));
            },
            aiUseful: function() {
                return lib.skill.watershiji.mod.aiValue.apply(this, arguments);
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        usable:2,
        unique: true,
        locked: false,
        filter: function (event, player, name) {
            const cards = player.getCards("hes").filter(card => get.number(card) === 6);
            if (cards.length === 0) return false;
            const shalist = [
                { name: "sha", nature: "thunder", isCard: true, watershiji: true },
                { name: "sha", nature: "fire", isCard: true, watershiji: true }
            ];
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            return shalist.some(Vard => filter(get.autoViewAs(Vard, "unsure"), player, event));
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const number = get.number(card, player);
            if (number !== 6) return false;
            const shalist = [
                { name: "sha", nature: "thunder", isCard: true, watershiji: true },
                { name: "sha", nature: "fire", isCard: true, watershiji: true }
            ];
            return shalist.some(Vard => filter(get.autoViewAs(Vard, "unsure"), player, event));
        },
        viewAs: function (cards, player) {
            const viewTypeMap = {
                red: { name: "sha", nature: "fire" },
                black: { name: "sha", nature: "thunder" },
            };
            if (cards.length) {
                if (get.number(cards[0], player) === 6) {
                    const color = get.color(cards[0]);
                    const type = viewTypeMap[color];
                    if (type) {
                        return { ...type, isCard: true, watershiji: true };
                    }
                }
            }
            return null;
        },
        position: "hes",
        selectCard: 1,
        complexCard: true,
        check: function (card) {
            const player = _status.event.player;
            return get.value(card, player) < compareValue(player, 'tao');
        },
        precontent: async function (event, trigger, player) {
            const evt = _status.event;
            evt.getParent().addCount = false;//不计入次数限制
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        hiddenCard: function (player, name) {
            const cards = player.getCards("hes").filter(card => get.number(card) === 6);
            if (name == "sha") return cards.length > 0;
        },
        ai:{
            unequip_ai: true,
            respondSha: true,
            skillTagFilter: function (player, tag) {
                if (tag == 'respondSha') {
                    const cards = player.getCards("hes").filter(card => get.number(card) === 6);
                    if (!cards || cards.length === 0) return false;
                    return true;
                } else if (tag == 'unequip_ai') {
                    return true;
                }
            },
            order: function (item, player) {
                let order = 0;
                if (player && _status.event.type == "phase") {
                    const cards = player.getCards("hes").filter(card => get.number(card) === 6);
                    if (!cards || cards.length === 0) return order;
                    const sortCard = cards.sort((a,b) => get.value(a, player) - get.value(b, player));
                    if (get.value(sortCard[0], player) >= compareValue(player, 'tao')) return order;
                    const Vardlist = [
                        { name: "sha", nature: "thunder", isCard: true, watershiji:true },
                        { name: "sha", nature: "fire", isCard: true, watershiji:true },
                    ];
                    let canUselist = [];
                    for (const Vcard of Vardlist) {
                        if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0) {
                            canUselist.push(Vcard);
                        }
                    }
                    let ordernumlist = [];
                    for (let Vcard of canUselist) {
                        const Vorder = get.order(Vcard);
                        if (Vorder && Vorder > order && !ordernumlist.includes(Vorder)) {
                            ordernumlist.push(Vorder);
                        }
                    }
                    if (!ordernumlist || ordernumlist.length == 0) return order;
                    const maxVorder = Math.max(...ordernumlist) + 1.5;
                    return maxVorder;
                }
                return order;
            },
        },
        group: ["watershiji_viewAs"],
        subSkill: {
            viewAs: {
                audio: "watershiji",
                mod: {
                    targetInRange: function(card, player, target) {
                        const Vtargets = player.getStorage("watershiji_viewAs");
                        if (Vtargets.includes(target)) return true;
                    },
                },
                mark: true,
                marktext:"<font color= #48D1CC>识计</font>",
                intro:{
                    content: "players",
                    onunmark:true,
                    name:"<font color= #48D1CC>识计</font>",
                },
                trigger: {
                    player: ["useCardAfter","useCardToBefore"]
                },
                locked: false,
                direct:true,
                async init(player, skill) {
                    if (!player.getShijiVcard) player.getShijiVcard = {watershiji_viewAs: false};
                    if (!player.getShijifilter) player.getShijifilter = { cards:[], targets:[] };
                },
                filter: function(event, player, name) {
                    if (name == "useCardAfter") {
                        const number = get.number(event.card)
                        if (!number || number !== 6) return false;
                        const targets = game.filterPlayer(o => o.isAlive());
                        if (targets.length === 0) return false;
                        return targets.some(o => player.canUse(event.card, o,false, true)) && get.type(event.card) !== "equip";
                    } else if (name == "useCardToBefore") {
                        const Vtargets = player.getStorage("watershiji_viewAs");
                        if (!Vtargets || Vtargets.length === 0) return false;
                        const cards = event.cards;
                        if (!cards || cards.length === 0) return false;
                        const targets = event.targets;
                        if (!targets || targets.length === 0) return false;
                        const Vcard = player.getShijiVcard;
                        return Vcard && Vcard.watershiji_viewAs && targets.every(o => Vtargets.includes(o) && player.canUse(Vcard, o,false, true));
                    }
                },
                async content(event, trigger, player) {
                    //"你使用点数为6的非装备牌结算完成后，若你可继续使用此牌指定目标(无距离限制)，则你可摸一张牌，若如此做：下次使用牌指定对应目标时视为使用此牌。",
                    const Time = event.triggername;
                    if (Time === "useCardAfter") {
                        const targets = game.filterPlayer(o => {
                            return o.isAlive() && player.canUse(trigger.card, o, false, true);
                        });
                        if (targets.length === 0) return;
                        const cardname = (get.translation(trigger.card.nature) || "") + get.translation(trigger.card.name);
                        const promptX = cardname + "可指定的目标(无距离限制)有：" + targets.map(o => get.translation(o)).join(",");
                        const prompt = setColor("〖识计〗：" + "<br>" + promptX + "<br>" + "是否摸一张牌，若如此做：下次使用牌指定对这些目标时视为使用" + cardname + "？");
                        const result = await player.chooseBool(prompt).set('ai', function() {
                            const effectTs = targets.filter(target => {
                                const effect = get.effect(target, trigger.card, player, player);
                                return effect && effect > 0;
                            });
                            if (effectTs.length === 0) return false;
                            const cards = player.getCards('hes');
                            if (cards.length === 0) return false;
                            const effectCards = new Set();
                            for (const card of cards) {
                                for(const target of effectTs) {
                                    const effect = get.effect(target, card, player, player);
                                    if (effect && effect > 0 && player.canUse(card, target, false, true)) {
                                        effectCards.add(card);
                                    }
                                }
                            }
                            const effectCardsArray = [...effectCards];
                            return effectCardsArray.length > 0;
                        }).forResult();
                        if (result.bool) {
                            player.logSkill(event.name);
                            const Vcard = {name: get.name(trigger.card), nature: get.nature(trigger.card), isCard: true, watershiji_viewAs: true, watershiji_damage: true,};
                            player.getShijiVcard = Vcard;
                            for(const target of targets) {
                                if(!player.getStorage(event.name).includes(target)) {
                                    player.line(target, 'ice');
                                    player.markAuto(event.name, [target]);
                                }
                            }
                        }
                    } else if (Time === "useCardToBefore") {
                        player.logSkill(event.name,trigger.targets);
                        trigger.cancel();
                        await player.appendChildCards(trigger.cards);
                        const result = await player.viewAsToUse(player.getShijiVcard,trigger.cards, trigger.targets,async function(){
                            player.getShijiVcard = {watershiji_viewAs: false};
                            player.removeStorage('watershiji_viewAs');
                            player.unmarkSkill('watershiji_viewAs');
                        }, true, "nocount", "nodistance");
                    }
                },
            },
        },
    },
    waterzhanxian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #48D1CC>战贤</font>",
        limited: true,
        skillAnimation: "epic",
        animationColor: "thunder",
        async init(player, skill) {
            if (!player.getZhanxianCards) player.getZhanxianCards = function() {
                let PileCards = [];
                const piles = ["cardPile", "discardPile"];
                for (const pile of piles) {
                    if (!ui[pile]) continue;
                    const cards = ui[pile].childNodes;
                    for (const card of cards) {
                        const number = get.number(card);
                        if (number === 6) {
                            if (!PileCards.includes(card)) PileCards.push(card);
                        }
                    }
                }
                const targets = game.filterPlayer(o => {
                    return o.getCards("ej").length > 0;
                });
                let targetCards = [];
                for (const target of targets) {
                    const cards = target.getCards("ej");
                    for (const card of cards) {
                        const number = get.number(card);
                        if (number === 6) {
                            if (!targetCards.includes(card)) targetCards.push(card);
                        }
                    }
                }
                return PileCards.concat(targetCards);
            };
            if (!player.storage.waterzhanxian) player.storage.waterzhanxian === false;
        },
        intro: {
            content: "limited",
            name: "<font color= #48D1CC>战贤·限定技</font>",
        },
        enable: "phaseUse",
        unique:true,
        filter:function (event, player) {
            return !player.storage.waterzhanxian;
        },
        async content(event, trigger, player) {
            player.storage.icejiangxian = true;
            const cards = player.getZhanxianCards();
            if (cards && cards.length > 0) {
                await player.gain(cards, "gain2");
            }   
            player.awakenSkill(event.name);
            player.addTempSkill("waterzhanxian_source");
        },
        ai:{
            order: 15,
            threaten:1.5,
            result: {
                player: function (player, target) {
                    const cards = player.getCards('hes');
                    const Zhanxiancards = player.getZhanxianCards();
                    const cards_set = new Set(cards.concat(Zhanxiancards));
                    const enemies = game.filterPlayer(o => get.attitude(player, o) < 2);
                    let canUseCards = [];
                    for(let card of cards_set) {
                        if (player.hasUseTarget(card) && player.hasValueTarget(card) && player.getUseValue(card) > 0) {
                            canUseCards.push(card);
                        }
                    }
                    if(!canUseCards || canUseCards.length === 0) return 0;
                    const sortcanUseEnemies = enemies.sort((a, b) => {
                        const cardsA = a.getCards('hes');
                        const cardsB = b.getCards('hes');
                        if(cardsA.length !== cardsB.length) return  cardsA.length - cardsB.length;
                        return a.hp - b.hp;
                    });
                    return canUseCards.length > sortcanUseEnemies[0].hp? 1 : 0;
                },
            },
        },
        subSkill: {
            source: {
                trigger:{
                    player: "useCardAfter",
                },
                charlotte: true,
                firstDo: true,
                unique: true,
                direct: true,
                filter: function (event, player) {
                    const card = event.card;
                    const number = get.number(card);
                    return number && number === 6 && !card.watershiji_damage;
                },
                async content(event, trigger, player) {
                    const prompt = "〖战贤〗：是否选择对一名角色造成一点伤害并摸一张牌？";
                    const result = await player.chooseTarget(prompt, 1, function (card, player, target) {
                        const targets = game.filterPlayer();
                        return targets.includes(target);
                    }).set('ai', function (target) {
                        const shouyi = get.damageEffect(target, player, player, "damage");
                        return shouyi && shouyi > 0;
                    }).forResult();
                    if (result.bool) {
                        const target = result.targets[0];
                        player.line(target, 'water');
                        await target.damage(1, "nocard");
                        player.draw();
                    }
                },
                sub: true,
                sourceSkill: "waterzhanxian",
                "_priority": Infinity,
            },
        },
        "_priority": -25,
    },
    //OL南华老仙
    iceqingshu: {
        audio: "ext:银竹离火/audio/character/skill:3",
        trigger:{
            player: ["phaseZhunbeiBegin","phaseJieshuBegin"],
        },
        forced:true,
        async init(player, skill) {
            //用于显示选择天书时机后，选择天书效果的已选择时机的信息提示
            if (!player.oltianshu_textone) player.oltianshu_textone = '';
            //记录选择的时机类型，再选择天书效果时，从对应类型的天书效果中选择
            if (!player.oltianshu_choicestype) player.oltianshu_choicestype = null;
            if (!player.oltianshu_choicesNum) player.oltianshu_choicesNum = 0;
            //设定触发天书的优先级，后来者居上原则！
            if (!player.oltianshu_priority) player.oltianshu_priority = 0;
            if (!player.oltianshu_obj) player.oltianshu_obj  = oltianshu;//单纯赋值天书对象
            //游戏开始时，您老获得一本天书！
            player.logSkill("iceqingshu");
            await oltianshu.chooseButton(player);
        },
        async content(event, trigger, player) {
            const skill = await oltianshu.chooseButton(player);
        },
        "_priority": 1314,//小于合道！！！
    },
    iceshoushu: {
        audio: "ext:银竹离火/audio/character/skill:3",
        enable: "phaseUse",
        usable: 1,
        filter: function (event, player) {
            if (!player.hasSkill("iceqingshu")) return false;
            if (!player.hasSkill("icehedao")) return false;
            const setnum = player.icehedao_tianshu;
            if (!setnum) return false;
            const skillslist = player.countSkills().filter(o => o.startsWith("TAFoltianshu_"));
            if (!skillslist || skillslist.length === 0) return false;
            for (let skill of skillslist) {
                if (player[skill + '_use'] && player[skill + '_use'] >= player.icehedao_tianshu) {
                    return true;
                }
            }
        },
        filterTarget: function(card, player, target) {
            const skillslist = target.countSkills().filter(o => o.startsWith("TAFoltianshu_"));
            return target !== player && (!skillslist || skillslist.length === 0);
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            const target = event.targets[0];
            const skillslist = player.countSkills().filter(o => o.startsWith("TAFoltianshu_"));
            let list = [];
            let skilllist = [];
            for (let skill of skillslist) {
                if (player[skill + '_use'] && player[skill + '_use'] >= player.icehedao_tianshu) {
                    const text = lib.skill[skill].TAFoltianshu_info;
                    if (text) {
                        list.push(text);
                        skilllist.push(skill);
                    }
                }
            }
            if (list.length === 0) return;
            let TEXT = setColor("〖授术〗") + "请选择一册天书：";
            const chooseButton = await player.chooseButton([TEXT,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                return true;
            }).set("selectButton", 1).set("ai", function (button) {
                const targets = game.players.filter(o => o !== player && get.attitude(player, o) >= 2);
                if (targets.length === 0) return false;
                const choicesnum = list.length;
                const randomIndex = Math.floor(Math.random() * choicesnum);
                return button.link === randomIndex;
            }).set("forced", true).forResult();
            if (chooseButton.bool) {
                const choices = chooseButton.links;
                const skill = skilllist[choices];
                await oltianshu.removeTianshu(player,skill);
                await oltianshu.addTianshu(target,skill);
            }
        },
        ai: {
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    return 3;
                } else {
                    return 0.5;
                }
            },
            order: 13,
            result: {
                target: function(player,target){
                    if (!player.hasSkill("icehedao") || !player.hasSkill("iceqingshu")) return;
                    const num = player.icehedao_tianshu;
                    if (!num) return;
                    const skillslist = player.countSkills().filter(o => o.startsWith("TAFoltianshu_"));
                    function key(player) {
                        if (!skillslist || skillslist.length === 0) return false;
                        for (let skill of skillslist) {
                            if (player[skill + '_use'] && player[skill + '_use'] >= player.icehedao_tianshu) {
                                return true;
                            }
                        }
                        return false;
                    }
                    if (!key(player)) return;
                    if (skillslist.length <= 1) return 0;
                    const friends = game.filterPlayer(
                        o => o.isAlive() && o !== player && get.attitude(player, o) >= 2 && 
                        o.countSkills().filter(skill => skill.startsWith("TAFoltianshu_").length === 0)
                    );
                    if (!friends || friends.length === 0) return 0;
                    return 10;
                },
            },
        },
        "_priority": 0,
    },
    icehedao: {
        audio: "ext:银竹离火/audio/character/skill:3",
        mark: true,
        marktext: "<font color= #EE9A00>合道</font>",
        intro: {
            mark: function(dialog, storage, player) {
                const num = player.icehedao_tianshu;
                dialog.addText(setColor("至多拥有" + num + "本〖天书〗！"));
            },
            markcount: function(storage, player) {
                return player.icehedao_tianshu;
            },
            onunmark: true,
            name: "<font color= #EE9A00>合道</font>",
        },
        trigger:{
            player: ["enterGame","dyingAfter"],
            global: ["phaseBefore"],
        },
        firstDo: true,
        direct:true,
        async init(player, skill) {
            if (!player.icehedao_tianshu) player.icehedao_tianshu = 2;
            const newname = skill + '_die';
            if (!lib.skill[newname]) lib.skill[newname] = {};
            lib.skill[newname] = {
                trigger:{
                    player:["dieBefore"],
                },
                firstDo: true,
                superCharlotte: true,
                charlotte: true,
                silent: true,
                priority: Infinity,
                direct: true,
                filter:function (event, player) {
                    const targets = game.players.filter(o => o.isAlive() && o !== player && o.countSkills().filter(skill => skill.startsWith("TAFoltianshu_")).length > 0);
                    return targets.length > 0;
                },
                async content(event, trigger, player) {
                    const targets = game.players.filter(o => o.isAlive() && o !== player && o.countSkills().filter(skill => skill.startsWith("TAFoltianshu_")).length > 0);
                    for (let target of targets) {
                        player.line(target, "ice");
                        const skillslist = target.countSkills().filter(o => o.startsWith("TAFoltianshu_"));
                        for (let skill of skillslist) {
                            target.removeSkill(skill);
                            let TEXT = setColor("失去了一本神秘的〖天书〗！");
                            game.log(target, TEXT);
                        }
                    }
                }
            };
            player.addSkill(newname);
            player.markSkill(skill);
            if (game.phaseNumber > 0 || game.roundNumber > 0) {//中途加入南华老仙
                const targets = game.players.filter(o => o.isAlive() && o !== player);
                for (let target of targets) {
                    player.line(target, "ice");
                    if (!target.icehedao_tianshu) target.icehedao_tianshu = 1;
                }
            };
            player.update();
        },
        filter:function (event, player, name) {
            if (name == 'dyingAfter') {
                return player.isAlive() && player.icehedao_tianshu !== 3;
            } else {
                return (event.name != 'phase' || game.phaseNumber == 0);
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'dyingAfter') {
                player.logSkill(event.name);
                player.icehedao_tianshu = 3;
                player.markSkill(event.name);
            } else {
                const targets = game.players.filter(o => o.isAlive() && o !== player);
                player.logSkill(event.name,targets);
                for (let target of targets) {
                    player.line(target, "ice");
                    if (!target.icehedao_tianshu) target.icehedao_tianshu = 1;
                }
            }
        },
        "_priority": Infinity,
    },
    iceqingshu_maxHandcard: {
        mod: {
            maxHandcard: function (player, num) {
                return num + 2;
            },
        },
        charlotte: true,
        unique: true,
        "_priority": 0,
    },
    iceqingshu_useCard: {
        marktext: "<font color= #EE9A00>用牌</font>",
        onremove: true,
        intro: {
            content: "players",
            onunmark: true,
            name: "<font color= #EE9A00>天书·无距离与次数限制</font>",
        },
        mod: {
            targetInRange: function(card, player, target) {
                if (player.getStorage('iceqingshu_useCard').includes(target)) {
                    return true;
                }
            },
            cardUsableTarget: function(card, player, target) {
                if (player.getStorage('iceqingshu_useCard').includes(target)) return true;
            },
        },
        charlotte: true,
        unique: true,
        "_priority": 0,
    },
    //神黄忠
    firelieqiong: {
        audio: "ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #FF2400>裂穹</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #FF2400>裂穹·天冲</font>",
        },
        trigger: {
            global: ["damageEnd", "phaseAfter"],
        },
        async init(player, skill) {
            //await initfirelieqiong(player, skill);
        },
        locked: false,
        direct: true,
        filter: function (event, player, name) {
            if (name == 'damageEnd') {
                return event.source && event.source === player && event.player && event.player.isAlive();
            } else {
                player.removeStorage('firelieqiong');
                player.unmarkSkill('firelieqiong');
                return;
            }
        },
        async content(event, trigger, player) {
            const halfnum = Math.ceil(trigger.player.getCards('h').length / 2);
            const list = [
                "〖力烽〗：令" + get.translation(trigger.player) + "随机弃置" + get.cnNumber(halfnum) + "张手牌。",
                "〖地机〗：令" + get.translation(trigger.player) + "下一次受到的伤害+1直到" + get.translation(trigger.player) + "回合结束。",
                "〖中枢〗：令" + get.translation(trigger.player) + "使用的下一张牌无效直到" + get.translation(trigger.player) + "回合结束。",
                "〖气海〗：令" + get.translation(trigger.player) + "不能使用或打出红桃牌直到" + get.translation(trigger.player) + "回合结束。",
                "〖天冲〗：令" + get.translation(trigger.player) + "失去剩余" + get.cnNumber(trigger.player.hp) + "点体力值，若" + get.translation(trigger.player) + "因此死亡，你+1体力上限。",
            ];
            let result = await player.chooseButton(["〖裂穹〗：请选择一项执行之！",
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) { //力烽
                    return trigger.player.isAlive() && halfnum > 0;
                } else if (button.link === 1) { //地机
                    return trigger.player.isAlive() && !trigger.player.LQ_DJ;
                } else if (button.link === 2) {//中枢
                    return trigger.player.isAlive() && !trigger.player.LQ_ZS;
                } else if (button.link === 3) {//气海
                    return trigger.player.isAlive() && !trigger.player.LQ_QH;
                } else if (button.link === 4) {//天冲
                    return trigger.player.isAlive() && player.getStorage(event.name).includes(trigger.player);
                }
            }).set("selectButton", 1).set("ai", function (button) {
                    function getlinksNum () {
                        let links = [];
                        if (trigger.player.isAlive() && halfnum > 0) links.push(0);
                        if (trigger.player.isAlive() && !trigger.player.LQ_DJ) links.push(1);
                        if (trigger.player.isAlive() && !trigger.player.LQ_ZS) links.push(2);
                        if (trigger.player.isAlive() && !trigger.player.LQ_QH) links.push(3);
                        if (trigger.player.isAlive() && player.getStorage(event.name).includes(trigger.player)) links.push(4);
                        return links;
                    }
                    function getValueLinks() {
                        const links = getlinksNum();
                        const att = get.attitude(player, trigger.player);
                        if (att >= 2) return -1;
                        if (links.includes(4)) return 4;
                        if (links.includes(0)) {
                            if (halfnum >= 2) return 0;
                        }
                        if (links.includes(3)) return 3;
                        if (links.includes(2)) return 2;
                        if (links.includes(1)) return 1;
                        if (links.includes(0)) return 0;
                        return -1;
                    }
                    if (getValueLinks() === -1) return false;
                    switch (button.link) {
                        case 0:
                            return getValueLinks() === 0;
                        case 1:
                            return getValueLinks() === 1;
                        case 2:
                            return getValueLinks() === 2;
                        case 3:
                            return getValueLinks() === 3;
                        case 4:
                            return getValueLinks() === 4;
                    }
            }).forResult();
            if (result.bool) {
                player.logSkill(event.name, trigger.player, 'fire');
                const choices = result.links;
                if (!player.getStorage(event.name).includes(trigger.player)) {
                    player.markAuto(event.name, [trigger.player]);
                }
                if (choices.includes(0)) {//力烽
                    trigger.player.LQ_LF = true;
                    const cards = trigger.player.getCards('h');
                    const halfnum = Math.ceil(trigger.player.getCards('h').length / 2);
                    if (halfnum > 0) await trigger.player.discard(cards.randomGets(halfnum), true);
                    if (!trigger.player.hasSkill('firelieqiong_JS')) trigger.player.addSkill('firelieqiong_JS');
                } else if (choices.includes(1)) {//地机
                    trigger.player.LQ_DJ = true;
                    if (!trigger.player.hasSkill('firelieqiong_JS')) trigger.player.addSkill('firelieqiong_JS');
                } else if (choices.includes(2)) {//中枢
                    trigger.player.LQ_ZS = true;
                    if (!trigger.player.hasSkill('firelieqiong_JS')) trigger.player.addSkill('firelieqiong_JS');
                } else if (choices.includes(3)) {//气海
                    trigger.player.LQ_QH = true;
                    if (!trigger.player.hasSkill('firelieqiong_JS')) trigger.player.addSkill('firelieqiong_JS');
                } else if (choices.includes(4)) {//天冲
                    await trigger.player.loseHp(trigger.player.hp);
                    if (game.getGlobalHistory("everything", evt => {
                        if (evt.name != "die" || evt.player != trigger.player) return false;
                        return evt.reason?.getParent() == event;
                    }).length > 0) {
                        await player.gainMaxHp();
                    }
                }
            }
        },
        ai:{
            expose:0.95,
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    const damage = get.tag(card, "damage") >= 1;
                    if (damage && get.attitude(player, target) < 0) {
                        if (get.attitude(player, target) <= 0 && player.getStorage('firelieqiong').includes(target)) return [target.hp, 1];
                    }
                },
            },
        },
        subSkill: {
            JS: {
                mark: true,
                marktext: "<font color= #FF2400>伤</font>",
                intro: {
                    content:function (storage, player) {
                        let result = "";
                        if (player.LQ_LF) result += "<font color= #FF2400>力烽</font>:已随机弃置手牌。<br>";
                        if (player.LQ_DJ) result += "<font color= #FF2400>地机</font>:下一次受到的伤害+1直到你的回合结束。<br>";
                        if (player.LQ_ZS) result += "<font color= #FF2400>中枢</font>:使用的下一张牌无效直到你的回合结束。<br>";
                        if (player.LQ_QH) result += "<font color= #FF2400>气海</font>：不能使用或打出红桃牌直到你的回合结束。"
                        return result;
                    },
                    onunmark: true,
                    name: "<font color= #FF2400>裂穹·击伤</font>",
                },
                mod: {//气海
                    cardEnabled: function(card, player) {
                        if (get.suit(card)=="heart" && player.LQ_QH) return false;
                    },
                    cardSavable: function(card, player) {
                        if (get.suit(card)=="heart" && player.LQ_QH) return false;
                    },
                    cardRespondable: function(card, player){
                        if (get.suit(card)=="heart" && player.LQ_QH) return false;
                    },
                },
                trigger: {
                    player: ["damageBegin", "useCard", "phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    const keys = ['LQ_LF', 'LQ_DJ', 'LQ_ZS', 'LQ_QH'];
                    for (let key of keys) {
                        if (!player[key]) player[key] = false;
                    }
                },
                filter: function (event, player, name) {
                    if (name === 'damageBegin') {//地机
                        return player.LQ_DJ && player.LQ_DJ === true && event.num > 0;
                    } else if (name === 'useCard') {//中枢
                        return player.LQ_ZS && player.LQ_ZS === true;
                    } else if (name === 'phaseEnd') {
                        return true;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time === 'damageBegin') {//地机
                        trigger.num ++;
                        game.log(player,'因','#g【裂穹】','击中','#g【地机】',',本次受到的伤害+1。');
                        player.LQ_DJ = false;
                    } else if (Time === 'useCard') {//中枢
                        const targets =  trigger.targets;
                        if (targets && targets.length > 0) trigger.targets = [];
                        trigger.all_excluded = true;
                        game.log(player,'因','#g【裂穹】','击中','#g【中枢】，本次使用',trigger.card,'无效！');
                        player.LQ_ZS = false;
                    } else if (Time === 'phaseEnd') {
                        const keys = ['LQ_LF', 'LQ_DJ', 'LQ_ZS', 'LQ_QH'];
                        for (let key of keys) {
                            if (player[key]) {
                                player[key] = false;
                                delete player[key];
                            }
                        }
                        player.removeSkill('firelieqiong_JS');
                        player.update();
                    }
                },
                sub: true,
                sourceSkill: "firelieqiong",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    firezhanjue: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            targetInRange: function (card, player, target, now) {
                if (card.name == 'sha' && player.storage.firezhanjuedamage) return true;
            },
        },
        marktext:"<font color= #FF2400>斩决</font>",
        intro:{
            content:function(event, player){
                if(player.storage.firezhanjuedamage){
                    return '此阶段使用的下一张〖杀〗无距离限制且不能被响应。';
                } else if(player.storage.firezhanjuerecover){
                    return '此阶段下一次造成伤害后，回复等量体力值。';
                } else {
                    return '<font color= #FF2400>斩决已失效</font>';
                }
            },
            onunmark:true,
            name:"<font color= #FF2400>斩决</font>",
        },
        trigger: {
            player: ["phaseUseBegin", "useCard", "phaseUseEnd"],
            source: "damageAfter",
        },
        locked: false,
        direct: true,
        async init(player, skill) {
            if (!player.storage.firezhanjue_damage) player.storage.firezhanjue_damage = false;
            if (!player.storage.firezhanjue_recover) player.storage.firezhanjue_recover = false;
        },
        filter: function (event, player, name) {
            if (name === 'phaseUseBegin') {
                return true;
            } else if (name === 'useCard') {
                if (!player.storage.firezhanjuedamage) return;
                return event.card.name == "sha" && player.storage.firezhanjuedamage && player.isPhaseUsing();
            } else if (name === 'damageAfter') {
                return event.source === player && event.num > 0 && player.storage.firezhanjuerecover && player.isPhaseUsing();
            } else if (name === 'phaseUseEnd') {
                player.storage.firezhanjuedamage = false;
                player.storage.firezhanjuerecover = false;
                player.unmarkSkill("firezhanjue");
                return;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            const php = player.hp;
            const pdhp = player.getDamagedHp();
            if (Time === 'phaseUseBegin') {
                const list = [
                    "〖选项一〗：摸" + get.cnNumber(php) + "张牌，此阶段使用的下一张〖杀〗无距离限制且不能被响应；",
                    "〖选项二〗：摸" + get.cnNumber(pdhp) + "张牌，此阶段下一次造成伤害后，回复等量体力值。",
                ];
                let result = await player.chooseButton(["〖斩决〗：请选择一项执行之！",
                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", function (button) {
                    if (button.link === 0) {
                        return php > 0;
                    }
                    if (button.link === 1) {
                        return pdhp > 0;
                    }
                }).set("selectButton", 1).set("forced", true).set("ai", function (button) {
                    function getlinksNum () {
                        let links = [];
                        if (php > 0) links.push(0);
                        if (pdhp > 0) links.push(1);
                        return links;
                    }
                    function getValueLinks () {
                        let canuse = [];
                        const damageCards = player.getCards('hes').filter(card => get.tag(card, "damage") >= 1);
                        for (let card of damageCards) {
                            if(player.getCardsValue(card,false).length > 0) canuse.push(card);
                        }
                        const taos = player.getCards('hs').filter(card => get.name(card) === "tao" && player.canUse(card, player));
                        const links = getlinksNum();
                        if (links.includes(0)) {
                            if (php <= pdhp) {
                                if (taos.length > 0 && canuse.length > 0) return 0;
                                return 1;
                            } else {
                                return 0;
                            }
                        }
                        if (links.includes(1)) {
                            if (php <= pdhp) {
                                if (taos.length > 0 && canuse.length > 0) return 0;
                                return 1;
                            } else {
                                return 0;
                            }
                        }
                        return 1;
                    }
                    switch (button.link) {
                        case 0:
                            return getValueLinks() === 0;
                        case 1:
                            return getValueLinks() === 1;
                    }
                }).forResult();
                if (result.bool) {
                    player.logSkill(event.name);
                    const choices = result.links;
                    if (choices.includes(0)) {
                        player.draw(php);
                        player.storage.firezhanjuedamage = true;
                    } else if (choices.includes(1)) {
                        player.draw(pdhp);
                        player.storage.firezhanjuerecover = true;
                    }
                    player.markSkill("firezhanjue");
                }
                return;
            } else if (Time === 'useCard') {
                player.logSkill(event.name);
                trigger.directHit.addArray(game.players);
                game.log(trigger.card, "不可被响应");
                player.storage.firezhanjuedamage = false;
                player.unmarkSkill("firezhanjue");
                return;
            } else {
                let num = trigger.num;
                player.logSkill(event.name);
                player.recover(num);
                player.storage.firezhanjuerecover = false;
                player.unmarkSkill("firezhanjue");
                return;
            }
        },
        ai: {
            directHit_ai: true,
            skillTagFilter: function (player, tag, arg) {
                if (tag !== "directHit_ai") return;
                if (player.storage.firezhanjue_damage) {
                    if (_status.event.getParent().name == "firezhanjue" &&
                        arg.card && arg.card.name == "sha" &&
                        arg.target == _status.event.target) return true;
                } else {
                    return false;
                }
            },
        },
        "_priority": 0,
    },
    //神贾诩，贾老板
    icejiandai:{
        audio:"ext:银竹离火/audio/character/skill:4",
        trigger:{
            global:["roundStart"],
            player:["turnOverBefore"],
        },
        locked:true,
        async init(player, skill) {
            if (!player.isTurnedOver()) {
                player.turnOver(true);
                player.logSkill(skill);
            }
        },
        filter:function(event, player, name) { 
            if (name === "roundStart") {
                const cards = player.getCards("hej").filter(c => player.canRecast(c));
                return cards.length > 0;
            } else if (name === "turnOverBefore") {
                return player.isTurnedOver();
            }
            return false; 
        },
        async cost(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "roundStart") {
                const prompt = setColor("〖缄殆〗：是否重铸区域内任意张牌摸一张牌？");
                const cards = player.getCards("hej").filter(c => player.canRecast(c));
                if (cards.length) {
                    const chooseButton = await player.chooseCardButton(cards, prompt, [1,Infinity]).set("filterButton", (button) => {
                        return true;
                    }).set("ai", (button) => {
                        const cardsJ = cards.filter(c => {
                            return player.getCards("j").includes(c) && get.effect(player, c, player, player) < 0;
                        });
                        const hasEquipCards = cards.filter(c => {
                            return player.getCards("e").includes(c);
                        });
                        const otherCards = cards.filter(c => !cardsJ.includes(c) && !hasEquipCards.includes(c));
                        const unValues = otherCards.filter(c => {
                            return player.getUseValue(get.autoViewAs(c)) <= 0 && get.value(c,player) < compareValue(player, 'tao');
                        });
                        const getDisCards = cardsJ.concat(unValues);
                        if (getDisCards.includes(button.link)) return 1;
                        else return 0;
                    }).forResult();
                    if (chooseButton.bool) {
                        event.result = {
                            bool: true,
                            targets: [player],//log日志
                            cost_data: {
                                time:"roundStart",
                                cards: chooseButton.links,
                            }
                        };
                    }
                }
            } else if (Time === "turnOverBefore") {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                    cost_data: {
                        time:"turnOverBefore",
                        cards: [],
                    }
                };
            }
        },
        async content(event, trigger, player) {
            const { time, cards } = event.cost_data;
            if (time && cards) {
                if (time === "roundStart") {
                    await player.recast(cards);
                    await player.draw();
                } else if (time === "turnOverBefore") {
                    trigger.cancel();
                }
            }
        },
        "_priority":0,
    },
    icefangcan: {
        audio:"ext:银竹离火/audio/character/skill:4",
        mark: true,
        marktext: "<font color= #AFEEEE>纺</font>",
        intro: {
            content: function(storage, player){
                const exCards = player.storage.icefangcan || [];
                const names = [];
                for (const card of exCards) {
                    const name = get.name(card), nature = get.nature(card);
                    const fanyi = (get.translation(nature) || "") + get.translation(name);
                    names.push(fanyi);
                }
                if(names.length === 0) return "无记录。";
                return "已记录：" + names.join("、") + "。";
            },
            markcount: function(storage, player) {
                const exCards = player.storage.icefangcan || [];
                return exCards.length;
            },
            name: "<font color= #AFEEEE>纺残</font>",
        },
        async init(player, skill) {
            if(!player.storage.icefangcan) player.storage.icefangcan = [];
        },
        trigger:{
            global:["loseAfter","loseAsyncAfter","cardsDiscardAfter","equipAfter","phaseEnd"],
        },
        locked:true,
        filter:function (event, player, name) {
            if (name === 'phaseEnd') {
                const exCards = player.storage.icefangcan;
                if (!exCards || exCards.length === 0) return false;
                return true;//因为不管选择与否，都要清楚所有记录。
            } else {
                const cards = event.getd();
                if (cards && cards.length > 0) {
                    for (let i of cards) {
                        if (get.type(i) !== 'delay') return true;
                    }
                    return false;
                }
                return false;
            }
        },
        async cost(event, trigger, player) {
            const Time = event.triggername;
            const map = { type : null, cards: []};
            if (Time === 'phaseEnd') {
                /**@type {Array<VCard>} */
                const exCards = player.storage.icefangcan;
                const button1 = () => {
                    /**@type {Array<Card>} */
                    const allPileCards = player.getCardsform_new();
                    const canGainCards = [];
                    for (const Vcard of exCards) {
                        const name = get.name(Vcard), nature = get.nature(Vcard);
                        if(allPileCards.some(c => get.name(c) === name && get.nature(c) === nature)) canGainCards.push(Vcard);
                    }
                    return canGainCards;
                };
                const button2 = () => {
                    /**@type {Array<Card>} */
                    const allPileCards = player.getCardsform_new();
                    const canUseCards = [];
                    for (const Vcard of exCards) {
                        if(!player.hasUseTarget(Vcard)) continue;
                        const type = get.type(Vcard);
                        if(type === 'equip' && player) {
                            const name = get.name(Vcard), nature = get.nature(Vcard);
                            if(allPileCards.some(c => get.name(c) === name && get.nature(c) === nature) && player.canEquip(Vcard, true)) canUseCards.push(Vcard);
                        } else {
                            canUseCards.push(Vcard);
                        }
                    }
                    return canUseCards;
                };
                const getNames = (cards) => {
                    const names = [];
                    for (const card of cards) {
                        const name = get.name(card), nature = get.nature(card);
                        const fanyi = (get.translation(nature) || "") + get.translation(name);
                        names.push(fanyi);
                    }
                    return names.join("丨");
                };
                const prompt1 = () => {
                    const text1 = "〖选项一〗：获得一张记录牌：";
                    const canGainCards = button1();
                    const fanyi = canGainCards.length > 0 ? "「" + getNames(canGainCards) + "」" : "无";
                    const prompt = text1 + fanyi;
                    return setColor(prompt);
                };
                const prompt2 = () => {
                    const text2 = "〖选项二〗：使用一张记录牌：";
                    const canUseCards = button2();
                    const fanyi = canUseCards.length > 0 ? "「" + getNames(canUseCards) + "」" : "无";
                    const prompt = text2 + fanyi;
                    return setColor(prompt);
                };
                if(button1().length > 0 || button2().length > 0) {
                    const prompt = setColor("〖纺残〗"), lists = [prompt1(), prompt2()];
                    const chooseButton = await player.chooseButton([prompt,
                        [lists.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", (button) => {
                        if (button.link === 0) {
                            return button1().length > 0;
                        } else if (button.link === 1) {
                            return button2().length > 0;
                        }
                    }).set("selectButton", 1).set("ai", (button) => {
                        function getlinks () {
                            let links = [];
                            if (button1().length > 0) links.push(0);
                            if (button2().length > 0) links.push(1);
                            return links;
                        }
                        function getValueLinks() {
                            const links = getlinks();
                            const getBool = player.getAliveBool();
                            if (links.length > 0) {
                                if(links.length === 1) return links[0];
                                const canGainCards = button1().filter(c => {
                                    const name = get.name(c);
                                    return player.canSaveCard(c, player) || name === 'TAF_leishan' || name === 'shan' || name === 'wuxie';
                                });
                                const canUseCards = button2().filter(c => player.getUseValue(c) > 0);
                                if(!getBool && canGainCards.length > 0) return 0;
                                if(getBool && canUseCards.length > 0) return 1;
                                return 0;
                            }
                            return -1;
                        }
                        return button.link === getValueLinks();
                    }).set("forced", true).forResult();
                    if (chooseButton.bool) {
                        const choices = chooseButton.links;
                        const setCards = choices.includes(0) ? button1() : button2();
                        const skillprompt = choices.includes(0) ? setColor("〖纺残〗：请选择获得其中一张牌：") : setColor("〖纺残〗：请选择使用其中一张牌：");
                        const result = await player.chooseButton([ skillprompt, [setCards, "vcard"] ]).set("ai", (button) => {
                            const sortSetCards = setCards.slice().sort((a, b) => {
                                if (choices.includes(0)) return get.value(b, player) - get.value(a, player);
                                else return player.getUseValue(b) - player.getUseValue(a);
                            });
                            const getValueCards = sortSetCards.slice(0, 1);
                            if (getValueCards.includes(button.link)) return 1;
                            else return 0;
                        }).set("forced", true).forResult();
                        if (result.bool) {
                            map.type = choices.includes(0) ? "获得" : "使用";
                            map.cards = result.links;
                        }
                    }
                } else {
                    map.type = "其他";
                }
            } else {
                map.type = "记录";
            }
            if(map.type !== null) {
                event.result = {
                    bool: true,
                    targets: [],//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const { type, cards } = event.cost_data;
            if(type && cards && typeof type === 'string') {
                switch (type) {
                    case "记录":
                        if(!player.storage.icefangcan) player.storage.icefangcan = [];
                        const Dcards = trigger.getd();
                        if (!Dcards || Dcards.length === 0) return;
                        const exCards = player.storage.icefangcan;
                        for (const card of Dcards) {
                            if (get.type(card) === 'delay') continue;
                            const name = get.name(card), nature = get.nature(card);
                            if(!exCards.some(c => get.name(c) === name && get.nature(c) === nature)) {
                                const VCard = { name: name, nature: nature, isCard: true, icefangcan: true};
                                player.storage.icefangcan.push(VCard);//记录之
                            } else {//否则移除之
                                player.storage.icefangcan = exCards.filter(c => !(get.name(c) === name && get.nature(c) === nature) );
                            }
                            player.markSkill("icefangcan");
                        }
                        break;
                    case "获得":
                        /**@type {Array<Card>} */
                        const allPileCards = player.getCardsform_new();
                        const canGainCards = [];
                        for (const card of allPileCards) {
                            const name = get.name(cards[0]), nature = get.nature(cards[0]);
                            if(get.name(card) === name && get.nature(card) === nature) canGainCards.push(card);
                            if(canGainCards.length > 0) break;
                        }
                        if(canGainCards.length) {
                            await player.gain(canGainCards, 'gain2');
                        }
                        player.storage.icefangcan = [];
                        player.unmarkSkill("icefangcan");
                        break;
                    case "使用": 
                        const type = get.type(cards[0]);
                        if(type === 'equip') {
                            const allPileCards = player.getCardsform_new();
                            const canGainCards = [];
                            for (const card of allPileCards) {
                                const name = get.name(cards[0]), nature = get.nature(cards[0]);
                                if(get.name(card) === name && get.nature(card) === nature && player.canEquip(card, true)) canGainCards.push(card);
                                if(canGainCards.length > 0) break;
                            }
                            if(canGainCards.length) {
                                await player.gain(canGainCards, 'gain2');
                                await player.equip(canGainCards[0]);
                            }
                        } else {
                            await player.chooseUseTarget(cards[0], true, false);
                        }
                        player.storage.icefangcan = [];
                        player.unmarkSkill("icefangcan");
                        break;
                    case "其他": 
                        player.storage.icefangcan = [];
                        player.unmarkSkill("icefangcan");
                        break;
                    default:
                        player.storage.icefangcan = [];
                        player.unmarkSkill("icefangcan");
                        break;
                }
            }
        },
        ai:{
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    if (player.hasSkill('icejiandai')) return 1.5;
                    else return 3;
                } else {
                    return 0.5;
                }
            },
        },
        "_priority":0,
    },
    icejuehun:{
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            global: ["changeHpAfter", "gainMaxHpAfter", "loseMaxHpAfter", "dyingAfter"],
        },
        locked:true,
        forced:true,
        async init(player) {
            if (!player.icejuehun) player.icejuehun = 0;
        },
        filter: function (event, player, name) {
            if (!player.icejuehun) player.icejuehun = 0;
            if(player.hasDisabledSlot(5) || !player.canEquip('icewuqibingfa',true)) return false;
            if (name === 'dyingAfter') return event.player.isAlive();
            else return event.player.isHealthy();
        },
        async content(event, trigger, player) {
            player.icejuehun ++;
            const newCard = game.createCard('icewuqibingfa', 'spade', 2);
            player.$gain2(newCard);
            await player.equip(newCard);
            const number = player.icejuehun;
            if (number % 2 === 0 && number > 0) {
                const list = player.countSkills();
                if (list && list.length > 0) {
                    const skill = list[0];
                    player.removeSkill(skill);
                    const fanyi = get.translation(skill);
                    game.log(player, "失去了技能", "#g【"+fanyi+"】");
                }
            }
        },
        ai:{
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    if (player.hasSkill('icejiandai')) return 1;
                    else return 1.5;
                } else {
                    return 0.5;
                }
            },
        },
        "_priority":0,
    },
    iceluoshu:{
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            player: ["phaseZhunbeiBegin"],
        },
        unique:true,
        locked:true,
        direct:true,
        async init(player) {
            const luoshukey = lib.config.extension_银竹离火_TAFset_TAF_bl_shenjiaxu;//蝶贾诩络殊技能池拓展开关
            if (!player.luoshu_used) player.luoshu_used = [];
            const names = ['乱武', '间书', '拥嫡', '兴衰', '焚城', '奇谋', '雄异', '凶算', '造王', '纷殕'];
            let setlist = [];
            const skillslist = lib.skill;
            if (skillslist) {
                const keys = Object.keys(skillslist);
                for (const skill of keys) {
                    const info = get.info(skill);
                    if(info) {
                        if (lib.translate[skill] && lib.translate[skill + "_info"]) {
                            const skillData = skillslist[skill];
                            if (skillData.limited) {
                                const fanyi = lib.translate[skill];
                                if (names.includes(fanyi)) {
                                    setlist.push(skill);
                                }
                            }
                        }
                    }
                }
            }
            if (luoshukey) {
                if (setlist.length > 0) {
                    if (!player.luoshu_list) player.luoshu_list = setlist;
                }
            } else {
                const listskills = ['reluanwu', 'jianshu', 'yongdi', 'xingshuai', 'dcfencheng', 'reqimou', 'xiongyi', 'xiongsuan', 'olzaowang', 'icefendang'];
                if (!player.luoshu_list) player.luoshu_list = listskills;
            }
        },
        filter: function (event, player) {
            if (!player.luoshu_used) player.luoshu_used = [];
            const listskills = player.luoshu_list || [];
            if (!listskills || listskills.length === 0) return false;
            const used = player.luoshu_used;
            const unused = listskills.filter(i => !used.includes(i));
            return unused.length > 0;
        },
        async content(event, trigger, player) {
            const listskills = player.luoshu_list;
            const unused = listskills.filter(i => !player.luoshu_used.includes(i));
            let lists = [];
            if (unused.length >= 3) {
                const randomSkills = unused.randomGets(3);
                lists = [...randomSkills , 'cancel2'];
            } else {
                lists = [...unused, 'cancel2'];
            }
            let TXT = setColor("〖络殊〗：请选择获得其中一个技能：");
            const result = await player.chooseControl(lists).set('prompt', TXT).set ("ai", control => {
                const getskill = lists.filter(option => option !== 'cancel2');
                return getskill.randomGet();
            }).forResult();
            if (result.control !== 'cancel2') {
                await player.addSkill(result.control);
                player.luoshu_used.push(result.control);
            }

        },
        "_priority":0,
    },
    icefendang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        limited:true,
        skillAnimation:"epic",
        animationColor:"thunder",
        intro:{
            content:"limited",
        },
        trigger:{
            global:["roundStart"],
        },
        unique:true,
        direct:true,
        async init(player) {
            player.storage.icefendang = false;
        },
        filter:function (event, player) {
            const targets = game.players.filter(o => o.isAlive());
            return !player.storage.icefendang && targets.length > 0;
        },
        async content(event, trigger, player) {
            let TXT = setColor("〖纷殕〗：是否令所有角色选择两项：1.翻面；2.摸两张牌；3.于本轮获得技能〖鸩毒〗？");
            const result = await player.chooseBool(TXT).set('ai', function() {
                const enemys = game.filterPlayer(function(current) {
                    return current.isAlive() && get.attitude(player, current) < 2 && current.isTurnedOver();
                });
                if (enemys.length > 0) return false;
                return true;
            }).forResult();
            if (result.bool) {
                player.logSkill(event.name);
                const targets = game.players.filter(o => o.isAlive());
                player.line(targets, 'thunder');
                for (let target of targets) {
                    let text = setColor("〖纷殕〗请选择两项执行之：");
                    let text1 = setColor("〖选项一〗：翻面。");
                    let text2 = setColor("〖选项二〗：摸两张牌。");
                    let text3 = setColor("〖选项三〗：获得技能〖鸩毒〗。");
                    const list = [text1, text2, text3];
                    const chooseButton = await target.chooseButton([text,
                        [list.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        return true;
                    }).set("selectButton", 2).set('forced',true).set("ai", function (button) {
                        if (button.link === 0) {
                            if (target.isTurnedOver() && !target.hasSkillTag("noTurnover")) return true;
                            return false;
                        } else if (button.link === 1) {
                            return true;
                        } else if (button.link === 2) {
                            if (target.isTurnedOver() && !target.hasSkillTag("noTurnover")) return false;
                            return true;
                        }
                    }).forResult();
                    if (chooseButton.bool) {
                        const choices = chooseButton.links;
                        if (choices.includes(0)) await target.turnOver();
                        if (choices.includes(1)) await target.draw(2);
                        if (choices.includes(2)) await target.addTempSkill('zhendu', { global: 'roundStart' });
                    }
                }
            }
        },
        ai:{
            threaten:1.5,
        },
        "_priority":0,
    },
    //武皇甫嵩
    icechaozhen:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["phaseZhunbeiBegin","dying"],
        },
        unique:true,
        locked:false,
        direct:true,
        filter:function (event, player) {
            const CardsInPile = ui.cardPile.childNodes.length > 0;
            const hasEjPlayers = game.filterPlayer(current => {
                return current.getCards("ej").length > 0;
            });
            return CardsInPile || hasEjPlayers.length > 0;
        },
        async content(event, trigger, player) {
            function specifyMin(num = 1,from = 'Pile') {
                let lists = [];
                if (from === 'Pile') {
                    lists = [...ui.cardPile.childNodes];
                } else if (from === 'Field') {
                    const hasEjPlayers = game.filterPlayer(current => {
                        return current.getCards("ej").length > 0;
                    });
                    if (hasEjPlayers.length === 0) return [];
                    let findedCards = [];
                    for(let p of hasEjPlayers) {
                        const ejCards = p.getCards("ej");
                        findedCards.push(...ejCards);
                    }
                    lists = findedCards;
                } else {
                    return [];
                }
                const numbers = lists.map(card => get.number(card));
                const targetValue =  Math.min(...numbers);
                const filteredCards = lists.filter(card => get.number(card) === targetValue);
                const gainnum = Math.min(num, filteredCards.length);
                if (filteredCards.length > 0) {
                    const shuffled = filteredCards.sort(() => Math.random() - 0.5);
                    const selectedCards = shuffled.slice(0, gainnum);
                    return selectedCards;
                } else {
                    return [];
                }
            }
            const list = [
                setColor("〖选项一〗：从〖场上〗获得一张点数最小的牌，若你获得的是A，你回复一点体力且此技能本回合失效。"),
                setColor("〖选项二〗：从〖牌堆〗获得一张点数最小的牌，若你获得的是A，你回复一点体力且此技能本回合失效。"),
            ];
            const chooseButton = await player.chooseButton([setColor("〖朝镇〗") ,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    const hasEjPlayers = game.filterPlayer(current => {
                        return current.getCards("ej").length > 0;
                    });
                    return hasEjPlayers && hasEjPlayers.length > 0;
                } else if (button.link === 1) {
                    return ui.cardPile.childNodes.length > 0;;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                function getLink() {
                    let findedCards = [];
                    let enemysCards = [];
                    let friendsCards = [];
                    const hasEjPlayers = game.filterPlayer(current => {
                        return current.getCards("ej").length > 0;
                    });
                    if (hasEjPlayers && hasEjPlayers.length > 0) {
                        for(let p of hasEjPlayers) {
                            const ejCards = p.getCards("ej");
                            findedCards.push(...ejCards);
                        }
                    }
                    const hasEnemys = game.filterPlayer(current => {
                        return current.getCards("ej").length > 0 && get.attitude(player, current) < 2;
                    });
                    if (hasEnemys && hasEnemys.length > 0) {
                        for(let p of hasEnemys) {
                            const ejCards = p.getCards("ej");
                            enemysCards.push(...ejCards);
                        }
                    }
                    const hasFriends = game.filterPlayer(current => {
                        return current.getCards("ej").length > 0 && get.attitude(player, current) >= 2;
                    });
                    if (hasFriends && hasFriends.length > 0) {
                        for(let p of hasFriends) {
                            const ejCards = p.getCards("ej");
                            friendsCards.push(...ejCards);
                        }
                    }
                    if(enemysCards && enemysCards.length > 0) {
                        const findnumber_one = enemysCards.filter(card => get.number(card) === 1 && get.type(card) !== "delay");
                        if (findnumber_one && findnumber_one.length > 0) return 0;
                    }
                    if(findedCards && findedCards.length > 0) {//场上是否有点数一的牌
                        const findnumber_one = findedCards.filter(card => get.number(card) === 1);
                        if (findnumber_one && findnumber_one.length > 0) return 0;
                    }
                    const cards = specifyMin(1,'Pile');//牌堆是否有点数一的牌
                    if(cards && cards.length > 0) {
                        const number = get.number(cards[0]);
                        if (number === 1) {
                            return 1;
                        }
                    }
                    if(findedCards && findedCards.length > 0) {//均找不到点数一，且场上有牌。
                        if(enemysCards.length > 0 &&  friendsCards.length === 0) {
                            const dealycards = enemysCards.filter(card => get.type(card) === "delay");
                            const equipcards = enemysCards.filter(card => get.type(card) === "equip");
                            if(equipcards.length > dealycards.length) return 0;
                        }
                        if(enemysCards.length === 0 && friendsCards.length > 0) {
                            const dealycards = friendsCards.filter(card => get.type(card) === "delay");
                            const equipcards = friendsCards.filter(card => get.type(card) === "equip");
                            if(dealycards.length > equipcards.length) return 0;
                        }
                        if(enemysCards.length > 0 && friendsCards.length > 0) {
                            const dealycards_e = enemysCards.filter(card => get.type(card) === "delay");
                            const equipcards_e = enemysCards.filter(card => get.type(card) === "equip");
                            const dealycards_f = friendsCards.filter(card => get.type(card) === "delay");
                            const equipcards_f = friendsCards.filter(card => get.type(card) === "equip");
                            if(equipcards_e.length > equipcards_f.length || dealycards_f.length > dealycards_e.length) return 0;
                        }
                        return 1;
                    } else { 
                        return 1;
                    }
                }
                switch (button.link) {
                    case 0:
                        if (getLink() !== 0) return false;
                        if (getLink() == 0) return true;
                    case 1:
                        if (getLink() !== 1) return false;
                        if (getLink() == 1) return true;
                }
            })/*.set('forced', target !== player)*/.forResult();
            if (chooseButton.bool) {
                player.logSkill(event.name);
                const choices = chooseButton.links;
                if (choices.includes(0)) {
                    const cards = specifyMin(1,'Field');
                    if (cards && cards.length > 0) {
                        await player.gain(cards, "gain2");
                        const number = get.number(cards[0]);
                        if (number === 1) {
                            await player.recover();
                            player.tempDisSkills(event.name);
                        }
                    }
                } else if (choices.includes(1)) {
                    const cards = specifyMin();
                    if (cards && cards.length > 0) {
                        await player.gain(cards, "gain2");
                        const number = get.number(cards[0]);
                        if (number === 1) {
                            await player.recover();
                            player.tempDisSkills(event.name);
                        }
                    }
                }
            }
        },
        ai:{
            threaten:1.5,
        },
        "_priority":1314,
    },
    icelianjie: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            targetInRange: function (card, player, target) {
                if (!card.cards) return;
                for (const i of card.cards) {
                    if (i.hasGaintag("icelianjie_tag")) return true;
                }
            },
            cardUsable: function (card, player, target) {
                if (!card.cards) return;
                for (const i of card.cards) {
                    if (i.hasGaintag("icelianjie_tag")) return Infinity;
                }
            },
            aiOrder:function (player, card, num) {
                const cards = player.getCards("h");
                if(!cards.includes(card)) return num;
                const min_number = Math.min(...cards.map(card => get.number(card)));
                const max_number = Math.max(...cards.map(card => get.number(card)));
                if(cards.length >= player.maxHp) {
                    if(get.number(card) <= min_number) {
                        return num * 0.95;
                    } else if(get.number(card) > min_number && get.number(card) < max_number) {
                        const diffFromMin = get.number(card) - min_number;
                        const diffFromMax = max_number - get.number(card);
                        let weight = diffFromMin / (diffFromMin + diffFromMax);
                        let priorityBonus = (1 - weight) * num;
                        return num + priorityBonus + 2;
                    } else if(get.number(card) >= max_number) {
                        return num * 0.85;
                    }
                } else {
                    if(get.number(card) <= min_number) {
                        return num * 2;
                    } else if(get.number(card) > min_number && get.number(card) < max_number) {
                        return num;
                    } else if(get.number(card) >= max_number) {
                        return num * 0.85;
                    }
                }                
            },
        },
        marktext:"<font color= #AFEEEE>连捷</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #AFEEEE>连捷</font>",
        },
        trigger: {
            player: "useCardToPlayered",
        },
        unique: true,
        locked: false,
        direct: true,
        async init(player, skill) {

        },
        filter:function (event, player, name) {
            const cards = event.cards;
            if (!cards || !cards.length) return false;
            const findcards = cards.filter(card => card.original !== 'h');
            if(findcards.length > 0) return false;
            if(!event.targets || !event.targets.length) return false;
            const findtargets = game.filterPlayer(o => !player.getStorage('icelianjie').includes(o) && o.countCards('h') > 0);
            if(!findtargets || !findtargets.length) return false;
            const cards_h = player.getCards('h');
            if(!cards_h || !cards_h.length) return false;
            let num = 0;
            const number = get.number(event.card);
            if(number) num = number;
            const min_number = Math.min(...cards_h.map(card => get.number(card)));
            return num <= min_number;
        },
        async content(event, trigger, player) {
            const targets = game.filterPlayer(o => !player.getStorage('icelianjie').includes(o) && o.countCards('h') > 0);
            const prompt = setColor("是否发动〖连捷〗选择一名角色？");
            const result = await player.chooseTarget(prompt, function (card, player, target) {
                return targets.includes(target);
            }).set('ai', function (target) {
                const cards = player.getCards('h');
                const enemys = targets.filter(o => get.attitude(player, o) < 2).sort((a, b) => {
                    if (a.countCards('h') !== b.countCards('h')) return a.countCards('h') - b.countCards('h');
                    return a.hp - b.hp;
                });
                const friends = targets.filter(o => get.attitude(player, o) >= 2).sort((a, b) => {
                    if (b.countCards('h') !== a.countCards('h')) return b.countCards('h') - a.countCards('h');
                    return b.hp - a.hp;
                });
                function canUseCards () {
                    if (cards.length == 0) return false;
                    for(const card of cards) {
                        const cardTag = card.hasGaintag("icelianjie_tag");
                        for(const target of game.players) {
                            const effect = get.effect(target, card, player, player);
                            if(cardTag) {
                                if(effect > 0 && player.canUse(card, target, false, false)) return true;
                            } else {
                                if(effect > 0 && player.canUse(card, target, true, true)) return true;
                            }
                        }
                    }
                    return false;
                }
                if(cards.length >= player.maxHp) {
                    if(canUseCards ()) {
                        return false;
                    } else {
                        if (enemys && enemys.length > 0) {
                            return target == enemys[0];
                        } else {
                            return false;
                        }
                    }
                } else {
                    if (enemys && enemys.length > 0) {
                        return target == enemys[0];
                    } else if (friends && friends.length > 0) {
                        if(canUseCards ()) {
                            return target == friends[0];
                        } else {
                            return false;
                        }
                    } else {
                        return false;
                    }
                }
            })./*set('forced', true).*/forResult();
            if (result.bool) {
                const target = result.targets[0];
                if(!player.getStorage(event.name).includes(target)) {
                    player.line(target, 'ice');
                    player.markAuto(event.name, [target]);
                }
                const cards = target.getCards('h');
                const min_number = Math.min(...cards.map(card => get.number(card)));
                const finddeCards = cards.filter(card => get.number(card) === min_number);
                const card = finddeCards[Math.floor(Math.random() * finddeCards.length)];
                await player.chooseCardsToPile([card],'bottom');
                const Pcards = player.getCards('h');
                if(Pcards.length < player.maxHp) {
                    const Cards = get.cards(player.maxHp - Pcards.length);
                    await player.gain(Cards, "draw");
                    player.addGaintag(Cards, "icelianjie_tag");
                }
            }
        },
        ai:{
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten:1.5,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                target: function(card, player, target) {
                    //无
                },
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    const cards = player.getCards("h");
                    const min_number = Math.min(...cards.map(card => get.number(card)));
                    const max_number = Math.max(...cards.map(card => get.number(card)));
                    if(cards.length >= player.maxHp) {
                        if(get.number(card) <= min_number) {
                            return [1, 0.85];
                        } else if(get.number(card) > min_number && get.number(card) < max_number) {
                            const diffFromMin = get.number(card) - min_number;
                            const diffFromMax = max_number - get.number(card);
                            let weight = diffFromMin / (diffFromMin + diffFromMax);
                            let priorityBonus = (1 - weight) * player.maxHp;
                            return [1, priorityBonus];
                        } else if(get.number(card) >= max_number) {
                            return [1,0.95];
                        }
                    } else {
                        if(get.number(card) <= min_number) {
                            return [1, player.maxHp - cards.length];
                        } else if(get.number(card) > min_number && get.number(card) < max_number) {
                            return [1, player.maxHp - cards.length - 0.5];
                        } else if(get.number(card) >= max_number) {
                            return [1, 0.85];
                        }
                    }   
                },
            },
        },
        group: ["icelianjie_ change"],
        subSkill: {
            change: {
                trigger:{
                    source:["damageAfter"],
                    global:["phaseAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                init: async function (player, skill) {
                    if (!player.icelianjie_damage) player.icelianjie_damage = 0;
                },
                filter: function (event, player, name) {
                    if (name === "damageAfter") {
                        return event.num > 0;
                    } else if (name === "phaseAfter") {
                        return true;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time === "damageAfter") { 
                        player.icelianjie_damage ++;
                        let num = player.icelianjie_damage;
                        if (num > 5) player.icelianjie_damage = 5;
                    } else if (Time === "phaseAfter") {
                        player.icelianjie_damage = 0;
                        player.removeStorage('icelianjie');
                        player.unmarkSkill("icelianjie");
                        player.removeGaintag("icelianjie_tag");
                    }
                },
                sub: true,
                sourceSkill: "icelianjie",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    icejiangxian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #AFEEEE>将贤</font>",
        limited: true,
        skillAnimation:"epic",
        animationColor:"thunder",
        async init(player, skill) {
  
        },
        intro: {
            content: "limited",
            name: "<font color= #AFEEEE>将贤·限定技</font>",
        },
        enable: "phaseUse",
        unique:true,
        locked:true,
        filter:function (event, player) {
            return !player.storage.icejiangxian && (player.hasSkill("icechaozhen") || player.hasSkill("icelianjie"));
        },
        async content(event, trigger, player) {
            player.storage.icejiangxian = true;
            player.awakenSkill(event.name);
            player.addTempSkill("icejiangxian_source");
            player.addSkill("icejiangxian_change");
        },
        ai:{
            order: 15,
            threaten:1.5,
            result: {
                player: function (player, target) {
                    if(!player.hasSkill("icelianjie")) return 0;
                    const cards = player.getCards('hs');
                    if(cards.length === 0) return 0;
                    const lianjieCards = cards.filter(card => card.hasGaintag("icelianjie_tag"));
                    if(lianjieCards.length === 0) return 0;
                    const damageCards = lianjieCards.filter(card => get.tag(card, 'damage') >= 1);
                    if(damageCards.length === 0) return 0;
                    const numDamage = player.icelianjie_damage;
                    if(!numDamage || numDamage <= 0) return 0;
                    const targets = game.filterPlayer(o => get.attitude(player, o) < 2);
                    if(!targets || targets.length === 0) return 0;
                    let canUseDamage = [];
                    let canUseTargets = [];
                    for(let card of damageCards) {
                        for(const target of targets) {
                            const effect = get.effect(target, card, player, player);
                            if(effect > 0 && player.canUse(card, target, false, false)) {
                                if(!canUseDamage.includes(card)) canUseDamage.push(card);
                                if(!canUseTargets.includes(target)) canUseTargets.push(target);
                            }
                        }
                    }
                    if(!canUseDamage || canUseDamage.length === 0) return 0;
                    if(!canUseTargets || canUseTargets.length === 0) return 0;
                    const sortedTargets = canUseTargets.sort((a,b) => a.hp - b.hp);
                    const compareNum = sortedTargets[0].hp;
                    if(canUseDamage.length >= compareNum) {
                        return canUseDamage.length;
                    } else {
                        return 0;
                    }
                },
            },
        },
        subSkill: {
            source: {
                mark: true,
                marktext: "<font color= #AFEEEE>增伤</font>",
                onremove: true,
                intro: {
                    content:function(storage, player) {
                        const numDamage = player.icelianjie_damage;
                        return '本回合造成伤害的次数为：' + numDamage;
                    },
                    markcount:function(storage, player) {
                        return player.icelianjie_damage;
                    },
                    name: "<font color= #AFEEEE>将贤</font>",
                },
                trigger:{
                    player: "useCard",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter: function (event, player) {
                    let tags = ["icelianjie_tag"],
                        card = event.card;
                    return player.hasHistory("lose", function (evt) {
                        if (evt.getParent() != event) return false;
                        for (var i in evt.gaintag_map) {
                            for (var tag of evt.gaintag_map[i]) {
                                if (tags.includes(tag)) return true;
                            }
                        }
                        return false;
                    });
                },
                async content(event, trigger, player) {
                    let tags = ["icelianjie_tag"],
                        card = trigger.card;
                    player.hasHistory("lose", function (evt) {
                        if (evt.getParent() != trigger) return false;
                        for (var i in evt.gaintag_map) {
                            tags.removeArray(evt.gaintag_map[i]);
                        }
                        return tags.length == 0;
                    });
                    if (!tags.includes("icelianjie_tag")) {
                        if (get.tag(card, "damage") > 0) {
                            const numDamage = player.icelianjie_damage;
                            trigger.baseDamage += numDamage;
                            game.log(player, '使用的', trigger.card, '的伤害数值增加了', numDamage, '点');
                        }
                        player.update();
                    }
                },
                sub: true,
                sourceSkill: "icejiangxian",
                "_priority": Infinity,
            },
            change: {
                trigger:{
                    player:["phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter: function (event, player, name) {
                    return player.storage.icejiangxian;
                },
                async content(event, trigger, player) {
                    const list = [
                        setColor("〖选项一〗：失去〖朝镇〗。"),
                        setColor("〖选项二〗：失去〖连捷〗。"),
                    ];
                    const chooseButton = await player.chooseButton([setColor("〖将贤〗") ,
                        [list.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        if (button.link === 0) {
                            return player.hasSkill("icechaozhen");
                        } else if (button.link === 1) {
                            return player.hasSkill("icelianjie");
                        }
                    }).set("selectButton", 1).set("ai", async function (button) {
                        return button.link === 0;
                    }).set('forced', true).forResult();
                    if (chooseButton.bool) {
                        //player.logSkill('icejiangxian');
                        const choices = chooseButton.links;
                        if (choices.includes(0)) {
                            player.removeSkill("icechaozhen");
                            game.log(player,'发动','#g【将贤】','并失去了技能','#g【朝镇】');
                        } else if (choices.includes(1)) {
                            player.removeSkill("icelianjie");
                            game.log(player,'发动','#g【将贤】','并失去了技能','#g【连捷】');
                        }
                        player.removeSkill(event.name);
                    }
                },
                sub: true,
                sourceSkill: "icejiangxian",
                "_priority": Infinity,
            },
        },
        "_priority": -25,
    },
};