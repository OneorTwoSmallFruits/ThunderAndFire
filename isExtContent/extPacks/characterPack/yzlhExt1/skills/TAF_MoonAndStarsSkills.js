import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
const 星八阵 = setColor("与「坎丨艮丨震丨巽丨离丨坤丨兑丨乾」点数相同的牌，可以当对应的「无懈丨过河丨铁索丨顺手丨火攻丨南蛮丨无中丨万箭」使用或打出，并可随机获得一张两仪牌然后移除该项。");
/** @type {Object<string, extSkill>}*/
export const TAF_MoonAndStarsSkills = {
    //司马徽
    iceshuijing: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #EE9A00>水镜</font>",
        intro:{
            name:"<font color= #EE9A00>水镜</font>",
            mark:function(dialog, storage, player) {
                if (player.storage.iceshuijing) {
                    const {useCardToPlayer, useCardToTarget} = player.storage.iceshuijing;
                    dialog.addText(setColor('被指定：'));
                    if(useCardToTarget && useCardToTarget.length > 0) {
                        dialog.addAuto(useCardToTarget);
                    }
                    dialog.addText(setColor('你指定：'));
                    if(useCardToPlayer && useCardToPlayer.length > 0) {
                        dialog.addAuto(useCardToPlayer);
                    }
                } else {
                    dialog.addText(setColor('无「水镜」牌！'));
                }
            },
            markcount:function(storage, player) {
                if (player.storage.iceshuijing) {
                    const {useCardToPlayer, useCardToTarget} = player.storage.iceshuijing;
                    return useCardToPlayer.length + useCardToTarget.length;
                } else {
                    return 0;
                }
            },
        },
        mod: {
            maxHandcard: function (player, num) {
                let addNum = 0;
                if (player.storage.iceshuijing) {
                    const {useCardToPlayer, useCardToTarget} = player.storage.iceshuijing;
                    addNum = useCardToPlayer.length + useCardToTarget.length;
                }
                return num + Math.max(1, addNum);
            },
        },
        trigger: {
            player: ["useCardToPlayer"],
            target: ["useCardToTarget"],
        },
        async init(player, skill) {
            if(!player.storage.iceshuijing) player.storage.iceshuijing = {
                useCardToPlayer: [],
                useCardToTarget: [],
            };
        },
        async onremove(player, skill) {
            
        },
        locked: false,
        filter: function (event, player,name) {
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            if(name === "useCardToPlayer") {
                const type = get.type(event.card);
                if(type !== "basic") return false;
                const evts = player.getAllHistory("useCard", evt => {
                    /**@type {GameEvent []} */
                    const childEvents = evt.childEvents;
                    if(childEvents && childEvents.length > 0) {
                        const findChild = childEvents.find(child => child.name === "useCardToPlayer");
                        if(findChild) {
                            const childTargets = findChild.targets;
                            if(!childTargets || childTargets.length === 0) return false;
                            const cardx = findChild.card;
                            if(!cardx) return false;
                            return get.type(cardx) === "basic";
                        }
                    }
                    return false;
                });
                const usedNum = evts.length;
                return usedNum % 2 === 0;//当你第偶数次使用基本牌指定目标时
            } else if(name === "useCardToTarget") {
                if(!targets.includes(player)) return false;
                const type = get.type(event.card);
                if(type !== "delay" && type !== "trick") return false;
                /**@type {Player} */
                const target = event.player;
                if(target === player) return false;
                const evts = target.getAllHistory("useCard", evt => {
                    /**@type {GameEvent []} */
                    const childEvents = evt.childEvents;
                    if(childEvents && childEvents.length > 0) {
                        const findChild = childEvents.find(child => child.name === "useCardToTarget");
                        if(findChild) {
                            const childTargets = findChild.targets;
                            if(!childTargets || childTargets.length === 0) return false;
                            if(!childTargets.includes(player)) return false;
                            const cardx = findChild.card;
                            if(!cardx) return false;
                            const typex = get.type(cardx);
                            if(typex !== "delay" && typex !== "trick") return false;
                            /**@type {Player} */
                            const target = findChild.player;
                            return target !== player;
                        }
                    }
                    return false;
                });
                const usedNum = evts.length;
                return usedNum % 2 === 1;//当其他角色第奇数次使用锦囊牌指定目标(包含你)时
            }
        },
        async cost(event, trigger, player) {
            const setResult = { bool:false, targets:[], cards:[] };
            const name = event.triggername;
            const findScards = (trigger) => {
                const sCards = [];
                const card = trigger.card, cards = trigger.cards;
                if(card && card.cards && card.cards.length > 0) {
                    for(const cardx of card.cards) {
                        if(get.itemtype(cardx) == 'card' && !sCards.includes(cardx)) sCards.push(cardx);
                    }
                }
                if(cards && cards.length > 0) {
                    for(const cardx of cards) {
                        if(get.itemtype(cardx) == 'card' && !sCards.includes(cardx)) sCards.push(cardx);
                    }
                }
                return sCards;
            };
            if(name === "useCardToPlayer") {
                const sCards = findScards(trigger);
                player.storage.iceshuijing.useCardToPlayer = sCards;
                player.markSkill("iceshuijing");
                /**@type {Card[]} */
                const useCardToTarget = player.storage.iceshuijing.useCardToTarget;
                if(useCardToTarget && useCardToTarget.length > 0) {
                    setResult.bool = true;
                    /**@type {Card[]} */
                    const allPileCards = player.getCardsform_new('allPile');
                    for(const cardx of allPileCards) {
                        if(useCardToTarget.includes(cardx)) setResult.cards.push(cardx);
                    }
                }
            } else if(name === "useCardToTarget") {
                const sCards = findScards(trigger);
                player.storage.iceshuijing.useCardToTarget = sCards;
                player.markSkill("iceshuijing");
                /**@type {Card[]} */
                const useCardToPlayer = player.storage.iceshuijing.useCardToPlayer;
                if(useCardToPlayer && useCardToPlayer.length > 0) {
                    setResult.bool = true;
                    /**@type {Card[]} */
                    const allPileCards = player.getCardsform_new('allPile');
                    for(const cardx of allPileCards) {
                        if(useCardToPlayer.includes(cardx)) {
                            setResult.cards.push(cardx);
                            if(!setResult.targets.includes(trigger.player)) setResult.targets.push(trigger.player);
                        }
                    }
                }
            }
            event.result = {
                bool: setResult.bool,
                targets: setResult.targets,
                cost_data: setResult.cards,
            };
        },
        async content(event, trigger, player) {
            const cards = event.cost_data;
            if(cards && cards.length > 0) {
                await player.gain(cards,'gain2');
            } else {
                await player.draw()
            }
        },
        _priority: 0,
    },
    icejianjie: {
        audio: "ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 1,
        filter: function (event, player) {
            return ui.cardPile.childNodes.length;
        },
        locked: false,
        async content(event, trigger, player) {
            /**@type {Card[]} */
            const cards = player.getCardsform_new('cardPile',true).slice(0, 5);
            if (!cards || cards.length === 0) return;
            const gainCards = cards.filter(card => get.type(card) !== 'basic');
            const giveORthrow = cards.filter(card => !gainCards.includes(card));
            await game.cardsGotoOrdering(cards);
            let TXT_one = setColor("〖荐杰〗：将所有牌按任意顺序置于〖牌堆顶〗！");
            let TXT_middle = setColor("〖荐杰〗：将所有牌交予一名其他角色！");
            let TXT_two = setColor("〖荐杰〗：将所有牌按任意顺序置于〖牌堆底〗！");
            let TXT_gain = setColor("〖荐杰〗：你即将要获得的牌！");
            const result = await player.chooseToMove("〖荐杰〗",true).set("list", [
                [TXT_one, []],[TXT_middle, giveORthrow],[TXT_two, []],[TXT_gain, gainCards]
            ]).set("filterMove", (from, to, moved) => {
                const isFromInListGain = moved[3].includes(from.link);
                if(isFromInListGain) return false;
                if(to === 0 || to === 1 || to === 2) return true;
                return false;
            }).set('filterOk', (moved) => {
                return moved[0].length === giveORthrow.length || moved[1].length === giveORthrow.length || moved[2].length === giveORthrow.length;
            }).set("processAI", (list) => {
                /**@type {Card[]} */
                const giveORthrowCards = list[1][1];
                /**@type {Card[]} */
                const gainCards = list[3][1];
                const next = player.getNext();
                const result = [[],[],[],gainCards];
                let judges = [], isFriend = false;
                /**@type {Player[]} */
                const targets = game.players.filter(o => o.isIn() && o !== player);
                if(player.checkHasPhase('phaseJudge')) {
                    const Jcards = player.getCards('j');
                    if(Jcards && Jcards.length > 0) {
                        judges = Jcards;
                        isFriend = true;
                    } else if(next) {
                        judges = next.getCards('j');
                        isFriend = get.attitude(player, next) >= 2 ? true : false;
                    }
                } else if(next) {
                    judges = next.getCards('j');
                    isFriend = get.attitude(player, next) >= 2 ? true : false;
                }
                if (judges.length) {
                    const changeResult = isFriend ? false : true;
                    const cheats = setjudgesResult(judges,giveORthrowCards,player,changeResult);//令判定牌失效的卡牌
                    if(cheats.length) {
                        const 排序剩余卡片= giveORthrowCards.filter(card => !cheats.includes(card)).sort((a, b) => {
                            return isFriend ? get.value(b, player) - get.value(a, player) : get.value(a, player) - get.value(b, player)
                        });
                        const sortCards = cheats.concat(排序剩余卡片);
                        result[0].push(...sortCards)
                    } else {
                        const friends = targets.filter(o => get.attitude(player, o) >= 2);
                        if (friends && friends.length > 0) {
                            result[1].push(...giveORthrowCards)
                        } else {
                            result[2].push(...giveORthrowCards)
                        }
                    }
                } else {
                    const friends = targets.filter(o => get.attitude(player, o) >= 2);
                    if (friends && friends.length > 0) {
                        result[1].push(...giveORthrowCards)
                    } else {
                        result[2].push(...giveORthrowCards)
                    }
                }
                return result;
            }).forResult();
            if (result.bool) {
                const topcards = result.moved[0];
                const midcards = result.moved[1];
                const bottomcards = result.moved[2];
                const gainCards = result.moved[3];
                if(gainCards && gainCards.length > 0) {
                    await player.gain(gainCards,'bySelf');
                }
                if (topcards.length > 0) await player.chooseCardsToPile(topcards,'top');
                if (bottomcards.length > 0) await player.chooseCardsToPile(bottomcards,'bottom');
                if (midcards.length > 0) {
                    /**@type {Player[]} */
                    const targets = game.players.filter(o => o.isIn() && o !== player);
                    if(!targets || targets.length === 0) {
                        await player.loseToDiscardpile(midcards)
                    } else {
                        const prompt = setColor("〖荐杰〗：请选择一名其他角色将所有牌交予其。");
                        const result = await player.chooseTarget(prompt, function (card, player, target) {
                            return targets.includes(target);
                        }).set('ai', function (target) {
                            const friends = targets.filter(o => get.attitude(player, o) >= 2);
                            const values = friends.sort((a, b) => {
                                const cardsA = a.getCards('h').length;
                                const cardsB = b.getCards('h').length;
                                if(cardsA !== cardsB) return cardsA - cardsB;
                                return a.hp - b.hp;
                            });
                            if (values.length > 0) {
                                if(values.slice(0,1).includes(target)) return 1;
                                else return 0;
                            } else {
                                return target === targets.randomGet();
                            }
                        }).set('forced', true).forResult();
                        if (result.bool) {
                            const target = result.targets[0];
                            await player.give(midcards, target);
                            game.log(player, "将", midcards.length, "张牌交予了", target, "！");
                            const skillPrompt = setColor("〖荐杰〗：请选择要使用的一张牌。");
                            await target.chooseCardsToUse(midcards,skillPrompt);
                            await target.chooseToDiscard(midcards.length, 'he', true);
                            await target.draw(2);
                        }
                    }
                }
            }
        },
        ai: {
            threaten: 1,
            order: 13,
            result:{
                player:1,
            },
        },
        "_priority": 0,
    },
    iceyinshi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["damageBegin4"],
            global: ["useCard"],
        },
        async init(player, skill) {
            if(!player.storage.iceshuijing) player.storage.iceshuijing = {
                useCardToPlayer: [],
                useCardToTarget: [],
            };
        },
        async onremove(player, skill) {
            
        },
        persevereSkill:true,
        locked: false,
        filter: function (event, player, name) {
            if(!player.storage.iceshuijing) return false;
            const {useCardToPlayer, useCardToTarget} = player.storage.iceshuijing;
            /**@type {Card[]} */
            const shuijingCards = useCardToPlayer.concat(useCardToTarget);
            if(name === "damageBegin4") {
                const colors = shuijingCards.map(card => get.color(card));
                const newColors = [...new Set(colors)];
                if(newColors.length <= 1) {//同色
                    return event.hasNature("thunder");
                } else {//异色
                    return event.hasNature("fire");
                }
            } else if(name === "useCard") {
                if(shuijingCards.length === 0) return false;
                const name = get.name(event.card, event.player);
                const nature = get.nature(event.card, event.player);
                if(shuijingCards.some(card => {
                    const namex = get.name(card, event.player);
                    const naturex = get.nature(card, event.player);
                    return name === namex && nature === naturex;
                })) {
                    const cardinfo = get.info(event.card, false);
                    if (cardinfo.allowMultiple === false) return false;
                    if (cardinfo.multitarget === false) return false;
                    const targets = event.targets;
                    if (!targets || targets.length === 0) return false;
                    if (targets && targets.length > 1) return true;
                    const addTargets = game.players.filter(o => {
                        return o.isIn() && !targets.includes(o) && lib.filter.targetEnabled2(event.card, event.player, o);
                    });
                    if (addTargets && addTargets.length > 0) return true;
                    return false;
                }
                return false;
            }
            return false;
        },
        async cost(event, trigger, player) {
            const setResult = { bool:false, targets:[], choices: [] };
            const name = event.triggername;
            if(name === "damageBegin4") {
                setResult.bool = true;
                setResult.targets = trigger.source ? [trigger.source] : [];
            } else if(name === "useCard") {
                let text1, text2;
                const targets = trigger.targets;
                const addTargets = game.players.filter(o => o.isIn() && !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, trigger.player, o));
                text1 = addTargets.length > 0 ? "〖选项①〗：为" + get.translation(trigger.card) + "增加一个目标。" : "〖选项①〗：无此选项。";
                text2 = targets.length > 1 ? "〖选项②〗：为" + get.translation(trigger.card) + "减少一个目标。" : "〖选项②〗：无此选项。";
                const list = [text1, text2];
                const prompt = setColor("〖隐士〗：请选择一个选项执行之：");
                const chooseButton = await player.chooseButton([prompt,
                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", (button) => {
                    if (button.link === 0) {
                        return addTargets.length > 0;
                    } else if (button.link === 1) {
                        return targets.length > 1;
                    }
                }).set("selectButton", 1).set("ai", (button) => {
                    function getlinks () {
                        let links = [];
                        if (addTargets.length > 0) links.push(0);
                        if (targets.length > 1) links.push(1);
                        return links;
                    }
                    function getValueLinks() {
                    const links = getlinks();
                        if (links.length === 0) return -1;
                        if(links.length === 1) {
                            if(links.includes(0)) {
                                const getValueTS = addTargets.filter(o => get.effect(o, trigger.card, trigger.player, player) > 0);
                                if(getValueTS.length > 0) return 0;
                            } else {
                                const getValueTS = targets.filter(o => get.effect(o, trigger.card, trigger.player, player) <= 0);
                                if(getValueTS.length > 0) return 1;
                            }
                            return -1;
                        } else {
                            const addValueTS = addTargets.filter(o => get.effect(o, trigger.card, trigger.player, player) > 0);
                            const reduceValueTS = targets.filter(o => get.effect(o, trigger.card, trigger.player, player) <= 0);
                            if(addValueTS.length > 0) return 0;
                            if(reduceValueTS.length > 0) return 1;
                            return -1;
                        }
                    }
                    if (getValueLinks() === -1) return false;
                    return button.link === getValueLinks();
                }).forResult();
                if (chooseButton.bool) {
                    setResult.bool = true;
                    const choices = chooseButton.links;
                    setResult.choices = choices;
                    const skillprompt = "〖隐士〗：请为"+ get.translation(trigger.card) + (choices.includes(0) ? "增加一个目标。" : "减少一个目标。");
                    const chooseTargets = choices.includes(0) ? addTargets : targets;
                    const result = await player.chooseTarget(skillprompt, (card, player, target) => {
                        return chooseTargets.includes(target);
                    }).set("ai", (target) => {
                        return choices.includes(0) ? get.effect(target, trigger.card, trigger.player, player) > 0 : get.effect(target, trigger.card, trigger.player, player) <= 0;
                    }).set('forced', true).forResult();
                    if (result.bool) {
                        const target = result.targets[0];
                        setResult.targets = [target];
                    }
                }
            }
            event.result = {
                bool: setResult.bool,
                targets: setResult.targets,
                cost_data: setResult,
            };
        },
        async content(event, trigger, player) {
            const setResult = event.cost_data;
            const name = event.triggername;
            if(name === "damageBegin4") {
                if(trigger.hasNature("thunder")) game.log(player, "取消了受到的雷属性伤害。");
                else if(trigger.hasNature("fire")) game.log(player, "取消了受到的火属性伤害。");
                trigger.cancel();
                if(trigger.hasNature("thunder")) {
                    const cards = player.specifyCards_new('color', 2, 'allPile');
                    if(cards && cards.length > 0) {//获得两张不同颜色牌
                        await player.gain(cards, 'gain2');
                    }
                } else if(trigger.hasNature("fire")) {
                    const allCards = player.getCardsform_new('allPile');
                    const colors = allCards.map(card => get.color(card));
                    const newColors = [...new Set(colors)];
                    if(newColors.length > 0) {
                        const color = newColors.randomGet();
                        const cards = player.specifyCards_new(color, 2, 'allPile');
                        if(cards && cards.length > 0) {
                            await player.gain(cards, 'gain2');
                        }
                    }
                }
            } else if(name === "useCard") {
                if(setResult && setResult.bool) {
                    const choices = setResult.choices;
                    const targets = setResult.targets;
                    if(choices.includes(0)) {
                        if(!trigger.targets.includes(targets[0])) {
                            game.log(player, "为", get.translation(trigger.card) + "增加了一个目标：", targets[0], "。");
                            trigger.targets.push(targets[0]);
                        }
                    } else {
                        if(trigger.targets.includes(targets[0])) {
                            game.log(player, "为", get.translation(trigger.card) + "减少了一个目标：", targets[0], "。");
                            trigger.targets.splice(trigger.targets.indexOf(targets[0]), 1);
                        }
                    }
                }
            }
        },
        ai:{
            effect:{
                target:function(card, player, target) {
                    if(!target.storage.iceshuijing) return;
                    const {useCardToPlayer, useCardToTarget} = target.storage.iceshuijing;
                    /**@type {Card[]} */
                    const shuijingCards = useCardToPlayer.concat(useCardToTarget);
                    if (get.tag(card, "fireDamage") || get.tag(card, "thunderDamage")) {
                        const colors = shuijingCards.map(card => get.color(card));
                        const newColors = [...new Set(colors)];
                        if (get.tag(card, "thunderDamage")) {
                            return newColors.length <= 1 ? [0, 2] : [1, 0];
                        } else {
                            return newColors.length > 1 ? [0, 2] : [1, 0];
                        }
                    }
                    if(shuijingCards.length) {
                        const name = get.name(card, player);
                        const nature = get.nature(card, player);
                        if(shuijingCards.some(cardx => {
                            const namex = get.name(cardx, player);
                            const naturex = get.nature(cardx, player);
                            return name === namex && nature === naturex;
                        })) {
                            const cardinfo = get.info(card, false);
                            if (cardinfo.allowMultiple === false) return;
                            if (cardinfo.multitarget === false) return;
                            if (!target.hasFriend()) return;
                            const addTargets = game.players.filter(o => o.isIn() && lib.filter.targetEnabled2(card, player, o));
                            if (addTargets.length <= 1) return;
                            return get.attitude(player, target) >= 2 ? 2 : [1, 0.5];
                        }
                    }

                },
            },
        },
        _priority: 521,
    },
    //郭嘉
    thunderqizuo: {
        mod: {
            cardnumber:function(card, player, num) {
                if (card.number > 10) return 10;
            },
            maxHandcard: function (player, num) {
                let totalJudges = game.players.reduce(function(sum, o) {
                    return sum + o.countCards('j');
                }, 0);
                if (totalJudges > 4) totalJudges = 4;
                return num + totalJudges;
            },
        },
        audio:"ext:银竹离火/audio/character/skill:4",
        trigger: {
                global:["roundStart","loseAfter","loseAsyncAfter","cardsDiscardAfter","equipAfter"],
        },
        locked: true,
        forced: true,
        async init(player, skill) {
            /**@type {Card[]} */
            const findCards = player.getCardsform_new(['allPile','hesjx']).filter(card => card.name === "thundertenwintenlose");
            if(findCards.length < 10) {
                const addNum = 10 - findCards.length;
                let addcards = [];
                for (let i = 1; i <= addNum; i++) {
                    addcards.push(game.createCard2("thundertenwintenlose", i % 2 ? "spade" : "heart", i));
                }
                game.broadcastAll(async function() {
                    lib.inpile.add("thundertenwintenlose");
                    await game.cardsGotoPile(addcards,() => {
                        return ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
                    });
                    await game.washCard();
                    player.logSkill(skill);
                    game.log(player, "将", addcards, "置入了牌堆");
                });
            }
        },
        global: ['thunderqizuo_gain'],
        filter: function(event, player, name) {
            if (name === 'roundStart') {
                return !player.isDisabledJudge() && player.canAddJudge("thundertenwintenlose");
            } else {
                let cards = event.getd();
                return cards && cards.some(card => card.name === "thundertenwintenlose");
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if  (Time === 'roundStart') {
                const cards = await player.specifyCards('thundertenwintenlose','draw2');
                if(cards && cards.length > 0 && player.canAddJudge("thundertenwintenlose")){
                    await player.addJudge(cards[0]);
                }
            } else {
                let cards = trigger.getd();
                let count = cards.filter(card => card.name === "thundertenwintenlose").length;
                if(count && count > 0) await player.draw(count);
            }
        },
        ai:{
            threaten: 1.5,
        },
        subSkill: {
            gain : {
                trigger: {
                    player: ["gainEnd"],
                    global: ["gameDrawAfter","loseAsyncEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    if(player.hasSkill('thunderqizuo',null,null,false)) return false;
                    if(name === "gameDrawAfter") {
                        return player.getCards('hs').some(card => get.name(card,player) === "thundertenwintenlose");
                    } else {
                        const cards = event.getg(player);
                        if (!cards || !Array.isArray(cards) || cards.length === 0) return false;
                        for (let card of cards) {
                            if (get.name(card,player) === "thundertenwintenlose") return true;
                        }
                        return false;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time === "gameDrawAfter") {
                        const totagCards = player.getCards('hs').filter(card => get.name(card,player) === "thundertenwintenlose");
                        if (totagCards && totagCards.length > 0) {
                            player.addGainShownTag(totagCards, "thunderqizuo");
                            const guojia = game.players.filter(o => o.hasSkill('thunderqizuo'));
                            if(guojia && guojia.length > 0) game.addCardKnower(totagCards, guojia);
                        }
                    } else {
                        const cards = trigger.getg(player);
                        if (cards && cards.length > 0) {
                            const totagCards = cards.filter(card => get.name(card,player) === "thundertenwintenlose");
                            player.addGainShownTag(totagCards, "thunderqizuo");
                            const guojia = game.players.filter(o => o.hasSkill('thunderqizuo'));
                            if(guojia && guojia.length > 0) game.addCardKnower(totagCards, guojia);
                        }
                    }
                },
                sub: true,
                sourceSkill: "thunderqizuo",
                "_priority": -25,
            },
        },         
        _priority: 0
    },
    thunderlunshi: {
        audio:"ext:银竹离火/audio/character/skill:4",
        marktext: "<font color= #0088CC>论势</font>",
        onremove: true,
        intro: {
            content: function(storage, player) {
                const nummark = player.countMark('thunderlunshi'); 
                return '「论势」已发动次数为' + nummark;
            },
            name: "<font color= #0088CC>论势</font>",
        },
        trigger: {
                player:["damageEnd"],
                global:["judgeEnd"],
        },
        unique: true,
        locked: false,
        direct: true,
        async init(player, skill) {
            player.storage.lunshijudge = false;
        },
        changeSkins: async function (player) {
            const names = ["moon_guojia", "moon_guojia1"];
            if (!game.getExtensionConfig('银竹离火', "TAFset_skinschange")) return;
            const skinsID = player.checkSkins();
            if (!names.includes(skinsID)) return;
            if (skinsID === "moon_guojia") {
                player.changeSkins(1);
            } else if (skinsID === "moon_guojia1") {
                player.changeSkins(0);
            }
        },
        filter: function (event, player, name) {
            if (name === 'judgeEnd') {
                if (event.player === player) return false;
                const suit = get.suit(event.result);
                const number = get.number(event.result);
                const isSpecialCondition = 
                    (suit === "spade" && number > 0 && number < 11 && number % 2 !== 0) || 
                    (suit === "heart" && number > 0 && number < 11 && number % 2 === 0);
                if (isSpecialCondition) return false;
                return true; 
            } else if (name === 'damageEnd') {
                return event.num > 0 && player.storage.lunshijudge;
            }
        },
        lunshijudge: async function (player) {
            const changeSkins = get.info('thunderlunshi').changeSkins;
            await changeSkins(player);
            if (!player.storage.lunshijudge) {
                player.addMark("thunderlunshi", 1);
                if (player.countMark('thunderlunshi') >= 3) {
                    player.storage.lunshijudge = true;
                    player.clearMark('thunderlunshi');
                    player.unmarkSkill('thunderlunshi');
                    if (!player.hasSkill('thunderyiji',null,null,false)) player.addSkill('thunderyiji');
                    player.update();
                }
            }
            const result = await player.judge(function (card) {
                const suit = get.suit(card);
                const number = get.number(card);
                if ((suit === "spade" && number > 0 && number < 11 && number % 2 !== 0) || 
                    (suit === "heart" && number > 0 && number < 11 && number % 2 === 0)) {
                    return 5;
                } else {
                    return -5;
                }
            }).forResult();
            return result.bool;
        },
        derivation: ["thunderyiji"],
        async content(event, trigger, player) {
            const prompt0 = setColor("〖十胜十败〗，判定结果非点数十之内的，奇数且为♠ / 偶数且为♥，判定失败，", player,'执行','#g【论势二】！');
            const prompt1 = setColor("〖十胜十败〗，判定结果为点数十之内的，奇数且为♠ / 偶数且为♥，判定生效，且有有效目标！", player,'执行','#g【十胜十败】','生效效果！');
            const prompt2 = setColor("〖十胜十败〗，判定结果为点数十之内的，奇数且为♠ / 偶数且为♥，判定生效，但无有效目标！", player,'无可执行项！');
            const prompt3 = setColor("请选择一名非郭嘉的其他角色，与其依次比较手牌区、装备区、判定区的牌数：胜第一项，你摸两张牌；胜第二项，你回复一点体力与其均横置；胜第三项，其受到一点无来源的🔥伤害！");
            let count = trigger.num || 1;
            const lunshijudge = lib.skill.thunderlunshi.lunshijudge;
            while (count > 0) {
                count--;
                const judgeResult = await lunshijudge(player);
                await delay(1000);
                if (judgeResult) {
                    const targets = game.filterPlayer(function (current) {
                        return current?.name && !lib.translate[current?.name].includes("郭嘉") && current.isIn() && current !== player;
                    });
                    if (!targets || targets.length === 0) { 
                        game.log(prompt2);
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
                            const target = result.targets[0];
                            player.logSkill(event.name,target);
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
                    const weiPlayer = game.filterPlayer(o => o.isAlive() && o.group === 'wei');
                    const numchoose = Math.max(1, weiPlayer.length);
                    const setNum = Math.max(1, player.getDamagedHp());
                    const numdraw = Math.min(5, setNum);
                    const result = await player.chooseTarget("请选择至多"+ get.cnNumber(numchoose) +"名角色令其各摸"+ get.cnNumber(numdraw) +"张牌！", [1, numchoose], function (card, player, target) {
                        return true;
                    }).set('ai', function (target) {
                        const friends = getFriends(player);
                        if (friends.includes(target)) return 1;
                        else return 0;
                    }).forResult();
                    if (result.bool) {
                        const targets = result.targets;
                        player.logSkill(event.name,targets);
                        if (targets.length > 0) {
                            for (let target of targets) {
                                player.line(target, 'thunder');
                                await target.draw(numdraw);
                            }
                        }
                    }
                }
                const changeSkins = get.info('thunderlunshi').changeSkins;
                await changeSkins(player);
            }
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            threaten: 1.5,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return  player.storage.lunshijudge;
                    case "maixie_hp": return player.storage.lunshijudge;
                    default: return false;
                }
            },
            effect:{
                target:function(card, player, target) {
                    if (get.tag(card, "damage") && target.storage.lunshijudge && get.attitude(player, target) < 2) {
                        const numlive = target.hp + target.countCards('h', { name: ['tao', 'jiu'] }) - get.tag(card, "damage");
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (!target.hasFriend()) return;
                        if (numlive <= 1) return;
                        const Vcard = {name: "thundertenwintenlose"}
                        const result = get.info(Vcard,false).tenwintenloseAI(target, "resultAI");
                        return [1, result];
                    }
                },
            },
        },            
        _priority: 0
    },
    thunderjiding: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        limited:true,
        skillAnimation: true,
        animationColor:"thunder",
        async init(player) {
            player.storage.thunderjiding = false;
        },
        intro:{
            content:"limited",
        },
        trigger: {
            player: "die",
        },
        unique: true,
        forced: true,
        locked: true,
        forceDie:true,
        direct: true,
        filter: function(event, player) {
            if (player.storage.thunderjiding) return false;
            return true;
        },
        async content(event, trigger, player) {
            let result = await player.chooseTarget(get.prompt2("thunderjiding"), function (card, player, target) {
                return target != player;
            }).set('ai', function (target) {
                const player = _status.event.player;
                return get.attitude(player, target) >= 2;
            }).forResult();
            if(result.bool){
                player.logSkill(event.name);
                player.awakenSkill(event.name);
                player.storage.thunderjiding = true;
                const target = result.targets[0];
                target.gainMaxHp();
                target.recover();
                const cards = player.getCards("hesj");
                if (cards && cards.length) {
                    target.gain(cards, player);
                    player.$giveAuto(cards, target);
                }
                target.addSkill("thunderyiji");
            }
        },
        _priority: 0
    },
    thunderyiji: {
        audio: "ext:银竹离火/audio/character/skill:4",
        mod:{

        },
        enable: ["chooseToUse", "chooseToRespond"],
        locked: false,
        getViewAs: function (player) {
            const cards = player.getCards("hes").filter(o => get.name(o,player) === "thundertenwintenlose");
            if(!cards || cards.length === 0) return [];
            /**@type {VCard[]} */
            const allCards = player.getViewAsCards('牌堆','thunderyiji',(card) =>{
                return get.type(card) === "basic" || get.type(card) === "trick";
            });
            return allCards;
        },
        filter(event, player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info('thunderyiji').getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return ViewAs.some(card => event.filterCard(card,player,event));
        },
        getValueButtons(NowPlayer, event){
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0};
            /**@type {VCard []} */
            const ViewAs = get.info('thunderyiji').getViewAs(NowPlayer);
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
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.hasValueTarget(Vcard)) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [Vcard];
                            result.order = Vorder;
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(NowPlayer, dying) >= 2) {
                        result.bool = true;
                        result.buttonCards = [Vcard];
                        result.order = 13;
                        break;
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [Vcard];
                    result.order = 2;
                    break;
                }
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖遗计〗：请选择视为使用或打出的牌：");
                let list = [];
                const filter = event.filterCard;
                /**@type {VCard []} */
                const ViewAs = get.info('thunderyiji').getViewAs(player);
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
                const result = get.info('thunderyiji').getValueButtons(NowPlayer,parent);
                if(!result.bool) return 0;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: "thunderyiji",
                    popname: true,
                    filterCard: function (card) {
                        return get.name(card, player) === 'thundertenwintenlose';
                    },
                    selectCard: 1,
                    position: "hes",
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        await player.draw(1);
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
                return setColor("将一张〖十胜十败〗当作「"+ get.translation(viewAs) + "」使用或打出，并摸一张牌。");
            },
        },
        hiddenCard: function (player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info('thunderyiji').getViewAs(player);
            if(ViewAs.length > 0) {
                for(const card of ViewAs) {
                    if(card.name === name) return true;
                }
            }
            return false;
        },
        ai:{
            expose: 0.2,
            threaten: 1.5,
            respondSha: true,
            respondShan: true,
            save: true,
            respondTao: true,
            tag: {
                recover: 1,
                save: 1,
                gain: 1
            },
            skillTagFilter: function (player, tag, arg) {
                const cards = player.getCards("hes").filter(o => get.name(o,player) === "thundertenwintenlose");
                if (!cards || cards.length === 0) return false;
                return true;
            },
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                let order = 0;
                const result = get.info('thunderyiji').getValueButtons(NowPlayer,get.event());
                if(result.bool) {
                    order = result.order * 1.125;
                }
                return order;
            },
            result: {
                player: function (player) {
                    if (_status.event.dying) return get.attitude(player, _status.event.dying);
                    /**
                     * 回合内，郭嘉如果状态良好，则优先将十胜十败置于判定区，因为郭嘉有【奇佐】，其他人获得此技能正常用
                     * 此遗计技能的result 联动【十胜十败】卡牌设定的order参数 而 设定逻辑输出值
                     * 其他玩家想参考 不太适合if (_status.currentPhase === player) {}的输出值的。
                     */
                    if (_status.currentPhase === player) {
                        const Vcard = {name: "thundertenwintenlose", nature: '', isCard: true};
                        if(get.order(Vcard, player) > 1.5) return 0;
                    }
                    return 1;
                },
            },
        },
    },
    //诸葛亮
    starszhuanzhen:{
        audio: "ext:银竹离火/audio/character/skill:1", 
        async init(player, skill) {
            player.initStarsZhuanzhen();
            player.updateStarsZhuanzhen();
            player.logSkill(skill);
        },
        trigger:{
            player:["starsliangyiAfter","starssixiangAfter","useCardAfter"],
        },
        persevereSkill:true,
        locked: false,
        filter:function(event, player, name) {
            if(!player.setStarsZhuanzhen) return false;
            if (name ==='useCardAfter') {
                const card = event.card;
                if (!card) return false;
                const cards = event.cards;
                if (!cards || cards.length === 0) return false;
                const key = card.starsbazhen;
                return key && key === true;
            } else {
                const skills =['starsliangyi','starssixiang'];
                for (let skill of skills) {
                    if (name === skill + 'After') {
                        const combination = player.getStarsZhuanzhen(skill);
                        return combination && combination.length === 0;
                    }
                }
                return false;
            }
        },
        async cost(event, trigger, player) {
            const Time = event.triggername;
            if (Time === 'useCardAfter') {
                const cards = trigger.cards;
                let numbercount = 0;
                for (let card of cards) {
                    const number = card?.number;
                    if (number && typeof number === 'number') {
                        numbercount += number;
                    }
                }
                player.setStarsZhuanzhen.bazhen_useCardNum += numbercount;
                const bazhen_usedNum = player.setStarsZhuanzhen.bazhen_usedNum;//八阵已记录的点数
                const bazhen_useCardNum = player.setStarsZhuanzhen.bazhen_useCardNum;//八阵使用牌的点数和
                if (bazhen_useCardNum % 7 !== 0 || bazhen_usedNum.includes(bazhen_useCardNum) || bazhen_useCardNum === 0) return;
                const result = await player.changeStarsZhuanzhen('starsbazhen');
                if (result.bool) {
                    event.result = {
                        bool: true,
                        cost_data: result,
                    };
                }
            } else {
                const skills =['starsliangyi','starssixiang'];
                for (let skill of skills) {
                    if (Time === skill + 'After') {
                        const combination = player.getStarsZhuanzhen(skill);
                        if (combination && combination.length === 0) {
                            const result = await player.changeStarsZhuanzhen(skill);
                            if (result.bool) {
                                event.result = {
                                    bool: true,
                                    cost_data: result,
                                };
                            }
                        }
                    }
                }
            }
        },
        async content(event, trigger, player) {
            await player.updateStarsZhuanzhen();
        },
        group: ["starszhuanzhen_changeSkin"],
        subSkill: {
            changeSkin:{
                trigger: { 
                    global:["phaseChange","chooseToRespondBegin","chooseToUseBegin"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async content(event, trigger, player) {
                    /**
                     * 丞相丞相  汉室衰微啊！切换皮肤哈哈
                     */
                    const skinsID = player.checkSkins();
                    const lists1 = player.getStarsZhuanzhen("liangyi");
                    const lists2 = player.getStarsZhuanzhen("sixiang");
                    const lists3 = player.getStarsZhuanzhen("bazhen");
                    if (lists1.length > 1 && lists2.length > 2 && lists3.length > 4) {
                        if (skinsID === 'moon_zhugeliang1') player.changeSkins(0);
                    } else {
                        if (skinsID === 'moon_zhugeliang') player.changeSkins(1);
                    }
                },
                sub: true,
                sourceSkill: "starszhuanzhen",
                forced: true,
                "_priority": Infinity,
            },
        },
        "_priority":Infinity,
    },
    starsliangyi:{
        audio:"ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            player.initStarsZhuanzhen();
        },
        mark:true,
        marktext:"<font color= #EE9A00>两仪</font>",
        intro:{
            name:"<font color= #EE9A00>两仪</font>",
            mark:function (dialog, storage, player) {
                const list = player.getStarsZhuanzhen("starsliangyi");
                if (list && Array.isArray(list) && list.length > 0) {
                    const formattedList = list.map(([suit, number]) => {
                        const color = (suit === 'heart' || suit === 'diamond') ? '#FF2400' : '#00FFFF';
                        const symbol = player.getSuitSymbol(suit) + player.getNumberSymbol(number);
                        return `<font color="${color}">${symbol}</font>`;
                    });
                    const result = formattedList.join('　<font color= #EE9A00>☯</font>　');
                    dialog.addText(result);
                } else {
                    dialog.addText("<font color= #EE9A00>鞠躬尽瘁，死而后已！</font>");
                }
            },
            markcount:function (storage, player) {
                const list = player.getStarsZhuanzhen("liangyi");
                if (list && Array.isArray(list) && list.length > 0) return list.length;
                return 0;
            },
        },
        trigger:{
            global: ["loseAfter","loseAsyncAfter","cardsDiscardAfter","equipAfter"],
        },
        locked: false,
        filter:function (event, player) {
            return player.liangyiFilter(event);
        },
        async cost(event, trigger, player) {
            const result = await player.costLiangyi(trigger);
            if (result.bool) {
                event.result = {
                    bool: true,
                    cost_data: result.count,
                };
            }
        },
        async content(event, trigger, player) {
            const count = event.cost_data;
            if(count.red && count.red > 0) {
                const result = await player.useLiangyi(trigger,'top');
                if (result.bool) {
                    const cards = result.cards;
                    await player.gain(cards, 'gain2');
                    await game.washCard();
                }
            }
            if(count.black && count.black > 0) {
                const result = await player.useLiangyi(trigger,'bottom');
                if (result.bool) {
                    const cards = result.cards;
                    await player.gain(cards, 'gain2');
                    await game.washCard();
                }
            }
        },
        "_priority":0,
    },
    starssixiang:{
        audio:"ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            player.initStarsZhuanzhen();
        },
        mark:true,
        marktext:"<font color= #EE9A00>四象</font>",
        intro:{
            name:"<font color= #EE9A00>四象</font>",
            mark:function(dialog, storage, player) {
                const list = player.getStarsZhuanzhen("starssixiang");
                if (list && Array.isArray(list) && list.length > 0) {
                    const symbols = list.map(([suit, number]) => ({
                        symbol: `${player.getSuitSymbol(suit)}${player.getNumberSymbol(number)}`,
                        color: (suit === 'heart' || suit === 'diamond') ? '#FF2400' : '#00FFFF'
                    }));
                    dialog.content.style["overflow-x"] = "visible";
                    const core = document.createElement("div");
                    core.style.width = "0";
                    core.style.position = "relative";
                    const centerX = -15;
                    const centerY = 45;
                    const radius = 45;
                    const positions = symbols.map((_, index) => {
                        const angle = (index * 360 / symbols.length - 90) * (Math.PI / 180);
                        return {
                            x: centerX + radius * Math.cos(angle),
                            y: centerY + radius * Math.sin(angle)
                        };
                    });
                    positions.forEach((pos, index) => {
                        const { symbol, color } = symbols[index];
                        core.innerHTML += `
                            <div style="position: absolute; left: ${pos.x}px; top: ${pos.y}px; text-align: center;">
                                <font color="${color}">${symbol}</font>
                            </div>
                        `;
                    });
                    dialog.content.appendChild(core);
                } else {
                    dialog.addText("<font color= #EE9A00>鞠躬尽瘁，死而后已！</font>");
                }
            },
            markcount:function(storage, player) {
                const list = player.getStarsZhuanzhen("sixiang");
                if (list && Array.isArray(list) && list.length > 0) return list.length;
                return 0;
            },
        },
        trigger:{
            global:["damageBefore"],
        },
        locked: false,
        filter:function (event, player, name) {
            const shuPlayer = game.filterPlayer(function (current) {
                return current.group == 'shu' && current !== player;
            });
            if(event.player === player) {
                return player.sixiangFilter(event, 2) && (shuPlayer.length > 0 || player.storage.starssixiang_dyingAfter);
            }
            return player.sixiangFilter(event, 2);
        },
        async cost(event, trigger, player) {
            const result = await player.costSixiang(trigger, 2);
            if (result.bool) {
                event.result = {
                    bool: true,
                    targets:[trigger.player],
                    cost_data: result,
                };
            }
        },
        //derivation: ['starsxuanwu','starsqinglong','starszhuque','starsbaihu'],
        async content(event, trigger, player) {
            const {bool, skill, sixiang} = event.cost_data;
            if (bool) {
                if (sixiang && Array.isArray(sixiang) && sixiang.length > 0) {
                    await trigger.player.specifyCards(sixiang);
                }
                if (skill && typeof skill === 'string') {
                    if (!trigger.player.hasSkill(skill,null,null,false)) {
                        await trigger.player.addSkill(skill);
                        const fanyi = setColor('〖'+get.translation(skill)+'〗');
                        game.log(trigger.player, '获得了技能', fanyi, '！');
                    }
                }
            }
        },
        group: ["starssixiang_changeSkill"],
        subSkill: {
            changeSkill:{
                trigger: { 
                    player:["dyingAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async init(player, skill) {
                    if (!player.storage.starssixiang_dyingAfter) player.storage.starssixiang_dyingAfter === false;
                },
                filter(event, player, name) {
                    return !player.storage.starssixiang_dyingAfter && player.isAlive();
                },
                async content(event, trigger, player) {
                    player.storage.starssixiang_dyingAfter = true;
                },
                sub: true,
                sourceSkill: "starssixiang",
                forced: true,
                "_priority": Infinity,
            },
            buff: {
                async init(player, skill) {
                    if (!player.starssixiang_buff_phaseBegin) player.starssixiang_buff_phaseBegin = false;
                },
                async onremove(player, skill) {
                    const skills = ['starsxuanwu','starsqinglong','starszhuque','starsbaihu'];
                    for (let skill of skills) {
                        if (player.hasSkill(skill,null,null,false)) player.removeSkill(skill);
                    }
                    delete player.starssixiang_buff_phaseBegin;
                    player.unmarkSkill(skill);
                },
                mark: true,
                marktext: "<font color= #EE9A00>象技</font>",
                intro: {
                    content: function (storage, player) {
                        let result = "";
                        if (player.hasSkill('starsxuanwu',null,null,false)) {
                            result += "<font color= #EE9A00>玄武</font>:受到的伤害时，摸一张牌且此伤害不会大于一点至你下个回合结束。<br>";
                        }
                        if (player.hasSkill('starsqinglong',null,null,false)) {
                            result += "<font color= #EE9A00>青龙</font>:每回合第一次受到伤害后回复一点体力至你下个回合结束。<br>";
                        }
                        if (player.hasSkill('starszhuque',null,null,false)) {
                            result += "<font color= #EE9A00>朱雀</font>:立即获得一张♦杀，♦杀无距离限制且造成伤害时视为🔥伤害至你下个回合结束。<br>";
                        }
                        if (player.hasSkill('starsbaihu',null,null,false)) {
                            result += "<font color= #EE9A00>白虎</font>:立即获得一张♣杀，♣杀不可被响应且造成伤害时视为⚡伤害至你下个回合结束。";
                        }
                        return result;
                    },
                    name: "<font color= #EE9A00>象技</font>",
                },
                trigger:{
                    player:["phaseBegin","phaseEnd"],
                },
                charlotte:true,
                nopop: true,
                firstDo: true,
                silent: true,
                forced: true,
                filter(event, player, name) {
                    if (name == 'phaseBegin') {
                        return !player.starssixiang_buff_phaseBegin;
                    } else if (name == 'phaseEnd') {
                        return player.starssixiang_buff_phaseBegin;
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if (time == 'phaseBegin') {
                        player.starssixiang_buff_phaseBegin = true;
                    } else if (time == 'phaseEnd') {
                        player.unmarkSkill('starssixiang_buff');
                        player.removeSkill('starssixiang_buff');
                    }
                },
                sub: true,
                sourceSkill: "starssixiang",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    starsbazhen:{
        audio:"ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            player.initStarsZhuanzhen();
        },
        mark:true,
        marktext:"<font color= #EE9A00>八阵</font>",
        intro:{
            name:"<font color= #EE9A00>八阵</font>",
            mark: function(dialog, storage, player) {
                const list = player.getStarsZhuanzhen("starsbazhen");
                if (list && Array.isArray(list) && list.length > 0) {
                    const symbols = list.map(([hanzi, number]) => {
                        const color = (hanzi === '坎' || hanzi === '震' || hanzi === '离' || hanzi === '兑') ? '#FF2400' : '#00FFFF';
                        return {
                            symbol: `${hanzi}${player.getNumberSymbol(number)}`,
                            color: color
                        };
                    });
                    dialog.content.style["overflow-x"] = "visible";
                    const core = document.createElement("div");
                    core.style.width = "0";
                    core.style.position = "relative";
                    const centerX = -15;
                    const centerY = 80;
                    const radius = 80;
                    const positions = symbols.map((_, index) => {
                        const angle = (index * 360 / symbols.length - 90) * (Math.PI / 180);
                        return {
                            x: centerX + radius * Math.cos(angle),
                            y: centerY + radius * Math.sin(angle)
                        };
                    });
                    positions.forEach((pos, index) => {
                        const { symbol, color } = symbols[index];
                        core.innerHTML += `
                            <div style="position: absolute; left: ${pos.x}px; top: ${pos.y}px; text-align: center;">
                                <font color="${color}">${symbol}</font> <!-- 使用设置的颜色 -->
                            </div>
                        `;
                    });
                    dialog.content.appendChild(core);
                } else {
                    dialog.addText("<font color= #EE9A00>鞠躬尽瘁，死而后已！</font>");
                }
            },
            markcount:function(storage, player) {
                const list = player.getStarsZhuanzhen("bazhen");
                if (list && Array.isArray(list) && list.length > 0) return list.length;
                return 0;
            },
        },
        mod: {
            aiValue: function(player, card, num) {
                const bazhen = player.getStarsZhuanzhen("bazhen");
                if(!Array.isArray(bazhen) || bazhen.length === 0) return;
                const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                for(const [word, number] of bazhen) {
                    if (get.number(card) && get.number(card) === number) {
                        return num + 0.25;
                    }
                }
                return num;
            },
            aiUseful: function(player, card, num) {
                const bazhen = player.getStarsZhuanzhen("bazhen");
                if(!Array.isArray(bazhen) || bazhen.length === 0) return;
                const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                for(const [word, number] of bazhen) {
                    if (get.number(card) && get.number(card) === number) {
                        return num + 0.25;
                    }
                }
                return num;
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        prompt: 星八阵,
        locked: false,
        filter(event, player) {
            return player.bazhenFilter(event);
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!player.setStarsZhuanzhen) return false;
            const bazhen = player.getStarsZhuanzhen("bazhen");
            if(!Array.isArray(bazhen) || bazhen.length === 0) return false;
            const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
            for(const [word, number] of bazhen) {
                const Vcard = {name: bazhen_map[word], nature: '', isCard: true, starsbazhen: true};
                if (number === get.number(card, player)) {
                    if(filter(get.autoViewAs(Vcard, "unsure"), player, event)) return true;
                }
            }
            return false;
        },
        position: "hes",
        selectCard: 1,
        complexCard: true,
        check: function (card) {
            return get.name(card) !== 'tao';
        },
        viewAs: function (cards, player) {
            const bazhen = player.getStarsZhuanzhen("bazhen");
            if(!Array.isArray(bazhen) || bazhen.length === 0) return null;
            if (cards.length) {
                const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                for(const [word, number] of bazhen) {
                    const Vcard = {name: bazhen_map[word], nature: '', isCard: true, starsbazhen: true};
                    if (number === get.number(cards[0], player)) {
                        return Vcard;
                    }
                }
            }
            return null;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                const Vcard = result.card, Scard = result.cards[0];
                const gainliangyiCards = async () =>{
                    const liangyi = player.getStarsZhuanzhen("liangyi");
                    if(!Array.isArray(liangyi) || liangyi.length === 0) return;
                    const getliangyi = liangyi.randomGet();
                    await player.specifyCards(getliangyi);
                };
                const updatebazhen = async () =>{
                    const bazhen = player.getStarsZhuanzhen("bazhen");
                    if(!Array.isArray(bazhen) || bazhen.length === 0) return;
                    const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                    for(const [word, number] of bazhen) {
                        if (Vcard.name === bazhen_map[word] && Scard.number === number) {
                            await player.removeStarsMark("bazhen", word);
                        }
                    }
                };
                await gainliangyiCards();
                await updatebazhen();
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        hiddenCard: function (player, name) {
            const bazhen = player.getStarsZhuanzhen("bazhen");
            if(!Array.isArray(bazhen) || bazhen.length === 0) return false;
            const cards = player.getCards("hes");
            const hes_numlist = [...new Set(cards.map(card => get.number(card)))];
            const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
            for(const [word, number] of bazhen) {
                if (name === bazhen_map[word]) {
                    return hes_numlist.includes(number);
                }
            }
            return false;
        },
        onChooseToUse:function(event) {
            if (!game.online) {//木牛BUG
                const bool = event.player.hasSkill("muniu_skill",null,null,false);
                if(bool) {
                    const cards = event.player.getVCards("e").filter(card => card.name == "muniu" && !card?.storage?.used);
                    event.set("muniu_skill", cards);
                }
            }
            if (!game.check() || !lib.config.auto_confirm || !_status.dying.length) {
                const player = event.player;
                const bazhen = player.getStarsZhuanzhen("bazhen");
                if(!Array.isArray(bazhen) || bazhen.length === 0) return;
                const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                const cards = player.getCards("hes");
                const hes_numlist = [...new Set(cards.map(card => get.number(card)))];
                const tricklist = [], tricknumlist = [];
                for(const [word, number] of bazhen) {
                    const name = bazhen_map[word];
                    if (hes_numlist.includes(number)) {
                        if(!tricklist.includes(name)) tricklist.push(name);
                        if(!tricknumlist.includes(number)) tricknumlist.push(number);
                    }
                }
                let prompt = setColor("〖八阵〗：<br>");
                const usednumlist = player.getStarsZhuanzhen("bazhen_usedNum");
                const usednumstr = usednumlist.length ? usednumlist.join('丨') : '无';
                const sum = player.getStarsZhuanzhen("bazhen_useCardNum");
                const trickstr = tricklist.map(name => get.translation(name)).join('丨') || '无';
                const tricknumstr = tricknumlist.join('丨') || '无';
                const text1 = setColor("①已转阵点数：「" + usednumstr +"」；当前点数和："+ sum + "。<br>");
                const text2 = setColor("②可转化牌：「" + trickstr + "」<br>");
                const text3 = setColor("③对应点数：「" + tricknumstr + "」<br>");
                event.prompt = prompt + text1 + text2 + text3;
            }
        },
        ai:{
            order: function (item, player) {
                let order = 0;
                if (player && _status.event.type == "phase") {
                    const bazhen = player.getStarsZhuanzhen("bazhen");
                    if(!Array.isArray(bazhen) || bazhen.length === 0) return order;
                    const cards = player.getCards("hes");
                    const hes_numlist = [...new Set(cards.map(card => get.number(card)))];
                    const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
                    const canUselist = [];
                    for(const [word, number] of bazhen) {
                        const Vcard = {name: bazhen_map[word], nature: '', isCard: true, starsbazhen: true};
                        if(hes_numlist.includes(number)) {
                            if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard)) {
                                canUselist.push(Vcard);
                            }
                        }
                    }
                    if (!canUselist || canUselist.length == 0) return order;
                    const ordernumlist = [];
                    for (let card of canUselist) {
                        const Vorder = get.order(card);
                        if (Vorder && Vorder > 0 && !ordernumlist.includes(Vorder)) {
                            ordernumlist.push(Vorder);
                        }
                    }
                    if (!ordernumlist || ordernumlist.length == 0) return order;
                    return Math.max(...ordernumlist) + 1.5;
                }
                return order;
            },
            effect: {
                player: function(card, player, target) {
                    const starsbazhen = card.starsbazhen;
                    if (starsbazhen) {
                        if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                            return [1, 1.5];
                        } else if(get.tag(card, 'recover') && get.attitude(player, target) < 2) {
                            return [1, -10];
                        } else {
                            return [1, 1];
                        }
                    }
                },
            },
        },
        "_priority":0,
    },
    starsxuanwu: {//玄武
        trigger:{
            player:["damageBegin4"],
        },
        forced: true,
        locked: true,
        async init(player, skill) {
            if (!player.hasSkill('starssixiang_buff',null,null,false)) player.addSkill('starssixiang_buff');
        },
        filter: function (event, player, name) {
            if (!event.source) return false;
            return player.hasSkill('starssixiang_buff',null,null,false) && event.num > 0;
        },
        async content(event, trigger, player) {
            await player.draw();
            const num =  trigger.num;
            if (num > 1) {
                trigger.num = 1;
                game.log(player, '发动',  '#g【玄武】', '，将受到的', num,'点伤害降至为1点！');
            }
        },
        ai:{
            effect: {
                target: function(card, player, target) {
                    if (get.tag(card, 'damage') > 1) {
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        else return 0.5;
                    }
                },
            },
        },
        "_priority": - 500,
    },
    starsqinglong: {//青龙
        trigger:{
            player:["damageEnd"],
        },
        forced: true,
        locked: true,
        async init(player, skill) {
            if (!player.hasSkill('starssixiang_buff',null,null,false)) player.addSkill('starssixiang_buff');
            if (!player.starsqinglong_used) player.starsqinglong_used = false;
        },
        filter: function (event, player, name) {
            if (!event.source) return false;
            return player.hasSkill('starssixiang_buff',null,null,false) && event.num > 0 && !player.starsqinglong_used;
        },
        async content(event, trigger, player) {
            player.starsqinglong_used = true;
            await player.recover();
        },
        ai:{
            effect: {
                target: function(card, player, target) {
                    if (get.tag(card, 'damage') === 1 && !target.starsqinglong_used && get.attitude(player, target) < 2) {
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        const cards = player.getCards('hes').filter(card => get.tag(card, 'damage') && player.canUse(card,target));
                        let trickCards = cards.filter(card => get.type(card) == 'trick');
                        let basicCards = cards.filter(card => get.type(card) == 'basic');
                        if (cards.length <= 1) {
                            return [0, 1];
                        } else {
                            if (trickCards.length > 0 && basicCards.length > 0) return [1, - 0.5];
                            if (trickCards.length > 1) return [1, - 0.5];
                            if (basicCards.length > 1) {
                                let canUse = false;
                                for (let ccc of basicCards) {
                                    let usable = player.getCardUsable(ccc);
                                    if (usable > 1) {
                                        canUse = true;
                                        break;
                                    }
                                }
                                if(canUse) return [1, - 0.5];
                            }
                            return [0, 1];
                        }
                    }
                },
            },
        },
        "_priority": - 501,
    },
    starszhuque: {//朱雀
        mod:{
            targetInRange:function(card, player, target) {
                if (get.suit(card) == 'diamond' && card.name == 'sha') return true;
            },
        },
        trigger:{
            source:["damageBefore"],
        },
        forced: true,
        locked: true,
        async init (player, skill) {
            if (!player.hasSkill('starssixiang_buff',null,null,false)) player.addSkill('starssixiang_buff');
            await player.specifyCards(['diamond','sha']);
        },
        filter: function (event, player, name) {
            if (!event.source) return false;
            if (!event.card) return false;
            if (event.card.name !== 'sha') return false;
            const suit = get.suit(event.card);
            return player.hasSkill('starssixiang_buff',null,null,false) && suit && suit === 'diamond' && event.nature !== 'fire';
        },
        async content(event, trigger, player) {
            trigger.nature = 'fire';
            game.log(player, '使', trigger.card, '造成的伤害变为火属性！');
        },
        ai:{
            fireAttack:true,
            skillTagFilter: function(player, tag, arg) {
                if(tag === "fireAttack") {
                    return arg && arg.card && arg.card.name == "sha" && get.suit(arg.card) == "diamond";
                }
            },
        },
        "_priority": - 502,
    },
    starsbaihu: {//白虎
        trigger:{
            source:["damageBefore"],
            player:["useCard"],
        },
        forced: true,
        locked: true,
        async init (player, skill) {
            if (!player.hasSkill('starssixiang_buff',null,null,false)) player.addSkill('starssixiang_buff');
            await player.specifyCards(['club','sha']);
        },
        filter: function (event, player, name) {
             if (name == 'damageBefore') {
                if (!event.source) return false;
                if (!event.card) return false;
                if (event.card.name !== 'sha') return false;
                const suit = get.suit(event.card);
                return player.hasSkill('starssixiang_buff',null,null,false) && suit && suit === 'club' && event.nature !== 'thunder';
            } else if (name == 'useCard') {
                if (!event.card) return false;
                if (event.card.name !== 'sha') return false;
                const suit = get.suit(event.card);
                return player.hasSkill('starssixiang_buff',null,null,false) && suit && suit === 'club';
            }
            return false;
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == 'damageBefore') {
                trigger.nature = 'thunder';
                game.log(player, '使', trigger.card, '造成的伤害变为雷属性！');
            } else if (Time == 'useCard') {
                trigger.directHit.addArray(game.players);
                game.log(player, '使用的', trigger.card, '，不可被响应！');
            }
        },
        ai:{
            "unequip_ai":true,
            "directHit_ai":true,
            skillTagFilter:function(player, tag, arg) {
                if (arg && arg.card && arg.card.name == "sha" && get.suit(arg.card) == "club") return true;
                return false;
            },
        },
        "_priority": - 503,
    },
    //周瑜
    moonyingzi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            ignoredHandcard: function(card, player) {
                const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
                for(let tag of tags) {
                    if (card.hasGaintag(tag)) return true;
                }
                return false;
            },
            cardDiscardable: function(card, player, name) {
                const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
                if (name == "phaseDiscard") {
                    for(let tag of tags) {
                        if (card.hasGaintag(tag)) return false;
                    }
                }
                return true;
            },
        },
        trigger:{
            player:["gainEnd"],
            global:["gameDrawEnd","loseAsyncEnd"],
        },
        locked:true,
        forced:true,
        async init(player, skill) {
            if (game.phaseNumber > 0 || game.roundNumber > 0) {//中途切换角色加入周瑜
                get.info('moonyingzi').checkYingziTags(player.getCards("h"), player, true);
            };
        },
        async onremove(player, skill) {
            
        },
        filter:function (event, player, name) {
            if (name == "gameDrawEnd") {
                return get.info('moonyingzi').checkYingziTags(player.getCards("h"), player);
            } else {
                const cards = event.getg(player);
                if (!cards || cards.length === 0) return false;
                return get.info('moonyingzi').checkYingziTags(cards, player);
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name == "gameDrawEnd") {
                get.info('moonyingzi').checkYingziTags(player.getCards("h"), player, true);
            } else {
                get.info('moonyingzi').checkYingziTags(trigger.getg(player), player, true);
            }
        },
        /** @param {Card[] | Card} checkCards @param {Player} player */
        checkYingziTags(checkCards,player, isContent = false){
            const cards = player.getCards("h");
            if (!cards || cards.length === 0) return false;
            const hasTags = new Set();
            const suitsMap = { moonqinyin_tag: 'heart', moonqishi_tag: 'spade', moonshubi_tag: 'diamond', moonhuayi_tag: 'club' };
            const tags = Object.keys(suitsMap);
            for (const card of cards) {
                for (const tag of tags) {
                    if (card.hasGaintag(tag)) hasTags.add(tag);
                }
            }
            const notags = tags.filter(tag => !hasTags.has(tag));
            if (notags.length === 0) return false;
            if (get.itemtype(checkCards) === 'card') checkCards = [checkCards];
            if (Array.isArray(checkCards)) {
                checkCards = checkCards.filter(card => get.itemtype(card) === 'card');
            }
            if (checkCards.length === 0) return false;
            for (const toaddtag of notags) {
                const suit = suitsMap[toaddtag];
                const ToaddtagCards = checkCards.filter(card => get.suit(card,player) === suit);
                if (ToaddtagCards.length > 0) {
                    if(!isContent) {
                        return true;
                    } else {
                        player.addGaintag(ToaddtagCards[0], toaddtag);
                    }
                }
            }
            return false;
        },
        ai:{
            threaten: 1.5,
        },
        "_priority":Infinity,
    },
    moonyingmou: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #EE9A00>英谋</font>",
        intro: {
            content: function (storage, player) {
                const prompt1 = setColor("〖奇数〗：每回合每项限两次，你执行对应标签项。");
                const prompt2 = setColor("〖偶数〗：每回合每项限一次，你执行对应标签项。");
                const start = player.hp % 2 === 1 ? prompt1 : prompt2;
                const prompt3 = setColor("〖基本〗：使用下一张基本牌的基础数值+1。");
                const prompt4 = setColor("〖锦囊〗：使用下一张普通锦囊牌无距离限制且可多指定两个目标。");
                let result = start;
                if(player.hasSkill("moonyingmou_basic")) {
                    result += "<br>" + prompt3;
                }
                if(player.hasSkill("moonyingmou_trick")) {
                    result += "<br>" + prompt4;
                }
                return result;
            },
            onunmark: true,
            name: "<font color= #EE9A00>英谋</font>",
        },
        mod: {
            aiOrder:function (player, card, num) {
                if (get.name(card, player) === "tao" && player.isDamaged() && player.hp % 2 === 0) return num * 1.5;
                const tagsMap = get.info('moonyingmou').tagsMap;
                const tags = Object.keys(tagsMap);
                const tagCards = player.getCards("h").filter(card => {
                    return tags.some(tag => card.hasGaintag(tag));
                });
                if(!tagCards.includes(card)) return num;
                for(const tag of tags) {
                    const cards = player.getCards("h").filter(card => card.hasGaintag(tag));
                    if(cards.includes(card)) {
                        const bool = tagsMap[tag].filter(player);
                        const effect = tagsMap[tag].effect(player,true);
                        if(!bool) {
                            return num * 0.985;//毕竟有标签，优先使用其他的同名牌。
                        } else {
                            return effect > 0 ? num * 1.125 : num * 0.985;
                        }
                    }
                }
                return num;
            },
        },
        trigger: {
            global: ["equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        locked:false,
        async init(player, skill) {
            const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
            const hpnum = player.hp;
            const numset = hpnum % 2 === 1 ? 2 : 1;
            for (const tag of tags) {
                const usedKey = tag + "_used";
                if(!player.storage[tag]) player.storage[tag] = numset;
                if(!player.storage[usedKey]) player.storage[usedKey] = 0;
            }
            player.markSkill("moonyingmou");
        },
        async onremove(player, skill) {
            const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
            for (const tag of tags) {
                const usedKey = tag + "_used";
                if(player.storage[tag]) delete player.storage[tag];
                if(player.storage[usedKey]) delete player.storage[usedKey]
            }
            player.unmarkSkill("moonyingmou");
        },
        filter: function (event, player, name) {
            const evt = event.getl(player);
            if(evt && evt.gaintag_map) {
                const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
                for(const cardid in evt.gaintag_map) {
                    const loseTags = evt.gaintag_map[cardid];
                    if(loseTags.some(tag => {
                        if(tags.includes(tag)) {
                            return player.storage[tag + "_used"] < player.storage[tag];
                        }
                        return false;
                    })) return true;
                }
                return false;
            }
            return false;
        },
        async cost(event, trigger, player) {
            const setResult = { bool:false, targets:[], moonTagsMap:{
                moonqinyin_tag: {},
                moonqishi_tag: {},
                moonshubi_tag: {},
                moonhuayi_tag: {},
            }};
            const tagsMap = get.info('moonyingmou').tagsMap;
            const tags = Object.keys(tagsMap);
            const getloseTags = () => {
                const evt = trigger.getl(player);
                const getloseTags = [];
                if(evt && evt.gaintag_map) {
                    for(const cardid in evt.gaintag_map) {
                        const loseTags = evt.gaintag_map[cardid];
                        for(const tag of loseTags) {
                            if(tags.includes(tag)) {
                                if(player.storage[tag + "_used"] < player.storage[tag]) {
                                    getloseTags.push(tag);
                                }
                            }
                        }
                    }
                }
                return getloseTags;
            };
            const loseTags = getloseTags();
            const canChangeSkin = () => {
                const skinsID = player.checkSkins();
                const skinslist = [];
                for(let i = 0; i < 5; i++) {
                    const end = i === 0? '' : i.toString();
                    const skin = "moon_zhouyu" + end;
                    skinslist.push(skin);
                }
                return skinslist.includes(skinsID) && game.getExtensionConfig('银竹离火', "TAFset_skinschange");
            };
            const 琴音func = async () => {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(o => o.isIn());
                const otherPlayers = allPlayers.filter(o => o !== player);
                const wuPlayers = allPlayers.filter(o => o.group === 'wu');
                if(!wuPlayers.length || !otherPlayers.length) return;
                const 琴音prompt = setColor("〖琴音〗：是否令至多" + get.cnNumber(wuPlayers.length) + "名其他角色，令其选择一项：①交给你一张牌并回复一点体力；②令你摸一张牌并失去一点体力？");
                const 琴音result = await player.chooseTarget(琴音prompt, [1, wuPlayers.length], (card, player, target) => {
                    return otherPlayers.includes(target);
                }).set('ai', (target) => {
                    const valueTargets = tagsMap.moonqinyin_tag.effect(player);
                    if(valueTargets.includes(target)) return 1;
                    else return 0;
                }).forResult();
                if (琴音result.bool) {
                    if (canChangeSkin()) player.changeSkins(1)
                    /**@type {Player[]} */
                    const targets = 琴音result.targets.sortBySeat(player);
                    setResult.bool = true;
                    for(const target of targets) {
                        if(!setResult.targets.includes(target)) setResult.targets.push(target);
                    }
                    player.storage["moonqinyin_tag_used"] ++;
                    const index = player.storage["moonqinyin_tag_used"];
                    setResult.moonTagsMap.moonqinyin_tag[index] = targets;
                }
            };
            const 棋势func = async () => {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(o => o.isIn());
                const otherPlayers = allPlayers.filter(o => o !== player);
                if(!otherPlayers || otherPlayers.length === 0) return;
                const 棋势prompt = setColor("〖棋势〗：是否选择一名其他角色令其弃置所有♠牌？");
                const 棋势result = await player.chooseTarget(棋势prompt, 1, (card, player, target) => {
                    return otherPlayers.includes(target);
                }).set('ai', (target) => {
                    const valueTargets = tagsMap.moonqishi_tag.effect(player);
                    if(valueTargets.includes(target)) return 1;
                    else return 0;
                }).forResult();
                if (棋势result.bool) {
                    if (canChangeSkin()) player.changeSkins(2)
                    /**@type {Player[]} */
                    const targets = 棋势result.targets.sortBySeat(player);
                    setResult.bool = true;
                    for(const target of targets) {
                        if(!setResult.targets.includes(target)) setResult.targets.push(target);
                    }
                    player.storage["moonqishi_tag_used"] ++;
                    const index = player.storage["moonqishi_tag_used"];
                    setResult.moonTagsMap.moonqishi_tag[index] = targets;
                }
            };
            const 书笔func = async () => {
                const drawResult = await player.draw().forResult();
                if(drawResult.bool && drawResult.cards.length > 0) {
                    if (canChangeSkin()) player.changeSkins(3)
                    /**@type {Card[]} */
                    const cards = drawResult.cards;
                    const 书笔prompt = setColor("〖书笔〗");
                    await player.showCards(cards, get.translation(player) + "发动了" + 书笔prompt);
                    setResult.bool = true;
                    player.storage["moonshubi_tag_used"] ++;
                    const index = player.storage["moonshubi_tag_used"];
                    setResult.moonTagsMap.moonshubi_tag[index] = cards;
                }
            };
            const 画意func = async () => {
                /**@type {Card[]} */
                const fieldCards = player.getCardsform_new('hej',true ,(card) => !player.getCards('hej').includes(card));//第一个布尔值是随机
                if (fieldCards && fieldCards.length > 0) {
                    if (canChangeSkin()) player.changeSkins(4)
                    const card = fieldCards[0];//随机获得一张场上的牌。
                    const target = get.owner(card);
                    if(target && target !== player) {
                        if(!setResult.targets.includes(target)) setResult.targets.push(target);
                    }
                    setResult.bool = true;
                    player.storage["moonhuayi_tag_used"] ++;
                    const index = player.storage["moonhuayi_tag_used"];
                    setResult.moonTagsMap.moonhuayi_tag[index] = [card];
                }
            };
            for(const tag of loseTags) {
                switch (tag) {
                    case "moonqinyin_tag": await 琴音func(); break;
                    case "moonqishi_tag": await 棋势func(); break;
                    case "moonshubi_tag": await 书笔func(); break;
                    case "moonhuayi_tag": await 画意func(); break;
                    default: break;
                }
            }
            event.result = {
                bool: setResult.bool,
                targets: setResult.targets,
                cost_data: setResult.moonTagsMap,
            };
        },
        async content(event, trigger, player) {
            const moonTagsMap = event.cost_data;
            if(moonTagsMap) {
                const { moonqinyin_tag, moonqishi_tag, moonshubi_tag, moonhuayi_tag } = moonTagsMap;
                for(const index in moonqinyin_tag) {
                    /**@type {Player[]} */
                    const targets = moonqinyin_tag[index];
                    while (targets.length) {
                        const target = targets.shift();
                        const list = [
                            setColor("〖选项一〗：交给" + get.translation(player) + "一张牌，你回复一点体力。"),
                            setColor("〖选项二〗：令" + get.translation(player) + "摸一张牌，你失去一点体力。"),
                        ];
                        const chooseButton = await target.chooseButton([setColor('〖琴音〗'),
                            [list.map((item, i) => {return [i, item];}),"textbutton",],
                        ]).set("filterButton", (button) => {
                            if (button.link === 0) {
                                const cards = target.getGainableCards(player, "he");
                                return cards && cards.length > 0;
                            } else if (button.link === 1) {
                                return true;
                            }
                        }).set("selectButton", 1).set("forced", true).set("ai", (button) => {
                            const getLinks = () => {
                                let links = [];
                                const cards = target.getGainableCards(player, "he");
                                if (cards && cards.length > 0) links.push(0);
                                links.push(1);
                                return links;
                            };
                            const getValueLink = () => {
                                const links = getLinks(), isFriend = get.attitude(target, player) >= 2;
                                if (links.includes(0)) {
                                    const allCards = target.getGainableCards(player, "he");
                                    if(isFriend) {
                                        const sortedCards = allCards.sort((a, b) => {
                                            const aValue = player.getUseValue(a);
                                            const bValue = player.getUseValue(b);
                                            if(aValue !== bValue) return bValue - aValue;
                                            return get.value(a, target) - get.value(a, target);
                                        });
                                        const valueCards = sortedCards.slice(0, 1);
                                        if(valueCards.length > 0) return 0;
                                    } else {
                                        const recover = get.recoverEffect(target, target, target) > 0;
                                        const sortedCards = allCards.sort((a, b) => get.value(a, player) - get.value(a, player));
                                        const valueCards = sortedCards.slice(0, 1).filter(card => !player.canSaveCard(card, player));
                                        if(recover && valueCards.length > 0) return 0;
                                    }
                                }
                                return 1;
                            };
                            return button.link == getValueLink();
                        }).forResult();
                        if (chooseButton.bool) {
                            const choices = chooseButton.links;
                            if (choices.includes(0)) {
                                const result = await target.chooseCard("he", true, `选择交给${get.translation(player)}一张牌`).forResult();
                                if (result.bool) {
                                    await target.give(result.cards, player);
                                    await target.recover();
                                }
                            } else if (choices.includes(1)) {
                                await player.draw();
                                await target.loseHp();
                            }
                        }
                    }
                }
                for(const index in moonqishi_tag) {
                    /**@type {Player[]} */
                    const targets = moonqishi_tag[index];
                    for(const target of targets) {
                        const getDisCards = target.getDiscardableCards(player, 'he');
                        const spadeCards = getDisCards.filter(card => get.suit(card,target) === 'spade');
                        if (spadeCards && spadeCards.length > 0) {
                            const next = target.discard(spadeCards);
                            next.discarder = player;
                            await next;
                            const logP = setColor('因〖棋势〗弃置了'+get.cnNumber(spadeCards.length)+'张♠牌，即将摸一张牌。')
                            game.log(target, logP);
                            await target.draw();
                        } else { 
                            game.log(target, setColor('因〖棋势〗未弃置♠牌，'), player, setColor('将获得非♠牌至多各一张。'));
                            let gainCards = [];
                            const setSuits = ['heart', 'diamond', 'club'];
                            const foundSuits = new Set();
                            for(const card of player.getCardsform_new()) {
                                const suit = get.suit(card);
                                if(setSuits.includes(suit) && !foundSuits.has(suit)) {
                                    gainCards.push(card);
                                    foundSuits.add(suit);
                                    if(foundSuits.size === setSuits.length) {
                                        break;
                                    }
                                }
                            }
                            if(gainCards.length > 0) {
                                await player.gain(gainCards, "gain2");
                            }
                        }
                    }
                }
                for(const index in moonshubi_tag) {
                    /**@type {Card[]} */
                    const cards = moonshubi_tag[index];
                    if(cards && cards.length > 0) {
                        const suit = get.suit(cards[0],player);
                        if (suit === 'diamond') {
                            game.log(player, '获得的', cards[0], setColor('为♦牌。'));
                            const gainSuit = ['spade','heart', 'club'].randomGet();
                            const gainCards = player.specifyCards_new(gainSuit);
                            if(gainCards && gainCards.length > 0) {
                                await player.gain(gainCards, "gain2");
                            }
                        } else {
                            game.log(player, '获得的', cards[0], setColor('为非♦牌。'));
                        }
                        const canRecastcards = player.getCards('he').filter(card => player.canRecast(card));
                        if (canRecastcards && canRecastcards.length > 0) {
                            const 书笔prompt = setColor("〖书笔〗：请选择重铸一张牌。");
                            const 书笔result = await player.chooseCard(书笔prompt, 'he', 1, (card) => {
                                return player.canRecast(card);
                            }).set('ai', (card) => {
                                const valueCards = get.info('moonyingmou').tagsMap.moonshubi_tag.effect(player);
                                if(valueCards.includes(card)) return 1;
                                else return 0;
                            }).set('forced', true).forResult();
                            if (书笔result.bool) {
                                await player.recast(书笔result.cards);
                            }
                        }
                    }
                }
                for(const index in moonhuayi_tag) {
                    /**@type {Card[]} */
                    const cards = moonhuayi_tag[index];
                    if(cards && cards.length > 0) {
                        const target = get.owner(cards[0]);
                        let 画意prompt = setColor("〖画意〗");
                        const type = get.type(cards[0]);
                        switch (type) {
                            case "basic":
                                画意prompt += setColor(`：使用下一张基本牌的基础数值 + 1。${target ? '此牌来源者为：' + get.translation(target) + "。" : ""}`);
                                break;
                            case "trick":
                            case "delay":
                                画意prompt += setColor(`：使用下一张普通锦囊牌无距离限制且可多指定两个目标。${target ? '此牌来源者为：' + get.translation(target) + "。" : ""}`);
                                break;
                            case "equip":
                                画意prompt += setColor(`：重铸区域内所有♣牌，若无则摸一张牌。${target ? '此牌来源者为：' + get.translation(target) + "。" : ""}`);
                                break;
                            default:
                                break;
                        }
                        const args = [cards,'giveAuto','bySelf'];
                        if (target) args.push(target);  
                        await player.gain(...args);
                        await player.showCards(cards, get.translation(player) + "发动了" + 画意prompt);
                        switch (type) {
                            case "basic":
                                player.addSkill('moonyingmou_basic');
                                break;
                            case "trick":
                            case "delay":
                                player.addSkill('moonyingmou_trick');
                                break;
                            case "equip":
                                const canRecastclubCards = player.getCards('he').filter(card => get.suit(card,player) === "club" && player.canRecast(card));
                                if (canRecastclubCards && canRecastclubCards.length > 0) {
                                    await player.recast(canRecastclubCards);
                                    await player.draw();
                                }
                                break;
                            default:
                                break;
                        }
                        if (target && target.isIn())  {
                            game.log(target, "因", player, setColor("发动〖画意〗即将摸一张牌。"));
                            await target.draw();
                        }
                    }
                }
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
                    for (const tag of tags) {
                        const usedKey = tag + "_used";
                        player2.storage[usedKey] = 0;
                    }
                    await player2.removeSkill(event2.name);
                });
            }
        },
        tagsMap:{
            moonqinyin_tag: {
                filter: function (player) {
                    const usedKey = player.storage["moonqinyin_tag_used"];
                    const numset = player.storage["moonqinyin_tag"];
                    if (typeof usedKey !== "number" || typeof numset !== "number") return false;
                    return usedKey < numset;
                },
                effect: function (player, isaiOrder = false) {
                    let targets = [] , chooseNum = 0;
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const otherPlayers = allPlayers.filter(o => o !== player);
                    const wuPlayers = allPlayers.filter(o => o.group === 'wu');
                    if(wuPlayers.length && otherPlayers.length) {
                        const friends = otherPlayers.filter(o => get.attitude(player, o) >= 2);
                        const enemies = otherPlayers.filter(o => !friends.includes(o));
                        const value_Fs = friends.filter(o => {
                            if(o.isDamaged() && o.getGainableCards(player, "he").length > 0) {
                                return !o.getAliveBool() || o.hp < o.getSmaxHpFraction(1/2);
                            }
                            return false;
                        }).sort((a, b) => {
                            if (a.hp !== b.hp) return a.hp - b.hp;
                            const cardsA = a.getCards('hes').length;
                            const cardsB = b.getCards('hes').length;
                            return cardsB - cardsA;
                        });
                        const value_Es = enemies.filter(o => {
                            const gainable1 = o.getGainableCards(player, "he").length === 0;
                            const gainable2 = o.getGainableCards(player, "he").length > 0 && o.getCards('hes').length <= 3 && o.hp < o.getSmaxHpFraction(1/3);
                            return o.isHealthy() || gainable1 || gainable2;
                        }).sort((a, b) => {
                            const cardsA = a.getGainableCards(player, "he").length;
                            const cardsB = b.getGainableCards(player, "he").length;
                            if(cardsA !== cardsB) return cardsA - cardsB;
                            const cardsAx = a.getCards('hes').length;
                            const cardsBx = b.getCards('hes').length;
                            if(cardsAx !== cardsBx) return cardsAx - cardsBx;
                            return a.hp - b.hp;
                        });
                        const valueTargets = value_Fs.concat(value_Es);
                        if(valueTargets.length > 0) {
                            chooseNum = Math.min(valueTargets.length, wuPlayers.length);
                            targets = valueTargets.slice(0, chooseNum);
                        }
                    }
                    return isaiOrder ? chooseNum : targets;
                },
            },
            moonqishi_tag: {
                filter: function (player) {
                    const usedKey = player.storage["moonqishi_tag_used"];
                    const numset = player.storage["moonqishi_tag"];
                    if (typeof usedKey !== "number" || typeof numset !== "number") return false;
                    return usedKey < numset;
                },
                effect: function (player, isaiOrder = false) {
                    let targets = [] , chooseNum = 0;
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(o => o.isIn());
                    const otherPlayers = allPlayers.filter(o => o !== player);
                    if(otherPlayers.length) {
                        const friends = otherPlayers.filter(o => get.attitude(player, o) >= 2);
                        const enemies = otherPlayers.filter(o => !friends.includes(o));
                        let compareNum = player.getCards('hes').length;
                        const cardsNumList = allPlayers.filter(o => get.attitude(player, o) >= 2).map(o => o.getCards('hes').length);
                        if(cardsNumList.length > 0) compareNum = Math.max(...cardsNumList);
                        const value_Fs = friends.filter(o => o.getDiscardableCards(player, 'he').length === 0);
                        const firstTargets = enemies.filter(o => {
                            const cardsNum = o.getCards('hes').length;
                            return cardsNum >= compareNum && cardsNum > 0;
                        }).sort((a, b) => {
                            const cardsAx = a.getCards('hes').length;
                            const cardsBx = b.getCards('hes').length;
                            if(cardsAx !== cardsBx) return cardsBx - cardsAx;
                            return a.hp - b.hp;
                        });
                        const secondTargets = enemies.filter(o => {
                            const getDisEs = o.getDiscardableCards(player, 'e').filter(card => get.suit(card,o) === 'spade');
                            return getDisEs.length > 0;
                        }).sort((a, b) => {
                            const cardsAx = a.getCards('hes').length;
                            const cardsBx = b.getCards('hes').length;
                            if(cardsAx !== cardsBx) return cardsBx - cardsAx;
                            return a.hp - b.hp;
                        });
                        const thirdTargets = enemies.filter(o => {
                            const getDisCards = o.getDiscardableCards(player, 'he');
                            return getDisCards.length === 0;
                        });
                        const uniqueAdd = (list, currentList) => {
                            return list.filter(item => !currentList.includes(item));
                        };
                        let finalTargets = [...firstTargets];
                        finalTargets = finalTargets.concat(uniqueAdd(secondTargets, finalTargets));
                        finalTargets = finalTargets.concat(uniqueAdd(thirdTargets, finalTargets));
                        const valueTargets = finalTargets.concat(value_Fs);
                        if(valueTargets.length > 0) {
                            chooseNum = 1;
                            targets = [valueTargets[0]];
                        } else {
                            const value_Es = enemies.sort((a, b) => {
                                const cardsAx = a.getCards('hes').length;
                                const cardsBx = b.getCards('hes').length;
                                if(cardsAx !== cardsBx) return cardsBx - cardsAx;
                                return a.hp - b.hp;
                            });
                            const valueTargetsx = value_Fs.concat(value_Es);
                            if(valueTargetsx.length > 0) {
                                chooseNum = 1;
                                targets = [valueTargetsx[0]];
                            }
                        }
                    }
                    return isaiOrder ? chooseNum : targets;
                },
            },
            moonshubi_tag: {
                filter: function (player) {
                    const usedKey = player.storage["moonshubi_tag_used"];
                    const numset = player.storage["moonshubi_tag"];
                    if (typeof usedKey !== "number" || typeof numset !== "number") return false;
                    return usedKey < numset;
                },
                effect: function (player, isaiOrder = false) {
                    let chooseCards = [], value = 0;
                    const tagsMap = get.info('moonyingmou').tagsMap;
                    const tags = Object.keys(tagsMap);
                    /**@type {Card[]} */
                    const canRecastcards = player.getCards('he').filter(card => player.canRecast(card));
                    if (canRecastcards && canRecastcards.length > 0) {
                        const hasTagCards = canRecastcards.filter(card => tags.some(tag => card.hasGaintag(tag)));
                        const otherCards = canRecastcards.filter(card => !hasTagCards.includes(card)).sort((a, b) => get.value(a, player) - get.value(b, player));
                        const priorityMap = { moonhuayi_tag : 4, moonqishi_tag: 3, moonqinyin_tag: 2, moonshubi_tag: 1 };
                        const value_tagCards = hasTagCards.filter(card => {
                            if(get.name(card,player) === "tao") return false;
                            if(card.hasGaintag("moonqinyin_tag")) return tagsMap["moonqinyin_tag"].filter(player) && tagsMap["moonqinyin_tag"].effect(player, true) > 0;
                            if(card.hasGaintag("moonqishi_tag")) return tagsMap["moonqishi_tag"].filter(player) && tagsMap["moonqishi_tag"].effect(player, true) > 0;
                            if(card.hasGaintag("moonhuayi_tag")) return tagsMap["moonhuayi_tag"].filter(player) && tagsMap["moonhuayi_tag"].effect(player, true) > 0;
                            if(card.hasGaintag("moonshubi_tag")) return tagsMap["moonshubi_tag"].filter(player);
                            return false;
                        }).sort((a, b) => {
                            let priorityA = 0, priorityB = 0;
                            if (a.hasGaintag("moonhuayi_tag")) priorityA = priorityMap["moonhuayi_tag"];
                            else if (a.hasGaintag("moonqishi_tag")) priorityA = priorityMap["moonqishi_tag"];
                            else if (a.hasGaintag("moonqinyin_tag")) priorityA = priorityMap["moonqinyin_tag"];
                            else if (a.hasGaintag("moonshubi_tag")) priorityA = priorityMap["moonshubi_tag"];
                            if (b.hasGaintag("moonhuayi_tag")) priorityB = priorityMap["moonhuayi_tag"];
                            else if (b.hasGaintag("moonqishi_tag")) priorityB = priorityMap["moonqishi_tag"];
                            else if (b.hasGaintag("moonqinyin_tag")) priorityB = priorityMap["moonqinyin_tag"];
                            else if (b.hasGaintag("moonshubi_tag")) priorityB = priorityMap["moonshubi_tag"];
                            return priorityB - priorityA;
                        });
                        const qita_tagCards = hasTagCards.filter(card => !value_tagCards.includes(card));
                        const allCards = value_tagCards.concat(otherCards, qita_tagCards);
                        if(value_tagCards.length > 0) value = 1.5;
                        chooseCards = allCards.slice(0, 1);
                    }
                    return isaiOrder ? value : chooseCards;
                },
            },
            moonhuayi_tag: {
                filter: function (player) {
                    const usedKey = player.storage["moonshubi_tag_used"];
                    const numset = player.storage["moonshubi_tag"];
                    if (typeof usedKey !== "number" || typeof numset !== "number") return false;
                    return usedKey < numset;
                },
                effect: function (player, isaiOrder = false) {
                    let num = 0;
                    /**@type {Card[]} */
                    const fieldCards = player.getCardsform_new('hej',true ,(card) => !player.getCards('hej').includes(card));//第一个布尔值是随机
                    if(fieldCards && fieldCards.length > 0) {
                        num = 1;
                    }
                    return isaiOrder ? num : [];
                },
            },
        },
        ai:{
            expose:0.35,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": 
                    case "reverseEquip": 
                    case "unequip_ai": 
                        const tagsMap = get.info('moonyingmou').tagsMap;
                        const tags = Object.keys(tagsMap);
                        for(const tag of tags) {
                            const cards = player.getCards('h').filter(card => card.hasGaintag(tag));
                            if (cards.length > 0) {
                                if (tagsMap[tag].filter(player) && tagsMap[tag].effect(player, true) > 0) {
                                    return true;
                                }
                            }
                        }
                        return false;
                    default: 
                        return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    if (get.type(card) == "delay" && get.attitude(player, target) >= 2) return;
                    if (card && card.cards && card.cards.length > 0) {
                        const tagsMap = get.info('moonyingmou').tagsMap;
                        const tags = Object.keys(tagsMap);
                        for(const tag of tags) {
                            for (const effectcard of card.cards) {
                                if (effectcard.hasGaintag(tag) && tagsMap[tag].filter(player) && tagsMap[tag].effect(player, true) > 0) {
                                    return [1, tagsMap[tag].effect(player, true)];
                                }
                            }
                        }
                    }
                },
            },
        },
        group:["moonyingmou_change"],
        subSkill: {
            change:{
                trigger: { 
                    player: ["changeHpAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function (event, player,name) {
                    return true;
                },
                async content(event, trigger, player) {
                    const tags = ['moonqinyin_tag', 'moonqishi_tag', 'moonshubi_tag', 'moonhuayi_tag'];
                    const hpnum = player.hp;
                    const numset = hpnum % 2 === 1 ? 2 : 1;
                    for (const tag of tags) {
                        player.storage[tag] = numset;
                    }
                    player.markSkill("moonyingmou");
                },
                sub: true,
                sourceSkill: "moonyingmou",
                forced: true,
                "_priority": Infinity,
            },
            basic:{
                trigger: { player:["useCard"] },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced:true,
                async init(player, skill) {
                    player.markSkill("moonyingmou");
                },
                async onremove(player, skill) {
                    player.markSkill("moonyingmou");
                },
                filter: function (event, player,name) {
                    return get.type(event.card) == "basic";
                },
                async content(event, trigger, player) {
                    trigger.baseDamage++;
                    game.log(player, "使用的", trigger.card, "基础数值+1");
                    await player.removeSkill("moonyingmou_basic");
                },
                ai: {
                    effect: {
                        player: function (card, player, target) {
                            const type = get.type(card);
                            if (!type || type !== "basic") return;
                            if (get.tag(card, "damage") && get.attitude(player, target) < 2) return 2;
                            if (get.tag(card, "recover") && get.attitude(player, target) >= 2) return 2;
                        },
                    },
                },
                sub: true,
                sourceSkill: "moonyingmou",
                forced: true,
                "_priority": Infinity,
            },
            trick:{
                mod:{
                    targetInRange:function (card, player, target) {
                        const type = get.type(card);
                        if (type == "trick") return true;
                    },
                },
                trigger: { player:["useCard"] },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced:true,
                async init(player, skill) {
                    player.markSkill("moonyingmou");
                },
                async onremove(player, skill) {
                    player.markSkill("moonyingmou");
                },
                filter: function (event, player,name) {
                    return get.type(event.card) == "trick";
                },
                async content(event, trigger, player) {
                    const step = async () => {
                        const cardinfo = get.info(trigger.card, false);
                        if (cardinfo.allowMultiple === false) return;
                        if (cardinfo.multitarget === false) return;
                        if (cardinfo.type === "trick") {
                            const targets = game.filterPlayer((current)=> {
                                return !trigger.targets.includes(current) && 
                                lib.filter.targetEnabled2(trigger.card, player, current) && 
                                lib.filter.targetInRange(trigger.card, player, current);
                            });
                            if (targets.length > 0) {
                                const num = Math.min(2, targets.length);
                                const skillPrompt =  setColor("是否为〖" + get.translation(trigger.card) + "〗增加至多" + get.cnNumber(num) + "个额外目标？");
                                const result = await player.chooseTarget(skillPrompt, [1, num], (card, player, target) => {
                                    return targets.includes(target);
                                }).set("ai", (target) => {
                                    return get.effect(target, trigger.card, player, player);
                                }).forResult();
                                if (result.bool) {
                                    const targets = result.targets.sortBySeat(player);
                                    const fanyilist = targets.map(target => get.translation(target)).join("丨");
                                    const log = setColor("为〖" + get.translation(trigger.card) + "〗额外指定了「" + fanyilist + "」作为目标。");
                                    game.log(player,log);
                                    for (let target of targets) {
                                        if (!trigger.targets.includes(target)) {
                                            trigger.targets.push(target);
                                        }
                                    }
                                }
                            }
                        }
                    };
                    await step();
                    await player.removeSkill("moonyingmou_trick");
                },
                ai: {
                    effect: {
                        player: function (card, player, target) {
                            const type = get.type(card);
                            if (!type || type !== "trick") return;
                            const cardinfo = get.info(card, false);
                            if (cardinfo.allowMultiple === false) return;
                            if (cardinfo.multitarget === false) return;
                            if (cardinfo.type === "trick") {
                                const targets = game.players.filter(o => o.isIn());
                                if (targets.length > 1) {
                                    const num = Math.min(2, targets.length);
                                    return [1, num];
                                } else {
                                    return [1, 0.5];
                                }
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "moonyingmou",
                forced: true,
                "_priority": Infinity,
            },
        },
        "_priority":Infinity,
    },
};