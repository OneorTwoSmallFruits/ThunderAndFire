import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
const 龙魂 = setColor("将同花色的一至两张牌「♦丨♣丨♥丨♠」当对应的「火杀丨火闪丨桃丨无懈」使用或打出。");
/** @type {Object<string, extSkill>}*/
export const TAF_shuSkills = {
    fire_fengyin:{//封印
        marktext:"<font color= #FF2400>封印</font>",
        async init(player, skill) {
            player.addSkillBlocker(skill);
            player.markSkill(skill);
            player.addTip(skill, "非锁定技失效");
        },
        onremove:function (player, skill) {
            player.unmarkSkill(skill);
            player.removeSkillBlocker(skill);
            player.removeTip(skill);
        },
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        skillBlocker:function (skill, player) {
            return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte && !get.is.locked(skill, player);
        },
        mark:true,
        intro:{
            content:function (storage, player, skill) {
                var list = player.getSkills(null, false, false).filter(function (i) {
                    return lib.skill.fire_fengyin.skillBlocker(i, player);
                });
                if (list.length) return "失效技能：" + get.translation(list);
                return "无失效技能";
            },
        },
    },
    fire_yijue:{//义绝
        marktext:"<font color= #FF2400>义绝</font>",
        async init(player, skill) {
            player.addSkillBlocker(skill);
            player.addTip(skill, "锁定技失效");
        },
        onremove:function (player, skill) {
            player.unmarkSkill(skill);
            player.removeSkillBlocker(skill);
            player.removeTip(skill);
        },
        superCharlotte:true,
        charlotte:true,
        nopop: true,
        skillBlocker:function (skill, player) {
            return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte && get.is.locked(skill, player);
        },
        mark:true,
        intro:{
            content:function (storage, player, skill) {
                var list = player.getSkills(null, false, false).filter(function (i) {
                    return lib.skill.fire_yijue.skillBlocker(i, player);
                });
                if (list.length) return "失效技能：" + get.translation(list);
                return "无失效技能";
            },
        },
    },
    //蜀国全局横置debuff
    fire_hz: {
        mark: true,
        marktext: "🔥",
        intro:{
            content: function (storage, player) {
                return '获得此技能后横置暂时无法解除，直到失去本技能。';
            },
            onunmark: true,
            name:"<font color= #FF2400>横置</font>",
        },
        trigger:{
            player:"linkBefore",
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if(!player.isLinked()) player.link(true);
            player.markSkill('fire_hz');
        },
        async onremove(player, skill) {
            player.unmarkSkill('fire_hz');
        },
        filter:function (event, player, name) {
            return player.isLinked();
        },
        async content(event, trigger, player) {
            trigger.cancel();
            game.log(player, '暂时不可解除横置！');
        },
        ai:{
            effect:{
                target:function(card, player, target) {
                    if (card.name == "tiesuo") return "zeroplayertarget";
                },
            },
        },
        priority: Infinity,
    },
    //鲍三娘
    firezhenwu: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
			source: ["damageEnd"],
			player: ["damageEnd"],
        },
        locked:false,
        async changeSkins(player){
            const list = ['fire_baosanniang','fire_baosanniang1'];
            const skinID = player.getSkinID();
            if(!list.includes(skinID)) return;
            const bool = player.storage['firezhennan'];
            if(bool) {
                await player.changeSkins(1);
            } else {
                if(player.getSkinID() == 'fire_baosanniang') {
                    await player.changeSkins(1);
                } else if(player.getSkinID() == 'fire_baosanniang1') {
                    await player.changeSkins();
                }
            }
        },
        filter(event, player){
            if(!extGet.cardsForm('cardPile', 3, true).length) return false;
            const card = event.card;
            if(card) {
                const findevt = event.getParent('firezhenwu');
                return !(findevt && get.itemtype(findevt) === 'event' && findevt.player === player);
            }
            return true;
        },
		getIndex(event, player) {
			return event.num;
		},
        async cost(event, trigger, player) {
            const prompt = setColor(`〖镇武〗：是否要随机亮出牌堆中至多三张牌，然后选择「${get.poptip('firezhenwux')}」其中至多一张牌？`);
            event.result = await player.chooseBool(prompt).set("ai", () => true).forResult();
        },
        async content(event, trigger, player) {
            const cards = extGet.cardsForm('cardPile', 3, true);
            await player.showCards(cards, `${get.translation(player)}发动了〖镇武〗`, true).set("clearArena", false);
            while(true) {
                const prompt1 = setColor("〖镇武〗：请选择要使用的牌。");
                const prompt2 = setColor("〖镇武〗：请选择要获得的牌。");
                const unUseBool = cards.some(card => {
                    const bool1 = player.isHealthy() &&  player.canSaveCard(card, player) && get.name(card,player) === 'tao';
                    const bool2 = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"].includes(get.name(card,player));
                    return bool1 || bool2;
                });
                const useRresult = await player.chooseCardsToUse(cards, prompt1, 'nocount').set('ai',(card,player,targets,cards) => {
                    if(unUseBool) return false;
                    const sorted = cards.sort((a, b) => player.getUseValue(b, true, false) - player.getUseValue(a, true, false));
                    const valueCard = sorted[0];
                    if(player.getUseValue(valueCard, true, false) > 0) {
                        return card === valueCard;
                    } else {
                        return false;
                    }
                }).set("useCard", async (event2, trigger2, player2, name2) => {
                    const targets = game.players.filter(o => o !== player2 && o.isIn() && o.countGainableCards(player2, "hej"));
                    if(targets.length) {
                        const aiFunc = () => {
                            const values = [];
                            const firends = getFriends(player2, targets);
                            const enemys = getEnemies(player2, targets);
                            for(const p of firends) {
                                if(p.getbadJudgeCards().length) values.push(p);
                                if(values.length) break;
                            }
                            for(const p of firends) {
                                if(values.length) break;
                                const bool = p.getCards('e').some(card => get.name(card) === 'baiyin');
                                if(!bool) continue;
                                if(get.recoverEffect(p, player2, p) > 0) values.push(p);
                            }
                            for(const p of enemys) {
                                if(values.length) break;
                                values.push(p);
                            }
                            for(const p of firends.reverse()) {
                                if(values.length) break;
                                const bool = p.getCards('h').length > 0;
                                if(!bool) continue;
                                values.push(p);
                            }
                            return values;
                        };
                        const values = aiFunc();
                        const prompt3 = setColor("〖镇武〗：是否要获得一名其他角色区域内一张，该角色摸一张牌？");
                        const resultEd = await player2.chooseTarget(prompt3, 1, (card, player, target) => {
                            return targets.includes(target);
                        }).set('ai', (target) => {
                            return values.includes(target);
                        }).forResult();
                        if(resultEd?.bool && resultEd?.targets.length) {
                            const target = resultEd.targets[0];
                            player2.line(target, 'fire');
                            await player2.gainPlayerCard(target, "hej", true);
                            await target.draw();
                        }
                    }
                }).forResult();
                if(useRresult.bool) {
                    if (game.getGlobalHistory("everything", evt => {
                        if (evt.name != "dying") return false;
                        if (!evt.source || evt.source != player) return false;
                        const findevt = evt.getParent(event.name);
                        if(!findevt || get.itemtype(findevt) !== 'event') return false;
                        return findevt == event;
                    }).length > 0) {
                        await player.tempDisSkills(event.name,"phaseEnd");
                    }
                    break;
                } else {
                    const gainResult = await player.chooseCardButton(cards, prompt2).set("ai", button => {
                        return get.value(button.link, player);
                    }).forResult();
                    if (gainResult.bool) {
                        await player.gain(gainResult.links, "gain2");
                        break;
                    }
                }
            }
            game.broadcastAll(ui.clear);
            await get.info("firezhenwu").changeSkins(player);
        },
        ai:{
            maixie:true,
            maixie_hp:true,
            skillTagFilter: function (player, tag, arg) {

            },
            effect:{
                target: function (card, player, target) {

                },
            },
        },
        "_priority": 1314,
    },
    firezhennan: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #FF2400>镇南</font>",
        intro: {
            content: function (storage, player) {
                const nummark = player.countMark('firezhennan');
                return setColor(`〖镇南〗回合「镇南」标签牌造成伤害的点数:${nummark}点。`);
            },
            name: "<font color= #FF2400>镇南</font>",
        },
        trigger: {
			global: ["dying"],
        },
        locked:false,
        async init(player, skill) {
            if(!player.storage['firezhennan']) player.storage['firezhennan'] = false;
        },
        filter(event, player){
            return !player.storage['firezhennan'];
        },
        async cost(event, trigger, player) {
            const prompt = setColor("〖镇南〗：是否要选择一项，然后该回合结束后立即进入你的回合？");
            const lists = ['回复一点体力','摸一张牌','cancel2'];
            const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", control => {
                if(player.isHealthy()) return '摸一张牌';
                else return '回复一点体力';
            }).forResult();
            if (result.control !== 'cancel2') {
                event.result = {
                    bool: true,
                    cost_data: result.control,
                };
            }
        },
        async content(event, trigger, player) {
            player.storage['firezhennan'] = true;
            const contro = event.cost_data;
            if(contro === '摸一张牌') await player.draw();
            else await player.recover(1);
            await get.info("firezhenwu").changeSkins(player);
            player.when({ global:["phaseAfter"]}).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                await player2.removeSkill(event2.name);
                const next = player2.phase(event.name);
                event2.next.remove(next);
                trigger2.next.push(next);
            });
            player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player.storage['firezhennan'] = false;
                await player2.removeSkill(event2.name);
            });
        },
        group: ["firezhennan_gain", "firezhennan_damage","firezhennan_viewAs"],
        subSkill: {
            gain: {
                trigger: {
                    player: ["gainEnd"],
                    global: ["loseAsyncEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced: true,
                filter: function(event, player, name) {
                    const evt = event.getParent("phase");
                    if (evt && get.itemtype(evt) == 'event' && evt.name === "phase") {
                        if(!evt.skill || evt.skill !== 'firezhennan') return false;
                        const cards = event.getg(player);
                        return cards && Array.isArray(cards) && cards.length > 0;
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const cards = trigger.getg(player);
                    if (cards && cards.length > 0) {
                        player.addGaintag(cards, "firezhennan_tag");
                    }
                },
                sub: true,
                sourceSkill: "firezhennan",
                "_priority": Infinity,
            },
            damage:{
                trigger: {
                    global:["phaseBefore","phaseAfter"],
                    source: ["damageAfter"],
                    player: ["phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced: true,
                filter(event, player, name){
                    if(name === "phaseBefore" || name === "phaseAfter") {
                        return true;
                    } else if(name === "damageAfter") {
                        const evt = event.getParent("phase");
                        if (evt && get.itemtype(evt) == 'event' && evt.name === "phase") {
                            if(!evt.skill || evt.skill !== 'firezhennan') return false;
                            const card = event.card;
                            return card && card.firezhennan && event.num > 0;
                        }
                        return false;
                    } else if(name === "phaseEnd") {
                        if(event.skill && event.skill === 'firezhennan') {
                            return player.countMark('firezhennan') > 0;
                        }
                        return false;
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "phaseBefore" || name === "phaseAfter") {
                        player.clearMark("firezhennan");
                        player.removeGaintag("firezhennan_tag");
                    } else if(name === "damageAfter") {
                        player.addMark("firezhennan", trigger.num);
                    } else if(name === "phaseEnd") {
                        const nummark = player.countMark('firezhennan');
                        const setNum = Math.min(nummark, 3);
                        if(setNum > 0) {
                            player.logSkill('firezhennan');
                            await get.info("firezhenwu").changeSkins(player);
                            const num = player.maxHp - player.hp;
                            if(num === 0) {
                                await player.draw(setNum);
                            } else if(num > 0) {
                                if(setNum > num) {
                                    const drawNum = setNum - num;
                                    await player.recover(num);
                                    await player.draw(drawNum);
                                } else {
                                    await player.recover(setNum);
                                }
                            }
                        }
                    }
                },
                sub: true,
                sourceSkill: "firezhennan",
                "_priority": Infinity,
            },
            viewAs:{
                mod: {
                    targetInRange: function (card, player, target) {
                        if (card.firezhennan) return true;
                    },
                },
                enable:["chooseToUse","chooseToRespond"],
                locked: false,
                async init(player, skill) {
                    if(!player.storage['firezhennan_viewAs']) player.storage['firezhennan_viewAs'] = [];
                },
                getViewAs: function (player) {
                    const list = [];
                    const tagCards = player.getCards('h', card => card.hasGaintag('firezhennan_tag'));
                    if(!tagCards.length) return list;
                    const usedCards = player.storage['firezhennan_viewAs'] || [];
                    const damageCards = extGet.viewAsCards('firezhennan', (card)=> get.tag(card, "damage") && get.tag(card, "damage") >= 1);
                    return damageCards.filter(card => !usedCards.some(cardx => cardx.name === card.name && cardx.nature === card.nature));
                },
                filter(event, player) {
                    const evt = event.getParent("phase");
                    if(!evt || get.itemtype(evt) !== 'event' || evt.name !== "phase") return false;
                    if(!evt.skill || evt.skill !== 'firezhennan') return false;
                    /**@type {VCard []} */
                    const ViewAs = get.info('firezhennan_viewAs').getViewAs(player);
                    if(!ViewAs || !ViewAs.length) return false;
                    if(!event.filterCard || typeof event.filterCard !== 'function') return false;
                    return ViewAs.some(card => event.filterCard(card,player,event));
                },
                /**@param {Player} player @param {GameEvent} event */
                getValueButtons(player, event){
                    const result = { bool: false, buttonCards: [], chooseCards: [], order: 0};
                    /**@type {VCard []} */
                    const ViewAs = get.info('firezhennan_viewAs').getViewAs(player);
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
                    const tagCards = player.getCards('h', card => card.hasGaintag('firezhennan_tag')).filter(card =>{
                        return player.getAliveBool() ? true : !player.canSaveCard(card, player);
                    }).sort((a, b) => get.value(a, player) - get.value(b, player));
                    if(!tagCards.length) return result;
                    const valueCards = tagCards.slice(0, 1);
                    const type = event.type;
                    for(const Vcard of ViewAs) {
                        if(!filter(Vcard, player, event)) continue;
                        if(type === 'phase') {
                            const Vorder = get.order(Vcard, player);
                            if (Vorder && Vorder > 0 && player.getUseValue(Vcard,false) > 0) {
                                if(Vorder > result.order) {
                                    result.bool = true;
                                    result.buttonCards = [Vcard];
                                    result.chooseCards = valueCards;
                                    result.order = Vorder;
                                }
                            }
                        } else {
                            result.bool = true;
                            result.buttonCards = [Vcard];
                            result.chooseCards = valueCards;
                            result.order = 2;
                        }
                    }
                    return result;
                },
                chooseButton: {
                    dialog: function (event, player) {
                        const prompt = setColor("〖镇南〗请选择视为使用或打出的牌：");
                        let list = [];
                        const filter = event.filterCard;
                        /**@type {VCard []} */
                        const ViewAs = get.info('firezhennan_viewAs').getViewAs(player);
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
                        const result = get.info('firezhennan_viewAs').getValueButtons(NowPlayer,parent);
                        if(!result.bool) return false;
                        const buttonCard = result.buttonCards[0];
                        return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
                    },
                    backup: function (links, player) {
                        /**@type {VCard} */
                        const viewAs = links[0];
                        return {
                            audio: 'firezhennan',
                            popname: true,
                            filterCard: function (card, player) {
                                const tagCards = player.getCards('h', card => card.hasGaintag('firezhennan_tag'));
                                return tagCards.includes(card);
                            },
                            selectCard: 1,
                            ai1: function (card) {
                                /**@type {Player} */
                                const NowPlayer = get.player();
                                const result = get.info('firezhennan_viewAs').getValueButtons(NowPlayer,get.event());
                                if(!result.bool) return 0;
                                const chooseCards = result.chooseCards;
                                if(chooseCards.includes(card)) return 1;
                                else return 0;
                            },
                            position: "h",
                            viewAs: function (cards, player) {
                                return viewAs;
                            },
                            precontent: async function (event, trigger, player) {
                                const result = event.result;
                                if(result.bool) {
                                    await get.info("firezhenwu").changeSkins(player);
                                    const card = result.card;
                                    if(!player.storage['firezhennan_viewAs'].some(cardx => get.name(cardx,player) === get.name(card,player) && get.nature(cardx,player) === get.nature(card,player))) {
                                        player.storage['firezhennan_viewAs'].push(card);
                                    }
                                    player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                                        return true;
                                    }).step(async (event2, trigger2, player2) => {
                                        player2.storage['firezhennan_viewAs'] = []
                                        await player2.removeSkill(event2.name);
                                    });
                                }
                            },
                        };
                    },
                },
                promptfunc: function (event, player) {
                    return setColor('可将「镇南」牌当作任意伤害牌使用或打出(每种牌名限一次，无距离限制且无视防具)。');
                },
                hiddenCard: function (player, name) {
                    const event = get.event();
                    const evt = event.getParent("phase");
                    if(!evt || get.itemtype(evt) !== 'event' || evt.name !== "phase") return false;
                    if(!evt.skill || evt.skill !== 'firezhennan') return false;
                    const ViewAs = get.info('firezhennan_viewAs').getViewAs(player);
                    if(!ViewAs || !ViewAs.length) return false;
                    for(const card of ViewAs) {
                        if(card.name === name) return true;
                    }
                    return false;
                },
                ai:{
                    unequip: true,
                    skillTagFilter: function (player, tag, arg) {
                        if (tag == 'unequip') {
                            const cardKey = arg?.card?.firezhennan;
                            if (cardKey) return true;
                        }
                        return false;
                    },
                    order: function (item, player) {
                        /**@type {Player} */
                        let NowPlayer = get.player();
                        if(player && get.itemtype(player) === 'player') NowPlayer = player;
                        let order = 0;
                        const result = get.info('firezhennan_viewAs').getValueButtons(NowPlayer,get.event());
                        if(result.bool) {
                            order = result.order * 1.125;
                        }
                        return order;
                    },
                    result: {
                        player: function (player, target, card) {
                            return get.order("firezhennan_viewAs",player);
                        },
                    },
                },
            },
        },
        "_priority": 0,
    },
    firefangzong: {
        mod:{
            maxHandcard:function(player, num) {
                return num + 2;
            },
            globalFrom:function(from, to, distance) {
                return distance - 1;
            },
        },
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["phaseDrawBegin"]
        },
        priority: Infinity,
        forced:true,
        filter: function (event, player) {
            return !event.numFixed;
        },
        async content(event, trigger, player) {
            trigger.num = 3;
        },
    },
    //关银屏
    firexuehen:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable:"phaseUse",
        usable:1,
        filter:function (event, player) {
            const shuPlayers = game.players.filter(o => o.group =='shu');
            return player.getCards('he').length > 0 && shuPlayers.length > 0;
        },
        filterTarget:function (card, player, target) {
            return target != player;
        },
        selectTarget:function () {
            const shuPlayers = game.players.filter(o => o.group =='shu');
            return [1, Math.max(1, shuPlayers.length)];
        },
        position:"he",
        filterCard: function(card, player, event) {
            return player.getCards('he').includes(card);
        },
        ai1:function (card){
            /**@type {Player} */
            const player = get.owner(card);
            const alltargets = game.players.filter(Boolean);
            const findValueTargets = alltargets.filter(o => {
                return get.damageEffect(o, player, player, "fire") > 0;
            });
            if(!findValueTargets.length) return 0;//前置条件一；
            const filterBool = () => {
                /**@param {Player} target @returns {number}*/
                const getUseFengming = (target) => {
                    let num = 0;
                    if(!target.firefengming) return num;
                    const isPhase = _status.currentPhase === target;
                    return isPhase? target.firefengming.inPhase : target.firefengming.outPhase;
                };
                if(player.hasSkill("firefengming")) {
                    return getUseFengming(player) > 0;
                } else {
                    let damage = 1;
                    if(player.hasSkillTag("nofire") || player.hasSkillTag("nodamage")) {
                        damage = 0;
                    } else {
                        if (player.getEquip("tengjia")) damage = 2;
                    }
                    const canSaveCards = player.getCards('hes').filter(card => player.canSaveCard(card, player));
                    return player.hp + canSaveCards.length - damage > 0;
                }
            };//前置条件二；
            if(!filterBool()) return 0;
            const islinked = alltargets.filter(o => get.attitude(player, o) >= 2 && o.isLinked());
            const getSavefriends = [];//站在玩家自身角度需要模拟救的友方角色
            for (const f of islinked) {
                if(f.hasSkillTag("nofire") || f.hasSkillTag("nodamage")) continue;
                let damage = 1;
                if (f.getEquip("tengjia")) damage = 2;
                if(f.hp - damage > 0) continue;
                getSavefriends.push(f);
            }
            const canSaveCards = player.getCards('hes').filter(card => getSavefriends.every(f => player.canSaveCard(card, f)));
            if(canSaveCards.length > getSavefriends.length) {
                const cards = player.getCards('he').sort((a, b) => get.value(a, player) - get.value(b, player));
                const valueCards = cards.slice(0, 1);
                if(valueCards.includes(card) && get.value(card, player) < compareValue(player, "wuzhong")) return 1;
                else return 0;
            } else {
                return 0;
            }
        },
        ai2:function (target, targets){
            if(ui.selected.cards.length) {
                const player = get.player();
                const shuPlayers = game.players.filter(o => o.group =='shu');
                const chooseNum = Math.max(1, shuPlayers.length);
                const alltargets = game.players.filter(Boolean);
                const findValueTargets = alltargets.filter(o => {
                    return get.damageEffect(o, player, player, "fire") > 0;
                }).sort((a, b) => {
                    if(get.attitude(player, a) != get.attitude(player, b)) return get.attitude(player, a) - get.attitude(player, b);
                    if(b.hp != a.hp) return a.hp - b.hp;
                    if(b.getCards("hs").length != a.getCards("hs").length) return a.getCards("hs").length - b.getCards("hs").length;
                    return a.getCards("e").length - b.getCards("e").length;
                }).slice(0, chooseNum);
                if(findValueTargets.includes(target)) return 1;
                else return 0;
            }
            return 0;
        },
        multitarget:true,
        multiline:true,
        line:"fire",
        async content(event, trigger, player) {
            await player.link(true);
            for (const target of event.targets) {
                if (!target.isLinked()) await target.link(true);
            }
            /**  @type {Player[]} */
            const linkedTargets = game.players.filter(o => o.isLinked()).sortBySeat(player);
            const damageBeforehpMap = {};
            for (const target of linkedTargets) {
                const id = target.playerid;
                if (!damageBeforehpMap[id]) damageBeforehpMap[id] = 0;
                damageBeforehpMap[id] = target.hp;
            }
            await delay(500);
            await player.damage(1, "fire", event.cards, "nosource").set("firexuehen", true);
            const evts = game.getGlobalHistory("everything", evt => {
                if (!evt.name || evt.name !== "damage") return false;
                if (!evt.hasNature("fire") || evt.source) return false;
                if (!evt.cards || !event.cards) return false;
                if (evt.cards.length !== event.cards.length) return false;
                return evt.cards.every((card, index) => card === event.cards[index]);
            });
            if (evts.length > 0) {
                const damageAfterhpMap = {};
                for (const evt of evts) {
                    /**  @type {Player} */
                    const target = evt.player;
                    const bool = game.players.includes(target) || target.isAlive();
                    if(!bool) continue;
                    const id = target.playerid;
                    if (!damageAfterhpMap[id]) damageAfterhpMap[id] = 0;
                    damageAfterhpMap[id] += target.hp;
                }
                for(const id in damageAfterhpMap) {
                    for(const id2 in damageBeforehpMap) {
                        if(id == id2) {
                            /**  @type {Player} */
                            const target = game.players.find(o => o.playerid == id);
                            const beforeHp = damageBeforehpMap[id];
                            const afterHp = damageAfterhpMap[id];
                            if(beforeHp !== afterHp) {
                                if(target === player) await target.draw(Object.keys(damageAfterhpMap).length);
                                else await target.draw(1);
                            }
                        }
                    }
                }
            }
        },
        ai:{
            expose:0.5,
            threaten: 3,
            fireAttack:true,
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = get.player();
                return compareOrder(NowPlayer, "wuzhong") * 0.95;
            },
            result:{
                player: 1,
            },
        },
        "_priority":0,
    },
    firehuxiao:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue: function(player, card, num) {
                if (get.name(card, player) === "tengja" || get.name(card, player) === "rewrite_tengjia") {

                } else {
                    const cards = player.getCards('he').filter(card => get.suit(card) == 'heart');
                    if(!cards.includes(card)) return num;
                    const Vcard = {name: "sha", nature: "fire", isCard: true, firehuxiao: true};
                    return get.name(card, player) === "sha" ? num : Math.max(num, compareValue(player, Vcard));
                }
            },
            aiUseful: function(player, card, num) {
                if (get.name(card, player) === "tengja" || get.name(card, player) === "rewrite_tengjia") {

                } else {
                    const cards = player.getCards('he').filter(card => get.suit(card) == 'heart');
                    if(!cards.includes(card)) return num;
                    const Vcard = {name: "sha", nature: "fire", isCard: true, firehuxiao: true};
                    return get.name(card, player) === "sha" ? num : Math.max(num, compareUseful(player, Vcard));
                }
            },
            aiOrder:function (player, card, num) {
                if(card && card.name ==='sha') return card?.firehuxiao ? num * 0.95 : num;
                else return num;
            },
            cardUsable: function(card,player,num){
                if(card.firehuxiao) return Infinity;
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        filter(event, player, name) {
            return player.getCards('he').filter(card => get.suit(card) == 'heart').length > 0;
        },
        filterCard: function (card, player, event) {
            return player.getCards('he').filter(o => get.suit(card) == 'heart').includes(card);
        },
        position: "hes",
        selectCard: 1,
        viewAs: function (cards, player) {
            if (cards.length) {
                return {name: 'sha', nature: 'fire', isCard: true, firehuxiao: true};
            }
            return null;
        },
        check: function (card) {
            /**@type {Player} */
            const NowPlayer = get.player();
            const cards = NowPlayer.getCards('he').filter(card => get.suit(card) == 'heart').sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
            const valueCards = cards.slice(0, 1);
            if(valueCards.includes(card) && get.value(card, NowPlayer) < compareValue(NowPlayer, "tao")) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const evt = _status.event;
            evt.getParent().addCount = false; //取消次数限制，不计入次数！
            await player.draw(1);
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            return setColor("是否将一张红桃牌当作「火杀」使用或打出(无次数限制)，并摸一张牌？");
        },
        hiddenCard: function (player, name) {
            if (name == "sha") return player.getCards('he').filter(card => get.suit(card) == 'heart').length > 0;
            else return false;
        },
        ai:{
            respondSha: true,
            skillTagFilter: function(player, tag) {
                switch(tag) {
                    case "respondSha": 
                        return player.getCards('he').filter(card => get.suit(card) == 'heart').length > 0;
                    default: 
                        return false;
                }
            },
            order: function (item, player) {
                const Vcard = {name: "sha", nature: "fire", isCard: true, firehuxiao: true};
                return compareOrder(get.player(),Vcard);
            },
        },
        group:['firehuxiao_damage'],
        subSkill:{
            damage:{
                trigger:{
                    global:["dying"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter:function (event, player, name) {
                    const reason = event.reason;
                    return reason && reason.card && reason.card?.firehuxiao;
                },
                async content(event, trigger, player) {
                    await player.loseHp();
                    await player.tempDisSkills('firehuxiao');
                    await player.addTempSkill('fire_hz');
                },
                sub: true,
                sourceSkill: "firehuxiao",
                "_priority": Infinity,
            }
        },
        "_priority":0,
    },
    firefengming:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext:"<font color= #FF2400>凤鸣</font>",
        intro: {
            name:"<font color= #FF2400>凤鸣</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                if(player.firefengming) {
                    const isPhase = _status.currentPhase === player;
                    const number = isPhase ? player.firefengming.inPhase : player.firefengming.outPhase;
                    dialog.addText("凤鸣可用次数：" + number + "次。");
                } else {
                    dialog.addText("无法使用本技能。");
                }
            },
            markcount:function(storage, player) {
                if(player.firefengming) {
                    const isPhase = _status.currentPhase === player;
                    const number = isPhase ? player.firefengming.inPhase : player.firefengming.outPhase;
                    return number;
                } else {
                    return 0;
                }
            },
        },
        trigger:{
            player:["dying"],
        },
        locked:false,
        async init(player,skill){
            if (!player.firefengming) player.firefengming = {inPhase : 2, outPhase : 1};
            player.markSkill(skill);
        },
        async onremove(player, skill) {
            delete player.firefengming;
            player.unmarkSkill(skill);
        },
        filter:function (event, player, name) {
            if(!player.firefengming) return false;
            const shuPlayers = game.players.filter(o => o.group =='shu');
            const pDhp = player.getDamagedHp();
            if(pDhp + shuPlayers.length === 0 || player.getCardsform_new().length === 0) return false;
            const isPhase = _status.currentPhase === player;
            return isPhase? player.firefengming.inPhase > 0 : player.firefengming.outPhase > 0;
        },
        async cost(event, trigger, player) {
            const shuPlayers = game.players.filter(o => o.group =='shu');
            const pDhp = player.getDamagedHp();
            const allPileCards = player.getCardsform_new();
            const num = Math.min(pDhp + shuPlayers.length, allPileCards.length);
            const prompt = setColor('〖凤鸣〗：是否将手牌调整为不同点数的至多'+get.cnNumber(num)+'张牌，然后可弃置区域内至多三张牌：若总类别存在「三种丨两种」均不同，你将体力值「调整至一点丨回复一点」？');
            event.result = await player.chooseBool(prompt).set('ai', function() {
                const canSaveCards = player.getCards('hes').filter(card => player.canSaveCard(card, player));
                const cardsJ = player.getCards('j').filter(c => {
                    const name = get.name(c,player) , nature = get.nature(c,player);
                    const Vcard = {name: name, nature: nature, isCard: true};
                    return get.effect(player, Vcard, player, player) < 0;
                });
                return player.hp + canSaveCards.length <= 0 || player.getCards('h').length <= num || cardsJ.length > 0;
            }).forResult();
        },
        async content(event, trigger, player) {
            const shuPlayers = game.players.filter(o => o.group =='shu');
            const pDhp = player.getDamagedHp();
            const allPileCards = player.getCardsform_new();
            const num = Math.min(pDhp + shuPlayers.length, allPileCards.length, 5);
            await get.info("yj_guiyuan").changeCards(player,num);
            const cards = player.getCards('hej');
            if (cards.length) {
                const chooseNum = Math.min(3,cards.length);
                const cardsJ = cards.filter(c => {
                    const name = get.name(c,player) , nature = get.nature(c,player);
                    const Vcard = {name: name, nature: nature, isCard: true};
                    return player.getCards("j").includes(c) && get.effect(player, Vcard, player, player) < 0;
                });
                /**@param {Card[]} cards*/
                const findValueCards = (cards, num) => {
                    const selectedCards = [],selectedtypes = new Set();
                    if(cardsJ.length > 0) {
                        const sortedCardsJ = cardsJ.sort((a, b) => {
                            const namea = get.name(a,player) , naturea = get.nature(a,player);
                            const nameb = get.name(b,player) , natureb = get.nature(b,player);
                            const Vcarda = {name: namea, nature: naturea, isCard: true};
                            const Vcardb = {name: nameb, nature: natureb, isCard: true};
                            return get.effect(player, Vcarda, player, player) - get.effect(player, Vcardb, player, player);
                        });
                        for (let i = 0; i < sortedCardsJ.length; i++) {
                            const card = sortedCardsJ[i];
                            const type = get.type(card, player);
                            if (!selectedtypes.has(type)) {
                                selectedtypes.add(type);
                                selectedCards.push(card);
                            }
                            if (selectedCards.length >= num) break;
                        }
                    }
                    if (selectedCards.length < num) {
                        const sortedCards = cards.sort((a, b) => get.value(a, player) - get.value(b, player));
                        for (let i = 0; i < sortedCards.length; i++) {
                            const card = sortedCards[i];
                            const type = get.type(card, player);
                            if (!selectedtypes.has(type)) {
                                selectedtypes.add(type);
                                selectedCards.push(card);
                            }
                            if (selectedCards.length >= num) break;
                        }
                    }
                    return selectedCards;
                };
                const getValueCards = () => {
                    const types = [], values = [];
                    const canSaveCards = player.getCards('hes').filter(card => player.canSaveCard(card, player));
                    if(player.hp + canSaveCards.length > 0) {
                        const selectedCards = cardsJ.slice(0, chooseNum)
                        values.push(...selectedCards);
                    } else {
                        for (const card of cards) {
                            const type = get.type(card);
                            if (!types.includes(type)) types.push(type);
                        };
                        if (types.length <= 1) {
                            const selectedCards = cardsJ.slice(0, chooseNum)
                            values.push(...selectedCards);
                        } else {
                            const bool = player.hp + canSaveCards.length + 1 > 0;
                            const otherCards1 = cards.filter(card => !canSaveCards.includes(card) && !cardsJ.includes(card));
                            const otherCards2 = cards.filter(card => !cardsJ.includes(card));
                            if(bool) {
                                const findValues = findValueCards(otherCards1, 2);
                                if(findValues.length >= 2) {
                                    values.push(...findValues);
                                } else {
                                    const findValues = findValueCards(otherCards2, 2);
                                    if(findValues.length >= 2) {
                                        values.push(...findValues);
                                    }
                                }
                            } else {
                                const findValues = findValueCards(otherCards1, 3);
                                if(findValues.length >= 3) {
                                    values.push(...findValues);
                                } else {
                                    const findValues = findValueCards(otherCards2, 3);
                                    if(findValues.length >= 3) {
                                        values.push(...findValues);
                                    }
                                }
                            }
                        }
                    }
                    return values;
                };
                const prompt = setColor('〖凤鸣〗：是否弃置区域内至多三张牌：若总类别存在「三种丨两种」均不同，你将体力值「调整至一点丨回复一点」？');
                const chooseButton = await player.chooseCardButton(cards, prompt, [1, chooseNum]).set("filterButton", (button) => {
                    return true;
                }).set("ai", (button) => {
                    if(getValueCards().includes(button.link)) return 1;
                    else return 0;
                }).forResult();
                if (chooseButton.bool) {
                    await player.discard(chooseButton.links);
                    let types = new Set();
                    chooseButton.links.forEach(card => types.add(get.type(card,player)));
                    if (types.size === 2) {
                        player.recover();
                    } else if (types.size === 3) {
                        player.recover(1 - player.hp);
                    }
                }
            }
            const isPhase = _status.currentPhase === player;
            if (isPhase) {
                player.firefengming.inPhase--;
            } else {
                player.firefengming.outPhase--;
            }
            player.markSkill("firefengming");
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                if (!player2.firefengming) player2.firefengming = {inPhase : 2, outPhase : 1};
                player2.firefengming.inPhase = 2;
                player2.firefengming.outPhase = 1;
                player2.markSkill("firefengming");
                await player2.removeSkill(event2.name);
            });
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            threaten: 1.5,
            skillTagFilter: function (player, tag, arg) {
                /**@param {Player} target @returns {number}*/
                const getUseFengming = (target) => {
                    let num = 0;
                    if(!target.firefengming) return num;
                    const isPhase = _status.currentPhase === target;
                    return isPhase? target.firefengming.inPhase : target.firefengming.outPhase;
                };
                switch (tag) {
                    case "maixie": 
                    case "maixie_hp": 
                        return getUseFengming(player) > 0;
                    default: return false;
                }
            },
            effect:{
                target:function (card, player, target) {
                    /**@param {Player} target @returns {number}*/
                    const getUseFengming = (target) => {
                        let num = 0;
                        if(!target.firefengming) return num;
                        const isPhase = _status.currentPhase === target;
                        return isPhase? target.firefengming.inPhase : target.firefengming.outPhase;
                    };
                    if(get.name(card, player) === "tiesuo" && getUseFengming(target) > 0 && !target.isLinked() && get.skillCount('firexuehen', target) > 0) {
                        return [1, 0.5];
                    } else if(getUseFengming(target) > 0 && (get.tag(card, "fireDamage") || get.tag(card, "thunderDamage") || get.tag(card, "iceDamage"))) {
                        const alltargets = game.players.filter(o => o != target);
                        const friends = alltargets.filter(o => get.attitude(target, o) >= 2);
                        const enemies = alltargets.filter(o => !friends.includes(o));
                        const EhasLink = enemies.some(enemy => enemy.isLinked());
                        const FeveryisUnLink = friends.every(friend => !friend.isLinked());
                        if(target.isLinked() && EhasLink && FeveryisUnLink) {
                            return [1, 10];
                        }
                    }
                },
            },
        },
        "_priority":0,
    },
    //张星彩
    fireshenxian:{
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #FF2400>甚贤</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #FF2400>甚贤</font>",
        },
        trigger:{
            global:["useCard", "roundStart"],
        },
        filter:function(event, player, name) {
            if (name == 'useCard') {
                if (event.player == player) return false;
                if (!event.targets|| event.targets.length === 0) return false;
                if (!event.targets.includes(player)) return false;
                if (player.getStorage('fireshenxian').includes(event.player)) return false;
                return true;
            } else if (name == "roundStart") {
                player.removeStorage('fireshenxian');
                player.unmarkSkill('fireshenxian');
                return;
            }
        },
        locked:true,
        direct:true,
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'useCard') {
                const cards = await player.gainCardsSuitsAndNumbers(3);
                if (cards && cards.length > 0) {
                    player.logSkill(event.name);
                    if (!player.getStorage('fireshenxian').includes(trigger.player)) {
                        player.markAuto('fireshenxian', [trigger.player]);
                    }
                }
            }
        },
        ai:{
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    if (!player.getStorage('fireshenxian').includes(target)) return 3;
                    else return 1;
                } else return 0.5;
            },
        },
        "_priority":1314,
    },
    fireqiangwu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #FF2400>哀</font>",
        onremove:function(player, skill) {
            const cards = player.getExpansions(skill);
            if (cards.length) player.loseToDiscardpile(cards);
        },
        intro:{
            content:"expansion",
            markcount:"expansion",
            name:"<font color= #FF2400>哀</font>",
        },
        mod:{
            targetInRange:function(card, player, target){
                if(card.fireqiangwu) return true;
            },
        },
        enable: ["chooseToUse", "chooseToRespond"],
        prompt:"你可以将两张与「哀」花色不同且花色不同的手牌，当「雷杀」使用或打出(无距离限制)，并摸一张牌！",
        async init(player, skill) {
            if(!player.fireqiangwu_suit) player.fireqiangwu_suit = undefined;
            if(!player.checkQiangWu) player.checkQiangWu = function(type = 'filter') {
                const hscards = player.getCards('hs');
                const excards = player.getExpansions('fireqiangwu');
                const suit = player.fireqiangwu_suit;
                if (type === 'filter') {
                    if (!excards || excards.length === 0) return false;
                    if (!hscards || hscards.length < 2) return false;
                    if (!suit || typeof suit !== "string") return false;
                    const othersuits = hscards.filter(card => get.suit(card) !== suit);
                    const suits = new Set();
                    for (let card of othersuits) {
                        const suit = get.suit(card, player);
                        if(suit){
                            suits.add(suit);
                            if (suits.size >= 2) return true;
                        }
                    }
                    return false;
                } else if (string === 'cards') {
                    const sameSuit = {"club": [], "spade": [], "diamond": [], "heart": []};
                    sameSuit.club = hscards.filter(card => get.suit(card) === "club").sort((a,b) => get.value(a,player) - get.value(b,player));
                    sameSuit.spade = hscards.filter(card => get.suit(card) === "spade").sort((a,b) => get.value(a,player) - get.value(b,player));
                    sameSuit.diamond = hscards.filter(card => get.suit(card) === "diamond").sort((a,b) => get.value(a,player) - get.value(b,player));
                    sameSuit.heart = hscards.filter(card => get.suit(card) === "heart").sort((a,b) => get.value(a,player) - get.value(b,player));
                    if(sameSuit[suit]) sameSuit[suit] = [];
                    return sameSuit;
                } else {
                    return false;
                }
            }
        },
        filter:function(event, player) {
            return player.checkQiangWu();
        },
        locked:false,
        unique:true,
        filterCard:function(card, player, event) {
            const suit = player.fireqiangwu_suit;
            if (!suit || typeof suit !== "string") return false;
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const Vcard = { name: "sha", nature: "thunder", isCard: true, fireqiangwu: true };
            if (filter(get.autoViewAs(Vcard, "unsure"), player, event)) {
                const selectedCards = ui.selected.cards;
                const suitcard = get.suit(card, player);
                const selectedSuits = selectedCards.map(c => get.suit(c, player));
                return suitcard !== suit && !selectedSuits.includes(suitcard); 
            }
            return false;
        },
        viewAs: function (cards, player) {
            return { name: "sha", nature: "thunder", isCard: true, fireqiangwu: true };
        },
        selectCard:2,
        position:"hs",
        complexCard: true,
        check:function(card) {
            const player = get.owner(card);
            const Vcard = { name: "sha", nature: "thunder", isCard: true };
            if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0) {
                let getValuecards = [];
                let diffSuit = [];
                const sortedCards = player.getCards('hs').sort((a, b) => get.value(a, player) - get.value(b, player));
                for (let i = 0; i < sortedCards.length; i++) {
                    const suit = get.suit(sortedCards[i], player);
                    if (suit && !diffSuit.includes(suit)) {
                        diffSuit.push(suit);
                        getValuecards.push(sortedCards[i]);
                    }
                }
                if (getValuecards.length >= 2 && get.value(getValuecards[0], player) < compareValue(player, "tao") && get.value(getValuecards[1], player) < compareValue(player, "tao")) {
                    if (getValuecards.includes(card)) return 1;
                    else return 0;
                }
            }
            return 0;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                const VCard = result.card;
                const suit = player.fireqiangwu_suit;
                if (VCard) {
                    await player.specifyCards(suit);
                }
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        hiddenCard: function (player, name) {
            if (name == 'sha') return player.checkQiangWu();
            return false;
        },
        ai:{
            respondSha:true,
            threaten: 1.5,
            skillTagFilter:function (player, tag) {
                if (tag === "respondSha") return player.checkQiangWu();
            },
            order:function (item, player) {
                return compareValue(get.player(), { name: "sha", nature: "thunder", isCard: true, fireqiangwu: true }) + 0.15;
            },
        },
        group:['fireqiangwu_judge'],
        subSkill:{
            judge:{
                audio: "fireqiangwu",
                trigger:{
                    player:["phaseUseBefore", "phaseUseAfter"],
                    global:["dying"],
                },
                locked:false,
                filter:function (event, player, name) {
                    if(name == 'phaseUseBefore') {
                        return true;
                    } else if(name == 'phaseUseAfter') {
                        return player.getExpansions('fireqiangwu').length > 0;
                    } else if(name == 'dying') {
                        const reason = event.reason;
                        return reason && reason.card && reason.card?.fireqiangwu;
                    }
                },
                async cost(event, trigger, player) {
                    const Time = event.triggername;
                    if(Time == 'phaseUseBefore') {
                        const prompt = setColor('〖枪舞〗：是否要进行一次判定，并将此判定牌暂时于此阶段置于武将牌上称为「哀」？');
                        const result = await player.chooseBool(prompt).set('ai', () => {
                            return true;
                        }).forResult();
                        if (result.bool) {
                            const judgeResult = await player.judge('fireqiangwu', function (card) {
                                const suitValues = { 'spade': -1, 'heart': 2, 'club': -2, 'diamond': 1 };
                                return suitValues[get.suit(card)];
                            }).forResult();
                            if (judgeResult?.card && get.suit(judgeResult?.card)) {
                                event.result = {
                                    bool: true,
                                    targets: [player],//log日志
                                    cost_data: judgeResult.card,
                                }
                            }
                        }
                    } else if(Time == 'phaseUseAfter') {
                        await player.discard(player.getExpansions('fireqiangwu'));
                    } else if(Time == 'dying') {
                        if(player.getExpansions('fireqiangwu').length > 0) {
                            await player.discard(player.getExpansions('fireqiangwu'));
                        }
                        const otherPlayers = game.filterPlayer(o => o != player && o.hasSkill('fireqiangwu_suit',null,null,false));
                        if (otherPlayers.length) {
                            player.line(otherPlayers, 'thunder');
                            for (const target of otherPlayers) {
                                target.removeSkill('fireqiangwu_suit');
                            }
                        }
                        player.tempDisSkills('fireqiangwu', { player: 'phaseUseAfter' });
                        player.addTempSkill('fire_hz', { player: 'phaseUseAfter' });
                    }
                },
                async content(event, trigger, player) {
                    const card = event.cost_data;
                    if (card) {
                        player.fireqiangwu_suit = card.suit;
                        await player.addToExpansion([card], 'giveAuto', player).set('gaintag',['fireqiangwu']);
                        const otherPlayers = game.filterPlayer(o => o != player);
                        if (otherPlayers.length) {
                            player.line(otherPlayers, 'fire');
                            for (const target of otherPlayers) {
                                if (!target.fireqiangwu_suit) target.fireqiangwu_suit = undefined;
                                target.fireqiangwu_suit = card.suit;
                                if(!target.hasSkill('fireqiangwu_suit',null,null,false)) target.addTempSkill('fireqiangwu_suit');
                                target.markSkill('fireqiangwu_suit');
                            }
                        }
                    }
                },
                sub: true,
                unique: true,
                sourceSkill: "fireqiangwu",
                "_priority": 1314,
            },
            suit:{
                marktext:"<font color= #FF2400>敬</font>",
                intro:{
                    content: function (storage, player) {
                        const suit = player.fireqiangwu_suit;
                        let TXT = "不能使用或打出的花色为：";
                        if (suit && typeof suit === "string") {
                            const fanyi = get.translation(suit);
                            TXT += fanyi;
                        } else {
                            TXT += "无";
                        }
                        return TXT;
                    },
                    onunmark: true,
                    name: "<font color= #FF2400>敬</font>",
                },
                mod:{
                    cardEnabled:function(card, player) {
                        const suit = player.fireqiangwu_suit;
                        const suitcard = get.suit(card, player);
                        if (suit && typeof suit === "string") {
                            if (suitcard === suit) return false;
                        }
                    },
                    cardRespondable:function(card, player) {
                        const suit = player.fireqiangwu_suit;
                        const suitcard = get.suit(card, player);
                        if (suit && typeof suit === "string") {
                            if (suitcard === suit) return false;
                        }
                    },
                    cardSavable:function(card, player) {
                        const suit = player.fireqiangwu_suit;
                        const suitcard = get.suit(card, player);
                        if (suit && typeof suit === "string") {
                            if (suitcard === suit) return false;
                        }
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "fireqiangwu",
                "_priority": Infinity,
            },
        },
        "_priority": 1314,
    },
    fireyuzhui:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        shaRelated:true,
        trigger:{
            source:["damageAfter"],
            player:["phaseEnd"],
        },
        filter:function(event, player, name) {
            if(name == 'damageAfter') {
                const cards = player.getExpansions('fireqiangwu');
                if (!cards || cards.length === 0) return false;
                const key1 = event.card && event.card.name === 'sha';
                const key2 = event.num && event.num > 0;
                return key1 && key2 && player.countCards('he') > 0;
            } else if(name == 'phaseEnd') {
                return player.getHistory('sourceDamage').length > 1
            }
        },
        locked:false,
        async cost(event, trigger, player) {
            const Time = event.triggername;
            if(Time == 'damageAfter') {
                const prompt = setColor('〖玉追〗：是否要弃置一张牌？若如此做：①重置杀的使用次数；②若此牌与「哀」花色相同时，随机获得一张非「哀」花色牌。');
                const result = await player.chooseCard(prompt, 'he', 1).set("ai", function(card) {
                    const cards = player.getExpansions('fireqiangwu');
                    if (!cards || cards.length === 0) return 0;
                    const suit = player.fireqiangwu_suit;
                    if(suit && typeof suit === "string") {
                        const suitcard = get.suit(card, player);
                        const value = get.value(card, player);
                        if(suitcard === suit && value < compareValue(player, "tao")) {
                            return 1;
                        } else if(value < compareValue(player, "tao")) {
                            return 1;
                        } else {
                            return 0;
                        }
                    } else {
                        return 0;
                    }
                }).forResult();
                if (result.bool) {
                    event.result = {
                        bool: true,
                        targets: [player],//log日志
                        cost_data: {
                            cards: result.cards,
                            damage: 0,
                        },
                    }
                }
            } else if(Time == 'phaseEnd' && player.getHistory('sourceDamage').length > 1) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                    cost_data: {
                        cards: [],
                        damage: player.getHistory('sourceDamage').length,
                    },
                }
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data?.cards;
            const damage = event.cost_data?.damage;
            if (cards && cards.length) {
                await player.discard(cards);
                if (trigger.addCount !== false) {
                    trigger.addCount = false;
                    trigger.source.getStat().card.sha = 0;
                }
                const setsuitslist = ["spade", "heart", "diamond", "club"];
                const suit = player.fireqiangwu_suit;
                if (!suit && typeof suit !== "string") return;
                const newsuits = setsuitslist.filter(o => o !== suit);
                const suitcard = get.suit(cards[0], player);
                if (suitcard && suitcard === suit) {
                    const newsuit = newsuits[Math.floor(Math.random() * newsuits.length)];
                    await player.specifyCards(newsuit);
                }
            }
            if (damage && damage > 0) {
                lib.translate['fireshenxian_fireyuzhuiAfter'] = "甚贤";
                const next = game.createEvent('fireshenxian_fireyuzhuiAfter');
                next.num = player.getHistory('sourceDamage').length;
                next.player = player;
                next.setContent(async function (event, trigger, player) {
                    const num = event.num;
                    if (num > 0) {  
                        await player.recover(num);
                    }
                    const cards = await player.gainCardsSuitsAndNumbers(3);
                    if (cards && cards.length > 0) {
                        player.logSkill('fireshenxian');
                        if (!player.getStorage('fireshenxian').includes(player)) {
                            player.markAuto('fireshenxian', [player]);
                        }
                    }
                });
                await next;
            }
        },
        "_priority":0,
    },
    //赵襄
    firefengpo:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #FF2400>凤魄</font>",
        intro:{
            content:function(storage, player) {
                const nummark = player.countMark('firefengpo');
                return '「凤魄」标记数量为' + nummark;
            },
            name:"<font color= #FF2400>凤魄</font>",
        },
        mod: {
            aiValue: function(player, card, num) {
                const marks = player.countMark('firefengpo');
                if (!marks || marks <= 0) return num;
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                /**@type {VCard[]} */
                const ViewAs = get.info("firefengpo").getViewAs();
                for(const Vcard of ViewAs) {
                    const suit = Vcard.suitInMap, name = Vcard.name, nature = Vcard.nature;
                    const hasSuits = allCards.filter(card => get.suit(card,player) === suit);
                    if(!hasSuits.length) continue;
                    const bool = (name === "sha" || name === "TAF_huoshan");
                    const filterCards = hasSuits.filter(card => {
                        const namex = get.name(card, player);
                        const naturex = get.nature(card, player);
                        if(bool) {
                            return namex !== name && naturex !== nature;
                        } else {
                            return namex !== name;
                        }
                    });
                    if(filterCards.includes(card)) {
                        const getValue = compareValue(player,name);
                        const result = Math.max(num, getValue);
                        return result;
                    }
                }
                return num;
            },
            aiUseful: function(player, card, num) {
                const marks = player.countMark('firefengpo');
                if (!marks || marks <= 0) return num;
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                /**@type {VCard[]} */
                const ViewAs = get.info("firefengpo").getViewAs();
                for(const Vcard of ViewAs) {
                    const suit = Vcard.suitInMap, name = Vcard.name, nature = Vcard.nature;
                    const hasSuits = allCards.filter(card => get.suit(card,player) === suit);
                    if(!hasSuits.length) continue;
                    const bool = (name === "sha" || name === "TAF_huoshan");
                    const filterCards = hasSuits.filter(card => {
                        const namex = get.name(card, player);
                        const naturex = get.nature(card, player);
                        if(bool) {
                            return namex !== name && naturex !== nature;
                        } else {
                            return namex !== name;
                        }
                    });
                    if(filterCards.includes(card)) {
                        const getUseful = compareUseful(player,name);
                        const result = Math.max(num, getUseful);
                        return result;
                    }
                }
                return num;
            },
        },
        enable: ["chooseToUse", "chooseToRespond"],
        locked: false,
        prompt: 龙魂,
        getViewAs: function(){
            const ViewAs = [];
            const suitMap = { sha: "diamond", TAF_huoshan: "club", tao: "heart", wuxie: "spade" };
            const natureMap = { sha: "fire", TAF_huoshan: "fire", tao: "", wuxie: "" };
            const names = Object.keys(suitMap);
            for(const name of names) {
                const card = {
                    name: name,
                    nature: natureMap[name],
                    suitInMap: suitMap[name],
                    isCard: true,
                    firefengpo: true,
                };
                const Vcard = get.autoViewAs(card, "unsure");
                ViewAs.push(Vcard);
            }
            return ViewAs;
        },
        filter: function(event, player) {
            const marks = player.countMark('firefengpo');
            if (!marks || marks <= 0) return false;
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("firefengpo").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                const hasSuits = player.getCards("hes").filter(card => get.suit(card,player) === suit);
                if(filter(Vcard, player, event) && hasSuits.length > 0) return true;
            }
            return false
        },
        filterCard: function (card, player, event) {
            const marks = player.countMark('firefengpo');
            if (!marks || marks <= 0) return false;
            if (ui.selected.cards.length) return get.suit(card, player) == get.suit(ui.selected.cards[0], player);
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("firefengpo").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                if(filter(Vcard, player, event) && get.suit(card, player) === suit) return true;
            }
            return false
        },
        yzlhViewAs:['TAF_huoshan'],
        viewAs: function (cards, player) {
            if (cards.length) {
                /**@type {VCard[]} */
                const ViewAs = get.info("firefengpo").getViewAs();
                for(const Vcard of ViewAs) {
                    const suit = Vcard.suitInMap;
                    if(get.suit(cards[0], player) !== suit) continue;
                    return Vcard;
                }
                return null;
            }
            return null;
        },
        position: "hes",
        selectCard: [1,2],
        complexCard: true,
        /** @param {Player} NowPlayer */
        getValueCards(NowPlayer, isOrder = false){
            let chooseValueCards = [], order = 0;
            const marks = NowPlayer.countMark('firefengpo');
            if (!marks || marks === 0) return !isOrder ? chooseValueCards : order;
            const allCards = NowPlayer.getCards("hes").sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
            if(!allCards || allCards.length === 0) return !isOrder ? chooseValueCards : order;
            const allCards2 = NowPlayer.getCards("hs").sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
            const event = get.event();
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            }
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return !isOrder ? chooseValueCards : order;
            const type = event.type;
            const getCurrentPhaseBool = () =>{
                /**@type {Player} */
                const target = _status.currentPhase;
                if(target) {
                    return target.countGainableCards(NowPlayer, 'he') > 0 && get.attitude(NowPlayer, target) < 2;
                }
                return false;
            };
            /**@type {VCard[]} */
            const ViewAs = get.info('firefengpo').getViewAs();
            for(const Vcard of ViewAs){
                if(!filter(Vcard, NowPlayer, event)) continue;
                const suit = Vcard.suitInMap, name = Vcard.name;
                const hasSuits = allCards.filter(card => get.suit(card,NowPlayer) === suit);
                if(!hasSuits.length) continue;
                const hasSuits2 = allCards2.filter(card => get.suit(card,NowPlayer) === suit);
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.getUseValue(Vcard) > 0) {
                        if(Vorder > order) {
                            order = Vorder;
                            let num = 2;
                            if(name === 'tao') num = 1;
                            const valueCards = hasSuits2.length >= num ? hasSuits2.slice(0, num) : hasSuits.slice(0, num);
                            if(name === 'tao') {
                                chooseValueCards = valueCards;
                            } else {
                                chooseValueCards = valueCards.filter(card => {
                                    return NowPlayer.getAliveBool() ? true : !NowPlayer.canSaveCard(card, NowPlayer);
                                });
                            }
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(NowPlayer, dying) >= 2) {
                        chooseValueCards = hasSuits2.length > 0 ? hasSuits2.slice(0, 1) : hasSuits.slice(0, 1);
                        order = 13;
                        break;
                    }
                } else {
                    if(suit === "spade" || suit === "club") {
                        let num = 1;
                        if(getCurrentPhaseBool()) num = 2;
                        chooseValueCards = hasSuits2.length >= num ? hasSuits2.slice(0, num) : hasSuits.slice(0, num);
                        order = 2;
                        break;
                    } else {
                        chooseValueCards = hasSuits2.length > 0 ? hasSuits2.slice(0, 1) : hasSuits.slice(0, 1);
                        order = 2;
                        break;
                    }
                }
            }
            return !isOrder ? chooseValueCards : order * 1.125;
        },
        check: function (card) {
            /**@type {Player} */
            const NowPlayer = get.player();
            const vlaueCards = get.info('firefengpo').getValueCards(NowPlayer);
            if(vlaueCards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                const VCard = result.card, SCards = result.cards;
                if (VCard && SCards.length > 0) {
                    player.removeMark("firefengpo", 1);
                    if(SCards.length === 1) {
                        const color = get.color(SCards[0], player);
                        let gainColor;
                        if (color === 'black') {
                            gainColor = 'red';
                        } else if (color === 'red') {
                            gainColor = 'black';
                        }
                        if (gainColor) {
                            const gainCards = player.specifyCards_new(gainColor,true,true);
                            if (gainCards.length > 0) {
                                await player.gain(gainCards,'giveAuto','bySelf');
                            }
                        }
                    }
                }
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        hiddenCard: function (player, name) {
            const marks = player.countMark('firefengpo');
            if (!marks || marks <= 0) return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("firefengpo").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                const hasSuits = player.getCards("hes").filter(card => get.suit(card,player) === suit);
                if(name === Vcard.name && hasSuits.length > 0) return true;
            }
            return false;
        },
        ai: {
            respondSha: true,
            save: true,
            respondTao: true,
            unequip_ai: true,
            skillTagFilter: function(player, tag) {
                const getBool = () => {
                    const marks = player.countMark('firefengpo');
                    if (!marks || marks <= 0) return false;
                    return true;
                };
                /**@type {Card []} */
                const allCards = player.getCards("hes");
                switch (tag) {
                    case "respondSha":
                        return  allCards.some(card => get.suit(card, player) === "diamond") && getBool();
                    case "save":
                    case "respondTao":
                        return  allCards.some(card => get.suit(card, player) === "heart") && getBool();
                    case "unequip_ai":
                        return true;
                    default: 
                        return false;
                }
            },
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                const order = get.info('firefengpo').getValueCards(NowPlayer, true);
                return order;
            },
            effect: {
                player: function(card, player, target) {
                    const firefengpo = card.firefengpo;
                    if (firefengpo) {
                        if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                        if (get.tag(card, 'damage') && get.attitude(player, target) >= 2) return;
                        if(card.cards && card.cards.length > 0){
                            if(get.tag(card, 'damage') || get.tag(card, 'recover')) {
                                const num = card.cards.length;
                                return num === 1 ? [1, 1] : [2, 0];
                            } else {
                                const cardName = get.name(card, player);
                                if(cardName === 'TAF_huoshan' || cardName === 'wuxie') {
                                    const getCurrentPhaseBool = () =>{
                                        /**@type {Player} */
                                        const NowTarget = _status.currentPhase;
                                        if(NowTarget) {
                                            return NowTarget.countGainableCards(player, 'he') > 0 && get.attitude(player, NowTarget) < 2;
                                        }
                                        return false;
                                    };
                                    const num = card.cards.length;
                                    if(num >= 2) {
                                        return getCurrentPhaseBool() ? [1, 2] : [1, -1];
                                    } else {
                                        return [1, 1];
                                    }
                                }
                            }
                        }
                    }
                },
            },
            tag: {
                recover: 1,
                save: 1,
                respond: 1,
                respondShan: 1,
                damage: function(item, player) {
                    let result = 0;
                    /**@type {Player} */
                    let NowPlayer;
                    if(player && get.itemtype(player) === 'player') {
                        NowPlayer = player;
                    } else {
                        NowPlayer = get.player();
                    }
                    const hasSkill = NowPlayer.hasSkill('firefengpo');
                    if(hasSkill) {
                        const marks = NowPlayer.countMark('firefengpo');
                        if(!marks || marks <= 0) return 0;
                        const allCards = NowPlayer.getCards("hes");
                        const diamond = allCards.filter(card => get.suit(card,NowPlayer) === "diamond");
                        if(diamond.length > 0) {
                            return diamond.length > 1 ? 2 : 1;
                        }
                    }
                    return result;
                },
                natureDamage: function(item, player) {
                    let result = 0;
                    const info = get.info('firefengpo');
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        result = info.ai.tag.damage(item, player);
                    }
                    return result;
                },
                fireDamage: function(item, player) {
                    let result = 0;
                    const info = get.info('firefengpo');
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        result = info.ai.tag.damage(item, player);
                    }
                    return result;
                },
            },
        },
        group: ["firefengpo_useCard"],
        subSkill: {
            useCard: {
                trigger:{
                    player:["useCard", "useCardToPlayered", "useCardAfter", "respondAfter"],
                    target: ["useCardToTargeted"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter:function (event, player, name) {
                    if(name === "useCardToPlayered" || name === "useCardToTargeted") {
                        return get.type(event.card) === 'basic';
                    } else if(name === "useCard") {
                        return ["sha", "tao"].includes(event.card.name) && event.skill == "firefengpo" && event.cards && event.cards.length == 2;
                    } else if(name === "useCardAfter" || name === "respondAfter") {
                        /**@type {Player} */
                        const target = _status.currentPhase;
                        if(!target || target === player) return false;
                        const gainCards = target.getGainableCards(player, 'he');
                        if(!gainCards || gainCards.length === 0) return false;
                        return ["TAF_huoshan", "wuxie"].includes(event.card.name) && event.skill == "firefengpo" && event.cards && event.cards.length == 2;
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "useCardToPlayered" || name === "useCardToTargeted") {
                        player.addMark('firefengpo', 1);
                    } else if(name === "useCard") {
                        trigger.baseDamage ++;
                        game.log(player, '使用技能', '#g【凤魄】', '转化的' ,trigger.card, "基础数值+1！");
                    } else if(name === "useCardAfter" || name === "respondAfter") {
                        player.line(_status.currentPhase, "fire");
                        await player.gainPlayerCard(_status.currentPhase, 'he', true);
                    }
                },
                sub: true,
                sourceSkill: "firefengpo",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    firehunyou:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["phaseUseBegin"]
        },
        locked:true,
        forced:true,
        filter:function(event, player, name){
            return player.countMark('firefengpo') >= 5;
        },
        derivation: ["firejueqi","fireyigong"],
        async content(event, trigger, player) {
            player.clearMark('firefengpo');
            player.recover();
            player.draw(2);
            player.addTempSkill('firejueqi');
            player.addTempSkill('fireyigong');
        },
        group: ["firehunyou_draw"],
        subSkill: {
            draw: {
                mod:{
                    maxHandcard:function(player, num) {
                        return num + 2;
                    },
                    globalFrom:function(from, to, distance) {
                        return distance - 1;
                    },
                },
                trigger:{
                    player:["phaseDrawBegin"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter:function (event, player, name) {
                    return !event.numFixed;
                },
                async content(event, trigger, player) {
                    const setlist = [
                        '继续，战斗！',
                        '为了你们，我会战斗到最后一刻。',
                        '我是龙魂的继承者！'
                    ];
                    const num = Math.floor(Math.random() * setlist.length);
                    game.playAudio('..', 'extension', '银竹离火/audio/character/skill', 'firehunyou_draw' + (num + 1));
                    player.chat(setlist[num]);
                    trigger.num = 3;
                },
                sub: true,
                sourceSkill: "firehunyou",
                "_priority": Infinity,
            },
        },
        ai:{
            threaten:3,
        },
        "_priority": Infinity,
    },
    firejueqi:{
        audio:"ext:银竹离火/audio/character/skill:4",
        enable:"phaseUse",
        usable: 2,
        locked:false,
        filter: function (event, player) {
            const targets = game.players.filter(o => {
                return o != player && o.getCards("h").length > 0;
            });
            return player.getCards("he").length > 0 && targets.length > 0;
        },
        filterTarget:function(card, player, target) {
            const skilllists = ["fire_yijue",'fire_fengyin'];
            for(let skill of skilllists){
                if(target.hasSkill(skill,null,null,false)) return false;
            }
            return player != target && target.getCards("h").length > 0;
        },
        selectTarget: 1,
        line: "fire",
        filterCard:true,
        position:"he",
        ai1:function (card){
            const player = get.player();
            const Pcards = player.getCards('he').sort((a, b) => get.value(a, player) - get.value(b, player));
            if (!Pcards || Pcards.length == 0) return 0;
            const findFriends = () => {
                const targets = game.players.filter(o => {
                    const RedCards = o.getCards('h').filter(card => get.color(card) === 'red')  ;
                    return o != player && get.attitude(player, o) >= 2 && RedCards.length > 0 && get.recoverEffect(o, player, player) > 0;
                });
                return targets.length > 0;
            };
            const findEmptys = () => {
                const valueCards = Pcards.slice(0, 1);
                const damagecards = player.getCards('hes').filter(card => get.tag(card, 'damage') && !valueCards.includes(card));
                const targets = game.players.filter(o => {
                    let canUsedamage = false;
                    if (damagecards && damagecards.length > 0) {
                        for(let card of damagecards) {
                            const effect = get.effect(o, card, player, player);
                            if (player.canUse(card, o) && effect > 0) {
                                canUsedamage = true;
                            }
                        }
                    }
                    return o != player && get.attitude(player, o) < 2 && o.countCards("h") > 0 && canUsedamage;
                });
                return targets.length > 0;
            };
            if(findFriends() || findEmptys()) {
                const valueCards = Pcards.slice(0, 1);
                if (valueCards.includes(card)  && get.value(card, player) < compareValue(player, 'tao')) return 1;
                else return 0;
            }
            return 0;
        },
        ai2:function (target, targets){
            if(ui.selected.cards.length) {
                const player = get.player();
                const findFriends = () => {
                    const targets = game.players.filter(o => {
                        const RedCards = o.getCards('h').filter(card => get.color(card) === 'red')  ;
                        return o != player && get.attitude(player, o) >= 2 && RedCards.length > 0 && get.recoverEffect(o, player, player) > 0;
                    });
                    return targets;
                };
                const findEmptys = () => {
                    const Pcards = player.getCards('hes').filter(card => !ui.selected.cards.includes(card));
                    const damagecards = Pcards.filter(card => get.tag(card, 'damage'));
                    const targets = game.players.filter(o => {
                        let canUsedamage = false;
                        if (damagecards && damagecards.length > 0) {
                            for(let card of damagecards) {
                                const effect = get.effect(o, card, player, player);
                                if (player.canUse(card, o) && effect > 0) {
                                    canUsedamage = true;
                                }
                            }
                        }
                        return o != player && get.attitude(player, o) < 2 && o.countCards("h") > 0 && canUsedamage;
                    });
                    return targets;
                };
                if(findFriends().includes(target)) return 1;
                if(findEmptys().includes(target)) return 1;
                const targets = game.players.filter(o => {
                    return o != player && o.getCards("h").length > 0;
                });
                return target === targets.randomGet() ? 1 : 0;
            }
            return 0;
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const getSortCards = () => {
                const att = get.attitude(target, player);
                const cards = target.getCards('h');
                const RedCards = cards.filter(c => get.color(c) === 'red').sort((a, b) => {
                    return att >= 2 ? player.getUseValue(b) - player.getUseValue(a) : get.value(a, target) - get.value(b, target);
                });
                const BlackCards = cards.filter(c => get.color(c) === 'black').sort((a, b) => {
                    return get.value(a, target) - get.value(b, target);
                });
                const otherColors = cards.filter(c => !RedCards.includes(c) && !BlackCards.includes(c)).sort((a, b) => {
                    return get.value(a, target) - get.value(b, target);
                });//为了防止有些抽象扩展扩展颜色牌。
                if (att >= 2) {
                    return RedCards.concat(otherColors,BlackCards);
                } else {
                    /**@type {string[]} */
                    const skills = target.countSkills();
                    const getEffects = skills.filter(skill => {
                        const info = get.info(skill);
                        const effect1 = info?.ai?.effect?.player;
                        const effect2 = info?.ai?.effect?.target;
                        return (effect1 && typeof effect1 === 'function') || (effect2 && typeof effect2 === 'function');
                    });
                    /**@type {string[]} */
                    const lockedSkills = (getEffects.length > 0) ? getEffects.filter(skill => get.is.locked(skill, target)) : target.countSkills('locked');
                    /**@type {string[]} */
                    const unlockedSkills = (getEffects.length > 0) ? getEffects.filter(skill => !get.is.locked(skill, target)) : target.countSkills('unlocked');
                    return (unlockedSkills.length > lockedSkills.length) ? otherColors.concat(BlackCards,RedCards) : otherColors.concat(RedCards,BlackCards);
                }
            };
            const result = await target.chooseCard('h', 1, true ,(card) => {
                return getSortCards().includes(card);
            }).set('ai', (card) => {
                const cards = getSortCards().slice(0, 1);
                if (cards.includes(card)) return 1;
                else return 0;
            }).forResult();
            if (result.bool) {
                let card = result.cards[0];
                target.showCards(card);
                const color = get.color(card);
                if (color == 'black') {
                    if (!target.hasSkill('fire_yijue',null,null,false)) target.addTempSkill('fire_yijue');
                    target.discard(card, target, true);
                    const chooseResult = await target.chooseBool('是否令'+get.translation(player)+'失去一点体力，然后'+get.translation(player)+'摸一张牌？').set('ai', function() {
                        return get.attitude(target, player) < 2;
                    }).forResult();
                    if (chooseResult.bool) {
                        player.loseHp();
                        player.draw();
                    }
                } else if (color =='red') {
                    if (!target.hasSkill('fire_fengyin',null,null,false)) target.addTempSkill('fire_fengyin');
                    player.gain(card, target, 'give', 'bySelf');
                    if (target.isDamaged()) {
                        const chooseResult = await player.chooseBool('是否令'+get.translation(target)+'回复一点体力，并令'+get.translation(target)+'摸一张牌？').set('ai', function() {
                            return get.recoverEffect(target, player, player) > 0;
                        }).forResult();
                        if (chooseResult.bool) {
                            target.recover();
                            target.draw();
                        }
                    }
                }
            }
        },
        ai:{
            order: 10,//待定
            threaten: 3.5,
            result:{
                player: 1,
            },
        },
        "_priority":0,
    },
    fireyigong:{
        audio:"ext:银竹离火/audio/character/skill:4",
        mod:{
            aiValue: function(player, card, num) {
                if (get.name(card, player) === "tengja" || get.name(card, player) === "rewrite_tengjia") {
                    return - 5;
                }
            },
            aiUseful: function(player, card, num) {
                return lib.skill.fireyigong.mod.aiValue.apply(this, arguments);
            },
        },
        trigger:{
            source: ["damageBegin2"],
            global: ["dieAfter"],
        },
        locked:false,
        filter:function(event, player, name){
            if (name == 'damageBegin2') {
                if(_status.currentPhase !== player) return false;
                const card = event.card;
                if(!card) return false;
                const target = event.player;
                if(!target || !target.isIn()) return false;
                const num = event.num;
                if(!num || num < 0) return false;
                if(extGame.checkIsViewAs(card)) return false;
                return get.name(card, player) === "sha";
            } else {
                return event.source && event.source === player;
            }
        },
        async cost(event, trigger, player) {
            const name = event.triggername;
            if(name == 'damageBegin2') {
                const target = trigger.player;
                const targetName = "「" + get.translation(target) + "」";
                const cardName = get.translation(trigger.card);
                const prompt = setColor("〖翼弓〗：是否要摸一张牌并受到一点🔥伤害？若如此做：令"+cardName+"对"+targetName+"造成的伤害+1，并重置〖杀〗的使用次数。");
                event.result = await player.chooseBool(prompt).set('ai', function(bool){
                    const att = get.attitude(player, target);
                    if (att >= 2) return false;
                    if (player.hasSkillTag("nofire", false, target)) return true;
                    if (player.hasSkillTag("nodamage", false, target)) return true;
                    if (target.hasSkillTag("filterDamage", false, player)) return false;
                    if (target.hasSkillTag("nodamage", false, player)) return false;
                    if (player.getAliveBool()) return true;
                    return false;
                }).forResult();
            } else {
                event.result.bool = true;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if (name == 'damageBegin2') {
                player.draw();
                player.damage(1, "fire");
                trigger.num += 1;
                if (trigger.addCount !== false) {
                    trigger.addCount = false;
                    player.getStat().card.sha = 0;
                    const logP = setColor("重置了〖杀〗的使用次数。");
                    game.log(player, logP);
                }
            } else {
                player.clearMark('firefengpo');
                player.tempBanSkill('fireyigong');
            }
        },
        ai:{
            expose: 1,
            threaten: 2,
        },
        "_priority":0,
    },
    //姜维
    firelinyan:{
        audio:"ext:银竹离火/audio/character/skill:6",
        mark :true,
        marktext:"<font color= #FF2400>麟焱</font>",
        intro: {
            content: function (storage, player) {
                const Vcards = player.firelinyan_countlists || [];
                const usedVcards = player.firelinyan_countChoosed || [];
                const formatCards = (cards) => {
                    return cards.map(card => {
                        const nature = card.nature ? get.translation(card.nature) : '';
                        const name = get.translation(card.name);
                        return nature + name;
                    }).join('、');
                };
                let result1 = "<font color=#FF2400>麟焱记录：</font>" + (Vcards.length ? formatCards(Vcards) : "无") + "；";
                let result2 = "<font color=#FF2400>已选择牌名：</font>" + (usedVcards.length ? formatCards(usedVcards) : "无") + "。";
                return result1 + "<br>" + result2;
            },
            markcount: function(num, player) {
                return (player.firelinyan_countlists && player.firelinyan_countlists.length) || 0;
            },
            name:"<font color= #FF2400>麟焱</font>",
        },
        trigger:{
            player:["dyingAfter"],
            global:["loseAfter","loseAsyncAfter","cardsDiscardAfter"],
        },
        locked:false,
        changeGroup:['shu','qun'],
        categories(skill, player) {
            const changeGroup = lib.skill[skill].changeGroup;
            if(Array.isArray(changeGroup) && changeGroup.length === 2) {
                return ['势力转换技'];
            } else {
                return [];
            }
        },
        async init(player, skill) {
            if (!player.firelinyan_changed) player.firelinyan_changed = false;
            if (!player.firelinyan_countMarks) player.firelinyan_countMarks = 0;
            if (!player.firelinyan_countlists) player.firelinyan_countlists = [];
            if (!player.firelinyan_countChoosed) player.firelinyan_countChoosed = [];
            await game.changeGroupSkill(player, skill);
            player.update();
        },
        async onremove(player, skill) {
            await game.removeGroupSkill(player, skill);
        },
        changeSkins: async function (player) {
            const names = ["fire_jiangwei", "fire_jiangwei1"];
            if (!game.getExtensionConfig('银竹离火', "TAFset_skinschange")) return;
            const skinsID = player.checkSkins();
            if (!names.includes(skinsID)) return;
            if (skinsID === "fire_jiangwei") {
                player.changeSkins(1);
            } else if (skinsID === "fire_jiangwei1") {
                player.changeSkins(0);
            }
        },
        filter:function (event, player, name) {
            if (name === 'dyingAfter') {
                return player.isAlive() && player.firelinyan_changed;
            } else {
                if (player.firelinyan_changed) return;
                const cards = event.getd();
                for (const i of cards) {
                    if (!get.tag(i, 'damage')) {
                        return true;
                    }
                }
                return; 
            }
        },
        derivation: ["fireranji"],
        async cost(event, trigger, player) {
            const Time = event.triggername;
            const changeSkins = get.info('firelinyan').changeSkins;
            if (Time == 'dyingAfter') {
                player.firelinyan_changed = false;
                player.firelinyan_countMarks = 0;
                player.firelinyan_countlists = [];
                player.firelinyan_countChoosed = [];
                for (let key in player.storage) {
                    if (key.startsWith('firelinyan')) {
                        player.storage[key] = false;
                    }
                }
                player.removeSkill('fireranji');
                if (player.group !== 'shu') player.changeGroup("shu");
                player.markSkill('firelinyan');
                const prompt = setColor("重置了技能〖麟焱〗。")
                game.log(player, prompt);
                await changeSkins(player);
            } else {
                const cards = trigger.getd();
                let newCount = 0; 
                for (const card of cards) {
                    const name = card.name;
                    const nature = card.nature || '';
                    const Vcard = { name: name, nature: nature, isCard: true };
                    if (!get.tag(card, 'damage') && !player.firelinyan_countlists.some(card => card.name === name && card.nature === nature)) {
                        player.firelinyan_countlists.push (Vcard);
                        player.markSkill('firelinyan');
                        newCount++;
                    }
                }
                player.firelinyan_countMarks += newCount;
                /**
                 * 每大于三的倍数一次,便执行一次！
                 */
                let count = player.firelinyan_countMarks;
                let level = 3;
                let getshowCards = [];
                while (count >= level) {
                    let levelChar = String.fromCharCode(65 + (level / 3) - 1);
                    let storageKey = `firelinyan${levelChar}`;
                    if (!player.storage[storageKey]) {
                        player.storage[storageKey] = true;
                        const Vcards = player.firelinyan_countlists;
                        const getCanChooseVcards = Vcards.filter(card => !player.firelinyan_countChoosed.some(used => {
                            return used.name === card.name && used.nature === card.nature;
                        }));
                        let lists = [];
                        for (const Vcard of getCanChooseVcards) {
                            const name = Vcard.name;
                            const nature = Vcard.nature;
                            const type = get.type(name);
                            lists.push([type, '', name, nature]);
                        }
                        if (lists && lists.length > 0) {
                            const prompt = setColor("〖麟焱〗：是否请选择一个记录牌牌？")
                            const chooseButton = await player.chooseButton([
                                prompt, [lists, "vcard"]
                            ]).set("ai", function (button) {
                                const sortedVcards = getCanChooseVcards.sort((a,b) => {
                                    const aValue = get.value(a, player);
                                    const bValue = get.value(b, player);
                                    if (bValue && aValue && aValue !== bValue) return bValue - aValue;
                                });
                                return button.link[2] === sortedVcards[0].name && button.link[3] === sortedVcards[0].nature;
                            }).forResult();
                            if (chooseButton.bool) {
                                const cardName = chooseButton.links[0][2];
                                const cardNature = chooseButton.links[0][3];
                                const Vcard = { name: cardName, nature: cardNature, isCard: true };
                                if (!player.firelinyan_countChoosed.some(used => {
                                    return used.name === Vcard.name && used.nature === Vcard.nature;
                                })){
                                    player.firelinyan_countChoosed.push(Vcard);
                                }
                                const info = {name: cardName};
                                if (cardNature !== '') info.nature = cardNature;
                                const gaincards = await player.specifyCards(info,1);
                                if(gaincards && gaincards.length > 0) {
                                    getshowCards.push(gaincards[0]);
                                }
                            }
                        }
                    }
                    level += 3;
                }
                if (count >= 9 || getshowCards.length > 0) {
                    event.result = {
                        bool: true,
                        cost_data: {
                            cards: getshowCards,
                            count: player.firelinyan_countMarks,
                        }
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const {cards, count} = event.cost_data;
            if (cards && cards.length > 0) {
                for(const card of cards) {
                    let num = get.number(card);
                    if(!num || typeof num !== 'number') num = 0;
                    const setnum = player.firelinyan_countMarks;
                    let text = num < setnum ? "，小于〖麟焱〗当前已记录牌名数量。" : "，大于等于〖麟焱〗当前已记录牌名数量。";
                    const prompt = setColor(get.translation(player) + "发动了〖麟焱〗：展示的牌的点数是" + num + text);
                    await player.showCards(card, prompt);
                    if(num < setnum) player.recover();
                    const targets = game.filterPlayer(o =>{
                        return o.isIn() && o.getGainableCards(player, "he").length > 0 && o !== player;
                    });
                    if (targets.length > 0) {
                        const result = await player.chooseTarget("请选择一名其他角色令其交予你一张牌", function (card, player, target) {
                            return targets.includes(target);
                        }).set('ai', function (target) {
                            const enemys = targets.filter(o => get.attitude(player,o) < 2).sort((a,b) => {
                                if (a.countCards('he') !== b.countCards('he')) return a.countCards('he') - b.countCards('he');
                                return a.hp - b.hp;
                            });
                            if (enemys.length > 0) {
                                return target === enemys[0];
                            }
                            return target === targets[Math.floor(Math.random() * targets.length)];
                        }).set('forced', true).forResult();
                        if (result.bool) {
                            const chooseResult = await result.targets[0].chooseCard("he", true, `选择交给${get.translation(player)}一张牌`).forResult();
                            if (chooseResult.bool) {
                                const choosecards = chooseResult.cards;
                                await result.targets[0].give(choosecards, player);
                                let gainedCardNumber = get.number(choosecards[0]);
                                if (gainedCardNumber < num) {
                                    game.log(player, '从', result.targets[0], setColor('获得的牌点数小于〖麟焱〗展示牌的点数。'));
                                    await result.targets[0].damage(1,'fire', 'nocard', player);
                                } else {
                                    game.log(player, '从', result.targets[0], setColor('获得的牌点数大于等于〖麟焱〗展示牌的点数。'));
                                    await result.targets[0].draw();
                                }
                            }
                        }
                    }
                }
            }
            if (count && count >= 9) {
                const changeSkins = get.info('firelinyan').changeSkins;
                player.firelinyan_changed = true;
                if (player.group !== 'qun') player.changeGroup("qun");
                if (!player.hasSkill('fireranji',null,null,false)) player.addSkill('fireranji');
                await changeSkins(player);
                const prompt = setColor("暂时将势力切换至「群」、获得〖燃己〗、本技能失效至脱离濒死状态后反向执行此项，并重置〖麟焱〗。")
                game.log(player, prompt);
            }
        },
        ai:{
            expose:0.35,
            threaten: 1.5,
        },
        "_priority":1310,//与重置时机与君重合！
    },
    firebazhen:{
        audio:"ext:银竹离火/audio/character/skill:1",
        trigger:{
            player:["damageBegin","chooseToRespondBegin","chooseToUseBegin"],
        },
        forced:true,
        async init(player, skill) {
            if (player.hasEquipableSlot(2)) player.disableEquip(2);
        },
        filter:function(event, player, name) {
            if (name == 'damageBegin') {
                return event.hasNature("fire") && event.num > 1;
            } else {
                //是否已被响应
                if (event.responded) return;
                // 检查卡牌是否可被过滤
                if (!event.filterCard || !event.filterCard({ name: "shan" }, player, event)) return;
                // 检查是否可以响应“闪”
                if (event.name == "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, player, event)) return false;
                return true;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername; 
            if (Time == 'damageBegin') {
                trigger.num = 1;
            } else {
                let result = await player.judge(function (card) {
                    if (player.group === 'qun') {
                        return get.suit(card) === 'spade' ? 2 : -2;
                    } else if (player.group === 'shu') {
                        return get.suit(card) === 'heart' ? 2 : -2;
                    }
                }).forResult();
                let card = result.card;
                if (card) {
                    let suit = get.suit(card);
                    if (player.group === 'qun') {
                        if (suit == 'spade') {
                            trigger.untrigger();
                            trigger.set("responded", true);
                            trigger.result = { bool: true, card: { name: "shan", isCard: true } };
                            game.log(player, '的技能', '#g【八阵】', '判断结果为：黑色，已视为打出一张闪！');
                        } else {
                            game.log(player, '的技能', '#g【八阵】', '判断结果为：红色，判定失效！');
                        }
                    } else if (player.group === 'shu') {
                        if (suit == 'heart') {
                            trigger.untrigger();
                            trigger.set("responded", true);
                            trigger.result = { bool: true, card: { name: "shan", isCard: true } };
                            game.log(player, '的技能', '#g【八阵】', '判断结果为：红色，已视为打出一张闪！');
                        } else {
                            game.log(player, '的技能', '#g【八阵】', '判断结果为：黑色，判定失效！');
                        }
                    }

                }
            }
        },
        ai:{
            respondShan: true,
            freeShan: true,
            skillTagFilter: function (player, tag) {
                if (tag !== "respondShan" && tag !== "freeShan") return;
                return true;
            },
            threaten: function(player, target) {
                var att = get.attitude(player, target);
                if (att < 2) return 2;
                else return 0.5;
            },
            effect:{
                target:function(card, player, target) {
                    if (get.tag(card, "respondShan")) return 0.5;
                    if (get.tag(card, 'firedamage') >= 2) return 0.5;
                },
            },
        },
        group: ["firebazhen_global"],
        subSkill: {
            global: {
                trigger:{
                    global:[ "chooseToRespondBegin","chooseToUseBegin" ],
                },
                firstDo: true,
                superCharlotte: true,
                charlotte: true,
                silent: true,
                priority: Infinity,
                forced:true,
                filter:function (event, player, name) {
                    return player.hasEquipableSlot(2);
                },
                async content(event, trigger, player) {
                    player.disableEquip(2);
                },
                sub: true,
                sourceSkill: "firebazhen",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    fireranji:{
        audio:"ext:银竹离火/audio/character/skill:6",
        marktext:"<font color= #FF2400>燃己</font>",
        intro:{
            content:function(storage, player){
                let nummark = player.countMark('fireranji'); 
                return '<font color= #FF2400>当前已使用次数=　</font>' + nummark;
            },
            name:"<font color= #FF2400>燃己</font>",
        },
        trigger:{
            global:["damageBegin4"],
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter:function (event, player, name) {
            if (!player.hasSkill('firelinyan',null,null,false)) return;
            if (event.player == player || event.source == player) return;
            if (!player.firelinyan_countlists || !player.firelinyan_countChoosed) return;
            const Vcards = player.firelinyan_countlists;
            const getCanChooseVcards = Vcards.filter(card => !player.firelinyan_countChoosed.some(used => {
                return used.name === card.name && used.nature === card.nature;
            }));
            return event.num && event.num > 0 && getCanChooseVcards.length > 0;
        },
        locked:false,
        async cost(event, trigger, player) {
            const Vcards = player.firelinyan_countlists;
            const getCanChooseVcards = Vcards.filter(card => !player.firelinyan_countChoosed.some(used => {
                return used.name === card.name && used.nature === card.nature;
            }));
            let lists = [];
            for (const Vcard of getCanChooseVcards) {
                const name = Vcard.name;
                const nature = Vcard.nature;
                const type = get.type(name);
                lists.push([type, '', name, nature]);
            }
            let getshowCards = [];
            if (lists && lists.length > 0) {
                const prompt = setColor("〖燃己〗：是否要从〖麟焱〗记录中选择一个未选择过的记录牌名令" + get.translation(trigger.player) + "获得一张同名牌并展示之？若如此做：你随机获得此牌花色序数与牌名字数之和张点数不同且牌名不同的牌并弃置以此法获得牌数半数向下取整张牌，最后将"+ get.cnNumber(trigger.num) + "点伤害转移至你。");
                const chooseButton = await player.chooseButton([
                    prompt, [lists, "vcard"]
                ]).set("ai", function (button) {
                    const target = trigger.player;
                    const sortedVcards = getCanChooseVcards.sort((a,b) => {
                        const aValue = get.value(a, target);
                        const bValue = get.value(b, target);
                        if (bValue && aValue && aValue !== bValue) return bValue - aValue;
                    });
                    function useSkill() {
                        if (player.identity == "zhong" && target.identity == "zhu") {
                            if (getAliveNum(target, trigger.num) <= 0) return true;
                        }
                        const att = get.attitude (player, target);
                        if (att < 2) return false;//仅限友方
                        if (target.isHealthy ()) return false;//友方满血不触发！
                        if (getAliveNum(target, trigger.num) > 0 && target.hasSkillTag("maixue",false,player)) return false;//友方为卖血武将，且能存活！不触发！
                        if (getAliveNum(player, trigger.num) <= 0) return false;//姜维不能存活则不触发
                        const skilluse = player.countMark(event.name) + 1 - target.getDamagedHp();
                        if (skilluse > 0) {
                            if (player.isTurnedOver()) {
                                return true;
                            } else {
                                return false;
                            }
                        } else {
                            return true;
                        }
                    }
                    if (useSkill()) {
                        return button.link[2] === sortedVcards[0].name && button.link[3] === sortedVcards[0].nature;
                    } else {
                        return false;
                    }
                }).forResult();
                if (chooseButton.bool) {
                    player.addMark("fireranji", 1);
                    const cardName = chooseButton.links[0][2];
                    const cardNature = chooseButton.links[0][3];
                    const Vcard = { name: cardName, nature: cardNature, isCard: true };
                    if (!player.firelinyan_countChoosed.some(used => {
                        return used.name === Vcard.name && used.nature === Vcard.nature;
                    })){
                        player.firelinyan_countChoosed.push(Vcard);
                    }
                    const info = {name: cardName};
                    if (cardNature !== '') info.nature = cardNature;
                    const gaincards = await trigger.player.specifyCards(info,1);
                    if(gaincards && gaincards.length > 0) {
                        getshowCards.push(gaincards[0]);
                    }
                }
            }
            if (getshowCards.length > 0) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                    cost_data: getshowCards,
                };
            }
        },
        async content(event, trigger, player) {
            trigger.cancel();
            const cards = event.cost_data;
            if (cards && cards.length > 0) {
                const SuitNum = getCardSuitNum(cards[0]) || 0;
                const NameNum = getCardNameNum(cards[0]) || 0
                const prompt = setColor(get.translation(trigger.player) + "，因〖燃己〗：展示牌的花色序数与牌名字数分别为：" + SuitNum + "、" + NameNum + "。");
                await trigger.player.showCards(cards[0], prompt);
                if(SuitNum + NameNum > 0) {
                    await player.gainCardsNumbersAndNames(SuitNum + NameNum);
                    const numdis = Math.floor((SuitNum + NameNum) / 2);
                    if (numdis > 0) {
                        await player.chooseToDiscard(numdis, 'he', true);
                    }
                }
            }
            const source = trigger.source || 'nosource';
            player.damage(source, trigger.nature, trigger.num).set('card', trigger.card).set('cards', trigger.cards);
            if (player.countMark(event.name) > trigger.player.getDamagedHp()) {
                player.tempDisSkills(event.name);
                await player.changeCardsTo(3, 'he');
                player.turnOver();
                player.link(true);
                player.damage(1, "fire", "nosource");
            }
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.clearMark('fireranji');
                await player2.removeSkill(event2.name);
            });
        },
        ai:{
            expose: 0.85,
            threaten: 1.5,
        },
    },
    fireyujun:{
        audio:"ext:银竹离火/audio/character/skill:6",
        trigger:{
            global:["dyingAfter"],
        },
        locked:false,
        fettersSkill:(skill, player)=> ["钟会"],
        categories(skill, player) {
            return extGet.checkFettersSkill(skill, player) ? ["羁绊技"] : [];
        },
        async init(player, skill) {
            if (!player.fireyujun_used) player.fireyujun_used = false;
        },
        async onremove(player, skill) {

        },
        filter:function(event, player, name) {
            if (!player.hasSkill('firelinyan',null,null,false)) return;
            if (player.fireyujun_used) return false;
            if (event.player == player) return false;
            if (!player.firelinyan_countlists || !player.firelinyan_countChoosed) return;
            const Vcards = player.firelinyan_countlists;
            const getCanChooseVcards = Vcards.filter(card => !player.firelinyan_countChoosed.some(used => {
                return used.name === card.name && used.nature === card.nature;
            }));
            return getCanChooseVcards.length > 0  && event.player.isAlive() && !player.fireyujun_used;
        },
        async cost(event, trigger, player) {
            const Vcards = player.firelinyan_countlists;
            const getCanChooseVcards = Vcards.filter(card => !player.firelinyan_countChoosed.some(used => {
                return used.name === card.name && used.nature === card.nature;
            }));
            let lists = [];
            for (const Vcard of getCanChooseVcards) {
                const name = Vcard.name;
                const nature = Vcard.nature;
                const type = get.type(name);
                lists.push([type, '', name, nature]);
            }
            if (lists && lists.length > 0) {
                const prompt = setColor("〖与君〗：每回合限一次，是否要从〖麟焱〗记录中选择一个未选择过的记录牌名并横置，然后令" + get.translation(trigger.player) + "获得一张同名牌并展示之？");
                const chooseButton = await player.chooseButton([
                    prompt, [lists, "vcard"]
                ]).set("ai", function (button) {
                    const target = trigger.player;
                    const sortedVcards = getCanChooseVcards.sort((a,b) => {
                        const aValue = get.value(a, target);
                        const bValue = get.value(b, target);
                        if (bValue && aValue && aValue !== bValue) return bValue - aValue;
                    });
                    function useSkill() {
                        if (player.identity == "zhong" && target.identity == "zhu") {
                            return getAliveNum(player, 1) > 0 && get.recoverEffect(target,player,player) > 0;
                        }
                        const att = get.attitude (player, target);
                        if (att < 2) return false;//仅限友方
                        return getAliveNum(player, 1) > 1 && get.recoverEffect(target,player,player) > 0;
                    }
                    if (useSkill()) {
                        return button.link[2] === sortedVcards[0].name && button.link[3] === sortedVcards[0].nature;
                    } else {
                        return false;
                    }
                }).forResult();
                if (chooseButton.bool) {
                    player.fireyujun_used = true;
                    player.$fullscreenpop("与君", "thunder");
                    player.link(true);
                    const cardName = chooseButton.links[0][2];
                    const cardNature = chooseButton.links[0][3];
                    const Vcard = { name: cardName, nature: cardNature, isCard: true };
                    const NameNum = getCardNameNum(Vcard) || 0;
                    if (!player.firelinyan_countChoosed.some(used => {
                        return used.name === Vcard.name && used.nature === Vcard.nature;
                    })){
                        player.firelinyan_countChoosed.push(Vcard);
                    }
                    let getshowCards = [], fanyi = get.translation(Vcard);
                    const conditions = [cardName];
                    if (cardNature !== '') conditions.push(cardNature);
                    const gaincards = await trigger.player.specifyCards_new(conditions,1);
                    if(gaincards && gaincards.length > 0) {
                        await trigger.player.gain(gaincards,'gain2');
                        getshowCards.push(gaincards[0]);
                    }
                    /**@type {Player[]} */
                    const fetters = player.getFettersCharacters('fireyujun');
                    const goonTargets = [...new Set([trigger.player, ...fetters])];
                    player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                        return player2.fireyujun_used;
                    }).step(async (event2, trigger2, player2) => {
                        game.log(player2, '因本回合使用了技能', '#g【与君】', '，现即将横置并受到一点无来源的⚡伤害！');
                        const logPS = goonTargets.filter(o => o.isIn());
                        if(logPS.length > 0) {
                            player2.logSkill('fireyujun',logPS,"thunder");
                        } else {
                            player2.logSkill('fireyujun');
                        }
                        player2.fireyujun_used = false;
                        player2.link(true);
                        player2.damage(1, "thunder", "nosource");
                        await player2.removeSkill(event2.name);
                    });
                    event.result = {
                        bool: true,
                        targets: goonTargets,//log日志
                        cost_data: {
                            cards: getshowCards,
                            numdraw: NameNum,
                            name: fanyi,
                            targets: goonTargets,
                        },
                    };
                    
                }
            }

        },
        async content(event, trigger, player) {
            const { cards, targets, numdraw, name} = event.cost_data;
            let num = 0;
            if (cards && cards.length > 0) {
                const NameNum = getCardNameNum(cards[0]) || 0;
                const prompt = setColor("〖与君〗：展示牌的牌名字数为：" + NameNum + "。");
                await trigger.player.showCards(cards[0], prompt);
                num = NameNum;
            } else if(numdraw > 0) {
                const prompt = setColor("〖与君〗：选择的牌名为" + name+ "，牌名字数为：" + numdraw + "。");
                game.log(player, prompt);
                num = numdraw;
            }
            const fettersSkill = async (target) => {
                await target.recover();
                if (num > 0) await target.draw(num);
            };
            if(targets && targets.length > 0) {
                for (const target of targets) {
                    await fettersSkill(target);
                }
            }
        },
        ai:{
            expose:1,
            threaten: 1.5,
        },
        "_priority":Infinity,
    },
};