import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../main.js';
/** @typedef {import('../../../extLib/settings//extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
/** @type {Object<string, extSkill}*/
const markSkills = {
    sznJLCardsMark : {
        init: function (player,skill) {
            player.markSkill("sznJLCardsMark");
        },
        onremove: function (player,skill) {
            player.unmarkSkill("sznJLCardsMark");
        },
        jianglingSkill: true,
        cardSkill: true,
        categories(skill, player) {
            const info = get.info(skill);
            if(info.jianglingSkill && info.jianglingSkill == true) return ["将灵技"];
            return [];
        },
        superCharlotte:true,
        charlotte:true,
        mark:true,
        marktext:"<font color= #EE9A00>装备</font>",
        intro:{
            name: "<font color= #EE9A00>将灵装备</font>",
            onunmark: true,
            mark:function (dialog, storage, player) {
                const jlNode = player.node.JLequips;
                if (jlNode) {
                    const getJLCards = Array.from(jlNode.childNodes);
                    dialog.addSmall([getJLCards]);
                } else {
                    dialog.addText("无将灵装备。");
                }
            },
            markcount:function (storage, player) {
                const jlNode = player.node.JLequips;
                if (jlNode) {
                    const getJLCards = Array.from(jlNode.childNodes);
                    return getJLCards.length;
                } else {
                    return 0;
                }
            },
        },
    }
};
/** @type {Object<string, extSkill}*/
const basicSkills = {
    szn_bawangjingleigong_skill: {//霸王惊雷弓
        skillInfo: "攻击范围+3，且〖杀〗无视防具。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        mod:{
            attackFrom(from, to, distance) {
                return distance - 2;
            },
        },
        ai:{
            unequip: true,
            "unequip_ai": true,
            skillTagFilter: function (player, tag, arg) {
                if (tag == 'unequip') {
                    if(!arg || !arg.card || arg.card.name !== "sha") return false;
                    return true;
                } else if (tag == 'unequip_ai') {
                    return true;
                }
                return false;
            },
        },
        "_priority": 2233,
    },
    szn_bowenlengyandao_skill: {//波纹冷焰刀
        skillInfo: "你造成的大于1点的伤害，再加随机1-2点伤害(每回合限2次)。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        audio: false,
        trigger: {
            source:["damageBegin3"],
        },
        usable: 2,
        filter:function(event, player, name) {
            return event.num > 1;
        },
        async content(event, trigger, player) {
            player.$fullscreenpop("波纹冷焰刀", "fire");
            trigger.num += Math.floor(Math.random() * 2) + 1;
        },
        "_priority": 2233,
    },
    szn_yupeinichang_skill: {//羽帔霓裳
        skillInfo: "伤害类锦囊牌对你无效(每回合限1次)。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        audio: false,
        trigger: {
            target: ["useCardToTarget"],
            player: ["addJudgeBefore"],
        },
        usable: 1,
        filter:function(event, player, name) {
            const list = ["trick","delay"];
            const type = get.type(event.card);
            if (event.name == "addJudge") {
                return get.tag(event.card, "damage") > 0;
            }
            return list.includes(type) && get.tag(event.card, "damage") > 0;
        },
        async content(event, trigger, player) {
            player.$fullscreenpop("羽帔霓裳", "fire");
            if (trigger.name == "addJudge") {
                trigger.cancel(undefined, undefined, undefined);
                /**@type {Player} */
                const owner = get.owner(trigger.card);
                if (owner) {
                    if(owner.getCards("hej").includes(trigger.card)) {
                        await owner.lose(trigger.card, ui.discardPile);
                    }
                } else {
                    await game.cardsDiscard(trigger.card);
                }
                game.log(trigger.card, "进入了弃牌堆");
            } else {
                trigger.getParent()?.targets.remove(player);
            }
        },
        ai: {
            effect: {
                target(card, player, target) {
                    if ((target.getStat("triggerSkill")["szn_yupeinichang_skill"] ?? 0) >= 1) return;
                    const list = ["trick","delay"];
                    const type = get.type(card);
                    if (list.includes(type) && get.tag(card, "damage") > 0) {
                        return "zeroplayertarget";
                    }
                },
            },
        },
        "_priority": 2233,
    },
    szn_jinyinshikui_skill: {//锦银狮盔
        skillInfo: "受到大于1点的伤害-1(每回合限3次)。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        audio: false,
        trigger: {
            player:["damageBegin4"],
        },
        usable: 3,
        filter:function(event, player, name) {
            return event.num > 1;
        },
        async content(event, trigger, player) {
            player.$fullscreenpop("锦银狮盔", "fire");
            trigger.num --;
        },
        "_priority": 2233,
    },
    szn_tongtianfalu_skill: {//通天法纂
        skillInfo: "初始手牌+4(游戏中途获得时，改为摸四张牌)。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        audio: false,
        trigger: {
            global: ["gameDrawBegin"],
        },
        async init (player, skill) {
            if (game.phaseNumber > 0 || game.roundNumber > 0) {//中途获取此技能时
                player.$fullscreenpop("通天法纂", "fire");
                await player.draw(4);
            };
        },
        filter:function(event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            player.$fullscreenpop("通天法纂", "fire");
            const me = player;
            const numx = trigger.num;
            trigger.num = function(player2) {
                return player2 == me ? (typeof numx == "function" ? numx(player2) + 4 : numx + 4) : (typeof numx == "function" ? numx(player2) : numx);
            };
        },
        "_priority": 2233,
    },
    szn_danxinhanqing_skill: {//丹心汗青
        skillInfo: "手牌上限+4。",
        firstDo: true,
        charlotte: true,
        forced: true,
        silent: true,
        popup: false,
        mod:{
            maxHandcard: function (player, num) {
                return num + 4;
            },
        },
        "_priority": 2233,
    },
};
/** @type {Object<string, extSkill}*/
const 武器附加Skills = {
    szn_weapon_01: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return disCards.length > 0 && event.player.hp < player.hp;
        },
        async cost(event, trigger, player) {
            //你使用〖杀〗造成伤害后，若目标体力值小于你，你有X%概率弃置其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_01", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_02: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const gainCards = event.player.getGainableCards(player, "he");
            return gainCards.length > 0 && player.getCards("h").length < event.player.getCards("h").length;
        },
        async cost(event, trigger, player) {
            //你使用〖杀〗造成伤害后，若目标手牌数大于你，你有X%概率获得其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_02", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_03: {
        audio: false,
        trigger:{
            player:["shaMiss"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(event.name !== "sha") return false;
            const responded = event.responded;
            if(responded && responded.bool) {
                const card = responded.card;
                if(card && card.name === "shan") {
                    const target = event.target;
                    if(target) {
                        const disCards = target.getDiscardableCards(player, "he");
                        return disCards.length > 0 && target.hp < player.hp;
                    }
                }
            }
            return false;
        },
        async cost(event, trigger, player) {
            //你的〖杀〗被〖闪〗抵消后，若目标体力值小于你，你有X%概率弃置其一张牌。
            const target = trigger.target;
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(target) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_03", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, target) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const target = trigger.target;
            const disCards = target.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(target, 1, 'he', true)
            }
        },
    },
    szn_weapon_04: {
        audio: false,
        trigger:{
            player:["shaMiss"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(event.name !== "sha") return false;
            const responded = event.responded;
            if(responded && responded.bool) {
                const card = responded.card;
                if(card && card.name === "shan") {
                    const target = event.target;
                    if(target) {
                        const gainCards = target.getGainableCards(player, "he");
                        return gainCards.length > 0 && player.getCards("h").length < target.getCards("h").length;
                    }
                }
            }
            return false;
        },
        async cost(event, trigger, player) {
            //你的〖杀〗被〖闪〗抵消后，若目标手牌数大于你，你有X%概率获得其一张牌。
            const target = trigger.target;
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(target) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_04", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, target) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const target = trigger.target;
            const gainCards = target.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(target, 1, 'he', true)
            }
        },
    },
    szn_weapon_05: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            const color = get.color(card);
            if(!color || color !== "red") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            return targets && targets.length > 0;
        },
        async cost(event, trigger, player) {
            //你使用红色〖杀〗指定目标后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_05", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_06: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            const color = get.color(card);
            if(!color || color !== "black") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            return targets && targets.length > 0;
        },
        async cost(event, trigger, player) {
            //你使用黑色〖杀〗指定目标后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_06", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_07: {
        audio: false,
        trigger:{
            player:["useCard"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        init: function (player, skill) {
            if(!player.storage.szn_weapon_07) player.storage.szn_weapon_07 = 0;
        },
        filter(event, player, name) {
            if(!player.storage.szn_weapon_07 || typeof player.storage.szn_weapon_07 !== "number") return false;
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            return player.isPhaseUsing() && player.storage.szn_weapon_07 === 2;
        },
        async cost(event, trigger, player) {
            //当你于出牌阶段使用第二张〖杀〗时，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_07", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
        group: ["szn_weapon_07_useCard"],
        subSkill: {
            useCard:{
                trigger: {
                    player:["useCardBefore"],
                    global:["phaseBegin","phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player, name) {
                    if(name === "useCardBefore") {
                        const card = event.card;
                        if(!card || card.name !== "sha") return false;
                        return player.isPhaseUsing();
                    } else {
                        return true;
                    }
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "useCardBefore") {
                        if(!player.storage.szn_weapon_07 || typeof player.storage.szn_weapon_07 !== "number") player.storage.szn_weapon_07 = 0;
                        player.storage.szn_weapon_07 ++;
                    } else {
                        if(!player.storage.szn_weapon_07 || typeof player.storage.szn_weapon_07 !== "number") player.storage.szn_weapon_07 = 0;
                        player.storage.szn_weapon_07 = 0;
                    }
                },
                sub: true,
                sourceSkill: "szn_weapon_07",
                "_priority": Infinity,
            },
        },
    },
    szn_weapon_08: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            const nature = get.nature(card,player);
            if(nature && typeof nature === "string") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            const useSKills = targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            });
            return useSKills.length > 0;
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            });
            if(useSKills.length === 0) return;
            //你使用普通〖杀〗指定目标后，有X%概率弃置目标一张牌。
            const getPrompt = async () => {
                const targetsName = useSKills.map(target => get.translation(target)).join('丨');
                let str = useSKills.length > 1 ? "各" : "";
                let prompt = "是否要弃置「"+ targetsName +"」"+ str + "一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_08", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                let attsum = 0;
                for(const target of useSKills) {
                    const att = get.attitude(player, target);
                    attsum += att;
                }
                return attsum < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: useSKills,//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            }).sortBySeat(player);
            for(const target of useSKills) {
                await player.discardPlayerCard(target, 1, 'he', true);
            }
        },
    },
    szn_weapon_09: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            const nature = get.nature(card,player);
            if(!nature || typeof nature !== "string") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            const useSKills = targets.filter(target => {
                const gainCards = target.getGainableCards(player, "he");
                return gainCards.length > 0;
            });
            return useSKills.length > 0;
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const gainCards = target.getGainableCards(player, "he");
                return gainCards.length > 0;
            });
            if(useSKills.length === 0) return;
            //你使用属性〖杀〗指定目标后，有X%概率获得目标一张牌。
            const getPrompt = async () => {
                const targetsName = useSKills.map(target => get.translation(target)).join('丨');
                let str = useSKills.length > 1 ? "各" : "";
                let prompt = "是否要获得「"+ targetsName +"」"+ str + "一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_09", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                let attsum = 0;
                for(const target of useSKills) {
                    const att = get.attitude(player, target);
                    attsum += att;
                }
                return attsum < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: useSKills,//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const gainCards = target.getGainableCards(player, "he");
                return gainCards.length > 0;
            }).sortBySeat(player);
            for(const target of useSKills) {
                await player.gainPlayerCard(target, 1, 'he', true);
            }
        },
    },
    szn_weapon_10: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            return targets.every(target => target.sex === "female");
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets;
            //你使用〖杀〗指定女性角色为目标后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_10", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: targets,//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_11: {
        audio: false,
        trigger:{
            player:["useCardToPlayered"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card || card.name !== "sha") return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            if(!targets.every(target => target.sex === "male")) return false;
            return targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            }).length > 0;
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            });
            if(useSKills.length === 0) return;
            //你使用〖杀〗指定男性角色为目标后，有X%概率弃置其一张牌。
            const getPrompt = async () => {
                const targetsName = useSKills.map(target => get.translation(target)).join('丨');
                let str = useSKills.length > 1 ? "各" : "";
                let prompt = "是否要弃置「"+ targetsName +"」"+ str + "一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_11", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: useSKills,//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const targets = trigger.targets;
            /** @type {Player[]} */ 
            const useSKills = targets.filter(target => {
                const disCards = target.getDiscardableCards(player, "he");
                return disCards.length > 0;
            }).sortBySeat(player);
            for(const target of useSKills) {
                await player.discardPlayerCard(target, 1, 'he', true);
            }
        },
    },
    szn_weapon_12: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return get.distance(player, event.player) <= 1 && disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //你对距离1的角色造成伤害后，有X%概率弃置其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_12", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_13: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return !event.hasNature("linked");
        },
        async cost(event, trigger, player) {
            //你造成非属性伤害后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_13", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_14: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return event.hasNature("linked") && disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //你造成属性伤害后，有X%概率弃置目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_14", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_15: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            return get.distance(player, event.player) > 1;
        },
        async cost(event, trigger, player) {
            //你对距离大于1的角色造成伤害后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_15", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_16: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card, cards = event.cards;
            if(card || cards) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //你造成非游戏牌伤害后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_16", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_17: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(_status.currentPhase === player) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //你于回合外造成伤害后，有X%概率弃置目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_17", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_18: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!extGame.checkIsVcard(event)) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //你使用虚拟牌造成伤害后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_18", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_19: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            if(card.name !== 'huogong' && card.name !== 'juedou') return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            let target = trigger.player;
            const bool = target && get.itemtype(target) == 'player' && target.isIn();
            //你使用〖决斗〗或〖火攻〗造成伤害时，有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = bool ? "是否要令你对「"+ get.translation(trigger.player) +"」使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？" : 
                                    "是否要令你使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_19', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                if(bool) {
                    const nature = get.nature(trigger.card);
                    return (nature && typeof nature === "string") ? get.damageEffect(target, player, player, nature) > 0 : get.damageEffect(target, player, player) > 0;
                } else {
                    return true;
                }
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: bool ? [target] : [],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_20: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            if(card.name !== 'nanman') return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            let target = trigger.player;
            const bool = target && get.itemtype(target) == 'player' && target.isIn();
            //你使用〖南蛮入侵〗造成伤害时，有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = bool ? "是否要令你对「"+ get.translation(trigger.player) +"」使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？" : 
                                    "是否要令你使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_20', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                if(bool) {
                    const nature = get.nature(trigger.card);
                    return (nature && typeof nature === "string") ? get.damageEffect(target, player, player, nature) > 0 : get.damageEffect(target, player, player) > 0;
                } else {
                    return true;
                }
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: bool ? [target] : [],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_21: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'club') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const gainCards = event.player.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你使用梅花牌造成伤害后，你有X%概率获得目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_21", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_22: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'spade') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你使用黑桃牌造成伤害后，你有X%概率弃置目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_22", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_23: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'heart') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你使用红桃牌造成伤害后，你有X%概率回复1点体力。
            const getPrompt = async () => {
                let prompt = "是否要回复一点体力？";
                const name = await player.getSznJLCardsName("szn_weapon_23", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.recoverEffect(player, player, player) > 0;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(1);
        },
    },
    szn_weapon_24: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'heart') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你使用红桃牌造成伤害后，你有X%概率回复2点体力。
            const getPrompt = async () => {
                let prompt = (player.maxHp - player.hp === 1) ? "是否要回复一点体力？" : "是否要回复两点体力？";
                const name = await player.getSznJLCardsName("szn_weapon_24", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.recoverEffect(player, player, player) > 0;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(2);
        },
    },
    szn_weapon_25: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'heart') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你使用红桃牌造成伤害后，你有X%概率回复3点体力。
            const getPrompt = async () => {
                let prompt = "是否要回复三点体力？";
                if(player.maxHp - player.hp === 1) {
                    prompt = "是否要回复一点体力？";
                } else if(player.maxHp - player.hp === 2) {
                    prompt = "是否要回复两点体力？";
                }
                const name = await player.getSznJLCardsName("szn_weapon_25", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.recoverEffect(player, player, player) > 0;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(3);
        },
    },
    szn_weapon_26: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const suit = get.suit(card,player);
            if(!suit || suit !== 'diamond') return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //当你使用方块牌造成伤害后，你有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_26", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_27: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(_status.currentPhase !== player) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return !player.isPhaseUsing();
        },
        async cost(event, trigger, player) {
            let target = trigger.player;
            const bool = target && get.itemtype(target) == 'player' && target.isIn();
            //当你于回合内非出牌阶段造成伤害时，有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = bool ? "是否要令你对「"+ get.translation(trigger.player) +"」造成的伤害增加一点？": "是否要令你造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_27', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return bool ? get.damageEffect(target, player, player) > 0 : true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: bool ? [target] : [],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_28: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            /**@type {Player[]}*/
            const allTargets = game.players.filter(target => target.isIn());
            const cardNumlist = allTargets.map(target => target.getCards('h').length);
            const minCardNum = cardNumlist.length > 0 ? Math.min(...cardNumlist) : player.getCards('h').length;
            return player.getCards('h').length <= minCardNum;
        },
        async cost(event, trigger, player) {
            //当你造成伤害时，若你的手牌是最少的，你有X%概率摸一张牌。
            //并非唯一最少的
            const getPrompt = async () => {               
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName('szn_weapon_28', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_29: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const number = get.number(card, player);
            if(!number || typeof number != "number") return false;
            if(number >= 7) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你使用点数小于7的牌造成伤害后，有X%概率弃置目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_29", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_30: {
        audio: false,
        trigger:{
            global: ["eventNeutralized","shaMiss"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            if(!event.player || event.player !== player) return false;
            if(!event.target) return false;
            const type = get.type(card);
            const gainCards = event.target.getGainableCards(player, "he");
            return type === "trick" && gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            //你的锦囊牌被抵消时，有X%概率获得抵消者一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.target) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_30", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.target) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.target],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.target.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.target, 1, 'he', true)
            }
        },
    },
    szn_weapon_31: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.player || !event.player.isIn()) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            /**@type {Player[]}*/
            const allTargets = game.players.filter(target => target.isIn());
            const cardNumlist = allTargets.map(target => target.getCards('h').length);
            const minCardNum = cardNumlist.length > 0 ? Math.min(...cardNumlist) : event.player.getCards('h').length;
            const disCards = event.player.getDiscardableCards(player, "he");
            return event.player.getCards('h').length <= minCardNum && disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你造成伤害时，若目标手牌是最少的，你有X%概率弃置其一张牌。
            //并非唯一最少的
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_31", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_32: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.player || !event.player.isIn()) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            const gainCards = event.player.getGainableCards(player, "he");
            return gainCards.length > 0 && event.player.sex === "male";
        },
        async cost(event, trigger, player) {
            //当你对男性角色造成伤害后，有X%概率获得其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_32", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_33: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.player || !event.player.isIn()) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            const disCards = event.player.getDiscardableCards(player, "he");
            return disCards.length > 0 && event.player.sex === "female";
        },
        async cost(event, trigger, player) {
            //当你对女性角色造成伤害后，有X%概率弃置其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_33", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.player.getDiscardableCards(player, "he");
            if(disCards.length > 0) {
                await player.discardPlayerCard(trigger.player, 1, 'he', true);
            }
        },
    },
    szn_weapon_34: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const type = get.type(card);
            if(!type || type !== "trick") return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //当你使用锦囊牌造成伤害后，有X%概率摸一张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_34", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_35: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const number = get.number(card, player);
            if(!number || typeof number != "number") return false;
            if(number <= 7) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const gainCards = event.player.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你使用点数大于7的牌造成伤害后，你有X%概率获得目标一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_35", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_36: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num !== 1) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //当你造成伤害后，若伤害值为1,你有X%概率摸两张牌。
            const getPrompt = async () => {
                let prompt = "是否要摸两张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_36", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(2);
        },
    },
    szn_weapon_37: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const color = get.color(card);
            if(!color || color !== "red") return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            let target = trigger.player;
            const bool = target && get.itemtype(target) == 'player' && target.isIn();
            //当你使用红色牌造成伤害时，有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = bool ? "是否要令你对「"+ get.translation(trigger.player) +"」使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？" : 
                                    "是否要令你使用的"+ get.translation(trigger.card) +"造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_37', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                if(bool) {
                    const nature = get.nature(trigger.card);
                    return (nature && typeof nature === "string") ? get.damageEffect(target, player, player, nature) > 0 : get.damageEffect(target, player, player) > 0;
                } else {
                    return true;
                }
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: bool ? [target] : [],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_38: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const color = get.color(card);
            if(!color || color !== "black") return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            //当你使用黑色牌造成伤害时，有X%概率摸一张牌。
            const getPrompt = async () => {               
                let prompt = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName('szn_weapon_38', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_weapon_39: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            const gainCards = event.player.getGainableCards(player, "he");
            return gainCards.length > 0 && event.player.getCards("h").length > 2;
        },
        async cost(event, trigger, player) {
            //当你造成伤害后，若目标手牌数大于两张，你有X%概率获得其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」一张牌？";
                const name = await player.getSznJLCardsName("szn_weapon_39", true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                await player.gainPlayerCard(trigger.player, 1, 'he', true)
            }
        },
    },
    szn_weapon_40: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            /**@type {Player[]}*/
            const otherTargets = game.players.filter(target => target.isIn() && target !== player);
            const cardNumlist = otherTargets.map(target => target.getCards('h').length);
            const maxCardNum = cardNumlist.length > 0 ? Math.max(...cardNumlist) : 0;
            return player.getCards('h').length > maxCardNum;
        },
        async cost(event, trigger, player) {
            let target = trigger.player;
            const bool = target && get.itemtype(target) == 'player' && target.isIn();
            //当你造成伤害时，若你的手牌是唯一最多的，有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = bool ? "是否要令你对「"+ get.translation(trigger.player) +"」造成的伤害增加一点？": "是否要令你造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_40', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return bool ? get.damageEffect(target, player, player) > 0 : true;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: bool ? [target] : [],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_41: {
        audio: false,
        trigger:{
            source:["damageBegin3"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            return event.player.getCards('h').length === 0;
        },
        async cost(event, trigger, player) {
            //你对没手牌的角色造成的伤害有X%概率伤害+1。
            const getPrompt = async () => {               
                let prompt = "是否要令你对「"+ get.translation(trigger.player) +"」造成的伤害增加一点？";
                const name = await player.getSznJLCardsName('szn_weapon_41', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.damageEffect(trigger.player, player, player) > 0;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_weapon_42: {
        audio: false,
        trigger:{
            source:["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if(!event.source || event.source !== player) return false;
            if(!event.player || !event.player.isIn()) return false;
            if(!event.num || event.num <= 0) return false;
            /**@type {Player[]}*/
            const otherTargets = game.players.filter(target => target.isIn() && target !== event.player);
            const cardNumlist = otherTargets.map(target => target.getCards('h').length);
            const maxCardNum = cardNumlist.length > 0 ? Math.max(...cardNumlist) : 0;
            const gainCards = event.player.getGainableCards(player, "he");
            return event.player.getCards('h').length > maxCardNum && gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你造成伤害后，若目标手牌数是唯一最多的，你有X%概率获得其两张牌。
            const getPrompt = async () => {
                const gainCards = trigger.player.getGainableCards(player, "he");
                let gainNum = '零';
                if(gainCards.length > 0) {
                    gainNum = (gainCards.length === 1) ? '一' : '两';
                }
                let prompt = "是否要获得「"+ get.translation(trigger.player) +"」"+ gainNum + "张牌？";
                const name = await player.getSznJLCardsName('szn_weapon_42', true);
                if(name && typeof name === "string") {
                    prompt = "〖"+ name +"〗："+ prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.player) < 2;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.player.getGainableCards(player, "he");
            if(gainCards.length > 0) {
                let gainNum = 0;
                if(gainCards.length === 1) {
                    gainNum = 1;
                } else {
                    gainNum = 2;
                }
                await player.gainPlayerCard(trigger.player, gainNum, 'he', true)
            }
        },
    },
};
/** @type {Object<string, extSkill}*/
const 防具附加Skills = {
    szn_armor_01: {
        audio: false,
        trigger: {
            player: ["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if (!event.source || !event.source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            if (event.source.hp >= player.hp) return false;
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            const disCards = event.source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            let target = trigger.source;
            // 你受到〖杀〗造成伤害后，若来源体力值小于你，你有X%概率弃置其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要弃置「" + get.translation(target) + "」一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_01", true);
                if (name && typeof name === "string") {
                    prompt = "〖" + name + "〗：" + prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player
                .chooseBool(prompt)
                .set("ai", () => {
                    return get.attitude(player, target) < 2;
                })
                .forResult();
            if (getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [target], //log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const disCards = trigger.source.getDiscardableCards(player, "he");
            if (disCards.length > 0) {
                await player.discardPlayerCard(trigger.source, 1, "he", true);
            }
        },
    },
    szn_armor_02: {
        audio: false,
        trigger: {
            player: ["damageEnd"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player, name) {
            if (!event.source || !event.source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            if (!event.card || event.card.name !== "sha") return false;
            if (event.source.countCards("h") <= player.countCards("h")) return false;
            const gainCards = event.source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            let target = trigger.source;
            // 你受到〖杀〗造成伤害后，若来源手牌数大于你，你有X%概率获得其一张牌。
            const getPrompt = async () => {
                let prompt = "是否要获得「" + get.translation(target) + "」一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_02", true);
                if (name && typeof name === "string") {
                    prompt = "〖" + name + "〗：" + prompt;
                }
                return setColor(prompt);
            };
            const prompt = await getPrompt();
            const getResult = await player
                .chooseBool(prompt)
                .set("ai", () => {
                    return get.attitude(player, trigger.source) < 2;
                })
                .forResult();
            if (getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [target], // log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const gainCards = trigger.source.getGainableCards(player, "he");
            if (gainCards.length > 0) {
                await player.gainPlayerCard(trigger.source, 1, "he", true);
            }
        },
    },
    szn_armor_03: {
        audio: false,
        trigger: { global: ["shaMiss"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.name(card) !== "sha") return false;
            const source = event.player;
            if (!source || !source.isIn()) return false;
            if (event.target !== player) return false;
            if (source.hp >= player.hp) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你使用〖闪〗抵消〖杀〗后，若来源体力值小于你，你有X%概率弃置其一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_03", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_04: {
        audio: false,
        trigger: { global: ["shaMiss"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.name(card) !== "sha") return false;
            const source = event.player;
            if (!source || !source.isIn()) return false;
            if (event.target !== player) return false;
            if (source.countCards("h") <= player.countCards("h")) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你使用〖闪〗抵消〖杀〗后，若来源手牌数大于你，你有X%概率获得其一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_04", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_05: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (get.color(card) !== "red") return false;
            return event.targets && event.targets.includes(player);
        },
        async cost(event, trigger, player) {
            //你成为红色〖杀〗的目标后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_05", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_06: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (get.color(card) !== "black") return false;
            return event.targets && event.targets.includes(player);
        },
        async cost(event, trigger, player) {
            //你成为黑色〖杀〗的目标后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_06", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_07: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if (!event.num || event.num <= 0) return false;
            // 获取本回合受到伤害的历史记录
            const index = player.getHistory("damage").indexOf(event);
            return index === 1;
        },
        async cost(event, trigger, player) {
            //当你于一回合内受到第二次伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_07", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_08: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (get.nature(card, player)) return false;
            if (!event.targets || !event.targets.includes(player)) return false;
            const source = event.player;
            if (!source || !source.isIn()) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你成为普通〖杀〗的目标后，有X%概率弃置使用者一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_08", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_09: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (!get.nature(card, player)) return false;
            if (!event.targets || !event.targets.includes(player)) return false;
            const source = event.player;
            if (!source || !source.isIn()) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你成为属性〖杀〗的目标后，有X%概率获得使用者一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_09", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_10: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (!event.targets || !event.targets.includes(player)) return false;
            const source = event.player;
            return source && source.isIn() && source.sex === "female";
        },
        async cost(event, trigger, player) {
            //你成为女性角色使用〖杀〗的目标后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_10", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_11: {
        audio: false,
        trigger: { target: ["useCardToTarget"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card || card.name !== "sha") return false;
            if (!event.targets || !event.targets.includes(player)) return false;
            const source = event.player;
            if (!source || !source.isIn() || source.sex !== "male") return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你成为男性角色使用〖杀〗的目标后，有X%概率弃置使用者一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_11", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_12: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            if (get.distance(player, source) > 1) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //你受到距离1的角色造成的伤害后，有X%概率弃置来源一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_12", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_13: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if (!event.num || event.num <= 0) return false;
            return !event.hasNature("linked");
        },
        async cost(event, trigger, player) {
            //你受到非属性伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_13", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_14: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            if (!event.hasNature("linked")) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //你受到属性伤害后，有X%概率弃置目标一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_14", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_15: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            return get.distance(player, source) > 1;
        },
        async cost(event, trigger, player) {
            //你受到距离大于1的角色造成的伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_15", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_16: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if (event.card) return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //你受到非游戏牌伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_16", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_17: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if (_status.currentPhase !== player) return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //你于回合内受到伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_17", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_18: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            const cards = card.cards;
            if (!cards || !Array.isArray(cards) || cards.length > 0) return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //你受到虚拟牌造成的伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_18", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_19: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            return (card.name === "huogong" || card.name === "juedou") && event.num > 0;
        },
        async cost(event, trigger, player) {
            //你受到〖决斗〗或〖火攻〗造成的伤害时，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_19", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_20: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            return card.name === "nanman" && event.num > 0;
        },
        async cost(event, trigger, player) {
            //你受到〖南蛮入侵〗造成的伤害时，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_20", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_21: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "club") return false;
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到梅花牌造成伤害后，你有X%概率获得来源一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_21", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_22: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "spade") return false;
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到黑桃牌造成伤害后，你有X%概率弃置来源一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_22", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_23: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "heart") return false;
            return event.num > 0 && player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你受到红桃牌造成伤害后，你有X%概率回复1点体力。
            const prompt = await (async () => {
                let p = "是否要回复1点体力？";
                const name = await player.getSznJLCardsName("szn_armor_23", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.recoverEffect(player, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(1);
        },
    },
    szn_armor_24: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "heart") return false;
            return event.num > 0 && player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你受到红桃牌造成伤害后，你有X%概率回复2点体力。
            const prompt = await (async () => {
                let need = player.maxHp - player.hp;
                let p = need === 1 ? "是否要回复1点体力？" : "是否要回复2点体力？";
                const name = await player.getSznJLCardsName("szn_armor_24", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.recoverEffect(player, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(2);
        },
    },
    szn_armor_25: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "heart") return false;
            return event.num > 0 && player.hp < player.maxHp;
        },
        async cost(event, trigger, player) {
            //当你受到红桃牌造成伤害后，你有X%概率回复3点体力。
            const prompt = await (async () => {
                let need = player.maxHp - player.hp;
                let p = "是否要回复3点体力？";
                if (need === 1) p = "是否要回复1点体力？";
                else if (need === 2) p = "是否要回复2点体力？";
                const name = await player.getSznJLCardsName("szn_armor_25", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.recoverEffect(player, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.recover(3);
        },
    },
    szn_armor_26: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.suit(card, player) !== "diamond") return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //当你受到方块牌造成伤害后，你有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_26", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_27: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || source === player) return false;
            if (source.isPhaseUsing()) return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当受到其他角色非出牌阶段造成伤害时，有X%概率伤害-1。
            const prompt = await (async () => {
                let p = `是否要令「${get.translation(source)}」对你造成的伤害减少1点？`;
                const name = await player.getSznJLCardsName("szn_armor_27", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.damageEffect(player, source, player) < 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: source ? [source] : [] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const num = trigger.num;
            trigger.num = Math.max(num - 1, 0);
        },
    },
    szn_armor_28: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if (!event.num || event.num <= 0) return false;
            const players = game.players.filter(p => p.isIn());
            const counts = players.map(p => p.countCards("h"));
            const min = Math.min(...counts);
            return player.countCards("h") <= min;
        },
        async cost(event, trigger, player) {
            //当你受到伤害时，若你的手牌是最少的，你有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_28", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_29: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            const num = get.number(card, player);
            if (typeof num !== "number" || num >= 7) return false;
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到点数小于7的牌造成伤害后，有X%概率弃置来源一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_29", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_30: {
        audio: false,
        trigger: { global: ["eventNeutralized", "shaMiss"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.type(card) !== "trick") return false;
            const source = event.player;
            if (!source || !source.isIn()) return false;
            if(!event.target || event.target !== player) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.player;
            //你抵消锦囊牌时，有X%概率获得使用者一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_30", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.player;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_31: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const players = game.players.filter(p => p.isIn());
            const counts = players.map(p => p.countCards("h"));
            const min = Math.min(...counts);
            if (source.countCards("h") > min) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害时，若来源手牌是最少的，你有X%概率弃置来源一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_31", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_32: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn() || source.sex !== "female") return false;
            if (!event.num || event.num <= 0) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你受到女性角色造成的伤害后，有X%概率弃置来源一张牌。
            const source = trigger.source;
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_32", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_33: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn() || source.sex !== "male") return false;
            if (!event.num || event.num <= 0) return false;
            const disCards = source.getDiscardableCards(player, "he");
            return disCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到男性角色造成的伤害后，有X%概率弃置来源一张牌。
            const prompt = await (async () => {
                let p = `是否要弃置「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_33", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const disCards = source.getDiscardableCards(player, "he");
            if (disCards.length) await player.discardPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_34: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.type(card) !== "trick") return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //当你受到锦囊牌造成的伤害后，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_34", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_35: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            const num = get.number(card, player);
            if (typeof num !== "number" || num <= 7) return false;
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你受到点数大于7的牌造成的伤害后，你有X%概率获得来源一张牌。
            const source = trigger.source;
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_35", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_36: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return event.num === 1;
        },
        async cost(event, trigger, player) {
            //当你受到伤害后，若伤害值为1,你有X%概率摸两张牌。
            const prompt = await (async () => {
                let p = "是否要摸两张牌？";
                const name = await player.getSznJLCardsName("szn_armor_36", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(2);
        },
    },
    szn_armor_37: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.color(card) !== "red") return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //当你受到红色牌造的成伤害时，有X%概率伤害-1。
            const source = trigger.source;
            const prompt = await (async () => {
                let p = source ? `是否要令「${get.translation(source)}」对你造成的伤害减少1点？` : "是否要令你受到的伤害减少1点？";
                const name = await player.getSznJLCardsName("szn_armor_37", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => {
                    if (!source) return get.damageEffect(player, player, player) < 0;
                    return get.damageEffect(player, source, player) < 0;
                })
                .forResult();
            if (result.bool) event.result = { bool: true, targets: source ? [source] : [] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const num = trigger.num;
            trigger.num = Math.max(num - 1, 0);
        },
    },
    szn_armor_38: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            if (!card) return false;
            if (get.color(card) !== "black") return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            //当你受到黑色牌造成的伤害时，有X%概率摸一张牌。
            const prompt = await (async () => {
                let p = "是否要摸一张牌？";
                const name = await player.getSznJLCardsName("szn_armor_38", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_armor_39: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            if (source.countCards("h") <= 2) return false;
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害后，若来源手牌数大于两张，你有X%概率获得来源一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_39", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_40: {
        audio: false,
        trigger: { player: ["damageBegin4"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const others = game.players.filter(p => p.isIn() && p !== player);
            const myCount = player.countCards("h");
            for (const p of others) {
                if (p.countCards("h") >= myCount) return false;
            }
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害时，若你的手牌是唯一最多的，你有X%概率获得来源一张牌。
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」一张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_40", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length) await player.gainPlayerCard(source, 1, "he", true);
        },
    },
    szn_armor_41: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            return source.countCards("h") === 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害后，若来源没有手牌，你有X%概率对其造成1点伤害。
            const prompt = await (async () => {
                let p = `是否要对「${get.translation(source)}」造成1点伤害？`;
                const name = await player.getSznJLCardsName("szn_armor_41", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.damageEffect(source, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            if (source && source.isIn()) {
                await source.damage(player, 1);
            }
        },
    },
    szn_armor_42: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            return source.countCards("h") === 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害后，若来源没有手牌，你有X%概率对其造成2点伤害。
            const prompt = await (async () => {
                let p = `是否要对「${get.translation(source)}」造成2点伤害？`;
                const name = await player.getSznJLCardsName("szn_armor_42", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.damageEffect(source, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            if (source && source.isIn()) {
                await source.damage(player, 2);
            }
        },
    },
    szn_armor_43: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            return source.countCards("h") === 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害后，若来源没有手牌，你有X%概率对其造成3点伤害。
            const prompt = await (async () => {
                let p = `是否要对「${get.translation(source)}」造成3点伤害？`;
                const name = await player.getSznJLCardsName("szn_armor_43", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.damageEffect(source, player, player) > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            if (source && source.isIn()) {
                await source.damage(player, 3);
            }
        },
    },
    szn_armor_44: {
        audio: false,
        trigger: { player: ["damageEnd"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const source = event.source;
            if (!source || !source.isIn()) return false;
            if (!event.num || event.num <= 0) return false;
            const others = game.players.filter(p => p.isIn() && p !== source);
            const sourceCount = source.countCards("h");
            for (const p of others) {
                if (p.countCards("h") >= sourceCount) return false;
            }
            const gainCards = source.getGainableCards(player, "he");
            return gainCards.length > 0;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            //当你受到伤害后，若来源手牌数是唯一最多的，你有X%概率获得其两张牌。
            const gainCards = source.getGainableCards(player, "he");
            const gainNum = gainCards.length === 1 ? "一" : "两";
            const prompt = await (async () => {
                let p = `是否要获得「${get.translation(source)}」${gainNum}张牌？`;
                const name = await player.getSznJLCardsName("szn_armor_44", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => get.attitude(player, source) < 2)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [source] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const source = trigger.source;
            const gainCards = source.getGainableCards(player, "he");
            if (gainCards.length > 0) {
                const gainNum = gainCards.length === 1 ? 1 : 2;
                await player.gainPlayerCard(source, gainNum, "he", true);
            }
        },
    },
};
/** @type {Object<string, extSkill}*/
const 宝物附加Skills = {
    szn_gift_01: {
        audio: false,
        trigger: { player: ["phaseDrawBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return !event.numFixed;
        },
        async cost(event, trigger, player) {
            //摸牌阶段，有X%的概率额外摸一张牌。
            const prompt = await (async () => {
                let p = `是否要额外摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_01", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            trigger.num ++;
        },
    },
    szn_gift_02: {
        audio: false,
        trigger: { player: ["phaseJudgeBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const judges = player.getCards('j');
            return judges.length > 0;
        },
        async cost(event, trigger, player) {
            //判定阶段，有X%的概率随机弃置一张判定区里的牌。
            const prompt = await (async () => {
                let p = `是否要随机弃置一张判定区里的牌？`;
                const name = await player.getSznJLCardsName("szn_gift_02", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => player.getbadJudges(player).length > 0)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const judges = player.getCards('j');
            if (judges.length > 0) {
                const card = judges.randomGet();
                await player.discard(card);
            }
        },
    },
    szn_gift_03: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const type = get.type(event.card);
            if(type !== "equip") return false;
            const subtype = get.subtype(event.card);
            if(!subtype) return false;
            return subtype === "equip2";
        },
        async cost(event, trigger, player) {
            //你使用防具牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_03", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_04: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const type = get.type(event.card);
            if(type !== "equip") return false;
            const subtype = get.subtype(event.card);
            if(!subtype) return false;
            const list = ["equip3", "equip4", "equip6"];
            if(!list.includes(subtype)) return false;
            if(subtype === "equip6") {
                const subtypes = get.subtypes(event.card);
                return subtypes.includes("equip3") || subtypes.includes("equip4");
            }
            return true;
        },
        async cost(event, trigger, player) {
            //你使用坐骑牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_04", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_05: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = get.number(event.card, player);
            if(!number || typeof number != "number") return false;
            return number === 13;
        },
        async cost(event, trigger, player) {
            //你使用点数为K的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_05", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_06: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = getCardNameNum(event.card, player);
            return number >= 2 && number <= 3;
        },
        async cost(event, trigger, player) {
            //你使用2~3个字的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_06", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_07: {
        audio: false,
        trigger: { player: ["respondBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.name(event.card, player) === "sha";
        },
        async cost(event, trigger, player) {
            //你打出〖杀〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_07", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_08: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(_status.currentPhase === player) return false;
            const type = get.type(event.card);
            const list = ["trick","delay"];
            return list.includes(type);
        },
        async cost(event, trigger, player) {
            //你于回合外使用锦囊牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_08", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_09: {
        audio: false,
        trigger: { player: ["phaseZhunbeiBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const cards = Array.from(ui.cardPile.childNodes);
            return cards.length > 0;
        },
        async cost(event, trigger, player) {
            //准备阶段，有X%的概率观看牌堆顶两张牌并以任意顺序放回。
            const prompt = await (async () => {
                const cards = Array.from(ui.cardPile.childNodes);
                let str = cards.length === 1? "一" : "两";
                let p = `是否要观看牌堆顶${str}张牌并以任意顺序放回？`;
                const name = await player.getSznJLCardsName("szn_gift_09", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const cards = Array.from(ui.cardPile.childNodes);
            const setnum = Math.min(2, cards.length);
            const topcards = get.cards(setnum);
            await game.cardsGotoOrdering(topcards);
            const skillName = await (async () => {
                let p = ``;
                const name = await player.getSznJLCardsName(event, true);
                if (name && typeof name === "string") p = `〖${name}〗`;
                return setColor(p);
            })();
            const prompt = await (async () => {
                let p = `请以任意顺序放回〖牌堆顶〗！`;
                const name = await player.getSznJLCardsName(event, true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const lists = [prompt,topcards];
            const Moveresult = await player.chooseToMove(skillName,true).set("list", [lists]).set("filterMove", (from, to, moved) => {
                return true;
            }).set('filterOk', (moved) => {
                return true;
            }).set("processAI", (list) => {
                /**@type {Card[]} */
                const cards = list[0][1];
                /**根据当前阶段，从剩余阶段中检查玩家是否含有对应阶段 */
                const checkHasPhase = (nowPhase, findPhase) => {
                    const phase = trigger.getParent("phase");
                    if(phase && phase.player && phase.player === player && phase.phaseList) {
                        /**@type {string[]} */
                        const phaseList = phase.phaseList;
                        const index = phaseList.indexOf(nowPhase);
                        if (index === -1) return phaseList.includes(findPhase);
                        if (index === phaseList.length - 1) return false;
                        const 剩余阶段列表 = phaseList.slice(index + 1);
                        return 剩余阶段列表.includes(findPhase);
                    } else {
                        return false;
                    }
                };
                const resultAIfunc = () => {
                    const next = player.getNext();
                    if (next && get.itemtype(next) == "player") {
                        const isFriend = get.attitude(player, next) >= 2;
                        const judges = next.getCards('j');
                        if(judges && judges.length) {
                            const bool = isFriend ? false : true;
                            /**@type {Card[]} */
                            const cheats = player.changeJudgesResult(judges,cards,bool);//令判定牌失效或生效的卡牌
                            const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => {
                                return isFriend ? get.value(b, next) - get.value(a, next) : get.value(a, next) - get.value(b, next);
                            });
                            return [cheats.concat(排序剩余卡片)];
                        } else {
                            const sorted = cards.sort((a, b) => {
                                return isFriend ? get.value(b, next) - get.value(a, next) : get.value(a, next) - get.value(b, next);
                            });
                            return [sorted];
                        }
                    } else {
                        const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                        return [sorted];
                    }
                };
                if(checkHasPhase('phaseZhunbei', 'phaseJudge')) {
                    const judges = player.getCards('j');
                    if (judges && judges.length) {
                        const cheats = player.changeJudgesResult(judges,cards,false);//令判定牌失效的卡牌
                        const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => get.value(b, player) - get.value(a, player));
                        return [cheats.concat(排序剩余卡片)];
                    } else {
                        if(checkHasPhase('phaseZhunbei', 'phaseDraw') || checkHasPhase('phaseZhunbei', 'phaseUse')) {
                            const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                            return [sorted];
                        } else {
                            return resultAIfunc();
                        }
                    }
                } else if(checkHasPhase('phaseZhunbei', 'phaseDraw') || checkHasPhase('phaseZhunbei', 'phaseUse')) {
                    const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                    return [sorted];
                } else {
                    return resultAIfunc();
                }
            }).set('forced', true).forResult();
            if (Moveresult.bool) {
                const cards = Moveresult.moved[0];
                if (cards.length > 0) {
                    await player.chooseCardsToPile(cards,'top');
                }
            }
        },
    },
    szn_gift_10: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.name(event.card, player) === "jiu";
        },
        async cost(event, trigger, player) {
            //你使用〖酒〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_10", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_11: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.name(event.card, player) === "guohe";
        },
        async cost(event, trigger, player) {
            //你使用〖过河拆桥〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_11", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_12: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.name(event.card, player) === "shunshou";
        },
        async cost(event, trigger, player) {
            //你使用〖顺手牵羊〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_12", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_13: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.type(event.card) === "delay";
        },
        async cost(event, trigger, player) {
            //你使用延时类锦囊牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_13", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_14: {
        audio: false,
        trigger: { player: ["phaseJieshuBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const cards = Array.from(ui.cardPile.childNodes);
            return cards.length > 0;
        },
        async cost(event, trigger, player) {
            //结束阶段，有X%的概率观看牌堆顶两张牌并以任意顺序放回。
            const prompt = await (async () => {
                const cards = Array.from(ui.cardPile.childNodes);
                let str = cards.length === 1? "一" : "两";
                let p = `是否要观看牌堆顶${str}张牌并以任意顺序放回？`;
                const name = await player.getSznJLCardsName("szn_gift_14", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const cards = Array.from(ui.cardPile.childNodes);
            const setnum = Math.min(2, cards.length);
            const topcards = get.cards(setnum);
            await game.cardsGotoOrdering(topcards);
            const skillName = await (async () => {
                let p = ``;
                const name = await player.getSznJLCardsName(event, true);
                if (name && typeof name === "string") p = `〖${name}〗`;
                return setColor(p);
            })();
            const prompt = await (async () => {
                let p = `请以任意顺序放回〖牌堆顶〗！`;
                const name = await player.getSznJLCardsName(event, true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const lists = [prompt,topcards];
            const Moveresult = await player.chooseToMove(skillName,true).set("list", [lists]).set("filterMove", (from, to, moved) => {
                return true;
            }).set('filterOk', (moved) => {
                return true;
            }).set("processAI", (list) => {
                /**@type {Card[]} */
                const cards = list[0][1];
                /**根据当前阶段，从剩余阶段中检查玩家是否含有对应阶段 */
                const checkHasPhase = (nowPhase, findPhase) => {
                    const phase = trigger.getParent("phase");
                    if(phase && phase.player && phase.player === player && phase.phaseList) {
                        /**@type {string[]} */
                        const phaseList = phase.phaseList;
                        const index = phaseList.indexOf(nowPhase);
                        if (index === -1) return phaseList.includes(findPhase);
                        if (index === phaseList.length - 1) return false;
                        const 剩余阶段列表 = phaseList.slice(index + 1);
                        return 剩余阶段列表.includes(findPhase);
                    } else {
                        return false;
                    }
                };
                const resultAIfunc = () => {
                    const next = player.getNext();
                    if (next && get.itemtype(next) == "player") {
                        const isFriend = get.attitude(player, next) >= 2;
                        const judges = next.getCards('j');
                        if(judges && judges.length) {
                            const bool = isFriend ? false : true;
                            /**@type {Card[]} */
                            const cheats = player.changeJudgesResult(judges,cards,bool);//令判定牌失效或生效的卡牌
                            const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => {
                                return isFriend ? get.value(b, next) - get.value(a, next) : get.value(a, next) - get.value(b, next);
                            });
                            return [cheats.concat(排序剩余卡片)];
                        } else {
                            const sorted = cards.sort((a, b) => {
                                return isFriend ? get.value(b, next) - get.value(a, next) : get.value(a, next) - get.value(b, next);
                            });
                            return [sorted];
                        }
                    } else {
                        const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                        return [sorted];
                    }
                };
                if(checkHasPhase('phaseJieshu', 'phaseJudge')) {
                    const judges = player.getCards('j');
                    if (judges && judges.length) {
                        const cheats = player.changeJudgesResult(judges,cards,false);//令判定牌失效的卡牌
                        const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => get.value(b, player) - get.value(a, player));
                        return [cheats.concat(排序剩余卡片)];
                    } else {
                        if(checkHasPhase('phaseJieshu', 'phaseDraw') || checkHasPhase('phaseJieshu', 'phaseUse')) {
                            const sorted = cards.sort((a, b) => get.value(b, player) - get.value(a, player));
                            return [sorted];
                        } else {
                            return resultAIfunc();
                        }
                    }
                } else {
                    return resultAIfunc();
                }
            }).set('forced', true).forResult();
            if (Moveresult.bool) {
                const cards = Moveresult.moved[0];
                if (cards.length > 0) {
                    await player.chooseCardsToPile(cards,'top');
                }
            }
        },
    },
    szn_gift_15: {
        audio: false,
        trigger: { player: ["equipAfter"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const evt = event.getl(player);
            return evt && evt.es && evt.es.length > 0;
        },
        async cost(event, trigger, player) {
            //你替换装备区的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_15", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_16: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.name(event.card, player) === "wuxie";
        },
        async cost(event, trigger, player) {
            //你使用〖无懈可击〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_16", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_17: {
        audio: false,
        trigger: { 
            player: ["loseAfter"],
            global: ["loseAsyncAfter"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(event.type !== "discard") return false;
            const evt = event.getl(player);
            return evt && evt.hs && evt.hs.length > 1;
        },
        async cost(event, trigger, player) {
            //你一次性弃置多张手牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_17", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_18: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            const suit = get.suit(card, player);
            return get.name(card, player) === "shan" && suit === "heart";
        },
        async cost(event, trigger, player) {
            //你使用红桃〖闪〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_18", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_19: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const card = event.card;
            return get.name(card, player) === "juedou";
        },
        async cost(event, trigger, player) {
            //你使用〖决斗〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_19", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_20: {
        audio: false,
        trigger: { player: ["phaseZhunbeiBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return player.getCards("h").length == 0;
        },
        async cost(event, trigger, player) {
            //准备阶段，若你没有手牌，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_20", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_21: {
        audio: false,
        trigger: { player: ["phaseJieshuBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return player.getCards("h").length < player.hp;
        },
        async cost(event, trigger, player) {
            //结束阶段，若你的手牌数小于体力值，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_21", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_22: {
        audio: false,
        trigger: { player: ["phaseJieshuBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return player.getCards("h").length > player.hp;
        },
        async cost(event, trigger, player) {
            //结束阶段，若你的手牌数大于体力值，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_22", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_23: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const type = get.type(event.card);
            if(type !== "equip") return false;
            const subtype = get.subtype(event.card);
            if(!subtype) return false;
            return subtype === "equip1";
        },
        async cost(event, trigger, player) {
            //你使用武器牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_23", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_24: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(_status.currentPhase === player) return false;
            return get.name(event.card, player) === "tao";
        },
        async cost(event, trigger, player) {
            //你于回合外使用〖桃〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_24", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_25: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(_status.currentPhase !== player) return false;
            return get.name(event.card, player) === "tao";
        },
        async cost(event, trigger, player) {
            //你于回合内使用〖桃〗时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_25", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_26: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = getCardNameNum(event.card, player);
            return number >= 4 && number <= 5;
        },
        async cost(event, trigger, player) {
            //你使用4~5个字的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_26", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_27: {
        audio: false,
        trigger: { player: ["drawBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(_status.currentPhase === player) return false;
            const cards = player.getCardsform_new("discardPile",true);
            return cards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你于回合外从牌堆摸牌时，有X%的概率从弃牌堆随机获得一张牌。
            const prompt = await (async () => {
                let p = `是否要从「弃牌堆」随机获得一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_27", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            const cards = player.getCardsform_new("discardPile",true);
            if(cards.length > 0){
                await player.gain(cards[0], "gain2")
            }
        },
    },
    szn_gift_28: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.tag(event.card, "damage") >= 1;
        },
        async cost(event, trigger, player) {
            //当你使用伤害牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_28", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_29: {
        audio: false,
        trigger: { 
            player: ["gainAfter"],
            global: ["equipAfter","addJudgeAfter","loseAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            /**@type {Card[]} */
            const cards = event.getg(player);
            if(cards && cards.length > 0){
                /**@type {Player[]} */
                const targets = game.players.filter(o => o !== player);
                for(const target of targets){
                    const evt = event.getl(target);
                    if(evt) {
                        /**@type {Card[]} */
                        const xcards = evt.cards;
                        return cards.some(card => xcards.includes(card));
                    }
                }
                return false;
            }
            return false;
        },
        async cost(event, trigger, player) {
            //当你从其他角色处获得牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_29", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_30: {
        audio: false,
        trigger: { 
            player: ["loseAfter"],
            global: ["loseAsyncAfter"],
        },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            if(_status.currentPhase !== player) return false;
            if(event.type !== "discard") return false;
            const evt = event.getl(player);
            return evt && evt.cards && evt.cards.length > 0;
        },
        async cost(event, trigger, player) {
            //当你于回合内弃置牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_30", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_31: {
        audio: false,
        trigger: { player: ["recoverBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return _status.currentPhase === player;
        },
        async cost(event, trigger, player) {
            //当你于回合内回复体力时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_31", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_32: {
        audio: false,
        trigger: { player: ["phaseZhunbeiBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return player.getCards("h").length < player.hp;
        },
        async cost(event, trigger, player) {
            //准备阶段，若你的手牌数小于体力值，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_32", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_33: {
        audio: false,
        trigger: { player: ["phaseZhunbeiBegin"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return player.getCards("h").length > player.hp;
        },
        async cost(event, trigger, player) {
            //准备阶段，若你的手牌数大于体力值，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_33", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_34: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = get.number(event.card, player);
            if(!number || typeof number !== "number") return false;
            return number >= 1 && number <= 4;
        },
        async cost(event, trigger, player) {
            //你使用点数为A~4的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_34", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_35: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = get.number(event.card, player);
            if(!number || typeof number !== "number") return false;
            return number >= 5 && number <= 8;
        },
        async cost(event, trigger, player) {
            //你使用点数为5~8的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_35", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_36: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = get.number(event.card, player);
            if(!number || typeof number !== "number") return false;
            return number >= 9 && number <= 12;
        },
        async cost(event, trigger, player) {
            //你使用点数为9~Q的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_36", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_37: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const number = getCardNameNum(event.card, player);
            return number === 1;
        },
        async cost(event, trigger, player) {
            //你使用一个字的牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_37", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_38: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            return get.tag(event.card, "damage") < 1 || !get.tag(event.card, "damage");
        },
        async cost(event, trigger, player) {
            //当你使用非伤害牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_38", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_39: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const suit = get.suit(event.card, player);
            return suit === "heart";
        },
        async cost(event, trigger, player) {
            //你使用红桃牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_39", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_40: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const suit = get.suit(event.card, player);
            return suit === "spade";
        },
        async cost(event, trigger, player) {
            //你使用黑桃牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_40", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_41: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const suit = get.suit(event.card, player);
            return suit === "club";
        },
        async cost(event, trigger, player) {
            //你使用梅花牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_41", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
    szn_gift_42: {
        audio: false,
        trigger: { player: ["useCard"] },
        firstDo: true,
        charlotte: true,
        locked: false,
        popup: false,
        filter(event, player) {
            const suit = get.suit(event.card, player);
            return suit === "diamond";
        },
        async cost(event, trigger, player) {
            //你使用方块牌时，有X%的概率摸一张牌。
            const prompt = await (async () => {
                let p = `是否要摸一张牌？`;
                const name = await player.getSznJLCardsName("szn_gift_42", true);
                if (name && typeof name === "string") p = `〖${name}〗：${p}`;
                return setColor(p);
            })();
            const result = await player
                .chooseBool(prompt)
                .set("ai", () => true)
                .forResult();
            if (result.bool) event.result = { bool: true, targets: [player] };
        },
        async content(event, trigger, player) {
            await player.popupSznJLCardsSkills(event);
            await player.draw(1);
        },
    },
};
const setSznJLCardsbasicSkills = async () => {
    const skills = {...basicSkills,};
    for (const name in skills) {
        //添加技能时不让技能显示在玩家身上。
        if (!skills[name]["nopop"]) skills[name]["nopop"] = true;
        if (!skills[name]["cardSkill"]) skills[name]["cardSkill"] = true;
        //设定为将灵技,目的是为了本扩肉鸽模式某个设定不被清除技能
        if (!skills[name]["jianglingSkill"]) skills[name]["jianglingSkill"] = true;
        const categories = skills[name]["categories"];
        if(!categories || typeof categories != "function") {
            skills[name]["categories"] = function (skill, player) {
                const info = get.info(skill);
                if(info.jianglingSkill && info.jianglingSkill == true) return ["将灵技"];
                return [];
            }
        }
    }
    return skills;
};
const setSznJLCardsOtherSkills = async () => {
    const skills = {...武器附加Skills,...防具附加Skills,...宝物附加Skills,};
    /**统一增加SKILLs对象中的概率数字 */
    const step1 = async() => { 
        for (const name in skills) {
            if (!skills[name]["probability"]) skills[name]["probability"] = 0;
            //添加技能时不让技能显示在玩家身上。
            if (!skills[name]["nopop"]) skills[name]["nopop"] = true;
            if (!skills[name]["cardSkill"]) skills[name]["cardSkill"] = true;
            //设定为将灵技,目的是为了本扩肉鸽模式某个设定不被清除技能
            if (!skills[name]["jianglingSkill"]) skills[name]["jianglingSkill"] = true;
            const categories = skills[name]["categories"];
            if(!categories || typeof categories != "function") {
                skills[name]["categories"] = function (skill, player) {
                    const info = get.info(skill);
                    if(info.jianglingSkill && info.jianglingSkill == true) return ["将灵技"];
                    return [];
                }
            }
        }
    };
    await step1();   
    /**从储存数据中获取概率数字并更新附加技能对象 */
    const step2 = async () => {
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if (!config) return;
        const getSznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
        if (!getSznJLCards) return;
        for (const cardName in getSznJLCards) {
            const probabilitySkills = getSznJLCards[cardName]["probabilitySkills"];
            if (probabilitySkills) {
                for(const skillName in probabilitySkills) {
                    const probability = probabilitySkills[skillName];
                    if (skills[skillName]) {
                        skills[skillName]["probability"] = probability;
                    }
                }
            }
        }
    };
    await step2();
    /**统一代理SKILLs对象中的filter函数，并增加前置概率触发条件 */
    const step3 = async() => {
        if(!extLib.storage['_SznJLCards']) extLib.storage['_SznJLCards'] = {};
        for (const name in skills) {
            if (!skills[name]["filter"]) skills[name]["filter"] = function (event, player, name) {};
            extLib.storage['_SznJLCards'][name] = skills[name]["filter"];
            skills[name]["filter"] = new Proxy(extLib.storage['_SznJLCards'][name], {
                apply(target, thisArg, argumentsList) {
                    const probability = get.info(name).probability;
                    if(!probability || typeof probability != "number") lib.skill[name]["probability"] = 0;//兜底
                    const newProbability =  get.info(name).probability;
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    if(newProbability <= 0) return false;
                    if (Math.random() <= newProbability / 100) {
                        return result;
                    } else {
                        return false;
                    }
                },
            });
        }
    };
    await step3();
    return skills;
};
/**将灵装备基础技能*/
const sznJLCardsBasicSkills = await setSznJLCardsbasicSkills();
/**将灵装备附加词条技能*/
const sznJLCardsOtherSkills = await setSznJLCardsOtherSkills();
const sznJLCardsSkills = {...markSkills, ...sznJLCardsBasicSkills, ...sznJLCardsOtherSkills};
export default sznJLCardsSkills;