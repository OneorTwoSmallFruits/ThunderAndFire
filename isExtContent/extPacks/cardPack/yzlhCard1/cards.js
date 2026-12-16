import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../main.js';
/** @typedef {import('../../../extLib/settings//extConfig.js').Skill} extSkill */
const { 
    setColor, delay, randomGet, randomGets,
    compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies, excCardsAudio, diyCardsAudio, extPlayCardAudio
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill}*/
export const 基本牌 = {
    TAF_leishan: {//雷闪
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "basic",
        cardnature: "thunder",
        nature: ["thunder"],
        notarget: true,
        nodelay: true,
        image: "ext:银竹离火/image/card/TAF_leishan.png",
        global: [],
        async content(event, trigger, player) {
            let evt2 = event.getParent(3)._trigger || {};
            const evt2x = event.getParent("_TAFnatureShan_skill");
            if(evt2x && evt2x.player === player && evt2x.triggername === "useCardToBegin"){
                evt2 = evt2x._trigger;
            }
            evt2.neutralize();
            const evt = evt2.getParent();
            const next = game.createEvent("TAF_leishan_effect");
            _status.event.next.remove(next);
            evt.after.unshift(next);
            next.player = player;
            next.setContent(async function () {
                const Parent = event.getParent();
                if (Parent && Parent.respondTo) {
                    const target = Parent.respondTo[0];
                    if (target && target.isIn()) target.link(true);
                    const card = Parent.respondTo[1];
                    if (card && card.cards && card.cards.length > 0) {
                        const gaincards = card.cards;
                        await player.gain(gaincards, "gain2", "log");
                    }
                }
                const targets = game.players.filter(o => o.isIn() && o.getDisSkills().length > 0);
                if (targets.length) {
                    const prompt = setColor("〖雷闪〗：是否选择场上一名有因〖封印〗类失效技能的角色，解除其至多一个正在被封印的技能？");
                    const result = await player.chooseTarget(prompt, 1, function (card, player, target) {
                        return targets.includes(target);
                    }).set('ai', function (target) {
                        return get.attitude(player, target) >= 2;
                    }).forResult();
                    if (result.bool) {
                        const target = result.targets[0];
                        player.line(target, "thunder");
                        const skills = target.getDisSkills();
                        let lists = skills.concat('cancel2');
                        const removeResult = await player.chooseControl(lists).set ("ai", () => {
                            return skills.randomGet();
                        }).set('forced', true).forResult();
                        game.broadcastAll(function(){
                            game.playAudio('..', 'extension', '银竹离火/audio/effect','TAF_leishan_effect');
                        })
                        target.removeDisSkills(removeResult.control);
                    }
                }
            });
        },
        ai: {
            natureShan: function (player, target, card, map) {
                const { event, baseDamage, effect, getCanRespondBool, natureShanCards, canRespondCards } = map;
                let eff = 0;
                const getDisSkillsTargets = game.players.filter(o => o.isIn() && o.getDisSkills().length > 0);
                if(getDisSkillsTargets.some(o => get.attitude(player, o) >= 2)) {
                    eff = 2;
                } else {
                    const cards = card.cards;
                    if(cards && Array.isArray(cards) && cards.length) {
                        const sCards = cards.filter(card => get.itemtype(card) === 'card');
                        if(sCards.length) {
                            if(sCards.length === 1) {
                                const name = get.name(sCards[0],player);
                                if(name === 'sha') {
                                    if(player.hasCard(name)) {
                                        eff = getCanRespondBool ? (canRespondCards.length > 0 ? 0 : 1) : 1;
                                    } else {
                                        eff = 1;
                                    }
                                } else {
                                    eff = 1;
                                }
                            } else {
                                eff = sCards.length;
                            }

                        } else {
                            eff = getCanRespondBool ? (canRespondCards.length > 0 ? 0 : 1) : 1;
                        }
                    } else {
                        eff = getCanRespondBool ? (canRespondCards.length > 0 ? 0 : 1) : 1;
                    }
                }
                return eff;
            },
            basic: {
                order: 3.125,
                /**
                 * @example
                 * get.info({name:'TAF_leishan'},false).ai.basic.value({name:'TAF_leishan'},game.me)
                 * get.value({name:'TAF_leishan'},game.me)
                 * get.value({name:'TAF_huoshan'},game.me)
                 * get.value({name:'TAF_bingshan'},game.me)
                 * get.value({name:'tao'},game.me)
                 */
                value: function (card, player, index, method) {
                    return get.info({name:'TAF_huoshan'},false).ai.basic.value(card, player) * 0.981;
                },
                /**
                 * @example
                 * get.info({name:'TAF_leishan'},false).ai.basic.useful({name:'TAF_leishan'},game.me)
                 * get.useful({name:'TAF_leishan'},game.me)
                 * get.useful({name:'TAF_huoshan'},game.me)
                 * get.useful({name:'TAF_bingshan'},game.me)
                 * get.useful({name:'tao'},game.me)
                 */
                useful: function (card, i) {
                    return get.info({name:'TAF_huoshan'},false).ai.basic.useful(card, i) * 0.981;
                },
            },
            result: { player: 1 },
        },
    },
    TAF_huoshan: {//火闪
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "basic",
        cardnature: "fire",
        nature: ["fire"],
        notarget: true,
        nodelay: true,
        image: "ext:银竹离火/image/card/TAF_huoshan.png",
        global: [],
        async content(event, trigger, player) {
            let evt2 = event.getParent(3)._trigger || {};
            const evt2x = event.getParent("_TAFnatureShan_skill");
            if(evt2x && evt2x.player === player && evt2x.triggername === "useCardToBegin"){
                evt2 = evt2x._trigger;
            }
            evt2.neutralize();
            const evt = evt2.getParent();
            const next = game.createEvent("TAF_huoshan_effect");
            _status.event.next.remove(next);
            evt.after.unshift(next);
            next.player = player;
            next.setContent(async function () {
                await player.link(false);
                await player.draw();
                const Parent = event.getParent();
                if (Parent && Parent.respondTo) {
                    const target = Parent.respondTo[0];
                    if (target && target.isIn()) {
                        const ViewAs = extGet.viewAsCards('TAF_huoshan', (card)=> get.tag(card, "fireDamage"));
                        if(ViewAs.length > 0){
                            const prompt = setColor("〖火闪〗：是否对" + get.translation(target) + "使用一张火属性伤害牌？");
                            const result = await player.chooseCardsToUse(
                                ViewAs, target, prompt, "nocount","nodistance"
                            ).set("useCardAfter", async (event2, trigger2, player2, name2) => {
                                const evts = player.getHistory("sourceDamage", evt => {
                                    const parent = evt.getParent("useCard");
                                    if(parent && get.itemtype(parent) === 'event' && parent === trigger2) return true;
                                    return false;
                                });
                                if (evts && evts.length > 0) {
                                    if(target.isAlive() && !target.hasSkill('TAF_huoshan_skill',null,null,false)) {
                                        target.addSkill('TAF_huoshan_skill');
                                    }
                                }
                            }).forResult();
                        }
                    }
                }
            });
        },
        ai: {
            natureShan: function (player, target, card, map) {
                const { event, baseDamage, effect, getCanRespondBool, natureShanCards, canRespondCards } = map;
                let eff = 0;
                const ViewAs = extGet.viewAsCards('TAF_huoshan', (card)=> {
                    return get.tag(card, "fireDamage") && player.canUse(card, target, false, false);
                });
                if(ViewAs.length && ViewAs.some(card => get.effect(target, card, player, player) > 0)) {
                    eff = 1.5;
                } else {
                    eff = 1;
                }
                return eff;
            },
            basic: {
                order: 3.25,
                value: function (card, player, index, method) {
                    const newPlayer = (player && get.itemtype(player) === 'player') ? player : get.player();
                    const card2 = get.autoViewAs(card);
                    const useBool = () => {
                        const bool = lib.filter.cardEnabled(card2, newPlayer, "forceEnable");
                        if(!bool) return bool;
                        const mod = game.checkMod(card2, newPlayer, "unchanged", "cardRespondable", newPlayer);
                        if (mod !== "unchanged") {
                            return Boolean(mod);
                        }
                        return true;
                    };
                    if(!useBool()) return 2;
                    let fs = game.filterPlayer((current) => get.attitude(newPlayer, current) > 0), damaged = 0, needs = 0;
                    fs.forEach((f) => {
                        if (!newPlayer.canUse("tao", f)) {
                            return;
                        }
                        if (f.hp <= 1) {
                            needs++;
                        } else if (f.hp === 2) {
                            damaged++;
                        }
                    });
                    if (needs && damaged || newPlayer.hasSkillTag("maixie")) {
                        return Math.max(9, 5 * needs + 3 * damaged) * 0.985;
                    }
                    if (needs || damaged > 1) {
                        return 8 * 0.985;
                    }
                    if (damaged) {
                        return 7.5 * 0.985;
                    }
                    return Math.max(5, 9.2 - newPlayer.hp) * 0.985;
                },
                useful: function (card, i) {
                    const player = get.player();
                    const card2 = get.autoViewAs(card);
                    const useBool = () => {
                        const bool = lib.filter.cardEnabled(card2, player, "forceEnable");
                        if(!bool) return bool;
                        const mod = game.checkMod(card2, player, "unchanged", "cardRespondable", player);
                        if (mod !== "unchanged") {
                            return Boolean(mod);
                        }
                        return true;
                    };
                    if(!useBool()) return 2 / (1 + i);
                    let fs = game.filterPlayer((current) => get.attitude(player, current) > 0 && current.hp <= 2), damaged = 0, needs = 0;
                    fs.forEach((f) => {
                        if (f.hp > 3 || !lib.filter.cardSavable({name:'tao'}, player, f)) {
                            return;
                        }
                        if (f.hp > 1) {
                            damaged++;
                        } else {
                            needs++;
                        }
                    });
                    if (needs && damaged) {
                        return 5 * needs + 3 * damaged * 0.985;
                    }
                    if (needs + damaged > 1 || player.hasSkillTag("maixie")) {
                        return 8 * 0.985;
                    }
                    if (player.hp / player.maxHp < 0.7) {
                        return (7 + Math.abs(player.hp / player.maxHp - 0.5)) * 0.985;
                    }
                    if (needs) {
                        return 7 * 0.985;
                    }
                    if (damaged) {
                        return Math.max(3, 7.8 - i) * 0.985;
                    }
                    return Math.max(1, 7.2 - i) * 0.985;
                },
            },
            result: { player: 1 },
        },
    },
    TAF_bingshan: {//冰闪
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "basic",
        cardnature: "ice",
        nature: ["ice"],
        notarget: true,
        nodelay: true,
        image: "ext:银竹离火/image/card/TAF_bingshan.png",
        global: [],
        async content(event, trigger, player) {
            let evt2 = event.getParent(3)._trigger || {};
            const evt2x = event.getParent("_TAFnatureShan_skill");
            if(evt2x && evt2x.player === player && evt2x.triggername === "useCardToBegin"){
                evt2 = evt2x._trigger;
            }
            evt2.neutralize();
            const evt = evt2.getParent();
            const next = game.createEvent("TAF_bingshan_effect");
            _status.event.next.remove(next);
            evt.after.unshift(next);
            next.player = player;
            next.setContent(async function () {
                const Parent = event.getParent();
                if (Parent && Parent.respondTo) {
                    const target = Parent.respondTo[0];
                    if (target && target.isIn()) {
                        const step1 = async () => {
                            const cards = target.getCards('he');
                            if (cards.length > 0) {
                                const e_cards = target.getCards("e");
                                const h_cards = target.getCards("h");
                                function shuffle(array) {
                                    for (let i = array.length - 1; i > 0; i--) {
                                        const j = Math.floor(Math.random() * (i + 1));
                                        [array[i], array[j]] = [array[j], array[i]];
                                    }
                                    return array;
                                }
                                const shuffled_e = shuffle([...e_cards]);
                                const shuffled_h = shuffle([...h_cards]);
                                const disCards = shuffled_e.concat(shuffled_h).slice(0, 1);
                                if (disCards.length > 0) {
                                    await target.discard(disCards);
                                }
                            };
                            const equipCards = await player.specifyCards_new("equip");
                            if (equipCards.length > 0) {
                                if (player.canEquip(equipCards[0], true)) await player.equip(equipCards[0]);
                            }
                        };
                        const step2 = async () => {
                            /**@type {Array<Card>}*/
                            const allPileCards = player.getCardsform_new();
                            const delayCards = allPileCards.filter(card => {
                                return get.type(card) === "delay" && !target.hasJudge(card) && lib.filter.judge(card, target, target);
                            });
                            if (delayCards.length > 0) {
                                const prompt = setColor("〖冰闪〗：是否将牌堆或弃牌堆中随机一张延时锦囊牌置于" + get.translation(target) + "的判定区？");
                                const result = await player.chooseBool(prompt).set('ai', () => {
                                    let effect = 0;
                                    for (const card of delayCards) {
                                        effect += get.effect(target, card, player, player);
                                    }
                                    return effect > 0;
                                }).forResult();
                                if (result.bool) {
                                    await player.useCard(delayCards[0], target, false);
                                }
                            }
                        };
                        await step1();
                        await step2();
                    }
                }
            });
        },
        ai: {
            natureShan: function (player, target, card, map) {
                const { event, baseDamage, effect, getCanRespondBool, natureShanCards, canRespondCards } = map;
                let eff = 0;
                const isFriend = get.attitude(player, target) >= 2;
                if(isFriend) {
                    eff = getCanRespondBool ? (canRespondCards.length > 0 ? 0 : 1) : 1;
                } else {
                    eff = 1.5;
                }
                return eff;
            },
            basic: {
                order: 3.375,
                value: function (card, player, index, method) {
                    return get.info({name:'TAF_huoshan'},false).ai.basic.value(card, player) * 0.985;
                },
                useful: function (card, i) {
                    return get.info({name:'TAF_huoshan'},false).ai.basic.useful(card, i) * 0.985;
                },
            },
            result: { player: 1 },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 锦囊牌 = {
    TAF_jinghuashuiyue: {//镜花水月
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "trick",
        enable: function(card, player) {
            const mode = get.mode();
            return mode !== "guozhan";
        },
        image: "ext:银竹离火/image/card/TAF_jinghuashuiyue.png",
        filterTarget: function(card, player, target) {
            return target.isIn();
        },
        selectTarget: 1,
        /**
         * @param {Player} player 
         * @param {Player} target 
         * @param {Object} map 
         */
        shouyi(player, target, map){
            const changeFirst = () => {
                let result = 0;
                if(map.maxHp !== target.maxHp) {
                    const num = Math.abs(map.maxHp - target.maxHp);
                    if(map.maxHp < target.maxHp) {
                        result -= num;
                    } else {
                        result += num;
                    }
                }
                if(map.hp !== target.hp) {
                    const num = Math.abs(map.hp - target.hp);
                    if(map.hp < target.hp) {
                        result -= num;
                    } else {
                        result += num;
                    }
                }
                if(map.hujia !== target.hujia) {
                    const num = Math.abs(map.hujia - target.hujia);
                    if(map.hujia < target.hujia) {
                        result -= num;
                    } else {
                        result += num;
                    }
                }
                return result;
            };
            const changelinke = () => {
                let result = 0;
                const islinked = map.islinked;
                const bool = target.isLinked();
                if(islinked && !bool) {
                    result -= 0.25;
                } else if(!islinked && bool) {
                    result += 0.25;
                }
                return result;
            };
            const changeTurnOver = () => {
                let result = 0;
                const isTurnedOver = map.isTurnedOver;
                const bool = target.isTurnedOver();
                if(isTurnedOver && !bool) {
                    result -= 2;
                } else if(!isTurnedOver && bool) {
                    result += 2;
                }
                return result;
            };
            const changeJudge = () => {
                let result = 0;
                const disableJudge = map.disableJudge;
                const bool = target.isDisabledJudge();
                if(disableJudge && !bool) {
                    result += 0.25;
                }
                return result;
            };
            const changeEquipSlots = () => {
                let result = 0;
                for(const item in map.disabledSlots) {
                    if(!map.disabledSlots.hasOwnProperty(item)) continue;
                    const number = map.disabledSlots[item];
                    const number2 = target.countDisabledSlot(item);
                    if(number === number2) continue;
                    const change = Math.abs(number - number2)
                    if(number > number2) {
                        result -= change;
                    } else {
                        result += change;
                    }
                }
                for(const item in map.expandedSlots) {
                    if(!map.expandedSlots.hasOwnProperty(item)) continue;
                    const number = map.expandedSlots[item];
                    const number2 = target.countEnabledSlot(item);
                    if(number === number2) continue;
                    const change = Math.abs(number - number2);
                    if(number > number2) {
                        result += change;
                    } else {
                        result -= change;
                    }
                }
                return result;
            };
            const changeCards = () => {
                let result = 0;
                const change_h = Math.abs(map.cards.h.length - target.getCards("h").length);
                if(map.cards.h.length < target.getCards("h").length) {
                    result -= change_h;
                } else {
                    result += change_h;
                }
                const change_e = Math.abs(map.cards.e.length - target.getCards("e").length);
                if(map.cards.e.length < target.getCards("e").length) {
                    result -= change_e;
                } else {
                    result += change_e;
                }
                const oldJ = map.cards.j, nowJ = target.getCards("j");
                for(const card of oldJ) {
                    const effect = get.effect(target, card, target, target);
                    if(effect > 0) {
                        result += 1.5;
                    } else {
                        result -= 2;
                    }
                }
                for(const card of nowJ) {
                    const effect = get.effect(target, card, target, target);
                    if(effect > 0) {
                        result -= 1.5;
                    } else {
                        result += 2;
                    }
                }
                return result;
            };
            const shouyi = changeFirst() + changelinke() + changeTurnOver() + changeJudge() + changeEquipSlots() + changeCards();
            const att = get.attitude(player, target);
            return att >= 2 ? shouyi : - shouyi;
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(!target || get.itemtype(target) !== "player" || !target.isIn()) return;
            const disabledSlots = {};
            const expandedSlots = {};
            const equipList = ['equip1', 'equip2', 'equip3', 'equip4', 'equip5'];
            for(const item of equipList) {
                if(target.countDisabledSlot(item) > 0) {
                    const num = target.countDisabledSlot(item);
                    disabledSlots[item] = num;
                }
                if(target.countEnabledSlot(item) > 0) {
                    const num = target.countEnabledSlot(item);
                    expandedSlots[item] =  num;
                }
            }
            const map = {
                maxHp: target.maxHp,
                hp: target.hp,
                hujia: target.hujia,
                islinked: target.isLinked(),
                isTurnedOver: target.isTurnedOver(),
                disableJudge: target.isDisabledJudge(),
                disabledSlots: disabledSlots,
                expandedSlots: expandedSlots,
                cards:{
                    h: target.getCards("h"),
                    e: target.getCards("e"),
                    j: target.getCards("j"),
                }
            };
            const storage = target.storage['TAF_jinghuashuiyue'];
            if(!storage || typeof storage !== 'object' || Object.keys(storage).length === 0) {
                target.storage['TAF_jinghuashuiyue'] = {}
            }
            target.storage['TAF_jinghuashuiyue'][player.playerid] = map;
            target.when("phaseUseBegin").filter((event2, player2, name2) => {
                const mode = get.mode();
                if (mode === 'guozhan') return false;
                return true;
            }).step(async (event2, trigger2, player2) => {
                /** @type {Player}*/
                const target = player2;
                /**@type {Object} */
                const storage = target.storage['TAF_jinghuashuiyue'];
                if(storage && typeof storage === 'object') {
                    for(const id in storage) {
                        if(!storage.hasOwnProperty(id)) continue;
                        /**@type {Player[]} */
                        const allPlayers = game.players.filter(o => o.isIn());
                        const thisPlayer = allPlayers.find(o => o.playerid === id && o.isIn());
                        if(!thisPlayer || get.itemtype(thisPlayer) !== 'player') continue;
                        /**@type {Object} */
                        const map = storage[id]
                        const prompt = extFunction.setColor("〖镜花水月〗：是否令「" + get.translation(target) + "」的状态更改为之前的状态？");
                        const shouyi = get.info({name: 'TAF_jinghuashuiyue'}).shouyi(thisPlayer, target, map);
                        const result = await thisPlayer.chooseBool(prompt).set('ai', () => {
                            return shouyi > 0;
                        }).forResult();
                        if (result.bool) {
                            thisPlayer.line(target,'fire');
                            await extPlayCardAudio('TAF_jinghuashuiyue', thisPlayer);
                            game.log(thisPlayer,'对',target,'发动了〖镜花水月〗。')
                            const changeFirst = async () => {
                                if(map.maxHp !== target.maxHp) {
                                    const num = Math.abs(map.maxHp - target.maxHp);
                                    if(map.maxHp < target.maxHp) {
                                        await target.loseMaxHp(num);
                                    } else {
                                        await target.gainMaxHp(num);
                                    }
                                }
                                if(map.hp !== target.hp) {
                                    const num = Math.abs(map.hp - target.hp);
                                    if(map.hp < target.hp) {
                                        await target.loseHp(num);
                                    } else {
                                        await target.recover(num);
                                    }
                                }
                                if(map.hujia !== target.hujia) {
                                    const num = Math.abs(map.hujia - target.hujia);
                                    let change = num;
                                    if(map.hujia < target.hujia) change = -num;
                                    await target.changeHujia(change);
                                }
                                target.update();
                            };
                            await changeFirst();
                            const changelinke = async () => {
                                //await game.me.link(true);
                                const islinked = map.islinked;
                                const bool = target.isLinked();
                                if(islinked && !bool) {
                                    await target.link(true);
                                } else if(!islinked && bool) {
                                    await target.link(false);
                                }
                            };
                            await changelinke();
                            const changeTurnOver = async () => {
                                //await game.me.turnOver(true);
                                const isTurnedOver = map.isTurnedOver;
                                const bool = target.isTurnedOver();
                                if(isTurnedOver && !bool) {
                                    await target.turnOver(true);
                                } else if(!isTurnedOver && bool) {
                                    await target.turnOver(false);
                                }
                            };
                            await changeTurnOver();
                            const changeJudge = async () => {
                                //await game.me.disableJudge();
                                const disableJudge = map.disableJudge;
                                const bool = target.isDisabledJudge();
                                if(disableJudge && !bool) {
                                    await target.disableJudge();
                                } else if(!disableJudge && bool) {
                                    await target.enableJudge();
                                }
                            };
                            await changeJudge();
                            const changeEquipSlots = async () => {
                                //await game.me.expandEquip(2);
                                //await game.me.disableEquip(2);
                                //已调试完毕
                                for(const item in map.disabledSlots) {
                                    if(!map.disabledSlots.hasOwnProperty(item)) continue;
                                    const number = map.disabledSlots[item];
                                    const number2 = target.countDisabledSlot(item);
                                    if(number === number2) continue;
                                    const change = Math.abs(number - number2)
                                    if(number > number2) {
                                        for(let i = 0; i < change; i++) {
                                            await target.disableEquip(item);
                                        }
                                    } else {
                                        for(let i = 0; i < change; i++) {
                                            await target.enableEquip(item);
                                        }
                                    }
                                }
                                for(const item in map.expandedSlots) {
                                    if(!map.expandedSlots.hasOwnProperty(item)) continue;
                                    const number = map.expandedSlots[item];
                                    const number2 = target.countEnabledSlot(item);
                                    if(number === number2) continue;
                                    const change = Math.abs(number - number2);
                                    if(number > number2) {
                                        for(let i = 0; i < change; i++) {
                                            await target.enableEquip(item);
                                        }
                                    } else {
                                        for(let i = 0; i < change; i++) {
                                            await target.disableEquip(item);
                                        }
                                    }
                                }
                            };
                            await changeEquipSlots();
                            /**
                             * @param {Card[]} oldCards 
                             * @param {Card[]} nowCards 
                             */
                            const changeCards = async (oldCards, nowCards) => {
                                const result = [];
                                const filter = () => {
                                    if(oldCards.length !== nowCards.length) return true;
                                    return nowCards.some(card => !oldCards.includes(card));
                                };
                                if(!filter()) return result;
                                const hasCards = nowCards.filter(card => oldCards.includes(card));
                                const toDisCards = nowCards.filter(card => !hasCards.includes(card));
                                if(toDisCards.length) {
                                    await target.discard(toDisCards);
                                }
                                const toFindCards = oldCards.filter(card => !hasCards.includes(card));
                                if(toFindCards.length) {
                                    //仅从牌堆或弃牌堆寻找。
                                    const allCards = extGet.cardsForm(['allPile','hej']);
                                    for(const card of allCards) {
                                        if(toFindCards.includes(card)) {
                                            result.push(card);
                                        }
                                    }
                                }
                                return result;
                            };
                            const cards_h = await changeCards(map.cards.h, target.getCards("h"));
                            if(cards_h.length) await target.gain(cards_h,'bySelf');
                            const cards_e = await changeCards(map.cards.e, target.getCards("e"));
                            if(cards_e.length) {
                                for(const card of cards_e) {
                                    if(target.canEquip(card,true)) await target.equip(card);
                                }
                            }
                            const cards_j = await changeCards(map.cards.j, target.getCards("j"));
                            if(cards_j.length) {
                                for(const card of cards_j) {
                                    if(!target.hasJudge(card) && lib.filter.judge(card, target, target)) {
                                        await target.addJudge(card);
                                    }
                                }
                            }
                        }
                        delete target.storage['TAF_jinghuashuiyue'][id];
                    }
                }
                await player2.removeSkill(event2.name);
            });
        },
        ai: {
            basic: {
                order: (card, player) => {
                    if(!player || get.itemtype(player) !== "player") return 1;
                    const filter = () => {
                        if(player.isTurnedOver()) return false;
                        const judges = player.getCards('j');
                        if(judges.length) return false;
                        const hsNum = player.getCards("h").length - 1;
                        const num = player.getHandcardLimit();
                        return hsNum > num + 2;
                    };
                    const list = ['wuzhong','guohe','shunshou']
                    const orders = list.map(item => extGet.originalOrder(item, player));
                    const max = Math.max(...orders);
                    return filter() ? max * 1.125 : 1;
                },
                value: function (card, player, index, method) {
                    return 4.5;
                },
                useful: 0,
            },
            result: {
                player(player, target) {
                    const value = [];
                    const enemies = getEnemies(player).filter(e => e.isIn());
                    if(enemies.length) {
                        for(const enemy of enemies) {
                            if(value.length) break;
                            const num = enemy.getHandcardLimit();
                            const hs = enemy.getCards("h");
                            if(hs.length >= num + 2) continue;
                            if(enemy.isTurnedOver()) {
                                value.push(enemy);
                                break;
                            }
                            const hp = enemy.hp;
                            const maxHp = enemy.maxHp;
                            if(maxHp > 2 && hp <= enemy.getSmaxHpFraction(3)) {
                                value.push(enemy);
                                break;
                            }
                            const judges = enemy.getCards('j');
                            if(judges.length && judges.every(judge => get.effect(enemy, judge, player, player) > 0)) {
                                value.push(enemy);
                                break;
                            }
                            value.push(enemy);
                            break;
                        }
                    }
                    const friends = getFriends(player, true, true).filter(e => e.isIn());
                    if(friends.length) {
                        for(const friend of friends) {
                            if(value.length > 1) break;
                            if(friend.isTurnedOver()) continue;
                            const judges = friend.getCards('j');
                            if(judges.length && judges.every(judge => get.effect(friend, judge, player, friend) <= 0)) continue;
                            const num = friend.getHandcardLimit()
                            const hs = friend.getCards("h");
                            if(hs.length >= num + 2) {
                                value.push(friend);
                                break;
                            }
                        }
                    }
                    if(value.length > 0) {
                        if(value.length === 1) {
                            return value.includes(target) ? 1 : 0;
                        } else {
                            if(target === value[1]) return 1;
                            else return 0;
                        }
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_pofuchenzhou: {//破釜沉舟
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "trick",
        enable: function(card, player) {
            const disCards = player.getDiscardableCards(player, "hej");
            return disCards.length > 0;
        },
        image: "ext:银竹离火/image/card/TAF_pofuchenzhou.png",
        filterTarget: function(card, player, target) {
            const disCards = target.getDiscardableCards(target, "hej");
            return target === player && disCards.length > 0 && target.isIn();
        },
        selectTarget: 1,
        toself: true,
        modTarget: true,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(!target || get.itemtype(target) !== "player" || !target.isIn()) return;
            const disCards = target.getDiscardableCards(target, "hej");
            if (disCards.length > 0) {
                await target.discard(disCards);
                const equips = disCards.filter(c => get.type(c) === 'equip');
                await target.draw(equips.length + disCards.length);
                if(!target.storage.TAF_pofuchenzhou_skill) target.storage.TAF_pofuchenzhou_skill = {};
                const map = { bool: true, basic: 0, trick: 0, attack: equips.length };
                target.storage.TAF_pofuchenzhou_skill = map;
                target.addSkill("TAF_pofuchenzhou_skill");
            }
        },
        ai: {
            basic: {
                order: (card, player) => {
                    if(!player || get.itemtype(player) !== "player") return 0;
                    if(player.getCanAliveCards().length > 0) return 0;
                    const disCards = player.getDiscardableCards(player, "hej");
                    if(disCards.length === 0) return 0;
                    const esBool = player.getCards('e').some(c => {
                        return get.subtype(c) === 'equip3' || get.subtype(c) === 'equip2';
                    });
                    if(esBool && !player.getAliveBool()) return 0;
                    const damageBool = getEnemies(player).some(e => {
                        if(!player.inRange(e)) return false;
                        const hs = e.getCards("h");
                        if(hs.length > 3) return false;
                        const damageCars = extGet.viewAsCards((card)=> get.tag(card, 'damage') && get.tag(card, 'damage') >= 1);
                        return damageCars.some(c => get.effect(e, c, player, player) > 0);
                    });
                    const list = ['wuzhong','guohe','shunshou']
                    const orders = list.map(item => extGet.originalOrder(item, player));
                    const min = Math.min(...orders);
                    return damageBool ? min * 0.985 : 0;
                },
                value: function (card, player, index, method) {
                    return 2.5;
                },
                useful: 0,
            },
            result: {
                player(player, target) {
                    return get.order({name:'TAF_pofuchenzhou'}, player);
                },
            },
        },
    },
    thundertenwintenlose: {//十胜十败
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        derivation: "moon_guojia",
        type: "delay",
        image: "ext:银竹离火/image/card/thundertenwintenlose.png",
        modTarget: function(card, player, target) {
            return lib.filter.judge(card, player, target);
        },
        enable: function(card, player) {
            return player.canAddJudge(card);
        },
        filterTarget: function(card, player, target) {
            return lib.filter.judge(card, player, target) && player === target;
        },
        selectTarget: 1,
        toself: true,
        allowMultiple: false,
        judge(card) {
            const suit = get.suit(card);
            const number = get.number(card);
            if (suit === "spade" && number > 0 && number < 11 && number % 2 !== 0) {
                return -2; //其实是有益
            } else if (suit === "heart" && number > 0 && number < 11 && number % 2 === 0) {
                return -2;//其实是有益
            } else {
                return 2;
            }
        },
        judge2(result) {
            if (result.bool == false) return true;
            return false;
        },
        async effect(result) {
            const player = result.player;
            const prompt0 = setColor("此〖十胜十败〗牌，判定结果非点数十之内的，奇数且为♠ / 偶数且为♥，判定失败，此牌将移动至下家判定区！");
            const prompt1 = setColor("此〖十胜十败〗牌，判定结果为点数十之内的，奇数且为♠ / 偶数且为♥，判定生效，且有有效目标！");
            const prompt2 = setColor("此〖十胜十败〗牌，判定结果为点数十之内的，奇数且为♠ / 偶数且为♥，判定生效，但无有效目标！此牌将移动至下家判定区！");
            const prompt3 = setColor("请选择一名非郭嘉的其他角色，与其依次比较手牌区、装备区、判定区的牌数：胜第一项，你摸两张牌；胜第二项，你回复一点体力与其均横置；胜第三项，其受到一点无来源的🔥伤害！");
            if (result._result.bool === false) {
                const targets = game.filterPlayer(function (current) {
                    if(current == player || !current.isIn()) return false;
                    if(extGet.checkTargetHas(current,"郭嘉")) return false;
                    return true;
                });
                if (!targets || targets.length === 0) { 
                    game.log(prompt2);
                    player.addJudgeNext(result.card);
                } else {
                    game.log(prompt1);
                    const result = await player.chooseTarget(prompt3, true, function (card, player, target) {
                        return targets.includes(target);
                    }).set('ai', function (target) {
                        const Vcard = {name: "thundertenwintenlose"}
                        const result = get.info(Vcard,false).tenwintenloseAI(player);
                        if(result) {
                            if(result === target) return 1;
                            else return 0;
                        }
                        return 0;
                    }).forResult();
                    if (result.bool) {
                        const num = Math.floor(Math.random() * 2) + 1;
                        game.playAudio('..', 'extension', '银竹离火/audio/card/skills', 'thundertenwintenlose_skill' + num);
                        const target = result.targets[0];
                        player.line(target, 'fire');
                        const phs = player.getCards('h').length;
                        const pes = player.getCards('e').length;
                        const pjs = player.getCards('j').length;
                        const ths = target.getCards('h').length;
                        const tes = target.getCards('e').length;
                        const tjs = target.getCards('j').length;
                        if (phs > ths) {
                            game.log(player,'与',target,'比较手牌区牌数结果为','#g【胜】');
                            await player.draw(2);
                        } else if (phs <= ths) {
                            game.log(player,'与',target,'比较手牌区牌数结果为','#g【负】');
                        }
                        if (pes > tes) {
                            game.log(player,'与',target,'比较装备区牌数结果为','#g【胜】');
                            await player.recover();
                            await player.link(true);
                            await target.link(true);
                        } else if (pes <= tes) {
                            game.log(player,'与',target,'比较装备区牌数结果为','#g【负】');
                        }
                        if (pjs > tjs) {
                            game.log(player,'与',target,'比较判定区牌数结果为','#g【胜】');
                            await target.damage(1, "fire", "nosource");
                        } else if (pjs <= tjs) {
                            game.log(player,'与',target,'比较判定区牌数结果为','#g【负】');
                        }
                    }
                }
            } else {
                game.log(prompt0);
                player.addJudgeNext(result.card);
            }
        },
        cancel(card) {
            _status.event.player.addJudgeNext(card);
        },
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    player.addJudge(card);
                }
            }
        },
        /**  @param {Player} player   @param {string} choices  */
        tenwintenloseAI: function(player , choices = "targetAI") {
            const targetRegions = {
                hs: 'h',//可摸牌
                es: 'e',//可回复
                js: 'j',//可造成伤害
                hes: 'he',//可摸牌+可回复
                hjs: 'hj',//可摸牌+可造成伤害
                ejs: 'ej',//可回复+可造成伤害
                hejs: 'hej'//可摸牌+可回复+可造成伤害
            };
            const target = {};
            Object.entries(targetRegions).forEach(([key, region]) => {
                target[key] = game.players.filter(o =>
                    o.isAlive() &&
                    o !== player &&
                    !lib.translate[o.name].includes("郭嘉") &&
                    player.getCards(region).length > o.getCards(region).length &&
                    (key === 'js' || key === 'hjs' || key === 'ejs' || key === 'hejs' ? get.attitude(o, player) < 2 : true)
                );
            });
            const Damaged = player.isDamaged();
            const keynum = Math.max(1, Math.floor(player.maxHp / 3)) + 1;
            if (choices === "targetAI") {//用于判定生效，选择合适目标的AI
                if(target.hejs && target.hejs.length > 0) return target.hejs.sort((a, b) => a.hp - b.hp)[0];
                if(target.hejs && target.hejs.length > 0) return target.hejs.sort((a, b) => a.hp - b.hp)[0];
                if(Damaged && player.hp <= keynum){//回复＞伤害＞摸牌
                    if(target.ejs && target.ejs.length > 0) return target.ejs.sort((a, b) => a.hp - b.hp)[0];
                    if(target.hjs && target.hjs.length > 0) return target.hjs.sort((a, b) => a.hp - b.hp)[0];
                    if(target.hes && target.hes.length > 0) return target.hes[Math.floor(Math.random() * target.hes.length)];
                    if(target.es && target.es.length > 0) return target.es[Math.floor(Math.random() * target.es.length)];
                    if(target.js && target.js.length > 0) return target.js.sort((a, b) => a.hp - b.hp)[0];
                    if(target.hs && target.hs.length > 0) return target.hs[Math.floor(Math.random() * target.hs.length)];
                } else {//伤害＞摸牌＞回复
                    if(target.hjs && target.hjs.length > 0) return target.hjs.sort((a, b) => a.hp - b.hp)[0];
                    if(target.ejs && target.ejs.length > 0) return target.ejs.sort((a, b) => a.hp - b.hp)[0];
                    if(target.js && target.js.length > 0) return target.js.sort((a, b) => a.hp - b.hp)[0];
                    if(target.hes && target.hes.length > 0) return target.hes[Math.floor(Math.random() * target.hes.length)];
                    if(target.hs && target.hs.length > 0) return target.hs[Math.floor(Math.random() * target.hs.length)];
                    if(target.es && target.es.length > 0) return target.es[Math.floor(Math.random() * target.es.length)];
                }
                const targetlist = game.filterPlayer(o => o.isAlive() && o !== player && !lib.translate[o.name].includes("郭嘉"));
                return targetlist[Math.floor(Math.random() * targetlist.length)];//无事发生
            } else if (choices === "resultAI") {//用于判定失败，选择合适目标的AI
                const rejudge = {//检索场上可改判的敌我双方
                    friends: game.players.filter(o => o.isAlive() && o !== player && get.attitude(o, player) > 0 && o.hasSkillTag('rejudge', false, player)),
                    enemys: game.players.filter(o => o.isAlive() && o !== player && get.attitude(o, player) <= 0 && o.hasSkillTag('rejudge', false, player))
                };
                const guojia = {//检索场上敌我方郭嘉数量
                    friends: game.players.filter(o => o.isAlive() && o !== player && get.attitude(o, player) >= 2 && lib.translate[o.name].includes("郭嘉")),
                    enemys:  game.players.filter(o => o.isAlive() && o !== player && get.attitude(o, player) < 2 && lib.translate[o.name].includes("郭嘉")),
                };
                let shouyi = 0;
                const setMap = {
                    hejs: 1 + 2 + 1,
                    ejs:  1 + 1,
                    hjs:  1 + 2,
                    hes:  2 + 1,
                    es:  1,
                    js:  1,
                    hs:  2
                };
                if (rejudge.friends && rejudge.friends.length > 0) shouyi += rejudge.friends.length;
                if (rejudge.enemys && rejudge.enemys.length > 0) shouyi -= rejudge.enemys.length * 2;
                if (guojia.friends && guojia.friends.length > 0) shouyi += guojia.friends.length ;
                if (guojia.enemys && guojia.enemys.length > 0) shouyi -= guojia.enemys.length * 2;
                const regions = Object.entries(setMap);
                for(const [key, value] of regions) {
                    if(target[key] && target[key].length > 0) {
                        shouyi += value;
                        break;
                    }
                }
                if(player.hasSkill("thunderqizuo")) {
                    return Math.max(1, shouyi);
                } else {
                    return shouyi > 0 ? 1 : 0;
                }
            }
        },
        ai: {
            basic: {
                order: (card, player) => {
                    const key1 = player.hasSkill("thunderqizuo");
                    const key2 = player.hasSkill("thunderyiji");
                    if (key1 && key2) {
                        if (player.isHealthy() && player.canAddJudge(card)) {
                            return 4.5;
                        }
                    }
                    return 1.5;
                },
                value: function (card, player, index, method) {
                    const key = player.hasSkill("thunderyiji");
                    const cards = player.getCards("hes").filter(card => card.name !== "thundertenwintenlose");
                    if (key) {
                        if (!cards || cards.length === 0) return 9;
                        let valuelist = [];
                        for(let card of cards) {
                            const value = get.value(card);
                            if (value && value > 0) valuelist.push(value);
                        }
                        if (valuelist.length === 0) return 9;
                        const maxValue = Math.max(...valuelist) + 2;
                        return Math.max(9, maxValue);
                    }
                    return 2.5;
                },
                useful: function (card) {
                    let player = _status.event.player;
                    const key = player.hasSkill("thunderyiji");
                    const cards  = player.getCards("hes").filter(card => card.name !== "thundertenwintenlose");
                    if (key) {
                        if (!cards || cards.length === 0) return 2;
                        let usefullist = [];
                        for(let card of cards) {
                            const useful = get.useful(card);
                            if (useful && useful > 0) usefullist.push(useful);
                        }
                        if (usefullist.length === 0) return 2;
                        const maxUseful = Math.max(...usefullist) + 2;
                        return Math.max(2, maxUseful);
                    }
                    return 0;
                },
            },
            result: {
                player: function(player, target) {
                    const Vcard = {name: "thundertenwintenlose"}
                    const result = get.info(Vcard,false).tenwintenloseAI(player, "resultAI");
                    return result;
                },
            }
        }
    },
    TAF_shandian: {//闪电
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        cardnature: "thunder",
        nature: ["thunder"],
        derivation: "TAF_sf_zhangjiao",
        type: "delay",
        image: "ext:银竹离火/image/card/TAF_shandian.png",
        modTarget: function(card, player, target) {
            return lib.filter.judge(card, player, target);
        },
        enable: function(card, player) {
            return player.canAddJudge(card);
        },
        filterTarget: function(card, player, target) {
            return lib.filter.judge(card, player, target) && player === target;
        },
        selectTarget: 1,
        toself: true,
        allowMultiple: false,
        judge(card) {
            if (get.suit(card) === "spade" && get.number(card) > 1 && get.number(card) < 10) {
                return -5;
            }
            return 1;
        },
        judge2(result) {
            if (result.bool == false) return true;
            return false;
        },
        async effect(result) {
            const player = result.player;
            if (result._result.bool === false) {
                player.damage(1, "thunder", "nosource");
            } else {
                player.addJudgeNext(result.card);
            }
        },
        cancel(card) {
            _status.event.player.addJudgeNext(card);
        },
        async content(event, trigger, player) {
            const card = event.card;
            if (card && card.cards) {
                const hasNonOPosition = card.cards.some(singleCard => {
                    return get.position(singleCard, true) !== "o";
                });
                if (!hasNonOPosition) {
                    player.addJudge(card);
                }
            }
        },
        ai: {
            basic: {
                order: 1,
                useful: 0,
                value: 0,
            },
            tag: {
                damage: 0.16,
                natureDamage: 0.16,
                thunderDamage: 0.16,
            },
            result: {
                target: function(player, target) {
                    const num = game.countPlayer((current) => {
                        for (const skill of current.skills) {
                            const rejudge = get.tag(skill, "rejudge", current);
                            if (rejudge === void 0) {
                            continue;
                            }
                            if (get.attitude(target, current) > 0 && get.attitude(current, target) > 0) {
                            return rejudge;
                            }
                            return -rejudge;
                        }
                    });
                    if (num > 0) {
                        return num;
                    }
                    const mode = get.mode();
                    if (mode === "identity") {
                        if (target.identity === "nei") {
                            return 1;
                        }
                        const situ = get.situation();
                        if (target.identity === "fan") {
                            if (situ > 1) {
                                return 1;
                            }
                        } else if (situ < -1) {
                            return 1;
                        }
                    } else if (mode === "guozhan") {
                        if (target.identity === "ye") {
                            return 1;
                        }
                        if (game.hasPlayer((current) => current.identity === "unknown")) {
                            return -1;
                        }
                        if (get.population(target.identity) === 1) {
                            if (target.maxHp > 2 && target.hp < 2) {
                                return 1;
                            }
                            if (game.countPlayer() < 3) {
                                return -1;
                            }
                            if (target.hp <= 2 && target.countCards("he") <= 3) {
                                return 1;
                            }
                        }
                    }
                    return -1;
                },
            }
        }
    },
    TAF_suijiyingbian: {//随机应变
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        derivation: "sun_simazhao",
        global: ["TAF_suijiyingbian_viewAs"],
        image: "ext:银竹离火/image/card/TAF_suijiyingbian.png",
        fullskin: true,
        notarget: true,
        type: "trick",
        ai: {
            basic: {
                order: (card, player) => {
                    let order = 0.15;
                    if(!player || get.itemtype(player) !== "player") return order;
                    const ybCards = extGet.allYingBianCards(player);
                    if(!ybCards.length) return 0;
                    const vCard = player.storage[`sunzhaoxinViewAs`];
                    return extGet.originalOrder(vCard, player) + 0.125;
                },
                value: function (card, player, index, method) {
                    let value = 0.15;
                    if(!player || get.itemtype(player) !== "player") return value;
                    const ybCards = extGet.allYingBianCards(player);
                    if(!ybCards.length) return 0;
                    const vCard = player.storage[`sunzhaoxinViewAs`];
                    return extGet.originalValue(vCard, player) * 0.5;
                },
                useful: 0,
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
    },
    TAF_chuqibuyi: {//出其不意
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        derivation: "sun_simashi",
        fullskin: true,
        type: "trick",
        enable: true,
        image: "ext:银竹离火/image/card/TAF_chuqibuyi.png",
        filterTarget: function(card, player, target) {
            return target != player && target.countCards("h") > 0;
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player}*/
            const target = event.target;
            if (player.isDead() || !target.countCards("h")) {
                event.finish();
                return;
            }
            const targetName = get.translation(target);
            const result = await player.choosePlayerCard(target, "h", true).forResult();
            if (result.bool) {
                const cards = result.cards;
                target.showCards(cards);
                if (get.suit(event.card) != get.suit(cards[0])) {
                    const card = cards[0];
                    const cardName = get.translation(card);
                    const CardInfo = get.info({ name: get.name(card,player)} ,player);
                    const Vcard = get.autoViewAs({
                        name: get.name(card,player),
                        nature: get.nature(card,player),
                        suit: get.suit(card,player),
                        number: get.number(card,player),
                    }, "unsure");
                    const list = [];
                    if(!list.includes(0)) list.push(0);
                    const getUseBool = ()=>{
                        const allPlayers = game.players.filter(o => o.isIn());
                        return allPlayers.some(o => player.canUse(Vcard, o, true, true));
                    };
                    if(getUseBool()) {
                        if(!list.includes(1)) list.push(1);
                    }
                    const hs = player.getCards("h");
                    if(hs.length) {
                        if(!list.includes(2)) list.push(2);
                    }
                    const gainCards = target.getGainableCards(player, 'h');
                    if(gainCards.length && gainCards.includes(card)) {
                        if(!list.includes(3)) list.push(3);
                    }
                    const disCards = target.getDiscardableCards(player, 'h');
                    if(disCards.length && disCards.includes(card)) {
                        if(!list.includes(4)) list.push(4);
                    }
                    if(!list.length) {
                        event.finish();
                        return;
                    }
                    const number = list[Math.floor(Math.random() * list.length)];
                    if(number === 0) {
                        player.chat('我随机到了〖选项一〗。');
                        const logP = setColor('随机到了〖出其不意〗的〖选项一〗。')
                        game.log(player, logP);
                        const naturelist = [undefined, 'fire', 'thunder', 'ice'];
                        const nature = naturelist[Math.floor(Math.random() * naturelist.length)];
                        if(nature === undefined) {
                            await target.damage(1,'nocard', player);
                        } else {
                            await target.damage(1, nature,'nocard', player);
                        }
                    } else if(number === 1) {
                        player.chat('我随机到了〖选项二〗。');
                        const logP = setColor('随机到了〖出其不意〗的〖选项二〗。')
                        game.log(player, logP);
                        const result = await player.chooseCardsToUse(cards).forResult();
                    } else if(number === 2) {
                        player.chat('我随机到了〖选项三〗。');
                        const logP = setColor('随机到了〖出其不意〗的〖选项三〗。')
                        game.log(player, logP);
                        const prompt = setColor("〖出其不意〗：是否要选择一张手牌与「"+targetName+"」的"+cardName+"进行互换？");
                        const chooseCardResult = await player.chooseCard(prompt, 'h', 1, (card) => {
                            return hs.includes(card);
                        }).set('ai', (cardxx) => {
                            const sortedCards = hs.sort((a,b) => get.value(a,player) - get.value(b,player));
                            const valueCards = [sortedCards[0]];
                            if(get.value(card,player) > get.value(sortedCards[0],player)) {
                                if(valueCards.includes(cardxx)) return 1;
                                else return 0;
                            } else {
                                return false;
                            }
                        }).forResult();
                        if(chooseCardResult.bool) {
                            const chooseCards = chooseCardResult.cards;
                            await player.give(chooseCards, target);
                            await target.give(cards, player);
                        }
                    } else if(number === 3) {
                        player.chat('我随机到了〖选项四〗。');
                        const logP = setColor('随机到了〖出其不意〗的〖选项四〗。')
                        game.log(player, logP);
                        await player.gain(cards, target, 'giveAuto','bySelf');
                    } else if(number === 4) {
                        player.chat('我随机到了〖选项五〗。');
                        const logP = setColor('随机到了〖出其不意〗的〖选项五〗。')
                        game.log(player, logP);
                        await target.discard(cards);
                    }
                }
            }
        },
        ai: {
            basic: {
                order: 5,
                useful: 2,
                value: 6,
            },
            tag: {
                damage: 1/5,
                loseCard: 1/5,
                discard: 1/5,
                gain: 1/5,
            },
            result: {
                target: function(player, target, card){
                    let result = 0;
                    if(get.attitude(player, target) < 2) return - 1;
                    return result;
                },
                player: function(player, target, card){
                    let result = 0;
                    if(get.attitude(player, target) < 2) return 1;
                    return result;
                }
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 装备牌 = {
    TAF_yousijian: {//幽思剑
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        bingzhu: ["孙尚香"],
        image: "ext:银竹离火/image/card/TAF_yousijian.png",
        derivation: "TAF_mo_sunshangxiang",
        skills: ["TAF_yousijian_skill"],
        enable: true,
        distance: {
            attackFrom: -1,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async onLose(event, trigger, player) {
            const destroyFunc = async () => {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            };
            if(extGet.checkTargetHas(player, '孙尚香')) await destroyFunc();
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        cardPrompt(card, player) {
            const prompt = get.translation('TAF_yousijian_info');
            if(!player || get.itemtype(player) !== 'player') {
                return prompt;
            } else {
                return prompt;
            }
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                return 8.5;
            },
            basic: {
                equipValue: 8.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_zijinyi: {//子衿衣
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip2",
        image: "ext:银竹离火/image/card/TAF_zijinyi.png",
        derivation: "TAF_mo_sunshangxiang",
        changeEvt: {
            history: [],
            fromEquip: "TAF_zijinyi",
            toEquip: undefined,
        },
        /**
         * //获取装备变化事件
         * @param {'history' | 'fromEquip' | 'toEquip'} arg 
         * @example
         * const history = get.info({name:'TAF_zijinyi'},false).getChangeEvt('history');
         * const fromEquip = get.info({name:'TAF_zijinyi'},false).getChangeEvt('fromEquip');
         * const toEquip = get.info({name:'TAF_zijinyi'},false).getChangeEvt('toEquip');
         * const evt = get.info({name:'TAF_zijinyi'},false).getChangeEvt();
         */
        getChangeEvt: (arg) => {
            const info = get.info({name:'TAF_zijinyi'},false);
            const changeEvt = info.changeEvt || {};
            switch(arg) {
                case 'history':
                    return changeEvt.history;
                case 'fromEquip':
                    return changeEvt.fromEquip;
                case 'toEquip':
                    return changeEvt.toEquip;
                default:
                    return changeEvt;
            }
        },
        skills: ["TAF_zijinyi_skill"],
        enable: true,
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        updateZiJinyi:(isAll = true)=>{
            game.broadcastAll((isAll, lib, _status, extLib, extFunction, extGame, extGet, extPlayer) => {
                if(!('TAF_zijinyi' in _status) || typeof _status['TAF_zijinyi'] !== 'object' || _status['TAF_zijinyi'] === null) {
                    const fromequips = isAll ? Object.keys(lib.card) : lib.inpile || [];
                    const getAllEquips = fromequips.filter(name => {
                        if(name == 'TAF_zijinyi' || get.subtype(name) !== "equip2") return false;
                        const info = get.info({name:name},false);
                        const skills = info.skills || [];
                        return Array.isArray(skills) && skills.length > 0
                    });
                    _status['TAF_zijinyi'] = {};
                    for(const name of getAllEquips) {
                        _status['TAF_zijinyi'][name] = get.info({name:name},false).skills || [];    
                    }
                }
                const removeSkills = get.skillsFromEquips([{ name: "TAF_zijinyi" }]);
                const changeEquip = () => {
                    const addSkils = ['TAF_zijinyi_skill'];
                    let names = Object.keys(_status['TAF_zijinyi']);
                    const info = get.info({name:'TAF_zijinyi'},false);
                    const updateCheck = () => {
                        const history = info.getChangeEvt('history');
                        names = names.filter(name => !history.includes(name));
                        if(!names.length) {
                            info.changeEvt.history = [];
                            info.changeEvt.fromEquip = "TAF_zijinyi";
                            info.changeEvt.toEquip = undefined;
                            names = Object.keys(_status['TAF_zijinyi']);
                        }
                    }
                    updateCheck();
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip2") {
                        info.changeEvt.fromEquip = toEquip;
                    }
                    const name = extFunction.randomGet(names);
                    if(name && typeof name === 'string') {
                        addSkils.push(..._status['TAF_zijinyi'][name]);
                        info.changeEvt.toEquip = name;
                        info.changeEvt.history.push(name);
                        info.skills = [...new Set(addSkils)];
                    }
                    return info;
                };
                const info = changeEquip();
                let log = false;
                /**@type {Player[]} */
                const allPlayers = game.players.concat(game.dead);
                for (const player of allPlayers) {
                    const cards = player.getVCards("e", { name: "TAF_zijinyi" });
                    if(!cards.length) continue;
                    log = true;
                    const keepSkills = Object.values(player.additionalSkills).flat();
                    const removeSkills2 = removeSkills.filter(skill => !keepSkills.includes(skill));
                    if(removeSkills2.length) player.removeSkill(removeSkills2);
                    player.addEquipTrigger({ name: "TAF_zijinyi" });
                    while (cards.length) {
                        const vcard = cards.shift();
                        player.$addVirtualEquip(vcard, vcard.cards);
                    }
                }
                if(log) {
                    const prompt = `场上玩家装备区内的${get.poptip('TAF_zijinyi')}效果发生了变化，当前效果为：${get.poptip(info.changeEvt.toEquip)}。`
                    game.log(prompt);
                }
            }, isAll, lib, _status, extLib, extFunction, extGame, extGet, extPlayer);
            return _status['TAF_zijinyi'];
        },
        async onLose(event, trigger, player) {
            const destroyFunc = async () => {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            };
            if(extGet.checkTargetHas(player, '孙尚香')) await destroyFunc();
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        cardPrompt(card, player) {
            if(card && get.itemtype(card) === "card") {
                const info = get.info(card, false);
                if(info && info.getChangeEvt && typeof info.getChangeEvt === "function") {
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip2") {
                        const prompt = `　　此牌当前效果为：${get.poptip(toEquip)}。当此牌离开〖孙尚香〗的装备区时，销毁之。`
                        return setColor(prompt);
                    }
                }
            }
            return get.translation('TAF_zijinyi_info');
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                return 8.5;
            },
            basic: {
                equipValue: 8.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_jinshangtianhua: {//锦上添花
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip5",
        image: "ext:银竹离火/image/card/TAF_jinshangtianhua.png",
        enable: function(card, player) {
            return true;
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        skills: ["TAF_jinshangtianhua_skill"],
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        selectTarget: -1,
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                /**@type {VCard []} */
                const ViewAs = get.info('TAF_jinshangtianhua_skill').getViewAs(player);
                if(!ViewAs || !ViewAs.length) return 4.5;
                return 8.5;
            },
            basic: {
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_sanjianliangrendao: {//三尖两刃刀
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        bingzhu: ["杨戬"],
        image: "ext:银竹离火/image/card/TAF_sanjianliangrendao.png",
        derivation: "TAF_boss_yangjian",
        skills: ["TAF_sanjianliangrendao_skill"],
        enable: true,
        distance: {
            attackFrom: -2,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async onLose(event, trigger, player) {
            const destroyFunc = async () => {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            };
            if(extGet.checkTargetHas(player, '杨戬')) await destroyFunc();
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                return 5.5;
            },
            basic: {
                equipValue: 5.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_zhanyaojian: {//斩妖剑
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        bingzhu: ["杨戬"],
        image: "ext:银竹离火/image/card/TAF_zhanyaojian.png",
        derivation: "TAF_boss_yangjian",
        skills: ["TAF_zhanyaojian_skill"],
        enable: true,
        distance: {
            attackFrom: -1,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async onLose(event, trigger, player) {
            const destroyFunc = async () => {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            };
            if(extGet.checkTargetHas(player, '杨戬')) await destroyFunc();
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                return 8.5;
            },
            basic: {
                equipValue: 8.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_kaishanfu: {//开山斧
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        bingzhu: ["杨戬"],
        image: "ext:银竹离火/image/card/TAF_kaishanfu.png",
        derivation: "TAF_boss_yangjian",
        skills: ["TAF_kaishanfu_skill"],
        enable: true,
        distance: {
            attackFrom: -2,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        async onLose(event, trigger, player) {
            const destroyFunc = async () => {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            };
            if(extGet.checkTargetHas(player, '杨戬')) await destroyFunc();
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                return 8.5;
            },
            basic: {
                equipValue: 8.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_xuanbing: {//玄兵
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        image: "ext:银竹离火/image/card/TAF_xuanbing.png",
        derivation: "yj_baiyuekui",
        changeEvt: {
            history: [],
            fromEquip: "TAF_xuanbing",
            toEquip: undefined,
        },
        /**
         * //获取装备变化事件
         * @param {'history' | 'fromEquip' | 'toEquip'} arg 
         * @example
         * const history = get.info({name:'TAF_xuanbing'},false).getChangeEvt('history');
         * const fromEquip = get.info({name:'TAF_xuanbing'},false).getChangeEvt('fromEquip');
         * const toEquip = get.info({name:'TAF_xuanbing'},false).getChangeEvt('toEquip');
         * const evt = get.info({name:'TAF_xuanbing'},false).getChangeEvt();
         */
        getChangeEvt: (arg) => {
            const info = get.info({name:'TAF_xuanbing'},false);
            const changeEvt = info.changeEvt || {};
            switch(arg) {
                case 'history':
                    return changeEvt.history;
                case 'fromEquip':
                    return changeEvt.fromEquip;
                case 'toEquip':
                    return changeEvt.toEquip;
                default:
                    return changeEvt;
            }
        },
        skills: ["TAF_xuanbing_skill"],
        enable: true,
        distance: {
            attackFrom: -2,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        toself: true,
        updateXuanBing:(isAll = true)=>{
            game.broadcastAll((isAll, lib, _status, extLib, extFunction, extGame, extGet, extPlayer) => {
                if(!('TAF_xuanbing' in _status) || typeof _status['TAF_xuanbing'] !== 'object' || _status['TAF_xuanbing'] === null) {
                    const fromequips = isAll ? Object.keys(lib.card) : lib.inpile || [];
                    const getAllEquips = fromequips.filter(name => {
                        if(name == 'TAF_xuanbing' || get.subtype(name) !== "equip1") return false;
                        const info = get.info({name:name},false);
                        const skills = info.skills || [];
                        return Array.isArray(skills) && skills.length > 0
                    });
                    _status['TAF_xuanbing'] = {};
                    for(const name of getAllEquips) {
                        _status['TAF_xuanbing'][name] = get.info({name:name},false).skills || [];    
                    }
                }
                const removeSkills = get.skillsFromEquips([{ name: "TAF_xuanbing" }]);
                const changeEquip = () => {
                    const addSkils = ['TAF_xuanbing_skill'];
                    let names = Object.keys(_status['TAF_xuanbing']);
                    const info = get.info({name:'TAF_xuanbing'},false);
                    const updateCheck = () => {
                        const history = info.getChangeEvt('history');
                        names = names.filter(name => !history.includes(name));
                        if(!names.length) {
                            info.changeEvt.history = [];
                            info.changeEvt.fromEquip = "TAF_xuanbing";
                            info.changeEvt.toEquip = undefined;
                            names = Object.keys(_status['TAF_xuanbing']);
                        }
                    }
                    updateCheck();
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip1") {
                        info.changeEvt.fromEquip = toEquip;
                    }
                    const name = extFunction.randomGet(names);
                    if(name && typeof name === 'string') {
                        addSkils.push(..._status['TAF_xuanbing'][name]);
                        info.changeEvt.toEquip = name;
                        info.changeEvt.history.push(name);
                        info.skills = [...new Set(addSkils)];
                    }
                    return info;
                };
                const info = changeEquip();
                let log = false;
                /**@type {Player[]} */
                const allPlayers = game.players.concat(game.dead);
                for (const player of allPlayers) {
                    const cards = player.getVCards("e", { name: "TAF_xuanbing" });
                    if(!cards.length) continue;
                    log = true;
                    const keepSkills = Object.values(player.additionalSkills).flat();
                    const removeSkills2 = removeSkills.filter(skill => !keepSkills.includes(skill));
                    if(removeSkills2.length) player.removeSkill(removeSkills2);
                    player.addEquipTrigger({ name: "TAF_xuanbing" });
                    while (cards.length) {
                        const vcard = cards.shift();
                        player.$addVirtualEquip(vcard, vcard.cards);
                    }
                }
                if(log) {
                    const prompt = `场上玩家装备区内的${get.poptip('TAF_xuanbing')}效果发生了变化，当前效果为：${get.poptip(info.changeEvt.toEquip)}。`
                    game.log(prompt);
                }
            }, isAll, lib, _status, extLib, extFunction, extGame, extGet, extPlayer);
            return _status['TAF_xuanbing'];
        },
        async onLose(event, trigger, player) {
            if(extGet.checkTargetHas(player,'白月魁')) {
                const cards = event.cards;
                if (cards && cards.length > 0) {
                    for (let c of cards) {
                        if(get.itemtype(c) === "card") {
                            c.fix();
                            c.remove();
                            c.destroyed = true;
                        }
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        cardPrompt(card, player) {
            if(card && get.itemtype(card) === "card") {
                const info = get.info(card, false);
                if(info && info.getChangeEvt && typeof info.getChangeEvt === "function") {
                    const toEquip = info.getChangeEvt('toEquip');
                    if(toEquip && typeof toEquip === 'string' && get.subtype(toEquip) === "equip1") {
                        const prompt = `　　此牌当前效果为：${get.poptip(toEquip)}。当此牌离开〖白月魁〗的装备区时，销毁之。`
                        return setColor(prompt);
                    }
                }
            }
            return get.translation('TAF_xuanbing_info');
        },
        ai: {
            equipValue: function(card, player) {
                let value = 4.5;
                if(!player.canEquip(card, true)) return 0.01;
                return value;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_fumojingangchu: {//金刚伏魔杵
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        image: "ext:银竹离火/image/card/TAF_fumojingangchu.png",
        skills: ["TAF_fumojingangchu_skill"],
        enable: true,
        distance: {
            attackFrom: -2,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        shenwu: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                //当此牌离开你的装备区时，销毁之并弃置所有敌方角色装备区内的防具牌。
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    for (let target of targets) {
                        const equip2 = target.getEquip(2);
                        if (equip2) {
                            player.line(target, "fire");
                            await target.discard(equip2, target, true);
                        }
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        toself: true,
        ai: {
            equipValue: function(card, player) {
                let value = 4.5;
                if(!player.canEquip(card, true)) return 0.01;
                const enemies = game.filterPlayer(o =>{ 
                    return o != player && get.attitude(player, o) < 2 && o.isIn() && player.countEmptySlot(2) === 0;
                });
                return enemies.length + value;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_feijiangshenweijian: {//飞将神威剑
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        image: "ext:银竹离火/image/card/TAF_feijiangshenweijian.png",
        skills: ["TAF_feijiangshenweijian_skill"],
        enable: true,
        distance: {
            attackFrom: -1,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        shenwu: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                //当此牌离开你的装备区时，销毁之并令随机一名敌方角色失去2点体力值。
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    const target = targets.randomGet();
                    player.line(target, "fire");
                    game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', "TAF_feijiangshenweijian_skill1");
                    await target.loseHp(2);
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        toself: true,
        ai: {
            equipValue(card, player) {
                let value = 4.5;
                if(!player.canEquip(card, true)) return 0.01;
                const enemies = game.filterPlayer(o =>{ 
                    return o != player && get.attitude(player, o) < 2 && o.isIn() && o.hasSkillTag("maixie", false, player);
                });//就不计算对方是否有卖血收益的技能了。
                return enemies.length + value;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_wushuangxiuluoji: {//无双修罗戟
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip1",
        image: "ext:银竹离火/image/card/TAF_wushuangxiuluoji.png",
        skills: ["TAF_wushuangxiuluoji_skill"],
        enable: true,
        distance: {
            attackFrom: - 4,
        },
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        shenwu: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                //当此牌离开你的装备区时，销毁之并对所有敌方角色造成一点伤害。
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    player.line(targets, "fire");
                    const num = Math.floor(Math.random() * 2) + 1;
                    game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', "TAF_wushuangxiuluoji_skill" + num.toString());
                    for (let target of targets) {
                        await target.damage(1,'nocard', player);
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        toself: true,
        ai: {
            equipValue: function(card, player) {
                let value = 4.5;
                if(!player.canEquip(card, true)) return 0.01;
                const enemies = game.filterPlayer(o =>{ 
                    return o != player && get.attitude(player, o) < 2 && o.isIn();
                });
                return enemies.length > 0 ? value + 1 : value;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_honglianzijinguan: {//红莲紫金冠
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip5",
        image: "ext:银竹离火/image/card/TAF_honglianzijinguan.png",
        skills: ["TAF_honglianzijinguan_skill"],
        enable: true,
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        shenwu: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                //当此牌离开你的装备区时，销毁之并执行此效果。
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    const chooses = targets.filter(o => o !== player && o.countDiscardableCards(player, 'he') > 0);
                    if (chooses.length) {
                        let TXT = setColor("〖红莲紫金冠〗：是否要随机弃置所有敌方角色一张牌？其中每有一张基本牌，你摸两张牌；每有一张装备牌，随机一名敌方角色失去一点体力；每有一张锦囊牌，随机获得一名敌方角色的一张牌？");
                        let result = await player.chooseBool(TXT).set('ai', function() {
                            return true;//待定
                        }).forResult();
                        if(result.bool) {
                            const num = Math.floor(Math.random() * 2) + 1;
                            game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', 'TAF_honglianzijinguan_skill' + num.toString());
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
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        toself: true,
        ai: {
            equipValue: function(card, player) {
                let value = 4.5;
                if(!player.canEquip(card, true)) return 0.01;
                const enemies = game.filterPlayer(o =>{ 
                    return o != player && get.attitude(player, o) < 2 && o.isIn();
                });
                return enemies.length > 0 ? value + 1 : value;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    TAF_youhuoshepoling: {//幽火摄魄令
        audio: false,
        fullskin: true,
        type: "equip",
        subtype: "equip5",
        image: "ext:银竹离火/image/card/TAF_youhuoshepoling.png",
        skills: ["TAF_youhuoshepoling_skill"],
        enable: true,
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        shenwu: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                //当此牌离开你的装备区时，销毁之并执行此效果。
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    let TXT = setColor("〖幽火摄魄令〗：是否要对所有敌方角色随机造成一点⚡或🔥伤害，你回复等同于造成伤害数值的体力？");
                    let result = await player.chooseBool(TXT).set('ai', function() {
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
                        game.playAudio('..', 'extension', '银竹离火/audio/cards/skills', 'TAF_youhuoshepoling_skill' + num.toString());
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
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        toself: true,
        ai: {
            equipValue: function(card, player) {
                if(!player.canEquip(card, true)) return 0.01;
                const targets = game.filterPlayer(o => o.isIn());
                const friends = targets.filter(o => get.attitude(player, o) >= 2);
                const enemies = targets.filter(o => get.attitude(player, o) < 2);
                function getSaveCards(){
                    let SaveCards = [];
                    for(const friend of friends) {
                        const cards = friend.getCards('hes');
                        const EnabledCards = cards.filter(card => friend.canSaveCard(card, friend) && get.name(card) === "tao");
                        if (EnabledCards.length > 0) {
                            SaveCards.push(...EnabledCards);
                        }
                    }
                    return SaveCards;
                }
                if(enemies.length > 0) {
                    if(friends.filter(o => o.hp === 1).length > 0) {
                        const effect = getSaveCards().length - friends.filter(o => o.hp === 1).length;
                        return effect > 0 ? 4.5 + effect : 0;
                    }
                    return 4.5;
                }
                return 1.5;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
    icewuqibingfa: {//吴起兵法
        audio: false,
        setAudio: true,
        fullskin: true,
        image: "ext:银竹离火/image/card/icewuqibingfa.png",
        type: "equip",
        subtype: "equip5",
        enable: true,
        derivation: "TAF_bl_shenjiaxu",
        selectTarget: -1,
        filterTarget: function (card, player, target) {
            return player == target && target.canEquip(card, true);
        },
        modTarget: true,
        allowMultiple: false,
        forceDie: true,
        toself: true,
        async onLose(event, trigger, player) {
            const cards = event.cards;
            if (cards && cards.length > 0) {
                for (let c of cards) {
                    if(get.itemtype(c) === "card") {
                        c.fix();
                        c.remove();
                        c.destroyed = true;
                    }
                }
                const targets = game.filterPlayer(o => o.isIn());
                if (!targets.length) return;
                const list = player.countSkills();
                const choosenum = Math.min(list.length , targets.length);
                const prompt = setColor("〖吴起兵法〗：请选择至多") + get.cnNumber(choosenum) + "名角色于本回合结束时将一张牌当【杀】使用！";
                const result = await player.chooseTarget(prompt, [1, choosenum], function(card, player, target) {
                    return targets.includes(target);
                }).set('ai', function(target) {
                    const friends = player.getFriends_sorted();
                    const enemies = player.getEnemies_sorted();
                    let findValueF = [];
                    for (const e of enemies) {
                        for (const f of friends) {
                            if(findValueF.includes(f)) continue;
                            const cards = f.getCards('hes');
                            const EnabledCards = cards.filter(card => lib.filter.cardEnabled(card, f, "forceEnable"));
                            const Vcard_sha = { name: "sha", nature: '', isCard: true };
                            const canUseSha = f.canUse(Vcard_sha, e, true, false);
                            const effect = get.effect(e, Vcard_sha, f, f);
                            if (f.inRange(e) && canUseSha && effect && effect > 0 && EnabledCards && EnabledCards.length > 1) {
                                const sortcards = EnabledCards.sort((a,b) => get.value(a, f) - get.value(b, f));
                                const card = sortcards[0];
                                const compareNum = (compareValue(f, "tao") + compareValue(f, "jiu") + compareValue(f, "shan") + compareValue(f, "wuxie")) / 4;
                                if (get.value(card, f) < compareNum && !findValueF.includes(f)) {
                                    findValueF.push(f);
                                }
                            }
                        }
                    }
                    if (findValueF.length === 0) return false;
                    if (findValueF.includes(target)) return 1;
                    else return 0;
                }).forResult();
                if (result.bool) {
                    const targets = result.targets;
                    const num = Math.floor(Math.random() * 2) + 1;
                    game.playAudio('..', 'extension', '银竹离火/audio/card/skills', 'icewuqibingfa_skill' + num);
                    for (let target of targets) {
                        player.line(target, 'ice');
                        game.log(player, "对", target, "使用了", "#g【吴起兵法】", "!");
                        target.addTempSkill("icewuqibingfa_sha");
                        target.markSkill("icewuqibingfa_sha");
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { card, target } = event;
            if (!card?.cards.some((card2) => get.position(card2, true) !== "o")) {
                await target.equip(card);
            }
        },
        ai: {
            equipValue: function(card, player) {
                return 4.5;
            },
            basic: {
                equipValue: 4.5,
                order: function (card, player) {
                    const equipValue = get.equipValue(card, player) / 20;
                    return player && player.hasSkillTag("reverseEquip") ? 8.5 - equipValue : 8 + equipValue;
                },
                value: function (card, player, index, method) {
                    if (!player.getCards("e").includes(card) && !player.canEquip(card, true)) return 0.01;
                    const cardInfo = get.info(card);
                    /**@type {Card | null}*/
                    const current = player.getEquip(cardInfo.subtype);
                    /** @type {number} 在数学运算中false等同于 0*/
                    const value = current && card != current && get.value(current, player);
                    let equipValue = cardInfo.ai.equipValue || cardInfo.ai.basic.equipValue;
                    if (typeof equipValue == "function") {
                        if (method == "raw") {
                            return equipValue(card, player);
                        }
                        if (method == "raw2") {
                            return equipValue(card, player) - value;
                        }
                        return Math.max(0.1, equipValue(card, player) - value);
                    }
                    if (typeof equipValue != "number") {
                        equipValue = 0;
                    }
                    if (method == "raw") {
                        return equipValue;
                    }
                    if (method == "raw2") {
                        return equipValue - value;
                    }
                    return Math.max(0.1, equipValue - value);
                },
                useful: 0.5,
            },
            result: {
                target: function (player, target, card) {
                    return get.equipResult(player, target, card);
                },
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 阵法牌 = {
    TAF_daozhuanqiankun: {//倒转乾坤
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "TAF_Card_zhenfa",
        image: "ext:银竹离火/image/card/TAF_daozhuanqiankun.png",
        global: [],
        selectTarget: -1,
        wuxieable: true,
        reverseOrder: true,
        filterTarget: function(card, player, target) {
            return true;
        },
        async contentBefore(event, trigger, player) {
            let evt = event.getParent();
            if (evt) {
                const card = evt.card;
                if (card && card.name === "TAF_daozhuanqiankun") {
                    const targets = evt.targets;
                    if (targets.length > 0) {
                        evt.targets = evt.targets.sortBySeat(player);
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const target = event.target;
            if (!target.TAF_daozhuanqiankun) target.TAF_daozhuanqiankun = true;
        },
        async contentAfter(event, trigger, player) {
            const targets = game.players.sortBySeat(player);
            const sortTargets = targets.filter(target => target.TAF_daozhuanqiankun);
            async function clear() {
                for (const target of targets) {
                    if (target.TAF_daozhuanqiankun) {
                        target.TAF_daozhuanqiankun = false;
                        delete target.TAF_daozhuanqiankun;
                    }
                }
            }
            if (sortTargets.length < 2) {
                await clear();
                return;
            }
            const toSwapList = [];
            const len = sortTargets.length;
            for (let i = 0; i < Math.floor(len / 2); i++) {
                const j = len - 1 - i;
                toSwapList.push([sortTargets[i], sortTargets[j]]);
            }
            game.broadcastAll(toSwapList => {
                for (const list of toSwapList) {
                    game.swapSeat(list[0], list[1], false);
                }
            }, toSwapList);
            await clear();
        },
        setUseCard: function(player) {//AI决策
            const NowPlayer = _status.currentPhase;
            if (!NowPlayer || !NowPlayer.next) return 0;
            const nextPlayer = NowPlayer.next;
            const nextSeatNum = nextPlayer.seatNum;//核心参数
            const players = game.filterPlayer(o => o.isIn());
            const friends = players.filter(o => get.attitude(player, o) >= 2);
            const sorted = players.sortBySeat(player);
            const beforeMap = {};//获取排序前的所有座位号映射的对应玩家
            for (const player of sorted) {
                beforeMap[player.seatNum] = player;
            }
            /***
             * 获取排序后的所有座位号映射的对应玩家，人机策略我这边先不考虑场上无懈了
             */
            const swappedPlayers = [...sorted];
            for (let i = 0; i < Math.floor(sorted.length / 2); i++) {
                const j = sorted.length - 1 - i;
                [swappedPlayers[i], swappedPlayers[j]] = [swappedPlayers[j], swappedPlayers[i]];
            }
            const afterMap = {};
            Object.keys(beforeMap).forEach((seatNum, index) => {
                afterMap[seatNum] = swappedPlayers[index];
            });
            const afterPlayer = afterMap[nextSeatNum];//找出模拟排序后座位号为nextSeatNum的玩家
            const index = swappedPlayers.indexOf(afterPlayer);
            /**
             * 以座位号为nextSeatNum的玩家为基准，将swappedPlayers数组进行排序
             * 也就是打出倒转乾坤后，现在的实际打牌顺序！
             */
            const afterMapsorted = index === -1 ? swappedPlayers : [
                ...swappedPlayers.slice(index),
                ...swappedPlayers.slice(0, index)
            ];
            const half = Math.floor(afterMapsorted.length / 2);
            let count = 0;//统计新的出牌顺序，前一半的角色中的友方角色数量！
            for (let i = 0; i < half; i++) {
                const p = afterMapsorted[i];
                if (get.attitude(player, p) >= 2) {
                    count++;
                }
            }
            /**
             * 本锦囊卡，以大局观思路设定的人机决策，是否使用倒转乾坤，即，友方角色有一半的数量，在前一半中，就行！
             * 如果想详细优化：
             * 猜测无懈，能被无懈掉的角色，是否被兵乐，手牌数量（质量和数量），等因素都考虑进去。
             * 这样其实有些本末倒置了，没太多必要。把基本的逻辑理清就行。
             */
            const halfnum = Math.max(1, Math.floor(friends.length / 2));
            if(get.attitude(player, nextPlayer) >= 2) return 0;
            if (count >= halfnum) return 1;
            return 0;
        },
        ai: {
            basic: {
                order: 1,
                value: function (card, player, index, method) {
                    const targets = game.players.sortBySeat(player);
                    const result = lib.card.TAF_daozhuanqiankun.setUseCard(player);
                    return targets.length > 2 ? result > 0 ? 7.5 : -1 : 0.01;
                },
                useful: function () {
                    const player = _status.event.player;
                    const result = lib.card.TAF_daozhuanqiankun.setUseCard(player);
                    if(result && result > 0) {
                        const list = ['shan','tao','jiu']
                        const usefuls = list.map(item => extGet.originalUseful(item, player));
                        const min = Math.min(...usefuls);
                        return min * 1.125;
                    } else {
                        return 0;
                    }
                },
            },
            result: {
                player: function(player, target){
                    return lib.card.TAF_daozhuanqiankun.setUseCard(player);
                },
            },
            tag: {
                multitarget: 1,
            },
        },
    },
    TAF_bamenjinsuo: {//八门金锁
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "TAF_Card_zhenfa",
        enable: true,
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        enable: true,
        wuxieable: true,
        reverseOrder: true,
        filterBamenCard(card, CardName){
            if(!card) return false;
            const ends = ['kai','sheng','du','jingX','jing','xiu','shang','si'];
            const setNames = ends.map(end => 'TAF_bamenjinsuo_' + end);
            const getCardName = () => {
                let name = undefined;
                if(!CardName || typeof CardName !== 'string') return name;
                if(ends.includes(CardName)) {
                    name = 'TAF_bamenjinsuo_' + CardName;
                } else if(setNames.includes(CardName)) {
                    name = CardName;
                }
                return name;
            };
            const newCardName = getCardName();
            if(typeof newCardName !== 'string') return false;
            const chekCard = (card) => {
                if(get.itemtype(card) !== 'card') return false;
                if(!card.name || typeof card.name !== 'string') return false;
                return card.name === newCardName;
            };
            if(Array.isArray(card)) {
                if(card.length !== 1) return false;
                return chekCard(card[0]);
            } else if(typeof card === 'object') {
                if(get.itemtype(card) == 'card') {
                    return chekCard(card);
                } else {
                    if(!card.cards || card.cards.length !== 1) return false;
                    return chekCard(card.cards[0]);
                }
            }
            return false;
        },
        /** @param {Player} player @param {Player} target @param {string} CardName */
        isValuePlayer(player, target, CardName){
            const debuffs = ['jing','xiu','shang','si'];
            const buffs = ['kai','sheng','du','jingX'];
            const setEnds = buffs.concat(debuffs);
            /**减益阵法buff*/
            const debuffNames = debuffs.map(end => 'TAF_bamenjinsuo_' + end);
            /**增益阵法buff*/
            const buffNames = buffs.map(end => 'TAF_bamenjinsuo_' + end);
            const setNames = buffNames.concat(debuffNames);
            const getCardName = () => {
                let name = undefined;
                if(!CardName || typeof CardName !== 'string') return name;
                if(setEnds.includes(CardName)) {
                    name = 'TAF_bamenjinsuo_' + CardName;
                } else if(setNames.includes(CardName)) {
                    name = CardName;
                }
                return name;
            };
            const newCardName = getCardName();
            if(typeof newCardName !== 'string') return false;
            const att = get.attitude(player, target);
            const exCards = target.getExpansions('TAF_bamenjinsuo_marks');
            /** @type {string[]}*/
            let hasNames = [];
            if(exCards && exCards.length) hasNames = exCards.map(card => card.name);
            if(att >= 2) {
                if(hasNames.length) {
                    /**若为友方则检查传参是否为增益buff */
                    const isBuff = buffNames.includes(newCardName);
                    if(!isBuff) return false;
                    /**是否已有减益阵法buff，若有则替换为增益阵法buff，返回true */
                    const hasDebuffBool = hasNames.some(name => debuffNames.includes(name));
                    if(hasDebuffBool) return true;
                    /**是否已有增益阵法buff, 若有则不需要替换，返回false */
                    const hasBuffBool = hasNames.some(name => buffNames.includes(name));
                    if(hasBuffBool) return false;
                    return true;
                } else {
                    return buffNames.includes(newCardName);
                }
            } else {
                if(hasNames.length) {
                    /**若为敌方则检查传参是否为减益buff */
                    const isDebuff = debuffNames.includes(newCardName);
                    if(!isDebuff) return false;
                    /**是否已有增益阵法buff, 若有则替换为减益阵法buff，返回true */
                    const hasBuffBool = hasNames.some(name => buffNames.includes(name));
                    if(hasBuffBool) return true;
                    /**是否已有减益阵法buff, 若有则不需要替换，返回false */
                    const hasDebuffBool = hasNames.some(name => debuffNames.includes(name));
                    if(hasDebuffBool) return false;
                    return true;
                } else {
                    return debuffNames.includes(newCardName);
                }
            }
        },
        /**@param {Player} player */
        async clearBamenZhenfaSkills(player){
            const ends = ['kai','sheng','du','jingX','jing','xiu','shang','si'];
            const setNames = ends.map(end => 'TAF_bamenjinsuo_' + end);
            const clearSkills = [];
            for(const name of setNames) {
                const info = get.info({name: name},false);
                if(!info || !info.zhenfaSkills) continue;
                if(!Array.isArray(info.zhenfaSkills)) continue;
                clearSkills.push(...info.zhenfaSkills);
            }
            await player.removeSkills(clearSkills);
            return clearSkills;
        },
        filterTarget: function(card, player, target) {
            return !target.TAF_bamenjinsuo || target.TAF_bamenjinsuo === false;
        },
        selectTarget() {
            const targets = game.filterPlayer(() => true);
            if (targets.length > 8) {
                return 8;
            } else {
                return -1;
            }
        },
        async contentBefore(event, trigger, player) {
            const targets = game.filterPlayer(() => true);
            for(const target of targets) {
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
            }
            let evt = event.getParent();
            if (evt) {
                const targets = evt.targets;
                if (targets.length > 0) {
                    evt.targets = evt.targets.sortBySeat(player);
                }
            }
        },
        async content(event, trigger, player) {
            const target = event.target;
            if (!target.TAF_bamenjinsuo) target.TAF_bamenjinsuo = true;
        },
        async contentAfter(event, trigger, player) {
            const targets = game.filterPlayer(() => true).sortBySeat(player);
            /**  @type {Player[]} */
            const sortTargets = targets.filter(target => target.TAF_bamenjinsuo);
            if (!sortTargets || sortTargets.length === 0) return;
            const createCards = () =>{
                let cards = [];
                const ends = ['kai','sheng','du','jingX','jing','xiu','shang','si'];
                const setNames = ends.map(end => 'TAF_bamenjinsuo_' + end);
                for(const name of setNames) {
                    const card = game.createCard(name, 'spade', 8);
                    cards.push(card);
                }
                return cards;
            };
            const bamenCards = createCards();
            if(bamenCards.length > 0) {
                game.cardsGotoOrdering(bamenCards);
                let availableCards = bamenCards.slice();
                for (const target of sortTargets) {
                    const getValueCards = () =>{
                        let cards = [];
                        const sortedCards = availableCards.sort((a,b) => get.order(b,player) - get.order(a,player));
                        for(const sortedCard of sortedCards) {
                            const effect = get.effect(target,sortedCard,player,player)
                            if(effect > 0) {
                                cards.push(sortedCard);
                                break;
                            }
                        }
                        if(!cards.length) cards = randomGets(availableCards, 1);
                        return cards;
                    };
                    const AIchooseCards = getValueCards();
                    const prompt = setColor('〖八门金锁〗：请为' + get.translation(target) + '分配一张阵法效果牌。');
                    const result = await player.chooseCardButton( prompt, availableCards, [1, 1]).set("filterButton", (button) => {
                        return true;
                    }).set("ai", (button) => {
                        const card = button.link;
                        return AIchooseCards[0] === card;
                    }).set('forced', true).forResult();
                    if (result.bool) {
                        const card = result.links[0];
                        availableCards.remove(card);
                        player.line(target, "fire");
                        const info = get.info(card, false);
                        const content = info.content;
                        if(content && typeof content === 'function') {
                            const evt = {target: target, cards: [card]};
                            await content(evt, null, player);
                        }
                        if (availableCards.length === 0) break;
                    }
                }
                if(availableCards.length > 0) {
                    for(const card of availableCards) {
                        if(get.itemtype(card) === 'card') {
                            card.fix();
                            card.remove();
                            card.destroyed = true;
                            game.log(card, '未使用，已销毁')
                        }
                    }
                }
            }
            const clear = (sortTargets) => {
                sortTargets.forEach(target => {
                    target.TAF_bamenjinsuo = false;
                });
            };
            clear(sortTargets);
        },
        ai: {
            basic: {
                order: function (card, player) {
                    return 7.5;
                },
                value: function (card, player, index, method) {
                    return 3;
                },
                useful: 0,
            },
            result: {
                player: function(player, target, card){
                    return 1;
                },
            },
            tag: {
                multitarget: 1,
            },
        },
    },
    TAF_bamenjinsuo_jing: {//惊门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_debuff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_jing"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'jing');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'jing');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'jing')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.35,
                value: 2.3,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其成为伤害牌的目标时，随机弃置手牌区半数向下取整张牌。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const hsNumlist = getValuePs.map(o => o.getCards('h').length);
                    const max = Math.max(...hsNumlist);
                    const valueTs = getValuePs.filter(o => o.getCards('h').length === max);
                    const otherTs = getValuePs.filter(o => o.getCards('h').length !== max);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_xiu: {//休门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_debuff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_xiu"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'xiu');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'xiu');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'xiu')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.25,
                value: 2.2,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其出牌阶段开始时，随机与区域内牌数最少的一名其他角色，随机平均分手牌区与装备区的牌(其向下取整)。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const heNumlist = getValuePs.map(o => o.getCards('he').length);
                    const max = Math.max(...heNumlist);
                    const chooseTs = getValuePs.filter(o => o.getCards('he').length === max).sort((a,b) => {
                        const a_e = a.getCards('e').length, a_h = b.getCards('h').length;
                        const b_e = b.getCards('e').length, b_h = b.getCards('h').length;
                        if(a_e !== b_e) return b_e - a_e;
                        if(a_h !== b_h) return b_h - a_h;
                        return a.hp - b.hp;
                    });
                    const valueTs = chooseTs.slice(0, 1);
                    const compareNum = max + 2;
                    const friends = allPlayers.filter(o => get.attitude(player, o) >= 2);
                    const f_numlist = friends.map(o => o.getCards('he').length);
                    const cards = player.getCards('he');
                    let Pnum = cards.length;
                    if(player.isPhaseUsing()) {
                        const otherCards = cards.filter(cardx => {
                            if(cardx.name === card.name) return false;
                            if(player.canIgnoreHandcard(cardx)) return false;
                            if(player.hasValueTarget(cardx)) return false;
                            return true;
                        });
                        Pnum = otherCards.length;
                    }
                    f_numlist.push(Pnum);
                    const min = Math.max(...f_numlist);
                    if(min > compareNum) return 0;
                    if(valueTs.includes(target)) {
                        return 13;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_shang: {//伤门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_debuff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_shang"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'shang');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'shang');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'shang')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.45,
                value: 2.4,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其受到伤害后，随机弃置两张牌(优先装备牌)。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        const a_e = a.getDiscardableCards(a,"e"), a_h = a.getDiscardableCards(a,"h");
                        const b_e = b.getDiscardableCards(b,"e"), b_h = b.getDiscardableCards(b,"h");
                        if(a_e.length !== b_e.length) return b_e.length - a_e.length;
                        if(a_h.length !== b_h.length) return b_h.length - a_h.length;
                        return a.hp - b.hp;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_si: {//死门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_debuff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_si"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'si');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'si');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'si')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.55,
                value: 2.5,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其回合内/外：随机封印武将牌上「半数向上取整个/随机一个」技能，直到其回合结束。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        const a_s = a.getSkills(null, false, false).filter(skill=> {
                            return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte;
                        });
                        const b_s = b.getSkills(null, false, false).filter(skill=> {
                            return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte;
                        });
                        if(a_s.length !== b_s.length) return b_s.length - a_s.length;
                        if(a.hp !== b.hp) return a.hp - b.hp;
                        const a_hes = a.getCards('hes').length;
                        const b_hes = b.getCards('hes').length;
                        return b_hes - a_hes;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_kai: {//开门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_buff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_kai"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'kai');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'kai');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'kai')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.3,
                value: 2.35,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其使用非伤害牌指定其他角色为唯一目标时，随机获得目标角色装备区至多两张牌。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        const a_hs = a.getCards('hs').length;
                        const b_hs = b.getCards('hs').length;
                        if(a_hs !== b_hs) return b_hs - a_hs;
                        return b.hp - a.hp;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_sheng: {//生门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_buff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_sheng"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'sheng');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'sheng');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'sheng')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.5,
                value: 2.55,
                useful: 0,
            },
            result: {
                player(player, target, card) {
                    //其进入濒死状态时，回复一点体力，弃一张牌摸两张牌。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        if(a.hp !== b.hp) return a.hp - b.hp;
                        const a_hs = a.getCards('hs').length;
                        const b_hs = b.getCards('hs').length;
                        return a_hs - b_hs;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_du: {//杜门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_buff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_du"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'du');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'du');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'du')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.4,
                value: 2.45,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其受到伤害时，摸三张牌弃一张牌。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        if(a.hp !== b.hp) return a.hp - b.hp;
                        const a_hs = a.getCards('hs').length;
                        const b_hs = b.getCards('hs').length;
                        return a_hs - b_hs;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
    TAF_bamenjinsuo_jingX: {//景门
        audio: false,
        fullskin: true,
        type: "TAF_effect",
        subtype: "TAF_effect_zhenfa_buff",
        image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        zhenfaSkills: ["TAF_zhenfa_jingX"],
        enable(card, player) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'jingX');
        },
        wuxieable: true,
        filterTarget(card, player, target) {
            const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
            if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
            return filterBamenCard(card, 'jingX');
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const cards = event.cards;
            const goon = () =>{
                const filterBamenCard = get.info({name: "TAF_bamenjinsuo"})?.filterBamenCard;
                if(!filterBamenCard || typeof filterBamenCard !=='function') return false;
                if(!filterBamenCard(cards, 'jingX')) return false;
                if (player.isDead() || !target || target.isDead()) return false;
                return true;
            };
            if(!goon()) {
                if(event.finish && typeof event.finish === 'function') event.finish();
                return; 
            };
            const zhenfaSkills = get.info(cards[0],false).zhenfaSkills;
            const addBamenZhenfa = async () => {
                if (!target.hasSkill('TAF_bamenjinsuo_marks', null, null, false)) await target.addSkill('TAF_bamenjinsuo_marks');
                const extCards = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards.length) await target.loseToDiscardpile(extCards);
                await target.addToExpansion(cards, 'giveAuto', target).set('gaintag',['TAF_bamenjinsuo_marks']);
                const extCards2 = target.getExpansions('TAF_bamenjinsuo_marks');
                if(extCards2.length && extCards2.includes(cards[0])) {
                    if(zhenfaSkills && zhenfaSkills.length) await target.addSkill(zhenfaSkills);
                    const logP = setColor('将〖八门阵法效果牌〗：')
                    game.log(player, logP, cards[0], '置于了', target, '的武将牌上。');
                }
            };
            await addBamenZhenfa();
            const zhenfa_rule = async () => {
                const clearTrigger = { player: ["loseAfter","loseAsyncAfter"] };
                target.when(clearTrigger).filter((event2, player2, name2) => {
                    if(!event2.gaintag_map) return false;
                    const evtcards = event2.xs || event2.cards;
                    if(evtcards && evtcards.length > 0) {
                        const id1 = cards[0].cardid;
                        return evtcards.some(evtcard => {
                            return evtcard.cardid === id1 && event2.gaintag_map[id1] && event2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks');
                        });
                    }
                    return false;
                }).step(async (event2, trigger2, player2) => {
                    const id1 = cards[0].cardid;
                    /**@type {Card[]} */
                    const evtcards = trigger2.xs || trigger2.cards;
                    const findCard = evtcards.find(card => card.cardid === id1 && trigger2.gaintag_map[id1] && trigger2.gaintag_map[id1].some(tag => tag === 'TAF_bamenjinsuo_marks'));
                    if(findCard) {
                        if(get.itemtype(findCard) === "card") {
                            findCard.fix();
                            findCard.remove();
                            findCard.destroyed = true;
                            if(zhenfaSkills && zhenfaSkills.length) await player2.removeSkill(zhenfaSkills);
                            const logP = setColor('的〖八门阵法效果牌〗：')
                            game.log(player2, logP, findCard, '已失效，并销毁了。');
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
            };
            await zhenfa_rule();
        },
        ai: {
            basic: {
                order: 2.2,
                value: 2.25,
                useful: 0.5,
            },
            result: {
                player(player, target, card) {
                    //其弃牌阶段结束时，观看一名其他角色的手牌，获得目标角色至多两张牌，目标角色摸一张牌。
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isValuePlayer = get.info({name: "TAF_bamenjinsuo"})?.isValuePlayer;
                    if(!isValuePlayer || typeof isValuePlayer !== 'function') return 0;
                    const getValuePs = allPlayers.filter(o => isValuePlayer(player, o, card.name));
                    if(!getValuePs.length) return 0;
                    const sortedPs = getValuePs.sort((a,b) => {
                        if(a.hp !== b.hp) return a.hp - b.hp;
                        const a_hs = a.getCards('hs').length;
                        const b_hs = b.getCards('hs').length;
                        return a_hs - b_hs;
                    });
                    const valueTs = sortedPs.slice(0, 1);
                    const otherTs = sortedPs.slice(1);
                    if(valueTs.includes(target)) {
                        return 13;
                    } else if(otherTs.includes(target)) {
                        return 1;
                    } else {
                        return 0;
                    }
                },
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 功法牌 = {
    TAF_lunhuizhiyao: {//轮回之钥
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "TAF_Card_gongfa",
        derivation: "yj_baiyuekui",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: true,
        wuxieable: true,
        filterTarget: function(card, player, target) {
            return target !== player;
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(extGet.checkTargetHas(target,'白月魁')) {
                game.log(player,'使用的', event.card, '对', target , '无效。');
                event.finish();
            }
            let phaseNames = [ 'phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu' ];
            /**@type {string[]} */
            const disphaseList = target.getPlayerDisPhaseList();
            phaseNames = phaseNames.filter(name => !disphaseList.includes(name));
            if(!phaseNames.length) {
                game.log(target,'回合中的六大阶段均已被禁用，', event.card, '对', target , '无效。');
                event.finish();
            }
            const list = phaseNames.map(name => {
                return game.createCard(`TAF_lunhuizhiyao_${name}`, 'heart', 6);
            });
            game.cardsGotoOrdering(list);
            const prompt = setColor("〖轮回之钥〗");
            const prompt2 = setColor("请调整〖" + get.translation(target) + "〗下一个回合六大阶段的次序。");
            const result = await player.chooseToMove(prompt,true).set("list", [[prompt2, list]]).set("filterMove", (from, to, moved) => {
                return true;
            }).set('filterOk', (moved) => {
                return moved[0].length === list.length;
            }).set("processAI", (list) => {
                /**@type {Card[]} */
                const phaseCards = list[0][1];
                const list_f = ['phaseZhunbei', 'phaseJieshu', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJudge'];
                const list_e = ['phaseJudge', 'phaseDraw', 'phaseZhunbei', 'phaseJieshu', 'phaseDiscard', 'phaseUse'];
                const att = get.attitude(player, target);
                const phaselist = att > 1 ? list_f : list_e;
                const sorted = phaseCards.sort((a,b) => {
                    const a_name = a.name.replace("TAF_lunhuizhiyao_", "");
                    const b_name = b.name.replace("TAF_lunhuizhiyao_", "");
                    const a_index = phaselist.indexOf(a_name);
                    const b_index = phaselist.indexOf(b_name);
                    return a_index - b_index;
                });
                return [sorted];
            }).set('forced', true).forResult();
            if (result.bool) {
                const list = result.moved[0];
                const phaseNames = list.map(card => card.name.replace("TAF_lunhuizhiyao_", ""));
                for(const card of list) {
                    card.fix();
                    card.remove();
                    card.destroyed = true;
                }
                target.lunhuizhiyao_phaselist = phaseNames;
                const prompt = phaseNames.map(name => get.translation(name)).join("、");
                game.log(player,'通过', "#g【轮回之钥】", "将", target,`下个回合的${get.cnNumber(list.length)}大阶段顺序更改为：`, prompt , '。');
                target.when("phaseBeforeStart").assign({ firstDo: true }).filter((event2, player2, name2) => {
                    if(!('lunhuizhiyao_phaselist' in player2) ) return false;
                    const list = player2.lunhuizhiyao_phaselist;
                    return Array.isArray(list) && list.length > 0;
                }).step(async (event2, trigger2, player2) => {
                    /**@type {string[]} */
                    const oldphaselist = trigger2.phaseList;
                    /**@type {string[]} */
                    const disphaseList = player2.getPlayerDisPhaseList();
                    const disList = [];
                    for(let i = 0; i < disphaseList.length; i++) {
                        const disphase = disphaseList[i];
                        const findOLdPhases = oldphaselist.filter(oldPhase => (oldPhase.includes(disphase) || oldPhase === disphase));
                        if(findOLdPhases.length > 0) {
                            disList.push(...findOLdPhases)
                        }
                    }
                    if(disList.length) {
                        const list = [...new Set(disList)];
                        trigger2.phaseList = oldphaselist.filter(phase => !list.includes(phase));
                    }
                    /**@type {string[]} */
                    const newphaselist = player2.lunhuizhiyao_phaselist;
                    const sortOldphaselist = [];
                    for (let i = 0; i < newphaselist.length; i++) {
                        const newPhase = newphaselist[i];
                        const findOLdPhases = trigger2.phaseList.filter(oldPhase => (oldPhase.includes(newPhase) || oldPhase === newPhase));
                        if (findOLdPhases.length) {
                            sortOldphaselist.push(...findOLdPhases)
                        }
                    }
                    const otherPhaseList = trigger2.phaseList.filter(oldPhase => !sortOldphaselist.includes(oldPhase));
                    const endPhaseList = sortOldphaselist.concat(otherPhaseList);
                    trigger2.phaseList = endPhaseList;
                    const phaseNames = trigger2.phaseList.map(phase => get.translation(phase)).join("、");
                    delete player2.lunhuizhiyao_phaselist;
                    player2.popup("轮回之钥");
                    game.log(player2, "因", "#g【轮回之钥】", `本回合的${get.cnNumber(trigger2.phaseList.length)}大阶段顺序更改为：` + phaseNames + "。");
                });
            }
        },
        ai: {
            basic: {
                order: function (card, player) {
                    return 3;
                },
                value: function (card, player, index, method) {
                    return 9;
                },
                useful: 0,
            },
            result: {
                player: function(player, target, card){
                    let eff = 0;
                    if(extGet.checkTargetHas(target,'白月魁')) return eff;
                    const list_f = ['phaseZhunbei', 'phaseJieshu', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJudge'];
                    const list_e = ['phaseJudge', 'phaseDraw', 'phaseZhunbei', 'phaseJieshu', 'phaseDiscard', 'phaseUse'];
                    const att = get.attitude(player, target);
                    const phaselist = att > 1 ? list_f : list_e;
                    if('lunhuizhiyao_phaselist' in target) {
                        /**@type {string[]} */
                        const list = target.lunhuizhiyao_phaselist;
                        let pos = 0;
                        let inOrder = true;
                        for (const phase of list) {
                            const idx = phaselist.indexOf(phase, pos);
                            if (idx < 0) {
                                inOrder = false;
                                break;
                            }
                            pos = idx + 1;
                        }
                        if (inOrder) return eff;
                        return 161;
                    } else {
                        return target.countCards('hs') > 0 ? target.countCards('hs') : 1;
                    }
                },
            },
        },
    },
    TAF_wanjianjue: {//万剑诀
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "TAF_Card_gongfa",
        cardnature: "thunder",
        nature: ["thunder"],
        derivation: "TAF_boss_yangjian",
        image: "ext:银竹离火/image/card/TAF_wanjianjue.png",
        enable: true,
        wuxieable: true,
        range(card, player, target) {
            return player.inRange(target);
        },
        filterTarget: function(card, player, target) {
            return player !== target;
        },
        selectTarget() {
            return [1, 3];
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(extGet.checkTargetHas(target,'杨戬')) {
                game.log(player,'使用的', event.card, '对', target , '无效。');
                event.finish();
            }
            if (typeof event.shanRequired !== "number" || !event.shanRequired || event.shanRequired < 0) {
                event.shanRequired = 1;
            }
            if (typeof event.baseDamage !== "number") {
                event.baseDamage = 1;
            }
            while (event.shanRequired > 0) {
                let result = { bool: false };
                if (!event.directHit) {
                    const next = target.chooseToRespond();
                    next.set("type", "TAF_wanjianjue");
                    next.set("filterCard", (card, player2) => get.name(card) === "shan" && lib.filter.cardRespondable(card, player2));
                    if (event.shanRequired > 1) {
                        next.set("prompt2", `共需打出${event.shanRequired}张闪`);
                    }
                    next.set("toRespond", () => {
                        if (target.hasSkillTag("noShan", null, "respond")) return false;
                        if (target.hasSkillTag("useShan", null, "respond")) return true;
                        if (event.baseDamage <= 0 || player.hasSkillTag("notricksource", null, event) || target.hasSkillTag("notrick", null, event)) return false;
                        const tags = ["nothunder","nodamage"];
                        if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player, card: event.card, type: "respond"}))) return false;
                        const bool = target.getAliveBool(event.baseDamage, player, true);
                        if(!bool) return true;
                        const eff = get.damageEffect(target, player, target, "thunder");
                        if (eff >= 0) return false;
                        if (event.shanRequired > 1 && !target.hasSkillTag("freeShan", null, {player, card: event.card, type: "respond"}) && event.shanRequired > target.mayHaveShan(target, "respond", null, "count")) {
                            return false;
                        }
                        return true;
                    });
                    next.set("ai", (card) => {
                        return get.event().toRespond() ? get.order(card) : -1;
                    });
                    next.set("respondTo", [player, event.card]);
                    next.autochoose = lib.filter.autoRespondShan;
                    result = await next.forResult();
                }
                if (!result?.bool && event.baseDamage > 0) {
                    await target.damage(event.baseDamage, event.card, event.cards, player, "thunder");
                    break;
                } else {
                    event.shanRequired--;
                }
            }
        },
        async contentAfter(event, trigger, player) {
            const parent = event.getParent();
            const filter = () =>{
                if(!parent || get.itemtype(parent) !== "event") return false;
                const name = parent.name;
                if(!name || name !== "useCard") return false;
                if(!parent.player || parent.player !== player) return false;
                return true;
            };
            if(filter()) {
                const evts = player.getHistory("sourceDamage", evt => {
                    const getParent = evt.getParent(2);
                    if (getParent && get.itemtype(getParent) === "event") return parent === getParent;
                    return false;
                });
                if(evts && evts.length > 0) {
                    const targets = evts.map(evt => evt.player).filter(o => get.itemtype(o) === "player" && o !== player);
                    if(targets && targets.length > 0) {
                        const prompt = setColor(`〖万剑诀〗：是否「${get.poptip('TAF_jituiBuff')}」其中一名角色并获得其一张牌？`);
                        const funcAi = () =>{
                            const valueTargets = [];
                            const enemies = getEnemies(player, targets);
                            if(!enemies || enemies.length === 0) return valueTargets;
                            const nexts = enemies.map(o => o.getNext()).filter(o => get.itemtype(o) === 'player');
                            if(nexts.length) {
                                /**@type {Player[]} */
                                const sorted = nexts.sortBySeat();
                                const firends = sorted.filter(o => o !== player && get.attitude(player, o) >= 2);
                                if(firends.length) {
                                    const first = firends[0];
                                    const target = first.getPrevious();
                                    if(target && get.itemtype(target) === 'player' && enemies.includes(target)) {
                                        valueTargets.push(target);
                                    }
                                }
                                if(valueTargets.length) return valueTargets;
                                //没有找到最合适的，选择威胁程度最高的角色！因为可以击退(封出牌阶段)他。
                                const target = enemies[enemies.length - 1];
                                valueTargets.push(target);
                            }
                            return valueTargets;
                        };
                        const valueTargets = funcAi();
                        const chooseButton = await player.chooseButtonTargetControl(targets, 1, prompt).set("ai", (target) => {
                            return valueTargets.includes(target);
                        }).forResult();
                        if(chooseButton?.bool && chooseButton?.targets && chooseButton?.targets.length > 0) {
                            const target = chooseButton.targets[0];
                            const srts = [
                                '六丁六甲，见了真君，还不退下？',
                                '什么邪魔外道，敢在东土放肆！',
                                '黄眉可真是……什么都收得下！',
                                '你救不了他，也救不了牛魔王！',
                            ];
                            const str = srts[Math.floor(Math.random() * srts.length)];
                            await player.tryYJCardAudio(str,target,str);
                            player.line(target, "thunder");
                            game.broadcastAll(function (target1, target2) {
                                if(!target1.storage.TAF_wanjianjue) target1.storage.TAF_wanjianjue = true;
                                target1.line(target2, "fire");
                                game.swapSeat(target1, target2);
                                target1.style.border = '3px solid red';
                                target1.style.boxShadow = '0 0 10px 5px red';
                                target1.style.transform += 'rotate(6400deg)';
                                setTimeout(function () {
                                    target1.style.transform += 'rotate(-6400deg)';
                                    target1.style.border = '3px solid red';
                                    target1.style.boxShadow = '0 0 10px 5px red';
                                }, 500);
                                target2.line(target1, "fire");
                                if(target1.skipList && !target1.skipList.includes("phaseUse")) {
                                    target1.skipList.add("phaseUse");
                                    const prompt = setColor("〖击退〗了：其将跳过下个出牌阶段！");
                                    game.log(target1,"被", player, prompt);
                                }
                                target1.when("phaseEnd").assign({ firstDo: true }).filter((event2, player2, name2) => {
                                    return player2.storage.TAF_wanjianjue;
                                }).step(async (event2, trigger2, player2) => {
                                    delete player2.storage.TAF_wanjianjue;
                                    player2.style.border = '';
                                    player2.style.boxShadow = '';
                                    player2.update();
                                });
                            }, target, target.getNext());
                            const cards = target.getGainableCards(player,'he');
                            if(cards.length > 0) {
                                await player.gainPlayerCard(target, 'he', 1, true);
                            }
                        }
                    } else {
                        let str = "不中要害，便是穷忙。";
                        await player.tryYJCardAudio(str,str);
                    }
                } else {
                    let str = "不中要害，便是穷忙。";
                    await player.tryYJCardAudio(str,str);
                }
            }
        },
        ai: {
            wuxie: (target, card, player, viewer, state) => {
                if(extGet.checkTargetHas(target,'杨戬')) return 0;
                const att = get.attitude(viewer, target), eff = get.effect(target, card, player, target);
                if (Math.abs(att) < 1 || state * eff * att >= 0) {
                    return 0;
                }
                const tags = ["nothunder","nodamage"];
                if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player, card: card, type: "respond"}))) return 0;
                const evt = _status.event.getParent("useCard");
                const bonus = player.hasSkillTag("damageBonus", true, { target, card });
                const filterDamage = target.hasSkillTag("filterDamage", null, {player, card});
                let damage = 1;
                if(evt && get.itemtype(evt) === "event" && evt.baseDamage && typeof evt.baseDamage === "number") {
                    damage = evt.baseDamage;
                }
                if(!filterDamage && bonus) {
                    damage = damage * 2;
                } else if(filterDamage && !bonus) {
                    damage = damage / 2;
                }
                if(damage <= 0) return 0;
                const isZhu = (target) => target.isZhu || target === game.boss || target === game.trueZhu || target === game.falseZhu;
                /**
                 * @param {Player} target 
                 */
                const canShan = (target) => {
                    if(viewer === target) {
                        const cards = viewer.getHasAllCards('hes',true);
                        return cards.some(card => viewer.canRespond(evt, card));
                    } else {
                        const allCards = target.getHasAllCards('hes',true);
                        if(viewer.hasSkillTag("viewHandcard", null, target, true)) {
                            return allCards.some(card => target.canRespond(evt, card));
                        } else {
                            const es = target.getCards('e');
                            const hs = target.getCards('hs', card => get.is.shownCard(card));
                            const others = allCards.filter(card => !es.includes(card) && !hs.includes(card));
                            const allshown = es.concat(hs).concat(others);
                            return allshown.some(card => target.canRespond(evt, card));
                        }
                    }
                };
                /**@type {Player[]} - 此牌的所有目标 */
                let targets = evt.targets || [target];
                targets = targets.filter(tx => get.itemtype(tx) === "player");
                //分配权重
                const zhu = [];
                const needwuxie = [];
                const othes = [];
                for(const tx of targets) {
                    if(get.attitude(viewer, tx) < 1) continue;
                    if(eff > 0) continue;
                    if(isZhu(tx)) {
                        zhu.push(tx);
                    } else {
                        const bool = tx.getAliveBool(damage, player, true);
                        if(!bool) {
                            needwuxie.push(tx);
                        } else {
                            if(canShan(tx)) {
                                othes.push(tx);
                            } else {
                                needwuxie.push(tx);
                            }
                        }
                    }
                }
                if(zhu.concat(needwuxie).includes(target)) {
                    return 1;
                }
            },
            basic: {
                order: function (card, player) {
                    const list = ['sha','tiesuo'];
                    const orders = list.map(item => extGet.originalOrder(item, player));
                    return Math.min(...orders) * 0.985;
                },
                value: function (card, player, index, method) {
                    if(player && get.itemtype(player) === "player") {
                        const list = ["shunshou","guohe", {name: "sha", nature: "thunder"}];
                        const values = list.map(item => extGet.originalValue(item, player));
                        if(player.isPhaseUsing()) {
                            const max = Math.max(...values);
                            /**@type {Player[]} */
                            const targets = game.filterPlayer2(target => {
                                return player.canUse(card, target) && !extGet.checkTargetHas(target,'杨戬') && get.attitude(player, target) < 0;
                            });
                            const taoValue = extGet.originalValue('tao', player);
                            if(!targets.length) {
                                return Math.min(max + 0.125, taoValue * 0.85);
                            } else {
                                if(max >= taoValue) {
                                    return taoValue * 0.85;
                                } else {
                                    const addNum = Math.min(targets.length, 3);
                                    return Math.max(max + addNum, taoValue * 0.85);
                                }
                            }
                        } else {
                            return Math.min(...values) * 0.85;
                        }
                    }
                    return 2.5;
                },
                useful: function (card, index) {
                    return 0;
                },
            },
            result: {
                player: function(player, target, card){
                    if(extGet.checkTargetHas(target,'杨戬')) return 0;
                    return get.damageEffect(target, player, player, "thunder");
                },
            },
            tag: {
                damage: 1,
                natureDamage: 1,
                thunderDamage: 1,
            },
        },
    },
    TAF_wuleijue: {//五雷诀
        audio: false,
        setAudio: true,
        diyCardAudio: true,
        fullskin: true,
        type: "TAF_Card_gongfa",
        cardnature: "thunder",
        nature: ["thunder"],
        derivation: "TAF_boss_yangjian",
        image: "ext:银竹离火/image/card/TAF_wuleijue.png",
        enable: true,
        wuxieable: true,
        range(card, player, target) {
            return player.inRange(target);
        },
        filterTarget: function(card, player, target) {
            return player !== target;
        },
        selectTarget() {
            return [1, 5];
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(extGet.checkTargetHas(target,'杨戬')) {
                game.log(player,'使用的', event.card, '对', target , '无效。');
                event.finish();
            }
            if (typeof event.chooseToDisNum !== "number" || event.chooseToDisNum !== 2) {
                event.chooseToDisNum = 2;
            }
            const getBaseDamage = () => {
                const baseNum_p = isNaN(player.maxHp) ? 1 : player.maxHp;
                const compareNum = baseNum_p === Infinity ? 3 : baseNum_p;
                let digits = 1;
                const baseNum_t = isNaN(target.maxHp) ? 1 : target.maxHp;
                if(baseNum_t === Infinity) {
                    digits = compareNum;
                } else {
                    digits = Math.floor(Math.log10(baseNum_t)) + 1;
                }
                return digits;
            };
            event.baseDamage = getBaseDamage();
            while (event.chooseToDisNum > 0) {
                let result = { bool: false };
                if (!event.directHit) {
                    const num = event.chooseToDisNum;
                    const damage = event.baseDamage;
                    /**@type {Card[]} */
                    const canDisCards = target.getDiscardableCards(target,'he').filter(card => getCardNameNum(card,target) >= 2);
                    if (canDisCards.length >= num && event.baseDamage > 0) {
                        const funcAi = () => {
                            const sorted = canDisCards.sort((a,b) => get.value(a,target) - get.value(b,target));
                            const findValueCards = () =>{
                                const chosen = new Set();
                                const cardx = sorted.find(card => extGame.checkCardHasThunder(card, target) && !target.canSaveCard(card,target));
                                if(cardx) chosen.add(cardx);
                                for(let i = 0;i < sorted.length; i++) {
                                    if(chosen.size >= num) break;
                                    if(chosen.has(sorted[i])) continue;
                                    if(target.canSaveCard(sorted[i],target)) continue;
                                    chosen.add(sorted[i]);
                                }
                                return [...chosen];
                            };
                            const valueCards = findValueCards();
                            if(valueCards.length < num) return [];
                            const tags_one = ["noh","noe"];
                            const loseBool = tags_one.some(tag => {
                                if(target.hasSkillTag(tag, false, player)) {
                                    if(tag === "noh") {
                                        return valueCards.some(card => target.getCards('h').includes(card));
                                    } else {
                                        return valueCards.some(card => target.getCards('e').includes(card));
                                    }
                                }
                                return false;
                            });
                            if(loseBool) return valueCards;
                            if (event.baseDamage <= 0 || player.hasSkillTag("notricksource", null, event) || target.hasSkillTag("notrick", null, event)) return [];
                            const tags = ["nothunder","nodamage"];
                            if(tags.some(tag => target.hasSkillTag(tag, false, player))) return [];
                            const bool = target.getAliveBool(event.baseDamage, player, true);
                            if(!bool) return valueCards;
                            const eff = get.damageEffect(target, player, target, "thunder");
                            if (eff >= 0) return [];
                            return valueCards;
                        };
                        const valueCards = funcAi();
                        const prompt = setColor(`〖五雷诀〗：是否要${get.poptip('TAF_wuleijueDis')}${get.cnNumber(num)}张牌名字数不小于二的牌？否则受到${get.cnNumber(damage)}点⚡伤害`);
                        result = await target.chooseToDiscard("he", prompt, num, (card, player, target) => {
                            return canDisCards.includes(card);
                        }).set("ai", (card) => {
                            return valueCards.includes(card);
                        }).forResult();
                    }
                }
                if (!result?.bool && event.baseDamage > 0) {
                    const list = ["老天一再给你机会，你这般不识抬举，算不算背恩忘情？", "你私自走脱，罪名不轻。如今抗旨不从，罪加一等！"];
                    const str = randomGet(list);
                    await player.tryYJCardAudio(str, target , str);
                    await target.damage(event.baseDamage, event.card, event.cards, player, "thunder");
                    break;
                } else {
                    const cards = result?.cards;
                    if(cards && Array.isArray(cards) && cards.length) {
                        const list = ["不错，别得意。", "你这猴子真令我欢喜！"];
                        const str = randomGet(list);
                        await player.tryYJCardAudio(str, target , str);
                        const hasThunder = cards.some(card => extGame.checkCardHasThunder(card, target));
                        if(hasThunder) await target.draw(1);
                    }
                    event.chooseToDisNum = 0;
                }
            }
        },
        async contentAfter(event, trigger, player) {
            const parent = event.getParent();
            const filter = () =>{
                if(!parent || get.itemtype(parent) !== "event") return false;
                const name = parent.name;
                if(!name || name !== "useCard") return false;
                if(!parent.player || parent.player !== player) return false;
                return true;
            };
            if(filter()) {
                const evts = player.getHistory("sourceDamage", evt => {
                    const getParent = evt.getParent(2);
                    if (getParent && get.itemtype(getParent) === "event") return parent === getParent;
                    return false;
                });
                if(evts && evts.length > 0) {
                    const damage = evts.reduce((acc, cur) => {
                        return acc + cur.num;
                    }, 0);
                    if(typeof damage === "number" && damage > 0) {
                        const str = "清源妙道，显圣威灵！";
                        await Promise.all([
                            player.tryYJCardAudio(str, str),
                            player.recover(damage),
                            player.draw(damage)
                        ]);
                    } else {
                        let str = "不中要害，便是穷忙。";
                        await player.tryYJCardAudio(str,str);
                    }
                } else {
                    let str = "不中要害，便是穷忙。";
                    await player.tryYJCardAudio(str,str);
                }
            }
        },
        ai: {
            wuxie: (target, card, player, viewer, state) => {
                if(extGet.checkTargetHas(target,'杨戬')) return 0;
                const att = get.attitude(viewer, target), eff = get.effect(target, card, player, target);
                if (Math.abs(att) < 1 || state * eff * att >= 0) {
                    return 0;
                }
                const tags = ["nothunder","nodamage"];
                if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player, card: card}))) return 0;
                const evt = _status.event.getParent("useCard");
                const bonus = player.hasSkillTag("damageBonus", true, { target, card });
                const filterDamage = target.hasSkillTag("filterDamage", null, {player, card})
                const getBaseDamage = (target) => {
                    const baseNum_p = isNaN(player.maxHp) ? 1 : player.maxHp;
                    const compareNum = baseNum_p === Infinity ? 3 : baseNum_p;
                    let digits = 1;
                    const baseNum_t = isNaN(target.maxHp) ? 1 : target.maxHp;
                    if(baseNum_t === Infinity) {
                        digits = compareNum;
                    } else {
                        digits = Math.floor(Math.log10(baseNum_t)) + 1;
                    }
                    return digits;
                };
                let damage = getBaseDamage(target);
                if(evt && get.itemtype(evt) === "event" && evt.baseDamage && typeof evt.baseDamage === "number") {
                    damage = evt.baseDamage;
                }
                if(!filterDamage && bonus) {
                    damage = damage * 2;
                } else if(filterDamage && !bonus) {
                    damage = damage / 2;
                }
                if(damage <= 0) return 0;
                const isZhu = (target) => target.isZhu || target === game.boss || target === game.trueZhu || target === game.falseZhu;
                const canDis = (target) => {
                    const canDisCards = target.getDiscardableCards(target,'he').filter(card => getCardNameNum(card,target) >= 2);
                    return canDisCards.length >= 2;
                };
                /**@type {Player[]} - 此牌的所有目标 */
                let targets = evt.targets || [target];
                targets = targets.filter(tx => get.itemtype(tx) === "player");
                //分配权重
                const zhu = [];
                const needwuxie = [];
                const othes = [];
                for(const tx of targets) {
                    if(get.attitude(viewer, tx) < 1) continue;
                    if(eff > 0) continue;
                    if(isZhu(tx)) {
                        zhu.push(tx);
                    } else {
                        const bool = tx.getAliveBool(damage, player, true);
                        if(!bool) {
                            needwuxie.push(tx);
                        } else {
                            if(!canDis(tx)) {
                                needwuxie.push(tx);
                            } else {
                                if(tx.countCards('hs') - 2 >= 2) {
                                    othes.push(tx);
                                } else {
                                    needwuxie.push(tx);
                                }
                            }
                        }
                    }
                }
                if(zhu.concat(needwuxie).includes(target)) {
                    return 1;
                }
            },
            basic: {
                order: function (card, player) {
                    const list = ["shunshou","guohe","wuzhong","tiesuo"];
                    const orders = list.map(item => extGet.originalOrder(item, player));
                    return Math.min(...orders) * 0.985;
                },
                value: function (card, player, index, method) {
                    if(player && get.itemtype(player) === "player") {
                        const list = ["shunshou","guohe", {name: "sha", nature: "thunder"}];
                        const values = list.map(item => extGet.originalValue(item, player));
                        if(player.isPhaseUsing()) {
                            const max = Math.max(...values);
                            /**@type {Player[]} */
                            const targets = game.filterPlayer2(target => {
                                return player.canUse(card, target) && !extGet.checkTargetHas(target,'杨戬') && get.attitude(player, target) < 0;
                            }).sort((a, b) => a.countDiscardableCards(a,'he') - b.countDiscardableCards(b,'he'));
                            const taoValue = extGet.originalValue('tao', player);
                            if(!targets.length) {
                                return Math.min(max + 0.25, taoValue * 0.985);
                            } else {
                                const add = () => {
                                    let add = 0;
                                    let dhp = player.getDamagedHp();
                                    const getBaseDamage = (target) => {
                                        const baseNum_p = isNaN(player.maxHp) ? 1 : player.maxHp;
                                        const compareNum = baseNum_p === Infinity ? 3 : baseNum_p;
                                        let digits = 1;
                                        const baseNum_t = isNaN(target.maxHp) ? 1 : target.maxHp;
                                        if(baseNum_t === Infinity) {
                                            digits = compareNum;
                                        } else {
                                            digits = Math.floor(Math.log10(baseNum_t)) + 1;
                                        }
                                        return digits;
                                    };
                                    let count = 5;
                                    for(const target of targets) {
                                        const canDisCards = target.getDiscardableCards(target,'he').filter(card => getCardNameNum(card,target) >= 2);
                                        if(canDisCards.length < 2) {
                                            let baseNum = getBaseDamage(target);
                                            while(baseNum > 0 && dhp > 0) {
                                                baseNum--;
                                                dhp--;
                                                add += 2;//回复体力收益1，摸一张牌收益1
                                            }
                                        } else {
                                            let base = 1;//敌方角色弃置一张牌，收益0.5
                                            const he = target.countCards('he');
                                            if(he - 2 <= 0) base = 2;
                                            add += base;
                                        }
                                        count--;
                                        if(count <= 0) break;
                                    }
                                    return add;
                                };
                                const addNum = add();
                                if(max >= taoValue) {
                                    return taoValue * 0.985;
                                } else {
                                    return Math.max(max + addNum, taoValue * 0.985);
                                }
                            }
                        } else {
                            return Math.min(...values) * 0.985;
                        }
                    }
                    return 2.55;
                },
                useful: 0,
            },
            result: {
                player: function(player, target, card){
                    if(extGet.checkTargetHas(target,'杨戬')) return 0;
                    return get.damageEffect(target, player, player, "thunder");
                },
            },
            tag: {
                damage(card, player) {
                    let digits = 1;
                    if(player && get.itemtype(player) === "player") {
                        digits = Math.floor(Math.log10(player.maxHp)) + 1;
                    }
                    return digits;
                },
                natureDamage(card, player) {
                    let digits = 1;
                    const info = get.info(card, player);
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        const result = info.ai.tag.damage(card, player);
                        if(result && typeof result === "number") {
                            digits = result;
                        }
                    }
                    return digits;
                },
                thunderDamage(card, player) {
                    let digits = 1;
                    const info = get.info(card, player);
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        const result = info.ai.tag.damage(card, player);
                        if(result && typeof result === "number") {
                            digits = result;
                        }
                    }
                    return digits;
                },
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 召唤牌 = {
    TAF_Character_xiaotianquan: {//哮天
        audio: false,
        fullskin: true,
        type: "TAF_Character",
        subtype: "character_xiaotianquan",
        derivation: "TAF_boss_yangjian",
        characterSkills:['TAF_boss_shenzhi','TAF_boss_xianshao','TAF_boss_shenyin'],
        image: "ext:银竹离火/image/card/TAF_Character_xiaotianquan.png",
        enable(card, player) {
            const mode = get.mode();
            return mode !== "guozhan";
        },
        filterTarget: function(card, player, target) {
            return player !== target;
        },
        selectTarget: 1,
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            if(extGet.checkTargetHas(target,'杨戬')) {
                game.log(player,'使用的', event.card, '对', target , '无效。');
                event.finish();
            }
            const result = await player.addXiaoTian(target,false);
            if(result && get.itemtype(result) === "player") {
                player.line(result,'thunder');
                if(result.hasSkill('TAF_boss_shenzhi')) {
                    result.logSkill('TAF_boss_shenzhi', result.storage['TAF_boss_shenzhi'], 'fire');
                }
            }
        },
        ai: {
            basic: {
                order: 13,
                value: function (card, player, index, method) {
                    if(player && get.itemtype(player) === "player") {
                        const list = ["shunshou","guohe","wuzhong"];
                        const values = list.map(item => extGet.originalValue(item, player));
                        return Math.max(...values) + 0.125;
                    }
                    return 3.5;
                },
                useful: 0,
            },
            result: {
                player: function(player, target, card){
                    if(extGet.checkTargetHas(target,'杨戬')) return 0;
                    return - get.attitude(player, target);
                },
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 技能牌 = {
    TAF_Skill_waterchouxi: {//筹汐
        audio: false,
        fullskin: true,
        notCards: true,
        type: "TAF_Skill",
        subtype: "skill_waterchouxi",
        //image: "ext:银竹离火/image/card/TAF_bamenjinsuo.png",
        derivation: "TAF_shen_sunquan",
        enable: true,
        filterTarget: function(card, player, target) {
            return true;
        },
        selectTarget: -1,
        async content(event, trigger, player) {
            
        },
        ai: {
            basic: {
                order: 2,
                value: 2,
                useful: 0,
            },
            result: {
                player: function (player, target, card) {
                    return 1;
                },
            },
        },
    },
};
/** @type {Object<string, extSkill}*/
export const 虚拟牌 = {
    TAF_lunhuizhiyao_phaseZhunbei: {//准备阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_lunhuizhiyao_phaseJudge: {//判定阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_lunhuizhiyao_phaseDraw: {//摸牌阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_lunhuizhiyao_phaseUse: {//出牌阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_lunhuizhiyao_phaseDiscard: {//弃牌阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_lunhuizhiyao_phaseJieshu: {//结束阶段
        audio: false,
        fullskin: true,
        noname: true,
        notCards: true,
        type: "TAF_effects",
        image: "ext:银竹离火/image/card/TAF_lunhuizhiyao.png",
        enable: false,
        filterTarget: false,
    },
    TAF_cloneCard: {//暂时的克隆牌
        audio: false,
        fullskin: true,
        enable: false,
        notarget: true,
        type: "basic",
        ai: {
            basic: {
                order: 0,
                value: 0,
                useful: 0,
            },
            result: {
                target: function(player, target, card, linking){
                    return 0;
                },
                player: function(player, target, card, linking){
                    return 0;
                },
            },
        },
    },
};
const sCards = { 
    ...基本牌, ...锦囊牌, ...装备牌, 
    ...阵法牌, ...功法牌, ...召唤牌, 
    ...技能牌, ...虚拟牌 
};
export default sCards;
