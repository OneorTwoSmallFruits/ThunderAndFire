import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../main.js';
/** @typedef {import('../../../extLib/settings//extConfig.js').Skill} extSkill */
const { 
    setColor, delay, fyShuffle, randomGet, randomGets,
    compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies, excCardsAudio, diyCardsAudio,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill}*/
const equipSkills = {
    TAF_yousijian_skill: {//幽思剑
        enable:["chooseToUse","chooseToRespond"],
        equipSkill: true,
        /**
         * @example get.info('TAF_yousijian_skill').getViewAs(game.me);
         */
        getViewAs:(player) => {
            const color = get.hpColor(player);
            let nature = undefined, shanName = 'shan';
            if(color === "yellow") {
                nature = "thunder";
                shanName = 'TAF_leishan';
            } else if(color === "red") {
                nature = "fire";
                shanName = 'TAF_huoshan';
            }
            const ejs = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []).filter(card => {
                const equip1 = player.getEquip(1);
                return (equip1 && get.itemtype(equip1) == `card`) ? card !== equip1 : true;
            });//bugfix
            if(!ejs.length) return [];
            const result = [], used = [];
            for(const card of ejs) {
                if(used.length >= 2) break;
                const viewAs = { name: undefined, nature: nature, isCard: true };
                if(get.type(card,null,false) == "equip") {
                    viewAs.name = 'sha';
                } else {
                    viewAs.name = shanName;
                }
                if(viewAs.name) {
                    const vCard = get.autoViewAs(viewAs, "unsure");
                    result.push(vCard);
                    used.push(viewAs.name);
                }
            }
            return result;
        },
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
            game.deleteFakeCards(tagCards);
        },
        updateYousiCards:(player, bool = true) => {
            const cleanUpVirtualCards = () => {
                const vCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
                game.deleteFakeCards(vCards);
            };
            if (bool !== true) {
                cleanUpVirtualCards();
                return;
            }
            const event = _status.event;
            if(!event || get.itemtype(event) !== "event") {
                cleanUpVirtualCards();
                return;
            }
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            }
            const filter = getFilter();
            if(!filter || typeof filter !== "function") {
                cleanUpVirtualCards();
                return;
            }
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            if (!ViewAs || !ViewAs.length) {
                cleanUpVirtualCards();
                return;
            }
            const createCards = [];


            const ejs = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []).filter(card => {
                const equip1 = player.getEquip(1);
                return (equip1 && get.itemtype(equip1) == `card`) ? card !== equip1 : true;
            });//bugfix
            
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, player, event)) continue;
                if(get.name(Vcard, false) == 'sha') {
                    const equips = ejs.filter(card => get.type(card,null,false) == "equip");
                    createCards.push(...equips);
                    break;
                } else {
                    const others = ejs.filter(card => get.type(card,null,false) != "equip");
                    createCards.push(...others);
                    break;
                }
            }
            const vCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
            const needUpdate = vCards.length !== createCards.length || vCards.some(card => !createCards.some(cardx => cardx.cardid == card._cardid));
            if (needUpdate) {
                game.deleteFakeCards(vCards);
                player.directgains(game.createFakeCards(createCards), null, "TAF_yousijian_tag");
            }
            const nowVCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
            for (const card of nowVCards) {
                card.style.border = '3px solid red';
                card.style.boxShadow = '0 0 10px 5px red';
                const id = card._cardid;
                if (id) {
                    const cardx = ejs.find(cardx => cardx.cardid == id);
                    const owner = get.owner(cardx);
                    if (owner && get.itemtype(owner) == "player") {
                        const name = owner.name;
                        player.addGaintag(card, name);
                    }
                }
            }
        },
        filter: (event, player) => {
            if(!event.filterCard || typeof event.filterCard !== "function") return false;
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            if (!ViewAs || !ViewAs.length) return false;
            return ViewAs.some(card => event.filterCard(card, player, event));
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            const vCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
            for(const Vcard of ViewAs) {
                if(filter(Vcard, player, event) && vCards.includes(card)) return true;
            }
            return false;
        },
        position: "hs",
        selectCard: 1,
        viewAs: function (cards, player) {
            if (cards.length) {
                const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
                const type = get.type(cards[0], null, false);
                if(type == "equip") {
                    return ViewAs.find(card => get.name(card, false) == 'sha');
                } else {
                    return ViewAs.find(card => get.name(card, false) != 'sha');
                }
            }
            return null;
        },
        check: (card) => {
            /**@type {Player} */
            const player = get.player();
            const event = get.event();
            if(!event || get.itemtype(event) !== "event") return 0;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            }
            const filter = getFilter();
            if(!filter || typeof filter !== "function") return 0;
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            if (!ViewAs || !ViewAs.length) return 0;
            const tagCards = player.getCards("s", card => card.hasGaintag("TAF_yousijian_tag"));
            if(!tagCards || !tagCards.length) return 0;
            let order = 0, useCard = undefined;
            const type = event.type;
            for(const Vcard of ViewAs){
                if(!filter(Vcard, player, event)) continue;
                const Vorder = get.order(Vcard, player);
                if(type === "phase" && Vorder > order && player.hasValueTarget(Vcard)) {
                    order = Vorder;
                    useCard = Vcard;
                } else {
                    useCard = Vcard;
                    break;
                }
            }
            if(!useCard) return 0;
            const values_f = [], bads_f = [] , others_f = [];
            const values_e = [], bads_e = [] , others_e = [];
            const ejs = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []).filter(card => {
                const equip1 = player.getEquip(1);
                return (equip1 && get.itemtype(equip1) == `card`) ? card !== equip1 : true;
            });//bugfix
            const addCardFunc = (card , target) => {
                const type = get.type(card, null, false);
                if(!target || get.itemtype(target) !== 'player') {
                    if(type === "equip") values_e.push(card);
                    else if(type === "delay") bads_e.push(card);
                    else others_e.push(card);
                } else {
                    const isFriend = get.attitude(player, target) >= 2;
                    if(type === "equip") {
                        if(isFriend) {
                            if(target.hasSkillTag('noe')) values_f.push(card);
                            else bads_f.push(card);
                        } else {
                            if(target.hasSkillTag('noe')) bads_e.push(card);
                            else values_e.push(card);
                        }
                    } else if(type === "delay") {
                        const eff = get.effect(target, card, target, target);
                        if(isFriend) {
                            if(eff > 0) bads_f.push(card);
                            else values_f.push(card);
                        } else {
                            if(eff <= 0) values_e.push(card);
                            else bads_e.push(card);
                        }
                    } else {
                        if(isFriend) others_f.push(card);
                        else others_e.push(card);
                    }
                }
            };
            for(const card of tagCards) {
                const olCard = ejs.find(cardx => cardx.cardid == card._cardid);
                if(olCard) {
                    const owner = get.owner(olCard);
                    addCardFunc(card, owner);
                } else {
                    addCardFunc(card);
                }
            }
            const sortedValueCards = values_f.concat(values_e, others_e, others_f);
            const sortedBadCards = bads_f.concat(bads_e);
            const hasBool = player.hasCards('hes', card => {
                const name = get.name(card, false), nature = get.nature(card, false);
                return name == get.name(useCard, false) && nature == get.nature(useCard, false);
            });
            if(!hasBool) {
                const valueCards = sortedValueCards.concat(sortedBadCards).slice(0, 1);
                if(valueCards.includes(card)) return 1;
                else return 0;
            } else {
                const valueCards = sortedValueCards.slice(0, 1); 
                if(valueCards.includes(card)) return 1;
                else return 0;
            }
        },
        precontent: async function (event, trigger, player) {
            player.when("useCard").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event.getParent() === event2.getParent();
            }).step(async (event2, trigger2, player2) => {
                const prompt = setColor(`〖幽思剑〗：请选择弃置一张牌。`);
                const heCards = player.getCards("he", card => {
                    const equip1 = player.getEquip(1);
                    return (equip1 && get.itemtype(equip1) == `card`) ? card !== equip1 : true;
                });//bugfix
                if(heCards.length) {
                    const result = await player.chooseToDiscard(prompt, 1, 'he', true, (card) => {
                        return heCards.includes(card);
                    }).set('ai', (card) => {
                        return - get.value(card);
                    }).forResult();
                }
                await player2.removeSkill(event2.name);
            });
            player.when({source: ["damageSource"],}).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event.getParent() === event2.getParent("chooseToUse");
            }).step(async (event2, trigger2, player2) => {
                const card2 = trigger2.card;
                if(card2 && get.name(card2, false) === "sha") {
                    const nature2 = get.nature(card2, false);
                    const card = event?.result?.card;
                    if(card && get.name(card, false) === "sha") {
                        const nature = get.nature(card, false);
                        if(nature2 === nature) {
                            const stat = player2.getStat("card");
                            if(stat["sha"] && typeof stat["sha"] == 'number') {
                                stat["sha"] --;
                                game.log(player2,'使用的', trigger2.card, '不计入使用次数。')
                            }
                        }
                    }
                }
                await player2.removeSkill(event2.name);
            });
        },
        onrespond: function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            event = event || _status.event;
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            const filter = event._backup.filterCard || event.filterCard;
            let cardName = "";
            for(const Vcard of ViewAs) {
                if(filter(Vcard, player, event)) {
                    const name = get.name(Vcard, false);
                    const nature = get.nature(Vcard, false) || "";
                    if(Vcard.name === 'sha') {
                        cardName = get.translation(nature) + get.translation(name);
                    } else {
                        cardName = get.translation(name);
                    }
                }
            }
            let end = "打出，并弃一张牌？";
            if(event.name === "chooseToUse") end = "使用，并弃一张牌？";
            const prompt = setColor(`是否要将其中一张牌当作一张〖${cardName}〗`);
            return prompt + end;
        },
        /** @param {Player} player */
        hiddenCard: function (player, name) {
            const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
            if (!ViewAs || !ViewAs.length) return false;
            for(const Vcard of ViewAs) {
                if(name === Vcard.name) return true;
            }
            return false;
        },
        ui:{
            controlBegin: async(event, player, skill) => {
                get.info('TAF_yousijian_skill').updateYousiCards(player);
            },
            controlEnd: async(event, player, skill) => {
                get.info('TAF_yousijian_skill').updateYousiCards(player, false);
            },
        },
        ai:{
            order: function (item, playerxx) {
                /**@type {Player} */
                let player = get.player();
                if(playerxx && get.itemtype(playerxx) === 'player') player = playerxx;
                const event = get.event();
                if(!event || get.itemtype(event) !== "event") return 0;
                const getFilter = () =>{
                    let filter = event?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = event?.filterCard;
                    }
                    return filter;
                }
                const filter = getFilter();
                if(!filter || typeof filter !== "function") return 0;
                const ViewAs = get.info('TAF_yousijian_skill').getViewAs(player);
                if (!ViewAs || !ViewAs.length) return 0;
                let order = 0, useCard = undefined;
                const type = event.type;
                for(const Vcard of ViewAs) {
                    if(!filter(Vcard, player, event)) continue;
                    const Vorder = get.order(Vcard, player);
                    if(type === "phase" && Vorder > order && player.hasValueTarget(Vcard)) {
                        order = Vorder;
                        useCard = Vcard;
                    } else {
                        order = Vorder;
                        useCard = Vcard;
                        break;
                    }
                }
                if(!useCard) return 0;
                const createCards = [];
                const ejs = game.players.flatMap(o => o.isIn()? o.getCards('ej') : []).filter(card => {
                    const equip1 = player.getEquip(1);
                    return (equip1 && get.itemtype(equip1) == `card`) ? card !== equip1 : true;
                });//bugfix
                if(get.name(useCard, false) == 'sha') {
                    const equips = ejs.filter(card => get.type(card,null,false) == "equip");
                    createCards.push(...equips);
                } else {
                    const others = ejs.filter(card => get.type(card,null,false) != "equip");
                    createCards.push(...others);
                }
                if(!createCards.length) return 0;
                const values_f = [], bads_f = [] , others_f = [];
                const values_e = [], bads_e = [] , others_e = [];
                const addCardFunc = (card , target) => {
                    const type = get.type(card, null, false);
                    if(!target || get.itemtype(target) !== 'player') {
                        if(type === "equip") values_e.push(card);
                        else if(type === "delay") bads_e.push(card);
                        else others_e.push(card);
                    } else {
                        const isFriend = get.attitude(player, target) >= 2;
                        if(type === "equip") {
                            if(isFriend) {
                                if(target.hasSkillTag('noe')) values_f.push(card);
                                else bads_f.push(card);
                            } else {
                                if(target.hasSkillTag('noe')) bads_e.push(card);
                                else values_e.push(card);
                            }
                        } else if(type === "delay") {
                            const eff = get.effect(target, card, target, target);
                            if(isFriend) {
                                if(eff > 0) bads_f.push(card);
                                else values_f.push(card);
                            } else {
                                if(eff <= 0) values_e.push(card);
                                else bads_e.push(card);
                            }
                        } else {
                            if(isFriend) others_f.push(card);
                            else others_e.push(card);
                        }
                    }
                };
                for(const card of createCards) {
                    addCardFunc(card, get.owner(card));
                }
                const sortedValueCards = values_f.concat(values_e, others_e, others_f);
                const sortedBadCards = bads_f.concat(bads_e);
                const hasBool = player.hasCards('hes', card => {
                    const name = get.name(card, false), nature = get.nature(card, false);
                    return name == get.name(useCard, false) && nature == get.nature(useCard, false);
                });
                if(!hasBool) {
                    const valueCards = sortedValueCards.concat(sortedBadCards).slice(0, 1);
                    if(!valueCards.length) return 0;
                    return order;
                } else {
                    const valueCards = sortedValueCards.slice(0, 1); 
                    if(!valueCards.length) return 0;
                    return player.hasSkillTag('noh') ? order * 1.125 : order * 0.875;
                }
            },
            useFakeCard: async (skill, event, player, result) => {

            },
            result: {
                player: function(player, target, card) {
                    return 1;
                },
            },
        },
        "_priority": -25,
    },
    TAF_zijinyi_skill: {//子衿衣
        equipSkill: true,
        trigger: {
            player: ["equipAfter"],
            global: ["phaseEnd"],
        },
        forced: true,
        filter: function (event, player, name) {
            /**@type {Player[]} */
            const allPlayers = game.players.concat(game.dead);
            if(allPlayers.some(o => o.getVCards("e", { name: "TAF_zijinyi" }).length > 0)) {
                if(name === "phaseEnd") return true;
                return event.card && get.name(event.card, false) === "TAF_zijinyi";
            }
            return false;
        },
        async content(event, trigger, player) {
            get.info({name:'TAF_zijinyi'},false).updateZiJinyi();
            const cards = player.getVCards("e", { name: "TAF_zijinyi" });
            while(cards.length > 0) {
                const vcard = cards.shift();
                const info = get.info(vcard, false);
                if(info && info.getChangeEvt && typeof info.getChangeEvt === "function") {
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip2") {
                        const prompt = `我获得了《${get.translation(toEquip)}》的效果哦！`;
                        player.chat(prompt);
                    }
                }
                break;
            }
        },
        "_priority": -50,
    },
    TAF_jinshangtianhua_skill: {//锦上添花
        enable:["chooseToUse","chooseToRespond"],
        equipSkill: true,
        /**@param {Player} player */
        getViewAs: function (player) {
            let list = [];
            const cards = player.getCards("h").filter(card => {
                const type = get.type(card);
                return type === "basic" || type === "trick";
            });
            /** @type {Object.<string, Card[][]>}*/
            const comboMap = player.getSequentialCards(cards, 2, true, (comboCards) => {
                let disable = true;
                for (let i = 0; i < comboCards.length; i++) {
                    const card = comboCards[i];
                    const name = get.name(card, player);
                    const nature = get.nature(card, player);
                    const Vcard = { name: name, nature: nature, isCard: true, jinshangtianhua : true };
                    if(!list.some(item => item.name === name && item.nature === nature)) {
                        const ViewAs = get.autoViewAs(Vcard, "unsure");
                        list.push(ViewAs);
                    }
                    disable = false;
                }
                return disable ? false : true;
            });
            return list;
        },
        filter: function(event, player) {
            /**@type {VCard []} */
            const ViewAs = get.info('TAF_jinshangtianhua_skill').getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return ViewAs.some(card => event.filterCard(card,player,event));
        },
        /** @param {VCard} card @param {Player} player */
        getChooseComboMap(card, player) {
            if( player && get.itemtype(player) === "player") {
                player = player;
            } else {
                player = get.player();
            }
            const cards = player.getCards("h").filter(card => {
                const type = get.type(card);
                return type === "basic" || type === "trick";
            });
            /** @type {Object.<string, Card[][]>}*/
            const comboMap = player.getSequentialCards(cards, 2, true, (comboCards) => {
                return comboCards.some(cardx => {
                    const namex = get.name(cardx, player);
                    const naturex = get.nature(cardx, player);
                    return namex === card.name && naturex === card.nature;
                });
            });
            return comboMap;
        },
        /** @param {VCard} card  @param {Player} player */
        getValueComboCards(card, player) {
            let valueComboCards = [];
            const getUseValueCards = [], getDisValueCards = [];
            /** @type {Object.<string, Card[][]>}*/
            const comboMap = get.info('TAF_jinshangtianhua_skill').getChooseComboMap(card, player);
            for (const key in comboMap) {
                const combo = comboMap[key];
                for(const cards of combo) {
                    const findcard = cards.filter(cardx => {
                        const namex = get.name(cardx, player);
                        const naturex = get.nature(cardx, player);
                        return namex === card.name && naturex === card.nature;
                    })[0];
                    const otherCard = cards.filter(cardx => cardx !== findcard)[0];
                    if (otherCard && get.itemtype(otherCard) === "card") {
                        if(player.hasValueTarget(otherCard,true,false)) {
                            if(!getUseValueCards.includes(otherCard)) getUseValueCards.push(otherCard);
                        } else {
                            if(!getDisValueCards.includes(otherCard)) {
                                const allActAliveCards = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan", "tao","jiu"];
                                const name = get.name(otherCard, player);
                                if(!allActAliveCards.includes(name) && get.value(otherCard, player) < 5) {
                                    getDisValueCards.push(otherCard);
                                }
                            }
                        }
                    }
                }
            }
            const sortedUseValues = getUseValueCards.sort((a, b) => player.getUseValue(b,true,false) - player.getUseValue(a,true,false));
            const sortedDisValues = getDisValueCards.sort((a, b) => get.value(a, player) - get.value(b, player));
            const findVauleCards = getUseValueCards.concat(sortedDisValues);
            if(!findVauleCards.length) return valueComboCards;
            const valueScardx = findVauleCards[0];
            for (const key in comboMap) {
                const combo = comboMap[key];
                for(const cards of combo) {
                    if(cards.some(cardx => {
                        const namex = get.name(cardx, player);
                        const naturex = get.nature(cardx, player);
                        return namex === card.name && naturex === card.nature;
                    }) && cards.includes(valueScardx)) {
                        valueComboCards = cards;
                        break;
                    }
                }
            }
            return valueComboCards;
        },
        /**@param {Player} NowPlayer @param {GameEvent} event */
        getValueButtons(NowPlayer, event){
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0}; 
            /**@type {VCard []} */
            const ViewAs = get.info('TAF_jinshangtianhua_skill').getViewAs(NowPlayer);
            if(!ViewAs || ViewAs.length === 0) return result;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            };
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return result;
            const type = event.type;
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, NowPlayer, event)) continue;
                /**@type {Card []} */
                const getValueComboCards = get.info('TAF_jinshangtianhua_skill').getValueComboCards(Vcard, NowPlayer);
                if(!getValueComboCards || getValueComboCards.length === 0) continue;
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.hasValueTarget(Vcard)) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [Vcard];
                            result.chooseCards = getValueComboCards;
                            result.order = Vorder;
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(NowPlayer, dying) >= 2) {
                        result.bool = true;
                        result.buttonCards = [Vcard];
                        result.chooseCards = getValueComboCards;
                        result.order = 13;
                        break;
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [Vcard];
                    result.chooseCards = getValueComboCards;
                    result.order = 2;
                    break;
                }
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖锦上添花〗：请选择视为使用或打出的牌：");
                let list = [];
                const filter = event.filterCard;
                /**@type {VCard []} */
                const ViewAs = get.info('TAF_jinshangtianhua_skill').getViewAs(player);
                for(const card of ViewAs) {
                    if(!event.filterCard(card,player,event)) continue;
                    list.push(card);
                }
                if (list.length === 0) return;
                return ui.create.dialog(prompt, [list, "vcard"]);
            },
            check: function (button) {
                /**@type {VCard} */
                const card = button.link;
                /**@type {Player} */
                const NowPlayer = get.player();
                const parent = get.event().getParent();
                const result = get.info('TAF_jinshangtianhua_skill').getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            /** @param {*} links @param {Player} player */
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                /** @type {Object.<string, Card[][]>}*/
                const comboMap = get.info('TAF_jinshangtianhua_skill').getChooseComboMap(viewAs, player);
                return {
                    audio: "TAF_jinshangtianhua_skill",
                    popname: true,
                    /**@param {Card} card*/
                    filterCard: function (card) {
                        const selectedCards = ui.selected.cards;
                        for(const key in comboMap) {
                            const combo = comboMap[key];
                            for(const cards of combo) {
                                if(selectedCards.length === 0) {
                                    if(cards.includes(card)) return true;
                                } else if(selectedCards.length === 1) {
                                    const firstCard = selectedCards[0];
                                    if(cards.includes(firstCard)) {
                                        if(cards.includes(card)) return true;
                                    }
                                }
                            }
                        }
                        return false;
                    },
                    position: "h",
                    selectCard: 2,
                    complexCard: true,
                    /**@param {Card[]} cards @param {Player} player */
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    ai1: function (card) {
                        /**@type {Player} */
                        const NowPlayer = get.player();
                        const result = get.info('TAF_jinshangtianhua_skill').getValueButtons(NowPlayer,get.event());
                        if(!result.bool) return 0;
                        const chooseCards = result.chooseCards;
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    },
                    precontent: async function (event, trigger, player) {
                        const result = event.result;
                        if(result.bool) {
                            const newTrigger = {
                                player:["useCardAfter","respondAfter"]
                            };
                            player.when(newTrigger).filter((event2, player2,name2) => {
                                return event2.getParent() == event.getParent();
                            }).step(async (event2, trigger2, player2) => {
                                const findOtherCard =  () => {
                                    const card = trigger2.card;
                                    const name = get.name(card, player2);
                                    const nature = get.nature(card, player2);
                                    const findCard = trigger2.cards.filter(card => {
                                        const namex = get.name(card, player2);
                                        const naturex = get.nature(card, player2);
                                        return namex === name && naturex === nature;
                                    })[0];
                                    /**@type {Card} */
                                    const otherCard = trigger2.cards.filter(card => card !== findCard)[0];
                                    if (otherCard && get.itemtype(otherCard) === "card") {
                                        return otherCard;
                                    } else {
                                        return null;
                                    }
                                };
                                const otherCard = findOtherCard();
                                if (otherCard && otherCard !== null) {
                                    const skillPrompt = setColor("〖锦上添花〗：是否要使用此牌(无次数限制)？否则，获得至多一张同此牌点数的牌。") ;
                                    const result = await player2.chooseCardsToUse(otherCard,skillPrompt,'nocount').forResult();
                                    if(!result.bool) {
                                        const number = get.number(otherCard, player2);
                                        const getCards = player2.specifyCards_new(number,1);
                                        if(getCards && getCards.length) {
                                            await player2.gain(getCards,"gain2");
                                        }
                                    }
                                }
                                await player2.removeSkill(event2.name);
                            });
                        }
                    },
                    onrespond: function (event,player) {

                    },
                    onuse: async function (result, player) {

                    },
                };
            },
            prompt: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return setColor("将两张点数相连的「基本或普通锦囊」手牌当作「"+ get.translation(viewAs) + "」使用或打出。");
            },
        },
        /** @param {Player} player */
        hiddenCard: function (player, name) {
            const ViewAs = get.info('TAF_jinshangtianhua_skill').getViewAs(player);
            if(ViewAs.length > 0) {
                for(const card of ViewAs) {
                    if(card.name === name) return true;
                }
            }
            return false;
        },
        ai:{
            /**  @param {string} item  @param {Player} player */
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                let order = 0;
                const result = get.info('TAF_jinshangtianhua_skill').getValueButtons(NowPlayer,get.event());
                if(result.bool) {
                    order = result.order * 1.125;
                }
                return order;
            },
            result: {
                /**@param {Player} player @param {VCard} card */
                player: function(player, target, card) {
                    return get.order('TAF_jinshangtianhua_skill',player);
                },
            },
        },
        "_priority": -25,
    },
    sanjianORzhanyao_attack: {//破防BUFF
        marktext: "※",
        intro: {
            content: "当前防具技能已失效",
        },
        async init(player, skill) {
            if(!player.storage.sanjianORzhanyao_attack) player.storage.sanjianORzhanyao_attack = [];
        },
        onremove: true,
        trigger: {
            player: ["damage","damageCancelled","damageZero"],
            source: ["damage","damageCancelled","damageZero"],
            target: ["shaMiss","useCardToExcluded","useCardToEnd","eventNeutralized"],
            global: ["useCardEnd"],
        },
        cardSkill: true,
        firstDo: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        filter(event, player) {
            const evt = event.getParent("useCard", true, true);
            if (evt && evt.effectedCount < evt.effectCount) return false;
            return player.storage.sanjianORzhanyao_attack && event.card && player.storage.sanjianORzhanyao_attack.includes(event.card) && (event.name != "damage" || event.notLink());
        },
        async content(event, trigger, player) {
            player.storage.sanjianORzhanyao_attack.remove(trigger.card);
            if (!player.storage.sanjianORzhanyao_attack.length) player.removeSkill("sanjianORzhanyao_attack");
        },
        ai: {
            "unequip2": true,
        },
        "_priority": Infinity,
    },
    TAF_sanjianliangrendao_skill: {//三尖两刃刀
        mod:{
            selectTarget: (card, player, range) => {
                if(card && card.TAF_sanjianliangrendao && card.TAF_sanjianliangrendao === true) {
                    range[1] += 2;
                }
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        equipSkill: true,
        filter: (event, player) => {
            if(!event.filterCard || typeof event.filterCard !== "function") return false;
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_sanjianliangrendao: true };
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_sanjianliangrendao');
            return event.filterCard(get.autoViewAs(Vcard, "unsure"), player, event) && cards.length > 1;
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_sanjianliangrendao');
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_sanjianliangrendao: true };
            return filter(get.autoViewAs(Vcard, "unsure"), player, event) && cards.includes(card);
        },
        position: "he",
        selectCard: 2,
        complexCard: true,
        viewAs: function (cards, player) {
            if (cards.length) {
                return { 
                    name: 'sha', 
                    nature: 'thunder', 
                    isCard: true,
                    cards: cards,
                    TAF_sanjianliangrendao: true 
                };
            }
            return null;
        },
        /**@param {Player} NowPlayer @param {GameEvent} eventx */
        getValueCards(NowPlayer, eventx){
            const result = { bool: false, cards: [], order: 0 };
            /**@type {Player} */
            let player = get.player();
            if(NowPlayer && get.itemtype(NowPlayer) === 'player') player = NowPlayer;
            let event = get.event();
            if(eventx && get.itemtype(eventx) == "event") event = eventx;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            };
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return result;
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_sanjianliangrendao: true };
            const viewAs = get.autoViewAs(Vcard, "unsure");
            if(!filter(viewAs, player, event)) return result;
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_sanjianliangrendao');
            if(cards.length < 2) return result;
            const sortedCards = cards.sort((a, b) => get.value(a, player) - get.value(b, player));
            const valueCards = sortedCards.filter(card => !player.canSaveCard(card, player));
            if(valueCards.length < 2) return result;
            const Vorder = get.order(viewAs, player);
            const type = event.type;
            if(type === "phase") {
                if (Vorder > 0) {
                    const bool = game.hasPlayer2(o => {
                        if(extGet.checkTargetHas(o,'杨戬')) return false;
                        return player.canUse(viewAs, o, true, false) && get.effect(o, viewAs, player, player) > 0;
                    });
                    if(!bool) return result;
                    result.bool = true;
                    result.cards = valueCards.slice(0, 2);
                    result.order = Vorder + 0.5;
                }
            } else {
                const shas = player.getCards("hes", card => get.name(card, player) === 'sha');
                if(shas.length) {
                    const bool = game.hasPlayer2(o => {
                        if(extGet.checkTargetHas(o,'杨戬')) return false;
                        return player.canUse(viewAs, o, true, false) && get.effect(o, viewAs, player, player) > 0;
                    });
                    if(!bool) return result;
                    result.bool = true;
                    result.cards = valueCards.slice(0, 2);
                    result.order = Vorder + 0.5;
                } else {
                    result.bool = true;
                    result.cards = valueCards.slice(0, 2);
                    result.order = Vorder + 0.5;
                }
            }
            //get.info("TAF_sanjianliangrendao_skill").getValueCards(game.me);
            return result;
        },
        check: (card) => {
            const player = get.owner(card);
            const result = get.info("TAF_sanjianliangrendao_skill").getValueCards(player);
            if(!result.bool || !result.cards || result.cards.length !== 2) return 0;
            if(result.cards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const chatlist = [
                '我那三尖两刃枪有些钝了，正好帮我磨琢一番！',
                '我是真心实意，讨厌你的伪善！',
                '逆天而行，便是绝路！',
            ];
            await player.tryYJCardAudio('TAF_sanjianliangrendao_skill', chatlist);
            player.when("useCard").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const targets = trigger2.targets;
                if(targets && Array.isArray(targets)) {
                    const yjs = targets.filter(o => extGet.checkTargetHas(o,'杨戬'));
                    if(yjs.length) {
                        game.log(player2,'使用的', trigger2.card, '对', yjs , '无效。');
                        trigger2.targets = targets.filter(o => !yjs.includes(o));
                    }
                }
                trigger2.effectCount ++;
            });
            player.when("useCardToPlayered").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent().getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const targets = trigger2.getParent()?.targets;
                if(targets && Array.isArray(targets)) {
                    const yjs = targets.filter(o => extGet.checkTargetHas(o,'杨戬'));
                    if(yjs.length) {
                        game.log(player2,'使用的', trigger2.card, '对', yjs , '无效。');
                        trigger2.getParent().targets = targets.filter(o => !yjs.includes(o));
                    }
                }
            });
            player.when("respondAfter").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const targets = game.filterPlayer2(o => {
                    if(extGet.checkTargetHas(o,'杨戬') || o == player2) return false;
                    return player2.canUse(trigger2.card, o, true, false);
                });
                if(targets.length) {
                    const prompt = setColor('〖三尖两刃刀〗：是否选择一名角色对其使用此〖雷杀〗(无视目标防具)？');
                    const result = await player2.chooseTarget(prompt, 1, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', (target) => {
                        return get.damageEffect(target, player2, player2, "thunder");
                    }).forResult();
                    if(result.bool && result.targets && result.targets.length) {
                        player2.logSkill('TAF_sanjianliangrendao_skill', result.targets, 'thunder');
                        const srts = [
                            '你的招，太老了！',
                            '猢狲，你那些跳圈做戏的把式，全使出来罢。',
                            '躲不过这刀，还不如再来过！',
                            '你得谢我，没有对花果山赶尽杀绝。',
                        ];
                        const str = srts[Math.floor(Math.random() * srts.length)];
                        await player2.tryYJCardAudio(str,str);
                        const next = player2.useCard(trigger2.card, result.targets, "noai").set('cards', trigger2.cards);
                        player2.when("useCardToPlayered").assign({ lastDo: true }).filter((event3, player3, name3) => {
                            return event3.getParent() === next;
                        }).step(async (event3, trigger3, player3) => {
                            if(!extGet.checkTargetHas(trigger3.target,'杨戬')) {
                                trigger3.target.addTempSkill("sanjianORzhanyao_attack");
                                trigger3.target.storage.sanjianORzhanyao_attack.add(trigger3.card);
                                trigger3.target.markSkill("sanjianORzhanyao_attack");
                            }
                        });
                        await next;
                    }
                }
            });
        },
        onrespond: function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            event = event || _status.event;
            const name = event.name;
            const prompt = setColor("〖三尖两刃刀〗：是否要将两张牌面信息含〖杀〗的牌当作一张〖雷杀〗使用或打出？");
            let prompt2 = "";
            if(name === "chooseToRespond") {
                prompt2 = setColor("打出后：可选择一名合法目标对其使用此〖雷杀〗(无视目标防具)。");
            } else if(name === "chooseToUse") {
                prompt2 = setColor("使用时：此〖雷杀〗额外结算一次并可额外选择两个目标。");
            }
            return prompt + prompt2;
        },
        hiddenCard: function (player, name) {
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_sanjianliangrendao');
            if(name === "sha") return cards.length > 1;
            return false;
        },
        ai:{
            respondSha:true,
            skillTagFilter:function (player, tag) {
                const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_sanjianliangrendao');
                if (tag === "respondSha") return cards.length > 1;
                return false;
            },
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                const result = get.info("TAF_sanjianliangrendao_skill").getValueCards(player);
                if(!result.bool || !result.cards || result.cards.length !== 2) return 0;
                return result.order;
            },
            effect: {
                player: function(card, player, target) {
                    if(!card || typeof card !== "object" || card == null) return;
                    if(!('TAF_sanjianliangrendao' in card)) return;
                    if(extGet.checkTargetHas(target,'杨戬')) return "zeroplayertarget";
                    const others = game.filterPlayer2(o => {
                        if(extGet.checkTargetHas(o,'杨戬')) return false;
                        if(o === target || o === player) return false;
                        return get.attitude(player, o) < 2 && player.canUse(card, o, true, false);
                    });
                    const add = Math.min(2, others.length);
                    return get.attitude(player, target) < 2 ? [2, add] : [1, -3];
                },
            },
        },
        "_priority": -25,
    },
    TAF_zhanyaojian_skill: {//斩妖剑
        enable:["chooseToUse","chooseToRespond"],
        equipSkill: true,
        filter: (event, player) => {
            if(!event.filterCard || typeof event.filterCard !== "function") return false;
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_zhanyaojian: true };
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_zhanyaojian');
            return event.filterCard(get.autoViewAs(Vcard, "unsure"), player, event) && cards.length > 0;
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_zhanyaojian');
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_zhanyaojian: true };
            return filter(get.autoViewAs(Vcard, "unsure"), player, event) && cards.includes(card);
        },
        position: "he",
        selectCard: 1,
        complexCard: true,
        viewAs: function (cards, player) {
            if (cards.length) {
                return { 
                    name: 'sha', 
                    nature: 'thunder', 
                    isCard: true,
                    cards: cards,
                    TAF_zhanyaojian: true 
                };
            }
            return null;
        },
        /**@param {Player} NowPlayer @param {GameEvent} eventx */
        getValueCards(NowPlayer, eventx){
            const result = { bool: false, cards: [], order: 0 };
            /**@type {Player} */
            let player = get.player();
            if(NowPlayer && get.itemtype(NowPlayer) === 'player') player = NowPlayer;
            let event = get.event();
            if(eventx && get.itemtype(eventx) == "event") event = eventx;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            };
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return result;
            const Vcard = {name: 'sha', nature: 'thunder', isCard: true, cards: [], TAF_zhanyaojian: true };
            const viewAs = get.autoViewAs(Vcard, "unsure");
            if(!filter(viewAs, player, event)) return result;
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_zhanyaojian');
            if(!cards.length) return result;
            const sortedCards = cards.sort((a, b) => get.value(a, player) - get.value(b, player));
            const valueCards = sortedCards.filter(card => !player.canSaveCard(card, player));
            if(!valueCards.length) return result;
            const Vorder = get.order(viewAs, player);
            const type = event.type;
            if(type === "phase") {
                if (Vorder > 0) {
                    const bool = game.hasPlayer2(o => {
                        if(extGet.checkTargetHas(o,'杨戬')) return false;
                        return player.canUse(viewAs, o, true, false) && get.effect(o, viewAs, player, player) > 0;
                    });
                    if(!bool) return result;
                    result.bool = true;
                    result.cards = valueCards.slice(0, 1);
                    result.order = Vorder + 0.5;
                }
            } else {
                const shas = player.getCards("hes", card => get.name(card, player) === 'sha');
                if(!shas.length) {
                    result.bool = true;
                    result.cards = valueCards.slice(0, 1);
                    result.order = Vorder + 0.5;
                }
            }
            //get.info("TAF_zhanyaojian_skill").getValueCards(game.me);
            return result;
        },
        check: (card) => {
            const player = get.owner(card);
            const result = get.info("TAF_zhanyaojian_skill").getValueCards(player);
            if(!result.bool || !result.cards || result.cards.length !== 1) return 0;
            if(result.cards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const chatlist = ['风起影动！','念起觉迟！',];
            await player.tryYJCardAudio('TAF_zhanyaojian_skill', chatlist);
            player.when("useCard").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const targets = trigger2.targets;
                if(targets && Array.isArray(targets)) {
                    const yjs = targets.filter(o => extGet.checkTargetHas(o,'杨戬'));
                    if(yjs.length) {
                        game.log(player2,'使用的', trigger2.card, '对', yjs , '无效。');
                        trigger2.targets = targets.filter(o => !yjs.includes(o));
                    }
                }
            });
            player.when("useCardToPlayered").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent().getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const targets = trigger2.getParent()?.targets;
                if(targets && Array.isArray(targets)) {
                    const yjs = targets.filter(o => extGet.checkTargetHas(o,'杨戬'));
                    if(yjs.length) {
                        game.log(player2,'使用的', trigger2.card, '对', yjs , '无效。');
                        trigger2.getParent().targets = targets.filter(o => !yjs.includes(o));
                    }
                }
                if(!extGet.checkTargetHas(trigger2.target,'杨戬')) {
                    trigger2.target.addTempSkill("sanjianORzhanyao_attack");
                    trigger2.target.storage.sanjianORzhanyao_attack.add(trigger2.card);
                    trigger2.target.markSkill("sanjianORzhanyao_attack");
                }
            });
            player.when("useCardAfter").assign({ firstDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const evts = player2.getHistory("sourceDamage", evt => {
                    if(!evt.card) return false;
                    if(!evt.num || evt.num <= 0) return false;
                    const parent = evt.getParent("useCard");
                    if(parent && get.itemtype(parent) == 'event') {
                        return parent.getParent() == trigger2.getParent();
                    }
                    return false;
                });
                if(evts.length) {
                    /**@type {Player[]} */
                    let targets = [...new Set(evts.map(evt => evt.player))];
                    targets = targets.filter(o =>{
                        if(get.itemtype(o) !== 'player') return false;
                        if(!o.isIn()) return false;
                        if(extGet.checkTargetHas(o,'杨戬')) return false;
                        return o.getDiscardableCards(player2, "he").length > 0;
                    });
                    if(targets.length) {
                        const prompt = setColor('〖斩妖剑〗：是否弃置一名目标角色一张牌，若弃置的牌牌面信息含〖杀〗，则此杀不计入次数？');
                        const result = await player2.chooseTarget(prompt, 1, (card, player, target) => {
                            return targets.includes(target);
                        }).set('ai', (target) => {
                            return get.attitude(player2, target) < 2;
                        }).forResult();
                        if(result.bool && result.targets && result.targets.length) {
                            for(const target of result.targets) {
                                const chooseAI = () => {
                                    const values = [];
                                    const isFriend = get.attitude(player2, target) >= 2;
                                    /**@type {Card[]} */
                                    const es = target.getDiscardableCards(player2, "e");
                                    /**@type {Card[]} */
                                    const hs = target.getDiscardableCards(player2, "h");
                                    const shownCards = hs.filter(card => {
                                        if(get.is.shownCard(card)) return true;
                                        return player2.hasSkillTag("viewHandcard", null, target, true);
                                    });
                                    const allCards = es.concat(hs);
                                    const allshowns = es.concat(shownCards);
                                    if(isFriend) {
                                        const sorted = allCards.sort((a,b) => get.value(a, target) - get.value(b, target));
                                        return [sorted[0]];
                                    } else {
                                        if(allshowns.length) {
                                            const sorted = allshowns.sort((a,b) => get.value(b, target) - get.value(a, target));
                                            for(const card of sorted) {
                                                if(values.length) break;
                                                if(extGame.checkCardHasSha(card, target)) {
                                                    values.push(card);
                                                    break
                                                }
                                            }
                                            for(const card of sorted) {
                                                if(values.length) break;
                                                if(target.canSaveCard(card, target)) {
                                                    values.push(card);
                                                    break;
                                                }
                                            }
                                            if(values.length) {
                                                return values;
                                            } else {
                                                return [sorted[0]];
                                            }
                                        }
                                        return [extFunction.randomGet(allCards)];
                                    }
                                };
                                const valueCards = chooseAI();
                                const chooseCard = await player2.discardPlayerCard(target, 1, 'he', true).set('ai', (button) =>{
                                    const card = button.link;
                                    if(valueCards.includes(card)) return 1;
                                    else return 0;
                                }).forResult();
                                if(chooseCard.bool && chooseCard.cards && chooseCard.cards.length) {
                                    player2.logSkill('TAF_zhanyaojian_skill', target, 'thunder');
                                    const srts = [
                                        '熊罴许的长生，看来是假的！',
                                        '与妖结党，必失人心！',
                                        '弄刀玩火的小妖，不配在我眼前跳！',
                                        '我说谁是妖怪，谁就是妖怪！',
                                    ];
                                    const str = srts[Math.floor(Math.random() * srts.length)];
                                    await player2.tryYJCardAudio(str,str);
                                    const bool = chooseCard.cards.some(card => extGame.checkCardHasSha(card, target));
                                    if(bool) {
                                        const stat = player2.getStat("card"), name = trigger2.card.name;
                                        if (typeof stat[name] == "number") {
                                            player2.getStat("card")[name] --;
                                            game.log(player2, "弃置了", target, "的", chooseCard.cards, "，牌面信息含〖杀〗，则", player2,"使用的", trigger2.card, "不计入次数。");
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            });
        },
        onrespond: function () {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            const prompt = setColor("〖斩妖剑〗：是否要将一张牌面信息含〖杀〗牌当作一张〖雷杀〗使用或打出(无视目标防具)？造成伤害后可弃置目标角色一张牌，若弃置的牌牌面信息含〖杀〗，则此杀不计入次数。");
            return prompt;
        },
        /** @param {Player} player */
        hiddenCard: function (player, name) {
            const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_zhanyaojian');
            if(name === "sha") return cards.length > 0;
            return false;
        },
        ai:{
            respondSha:true,
            unequip_ai: true,
            skillTagFilter:function (player, tag, arg) {
                switch(tag) {
                    case "respondSha":
                        const cards = extGet.shaInfoCards(player,'he').filter(card => card.name !== 'TAF_zhanyaojian');
                        return cards.length > 0;
                    case "unequip_ai":
                        if(!arg || !arg.card) return false;
                        if(arg.target && extGet.checkTargetHas(arg.target,'杨戬')) return false;
                        return arg.card.name === "sha" && arg.card.TAF_zhanyaojian === true;
                    default:
                        return false;
                }
            },
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                const result = get.info("TAF_zhanyaojian_skill").getValueCards(player);
                if(!result.bool || !result.cards || result.cards.length !== 1) return 0;
                return result.order;
            },
            effect: {
                player: function(card, player, target) {
                    if(!card || typeof card !== "object" || card == null) return;
                    if(!('TAF_zhanyaojian' in card)) return;
                    if(extGet.checkTargetHas(target,'杨戬')) return "zeroplayertarget";
                    if(get.attitude(player, target) < 2) {
                        return [1, 2];
                    }
                },
            },
        },
        "_priority": -25,
    },
    TAF_kaishanfu_skill: {//开山斧
        trigger:{
            player:["useCardToPlayered"],
            source:["damageAfter"],
        },
        equipSkill: true,
        forced: true,
        filter: (event, player, name) => {
            switch(name) {
                case "useCardToPlayered":
                    if(!event.card) return false;
                    if(!get.tag(event.card, 'damage') || get.tag(event.card, 'damage') < 1) return false;
                    if (event.getParent().triggeredTargets3.length > 1) return false;
                    /**@type {Player[]} */
                    const targets = event.targets.filter(o => {
                        if(o === player) return false;
                        return !extGet.checkTargetHas(o,'杨戬');
                    });
                    if(targets.length === 0) return false;
                    return targets.some(target => {
                        const nature = get.nature(event.card, player);
                        const es = target.getGainableCards(player, "e");
                        if(typeof nature === "string" && nature === "thunder") {
                            return es.length > 0;
                        }
                        return es.some(card => get.subtype(card, false) === "equip2");
                    });
                case "damageAfter":
                    if(!event.card) return false;
                    if(!get.tag(event.card, 'damage')) return false;
                    if(extGet.checkTargetHas(event.player,'杨戬')) return false;
                    const equips = ['equip1','equip2','equip3','equip4','equip5', "horse", "equip3_4"];
                    return equips.some(item => event.player.hasEnabledSlot(item));
                default:
                    return false;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            switch(name) {
                case "useCardToPlayered":
                    /**@type {Player[]} */
                    const targets = trigger.targets.filter(o => {
                        if(o === player) return false;
                        return !extGet.checkTargetHas(o,'杨戬');
                    });
                    const gainableCards = [];
                    const logs = [];
                    const nature = get.nature(trigger.card, player);
                    for(const target of targets) {
                        const es = target.getGainableCards(player, "e");
                        if(!es.length) continue;
                        if(typeof nature === "string" && nature === "thunder") {
                            gainableCards.push(...es);
                            logs.push(target);
                        } else {
                            const equip2 = es.filter((card) => get.subtype(card, false) === "equip2");
                            if(equip2.length) {
                                gainableCards.push(...equip2);
                                logs.push(target);
                            }
                        }
                    }
                    if(gainableCards.length > 0) {
                        player.line(logs,'thunder');
                        const chatlist = ['我身后有十万天威，你身后有什么？','人心一念，天地皆知！',];
                        await player.tryYJCardAudio('TAF_kaishanfu_skill', chatlist);
                        await player.gain(gainableCards,'gain2');
                    }
                    break;
                case "damageAfter":
                    /**@type {Player} */
                    const target = trigger.player;
                    const list = [];
                    const equips = ['equip1','equip2','equip3','equip4','equip5'];
                    for(const item of equips) {
                        if (target.hasEnabledSlot(item)) {
                            list.push(item);
                        }
                    }
                    if(list.length === 0) return;
                    list.push("cancel2");
                    const prompt = setColor("〖开山斧〗：是否要暂时废除") + get.translation(target) + "一个装备栏直到其回合结束后？";
                    const result = await player.chooseControl(list).set("prompt", prompt).set("ai", () => {
                        const att = get.attitude(player, target);
                        if(att > 2) {
                            return "cancel2";
                        } else {
                            let subtypelist = [];//统计玩家当前拥有的对应装备牌
                            const alleCards = target.getCards("e");
                            for(const card of alleCards) {
                                const subtype = get.subtype(card,target);
                                if(subtype && !subtypelist.includes(subtype)) subtypelist.push(subtype);
                            }
                            const hasEquipCards = list.filter((e) => subtypelist.includes(e));
                            if (hasEquipCards.length > 0) {
                                if(hasEquipCards.includes("equip2")) return "equip2";
                                if(hasEquipCards.includes("equip1")) return "equip1";
                                if(hasEquipCards.includes("equip4")) return "equip4";
                                if(hasEquipCards.includes("equip3")) return "equip3";
                                if(hasEquipCards.includes("equip5")) return "equip5";
                                return "cancel2";
                            } else {
                                if(list.includes("equip2")) return "equip2";
                                if(list.includes("equip1")) return "equip1";
                                if(list.includes("equip4")) return "equip4";
                                if(list.includes("equip3")) return "equip3";
                                if(list.includes("equip5")) return "equip5";
                                return "cancel2";
                            }
                        }
                    }).forResult();
                    if (result.control !== 'cancel2') {
                        const chatlist = ['身覆雷霆，内有霹雳！','人心一念，天地皆知！',];
                        await player.tryYJCardAudio('TAF_kaishanfu_skill', chatlist);
                        await target.disableEquip([result.control]);
                        if(!target.storage.kaishanfu_disableEquip) target.storage.kaishanfu_disableEquip = [];
                        target.storage.kaishanfu_disableEquip.push(result.control);
                        await target.addSkill('TAF_kaishanfu_skill_disableEquip');
                    }
                default:
                    break;
            }
        },
        ai:{
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                if (tag === "unequip_ai") {
                    if(!arg || !arg.card) return false;
                    if(arg.target) {
                        if(arg.target === player) return false;
                        if(extGet.checkTargetHas(arg.target,'杨戬')) return false;
                    }
                    return get.tag(arg.card, 'damage') && get.tag(arg.card, 'damage') >= 1;
                }
                return false;
            },
        },
        subSkill: {
            disableEquip: {//开山斧(暂时废除装备栏Buff)
                mark: true,
                marktext: "<font color= #0088CC>废</font>",
                intro:{
                    content: function (storage, player) {
                        let hasDisabledSlot = [];//玩家全部已废除的装备栏，不一定是本技能触发而导致的。
                        const equips = ['equip1','equip2','equip3','equip4','equip5'];
                        for(const item of equips) {
                            if(player.hasDisabledSlot(item)) {
                                hasDisabledSlot.push(item);
                            }
                        }
                        const list = player.storage.kaishanfu_disableEquip || [];
                        if(list.length > 0) {//标记仅显示因开山斧伤害而导致的废除装备栏
                            const nowdisabled = hasDisabledSlot.filter(slot => list.includes(slot));
                            if(nowdisabled.length > 0) {
                                return "因开山斧而已废除装备栏：" + nowdisabled.map((e) => get.translation(e)).join("、");
                            } else {
                                return "因开山斧而已废除装备栏：无。";
                            }
                        } else {
                            return "因开山斧而已废除装备栏：无。";
                        }
                    },
                    onunmark: true,
                    name:"<font color= #0088CC>开山斧·废除</font>",
                },
                /**@param {Player} player @param {string} skill */
                async init(player, skill) {
                    if(!player.storage.kaishanfu_disableEquip) player.storage.kaishanfu_disableEquip = [];
                    player.markSkill('TAF_kaishanfu_skill_disableEquip');
                },
                /**@param {Player} player @param {string} skill */
                async onremove(player, skill) {
                    if(player.storage.kaishanfu_disableEquip && player.storage.kaishanfu_disableEquip.length > 0) {
                        await player.enableEquip(player.storage.kaishanfu_disableEquip);
                    }
                    player.unmarkSkill('TAF_kaishanfu_skill_disableEquip');
                    delete player.storage.kaishanfu_disableEquip;
                },
                trigger:{
                    player: ["phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                silent: true,
                popup: false,
                forced: true,
                filter:function(event, player, name){
                    return true;
                },
                async content(event, trigger, player) {
                    await player.removeSkill('TAF_kaishanfu_skill_disableEquip');
                },
                sub: true,
                sourceSkill: "TAF_kaishanfu_skill",
                "_priority": Infinity,
            },
        },
        "_priority": -25,
    },
    TAF_xuanbing_skill: {//玄兵
        equipSkill: true,
        trigger: {
            player: ["equipAfter"],
            global: ["phaseEnd"],
        },
        forced: true,
        filter: function (event, player, name) {
            /**@type {Player[]} */
            const allPlayers = game.players.concat(game.dead);
            if(allPlayers.some(o => o.getVCards("e", { name: "TAF_xuanbing" }).length > 0)) {
                if(name === "phaseEnd") return true;
                return event.card && get.name(event.card, false) === "TAF_xuanbing";
            }
            return false;
        },
        async content(event, trigger, player) {
            get.info({name:'TAF_xuanbing'},false).updateXuanBing();
            const cards = player.getVCards("e", { name: "TAF_xuanbing" });
            while(cards.length > 0) {
                const vcard = cards.shift();
                const info = get.info(vcard, false);
                if(info && info.getChangeEvt && typeof info.getChangeEvt === "function") {
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip1") {
                        const prompt = `我获得了《${get.translation(toEquip)}》的效果哦！`;
                        player.chat(prompt);
                    }
                }
                break;
            }
        },
        "_priority": -25,
    },
    TAF_fumojingangchu_skill: {//金刚伏魔杵
        audio: "ext:银竹离火/audio/card/skills:2",
        trigger: {
            source: "damageBefore",
            player: "useCardToPlayered",
        },
        equipSkill: true,
        forced: true,
        logTarget: "target",
        filter: function (event, player, name) {
            if (name === 'damageBefore') {
                if(!event.player) return false;
                if(!event.source) return false;
                if(event.source !== player) return false;
                if (event.player.getEquip(2)) {
                    return event.num > 0;
                }
                return false;
            } else if (name === 'useCardToPlayered') {
                return event.card.name == "sha";
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == "damageBefore") {
                const target = trigger.player;
                let text1 = setColor("发动〖金刚伏魔杵〗，对");
                let text2 = setColor("即将造成的伤害+1！");
                game.log(player, text1, target, text2);
                trigger.num ++;
            } else {
                trigger.target.addTempSkill("TAF_fumojingangchu_attack");
                trigger.target.TAF_fumojingangchu_attack.add(trigger.card);
                trigger.target.markSkill("TAF_fumojingangchu_attack");
            }
        },
        ai: {
            "unequip_ai": true,
            skillTagFilter: function (player, tag, arg) {
                if (arg && arg.name == "sha") return true;
                return false;
            },
        },
        "_priority": -25,
    },
    TAF_fumojingangchu_attack: {//破防BUFF
        marktext: "※",
        intro: {
            content: "当前防具技能已失效",
            onremove: true,
        },
        trigger: {
            player: ["damage","damageCancelled","damageZero"],
            source: ["damage","damageCancelled","damageZero"],
            target: ["shaMiss","useCardToExcluded","useCardToEnd","eventNeutralized"],
            global: ["useCardEnd"],
        },
        init: function (player, skill) {
            if (!player[skill]) player[skill] = [];
        },
        cardSkill: true,
        firstDo: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        filter: function (event, player) {
            const evt = event.getParent("useCard", true, true);
            if (evt && evt.effectedCount < evt.effectCount) return false;
            return player.TAF_fumojingangchu_attack && event.card && player.TAF_fumojingangchu_attack.includes(event.card) && (event.name != "damage" || event.notLink());
        },
        async content(event, trigger, player) {
            player.TAF_fumojingangchu_attack.remove(trigger.card);
            if (!player.TAF_fumojingangchu_attack.length) player.removeSkill("TAF_fumojingangchu_attack");
        },
        ai: {
            "unequip2": true,
        },
        "_priority": Infinity,
    },
    TAF_feijiangshenweijian_skill: {//飞将神威剑
        equipSkill: true,
        audio: "ext:银竹离火/audio/card/skills:2",
        trigger: {
            source: "damageBefore",
            global: "loseHpEnd",
        },
        equipSkill: true,
        forced: true,
        logTarget: "target",
        filter: function (event, player, name) {
            if (name === 'damageBefore') {
                if(!event.card) return false;
                return event.card.name == "sha";
            } else if (name === 'loseHpEnd') {
                return event.num > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == "damageBefore") {
                trigger.cancel();
                const num = trigger.num;
                const target = trigger.player;
                let text1 = setColor("发动〖飞将神威剑〗，对");
                let text2 = setColor("即将造成的");
                let text3 = setColor("点伤害，改为流失等量体力！");
                game.log(player, text1, target, text2, num, text3);
                game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', event.name + '1');
                player.line(target, "fire");
                target.loseHp(num);
            } else {
                game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', event.name + '2');
                let count = trigger.num || 0;
                while(count > 0) {
                    count --;
                    await player.draw();
                }
            }
        },
        ai: {
            jueqing: true,
            skillTagFilter: function (player, tag, arg) {
                if (arg && arg.name == "sha") return true;
                return false;
            },
        },
        "_priority": -25,
    },
    TAF_wushuangxiuluoji_skill: {//无双修罗戟
        equipSkill: true,
        audio: "ext:银竹离火/audio/card/skills:2",
        trigger: {
            source: "damageAfter",
        },
        equipSkill: true,
        forced: true,
        filter: function (event, player) {
            if(!event.card) return false;
            if(!event.player) return false;
            const target1 = event.player.next;
            const target2 = event.player.previous;
            if (!target1 && !target2) return false;
            if (event.card.name !== "sha" && event.card.name !== "juedou") return false;
            return event.num > 0;
        },
        async content(event, trigger, player) {
            let text1 = '无此项';
            let text2 = '无此项';
            const target1 = trigger.player.next;
            const target2 = trigger.player.previous;
            if (target1) {
                text1 = "〖选项一〗：对" + get.translation(target1) + "造成一点伤害。";
            }
            if (target2) {
                text2 = "〖选项二〗：对" + get.translation(target2) + "造成一点伤害。";
            }
            let list = [ text1, text2, ];
            let TXT = setColor("〖无双修罗戟〗");
            const chooseButton = await player.chooseButton([TXT,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    return target1;
                } else if (button.link === 1) {
                    return target2;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                const taos = player.getCards('hs').filter(card => get.name(card == "tao")).length;
                let shouyi = {
                    target1: function () {
                        let shouyi = 0;
                        if (!target1) return shouyi;
                        const livenum1 = taos + target1.hp - 1;
                        const livenum2 = target1.hp - 1;
                        let att = get.attitude(player, target1);
                        const num = get.damageEffect(target1,player,player,"damage");
                        if (num > 0) {
                            if (att >= 2) {
                                if (livenum1 > 0) shouyi = 1;
                                else shouyi = 0;
                            } else {
                                if (livenum2 > 1) shouyi = 0;
                                else shouyi = 1;
                            }
                        }
                        return shouyi;
                    },
                    target2: function () {
                        let shouyi = 0;
                        if (!target2) return shouyi;
                        const livenum1 = taos + target1.hp - 1;
                        const livenum2 = target1.hp - 1;
                        let att = get.attitude(player, target2);
                        const num = get.damageEffect(target2,player,player,"damage");
                        if (num > 0) {
                            if (att >= 2) {
                                if (livenum1 > 0) shouyi = 2;
                                else shouyi = 0;
                            } else {
                                if (livenum2 > 1) shouyi = 0;
                                else shouyi = 2;
                            }
                        }
                        return shouyi;
                    },
                };
                switch (button.link) {
                    case 0:
                        return shouyi.target1() > 0;
                    case 1:
                        return shouyi.target2() > 0;
                }
            }).forResult();
            if (chooseButton.bool) {
                const num = Math.floor(Math.random() * 2) + 1;
                game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', event.name + num.toString());
                const choices = chooseButton.links;
                if (choices.includes(0)) {
                    player.line(target1, "fire");
                    await target1.damage(1, 'nocard', player);
                } else if (choices.includes(1)) {
                    player.line(target2, "fire");
                    await target2.damage(1, 'nocard', player);
                }
            }
        },
        "_priority": -25,
    },
    TAF_honglianzijinguan_skill: {//红莲紫金冠
        equipSkill: true,
        audio: "ext:银竹离火/audio/card/skills:2",
        trigger: {
            player: "phaseEnd",
        },
        equipSkill: true,
        forced: true,
        filter: function (event, player) {
            const targets = player.getEnemies();
            if (targets && targets.length) {
                const chooses = targets.filter(o => o !== player && o.countDiscardableCards(player, 'he') > 0);
                return chooses.length > 0;
            }
            return false;
        },
        async content(event, trigger, player) {
            let TXT = setColor("〖红莲紫金冠〗：是否要随机弃置所有敌方角色一张牌？其中每有一张基本牌，你摸两张牌；每有一张装备牌，随机一名敌方角色失去一点体力；每有一张锦囊牌，随机获得一名敌方角色的一张牌？");
            let result = await player.chooseBool(TXT).set('ai', function() {
                return true;//待定
            }).forResult();
            if(result.bool) {
                const num = Math.floor(Math.random() * 2) + 1;
                game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', event.name + num.toString());
                const targets = player.getEnemies().filter(o => o !== player && o.countDiscardableCards(player, 'he') > 0);
                let basic = 0;
                let equip = 0;
                let trick = 0;
                if (targets.length > 0) {
                    player.line(targets, "fire");
                    for (let target of targets) {
                        const cards = target.getDiscardableCards(player, "he");
                        const card = cards[Math.floor(Math.random() * cards.length)];
                        if (card) {
                            await target.discard(card);
                            const type = get.type(card);
                            if (type == "basic") basic++;
                            else if (type == "equip") equip++;
                            else trick++;
                        }
                    }
                }
                while (basic > 0) {
                    basic --;
                    await player.draw(2);
                }
                while (equip > 0) { 
                    equip --;
                    const target = player.getEnemies().randomGet();
                    if (target) await target.loseHp(1);
                }
                while (trick > 0) {
                    trick --;
                    const targets = player.getEnemies().filter(o => o !== player && o.countGainableCards(player, "he") > 0);
                    if (targets && targets.length > 0) {
                        const target = targets.randomGet();
                        const cards = target.getGainableCards(player, "he");
                        const card = cards.randomGet();
                        if (card) {
                            await player.gain(card, "gain2");
                            game.log(player, "获得了", target, "的一张", card);
                        }
                    }
                }
            }
        },
        "_priority": -25,
    },
    TAF_youhuoshepoling_skill: {//幽火摄魄令
        equipSkill: true,
        audio: "ext:银竹离火/audio/card/skills:2",
        trigger: {
            player: "phaseUseEnd",
        },
        equipSkill: true,
        forced: true,
        filter: function (event, player) {
            const targets = player.getEnemies();
            return targets.length > 0;
        },
        async content(event, trigger, player) {
            let TXT = setColor("〖幽火摄魄令〗：是否要对所有敌方角色随机造成一点⚡或🔥伤害，你回复等同于造成伤害数值的体力？");
            let result = await player.chooseBool(TXT).set('ai', function() {
                const targets = game.players.filter(o => o.isAlive() && o !== player);
                let effect = 0;
                for (let target of targets) {
                    const damagetype = ['fire', 'thunder'];
                    const nature = damagetype.randomGet();
                    effect += get.damageEffect(target, player, player, nature);
                }
                return effect > 0;
            }).forResult();
            if(result.bool) {
                const num = Math.floor(Math.random() * 2) + 1;
                game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', event.name + num.toString());
                const targets = game.players.filter(o => o.isAlive() && o !== player);
                player.line(targets, "fire");
                for (let target of targets) {
                    const damagetype = ['fire', 'thunder'];
                    const nature = damagetype[Math.floor(Math.random() * damagetype.length)];
                    await target.damage(1, nature, 'nocard', player);
                }
                const getAlldamage = () => {
                    let damage = 0;
                    const evts = player.getHistory("sourceDamage", evt => {
                        return evt.getParent() === event;
                    });
                    if(evts && evts.length > 0) {
                        damage = evts.reduce((acc, cur) => {
                            return acc + cur.num;
                        }, 0);
                    };
                    return damage;
                };
                const damage = getAlldamage();
                if (damage > 0) {
                    await player.recover(damage);
                }
            }
        },
        "_priority": -25,
    },
    icewuqibingfa_sha: {//吴起兵法
        equipSkill: true,
        mark: true,
        marktext: "<font color= #AFEEEE>杀</font>",
        onremove: true,
        intro: {
            content: "本回合结束时，将一张牌当【杀】使用！",
            name: "<font color= #AFEEEE>吴起兵法·杀</font>",
        },
        trigger: {
            global: "phaseEnd",
        },
        equipSkill: true,
        forced: true,
        filter: function (event, player) {
            const cards = player.getCards("hes");
            const EnabledCards = cards.filter(card => lib.filter.cardEnabled(card, player, "forceEnable"));
            if (!EnabledCards || !EnabledCards.length) return false;
            let Vcard_sha = { name: "sha", nature: '', isCard: true };
            return player.hasUseTarget(Vcard_sha,true,false);
        },
        async content(event, trigger, player) {
            const next = player.chooseToUse(true);
            next.set("prompt", "【吴起兵法】：将一张牌当作【杀】使用？");
            /*
            next.set("filterCard", function (card, player) {
                return get.itemtype(card) === 'card' && lib.filter.cardEnabled(card, player, "forceEnable");
            });
            next.set("filterTarget", function (card, player, target) {
                return lib.filter.targetEnabledx(card, player, target) && lib.filter.targetInRange(card, player, target);
            });
            next.set("position", 'hes');
            next.set('viewAs',function (cards, player) {
                return { name: "sha", nature: '', isCard: true, icewuqibingfa_sha: true };
            });
            next.set('check', function (card) {
                return 8 - get.value(card);
            });
            */
            next.set('norestore', true);
            next.set('_backupevent', 'icewuqibingfa_backup');
            next.set('addCount', false);
            next.set('custom', {
                add: {},
                replace: {},
            });
            next.backup('icewuqibingfa_backup');
        },
        "_priority": -25,
    },
    icewuqibingfa_backup:{
        cardSkill: true,
        charlotte: true,
        filterCard: function(card, player) {
            return get.itemtype(card) === 'card' && lib.filter.cardEnabled(card, player, "forceEnable");
        },
        position: "hes",
        viewAs: {
            name: "sha",
            nature: "",
            isCard: true,
            icewuqibingfa: true,
        },
        filterTarget: function(card, player, target) {
            return lib.filter.targetEnabledx(card, player, target) && lib.filter.targetInRange(card, player, target);
        },
        check: function(card) {
            /**@type {Player} */
            const player = get.owner(card);
            const cards = player.getCards('hes').sort((a, b) => get.value(a, player) - get.value(b, player));
            const valueCards = cards.slice(0, 1);
            if(valueCards.includes(card)) return 1;
            else return 0;
        },
        log: false,
        "_priority": -25,
    },
};
/** @type {Object<string, extSkill}*/
const otherSkills = {
    TAF_pofuchenzhou_skill: {//破釜沉舟BUFF
        mark:true,
        marktext:"<font color= #48D1CC>破</font>",
        intro:{
            name:"<font color= #48D1CC>破釜沉舟</font>",
            onunmark: true,
            mark: function(dialog, storage, player) {
                const skillMap = player.storage.TAF_pofuchenzhou_skill;
                if(skillMap && skillMap.bool) {
                    const dhp = Math.max(1, player.getDamagedHp());
                    const {basic, trick, attack} = skillMap;
                    const 基本 = basic < dhp ? setColor("〖基本牌〗：基本牌面数值+1；<br>") : setColor("〖基本牌〗：已失效；<br>");
                    const 锦囊 = trick < dhp ? setColor("〖锦囊牌〗：普通锦囊牌可额外指定一个目标；<br>") : setColor("〖锦囊牌〗：已失效；<br>");
                    const 攻击 = attack > 0 ? setColor("〖攻击距离〗：增加"+ attack +"。") : setColor("〖攻击距离〗：未增加。");
                    let result = setColor("〖破釜沉舟〗：<br>");
                    return result + 基本 + 锦囊 + 攻击;
                } else {
                    return "破釜沉舟buff已失效！";
                }
            },
            markcount: function(storage, player) {
                const skillMap = player.storage.TAF_pofuchenzhou_skill;
                if(skillMap && skillMap.bool) {
                    return skillMap.attack;
                } else {
                    return 0;
                }
            },
        },
        async init(player, skill) {
            const map = { bool: true, basic: 0, trick: 0, attack: 0 };
            const skillMap = player.storage.TAF_pofuchenzhou_skill;
            if(!skillMap || typeof skillMap !== "object" || !skillMap.bool) {
                player.storage.TAF_pofuchenzhou_skill = map;
            }
            player.markSkill("TAF_pofuchenzhou_skill");
        },
        async onremove(player, skill) {
            player.unmarkSkill("TAF_pofuchenzhou_skill");
            delete player.storage.TAF_pofuchenzhou_skill;
        },
        mod: {
            attackFrom: function(from, to, distance) {
                const skillMap = from.storage.TAF_pofuchenzhou_skill;
                if (skillMap && skillMap.bool) {
                    return distance - skillMap.attack;
                } else {
                    return distance;
                }
            },
        },
        trigger: {
            player: ["useCard"],
        },
        cardSkill: true,
        firstDo: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        filter(event, player, name) {
            const skillMap = player.storage.TAF_pofuchenzhou_skill;
            if(skillMap && skillMap.bool) {
                const dhp = Math.max(1, player.getDamagedHp());
                const type2 = get.type(event.card);
                if(type2 === "basic") {
                    return player.storage.TAF_pofuchenzhou_skill.basic < dhp;
                } else if(type2 === "trick") {
                    if(player.storage.TAF_pofuchenzhou_skill.trick >= dhp) return false;
                    if(event.card.name === "TAF_pofuchenzhou") return false;
                    const cardinfo = get.info(event.card, false);
                    if (cardinfo.allowMultiple === false) return false;
                    if (cardinfo.multitarget === false) return false;
                    if (cardinfo.type === "trick") {
                        if (event.targets) {
                            const targets = game.filterPlayer(function(current) {
                                return !event.targets.includes(current) && 
                                lib.filter.targetEnabled2(event.card, player, current) && 
                                lib.filter.targetInRange(event.card, player, current);
                            });
                            return targets.length > 0;
                        }
                        return false;
                    }
                    return false;
                } else {
                    return false;
                }
            }
            return false
        },
        async content(event, trigger, player) {
            const dhp = Math.max(1, player.getDamagedHp());
            const type2 = get.type(trigger.card);
            if(type2 === "basic" && player.storage.TAF_pofuchenzhou_skill.basic < dhp) {
                player.storage.TAF_pofuchenzhou_skill.basic++;
                trigger.baseDamage++;
                game.log(player, "使用的", trigger.card, "基础数值+1");
            } else if(type2 === "trick" && player.storage.TAF_pofuchenzhou_skill.trick < dhp) {
                player.storage.TAF_pofuchenzhou_skill.trick++;
                const targets = game.filterPlayer(function(current) {
                    return !trigger.targets.includes(current) && 
                    lib.filter.targetEnabled2(trigger.card, player, current) && 
                    lib.filter.targetInRange(trigger.card, player, current);
                });
                if (targets.length > 0) {
                    const prompt = setColor("〖破釜沉舟〗：是否为〖" + get.translation(trigger.card) + "〗增加一个额外目标？");
                    const result = await player.chooseTarget(prompt, 1 , (card, player, target) => {
                        return targets.includes(target);
                    }).set("ai", (target) => {
                        return get.effect(target, trigger.card, player, player);
                    }).forResult();
                    if (result.bool) {
                        const target = result.targets[0];
                        player.line(target,'fire')
                        const log = setColor("为〖" + get.translation(trigger.card) + "〗额外指定了「" + get.translation(target) + "」作为目标。");
                        game.log(player,log);
                        if (!trigger.targets.includes(target)) trigger.targets.push(target);
                    }
                }
            }
            player.markSkill("TAF_pofuchenzhou_skill");
        },
        group:["TAF_pofuchenzhou_skill_clear"],
        subSkill:{
            clear:{
                trigger:{
                    player: ["changeHpAfter"],
                    global: ["phaseAfter"],
                },
                firstDo: true,
                charlotte: true,
                silent: true,
                popup: false,
                forced: true,
                filter:function(event, player, name){
                    return true;
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "changeHpAfter") {
                        player.markSkill("TAF_pofuchenzhou_skill");
                    } else if(name === "phaseAfter") {
                        const disCards = player.getDiscardableCards(player, "h");
                        if(disCards.length) await player.discard(disCards);
                        const getAlldamage = () => {
                            let damage = 0;
                            const evts = player.getHistory("sourceDamage");
                            if(evts && evts.length > 0) {
                                damage = evts.reduce((acc, cur) => {
                                    return acc + cur.num;
                                }, 0);
                            };
                            return damage;
                        };
                        const damage = getAlldamage();
                        await player.draw(damage);
                        await player.removeSkill("TAF_pofuchenzhou_skill");
                    }
                },
                sub: true,
                sourceSkill: "TAF_kaishanfu_skill",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    TAF_suijiyingbian_viewAs: {//随机应变
        enable:["chooseToUse","chooseToRespond"],
        cardSkill: true,
        locked: false,
        charlotte: true,
        silent: true,
        popup: false,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("TAF_suijiyingbian_tag"));
            game.deleteFakeCards(tagCards);
        },
        updateZhaoXinCards:(player, clear = false) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("TAF_suijiyingbian_tag"));
            if(clear) {
                game.deleteFakeCards(tagCards);
            } else {
                const cards = extGet.zxYingBianCards(player).filter(card => {
                    return extGet.checkTargetHas(player,'司马昭') ? !player.getCards('h').includes(card) : true;
                });
                if(!cards.length) {
                    game.deleteFakeCards(tagCards);
                } else {
                    const changeFilter = () => {
                        if(tagCards.length !== cards.length) return true;
                        return cards.some(card => !tagCards.some(cardx => cardx._cardid === card.cardid));
                    };
                    if(changeFilter()) {
                        game.deleteFakeCards(tagCards);
                        const newCards = game.createFakeCards(cards);
                        const shwonCards = newCards.filter(card => {
                            const id = card._cardid;
                            const cardx = cards.find(cardx => cardx.cardid == id);
                            if(cardx) {
                                const owner = get.owner(cardx);
                                if(owner && get.itemtype(owner) == "player") {
                                    if(player.isUnderControl(true, owner) || player.hasSkillTag("viewHandcard", null, owner, true)) {
                                        return true;
                                    }
                                }
                                return get.is.shownCard(cardx);
                            }
                            return false;
                        });
                        if(shwonCards.length) {
                            player.directgains(shwonCards, null, "TAF_suijiyingbian_tag");
                        }
                        const unshwonCards = newCards.filter(card => !shwonCards.includes(card));
                        if(unshwonCards.length) {
                            player.directgains(unshwonCards, null, ["TAF_suijiyingbian_tag", "yzlh_turnedover2"]);
                        }
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("TAF_suijiyingbian_tag"));
                        for(const card of nowTagCards) {
                            const id = card._cardid;
                            const cardx = cards.find(cardx => cardx.cardid == id);
                            if(!cardx) continue;
                            const owner = get.owner(cardx);
                            if (owner && get.itemtype(owner) == "player") {
                                const name = owner.name;
                                player.addGaintag(card, name);
                            }
                        }
                    }
                }
            }
        },
        filter:(event, player) => {
            const ybCards = extGet.allYingBianCards(player);
            if(!ybCards.length) return false;
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            return filter(player.storage[`sunzhaoxinViewAs`], player, event);
        },
        filterCard:(card, player, event) => {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const vCard = player.storage[`sunzhaoxinViewAs`];
            if(!filter(vCard, player, event)) return false;
            const tagCards = player.getCards("s", card => card.hasGaintag("TAF_suijiyingbian_tag"));
            if(tagCards.includes(card)) return true;
            if(extGet.checkTargetHas(player, '司马昭')) {
                const suit = get.suit(card, player);
                if(suit !== 'heart') return true;
            }
            return get.name(card, player) === "TAF_suijiyingbian";
        },
        position: "hes",
        selectCard: 1,
        viewAs:(cards, player) => {
            if (cards.length) {
                return player.storage[`sunzhaoxinViewAs`];
            }
            return null;
        },
        check: (card) => {
            /**@type {Player} */
            const player = get.owner(card);
            const event = get.event();
            if(!event || get.itemtype(event) !== "event") return 0;
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            }
            const filter = getFilter();
            if(!filter || typeof filter !== "function") return 0;
            const vCard = player.storage[`sunzhaoxinViewAs`];
            if(!filter(vCard, player, event)) return 0;
            const getValue = (type = "dying") => {
                const tagCards = player.getCards("s", card => card.hasGaintag("TAF_suijiyingbian_tag"));
                let notHeartCards = [];
                if(extGet.checkTargetHas(player, '司马昭')) {
                    notHeartCards = player.getCards('h', card=>{
                        return get.suit(card, player) !== 'heart'
                    });
                }
                const thisCards = player.getCards('h', card => {
                    return !notHeartCards.includes(card) && get.name(card,player) === "TAF_suijiyingbian";
                });
                const ownerCards = thisCards.concat(notHeartCards);
                const cards_f = [...ownerCards], cards_e = [], others = [];
                const cards = extGet.zxYingBianCards(player).filter(card => {
                    return extGet.checkTargetHas(player,'司马昭') ? !player.getCards('h').includes(card) : true;
                });
                for(const card of tagCards) {
                    const id = card._cardid;
                    const cardx = cards.find(cardx => cardx.cardid == id);
                    if(cardx && get.owner(cardx) && get.itemtype(get.owner(cardx)) === "player") {
                        const att = get.attitude(player, get.owner(cardx));
                        if(att >= 2) {
                            cards_f.push(card);
                        } else {
                            cards_e.push(card);
                        }
                    } else {
                        others.push(card);
                    }
                }
                const sort_e = (a,b) => get.value(b, player) - get.value(a, player);
                const sorted_e = cards_e.sort(sort_e);
                const sorted_o = others.sort(sort_e);
                let valueCards = [];
                const value_e = sorted_e.concat(sorted_o);
                if(value_e.length) {
                    valueCards = value_e.slice(0, 1);
                } else {
                    const sort_f = (a,b) => get.value(a, get.owner(a)) - get.value(b,get.owner(b));
                    const sorted_f = cards_f.filter(card => {
                        if(type === "dying") {
                            return true;
                        } else {
                            const owner = get.owner(card);  
                            return !owner.canSaveCard(card, owner);
                        }
                    }).sort(sort_f);
                    valueCards = sorted_f.slice(0, 1);
                }
                return valueCards;
            };
            const type = event.type;
            const valueCards = getValue(type);
            if(!valueCards.length) return 0;
            if(type === "phase" && player.hasValueTarget(vCard)) {
                return valueCards.includes(card) ? 1 : 0;
            } else if(type === "dying") {
                /**@type {Player} */
                const dying = event.dying;
                if(get.attitude(player, dying) >= 2) {
                    return valueCards.includes(card) ? 1 : 0;
                } else {
                    return 0;
                }
            } else {
                return valueCards.includes(card) ? 1 : 0;
            }
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(!result.bool) return;
            extFunction.extPlayCardAudio("TAF_suijiyingbian", player);
            /**@type {{card:Card, cards:Card[]}}*/
            const { card, cards } = result;
            extGame.addUsedYingBianCard(card);
            let owner, suit;
            if(cards && cards.length) {
                const id = cards[0]._cardid;
                if(id && typeof id === "string") {
                    const zxSCards = extGet.zxYingBianCards(player);
                    const cardx = zxSCards.find(card => card.cardid === id);
                    if(cardx) {
                        owner = get.owner(cardx);
                        suit = get.suit(cardx, owner);
                    }
                } else {
                    owner = get.owner(cards[0]);
                    suit = get.suit(cards[0], owner);
                }
            }
            delete player.storage[`sunzhaoxinViewAs`];
            get.info('TAF_suijiyingbian_viewAs').updateZhaoXinCards(player,true);
            if(card) {
                const name = get.translation(card.name), nature = get.translation(card.nature) || "";
                let cardName = name;
                if(card.name == "sha") cardName = nature + name;
                const prompt1 = cards && cards.length ? setColor("使用了「应变"+ cardName + "」，对应的实体卡牌为：") : setColor("使用了「应变"+ cardName + "」");
                const prompt2 = setColor("，并重置了自身的「应变状态」。");
                if(cards && cards.length) {
                    game.log(player, prompt1, cards, prompt2);
                } else{
                    game.log(player, prompt1, prompt2);
                }
            }
            if(owner && get.itemtype(owner) === 'player' && extGet.checkTargetHas(owner, '司马昭') && suit !== 'heart') {
                const sotrageKey = `TAF_suijiyingbian_buff`;
                if(!(sotrageKey in owner.storage) || !Array.isArray(owner.storage[sotrageKey])) owner.storage[sotrageKey] = [];
                if(!owner.storage[sotrageKey].includes(suit)) {
                    owner.storage[sotrageKey].push(suit);
                }
                if(!owner.hasSkill('TAF_suijiyingbian_buff', null, null, false)) await owner.addSkill('TAF_suijiyingbian_buff');
                owner.markSkill('TAF_suijiyingbian_buff');
            }
        },
        promptfunc: function (event, player) {
            const vCard = player.storage[`sunzhaoxinViewAs`];
            const name = get.translation(vCard.name), nature = get.translation(vCard.nature) || "";
            let cardName = name;
            if(vCard.name == "sha") cardName = nature + name;
            return setColor("是否要将一张牌当作「"+ cardName + "」使用或打出？");
        },
        hiddenCard: function (player, name) {
            const ybCards = extGet.allYingBianCards(player);
            if(!ybCards.length) return false;
            const item = `sunzhaoxinViewAs`;
            const card = player.storage[item];
            return name == card.name;
        },
        ui:{
            controlBegin: async(event, player, skill) => {
                get.info('TAF_suijiyingbian_viewAs').updateZhaoXinCards(player);
            },
            controlEnd: async(event, player, skill) => {
                get.info('TAF_suijiyingbian_viewAs').updateZhaoXinCards(player,true);
            },
        },
        ai:{
            order: function (item, playerxx) {
                //get.order('TAF_suijiyingbian_viewAs', game.me);
                /**@type {Player} */
                let player = get.player();
                if(playerxx && get.itemtype(playerxx) === 'player') player = playerxx;
                const ybCards = extGet.allYingBianCards(player);
                if(!ybCards.length) return 0;
                const event = get.event();
                if(!event || get.itemtype(event) !== "event") return 0;
                const getFilter = () =>{
                    let filter = event?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = event?.filterCard;
                    }
                    return filter;
                }
                const filter = getFilter();
                if(!filter || typeof filter !== "function") return 0;
                const vCard = player.storage[`sunzhaoxinViewAs`];
                if(!filter(vCard, player, event)) return 0;
                const getValue = (type = "dying") => {
                    const cards_f = [], cards_e = [], others = [];
                    for(const card of ybCards) {
                        if(card && get.owner(card) && get.itemtype(get.owner(card)) === "player") {
                            if(player.getTargetIsFriend(get.owner(card))) {
                                cards_f.push(card);
                            } else {
                                cards_e.push(card);
                            }
                        } else {
                            others.push(card);
                        }
                    }
                    const sort_e = (a,b) => get.value(b, player) - get.value(a, player);
                    const sorted_e = cards_e.sort(sort_e);
                    const sorted_o = others.sort(sort_e);
                    let valueCards = [];
                    const value_e = sorted_e.concat(sorted_o);
                    if(value_e.length) {
                        valueCards = value_e.slice(0, 1);
                    } else {
                        const sort_f = (a,b) => get.value(a, get.owner(a)) - get.value(b,get.owner(b));
                        const sorted_f = cards_f.filter(card => {
                            if(type === "dying") {
                                return true;
                            } else {
                                const owner = get.owner(card);  
                                return !owner.canSaveCard(card, owner);
                            }
                        }).sort(sort_f);
                        valueCards = sorted_f.slice(0, 1);
                    }
                    return valueCards;
                };
                const type = event.type;
                const valueCards = getValue(type);
                if(!valueCards.length) return 0;
                const order = extGet.originalOrder(vCard, player);
                if(type === "phase" && player.hasValueTarget(vCard)) {
                    return order + 0.125;
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(player.getTargetIsEnemy(dying)) {
                        return 0;
                    } else {
                        return 2;
                    }
                } else {
                    return 2;
                }
            },
            result: {
                target: function(player, target, card, linking){
                    //get.effect(game.me.next, {name: "TAF_suijiyingbian"}, game.me, game.me);
                    const ybCards = extGet.allYingBianCards(player);
                    if(ybCards.length) {
                        const vCard = player.storage[`sunzhaoxinViewAs`];
                        const name = vCard.name;
                        if(name && lib.card[name] && lib.card[name].ai && lib.card[name].ai.result && lib.card[name].ai.result.target) {
                            const any = lib.card[name].ai.result.target;
                            if(any) {
                                if(typeof any === "function") {
                                    return any.call(this, player, target, card, linking);
                                } else if(typeof any === "number") {
                                    return any;
                                }
                            }
                        }
                    }
                    return 0;
                },
                player: function(player, target, card, linking){
                    const ybCards = extGet.allYingBianCards(player);
                    if(ybCards.length) {
                        const vCard = player.storage[`sunzhaoxinViewAs`];
                        const name = vCard.name;
                        if(name && lib.card[name] && lib.card[name].ai && lib.card[name].ai.result && lib.card[name].ai.result.player) {
                            const any = lib.card[name].ai.result.player;
                            if(any) {
                                if(typeof any === "function") {
                                    return any.call(this, player, target, card, linking);
                                } else if(typeof any === "number") {
                                    return any;
                                }
                            }
                        }
                    }
                    return 0;
                },
            },
        },
        "_priority": 0,
    },
    TAF_suijiyingbian_buff: {//应变buff
        mark: true,
        marktext: "<font color= #EE9A00>应变</font>",
        intro: {
            name:"<font color= #EE9A00>应变</font>",
            onunmark: true,
            content:(storage = [], player) => {
                const suits = player.storage[`TAF_suijiyingbian_buff`] || [];
                return `已记录的花色：${suits.map(suit => get.translation(suit)).join('、')}。`;
            },
            markcount:function(storage, player) {
                const suits = player.storage[`TAF_suijiyingbian_buff`] || [];
                return `${suits.map(suit => get.translation(suit))}`;
            },
        },
        init: async function (player, skill) {
            if(!(`TAF_suijiyingbian_buff` in player.storage) || !Array.isArray(player.storage[`TAF_suijiyingbian_buff`])) {
                player.storage[`TAF_suijiyingbian_buff`] = [];
            }
            player.markSkill(`TAF_suijiyingbian_buff`);
        },
        onremove: async function (player, skill) {
            delete player.storage[`TAF_suijiyingbian_buff`];
            player.unmarkSkill(`TAF_suijiyingbian_buff`);
        },
        mod: {
            suit:(card, suit) => {
                const player = get.owner(card);
                if(player && get.itemtype(player) == "player") {
                    const suits = player.storage[`TAF_suijiyingbian_buff`] || [];
                    for(const s of suits) {
                        if(suit === s) return 'heart';
                    }
                }
            },
            globalTo:(from, to, distance) => {
                const suits = to.storage[`TAF_suijiyingbian_buff`] || [];
                return distance + suits.length;
            },
        },
        trigger: {
            global: ["phaseAfter"],
        },
        cardSkill: true,
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async content(event, trigger, player) {
            await player.removeSkill('TAF_suijiyingbian_buff');
        },
        "_priority": 1314,
    },
    TAF_huoshan_skill: {//火闪buff
        mark: true,
        marktext: "🔥",
        intro:{
            content: function (storage, player) {
                return '获得此技能后横置暂时无法解除，直到下个回合开始时。';
            },
            onunmark: true,
            name:"<font color= #FF2400>火闪</font>",
        },
        async init(player, skill) {
            if(!player.isLinked()) player.link(true);
            player.markSkill('TAF_huoshan_skill');
        },
        async onremove(player, skill) {
            player.unmarkSkill('TAF_huoshan_skill');
        },
        trigger: {
            player: ["linkBefore","phaseBegin"],
        },
        cardSkill: true,
        firstDo: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        skillInfo:'获得此技能后横置暂时无法解除，直到下个回合开始时。',
        filter: function (event, player, name) {
            if(name === "linkBefore") {
                return player.isLinked();
            } else if(name === "phaseBegin") {
                return true;
            }
            return false;
        },
        async content(event, trigger, player) {
            const time = event.triggername;
            if(time === "linkBefore") {
                trigger.cancel();
                game.log(player, '暂时不可解除横置！');
            } else if(time === "phaseBegin") {
                player.removeSkill('TAF_huoshan_skill');
            }
        },
        ai:{
            effect:{
                target:function(card, player, target) {
                    if (card.name == "tiesuo") return "zeroplayertarget";
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_bamenjinsuo_marks: {//八门金锁：buff标记
        marktext: "<font color= #EE9A00>八门</font>",
        intro: {
            content: "expansion",
            markcount: "expansion",
            name: "<font color= #EE9A00>八门</font>",
        },
        /**@param {Player} player @param {string} skill */
        async init(player, skill) {

        },
        /**@param {Player} player @param {string} skill */
        async onremove(player, skill) {
            const clearBamenZhenfaSkills = get.info({name: "TAF_bamenjinsuo"})?.clearBamenZhenfaSkills;
            if(clearBamenZhenfaSkills && typeof clearBamenZhenfaSkills === "function") {
                await clearBamenZhenfaSkills(player);
            } else {
                const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await player.loseToDiscardpile(extCards);
            }
            player.unmarkSkill(skill);
        },
        trigger: {
            player: ["dieBegin"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        filter(event, player) {
            return true;
        },
        async content(event, trigger, player) {
            await player.removeSkill(event.name)
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_jing: {//惊门
        trigger: {
            player: ["dieBegin"],
            target: ["useCardToTarget"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_jing')) return false;

            if(name === "dieBegin") return true;
            //其成为伤害牌的目标时，随机弃置手牌区半数向下取整张牌。
            const cards_h = player.getCards("h");
            const disnum = Math.floor(cards_h.length / 2);
            return event.card && get.tag(event.card, "damage") &&  get.tag(event.card, "damage") >= 1 && disnum > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                const cards_h = player.getCards("h");
                const disnum = Math.floor(cards_h.length / 2);
                if (disnum > 0) {
                    const chatlist = [
                        '风吹鸡蛋壳，牌走人安乐！……啊不对，怎么是我的牌呀？',
                        '呜呜呜，赔我' + disnum + '张牌哇！',
                        '(⊙o⊙)…03，我表示不服！'
                    ];
                    player.chat(randomGet(chatlist));
                    await player.discard(randomGets(cards_h, disnum));
                }
            }
            await player.removeSkill(event.name);
        },
        ai: {
            effect: {
                /**@param {VCard} card @param {Player} player @param {Player} target */
                target: function(card, player, target) {
                    const exCards = target.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_jing')) return;
                    if(get.tag(card, "damage") && get.tag(card, "damage") >= 1){
                        const cards_h = target.getCards("h");
                        const disnum = Math.floor(cards_h.length / 2);
                        return [1, - disnum];
                    }
                },
                /**@param {VCard} card @param {Player} player @param {Player} target */
                player: function(card, player, target) {
                    const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_jing')) return;
                    if(get.tag(card, "damage") && get.tag(card, "damage") >= 1 && player === target){
                        const cards_h = player.getCards("h");
                        const disnum = Math.floor(cards_h.length / 2);
                        return [1, - disnum];
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_xiu: {//休门
        trigger: {
            player: ["dieBegin","phaseUseBegin"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_xiu')) return false;

            if(name === "dieBegin") return true;
            //其出牌阶段开始时，随机与区域内牌数最少的一名其他角色，随机平均分手牌区与装备区的牌(其向下取整)。
            const targets = game.filterPlayer(o => o !== player && o.isIn()).sort((a,b) => a.getCards("he").length - b.getCards("he").length);
            if(!targets || targets.length === 0) return false;
            if(player.getCards("he").length === 0 && targets[0].getCards("he").length === 0) return false;
            return true;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                /**@type {Player[]} */
                const targets = game.filterPlayer(o => o !== player && o.isIn()).sort((a,b) => a.getCards("he").length - b.getCards("he").length);
                if (targets.length > 0) {
                    const heNumlist = targets.map(o => o.getCards('he').length);
                    const minHeNum = Math.min(...heNumlist);
                    const minHeNumTs = targets.filter(o => o.getCards("he").length === minHeNum);
                    /**@type {Player} */
                    const target = randomGet(minHeNumTs);
                    player.line(target,'green');
                    if (player.getCards("he").length > target.getCards("he").length) {
                        player.chat('what？(｀ﾍ´)=03，亏大发啦。');
                    } else {
                        player.chat('what？呲溜，擦擦口水，这牌，无敌拉。娃哈哈！');
                    }
                    const cards_hs = [...player.getCards("h"), ...target.getCards("h")];
                    const cards_es = [...player.getCards("e"), ...target.getCards("e")];
                    const TgainHsNum = Math.ceil(cards_hs.length / 2);
                    const TgainEsNum = Math.ceil(cards_es.length / 2);
                    if(TgainHsNum > 0) {
                        const TgainCards_hs = randomGets(cards_hs, TgainHsNum);
                        const PgainCards_hs = cards_hs.filter(card => !TgainCards_hs.includes(card));
                        if(TgainCards_hs.length) await target.gain(TgainCards_hs, "giveAuto", "bySelf");
                        if(PgainCards_hs.length) await player.gain(PgainCards_hs, "giveAuto", "bySelf");
                    }
                    if(TgainEsNum > 0) {
                        const TgainCards_es = randomGets(cards_es, TgainEsNum);
                        const PgainCards_es = cards_es.filter(card => !TgainCards_es.includes(card));
                        if(TgainCards_es.length) {
                            await target.gain(TgainCards_es, "giveAuto", "bySelf");
                            for(const card of TgainCards_es) {
                                if (target.canEquip(card,true)) await target.equip(card);
                            }
                        }
                        if(PgainCards_es.length) {
                            await player.gain(PgainCards_es, "giveAuto", "bySelf");
                            for(const card of PgainCards_es) {
                                if (player.canEquip(card,true)) await player.equip(card);
                            }
                        }
                    }
                }
            }
            await player.removeSkill(event.name);
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_shang: {//伤门
        trigger: {
            player: ["dieBegin","damageEnd"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_shang')) return false;

            if(name === "dieBegin") return true;
            //其受到伤害后，随机弃置两张牌(优先装备牌)。
            return event.num && event.num > 0 && player.getDiscardableCards(player,"he").length > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                const cards = player.getDiscardableCards(player,"he");
                const num = Math.min(2, cards.length);
                if (num > 0) {
                    const e_cards = player.getDiscardableCards(player,"e");
                    const h_cards = player.getDiscardableCards(player,"h");
                    const shuffled_e = fyShuffle(e_cards);
                    const shuffled_h = fyShuffle(h_cards);
                    const disCards = shuffled_e.concat(shuffled_h).slice(0, num);
                    if (disCards.length > 0) {
                        player.chat('啊，好疼，(〃＞皿＜)，我怎么又失手丢了' + num + '张牌诶，(｀ﾍ´)=3哇！');
                        await player.discard(disCards);
                    }
                }
            }
            await player.removeSkill(event.name);
        },
        ai: {
            effect: {
                /**@param {VCard} card @param {Player} player @param {Player} target */
                target: function(card, player, target) {
                    const exCards = target.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_shang')) return;
                    if(get.tag(card, "damage") && get.tag(card, "damage") >= 1){
                        const cards_he = target.getDiscardableCards(target,"he");
                        if(!cards_he.length) return;
                        const eff = Math.min(2,cards_he.length);
                        return [1, - eff];
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_si: {//死门
        trigger: {
            player: ["dieBegin","phaseAfter"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        /**@param {Player} player @param {string} skill */
        async init(player, skill) {
            if(!player.TAF_zhenfa_si_fengyin) player.TAF_zhenfa_si_fengyin = { inPhase: [], outPhase: [], };
            const skilllists = player.getSkills(null, false, false).filter(skill=> {
                return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte;
            });
            if (skilllists.length > 0) {
                const inDisNum = Math.ceil(skilllists.length / 2);
                const outDisNum = 1;
                player.TAF_zhenfa_si_fengyin.inPhase.push(...randomGets(skilllists, inDisNum));
                player.TAF_zhenfa_si_fengyin.outPhase.push(...randomGets(skilllists, outDisNum));
            }
            player.addSkillBlocker(skill);
            player.markSkill(skill);
            player.addTip(skill, "技能失效");
        },
        async onremove(player, skill) {
            player.TAF_zhenfa_si_fengyin = { inPhase: [], outPhase: [], };
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
            player.unmarkSkill(skill);
            player.removeSkillBlocker(skill);
            player.removeTip(skill);
        },
        skillBlocker:function (skill, player) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_si')) return false;
            
            if(!player.TAF_zhenfa_si_fengyin) return false;
            const { inPhase, outPhase } = player.TAF_zhenfa_si_fengyin;
            if (inPhase && _status.currentPhase === player) {
                return inPhase.includes(skill);
            } else if (outPhase && _status.currentPhase !== player) {
                return outPhase.includes(skill);
            }
            return false;
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_si')) return false;
            
            return true;
        },
        async content(event, trigger, player) {
            player.TAF_zhenfa_si_fengyin = { inPhase: [], outPhase: [] };
            await player.removeSkill(event.name);
        },
        mark: true,
        marktext:"<font color= #EE9A00>锁印</font>",
        intro:{
            name: "<font color= #EE9A00>八门·死门</font>",
            content:function (storage, player, skill) {
                const dislist = player.getSkills(null, false, false).filter(item => {
                    return lib.skill['TAF_zhenfa_si'].skillBlocker(item, player);
                });
                if (dislist.length) return "已失效技能：" + get.translation(dislist);
                return "无失效技能";
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_kai: {//开门
        trigger: {
            player: ["dieBegin","useCardToPlayer"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_kai')) return false;

            if(name === "dieBegin") return true;
            //其使用非伤害牌指定其他角色为唯一目标时，随机获得目标角色装备区至多两张牌。
            if(!event.targets || event.targets.length !== 1 || event.targets.includes(player)) return false;
            /**@type {Player} */
            const target = event.targets[0];
            return event.card && !get.tag(event.card, "damage") && target.getGainableCards(player, "e").length > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                /**@type {Player} */
                const target = trigger.targets[0];
                const cards = target.getGainableCards(player, "e");
                if (cards.length > 0) {
                    const num = Math.min(2, cards.length);
                    const gainedCards = randomGets(cards, num);
                    const chatlist1 = [
                        '哪里来的装备呢？真奇怪呢，哈哈哈哈……鹅。',
                        'ヾ(✿ﾟ▽ﾟ)ノ，这' + num + '张装备牌，我不说是谁的，我不说是什么牌！',
                    ];
                    const chatlist2 = [
                        '土匪呀？？？主公！我要告状，有人竟然敢拿我的装备牌，气死我啦！',
                        '啊？这！！！，这' + num + '张装备牌，你拿走吧，我不需要(〃＞皿＜)！！！',
                    ];
                    player.line(target,'green');
                    player.chat(randomGet(chatlist1));
                    target.chat(randomGet(chatlist2));
                    await player.gain(gainedCards, target, "giveAuto", "bySelf");
                }
            }
            await player.removeSkill(event.name);
        },
        ai: {
            "unequip_ai": true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                /**@param {VCard} card @param {Player} player @param {Player} target */
                player: function(card, player, target) {
                    const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_kai')) return;
                    if(!target || get.itemtype(target) !== 'player' || player === target) return;
                    if(!get.tag(card, "damage")){
                        const cards_e = target.getGainableCards(player, "e");
                        if(!cards_e.length) return;
                        const eff = Math.min(2, cards_e.length);
                        if(get.attitude(player, target) < 2) {
                            return [1, eff];
                        } else {
                            const cards_j1 = target.getGainableCards(player, "j");
                            const add = cards_j1.length > 0 ? 1 : 0;
                            return [1, - eff + add];
                        }
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_sheng: {//生门
        trigger: {
            player: ["dieBegin","dying"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_sheng')) return false;

            if(name === "dieBegin") return true;
            //其进入濒死状态时，回复一点体力，弃一张牌摸两张牌。
            return true;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                await player.recover();
                await player.chooseToDiscard(1,'he', true);
                await player.draw(2);
            }
            await player.removeSkill(event.name);
        },
        ai: {
            effect: {
                /**@param {VCard} card @param {Player} player @param {Player} target */
                target: function(card, player, target) {
                    const exCards = target.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_sheng')) return;
                    if(!target.hasFriend()) return;
                    if(get.attitude(player, target) >= 2) return;
                    if(get.tag(card, "damage") && get.tag(card, "damage") >= 1) {
                        const dyingNum = target.getDyingNum()
                        const damgeEdHp = target.hp - get.tag(card, "damage");
                        if(damgeEdHp === dyingNum) {
                            return [1, 1.5 - 1 + 2];
                        }
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_du: {//杜门
        trigger: {
            player: ["dieBegin","damageBegin2"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_du')) return false;

            if(name === "dieBegin") return true;
            //其受到伤害时，摸三张牌弃一张牌。
            return event.num && event.num > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                await player.draw(3);
                await player.chooseToDiscard(1,'he', true);
                player.chat('啊，好疼，虽然、但是、可是，我摸牌了诶，嘿嘿。');
            }
            await player.removeSkill(event.name);
        },
        ai: {
            effect: {
                /**@param {VCard} card @param {Player} player @param {Player} target */
                target: function(card, player, target) {
                    const exCards = target.getExpansions('TAF_bamenjinsuo_marks');
                    if(!exCards || !exCards.length) return;
                    const cardnames = exCards.map(card => card.name);
                    if(!cardnames.includes('TAF_bamenjinsuo_du')) return;
                    if(!target.hasFriend()) return;
                    if(get.attitude(player, target) >= 2) return;
                    if(get.tag(card, "damage") && get.tag(card, "damage") >= 1) {
                        const dyingNum = target.getDyingNum()
                        const damgeEdHp = target.hp - get.tag(card, "damage");
                        if(damgeEdHp > dyingNum) {
                            return [1, 3 - 1 + 0.5 ];
                        }
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_zhenfa_jingX: {//景门
        trigger: {
            player: ["dieBegin","phaseDiscardEnd"],
        },
        cardSkill: true,
        firstDo: true,
        forceDie: true,
        charlotte: true,
        silent: true,
        popup: false,
        forced: true,
        nopop:true,
        async onremove(player, skill) {
            const extCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(extCards.length) await player.loseToDiscardpile(extCards);
        },
        filter: function (event, player, name) {
            const exCards = player.getExpansions('TAF_bamenjinsuo_marks');
            if(!exCards || !exCards.length) return false;
            const cardnames = exCards.map(card => card.name);
            if(!cardnames.includes('TAF_bamenjinsuo_jingX')) return false;

            if(name === "dieBegin") return true;
            //其弃牌阶段结束时，观看一名其他角色的手牌，获得目标角色至多两张牌，目标角色摸一张牌。
            const targets = game.filterPlayer(o => o !== player && o.isIn() && o.getGainableCards(player, "h").length > 0);
            return targets.length > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name !== "dieBegin") {
                //player.getGainableCards(player, "h")
                /**@type {Player[]} */
                const targets = game.filterPlayer(o => o !== player && o.isIn() && o.getGainableCards(player, "h").length > 0);
                const prompt = setColor('〖八门景门〗：请选择观看一名其他角色的手牌，获得其至多两张牌，其摸一张牌。');
                const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                    return targets.includes(target);
                }).set('ai', target => {
                    const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a,b) => {
                        const cards_a = a.getCards('h').length;
                        const cards_b = b.getCards('h').length;
                        if(cards_a !== cards_b) return cards_a - cards_b;
                        return a.hp - b.hp;
                    });
                    if(enemies.length > 0) {
                        const targetWithTwoCards = enemies.filter(target=> target.getGainableCards(player, "h").length >= 2);
                        if (targetWithTwoCards && targetWithTwoCards.length > 0) {
                            return target === targetWithTwoCards[0];
                        } else {
                            return target === enemies[0];
                        }
                    }
                    return target === randomGet(targets);
                }).set('forced', true).forResult();
                if (result.bool) {
                    /**@type {Player} */
                    const target = result.targets[0];
                    const att = get.attitude(player, target);
                    player.line(target,'green');
                    if (att >= 2) {
                        player.chat('终于轮到，咱们两个打配合拉，放心，有我在。');
                        target.chat('好配合！妙啊，我的友，(#^.^#)');
                    } else {
                        player.chat('<{=．．．．(嘎~嘎~嘎~)');
                        target.chat('(⊙o⊙)…03，你看，你看，你再看，哇，我表示不服！');
                    }
                    const canGainCards = target.getGainableCards(player, "h");
                    const gainNum = Math.min(2, canGainCards.length);
                    const prompt = setColor('请选择获得' + get.translation(target) + '至多' + get.cnNumber(gainNum) + '张牌。');
                    const chooseCard = await player.chooseCardButton( prompt, canGainCards, [1, gainNum]).set("filterButton", (button) => {
                        return true;
                    }).set("ai", (button) => {
                        const card = button.link;
                        const valueCards = canGainCards.sort((a,b) => {
                            return att >= 2 ? get.value(a,target) - get.value(b,target) : get.value(b,player) - get.value(a,player);
                        }).slice(0, gainNum);
                        return valueCards.includes(card);
                    }).set('forced', true).forResult();
                    if (chooseCard.bool) {
                        const gainedCards = chooseCard.links;
                        if (gainedCards.length > 0) {
                            await player.gain(gainedCards,target,'giveAuto','bySelf');
                            await target.draw(1);
                        }
                    }
                }
            }
            await player.removeSkill(event.name);
        },
        "_priority": Infinity,
    },
};
const sCardsSkills = {
    ...equipSkills,
    ...otherSkills,
};
export default sCardsSkills;