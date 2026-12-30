import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extSkin} from "../../main.js";
/** @typedef {import('./extConfig.js').Skill} extSkill */
/** @type {Object<string, extSkill>}*/
const ruleSkills = {
    //------------卡牌或技能设定规则 ---------/
    _ThunderAndFire_CardturnOver:{//卡牌背置规则
        mod: {
            cardEnabled(card, player) {
                if(extGame.checkIsScard(card) && card?.cards?.some((cardx) => cardx.isTurnedOver())) return false;
            },
            cardRespondable(card, player) {
                if(extGame.checkIsScard(card) && card?.cards?.some((cardx) => cardx.isTurnedOver())) return false;
            },
            cardSavable(card, player) {
                if(extGame.checkIsScard(card) && card?.cards?.some((cardx) => cardx.isTurnedOver())) return false;
            }
        },
        ruleSkill: true,
        forced: true,
    },
    _ThunderAndFire_SznLingyuSkill:{//领域技规则设定
        trigger: {
            global: ["gameStart","phaseBefore","changeSznLingyuSkill","dieAfter"],
        },
        ruleSkill: true,
        forced: true,
        firstDo: true,
        filter(event, player, name) {
            if(event.name === 'game') return true;
            if(event.name === 'phase') return game.phaseNumber == 0;
            return true;
        },
        async content(event, trigger, player) {
            if(trigger.name === 'game') {
                game.broadcastAll((_status) => {
                    const item = 'sznLingyu_character';
                    if(!(item in _status)) _status[item] = [];
                    const createSznLingyuSkillRule = () =>{
                        const result = [];
                        const funclist = [
                            'addSkill','removeSkill',
                            'addSkillBlocker','removeSkillBlocker',
                            'enableSkill','disableSkill',
                        ];
                        const orgainalPlayer = lib.element.Player.prototype;
                        for(const item of funclist) {
                            if(!orgainalPlayer[item] || typeof orgainalPlayer[item] !== 'function') continue;
                            const createName = "_sznLingyuSkill_" + item;
                            if(!_status[createName]) {
                                _status[createName] = lib.element.Player.prototype[item];
                                lib.element.Player.prototype[item] = new Proxy(_status[createName], {
                                    apply(target, thisArg, argumentsList) {
                                        const result = Reflect.apply(target, thisArg, argumentsList);
                                        if(get.itemtype(thisArg) === "player") {
                                            const evt = _status.event;
                                            if(evt && get.itemtype(evt) ==='event') {
                                                let next = game.createEvent("changeSznLingyuSkill_ext");
                                                next.player = thisArg;
                                                next.type = item;
                                                next.reason = _status.event;
                                                _status.event.next.remove(next);
                                                _status.event.after.unshift(next);
                                                next.setContent(async function (event, trigger, player) {
                                                    get.info('sznLingyuMark').updateMarks();
                                                });
                                            }
                                        }
                                        return result;
                                    }
                                });
                                result.push(item);
                            }
                        }
                        return result;
                    };
                    const result = createSznLingyuSkillRule();
                }, _status);
            } else if(trigger.name === 'phase') {
                game.broadcastAll((_status) => {
                    const item = 'sznLingyu_character';
                    if(!(item in _status)) _status[item] = [];
                    const allPlayers = game.players.concat(game.dead);
                    if(allPlayers.every((o) => {
                        const seat = o.getSeatNum();
                        return typeof seat === 'number' && seat > 0;
                    })) {
                        _status[item] = allPlayers.sort((a, b) => a.getSeatNum() - b.getSeatNum());
                    } else {
                        _status[item] = allPlayers.sort((a, b) => parseInt(a.dataset.position) - parseInt(b.dataset.position));
                    }
                }, _status);
                get.info('sznLingyuMark').updateMarks();
            } else {
                get.info('sznLingyuMark').updateMarks();
            }
        },
    },
    _ThunderAndFire_updateDyingNumMark:{//濒死临界值标记。
        marktext:"🌀",
        intro:{
            name:"<font color= #EE9A00>濒死临界值</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                let num = 0;
                const dyingNum = player.getDyingNum();
                if(dyingNum && typeof dyingNum === "number") num = dyingNum;
                const result = "<small>" + "当前濒死临界值："+ num + "。" + "</small>";
                dialog.addText(result);
            },
            markcount:function(storage, player) {
                const dyingNum = player.getDyingNum();
                return `${dyingNum}/${player.hp}/${player.maxHp}`;
            },
        },
        trigger: {
            global: ["gameStart"],
            player: ["changeHpAfter"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter: function (event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            const dyingNum = player.getDyingNum();
            if(dyingNum && typeof dyingNum === "number" && dyingNum !== 0) {
                player.markSkill('_ThunderAndFire_updateDyingNumMark');
                const hp = player.hp;
                if(hp > 0) {
                    await player.changeSkins(0);
                } else {
                    await player.changeSkins(1);
                }
            } else {
                player.unmarkSkill('_ThunderAndFire_updateDyingNumMark');
            }
        },
    },
    _ThunderAndFire_changeHpColor:{//《银竹离火》角色勾玉颜色变化事件'changeHpColor'
        trigger: {
            player: [
                "changeHpBefore","loseMaxHpBefore","gainMaxHpBefore","changeHpBegin","loseMaxHpBegin","gainMaxHpBegin",
                "changeHpEnd","loseMaxHpEnd","gainMaxHpEnd","changeHpAfter","loseMaxHpAfter","gainMaxHpAfter",
            ],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        firstDo: true,
        filter(event, player, name) {
            return player && player.isAlive();
        },
        async content(event, trigger, player) {
            /**@type {string} */
            const name = event.triggername;
            const { hp, maxHp } = player;
            const getHpColor = (arg1, arg2) => {
                let color;
                if (arg1 > Math.round(arg2 / 2) || arg1 === arg2) {
                    color = "green";
                } else if (arg1 > Math.floor(arg2 / 3)) {
                    color = "yellow";
                } else {
                    color = "red";
                }
                return color;
            };
            let startHp = hp, startMaxHp = maxHp, startColor;
            let endHp = hp, endMaxHp = maxHp, endColor;
            if(name.endsWith("Before") || name.endsWith("Begin")) {
                startColor = getHpColor(startHp, startMaxHp);
                if(trigger.name === "changeHp") {
                    endHp = hp + trigger.num || 0;
                } else if(trigger.name === "loseMaxHp") {
                    endMaxHp = maxHp - trigger.num || 0;
                } else if(trigger.name === "gainMaxHp") {
                    endMaxHp = maxHp + trigger.num || 0;
                }
                endColor = getHpColor(endHp, endMaxHp);
            } else if(name.endsWith("End") || name.endsWith("After")) {
                if(trigger.name === "changeHp") {
                    startHp = hp - trigger.num || 0;
                } else if(trigger.name === "loseMaxHp") {
                    startMaxHp = maxHp + trigger.num || 0;
                } else if(trigger.name === "gainMaxHp") {
                    startMaxHp = maxHp - trigger.num || 0;
                }
                startColor = getHpColor(startHp, startMaxHp);
                endColor = getHpColor(endHp, endMaxHp);
            }
            if(startColor !== endColor) {
                event.fromColor = startColor;
                event.toColor = endColor;
                const getType = () =>{
                    let start = "changeHpColor"
                    if(name.endsWith("Before")) {
                        start += "Before";
                    } else if(name.endsWith("Begin")) {
                        start += "Begin";
                    } else if(name.endsWith("End")) {
                        start += "End";
                    } else {
                        start += "After";
                    }
                    return start;
                }
                event.type = getType();
                event.reason = trigger;
                event.name = "changeHpColor";
                event.trigger("changeHpColor");
            }
        }
    },
    _TAFnatureShan_skill:{//《雷闪》《火闪》《冰闪》卡牌规则
        trigger: {
            target: "useCardToBegin",
        },
        ruleSkill: true,
        forced: true,
        cardSkill: true,
        lastDo: true,
        filter: function (event, player, name) {
            const key = event._neutralized;
            if (key && key === true) return false;
            if (event.directHit || !get.tag(event.card, "damage") || get.tag(event.card, "damage") < 1) return false;
            const natureShans = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan"];
            return natureShans.some(item => extGame.checkPlayerHasUsableyzlhCard(player, item));
        },
        async content(event, trigger, player) {
            const getPrompt = () => {
                let namelist = [];
                if (extGame.checkPlayerHasUsableyzlhCard(player, "TAF_leishan")) namelist.push("雷闪");
                if (extGame.checkPlayerHasUsableyzlhCard(player, "TAF_huoshan")) namelist.push("火闪");
                if (extGame.checkPlayerHasUsableyzlhCard(player, "TAF_bingshan")) namelist.push("冰闪");
                const str = extFunction.setColor("「"+ namelist.join("丨") + "」");
                return "是否使用"+ str +"响应" + get.translation(trigger.player) + "使用的" + get.translation(trigger.card) + "？";
            };
            const next = player.chooseToUse();
            next.set("type", "natureShan");
            next.set("prompt", getPrompt());
            next.set("filterCard", function (card, player) {
                const name = get.name(card, player);
                const natureShanNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan"];
                if (!natureShanNames.includes(name)) return false;
                return lib.filter.cardEnabled(card, player, "forceEnable");
            });
            next.set( "respondTo", [trigger.player, trigger.card] );
            next.set("natureShanAI", (item) => {
                const effect = get.effect(player, trigger.card, trigger.player, player);
                const baseDamage = (trigger.baseDamage && typeof trigger.baseDamage === 'number') ? trigger.baseDamage : 1;
                const natureShanNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan"];
                /**@type {Card[]} */
                const allCards = player.getHasAllCards('hes',true);
                const natureShanCards = allCards.filter(card => natureShanNames.includes(get.name(card, player)) && lib.filter.cardEnabled(card, player, "forceEnable"));
                const getCanRespondCards = allCards.filter(card => !natureShanCards.includes(card) && player.canRespond(trigger.getParent("useCard"), card));
                const natureShanBasicAI = (natureShan) => {
                    let eff = 0;
                    const natureShanNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan"];
                    if(!natureShan || typeof natureShan !=='string' || !natureShanNames.includes(natureShan)) return eff;
                    /**获取除此属性闪外的其他可响应的卡牌。*/
                    const getCanRespondBool = allCards.some(card => {
                        if(get.name(card, player) === natureShan) return false;
                        return player.canRespond(trigger.getParent("useCard"), card);
                    });
                    eff = lib.card[natureShan].ai.natureShan(player, trigger.player, trigger.card, {
                        event:trigger,
                        baseDamage: baseDamage, 
                        effect: effect, 
                        getCanRespondBool: getCanRespondBool,
                        natureShanCards: natureShanCards, 
                        canRespondCards: getCanRespondCards, 
                    });
                    return eff;
                };
                const getGoon = () => {
                    let goon = 0;
                    if (effect < 0) goon = 1;
                    const tags = ["nodamage"];
                    const nature = trigger.nature || get.nature(trigger.card, trigger.player);
                    if(nature && typeof nature === 'string') tags.push("no" + nature);
                    if(tags.some(tag => player.hasSkillTag(tag, null, { player: player , target: trigger.player, card: trigger.card, type: "natureShan" }))) {
                        goon = 0;
                    }
                    if(baseDamage < 1) goon = 0;
                    const names = natureShanCards.map(card => get.name(card, player)).filter(item => typeof item === 'string');
                    const newnames = [...new Set(names)];
                    if(newnames.length) {
                        const efflist = newnames.map(name => natureShanBasicAI(name));
                        const max = Math.max(...efflist);
                        goon += max;
                    }
                    return goon;
                };
                let goon = getGoon();
                if(typeof item === "string") {
                    const info = get.info(item);
                    if(info && info.ai && info.ai.natureShan) {
                        const natureShan = info.ai.natureShan;
                        if(typeof natureShan === 'number') {
                            return natureShan;
                        } else if(typeof natureShan === 'function') {
                            const aiResult = natureShan(player, trigger.player, trigger.card, { 
                                event:trigger,
                                baseDamage: baseDamage, 
                                effect: effect, 
                                getCanRespondBool: getCanRespondBool,
                                natureShanCards: natureShanCards, 
                                canRespondCards: getCanRespondCards, 
                                basicAI: natureShanBasicAI,
                            });
                            if(typeof aiResult === 'number') {
                                return aiResult;
                            } else {
                                return goon;
                            }
                        } else {
                            return goon;
                        }
                    } else {
                        return goon;
                    }
                } else if(typeof item === "object") {
                    const name = get.name(item, player);
                    if (name === "TAF_leishan") {
                        return natureShanBasicAI(name);
                    } else if (name === "TAF_huoshan") {
                        return natureShanBasicAI(name);
                    } else if (name === "TAF_bingshan") {
                        return natureShanBasicAI(name);
                    } else {
                        return goon;
                    }
                } else {
                    return goon;
                }
            });
            next.set("ai1", function (item) {
                return get.event().natureShanAI(item);
            });
        },
        "_priority": -Infinity,
    },
    _TAFdaozhuanqiankun_skill:{//《倒转乾坤》卡牌是否使用
        trigger: {
            global: ["phaseEnd"],
        },
        ruleSkill: true,
        forced: true,
        cardSkill: true,
        filter: function (event, player, name) {
            return extGame.checkPlayerHasUsableyzlhCard(player, "TAF_daozhuanqiankun");
        },
        async content(event, trigger, player) {
            const next = player.chooseToUse();
            next.set("type", "daozhuanqiankun");
            next.set("prompt", extFunction.setColor("是否对所有角色使用【倒转乾坤】？"));
            next.set("filterCard", function (card, player) {
                if (get.name(card, player) != "TAF_daozhuanqiankun") return false;
                return lib.filter.cardEnabled(card, player, "forceEnable");
            });
            next.set("ai1", function (item) {
                /**
                 * 联动倒转乾坤设定！
                 */
                return lib.card.TAF_daozhuanqiankun.setUseCard(player) > 0;
            });
        },
        "_priority": -25,
    },
    _TAF_suijiyingbian_change:{//《随机应变》卡牌规则
        trigger: {
            player: ["useCardAfter", "respondAfter"],
            global: ["phaseBeginStart"],
        },
        ruleSkill: true,
        forced: true,
        cardSkill: true,
        filter:(event, player, name) => {
            switch (name) {
                case "phaseBeginStart":
                    return true;
                case "useCardAfter":
                case "respondAfter":
                    if(extGame.checkIsViewAs(event)) return false;
                    const type = get.type(event.card, null, player);
                    return type == "basic" || type == "trick";
                default:
                    return false;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            const item = `sunzhaoxinViewAs`;
            switch (name) {
                case "phaseBeginStart":
                    delete player.storage[item];
                    break;
                case "useCardAfter":
                case "respondAfter":
                    if(!(item in player.storage) || typeof player.storage[item] !== 'object' || player.storage[item] === null) {
                        player.storage[item] = {};
                    }
                    const name = get.name(trigger.card, player);
                    const nature = get.nature(trigger.card, player);
                    const number = get.number(trigger.card, player);
                    const suit = get.suit(trigger.card, player);
                    const card = { name: name, nature: nature, number: number, suit: suit, isCard: true, yzlh_YingBianViewAs: true };
                    let getCard = get.autoViewAs(card, "unsure");
                    getCard.storage[`yzlh_YingBianViewAs`] = true;
                    player.storage[item] = getCard;
                    break;
            }
        },
        "_priority": -25,
    },
    _ThunderAndFire_shenyinSkill_rule:{//《银竹离火》神隐技规则
        trigger: {
            global: ["gameStart","gameDrawAfter"],
            player: ["changeHpAfter","discardAfter"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            /**@type {Player[]} */
            const allPlayers = game.players.filter(Boolean);
            const shenyinPlayers = ()=>{
                return allPlayers.filter((o) => {
                    const shenyinSkills = o.getShenYinSkills();
                    return shenyinSkills && shenyinSkills.length > 0;
                });
            };
            if (name === "gameStart") {
                return shenyinPlayers().length > 0;
            } else if (name === "gameDrawAfter") {
                if(allPlayers.length <= 2) return true;
                if(shenyinPlayers().length === allPlayers.length) return true;
                return shenyinPlayers().length > 0;
            } else if (name === "changeHpAfter") {
                const shenyinPlayers = allPlayers.filter((o) => o.hasSkill('yj_shenyin', null, null, false));
                if(!shenyinPlayers.length) return false;
                return !player.storage.yj_shenyin_changeHpAfter;
            } else if (name === "discardAfter") {
                const shenyinPlayers = allPlayers.filter((o) => o.hasSkill('yj_shenyin', null, null, false));
                if(!shenyinPlayers.length) return false;
                if(!player.storage.yj_shenyin_discardAfter) return true;
                return player.storage.yj_shenyin_discardAfter <= 4 && event.cards && event.cards.length > 0;
            }
        },
        async content(event, trigger, player) {
            //状态技：你/其他角色无法使用手牌指定其他角色/你为目标；直到达成以下任意一个条件解除此状态(回复一点体力并摸一张牌)：
            //①游戏开始后：不足三名角色，或全部玩家均为处于「神隐」状态；②至少有三名角色体力值发生变化后；③存活的玩家每人至少弃置过四张牌后。
            const name = event.triggername;
            const clearShenyin = async () => {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const shenyinPlayers = allPlayers.filter((o) => o.hasSkill('yj_shenyin', null, null, false));
                for (const target of shenyinPlayers) {
                    await target.removeSkill('yj_shenyin');
                    await target.recover();
                    await target.draw();
                }
            };
            const clearShenyin_rule = async () => {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const shenyinPlayers = ()=>{
                    return allPlayers.filter((o) => {
                        const shenyinSkills = o.getShenYinSkills();
                        return shenyinSkills && shenyinSkills.length > 0;
                    });
                };
                if(allPlayers.length <= 2) await clearShenyin();
                if(shenyinPlayers().length === allPlayers.length) await clearShenyin();
            };
            const markShenyinSkills = async () => {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const shenyinPlayers = allPlayers.filter((o) => o.hasSkill('yj_shenyin', null, null, false));
                for (const target of shenyinPlayers) {
                    await target.markSkill('yj_shenyin');
                }
            };
            if (name === "gameStart") {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const shenyinPlayers = allPlayers.filter((o) => o.getShenYinSkills().length > 0);
                for (const target of shenyinPlayers) {
                    await target.addSkill('yj_shenyin');
                }
            } else if (name === "gameDrawAfter") {
                await clearShenyin_rule();
            } else if (name === "changeHpAfter") {
                player.storage.yj_shenyin_changeHpAfter = true;
                await markShenyinSkills();
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const findChangeHps = allPlayers.filter((o) => o.storage.yj_shenyin_changeHpAfter && o.storage.yj_shenyin_changeHpAfter === true);
                if(findChangeHps.length > 2) await clearShenyin();
                await clearShenyin_rule();
            } else if (name === "discardAfter") {
                if(!player.storage.yj_shenyin_discardAfter) player.storage.yj_shenyin_discardAfter = 0;
                const cards = trigger.cards;
                if(cards && cards.length > 0) {
                    player.storage.yj_shenyin_discardAfter += cards.length;
                    await markShenyinSkills();
                }
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const findDisCards = allPlayers.filter((o) => o.storage.yj_shenyin_discardAfter && o.storage.yj_shenyin_discardAfter >= 4);
                if(findDisCards.length === allPlayers.length) await clearShenyin();
                await clearShenyin_rule();
            }
        },
    },
    _ThunderAndFire_changeCards:{//(简化高达绝境写法)
        trigger: {
            global: ["gameDrawAfter","changeHpAfter","gainMaxHpAfter","loseMaxHpAfter", "equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {
            /**@type {string[]} */
            const allSkills = game.expandSkills(player.getSkills(null));
            return allSkills.some(skill =>{
                const info = get.info(skill);
                if(!info || !info.ai || !info.ai.changeCards) return false;
                const obj = info.ai.changeCards;
                if(typeof obj !== 'object' || obj === null) return false;
                if(obj.content === void 0 || typeof obj.content !== 'function') return false;
                if(obj.filter !== void 0) {
                    if(typeof obj.filter === 'function') {
                        const bool = obj.filter(event, player, name);
                        if(typeof bool !== 'boolean' || bool === false) return false;
                    } else if(typeof obj.filter === 'boolean') {
                        if(!obj.filter) return false;
                    } else {
                        return false;
                    }
                }
                if(obj.usable !== void 0) {
                    const item = 'yzlh_skillPhaseCount_' + skill;
                    if(!(item in player.storage) || isNaN(player.storage[item])) player.storage[item] = 0;
                    let num = obj.usable;
                    if (typeof num === "function") {
                        num = obj.usable(skill, player);
                    }
                    if (typeof num === "number" && player.storage[item] >= num) return false;
                }
                if(obj.round !== void 0) {
                    const item = 'yzlh_skillRondCount_' + skill;
                    if(!(item in player.storage) || isNaN(player.storage[item])) player.storage[item] = 0;
                    let num = obj.round;
                    if (typeof num === "function") {
                        num = obj.round(skill, player);
                    }
                    if (typeof num === "number" && player.storage[item] >= num) return false;
                }
                return true;
            });
        },
        async content(event, trigger, player) {
            /**@type {string[]} */
            const allSkills = game.expandSkills(player.getSkills(null));
            for(const skill of allSkills) {
                const info = get.info(skill);
                if(!info || !info.ai || !info.ai.changeCards) continue;
                const obj = info.ai.changeCards;
                if(typeof obj !== 'object' || obj === null) continue;
                if(obj.content === void 0 || typeof obj.content !== 'function') continue;
                if(obj.filter !== void 0) {
                    if(typeof obj.filter === 'function') {
                        const bool = obj.filter(trigger, player, event.triggername);
                        if(typeof bool !== 'boolean' || bool === false) continue;
                    } else if(typeof obj.filter === 'boolean') {
                        if(!obj.filter) continue;
                    } else {
                        continue;
                    }
                }
                if(obj.usable !== void 0) {
                    const item = 'yzlh_skillPhaseCount_' + skill;
                    if(!(item in player.storage) || isNaN(player.storage[item])) player.storage[item] = 0;
                    let num = obj.usable;
                    if (typeof num === "function") {
                        num = obj.usable(skill, player);
                    }
                    if (typeof num === "number" && player.storage[item] >= num) continue;
                }
                if(obj.round !== void 0) {
                    const item = 'yzlh_skillRondCount_' + skill;
                    if(!(item in player.storage) || isNaN(player.storage[item])) player.storage[item] = 0;
                    let num = obj.round;
                    if (typeof num === "function") {
                        num = obj.round(skill, player);
                    }
                    if (typeof num === "number" && player.storage[item2] >= num) continue;
                }
                let logSkill = true;
                if(obj.popup !== void 0 && typeof obj.popup === 'boolean' && !obj.popup) logSkill = false;
                let next = game.createEvent(skill);
                next.player = player;
                next.logSkill = logSkill;
                next.goonTrigger = trigger;
                next.goonContent = obj.content;
                next.skill = skill;
                next.setContent(async (event2, trigger2, player2) => {
                    const item = 'yzlh_skillPhaseCount_' + skill;
                    if(!(item in player2.storage) || isNaN(player2.storage[item])) player2.storage[item] = 0;
                    const item2 = 'yzlh_skillRondCount_' + skill;
                    if(!(item2 in player2.storage) || isNaN(player2.storage[item2])) player2.storage[item2] = 0;
                    player2.storage[item]++;
                    player2.storage[item2]++;
                    if(event2.logSkill) player2.logSkill(get.sourceSkillFor(event2.name));
                    await event2.goonContent(event2, event2.goonTrigger, player2, event2.skill);
                    player2.when({global:["phaseAfter"]}).assign({ firstDo: true }).filter((event3, player3, name3) => {
                        return true;
                    }).step(async (event3, trigger3, player3) => {
                        delete player3.storage[item];
                    });
                    player2.when({global:["roundEnd"]}).assign({ firstDo: true }).filter((event3, player3, name3) => {
                        return true;
                    }).step(async (event3, trigger3, player3) => {
                        delete player3.storage[item2];
                    });
                });
            }
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_updateCards:{//(更新手牌)
        trigger: {
            player: ["chooseToRespondBegin","chooseToUseBegin","useCardAfter","respondAfter","useSkillAfter"],
            global: ["gameDrawAfter","changeHpAfter","gainMaxHpAfter","loseMaxHpAfter", "equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        ruleSkill: true,
        forced: true,
        firstDo: true,
        filter:(event, player, name) => {
            /**@type {string[]} */
            const allSkills = game.expandSkills(player.getSkills(null).concat(lib.skill.global));
            return allSkills.some(skill =>{
                const info = get.info(skill);
                if(!info || !info.ai || !info.ai.updateCards) return false;
                return typeof info.ai.updateCards === 'function';
            });
        },
        async content(event, trigger, player) {
            /**@type {string[]} */
            const allSkills = game.expandSkills(player.getSkills(null).concat(lib.skill.global));
            for(const skill of allSkills) {
                const info = get.info(skill);
                if(!info || !info.ai || !info.ai.updateCards) continue;
                if(typeof info.ai.updateCards !== 'function') continue;
                await info.ai.updateCards(skill, trigger,  player);
            }
        },
        "_priority": Infinity,
    },
    _ThunderAndFire_useVirtualCard:{//使用或打出拷贝卡牌
        trigger: {
            player: ["useCardBefore","respondBefore"],
        },
        ruleSkill: true,
        forced: true,
        firstDo: true,
        filter:(event, player, name) => {
            const card = event.card, cards = event.cards;
            const allCards = extGet.cardsForm(['allPile','hesjx']);
            /** @param {Card[]} cards */
            const filterFunc = (cards) => {
                if(!cards || !Array.isArray(cards) || !cards.length) return false;
                return cards.some(card => {
                    if(!card.isFake) return false;
                    const id = card._cardid;
                    if(id && typeof id === "string") {
                        return allCards.some(card => card.cardid === id);
                    }
                    return false;
                });
            };
            return filterFunc(cards) || filterFunc(card.cards);
        },
        async content(event, trigger, player) {
            game.broadcastAll(async function(extGet, trigger, player) {
                const card = trigger.card, cards = trigger.cards;
                const allCards = extGet.cardsForm(['allPile','hesjx']);
                /**@type {string[]} */
                const allSkills = game.expandSkills(player.getSkills(null).concat(lib.skill.global));
                const changeCards = async (cards, callBack = false) => {
                    if(!cards || !Array.isArray(cards) || !cards.length) return;
                    for (let i = 0; i < cards.length; i++) {
                        const card = cards[i];
                        if(!card.isFake) continue;
                        const id = card._cardid;
                        if(id && typeof id === "string") {
                            const cardx = allCards.find(card => card.cardid === id);
                            if(cardx) {
                                const owner = get.owner(cardx);
                                if(owner && callBack) await owner.$throw(cardx);
                                if(callBack) {
                                    for(const skill of allSkills) {
                                        const info = get.info(skill);
                                        if(!info || !info.ai || !info.ai.useFakeCard) continue;
                                        const useFakeCard = info.ai.useFakeCard;
                                        if(useFakeCard && typeof useFakeCard === 'function') {
                                            await useFakeCard(skill, trigger, player, {
                                                card: cardx,
                                                fakeCard: card, 
                                                tags: card.gaintag, 
                                                owner: owner, 
                                            });
                                        }
                                    }
                                }
                                cards[i] = cardx;
                            }
                        }
                    }
                };
                await changeCards(cards, true);
                await changeCards(card.cards, false);
                game.updateRoundNumber();
                game.delayx();
            }, extGet, trigger, player);
        },
        "_priority": Infinity,
    },
    _ThunderAndFire_updateVirtualCard:{//本扩展虚拟卡牌武将死亡时，统一删除拷贝卡牌
        trigger: {
            player: ["die"],
        },
        ruleSkill: true,
        forced: true,
        forceDie: true,
        lastDo: true,
        filter:(event, player, name) => {
            return true;
        },
        async content(event, trigger, player) {
            if(player.isDead()) {
                /**@type {string[]} */
                const allSkills = game.expandSkills(player.getSkills(null, null, false).concat(lib.skill.global));
                for(const s of allSkills) {
                    const info = get.info(s);
                    if(info.disSkillAfter && typeof info.disSkillAfter === 'function') {
                        info.disSkillAfter(s,player);
                    }
                }
                const tags = ["TAF_yousijian_tag"];
                const tagCards = player.getCards("s", card => {
                    return tags.some(tag => card.hasGaintag(tag));
                });
                game.deleteFakeCards(tagCards);
            }
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_updateDisPhaseSkills:{//无某个阶段。
        trigger: {
            player: ["phaseBeforeEnd","phaseChange"],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter: function (event, player, name) {
            /**@type {string[]} */
            const phaseList = event.phaseList;
            if(phaseList && phaseList.length) {
                /**@type {string[]} */
                const disphaseList = player.getPlayerDisPhaseList();
                return disphaseList.some(disphase => {
                    const findOLdPhases = phaseList.filter(oldPhase => (oldPhase.includes(disphase) || oldPhase === disphase));
                    return findOLdPhases.length > 0;
                });
            }
            return false;
        },
        async content(event, trigger, player) {
            /**@type {string[]} */
            const phaseList = trigger.phaseList;
            /**@type {string[]} */
            const disphaseList = player.getPlayerDisPhaseList();
            const disList = [];
            for(let i = 0; i < disphaseList.length; i++) {
                const disphase = disphaseList[i];
                const findOLdPhases = phaseList.filter(oldPhase => (oldPhase.includes(disphase) || oldPhase === disphase));
                if(findOLdPhases.length > 0) {
                    disList.push(...findOLdPhases)
                }
            }
            if(disList.length) {
                const list = [...new Set(disList)];
                trigger.phaseList = phaseList.filter(phase => !list.includes(phase));
            }
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_setPhaseAnySkipped:{//简化谋些阶段无法被跳过
        trigger: {
            player: [ "phaseAnySkipped", "phaseAnyCancelled" ],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player) => {
            /**@type {Map<string, string[]>} */
            const skipList = player.getPlayerSetSkipList();
            for(const [phase, skills] of skipList) {
                if(phase === event.name && skills.length) return true;
            }
            return false;
        },
        async content(event, trigger, player) {
            /**@type {Map<string, string[]>} */
            const skipList = player.getPlayerSetSkipList();
            const skills = skipList.get(trigger.name) || [];
            if(skills.length) {
                let next = game.createEvent(skills[0]);
                next.player = player;
                next.skill = skills[0];
                next.goonTrigger = trigger;
                next.setContent(async (event2, trigger2, player2) => {
                    const bool = extGame.goonLogSkill(event2.skill, player2);
                    if(bool) {
                        game.log(player2, "恢复了〖", event2.goonTrigger.name, "〗。");
                    }
                    player2[event2.goonTrigger.name]();
                });
            }
        },
        ai: {
            nowuxie_judge: true,
            skillTagFilter:(player, tag, arg)=>{
                if(tag === `nowuxie_judge`) {
                    const event = get.event() || {};
                    if(get.itemtype(event) === 'event') {
                        const map = event.info_map;
                        if(!map || typeof map !== 'object' || map === null) return false;
                        if(!map.isJudge || typeof map.isJudge !== 'boolean' || !map.isJudge) return false;
                        /**@type {Player} */
                        const judgeTarget = map.target || {};
                        if(!judgeTarget || get.itemtype(judgeTarget) !== 'player') return false;
                        if(!map.card) return false;
                        const skip = get.tag(map.card,'skip');
                        if(skip == void 0) return false;
                        const list = [];
                        const phaseList = [
                            'phaseZhunbei', 'phaseJudge', 'phaseDraw', 
                            'phaseUse', 'phaseDiscard', 'phaseJieshu'
                        ];
                        if(typeof skip === 'string' && phaseList.includes(skip)) {
                            list.push(skip);
                        } else if(Array.isArray(skip)) {
                            for(const item of skip) {
                                if(typeof item === 'string' && phaseList.includes(item)) {
                                    list.push(item);
                                }
                            }
                        }
                        if(!list.length) return false;
                        return list.some(item => {
                            if(judgeTarget.getPlayerDisPhaseList().includes(item)) return true;
                            /**@type {Map<string, string[]>} */
                            const skipList = judgeTarget.getPlayerSetSkipList();
                            for(const [phase, skillList] of skipList) {
                                if(phase === item && skillList.length) return true;
                            }
                            return false;
                        });
                    }
                    return false;
                }
                return false;
            },
            effect: {
                target: function(card, player, target) {
                    const skip = get.tag(card,'skip');
                    if(skip == void 0) return;
                    //与全局'_ThunderAndFire_updateDisPhaseSkills'共有一个AI策略
                    const list = [];
                    const phaseList = [
                        'phaseZhunbei', 'phaseJudge', 'phaseDraw', 
                        'phaseUse', 'phaseDiscard', 'phaseJieshu'
                    ];
                    if(typeof skip === 'string' && phaseList.includes(skip)) {
                        list.push(skip);
                    } else if(Array.isArray(skip)) {
                        for(const item of skip) {
                            if(typeof item === 'string' && phaseList.includes(item)) {
                                list.push(item);
                            }
                        }
                    }
                    if(!list.length) return;
                    const endList = list.filter(item => !target.getPlayerDisPhaseList().includes(item));
                    if(!endList.length) return 'zeroplayertarget';
                    const getBase = () =>{
                        let base = 0;
                        for(const phase of endList) {
                            switch(phase) {
                                case 'phaseZhunbei': break;
                                case 'phaseJudge': base --; break;
                                case 'phaseDraw': base ++; break;
                                case 'phaseUse': base ++; break;
                                case 'phaseDiscard': base --; break;
                                case 'phaseJieshu': break;
                                default: break;
                            }
                        }
                        return base;
                    };
                    let base = getBase();
                    /**@type {Map<string, string[]>} */
                    const skipList = target.getPlayerSetSkipList();
                    for(const [phase, skills] of skipList) {
                        if(endList.includes(phase) && skills.length) {
                            switch(phase) {
                                case 'phaseZhunbei': break;
                                case 'phaseJudge': base ++; break;
                                case 'phaseDraw': base --; break;
                                case 'phaseUse': base --; break;
                                case 'phaseDiscard': base ++; break;
                                case 'phaseJieshu': break;
                                default: break;
                            }
                        }
                    }
                    if(base === 0) return 'zeroplayertarget';
                },
            },
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_setMaxHp:{//(简化固定最大生命值/或体力值无法超过某个数值的设定)
        trigger: {
            global: ["phaseBefore"],
            player: ["gainMaxHpBegin","loseMaxHpBegin","changeHpBegin"],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {
            const result = player.getPlayerSetMaxHpResult();
            if(result === void 0) return false;
            if(result.bool === void 0) return false;
            if(typeof result.bool !== 'boolean') return false;
            if(!result.bool) return false;
            if(event.name === 'phase' && game.phaseNumber == 0) {
                if(result.setHp !== void 0 && typeof result.setHp.skill === 'string' && typeof result.setHp.num === 'number') {
                    return player.hp !== result.setHp.num;
                }
                if(result.setMaxHp !== void 0 && typeof result.setMaxHp.skill === 'string' && typeof result.setMaxHp.num === 'number') {
                    return player.maxHp !== result.setMaxHp.num;
                }
                return false;
            } else if(["gainMaxHp", "loseMaxHp"].includes(event.name)) {
                return result.setMaxHp !== void 0 && typeof result.setMaxHp.skill === 'string' && typeof result.setMaxHp.num === 'number';
            } else if(event.name === "changeHp") {
                if(!event.num || typeof event.num !== 'number' || event.num === 0) return false;
                if(result.setHp === void 0 || typeof result.setHp.skill !== 'string' || typeof result.setHp.num !== 'number') return false;
                return player.hp + event.num > result.setHp.num;
            }
            return false;
        },
        async content(event, trigger, player) {
            const result = player.getPlayerSetMaxHpResult();
            if(trigger.name === 'phase' && game.phaseNumber == 0) {
                const boolMaxHp = result.setMaxHp !== void 0 && typeof result.setMaxHp.skill === 'string' && typeof result.setMaxHp.num === 'number';
                const boolHp = result.setHp !== void 0 && typeof result.setHp.skill === 'string' && typeof result.setHp.num === 'number';
                if(boolMaxHp && boolHp && result.setMaxHp.skill === result.setHp.skill) {
                    let next = game.createEvent(result.setMaxHp.skill);
                    next.player = player;
                    next.skill = result.setMaxHp.skill;
                    next.setMaxHp = result.setMaxHp.num;
                    next.setHp = result.setHp.num;
                    next.setContent(async (event2, trigger2, player2) => {
                        const bool = extGame.goonLogSkill(event2.skill, player2);
                        player2.maxHp = event2.setMaxHp;
                        player2.hp = event2.setHp;
                        player2.update();
                        if(bool) {
                            game.log(player2, '的体力值上限固定为', event2.setMaxHp, '点；且体力值无法超过', event2.setHp, '点。');
                        }
                    });
                } else {
                    if(boolMaxHp) {
                        let next = game.createEvent(result.setMaxHp.skill);
                        next.player = player;
                        next.skill = result.setMaxHp.skill;
                        next.setMaxHp = result.setMaxHp.num;
                        next.setHp = undefined;
                        next.setContent(async (event2, trigger2, player2) => {
                            const bool = extGame.goonLogSkill(event2.skill, player2);
                            player2.maxHp = event2.setMaxHp;
                            player2.update();
                            if(bool) {
                                game.log(player2, '的体力值上限固定为', event2.setMaxHp, '点。');
                            }
                        });
                    }
                    if(boolHp) {
                        let next = game.createEvent(result.setHp.skill);
                        next.player = player;
                        next.skill = result.setHp.skill;
                        next.setMaxHp = undefined;
                        next.setHp = result.setHp.num;
                        next.setContent(async (event2, trigger2, player2) => {
                            const bool = extGame.goonLogSkill(event2.skill, player2);
                            player2.hp = event2.setHp;
                            player2.update();
                            if(bool) {
                                game.log(player2, '的体力值无法超过', event2.setHp, '点。');
                            }
                        });
                    }
                }
            } else if(["gainMaxHp", "loseMaxHp"].includes(trigger.name)) {
                let next = game.createEvent(result.setMaxHp.skill);
                next.player = player;
                next.skill = result.setMaxHp.skill;
                next.setMaxHp = result.setMaxHp.num;
                next.setHp = undefined;
                next.goonTrigger = trigger;
                next.setContent(async (event2, trigger2, player2) => {
                    const bool = extGame.goonLogSkill(event2.skill, player2);
                    event2.goonTrigger.cancel();
                    if(player2.maxHp !== event2.setMaxHp) player2.maxHp = event2.setMaxHp;
                    player2.update();
                    if(bool) {
                        const text = event2.goonTrigger.name === "gainMaxHp" ? '取消了体力值上限的增加' : '取消了体力值上限的减少';
                        game.log(player2, text, '，当前体力值上限为', player2.maxHp, '点。');
                    }
                });
            } else if(trigger.name === "changeHp") {
                let next = game.createEvent(result.setHp.skill);
                next.player = player;
                next.skill = result.setHp.skill;
                next.setMaxHp = undefined;
                next.setHp = result.setHp.num;
                next.goonTrigger = trigger;
                next.setContent(async (event2, trigger2, player2) => {
                    const bool = extGame.goonLogSkill(event2.skill, player2);
                    event2.goonTrigger.num = event2.setHp - player2.hp;
                    if(bool) {
                        game.log(player2, '的体力值无法超过', event2.setHp, '点。');
                    }
                });
            }
        },
        "_priority": - Infinity,
    },
    //------------无名杀本体标签功能扩展 ---------/
    _ThunderAndFire_setLink:{//'noLink' 'isLink'//不能被横置 与 始终处于横置
        trigger: {
            global: [ "phaseBefore" ],
            player: [ "linkBefore" ],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {
            const noLink = extGame.getPlayerSetTagResult('noLink', player, event).bool;
            const isLink = extGame.getPlayerSetTagResult('isLink', player, event).bool;
            if(noLink && isLink) return false;//不能既要又要。
            if(event.name === 'phase' && game.phaseNumber == 0) {
                if(noLink && player.isLinked()) return true;
                if(isLink && !player.isLinked()) return true;
                return false;
            } else if(event.name === 'link') {
                if(noLink && !player.isLinked()) return true;
                if(isLink && player.isLinked()) return true;
                return false;
            }
            return false;
        },
        async content(event, trigger, player) {
            const noLinkResult = extGame.getPlayerSetTagResult('noLink', player, trigger);
            const isLinkResult = extGame.getPlayerSetTagResult('isLink', player, trigger);
            if(trigger.name === 'phase' && game.phaseNumber == 0) {
                let skill = null, toLink = false;
                if(noLinkResult.bool && player.isLinked()) {
                    skill = noLinkResult.skill || 'noLink';
                    toLink = false;
                } else if(isLinkResult.bool && !player.isLinked()) {
                    skill = isLinkResult.skill || 'isLink';
                    toLink = true;
                }
                if(!skill) return;
                let next = game.createEvent(skill);
                next.player = player;
                next.skill = skill;
                next.toLink = toLink;
                next.goonTrigger = trigger;
                next.setContent(async (event2, trigger2, player2) => {
                    extGame.goonLogSkill(event2.skill, player2);
                    await player2.link(event2.toLink);
                });
            } else {
                let skill = null, logPrompt = `取消了横置。`;
                if(noLinkResult.bool && !player.isLinked()) {
                    skill = noLinkResult.skill || 'noLink';
                    logPrompt = `无法进入横置。`;
                } else if(isLinkResult.bool && player.isLinked()) {
                    skill = isLinkResult.skill || 'isLink';
                    logPrompt = `无法解除横置。`;
                }
                if(!skill) return;
                let next = game.createEvent(skill);
                next.player = player;
                next.skill = skill;
                next.logPrompt = logPrompt;
                next.goonTrigger = trigger;
                next.setContent(async (event2, trigger2, player2) => {
                    const bool = extGame.goonLogSkill(event2.skill, player2);
                    event2.goonTrigger.cancel();
                    if(bool) {
                        game.log(player2, event2.logPrompt);
                    }
                });
            }
        },
        ai: {
            effect: {
                target:(card, player, target) => {
                    const name = get.name(card, player);
                    if(!name || typeof name !== `string` || name !== "tiesuo") return;
                    const evt = {
                        card: card,
                        player: target,
                        target: target,
                        source: player,
                    };
                    const noLink = extGame.getPlayerSetTagResult('noLink', target, evt).bool;
                    const isLink = extGame.getPlayerSetTagResult('isLink', target, evt).bool;
                    if(noLink && isLink) return;//不能既要又要。
                    if(noLink && !target.isLinked()) return "zeroplayertarget";
                    if(isLink && target.isLinked()) return "zeroplayertarget";
                },
            },
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_setnoTurnover:{//`noTurnover`//不可被翻面，其实是不可被翻至背面。
        trigger: {
            player: [ "turnOverBefore" ],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {
            return !player.isTurnedOver() && extGame.getPlayerSetTagResult(`noTurnover`, player, event).bool;
        },
        async content(event, trigger, player) {
            const result = extGame.getPlayerSetTagResult('noTurnover', player, trigger);
            if(!result.bool) return;
            let next = game.createEvent(result.skill || 'noTurnover');
            next.player = player;
            next.skill = result.skill || 'noTurnover';
            next.goonTrigger = trigger;
            next.setContent(async (event2, trigger2, player2) => {
                const bool = extGame.goonLogSkill(event2.skill, player2);
                event2.goonTrigger.cancel();
                if(bool) {
                    game.log(player2, '取消了翻面。');
                }
            });
        },
        ai: {
            effect: {
                target:(card, player, target) => {

                },
            },
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_setDamage:{//'nofire'|'nothunder'|'noice'|'nonature'|'nodamage'|'noTrickDamage'
        trigger: {
            player: [ "damageBegin4" ],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {
            if(!event.num || typeof event.num !== 'number') return false;
            if(event.num <= 0) return false;
            const nodamage = extGame.getPlayerSetTagResult('nodamage', player, event).bool;
            if(nodamage) return true;//直接免疫所有伤害
            const card = event.card;
            if(card && get.type2(card) == "trick") {
                const noTrickDamage = extGame.getPlayerSetTagResult('noTrickDamage', player, event).bool;
                if(noTrickDamage) return true;//免疫所有锦囊牌的伤害。
            }
            const nonature = extGame.getPlayerSetTagResult('nonature', player, event).bool;
            if(nonature) return typeof event.nature === "string" && event.nature !== "";
            const natures = [`fire`,`thunder`,`ice`];
            return natures.some(nature => {
                const tag = `no${nature}`;
                return extGame.getPlayerSetTagResult(tag, player, event).bool && event.nature === nature;
            });
        },
        async content(event, trigger, player) {
            const getPrompt = (trigger, player)=>{
                const source = trigger.source;
                const card = trigger.card;
                const nature = trigger.nature || ``;
                const damageNum = get.cnNumber(trigger.num || 0);
                const end = nature === "" ? `${damageNum}点伤害。` : `${damageNum}点${get.translation(nature)}属性伤害。`;
                if(source && card) {
                    game.log(player, `免疫了`, source === player ? `自己`: source, `使用`, card,  `对自己造成的${end}`);
                } else if(!source && card) {
                    game.log(player, `免疫了`, card, `对自己造成的${end}`);
                } else if(source && !card) {
                    game.log(player, `免疫了`, source === player ? `自己`: source, `对自己造成的${end}`);
                } else {
                    game.log(player, `免疫了${end}`);
                }
            };
            const nodamageResult = extGame.getPlayerSetTagResult('nodamage', player, trigger);
            if(nodamageResult.bool) {
                let next = game.createEvent(nodamageResult.skill || 'nodamage');
                next.player = player;
                next.skill = nodamageResult.skill || 'nodamage';
                next.goonTrigger = trigger;
                next.getPrompt = getPrompt;
                next.setContent(async (event2, trigger2, player2) => {
                    const bool = extGame.goonLogSkill(event2.skill, player2);
                    event2.goonTrigger.cancel();
                    if(bool) event2.getPrompt(event2.goonTrigger, player2);
                });
            } else {
                const card = trigger.card;
                if(card && get.type2(card) == "trick") {
                    const noTrickDamage = extGame.getPlayerSetTagResult('noTrickDamage', player, trigger);
                    if(noTrickDamage.bool) {
                        let next = game.createEvent(noTrickDamage.skill || 'noTrickDamage');
                        next.player = player;
                        next.skill = noTrickDamage.skill || 'noTrickDamage';
                        next.goonTrigger = trigger;
                        next.getPrompt = getPrompt;
                        next.setContent(async (event2, trigger2, player2) => {
                            const bool = extGame.goonLogSkill(event2.skill, player2);
                            event2.goonTrigger.cancel();
                            if(bool) event2.getPrompt(event2.goonTrigger, player2);
                        });
                    }
                }
                const nonature = extGame.getPlayerSetTagResult('nonature', player, trigger);
                if(nonature.bool && typeof trigger.nature === "string" && trigger.nature !== "") {
                    let next = game.createEvent(nonature.skill || 'nonature');
                    next.player = player;
                    next.skill = nonature.skill || 'nonature';
                    next.goonTrigger = trigger;
                    next.getPrompt = getPrompt;
                    next.setContent(async (event2, trigger2, player2) => {
                        const bool = extGame.goonLogSkill(event2.skill, player2);
                        event2.goonTrigger.cancel();
                        if(bool) event2.getPrompt(event2.goonTrigger, player2);
                    });
                } else {
                    const natures = [`fire`,`thunder`,`ice`];
                    for(const nature of natures) {
                        const tag = `no${nature}`;
                        if(trigger.nature !== nature) continue;
                        const result = extGame.getPlayerSetTagResult(tag, player, trigger);
                        if(!result.bool) continue;
                        let next = game.createEvent(result.skill || tag);
                        next.player = player;
                        next.skill = result.skill || tag;
                        next.goonTrigger = trigger;
                        next.getPrompt = getPrompt;
                        next.setContent(async (event2, trigger2, player2) => {
                            const bool = extGame.goonLogSkill(event2.skill, player2);
                            event2.goonTrigger.cancel();
                            if(bool) event2.getPrompt(event2.goonTrigger, player2);
                        });
                    }
                }
            }
        },
        ai: {
            effect: {
                target:(card, player, target) => {
                    const damage = get.tag(card, "damage");
                    if(!damage) return;
                    const evt = {
                        card: card,
                        player: target,
                        target: target,
                        source: player,
                        num: get.tag(card, "damage") || 0,
                        nature: get.nature(card, player),
                    };
                    const nodamage = extGame.getPlayerSetTagResult('nodamage', target, evt).bool;
                    if(nodamage) {
                        return "zeroplayertarget";
                    } else {
                        const type = get.type2(card, player);
                        if(type && type === "trick") {
                            const noTrickDamage = extGame.getPlayerSetTagResult('noTrickDamage', target, evt).bool;
                            if(noTrickDamage) return "zeroplayertarget";
                        }
                        const nonature = extGame.getPlayerSetTagResult('nonature', target, evt).bool;
                        if(nonature && typeof evt.nature === "string" && evt.nature !== "") {
                            return "zeroplayertarget";
                        } else {
                            const natures = [`fire`,`thunder`,`ice`];
                            for(const nature of natures) {
                                const tag = `no${nature}`;
                                if(evt.nature !== nature) continue;
                                const result = extGame.getPlayerSetTagResult(tag, target, evt);
                                if(!result.bool) continue;
                                return "zeroplayertarget";
                            }
                        }
                    }
                },
            },
        },
        "_priority": - Infinity,
    },
    _ThunderAndFire_setNoTrick:{//'noTrickTarget'你使用锦囊牌对其他角色无效 | 'noTrickPlayer'你使用锦囊牌对自己无效
        trigger: {
            target: ["useCardToBefore"],
            player: ["useCardToBefore"],
        },
        ruleSkill: true,
        forced: true,
        lastDo: true,
        filter:(event, player, name) => {

        },
        async content(event, trigger, player) {

        },
        ai: {
            effect: {
                target:(card, player, target) => {

                },
            },
        },
        "_priority": - Infinity,
    },


    //------------十周年将灵装备规则 ---------/
    _ThunderAndFire_SznJLCardsRuleSkills:{//游戏开局玩家装备将灵装备牌！
        trigger: {
            global: ["gameStart"],
        },
        ruleSkill: true,
        priority: Infinity,
        direct: true,
        filter: function (event, player) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            const mode = get.mode();
            if(mode === "yzlhMode") {
                return true;
            } else {
                return player === game.me;
            }
        },
        async content(event, trigger, player) {
            const mode = get.mode();
            if(mode === "yzlhMode") {
                const players = game.players.filter(o => o.side == 'TAF_mengjun' && !o._ThunderAndFireSznJLCardsRuleSkills);
                let unhasJLcardsplayers = players.slice();
                while(unhasJLcardsplayers.length > 0) {
                    const p = unhasJLcardsplayers.shift();
                    if(p) {
                        p._ThunderAndFireSznJLCardsRuleSkills = true;
                        await p.chooseSznJLCard();
                    }
                }
            } else {
                await player.chooseSznJLCard();
            }
        },
    },
    _ThunderAndFire_szn_bawangjingleigong:{//霸王惊雷弓
        trigger: {
            source:["damageEnd"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_bawangjingleigong")) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player) return false;
            if(!event.player.getEquip(2)) return false;
            const storage = player.storage.szn_bawangjingleigong;
            if(!storage || typeof storage !== "object") player.storage.szn_bawangjingleigong = { damageNum: 0,usedNum: []};
            return event.num > 0;
        },
        async content(event, trigger, player) {
            player.storage.szn_bawangjingleigong.damageNum += trigger.num;
            //单局游戏中，若装备着〖霸王惊雷弓〗：对装备着防具牌的目标造成伤害后，每累计3点可为〖霸王惊雷弓〗新增或替换一个词条。
            const {damageNum, usedNum} = player.storage.szn_bawangjingleigong;
            if(damageNum >= 3) {
                const maxMultiple = Math.floor(damageNum / 3);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 3);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_bawangjingleigong.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_bawangjingleigong");
                    }
                }
            }
        }
    },
    _ThunderAndFire_szn_bowenlengyandao:{//波纹冷焰刀
        trigger: {
            source:["damageEnd"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_bowenlengyandao")) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player) return false;
            const storage = player.storage.szn_bowenlengyandao;
            if(!storage || typeof storage !== "object") player.storage.szn_bowenlengyandao = { num: 0,usedNum: []};
            return event.num >= 3;
        },
        async content(event, trigger, player) {
            player.storage.szn_bowenlengyandao.num ++;
            //单局游戏中，若装备着〖波纹冷焰刀〗：若单次对目标造成的伤害不小于3点，每累计3次可为〖波纹冷焰刀〗新增或替换一个词条。
            const {num, usedNum} = player.storage.szn_bowenlengyandao;
            if(num >= 3) {
                const maxMultiple = Math.floor(num / 3);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 3);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_bowenlengyandao.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_bowenlengyandao");
                    }
                }
            }
        }
    },
    _ThunderAndFire_szn_yupeinichang:{//羽帔霓裳
        trigger: {
            player:["szn_yupeinichang_skillAfter"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_yupeinichang")) return false;
            const storage = player.storage.szn_yupeinichang;
            if(!storage || typeof storage !== "object") player.storage.szn_yupeinichang = { num: 0,usedNum: []};
            return true;
        },
        async content(event, trigger, player) {
            player.storage.szn_yupeinichang.num ++;
            //单局游戏中，若装备着〖羽帔霓裳〗：每六次触发基础技能，可为〖羽帔霓裳〗新增或替换一个词条。
            const {num, usedNum} = player.storage.szn_yupeinichang;
            if(num >= 6) {
                const maxMultiple = Math.floor(num / 6);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 6);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_yupeinichang.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_yupeinichang");
                    }
                }
            }
        }
    },
    _ThunderAndFire_szn_jinyinshikui:{//锦银狮盔
        trigger: {
            player:["szn_jinyinshikui_skillAfter"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_jinyinshikui")) return false;
            const storage = player.storage.szn_jinyinshikui;
            if(!storage || typeof storage !== "object") player.storage.szn_jinyinshikui = { num: 0,usedNum: []};
            return true;
        },
        async content(event, trigger, player) {
            player.storage.szn_jinyinshikui.num ++;
            //单局游戏中，若装备着〖锦银狮盔〗：每三次触发基础技能，可为〖羽帔霓裳〗新增或替换一个词条。
            const {num, usedNum} = player.storage.szn_jinyinshikui;
            if(num >= 3) {
                const maxMultiple = Math.floor(num / 3);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 3);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_jinyinshikui.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_jinyinshikui");
                    }
                }
            }
        }
    },
    _ThunderAndFire_szn_tongtianfalu:{//通天法纂
        trigger: {
            player:["useCardAfter",],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_tongtianfalu")) return false;
            const storage = player.storage.szn_tongtianfalu;
            if(!storage || typeof storage !== "object") player.storage.szn_tongtianfalu = { num: 0,usedNum: []};
            const card = event.card;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'spade') return false;
            const number = get.number(card,player);
            if(typeof number !== 'number' || number < 7) return false;
            return true;
        },
        async content(event, trigger, player) {
            player.storage.szn_tongtianfalu.num ++;
            //单局游戏中，若装备着〖通天法纂〗：每累计使用7张点数七以上的黑桃牌后，可为〖通天法纂〗新增或替换一个词条。
            const {num, usedNum} = player.storage.szn_tongtianfalu;
            if(num >= 7) {
                const maxMultiple = Math.floor(num / 7);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 7);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_tongtianfalu.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_tongtianfalu");
                    }
                }
            }
        }
    },
    _ThunderAndFire_szn_danxinhanqing:{//丹心汗青
        trigger: {
            player:["phaseDiscardAfter"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(!game.getExtensionConfig("银竹离火", "TAFset_SznJLCardsRuleSkills")) return false;
            if(!player.hasSznJLCard("szn_danxinhanqing")) return false;
            const storage = player.storage.szn_danxinhanqing;
            if(!storage || typeof storage !== "object") player.storage.szn_danxinhanqing = { num: 0,usedNum: []};
            return event.cards && event.cards.length > 3;
        },
        async content(event, trigger, player) {
            player.storage.szn_danxinhanqing.num ++;
            //单局游戏中，若装备着〖丹心汗青〗：弃牌阶段，每累计3次弃置不小于4张牌后，可为〖丹心汗青〗新增或替换一个词条。
            const {num, usedNum} = player.storage.szn_danxinhanqing;
            if(num >= 3) {
                const maxMultiple = Math.floor(num / 3);
                const allMultiples = [];
                for (let i = 1; i <= maxMultiple; i++) {
                    allMultiples.push(i * 3);
                }
                const newMultiples = allMultiples.filter(num => !usedNum.includes(num));
                if (newMultiples.length > 0) {
                    for(const num of newMultiples) {
                        player.storage.szn_danxinhanqing.usedNum.push(num);
                        await player.addSznJLCardsSkills("szn_danxinhanqing");
                    }
                }
            }
        }
    },
    //------------扩展设定 ---------/
    _ThunderAndFire_setaudio:{//《银竹离火》部分角色特殊卡牌语音
        trigger: { 
            player: ["useCardBefore",]
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter: function (event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            player.playCharacterCardAudio(trigger);
        }
    },
    _ThunderAndFire_szn_addjiangling:{//添加将灵协战
        trigger: {
            global: ["gameStart"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            if(game.getExtensionConfig("银竹离火", "TAFset_addjianglingSkills") === '0') return false;
            const choiceNum = Number(game.getExtensionConfig("银竹离火", "TAFset_addjianglingSkills")) || 1;
            const get协战jianglings = () => {
                let jianglings = [];
                const targets = game.players.filter(o => {
                    const haslists = o._hasJLCharacters || [];
                    return haslists.length > 0;
                });
                if (targets.length === 0) jianglings;
                for (const target of targets) {
                    const haslists = target._hasJLCharacters || [];
                    for (const name of haslists) {
                        if (!jianglings.includes(name)) jianglings.push(name);
                    }
                }
                return jianglings;
            };//正在协战的将灵
            const unhaslists = extGet.yzlhCharacters('将灵专属').filter(name =>!get协战jianglings().includes(name));
            if (unhaslists.length === 0) return false;//已无可选将灵！
            const hasJLtargets = game.players.filter(o => {
                const haslists = o._hasJLCharacters || [];
                return haslists.length > 0;
            });
            const unhasJLtargets = game.players.filter(o => !hasJLtargets.includes(o));
            let setnum =  Math.min(unhaslists.length, choiceNum - hasJLtargets.length, unhasJLtargets.length);//获取配置项的设置数量与场上拥有将灵的情况获取正确的配置数量。
            return player === game.me && setnum > 0;
        },
        async content(event, trigger, player) {
            player.addsznJiangLing();
        }
    },
    _ThunderAndFire_characterGif:{//武将动态背景
        trigger: {
            global: ["gameStart"],
        },
        ruleSkill: true,
        priority: Infinity,
        direct: true,
        filter: function (event, player) {
            const configValue = game.getExtensionConfig("银竹离火", "TAFset_gifs");
            if (configValue !== '1' && configValue !== '2') return false;
            return extGet.yzlhCharacters().includes(player.name) && get.mode() !== 'guozhan';
        },
        async content(event, trigger, player) {
            const configValue = game.getExtensionConfig("银竹离火", "TAFset_gifs");
            const gifMap = {
                '1': 'extension/银竹离火/image/character/background/萤火.gif',
                '2': 'extension/银竹离火/image/character/background/樱花.gif'
            };
            const gifUrl = gifMap[configValue];
            if (gifUrl) {
                player.node.avatar.ThunderAndFireGifSet(gifUrl, {
                    width: "100%",
                    height: "100%"
                }, 1000000000);
            }
        },
    },
    _ThunderAndFire_autoswap:{//自娱自乐
        trigger: {
            player: [
                "playercontrol",
                "chooseToUseBegin",
                "chooseToRespondBegin",
                "chooseToDiscardBegin",
                "chooseToCompareBegin",
                "chooseButtonBegin",
                "chooseCardBegin",
                "chooseTargetBegin",
                "chooseCardTargetBegin",
                "chooseControlBegin",
                "chooseBoolBegin",
                "choosePlayerCardBegin",
                "discardPlayerCardBegin",
                "gainPlayerCardBegin",
                "chooseToMoveBegin",
                "chooseToPlayBeatmapBegin",
                "chooseToGiveBegin",
            ],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter: function (event, player) {
            const mode = get.mode();
            if (mode === "yzlhMode") return false;//本扩肉鸽模式失效
            if (!game.getExtensionConfig("银竹离火", "TAFset_autoSwap")) return false;
            if (event.autochoose && event.autochoose()) return false;
            if (lib.filter.wuxieSwap(event)) return false;
            if (_status.auto || player.isUnderControl(true)) return false;
            return true;
        },
        async content(event, trigger, player) {
            game.swapPlayerAuto(player);
        },
    },
    _ThunderAndFireSortCards:{//智能整理手牌
        trigger: {
            player: ["gainAfter","equipAfter"],
            global: ["loseAsyncAfter"],
        },
        ruleSkill: true,
        priority: -1314,
        direct: true,
        filter: function (event, player, name) {
            if (!game.getExtensionConfig("银竹离火", "TAFset_sortcards")) return false;
            //适配了一下本体蒋琬，托管取消整理卡牌
            if (_status.auto || player.hasSkillTag("noSortCard")) return false;
            if (player !== game.me) return false;
            if(name === "gainAfter" || name === "loseAsyncAfter") {
                const cards = event.getg(player);
                if(cards && cards.length > 0) {
                    //以不开折叠的13张为界限再进行排序
                    return player.getCards('hs').length > 13;
                }
            } else if(name === "equipAfter") {
                return player.getCards('hs').length > 13;
            }
            return false;
        },
        async content(event, trigger, player) {
            /** @param {Card} card @param {Player} player */
            const getSortType = (card, player) => {
                const name = get.name(card, player);
                if(name && name === "wuxie") {
                    return -100;
                } else {
                    const setTypes = ["delay", "basic", "trick", "equip"];
                    const type = get.type(card, player);
                    if(type && setTypes.includes(type)) {
                        const index_type = setTypes.indexOf(type) + 1;
                        switch (type) {
                            case "delay":
                            case "basic":
                            case "trick":
                                return index_type;
                            case "equip":
                                const setSubtypes = ["equip3", "equip4", "equip2", "equip1", "equip5"];
                                const subtype = get.subtype(card, player);
                                if(subtype && setSubtypes.includes(subtype)) {
                                    const index_subtype = setSubtypes.indexOf(subtype) + 1;
                                    if(player.canEquip(card, true)) {
                                        if(player.hasEmptySlot(subtype)) {
                                            return index_type + index_subtype;
                                        } else {
                                            const Ecard = player.getEquip(subtype);
                                            if(Ecard) {
                                                let value1 = get.value(Ecard,player);
                                                let value2 = get.value(card,player);
                                                if(typeof value1 !== "number") value1 = 0;
                                                if(typeof value2 !== "number") value2 = 0;
                                                return value2 > value1? index_type + index_subtype : - (index_type + index_subtype);
                                            } else {
                                                return index_type + index_subtype;
                                            }
                                        }
                                    } else {
                                        return - (index_type + index_subtype);
                                    }
                                } else {
                                    return - 20;
                                }
                            default:
                                return 5;
                        }
                    } else {
                        return 5;
                    }
                }
            };
            /** @param {Card} card @param {Player} player */
            const getSortName = (card, player) => {
                const getCardNameNum = (card, player) => {
                    const actualCardName = lib.actualCardName, name = get.translation(typeof card === "string" ? card : get.name(card, player));
                    return (actualCardName.has(name) ? actualCardName.get(name) : name).length;
                };//卡牌翻译汉字名字长度
                const name = card.name;
                const match = name.match(/[a-zA-Z]/);
                if (match) {
                    const firstLetter = match[0].toUpperCase();
                    // Z=1, Y=2, ..., A=26 倒序索引
                    const reverseIndex = 26 - (firstLetter.charCodeAt(0) - 65);
                    return reverseIndex + getCardNameNum(card, player);
                } else {
                    return 0 + getCardNameNum(card, player);
                }
            };
            /** @param {Card} card @param {Player} player */
            const getSortSuit = (card, player) => { 
                const setSuits = ["diamond", "club", "heart", "spade", "none"];
                const suit = get.suit(card, player);
                if(suit && setSuits.includes(suit)) {
                    return setSuits.indexOf(suit) + 1;
                } else {
                    return 0;
                }
            };
            /** @param {Card} card @param {Player} player */
            const getSortNumber = (card, player) => { 
                const number = get.number(card, player);
                if(number && typeof number === "number") {
                    return number;
                } else {
                    return 0;
                }
            };
            /** @param {Card} card @param {Player} player */
            const getSortNature = (card, player) => {
                const setNatures = ["fire", "thunder", "stab", "ice", "kami"];
                const nature = get.nature(card, player);
                if(nature && setNatures.includes(nature)) {
                    return setNatures.indexOf(nature);
                } else {
                    return setNatures.length;
                }
            };
            /**《银竹离火》自定义卡牌自动排序辅助函数，有用的喂到你嘴里*/
            const startSortGoon = () => {
                const AllCards = player.getCards('hs');
                if(AllCards.length < 13) return [];
                const wuxies = AllCards.filter(card => get.name(card, player) === "wuxie");
                const otherCards = AllCards.filter(card => !wuxies.includes(card));
                const CanUseCards = otherCards.filter(card => player.hasUseTarget(card));
                const notCanUseCards = otherCards.filter(card => !CanUseCards.includes(card));
                const fold_card = Boolean(lib.config.fold_card);//是否开启了折叠手牌功能
                const soredCanUseCards = CanUseCards.sort((a, b) => {
                    const typeA = getSortType(a, player), typeB = getSortType(b, player),
                        nameA = getSortName(a, player), nameB = getSortName(b, player),
                        suitA = getSortSuit(a), suitB = getSortSuit(b),
                        numberA = getSortNumber(a), numberB = getSortNumber(b),
                        natureA = getSortNature(a), natureB = getSortNature(b);
                    if (typeA !== typeB) return typeA - typeB;
                    else if (nameA !== nameB) return nameA - nameB;
                    else if (suitA !== suitB) return suitA - suitB;
                    else if (numberA != numberB) return numberA - numberB;
                    else if (natureA !== natureB) return natureA - natureB;
                    else return parseInt(a.cardid) - parseInt(b.cardid);
                });
                const sorednotCanUseCards = notCanUseCards.sort((a, b) => {
                    const typeA = getSortType(a, player), typeB = getSortType(b, player),
                        nameA = getSortName(a, player), nameB = getSortName(b, player),
                        suitA = getSortSuit(a), suitB = getSortSuit(b),
                        numberA = getSortNumber(a), numberB = getSortNumber(b),
                        natureA = getSortNature(a), natureB = getSortNature(b);
                    if (typeA !== typeB) return typeA - typeB;
                    else if (nameA !== nameB) return nameA - nameB;
                    else if (suitA !== suitB) return suitA - suitB;
                    else if (numberA != numberB) return numberA - numberB;
                    else if (natureA !== natureB) return natureA - natureB;
                    else return parseInt(a.cardid) - parseInt(b.cardid);
                });
                if(fold_card) {
                    //折叠模式右手最优原则！
                    return wuxies.concat(sorednotCanUseCards, soredCanUseCards);
                } else {
                    //不折叠模式左手最优原则！
                    const fanzhuanCanUseCards = [...soredCanUseCards].reverse();
                    const fanzhuannotCanUseCards = [...sorednotCanUseCards].reverse();
                    return fanzhuanCanUseCards.concat(wuxies, fanzhuannotCanUseCards);
                }
            };
            const soredCards = startSortGoon();
            /** @param {Card[]} soredCards */
            const SortIng = async (soredCards) => {
                game.addVideo("lose", player, [get.cardsInfo(soredCards), [], [], []]);
                const fragment = document.createDocumentFragment();
                fragment.append(...soredCards);
                player.directgain([...soredCards].reverse(), false);
            };
            await SortIng(soredCards);
        },
    },
    _ThunderAndFire_changeSkin:{//神赵云、赵襄皮肤切换
        trigger: {
            player:["phaseBegin", "phaseEnd"],
        },
        ruleSkill: true,
        superCharlotte: true,
        charlotte: true,
        fixed: true,
        silent: true,
        priority: Infinity ,
        forced: true,
        filter(event, player, name) {
            const characterNames = ["fire_zhaoxiang", "TAF_shen_zhaoyun"];
            if(!characterNames.includes(player.name)) return false;
            if(name == 'phaseBegin') {
                for(const str of characterNames) {
                    const skinsID = player.getSkinID();
                    if(skinsID === str) return true;
                }
                return false;
            } else if(name == 'phaseEnd') {
                for(const str of characterNames) {
                    const skinsID = player.getSkinID();
                    if(skinsID === str + '1') return true;
                }
                return false;
            }
            return false;
        },
        async content(event, trigger, player) {
            const time = event.triggername;
            if(time == 'phaseBegin') {
                player.changeSkins(1);
            } else if(time == 'phaseEnd') {
                player.changeSkins(0);
            }
        },
    },
};
export {
    ruleSkills as default
};
