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
export const TAF_sunSkills = {
    //司马懿
    sunquanmou: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init (player, skill) {
            game.broadcastAll(function (player) {
                player.style.border = '3px solid red';
                player.style.boxShadow = '0 0 10px 5px red';
                player.style.transform += 'rotate(6400deg)';
                setTimeout(function () {
                    player.style.transform += 'rotate(-6400deg)';
                    player.style.border = '';
                    player.style.boxShadow = '';
                }, 500);
            }, player);
            if (!player.storage.skill) player.storage.skill = false;
        },
        async onremove(player, skill) {
            const skills = ['sunquanmou_wei','sunquanmou_shu','sunquanmou_wu'];
            for(const skill of skills) {
                if(player.hasSkill(skill, null, null, false)) player.removeSkill(skill);
            }
        },
        mod:{
            maxHandcardBase: function (player, num) {
                let count = 1;
                if (player.hasSkill('sunquanmou_wei', null, null, false)) count ++;
                if (player.hasSkill('sunquanmou_shu', null, null, false)) count ++;
                if (player.hasSkill('sunquanmou_wu', null, null, false)) count ++;
                return count;
            },
            aiOrder:function (player, card, num) {
                const tagCards = player.getCards("hej").filter(card => card.hasGaintag("sunxiongyi_tag"));
                if(!tagCards || tagCards.length === 0) return;
                const typeCards = tagCards.filter(card => {
                    return get.type(card) == "basic" || get.type(card) == "trick" || get.type(card) == "equip";
                });
                if(!typeCards.includes(card)) return;
                const type = get.type(card);
                const getUseable = (type) => {
                    const evts = player.getHistory("useCard",evt => {
                        return get.type(evt.card) == type;
                    });
                    return evts.length;
                };
                switch (type) {
                    case "basic":
                        if (getUseable("basic") <= 1 && player.hasSkill('sunquanmou_wei', null, null, false)) {
                            if(get.name(card,player) == "sha") return num * 2;
                            if(get.name(card,player) == "jiu") return num * 1.5;
                        }
                        return num;
                    case "trick":
                        if (getUseable("trick") <= 2 && player.hasSkill('sunquanmou_shu', null, null, false)) return num * 3;
                        return num;
                    case "equip":
                        const cards = player.getCards("hej").filter(c => player.canRecast(c));
                        if (getUseable("equip") <= 3 && player.hasSkill('sunquanmou_wu', null, null, false) && cards.length > 0) return num * 4;
                        return num;
                    default:
                        return num;
                }
            },
        },
        trigger:{
            player: ["phaseAfter","useCard","useCardAfter"],
        },
        locked:true,
        forced:true,
        filter:function(event, player, name) {
            if (event.name == "useCard") {
                const bool = player.hasHistory("lose", evt => {
                    if (evt.getParent() != event || !evt.gaintag_map) return false;
                    for (let i in evt.gaintag_map) {
                        for (let tag of evt.gaintag_map[i]) {
                            if (tag === 'sunxiongyi_tag') return true;
                        }
                    }
                    return false;
                });
                if(!bool) return false;
                const getUseable = (type) => {
                    const evts = player.getHistory("useCard",evt => {
                        return get.type(evt.card) == type;
                    });
                    return evts.length;
                };
                if (name == "useCardAfter") {
                    const type = get.type(event.card);
                    if (type && type == "basic") {
                        return getUseable("basic") <= 1 && player.hasSkill('sunquanmou_wei', null, null, false);
                    } else if (type && type == "equip") {
                        const cards = player.getCards("hej").filter(c => player.canRecast(c));
                        return getUseable("equip") <= 3 && player.hasSkill('sunquanmou_wu', null, null, false) && cards.length > 0;
                    }
                    return false;
                } else {
                    const type = get.type(event.card);
                    if(!type || type !== "trick") return false;
                    return getUseable("trick") <= 2 && player.hasSkill('sunquanmou_shu', null, null, false);
                }
            } else {
                return true;
            }
        },
        async content(event, trigger, player) {
            if (trigger.name == "useCard") {
                const type = get.type(trigger.card);
                switch (type) {
                    case "basic":
                        if (trigger.addCount !== false) {
                            trigger.addCount = false;
                            const stat = player.getStat("card"), name = trigger.card.name;
                            if (typeof stat[name] == "number") {
                                stat[name]--;
                                game.log(player,'使用的', trigger.card, '不计入次数。')
                            }
                        }
                        break;
                    case "trick":
                        trigger.effectCount++;
                        break;
                    case "equip":
                        const prompt = setColor("〖权谋〗：是否重铸区域内一张牌，并摸一张牌？");
                        const cards = player.getCards("hej").filter(c => player.canRecast(c));
                        if (cards.length) {
                            const chooseButton = await player.chooseCardButton(cards, prompt, 1).set("filterButton", (button) => {
                                return true;
                            }).set("ai", (button) => {
                                const cardsJ = cards.filter(c => {
                                    const name = get.name(c,player) , nature = get.nature(c,player);
                                    const Vcard = {name: name, nature: nature, isCard: true};
                                    return player.getCards("j").includes(c) && get.effect(player, Vcard, player, player) < 0;
                                });
                                const otherCards = cards.filter(c => !cardsJ.includes(c)).sort((a, b) => {
                                    return get.value(a,player) - get.value(b,player);
                                });
                                const getValueCards = cardsJ.concat(otherCards).slice(0, 1);
                                if (getValueCards.includes(button.link)) return 1;
                                else return 0;
                            }).forResult();
                            if (chooseButton.bool) {
                                await player.recast(chooseButton.links[0]);
                                await player.draw();
                            }
                        }
                        break;
                }
            } else {
                await player.draw();
            }
        },
        group: [],
        ai:{
            noe: true,
            reverseEquip:true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    default: return false;
                }
            },
            effect:{
                player: function (card, player, target) {
                    const tagCards = player.getCards("hej").filter(card => card.hasGaintag("sunxiongyi_tag"));
                    if(!tagCards || tagCards.length === 0) return;
                    const typeCards = tagCards.filter(card => {
                        return get.type(card) == "basic" || get.type(card) == "trick" || get.type(card) == "equip";
                    });
                    if(!typeCards || typeCards.length === 0) return;
                    const getUseable = (type) => {
                        const evts = player.getHistory("useCard",evt => {
                            return get.type(evt.card) == type;
                        });
                        return evts.length;
                    };
                    const type = get.type(card);
                    if (type && type == "trick") {
                        if (player.hasSkill('sunquanmou_shu', null, null, false) && card.cards && card.cards.length === 1) {
                            const effectcard = card.cards[0];
                            if(get.type(effectcard) === type && getUseable("trick") <= 2) {
                                const name = get.name(card);
                                if (name == "tiesuo" || name == "wuxie") return 'zeroplayertarget';
                                return [1, 2];
                            }
                        }
                    } else if (type && type == "equip") {
                        if(player.hasSkill('sunquanmou_wu', null, null, false) && card.cards && card.cards.length === 1) {
                            const effectcard = card.cards[0];
                            const cards = player.getCards("hej").filter(c => player.canRecast(c));
                            if(get.type(effectcard) === type && getUseable("equip") <= 3 && cards.length > 0) {
                                return [1, 2.5];
                            }
                        }
                    }
                },
            },
        },
        subSkill:{
            wei:{
                mark:true,
                marktext:"<font color= #0088CC>魏</font>",
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                intro:{
                    content:function(){
                        return [
                            "洛水为誓，皇天为证，吾意不在刀兵",
                            "以谋代战，攻形不以力，攻心不以勇。",
                            "烽烟起大荒，戎军远役，问不臣者谁？",
                            "挥斥千军之贲，长驱万里之远",
                            "以权谋而立者，必失大义于千秋……"
                        ].randomGet();
                    },
                },
                sub:true,
                sourceSkill:"sunquanmou",
            },
            shu:{
                mark:true,
                marktext:"<font color= #FF2400>蜀</font>",
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                intro:{
                    content:function(){
                        return [
                            "鸿门之宴虽歇，会稽之胆尚悬，孤岂姬、项之辈。",
                            "昔藏青锋于沧海，今潮落，可现兵！",
                            "率土之滨皆为王臣，辽土亦居普天之下。",
                            "青云远上，寒锋试刃，北雁当寄红翎。",
                            "人立中流，非己力可向，实大势所迫……"
                        ].randomGet();
                    },
                },
                sub:true,
                sourceSkill:"sunquanmou",
            },
            wu:{
                mark:true,
                marktext:"<font color= #48D1CC>吴</font>",
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                intro:{
                    content:function(){
                        return [
                            "转守为攻，以静制动",
                            "司马氏，乃天命之所加矣！",
                            "煞星聚顶，你死到临头了！",
                            "天狼星光大盛，天下易主可期！",
                            "忍一时，风平浪静。",
                            "退一步，海空天空。",
                            "老骥伏枥，志在千里。",
                            "烈士暮年，壮心不已！",
                            "赦你死罪，你去吧！",
                            "老夫，即是天命！",
                            "顺应天意。得道多助。",
                            "天要亡你，谁人能救？",
                            "受命于天，既寿永昌！",
                            "一鼓作气，破敌制胜！",
                            "天之道，轮回也。",
                            "鼎足三分，三家归晋！"
                        ].randomGet();
                    },
                },
                sub:true,
                sourceSkill:"sunquanmou",
            },
        },
    },
    sunxiongyi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init(player, skill) {
            if(!player.storage.sunxiongyi) player.storage.sunxiongyi = false;
            if(!player.storage.sunxiongyi_used) {
                player.storage.sunxiongyi_used = {};
                player.storage.sunxiongyi_used.phase = 1;
                player.storage.sunxiongyi_used.damage = 1;
            }
            await get.info('sunxiongyi').changeSkins(player);
        },
        async onremove(player, skill) {
            delete player.storage.sunxiongyi;
            delete player.storage.sunxiongyi_used;
        },
        changeSkins: async function (player) {
            const SkinID = player.getSkinID();
            const list = ['sun_simayi','sun_simayi1','sun_simayi2','sun_simayi3','sun_simayi4'];
            if(!list.includes(SkinID)) return;
            const bool = player.storage.sunxiongyi;
            const skinBool = () =>{
                if(!player.hasSkill('sunquanmou_wei', null, null, false)) return false;
                if(!player.hasSkill('sunquanmou_shu', null, null, false)) return false;
                if(!player.hasSkill('sunquanmou_wu', null, null, false)) return false;
                return true;
            };
            if(!skinBool()) {
                if(!bool) {//阳
                    player.changeSkins(1);
                } else {//阴
                    player.changeSkins(2);
                }
            } else {
                if(!bool) {//阳
                    player.changeSkins(3);
                } else {//阴
                    player.changeSkins(4);
                }
            }
        },
        enable: "phaseUse",
        trigger:{
            global:["damageBegin1"]
        },
        locked:false,
        filter:function (event, player, name) {
            if(event.type && event.type === 'phase') {
                return player.storage.sunxiongyi_used && player.storage.sunxiongyi_used.phase > 0;
            } else {
                if (!player.hasSkill('sunquanmou_wei', null, null, false) || !player.hasSkill('sunquanmou_shu', null, null, false) || !player.hasSkill('sunquanmou_wu', null, null, false)) return false;
                const target = event.player, source = event.source, num = event.num;
                if (!target || !source || !num) return false;
                if (source === player || target === player) {
                    return num > 0 && player.storage.sunxiongyi_used && player.storage.sunxiongyi_used.damage > 0;
                }
                return false;
            }
        },
        filterTarget(card, player, target) {
            return player !== target;
        },
        selectTarget(){
            return 1;
        },
        ai2:function (target, targets){
            const player = get.player();
            const bool = player.storage.sunxiongyi;
            const groupMap = {}, friendMap = {}, enemyMap = {};
            for(const p of game.players.filter(o => o !== player)) {
                const group = p.group;
                if(!groupMap[group]) groupMap[group] = [];
                if(!friendMap[group]) friendMap[group] = [];
                if(!enemyMap[group]) enemyMap[group] = [];
                groupMap[group].push(p);
                const att = get.attitude(player, p);
                if(att && att >= 2) friendMap[group].push(p);
                if(att && att < 2) enemyMap[group].push(p);
            }
            const findMax = (map) => {
                let max = 0, maxGroup = null;
                for(const group in map) {
                    if(map[group].length > max) {
                        max = map[group].length;
                        maxGroup = group;
                    }
                }
                return maxGroup;
            };
            const findToExclude = (map) => {
                let maxFriends = 0, excludedGroup = null;
                for(const groupToExclude in groupMap) {
                    let totalFriends = 0;
                    for(const group in map) {
                        if(group !== groupToExclude) {
                            const friends = map[group].filter(p => get.attitude(player, p) >= 2);
                            totalFriends += friends.length;
                        }
                    }
                    if(totalFriends > maxFriends) {
                        maxFriends = totalFriends;
                        excludedGroup = groupToExclude;
                    }
                }
                return excludedGroup;
            };
            if(!bool) {//阳
                const maxGroup = findMax(groupMap);
                const maxFriendGroup = findMax(friendMap);
                if(maxFriendGroup !== null) return target.group === maxFriendGroup? 1 : 0;
                if(maxGroup !== null) return target.group === maxGroup? 1 : 0;
                return 0;
            } else {//阴
                const toexcludedGroup = findToExclude(groupMap);
                if(toexcludedGroup !== null) return target.group === toexcludedGroup ? 1 : 0;
                return game.players.filter(o => o !== player).randomGet() === target ? 1 : 0;
            }
        },
        promptfunc(event, player){
            if (!player.storage.sunxiongyi) player.storage.sunxiongyi = false;
            const bool = player.storage.sunxiongyi;
            const prompt阳 = setColor("〖阳〗：是否选择场上一名其他角色：将势力调整至与目标相同，然后令场上与其相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力。");
            const prompt阴 = setColor("〖阴〗：是否选择场上一名其他角色：将势力调整至与目标不同，然后令场上与其不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力。");
            return !bool ? prompt阳 : prompt阴;
        },
        async cost(event, trigger, player) {
            if(!trigger) return;
            if (!player.storage.sunxiongyi) player.storage.sunxiongyi = false;
            const bool = player.storage.sunxiongyi;
            const target = trigger.player, source = trigger.source;
            /**@type {Player}*/
            let skilltarget;
            if (target === player) skilltarget = source;
            if (source === player) skilltarget = target;
            const skilltargetname = skilltarget === player ? "「你」" : "「" + get.translation(skilltarget) + "」";
            const skilltargetGroup = "「" + get.translation(skilltarget.group) + "」";
            const prompt阳 = setColor("〖雄奕〗：阳，是否将势力调整至与"+ skilltargetname +"相同，若如此做：令场上与"+ skilltargetGroup +"相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力。");
            const prompt阴 = setColor("〖雄奕〗：阴，是否将势力调整至与"+ skilltargetname +"不同，若如此做：令场上与"+ skilltargetGroup +"不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力。");
            const prompt = !bool ? prompt阳 : prompt阴;
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (result.bool) {
                await get.info('sunxiongyi').changeSkins(player);
                event.result = {
                    bool: true,
                    targets: [skilltarget],//log日志
                    cost_data: skilltarget,
                };
            }
        },
        async content(event, trigger, player) {
            const bool = player.storage.sunxiongyi;
            /**
             * @param {Player} target 
             */
            const sunxiongyi = async (target, bool) => {
                const group = player.group;
                const changeGroup = async () => {
                    const group = target.group;
                    if (!bool) {
                        if (player.group !== group) await player.changeGroup(group);
                    } else {
                        if (player.group === group) {
                            const setgroups = ['wei', 'shu', 'wu', 'qun', 'jin'];
                            const othrtGroups = game.players.map(p => p.group).filter(g => !setgroups.includes(g));
                            const allGroups = setgroups.concat(othrtGroups);
                            const changeGroup = allGroups.filter(g => g !== group).randomGet();
                            await player.changeGroup(changeGroup);
                        }
                    }
                };
                await changeGroup();
                const recastSuits = [];
                const targets = !bool ? game.players.filter(p => p.group === target.group).sortBySeat(target) : game.players.filter(p => p.group !== target.group).sortBySeat(target);
                /** @param {Player[]} targets */
                const goon = async (targets) => {
                    if (targets.length === 0) return;
                    for (const target of targets) {
                        if (!bool) {
                            const drawResult = await target.draw().forResult();
                            if(drawResult.bool) {
                                if(target === player) player.addGaintag(drawResult.cards, "sunxiongyi_tag");
                            }
                        }
                        const cards = !bool ? target.getGainableCards(player,"hej") : target.getCards("hej").filter(c => target.canRecast(c));
                        if (!cards || cards.length === 0) continue;
                        const prompt = !bool ? setColor("请选择一张牌，将之交给"+get.translation(player)) : setColor("请选择一张牌，将之重铸。");
                        const chooseButton = await target.chooseCardButton(cards, prompt, 1).set("filterButton", (button) => {
                            return true;
                        }).set("ai", (button) => {
                            const cardsJ = cards.filter(c => {
                                const name = get.name(c,target) , nature = get.nature(c,target);
                                const Vcard = {name: name, nature: nature, isCard: true};
                                return target.getCards("j").includes(c) && get.effect(target, Vcard, player, target) < 0;
                            });
                            const otherCards = cards.filter(c => !cardsJ.includes(c));
                            if(target === player && !bool) {
                                const notHasTags = otherCards.filter(card => !card.hasGaintag("sunxiongyi_tag"));
                                const 剩余Cards = otherCards.filter(card => !notHasTags.includes(card)).sort((a, b) => {
                                    return get.value(b,target) - get.value(a,target);
                                });
                                const shaCards = notHasTags.filter(card => {
                                    const bool = get.name(card,target) === 'sha';
                                    const hasTags = target.getCards("hej").filter(c => get.name(c,target) === 'sha' && c.hasGaintag("sunxiongyi_tag")).length > 0;
                                    return hasTags ? false : bool;
                                }).sort((a, b) => {
                                    return _status.currentPhase === target ? target.getUseValue(get.autoViewAs(b)) - target.getUseValue(get.autoViewAs(a)) : get.value(b,target) - get.value(a,target);
                                });
                                const jiuCards = notHasTags.filter(card => {
                                    const bool = get.name(card,target) === 'jiu';
                                    const hasTags = target.getCards("hej").filter(c => get.name(c,target) === 'jiu' && c.hasGaintag("sunxiongyi_tag")).length > 0;
                                    return hasTags ? false : bool;
                                }).sort((a, b) => {
                                    return _status.currentPhase === target ? target.getUseValue(get.autoViewAs(b)) - target.getUseValue(get.autoViewAs(a)) : get.value(b,target) - get.value(a,target);
                                });
                                const trickCards = notHasTags.filter(card => {
                                    const bool1 = get.type(card) === 'trick' && get.name(card,target) !== 'wuxie' && get.name(card,target) !== 'tiesuo';
                                    const bool2 = _status.currentPhase === target ? target.getUseValue(get.autoViewAs(card)) > 0 : true;
                                    const hasTags = target.getCards("hej").filter(c => get.type(c) === 'trick' && c.hasGaintag("sunxiongyi_tag")).length > 1;
                                    return hasTags ? false : bool1 && bool2;
                                }).sort((a, b) => {
                                    return _status.currentPhase === target ? target.getUseValue(b) - target.getUseValue(a) : get.value(b,target) - get.value(a,target);
                                });
                                const equipCards = notHasTags.filter(card => {
                                    const bool1 = get.type(card) === 'equip';
                                    const bool2 = _status.currentPhase === target ? target.getCards("hej").includes(card) : target.getCards("h").includes(card);
                                    const hasTags = target.getCards("hej").filter(c => get.type(c) === 'equip' && c.hasGaintag("sunxiongyi_tag")).length > 2;
                                    return hasTags ? false : bool1 && bool2;
                                }).sort((a, b) => {
                                    return get.value(b,target) - get.value(a,target);
                                });
                                const valueNotHasTags = () => {
                                    const getUseable = (type) => {
                                        const evts = target.getHistory("useCard",evt => {
                                            return get.type(evt.card) == type;
                                        });
                                        return evts.length;
                                    };
                                    if(getUseable("basic") <= 1) return shaCards.concat(trickCards, equipCards, jiuCards);
                                    if(getUseable("trick") <= 2) return trickCards.concat(equipCards, shaCards, jiuCards);
                                    if(getUseable("equip") <= 3) return equipCards.concat(trickCards, shaCards, jiuCards);
                                    return jiuCards.concat(shaCards, trickCards, equipCards);
                                };
                                const getNotHasTagsValues = valueNotHasTags();
                                const otherNotHasTagsValues = notHasTags.filter(card => !getNotHasTagsValues.includes(card));
                                const allCards = cardsJ.concat(getNotHasTagsValues, otherNotHasTagsValues, 剩余Cards);
                                const getValues = allCards.slice(0, 1);
                                if (getValues.includes(button.link)) return 1;
                                else return 0;
                            } else {
                                const att = get.attitude(target, player);
                                if (!bool) {//阳
                                    const valueCards = otherCards.sort((a, b) => {
                                        const bool = att >= 2 && _status.currentPhase === player;
                                        return bool ? player.getUseValue(get.autoViewAs(b)) - player.getUseValue(get.autoViewAs(a)) : get.value(a,target) - get.value(b,target);
                                    });
                                    const sortedAllCards = cardsJ.concat(valueCards).slice(0, 1);
                                    if (sortedAllCards.includes(button.link)) return 1;
                                    else return 0;
                                } else {//阴
                                    const valueCards = otherCards.filter(c => {
                                        const bool1 = (att && att >= 2) ? !recastSuits.includes(get.suit(c)) : recastSuits.includes(get.suit(c));
                                        const bool2 = target === player ? true : get.value(c,target) < compareValue(target, 'tao');
                                        return bool1 && bool2;
                                    }).sort((a, b) => {
                                        return get.value(a,target) - get.value(b,target);
                                    });
                                    const 剩余Cards = otherCards.filter(c => !valueCards.includes(c)).sort((a, b) => {
                                        return get.value(a,target) - get.value(b,target);
                                    });
                                    const sortedAllCards = cardsJ.concat(valueCards, 剩余Cards).slice(0, 1);
                                    if (sortedAllCards.includes(button.link)) return 1;
                                    else return 0;
                                }
                            }
                        }).set("forced", true).forResult();
                        if (chooseButton.bool) {
                            if (!bool) {
                                const give = async () => {
                                    await target.give(chooseButton.links, player);
                                    player.addGaintag(chooseButton.links,"sunxiongyi_tag");
                                };
                                await give();
                            } else {
                                const recast = async () => {
                                    await target.recast(chooseButton.links, undefined, async (target) => {
                                        const drawResult = await target.draw().forResult();
                                        if(drawResult.bool) {
                                            if(target === player) player.addGaintag(drawResult.cards,"sunxiongyi_tag");
                                        }
                                    });
                                    const suit = get.suit(chooseButton.links[0]);
                                    const setSuits = ['spade', 'heart', 'diamond', 'club']
                                    if (suit && setSuits.includes(suit) && !recastSuits.includes(suit)) {
                                        recastSuits.push(suit);
                                    }
                                };
                                await recast();
                            }
                        }
                    }
                };
                await goon(targets);
                /** @param {string[]} recastSuits */
                const gainCards = async (recastSuits) => {
                    if (recastSuits.length > 0) {
                        /**  @type {Card[]}  */
                        const allPileCards = player.getCardsform_new();
                        const gainCards = [], gainSuits = [];
                        for (const card of allPileCards) {
                            const suit = get.suit(card);
                            if (suit && recastSuits.includes(suit) && !gainSuits.includes(suit)) {
                                gainCards.push(card);
                                gainSuits.push(suit);
                            }
                            if (gainCards.length >= recastSuits.length) break;
                        }
                        if (gainCards.length > 0) {
                            await player.gain(gainCards,"gain2");
                            player.addGaintag(gainCards,"sunxiongyi_tag");
                        }
                    }
                }
                await gainCards(recastSuits);
                await player.changeGroup(group);
                player.changeZhuanhuanji(event.name);
                await get.info('sunxiongyi').changeSkins(player);
            };
            const target = !trigger ? event.target : event.cost_data;
            await sunxiongyi(target, bool);
            if (!trigger) {
                player.storage.sunxiongyi_used.phase --;
            } else {
                player.storage.sunxiongyi_used.damage --;
            }
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                if (!player.storage.sunxiongyi_used) {
                    player2.storage.sunxiongyi_used = {};
                    player2.storage.sunxiongyi_used.phase = 1;
                    player2.storage.sunxiongyi_used.damage = 1;
                }
                player2.storage.sunxiongyi_used.phase = 1;
                player2.storage.sunxiongyi_used.damage = 1;
                await player2.removeSkill(event2.name);
            });
        },
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player) {
                const bool = player.storage.sunxiongyi;
                let yang = "阳，将势力调整至与目标相同，然后令场上与其相同势力玩家依次摸一张牌并交予你区域内一张牌，最后你重置势力。",
                    yin = "阴，将势力调整至与目标不同，然后令场上与其不同势力玩家依次重铸一张牌后，你获得所重铸花色至多各一张牌，最后你重置势力。";
                return !bool ? setColor(yang) : setColor(yin);
            }
        },
        ai:{
            maixie:true,
            maixie_hp:true,
            skillTagFilter: function (player, tag, arg) {
                if (tag === "maixie" || tag === "maixie_hp") {
                    if (!player.hasSkill('sunquanmou_wei', null, null, false) || !player.hasSkill('sunquanmou_shu', null, null, false) || !player.hasSkill('sunquanmou_wu', null, null, false)) return false;
                    return player.storage.sunxiongyi_used && player.storage.sunxiongyi_used.damage > 0;;
                }
            },
            order: function (item, player) {
                const getUseable = (type) => {
                    const evts = get.player().getHistory("useCard",evt => {
                        return get.type(evt.card) == type;
                    });
                    return evts.length;
                };
                const cards = get.player().getCards("hs");
                const typeCards = cards.filter(card => {
                    return get.type(card) == "basic" || get.type(card) == "trick" || get.type(card) == "equip";
                });
                if (typeCards.length > 0) {
                    let max = 0;
                    for (const card of typeCards) {
                        const type = get.type(card);
                        if(type === "basic") {
                            if(getUseable("basic") <= 1) {
                                const order = get.order(card, get.player());
                                if (order > max) max = order;
                            }
                        } else if(type === "trick") {
                            if(getUseable("trick") <= 2) {
                                const order = get.order(card, get.player());
                                if (order > max) max = order;
                            }
                        } else if(type === "equip") {
                            if(getUseable("equip") <= 1) {
                                const order = get.order(card, get.player());
                                if (order > max) max = order;
                            }
                        }
                    }
                    return max + 1.5;
                } else {
                    return 13;
                }
            },
            effect:{
                target: function (card, player, target) {
                    if (get.tag(card, "damage")) {
                        const filter = () => {
                            const bool1 = target.hasSkill('sunquanmou_wei', null, null, false) && target.hasSkill('sunquanmou_shu', null, null, false) && target.hasSkill('sunquanmou_wu', null, null, false);
                            const bool2 = target.storage.sunxiongyi_used && target.storage.sunxiongyi_used.damage > 0;
                            return bool1 && bool2;
                        };
                        if (filter()) {
                            if (!target.hasFriend()) return;
                            if (!target.getAliveBool()) return;
                            if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                            const compareNum = Math.floor(target.maxHp / 2);
                            if (target.hp > compareNum) {
                                const bool = target.storage.sunxiongyi;
                                const groupMap = {}, friendMap = {}, enemyMap = {};
                                for(const p of game.players.filter(o => o !== target)) {
                                    const group = p.group;
                                    if(!groupMap[group]) groupMap[group] = [];
                                    if(!friendMap[group]) friendMap[group] = [];
                                    if(!enemyMap[group]) enemyMap[group] = [];
                                    groupMap[group].push(p);
                                    const att = get.attitude(target, p);
                                    if(att && att >= 2) friendMap[group].push(p);
                                    if(att && att < 2) enemyMap[group].push(p);
                                }
                                const getYang = (map) => {
                                    let max = 0, maxGroup = null;
                                    for(const group in map) {
                                        if(map[group].length > max) {
                                            max = map[group].length;
                                            maxGroup = group;
                                        }
                                    }
                                    return max;
                                };
                                const getYin = (map) => {
                                    let maxFriends = 0, excludedGroup = null;
                                    for(const groupToExclude in groupMap) {
                                        let totalFriends = 0;
                                        for(const group in map) {
                                            if(group !== groupToExclude) {
                                                const friends = map[group].filter(p => get.attitude(target, p) >= 2);
                                                totalFriends += friends.length;
                                            }
                                        }
                                        if(totalFriends > maxFriends) {
                                            maxFriends = totalFriends;
                                            excludedGroup = groupToExclude;
                                        }
                                    }
                                    return maxFriends;
                                };
                                return !bool ? [1, getYang(friendMap) > 0 ? getYang(friendMap) : getYang(groupMap)] : [1, getYin(groupMap) + 1];
                            }
                        }
                    }
                    if (get.tag(card, "recover") && _status.currentPhase == target && !target.needsToDiscard()) {
                        return [1, -2];
                    }
                },
            },
            result:{
                player: 1,
            },
        },
        "_priority":0,
    },
    sunpingling: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init(player, skill) {
            await game.changeGroupSkill(player, skill);
        },
        async onremove(player, skill) {
            await game.removeGroupSkill(player, skill);
        },
        trigger:{
            global:["dying"],
        },
        locked:true,
        forced:true,
        changeGroup:['wei','jin'],
        changeSkins: async function (skill, player) {
            await get.info('sunxiongyi').changeSkins(player);
        },
        categories(skill, player) {
            const changeGroup = lib.skill[skill].changeGroup;
            if(Array.isArray(changeGroup) && changeGroup.length === 2) {
                return ['势力转换技'];
            } else {
                return [];
            }
        },
        filter:function (event, player, name) {
            return !player.hasSkill('sunquanmou_wei', null, null, false) || !player.hasSkill('sunquanmou_shu', null, null, false) || !player.hasSkill('sunquanmou_wu', null, null, false);
        },
        async content(event, trigger, player) {
            const chatwei = [
                "洛水为誓，皇天为证，吾意不在刀兵",
                "以谋代战，攻形不以力，攻心不以勇。",
                "烽烟起大荒，戎军远役，问不臣者谁？",
                "挥斥千军之贲，长驱万里之远",
                "以权谋而立者，必失大义于千秋……"
            ].randomGet();
            const chatshu = [
                "鸿门之宴虽歇，会稽之胆尚悬，孤岂姬、项之辈。",
                "昔藏青锋于沧海，今潮落，可现兵！",
                "率土之滨皆为王臣，辽土亦居普天之下。",
                "青云远上，寒锋试刃，北雁当寄红翎。",
                "人立中流，非己力可向，实大势所迫……"
            ].randomGet();
            const chatwu = [
                "转守为攻，以静制动",
                "司马氏，乃天命之所加矣！",
                "煞星聚顶，你死到临头了！",
                "天狼星光大盛，天下易主可期！",
                "忍一时，风平浪静。",
                "退一步，海空天空。",
                "老骥伏枥，志在千里。",
                "烈士暮年，壮心不已！",
                "赦你死罪，你去吧！",
                "老夫，即是天命！",
                "顺应天意。得道多助。",
                "天要亡你，谁人能救？",
                "受命于天，既寿永昌！",
                "一鼓作气，破敌制胜！",
                "天之道，轮回也。",
                "鼎足三分，三家归晋！"
            ].randomGet();
            const count = () => {
                let count = 0;
                if (player.hasSkill('sunquanmou_wei', null, null, false)) count ++;
                if (player.hasSkill('sunquanmou_shu', null, null, false)) count ++;
                if (player.hasSkill('sunquanmou_wu', null, null, false)) count ++;
                return count;
            };
            if(!player.hasSkill('sunquanmou_wei', null, null, false)) {
                await player.addSkill('sunquanmou_wei');
                player.markSkill('sunquanmou_wei');
                const num = count();
                player.chat(chatwei);
                if (num > 0) await player.draw(num);
                await player.recover();
                await player.tempBanSkill(event.name, { global: "roundStart" });
                return;
            }
            if(!player.hasSkill('sunquanmou_shu', null, null, false)) {
                await player.addSkill('sunquanmou_shu');
                player.markSkill('sunquanmou_shu');
                const num = count();
                player.chat(chatshu);
                if (num > 0) await player.draw(num);
                await player.recover();
                await player.tempBanSkill(event.name, { global: "roundStart" });
                return;
            }
            if(!player.hasSkill('sunquanmou_wu', null, null, false)) {
                await player.addSkill('sunquanmou_wu');
                player.markSkill('sunquanmou_wu');
                const num = count();
                player.chat(chatshu);
                if (num > 0) await player.draw(num);
                await player.recover();
                await player.gainMaxHp();
                await player.changeGroupSkill(event.name);
                return;
            }
        },
        ai:{
            combo:["sunquanmou"],
        },
        "_priority":0,
    },
    //张春华
    sunjueqing: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #EE9A00>绝</font>",
        intro: {
            name:"<font color= #EE9A00>绝情</font>",
            content: function(storage, player) {
                const bool = player.group !== 'wei';
                let yang = "魏，可增加一点体力值上限，令此次伤害数值加一并失去一点体力，然后摸一张红色牌",
                    yin = "晋：可减去一点体力值上限，令此次伤害改为流失体力并回复等量体力，然后摸一张黑色牌";
                if (!bool) {
                    return setColor(yang);
                } else {
                    return setColor(yin);
                }
            }
        },
        async init(player, skill) {
            await game.changeGroupSkill(player, skill);
        },
        async onremove(player, skill) {
            await game.removeGroupSkill(player, skill);
        },
        trigger: {
            source: "damageBefore",
        },
        changeGroup:['wei','jin'],
        changeSkins:["sun_zhangchunhua", "sun_zhangchunhua1"],
        categories(skill, player) {
            const changeGroup = lib.skill[skill].changeGroup;
            if(Array.isArray(changeGroup) && changeGroup.length === 2) {
                return ['势力转换技'];
            } else {
                return [];
            }
        },
        locked:false,
        filter: function(event, player, name) {
            if (event.player === player) return false;
            return event.num > 0;
        },
        async cost(event, trigger, player) {
            const bool = player.group !== 'wei';
            let yang = "〖绝情〗魏，可增加一点体力值上限，令此次伤害数值加一并失去一点体力，然后摸一张红色牌",
                yin = "〖绝情〗晋：可减去一点体力值上限，令此次伤害改为流失体力并回复等量体力，然后摸一张黑色牌";
            let prompt;
            if (!bool) prompt = setColor(yang);
            else prompt = setColor(yin);
            const target = trigger.player;
            const result = await player.chooseBool(prompt).set('ai', function() {
                const att = get.attitude(player, target);
                if (!bool) {
                    if (target.hasSkillTag("filterDamage", false, player) || target.hasSkillTag("nodamage", false, player)) return false;
                    if (att >= 2) return false;
                    return player.getAliveBool(1,true);
                } else {
                    return true;
                }
            }).forResult();
            if (result.bool) {
                event.result = { 
                    bool: true, 
                    targets: [target],//log日志
                    cost_data: !bool? '魏' : '晋' 
                };
            }
        },
        async content(event, trigger, player) {
            const bool = event.cost_data;
            switch (bool) {
                case '魏':
                    await player.changeGroupSkill(event.name);
                    player.gainMaxHp();
                    trigger.num++;
                    player.loseHp(1);
                    const cards1 = get.specifyCards('red');
                    if(cards1 && cards1.length > 0){
                        await player.gain(cards1,'gain2');
                    }
                    break;
                case '晋':
                    await player.changeGroupSkill(event.name);
                    trigger.cancel();
                    player.loseMaxHp();
                    trigger.player.loseHp(trigger.num);
                    player.recover(trigger.num);
                    const cards2 = get.specifyCards('black');
                    if(cards2 && cards2.length > 0){
                        await player.gain(cards2,'gain2');
                    }
                    break;
                default:
                    break;
            }
        },
        ai:{
            expose:0.5,
            threaten: 1.5,
            jueqing: true,
            skillTagFilter: function (player, tag, arg) {
                if (tag == "jueqing") {
                    const bool = player.group !== 'wei';
                    if (!bool) return false;
                    return true;
                }
            },
        },
        "_priority": 0
    },
    sunshangshi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: [
                "changeHp","gainMaxHpAfter","loseMaxHpAfter",
                "equipAfter", "addJudgeAfter", "loseAfter", "gainAfter", "loseAsyncAfter", "addToExpansionAfter",
            ]
        },
        locked:false,
        forced: true,
        filter: function(event, player, name) {
            if (player.isHealthy()) return false;
            const cards = player.getCards("h");
            return cards.length < player.maxHp;
        },
        async content(event, trigger, player) {
            await player.draw(player.maxHp - player.getCards("h").length);
        },
        ai: {
            noh: true,
            skillTagFilter: function(player, tag) {
                const cards = player.getCards("h");
                if (tag == "noh") {
                    return player.isDamaged() && cards.length < player.maxHp;
                }
            },
            effect:{
                target:function(card, player, target) {
                    if (get.tag(card, "damage") && get.tag(card, "damage") >= 1 && get.attitude(player, target) < 2) {
                        if (!target.hasFriend()) return;
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if (target.getAliveBool(get.tag(card, "damage"),true)) return [1, 1.5];
                    }
                },
            },
        },
        group: ["sunshangshi_disCards"],
        subSkill: {
            disCards: {
                audio: "sunshangshi",
                trigger: {
                    player: ["damageBegin4"],
                },
                locked:false,
                filter: function(event, player, name) {
                    return player.getDiscardableCards(player,'he').length > 0;
                },
                getIndex(event, player) {
                    return event.num;
                },
                async cost(event, trigger, player) {
                    const prompt = setColor('〖伤势〗：是否弃置至多两张牌？');
                    const canDisCards = player.getDiscardableCards(player,'he');
                    const funcAI = () =>{
                        const allCards = player.getDiscardableCards(player,'h');
                        const cards = player.getCanAliveCards('h');
                        const otherCards = allCards.filter(card => !cards.includes(card)).sort((a, b) => get.value(a,player) - get.value(b,player));
                        if(!otherCards.length) return [];
                        return otherCards.slice(0,2);
                    };
                    const result = await player.chooseCard(prompt, "he", [1,2], (card) => {
                        return canDisCards.includes(card);
                    }).set("ai", (card) => {
                        return funcAI().includes(card);
                    }).forResult();
                    if (result.bool) {
                        event.result = {
                            bool: true,
                            targets: [player],//log日志
                            cost_data: result.cards,
                        };
                    }
                },
                async content(event, trigger, player) {
                    const disCards = event.cost_data;
                    if(disCards && disCards.length > 0) {
                        await player.discard(disCards);
                    }
                },
                sub: true,
                sourceSkill: "sunshangshi",
                "_priority": Infinity,
            },
        },
        "_priority": 0
    },
    //司马师
    sunsanshi: {
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            global: ["useCardToPlayered"],
        },
        forced: true,
        global:['sunsanshi_tagRule'],
        filter:(event, player) => {
            if (event.getParent().triggeredTargets3.length > 1) return false;
            /**@type {Player[]} */
            const targets = event.targets.slice();
            if(!targets || !Array.isArray(targets) || targets.length === 0) return false;

            const thisType = get.type(event.card, null, event.player);
            const chekBool = (target, thisUser = false) => {
                /**@type {Player} */
                let checkTarget = target;
                const bool = thisUser && get.itemtype(thisUser) === "player";
                if(bool) checkTarget = thisUser;
                const evts = game.getRoundHistory("useCard", evt => {
                    const card = evt.card, user = evt.player;
                    if(bool && user !== thisUser) return false;
                    const type = get.type(card, null, user);
                    if(type !== thisType) return false;
                    const targets = evt.targets || [];
                    return !bool ? targets.includes(checkTarget) : targets.includes(player);
                });
                if(evts.length !== 1) return false;
                const hs = checkTarget.getCards("h");
                return hs.some(card => {
                    if(!("sunsanshi_tag" in card.storage)) return true;
                    if(typeof card.storage["sunsanshi_tag"] !== "boolean") return true;
                    return card.storage["sunsanshi_tag"] === false;
                });
            };
            if(targets.includes(player)) {//牌的目标包括你
                const others = targets.filter(t => t !== player);
                if(event.player === player) {//你是此牌来源
                    return others.some(target => chekBool(target));
                } else {//你不是此牌来源
                    return others.some(target => chekBool(target)) || chekBool(null, event.player);
                }
            } else {//牌的目标不包含你
                return targets.some(target => chekBool(target));
            }
        },
        logTarget:(event, player)=>{
            const targets = event.targets.slice();
            const thisType = get.type(event.card, null, event.player);
            const chekBool = (target, thisUser = false) => {
                /**@type {Player} */
                let checkTarget = target;
                const bool = thisUser && get.itemtype(thisUser) === "player";
                if(bool) checkTarget = thisUser;
                const evts = game.getRoundHistory("useCard", evt => {
                    const card = evt.card, user = evt.player;
                    if(bool && user !== thisUser) return false;
                    const type = get.type(card, null, user);
                    if(type !== thisType) return false;
                    const targets = evt.targets || [];
                    return !bool ? targets.includes(checkTarget) : targets.includes(player);
                });
                if(evts.length !== 1) return false;
                const hs = checkTarget.getCards("h");
                return hs.some(card => {
                    if(!("sunsanshi_tag" in card.storage)) return true;
                    if(typeof card.storage["sunsanshi_tag"] !== "boolean") return true;
                    return card.storage["sunsanshi_tag"] === false;
                });
            };
            if(targets.includes(player)) {
                const others = targets.filter(t => t !== player);
                if(event.player === player) {
                    return others.filter(target => chekBool(target));
                } else {
                    const list = others.filter(target => chekBool(target));
                    if(chekBool(null, event.player) && !list.includes(event.player)) {
                        list.push(event.player);
                    }
                    return list;
                }
            } else {
                return targets.filter(target => chekBool(target));
            }
        },
        line:'thunder',
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const skillTargets = get.info('sunsanshi').logTarget(trigger, player);
            await Promise.all(skillTargets.map(async (target) => {
                const noTagCards = target.getCards("h",card =>{
                    if(!("sunsanshi_tag" in card.storage)) return true;
                    if(typeof card.storage["sunsanshi_tag"] !== "boolean") return true;
                    return card.storage["sunsanshi_tag"] === false;
                });
                if(noTagCards.length) {
                    const card = extFunction.randomGet(noTagCards);
                    card.storage["sunsanshi_tag"] = true;
                    target.directgains(target.getCards("h"));
                    target.update();
                }
            }));
        },
        getSanShiCards: (player) => {
            /**@type {Player[]}*/
            const targets = game.filterPlayer(o => o != player);
            return targets.map(target => {
                return target.getCards("h", card => {
                    if(!("sunsanshi_tag" in card.storage)) return false;
                    if(typeof card.storage["sunsanshi_tag"] !== "boolean") return false;
                    return card.storage["sunsanshi_tag"] === true;
                });
            }).flat();
        },
        ai:{
            shownPlayerCard: (card, player, target, skill) => {
                if(card.storage["sunsanshi_tag"]) return true;
            },
        },
        subSkill: {
            tagRule: {
                trigger: {
                    player:["gainEnd","loseAsyncEnd"],
                    global:["loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
                },
                ruleSkill: true,
                forced: true,
                lastDo: true,
                popup: false,
                filter:(event, player, name) => {
                    if(["gainEnd","loseAsyncEnd"].includes(name)) {
                        const func = event.getg;
                        if(!func || typeof func !== "function") return false;
                        const cards = event.getg(player);
                        if(!cards || !Array.isArray(cards) || cards.length === 0) return false;
                        return cards.some(card => {
                            if(!("sunsanshi_tag" in card.storage)) return false;
                            if(typeof card.storage["sunsanshi_tag"] !== "boolean") return false;
                            return card.storage["sunsanshi_tag"] === false;
                        });
                    } else {
                        return game.hasPlayer2(o => {
                            const evt = event.getl(o);
                            if(!evt || !evt.hs || !Array.isArray(evt.hs) || evt.hs.length === 0) return false;
                            return evt.hs.some(card => {
                                if(!("sunsanshi_tag" in card.storage)) return false;
                                if(typeof card.storage["sunsanshi_tag"] !== "boolean") return false;
                                return card.storage["sunsanshi_tag"] === true;
                            });
                        });
                    }
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(["gainEnd","loseAsyncEnd"].includes(name)) {
                        const cards = trigger.getg(player);
                        await Promise.all(cards.map(async (card) => {
                            if(!("sunsanshi_tag" in card.storage)) return;
                            if(typeof card.storage["sunsanshi_tag"] !== "boolean") return;
                            if(card.storage["sunsanshi_tag"] !== false) return;
                            delete card.storage["sunsanshi_tag"];
                        }));
                    } else {
                        for(const target of game.filterPlayer2(Boolean)) {
                            const evt = trigger.getl(target);
                            if(!evt || !evt.hs || !Array.isArray(evt.hs) || evt.hs.length === 0) continue;
                            await Promise.all(evt.hs.map(async (card) => {
                                if(!("sunsanshi_tag" in card.storage)) return;
                                if(typeof card.storage["sunsanshi_tag"] !== "boolean") return;
                                if(card.storage["sunsanshi_tag"] !== true) return;
                                card.storage["sunsanshi_tag"] = false;
                            }));
                        }
                    }
                },
                sub: true,
                sourceSkill: "sunsanshi",
                "_priority": -75,
            },
        },
        "_priority": 0,
    },
    sunzhenrao: {
        audio: "ext:银竹离火/audio/character/skill:4",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        mod: {
            aiOrder:function (player, card, num) {
                const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
                if(!tagCards.includes(card)) return num;
                /**@type {Card[]} */
                const cards = get.info("sunsanshi").getSanShiCards(player);
                const cards_f = tagCards.filter(card => {
                    const id = card._cardid;
                    const cardx = cards.find(cardx => cardx.cardid == id);
                    if(!cardx) return false;
                    const owner = get.owner(cardx);
                    if(!owner || get.itemtype(owner) !== "player") return false;
                    return get.attitude(player, owner) >= 2;
                });
                if(cards_f.includes(card)) return num * 0.985;
                return num * 1.125;
            },
        },
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player) {
                const bool = player.storage['sunzhenrao'];
                let yang = `阳，你可如手牌般使用或打出一张「${get.poptip('sunsanshi_sishi')}」牌，此牌来源摸一张牌`,
                    yin = `阴，你可将任意一张黑桃/其他「${get.poptip('sunsanshi_sishi')}」牌当作${get.poptip('wuxie')}/${get.poptip('TAF_chuqibuyi')}使用或打出`;
                return !bool ? setColor(yang) : setColor(yin);
            }
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
            game.deleteFakeCards(tagCards);
        },
        updateSanShiCards: (player, clear = false) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
            if(clear) {
                game.deleteFakeCards(tagCards);
            } else {
                const cards = get.info("sunsanshi").getSanShiCards(player);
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
                        player.directgains(newCards, null, "sunsanshi_tag");
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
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
        getViewAs: (player) => {
            const ViewAs = [];
            const bool = player.storage['sunzhenrao'];
            if(!bool) return ViewAs;
            /**@type {Card[]} */
            const sCard = get.info("sunsanshi").getSanShiCards(player);
            if(!sCard || sCard.length == 0) return ViewAs;
            const Vcards = [
                { name: "TAF_chuqibuyi", nature: "", isCard: true, sunzhenrao: true},
                { name: "wuxie", nature: "", isCard: true, sunzhenrao: true},
            ];
            if(sCard.some(card => get.suit(card,player) !== "spade")) {
                const Vcard = get.autoViewAs(Vcards[0], "unsure");
                ViewAs.push(Vcard);
            }
            if(sCard.some(card => get.suit(card,player) === "spade")) {
                const Vcard = get.autoViewAs(Vcards[1], "unsure");
                ViewAs.push(Vcard);
            }
            return ViewAs;
        },
        filter:(event, player) => {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            return ViewAs.some(card => filter(card, player, event));
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
            if(!tagCards || tagCards.length === 0) return false;
            const spades = tagCards.filter(card => get.suit(card,player) === "spade");
            const others = tagCards.filter(card => get.suit(card,player) !== "spade");
            /**@type {VCard[]} */
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, player, event)) continue;
                const name = Vcard.name;
                if(name === "TAF_chuqibuyi") {
                    return others.includes(card);
                } else {
                    return spades.includes(card);
                }
            }
            return false;
        },
        position: "hes",
        selectCard: 1,
        viewAs: (cards, player) => {
            if(cards.length) {
                const suit = get.suit(cards[0],player);
                const name = suit === "spade" ? "wuxie" : "TAF_chuqibuyi";
                return { 
                    name: name, 
                    nature: undefined, 
                    cards:cards, 
                    isCard: true, 
                    sunzhenrao: true
                };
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
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return 0;
            const type = event.type;
            const getValue = () => {
                /**@type {Card[]} */
                const cards = get.info("sunsanshi").getSanShiCards(player);
                const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
                const cards_f = [], cards_e = [], others = [];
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
                const sort_e = (a,b) => get.value(b,player) - get.value(a,player);
                const sorted_e = cards_e.sort(sort_e);
                const sorted_o = others.sort(sort_e);
                let valueCards = [];
                const value_e = sorted_e.concat(sorted_o);
                if(value_e.length) {
                    valueCards = value_e.slice(0, 1);
                } else {
                    const sort_f = (a,b) => get.value(a, get.owner(a)) - get.value(b,get.owner(b));
                    const sorted_f = cards_f.filter(card => {
                        const owner = get.owner(card);  
                        return !owner.canSaveCard(card, owner);
                    }).sort(sort_f);
                    if(sorted_f.length) {
                        valueCards = sorted_f.slice(0, 1);
                    }
                }
                return valueCards;
            };
            const valueCards = getValue();
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, player, event)) continue;
                if(type === "phase" && player.hasValueTarget(Vcard)) {
                    return valueCards.includes(card) ? 1 : 0;
                } else {
                    return valueCards.includes(card) ? 1 : 0;
                }
            }
            return 0;
        },
        precontent: async function (event, trigger, player) {
            
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            const type = event.type;
            if(type === 'wuxie') {
                return `阴，是否要一张黑桃「${get.poptip('sunsanshi_sishi')}」牌当作${get.poptip('wuxie')}使用？`;
            } else {
                return `阴，是否要一张非黑桃「${get.poptip('sunsanshi_sishi')}」牌当作${get.poptip('TAF_chuqibuyi')}使用？`;
            }
        },
        hiddenCard: function (player, name) {
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                if(Vcard.name === name) return true;
            }
            return false;
        },
        ui:{
            controlBegin: async(event, player, skill) => {
                const getFilter = () =>{
                    let filter = event?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = event?.filterCard;
                    }
                    return filter;
                }
                const filter = getFilter();
                if(!filter || typeof filter !== "function") return;
                const ViewAs = get.info("sunzhenrao").getViewAs(player);
                if(!ViewAs || ViewAs.length === 0) return;
                const createCards = [];
                const cards = get.info("sunsanshi").getSanShiCards(player);
                for(const card of ViewAs) {
                    if(!filter(card, player, event)) continue;
                    const name = card.name;
                    switch(name) {
                        case 'TAF_chuqibuyi':
                            const others = cards.filter(card => get.suit(card,player) !== "spade");
                            createCards.push(...others);
                            break;
                        case 'wuxie':
                            const spades = cards.filter(card => get.suit(card,player) === "spade");
                            createCards.push(...spades);
                            break;
                    }
                }
                const tagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
                const changeFilter = () => {
                    if(tagCards.length !== createCards.length) return true;
                    return createCards.some(card => !tagCards.some(cardx => cardx._cardid === card.cardid));
                };
                if(changeFilter()) {
                    game.deleteFakeCards(tagCards);
                    player.directgains(game.createFakeCards(createCards), null, "sunsanshi_tag");
                    const nowTagCards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
                    for(const card of nowTagCards) {
                        const id = card._cardid;
                        const cardx = createCards.find(cardx => cardx.cardid == id);
                        if(!cardx) continue;
                        const owner = get.owner(cardx);
                        if (owner && get.itemtype(owner) == "player") {
                            const name = owner.name;
                            player.addGaintag(card, name);
                        }
                    }
                }
            },
            controlEnd: async(event, player, skill) => {
                const bool = player.storage['sunzhenrao'];
                if(!bool) {//阳
                    get.info('sunzhenrao').updateSanShiCards(player);
                } else {//阴
                    get.info('sunzhenrao').updateSanShiCards(player,true);
                }
            },
        },
        ai:{
            expose: 0.2,
            order: function (item, playerxx) {
                /**@type {Player} */
                let player = get.player();
                if(playerxx && get.itemtype(playerxx) === 'player') player = playerxx;
                const ViewAs = get.info("sunzhenrao").getViewAs(player);
                if(!ViewAs || ViewAs.length === 0) return 0;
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
                const type = event.type;
                const getValue = () => {
                    /**@type {Card[]} */
                    const cards = get.info("sunsanshi").getSanShiCards(player);
                    const cards_f = [], cards_e = [], others = [];
                    for(const card of cards) {
                        if(card && get.owner(card) && get.itemtype(get.owner(card)) === "player") {
                            const att = get.attitude(player, get.owner(card));
                            if(att >= 2) {
                                cards_f.push(card);
                            } else {
                                cards_e.push(card);
                            }
                        } else {
                            others.push(card);
                        }
                    }
                    const sort_e = (a,b) => get.value(b,player) - get.value(a,player);
                    const sorted_e = cards_e.sort(sort_e);
                    const sorted_o = others.sort(sort_e);
                    let valueCards = [];
                    const value_e = sorted_e.concat(sorted_o);
                    if(value_e.length) {
                        valueCards = value_e.slice(0, 1);
                    } else {
                        const sort_f = (a,b) => get.value(a, get.owner(a)) - get.value(b,get.owner(b));
                        const sorted_f = cards_f.filter(card => {
                            const owner = get.owner(card);  
                            return !owner.canSaveCard(card, owner);
                        }).sort(sort_f);
                        if(sorted_f.length) {
                            valueCards = sorted_f.slice(0, 1);
                        }
                    }
                    return valueCards;
                };
                const valueCards = getValue();
                if(!valueCards.length) return 0;
                for(const Vcard of ViewAs) {
                    if(!filter(Vcard, player, event)) continue;
                    if(type === "phase" && player.hasValueTarget(Vcard)) {
                        return extGet.originalOrder(Vcard, player) + 0.5;
                    } else {
                        return 2;
                    }
                }
                return 0;
            },
            updateCards: (skill, event, player) => {
                const bool = player.storage['sunzhenrao'];
                if(!bool) {//阳
                    get.info('sunzhenrao').updateSanShiCards(player);
                } else {//阴
                    get.info('sunzhenrao').updateSanShiCards(player,true);
                }
            },
            useFakeCard: async (skill, event, player, result) => {
                if(!result.tags.includes("sunsanshi_tag")) return;
                const bool = player.storage['sunzhenrao'];
                if(!bool) {
                    player.when(['useCardAfter','respondAfter']).assign({ firstDo: true }).filter((event2, player2, name2) => {
                        return event2 === event;
                    }).step(async (event2, trigger2, player2) => {
                        const target = result.owner;
                        if(target && get.itemtype(target) === "player") {
                            player.logSkill('sunzhenrao', target, "thunder");
                            await target.draw();
                        }
                    });
                }
                player.changeZhuanhuanji("sunzhenrao");
                const bool2 = player.storage['sunzhenrao'];
                if(!bool2) {//阳
                    get.info('sunzhenrao').updateSanShiCards(player);
                } else {//阴
                    get.info('sunzhenrao').updateSanShiCards(player,true);
                }
            },
        },
        group: ["sunzhenrao_change"],
        subSkill: {
            change: {
                audio: "sunzhenrao",
                trigger: {
                    global: ["roundStart"],
                },
                firstDo: true,
                locked: false,
                filter:(event, player) => {
                    return true;
                },
                async cost(event, trigger, player) {
                    const list = [];
                    const bool = player.storage['sunzhenrao'];
                    if(!bool) list.push("阴");
                    else list.push("阳");
                    list.push("cancel2");
                    const prompt = setColor("〖震扰〗：是否更改本技能的阴阳状态？");
                    const result = await player.chooseControl(list).set('prompt', prompt).set ("ai", () => {
                        /**@type {Card[]} */
                        const sCard = get.info("sunsanshi").getSanShiCards(player);
                        const spades = sCard.filter(card => get.suit(card,player) === "spade");
                        const judgeBool = game.hasPlayer(o => {
                            const att = get.attitude(player, o);
                            if(att < 2) return false;
                            return o.getbadJudgeCards().length > 0;
                        });
                        if(!bool) {//阳 转 阴
                            if(!sCard.length) return "cancel2";
                            if(!spades.length) return "cancel2";
                            return judgeBool ? "阴" : "cancel2";
                        } else {//阴 转 阳
                            if(!sCard.length) return "阳";
                            if(!spades.length) return "阳";
                            return judgeBool ? "cancel2" : "阳";
                        }
                    }).forResult();
                    if(result.control !== "cancel2") {
                        event.result = { bool: true };
                    }
                },
                async content(event, trigger, player) {
                    player.changeZhuanhuanji("sunzhenrao");
                    const bool = player.storage['sunzhenrao'];
                    if(!bool) {//阳
                        get.info('sunzhenrao').updateSanShiCards(player);
                    } else {//阴
                        get.info('sunzhenrao').updateSanShiCards(player,true);
                    }
                },
                sub: true,
                sourceSkill: "sunzhenrao",
                "_priority": -35,
            },
        },
        "_priority": 0
    },
    sunchenlve: {
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            global: ["phaseEnd"],
        },
        locked: false,
        forced: true,
        filter: function(event, player, name) {
            const evts = game.getGlobalHistory("everything", evt => {
                if(evt.name == "lose") {
                    const evtx = evt.relatedEvent || evt.getParent();
                    if(["useCard", "respond"].includes(evtx.name)) return false;
                    const evtCards = evtx.cards;
                    if(!evtCards || evtCards.length == 0) return false;
                    return evtCards.some(card => card.storage && card.storage["sunsanshi_tag"] === false && get.position(card) === "d");
                }
                return false;
            });
            return evts.length > 0;
        },
        async content(event, trigger, player) {
            const gainCards = [];
            const evts = game.getGlobalHistory("everything", evt => {
                if(evt.name == "lose") {
                    const evtx = evt.relatedEvent || evt.getParent();
                    if(["useCard", "respond"].includes(evtx.name)) return false;
                    const evtCards = evtx.cards;
                    if(!evtCards || evtCards.length == 0) return false;
                    for(const card of evtCards) {
                        if(card.storage && card.storage["sunsanshi_tag"] === false && get.position(card) === "d") {
                            gainCards.push(card);
                        }
                    }
                    return evtCards.some(card => card.storage && card.storage["sunsanshi_tag"] === false && get.position(card) === "d");
                }
                return false;
            });
            if(gainCards.length > 0) {
                await player.gain(gainCards, "gain2");
                for(const card of gainCards) {
                    delete card.storage["sunsanshi_tag"];
                }
                await player.chooseCardsToUse(gainCards, () => game.players);
            }
        },
        "_priority": 0
    },
    //司马昭昭
    sunzhaoxin: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["gameDrawAfter","equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        forced: true,
        firstDo: true,
        global: ["TAF_suijiyingbian_viewAs"],
        filter:(event, player) => {
            const cards = player.getCards('h');
            return cards.some(card => {
                const suit = get.suit(card, player);
                if(suit === 'heart') return !card.hasGaintag('sunzhaoxin_tag');
                return card.hasGaintag('sunzhaoxin_tag');
            });
        },
        async content(event, trigger, player) {
            const cards = player.getCards('h');
            for(const card of cards) {
                const suit = get.suit(card, player);
                if(suit === 'heart' && !card.hasGaintag('sunzhaoxin_tag')) {
                    player.addGaintag(card,"sunzhaoxin_tag");
                } else if(suit !== 'heart' && card.hasGaintag('sunzhaoxin_tag')) {
                    player.removeGaintag("sunzhaoxin_tag",card);
                }
            }
            player.directgains(player.getCards("h"));
            player.update();
        },
        ai:{
            shownTargetCard: (card, player, target, skill) => {
                if(get.suit(card, player) === 'heart') return true;
            },
        },
        "_priority": 0,
    },
    sunxiezheng: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            aiOrder:function (player, card, num) {
                const cards = player.getCards("h");
                if (cards.length === 0 || !cards.includes(card)) return;
                const suitMap = {
                    spade: cards.filter(c => get.suit(c, player) === "spade").length,
                    heart: cards.filter(c => get.suit(c, player) === "heart").length,
                    club: cards.filter(c => get.suit(c, player) === "club").length,
                    diamond: cards.filter(c => get.suit(c, player) === "diamond").length,
                };
                const suitKeys = Object.keys(suitMap).sort((a, b) => suitMap[a] - suitMap[b]);
                const findValues = suitKeys.filter(key => suitMap[key] > 0);
                if(findValues.length < 2) {
                    return num;
                } else if(findValues.length === 2) {
                    const suit1 = findValues[0];
                    const suit2 = findValues[1];
                    if(suitMap[suit1] === 1 && suitMap[suit2] > suitMap[suit1]) {//让单机优先过牌，管他是什么烂牌
                        if(get.suit(card, player) === suit1) return num * 2;
                        else return num;
                    } else {
                        const suit1 = findValues[0];
                        if(get.suit(card, player) === suit1) return num + 0.5;
                        else return num;
                    }
                } else {
                    const suit1 = findValues[0];
                    if(get.suit(card, player) === suit1) return num + 0.5;
                    else return num;
                }
            },
        },
        trigger: {
            global: ["equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        locked: false,
        forced: true,
        lastDo: true,
        filter: function(event, player, name) {
            const evt = event.getl(player);
            if(evt && evt.hs && evt.hs.length > 0) {
                const cards = player.getCards('h');
                if (cards.length === 0) return false;
                const suit = get.suit(cards[0], player);
                return cards.every(card => get.suit(card, player) === suit);
            }
            return false;
        },
        async content(event, trigger, player) {
            const cards = player.getCards('h');
            const suit = get.suit(cards[0], player);
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const findsuit = setsuits.filter(s => s!== suit);
            const sortEd = extFunction.fyShuffle(findsuit);
            for(const suit of sortEd) {
                const cards = await player.specifyCards(suit);
                if(cards && cards.length > 0){
                    break;
                }
            }
        },
        "_priority": -125,
    },
    sunqiantun: {
        audio: "ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            if(!player.storage[`sunqiantun`]) player.storage[`sunqiantun`] = [];
        },
        async onremove(player, skill) {
            delete player.storage.sunqiantun;
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        getViewAs:(player) => {
            const tagCards = player.getCards("h", card => card.hasGaintag("sunzhaoxin_tag"));
            if(!tagCards.length) return [];
            const ViewAs = extGet.yingbianUsedCards();
            const used = player.storage[`sunqiantun`] || [];
            return ViewAs.filter(card => !used.some(cardx => cardx.name === card.name && cardx.nature === card.nature));
        },
        filter: function(event, player) {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("sunqiantun").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            return ViewAs.some(card => filter(card, player, event));
        },
        getValueButtons(NowPlayer, event){
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0}; 
            /**@type {VCard[]} */
            const ViewAs = get.info("sunqiantun").getViewAs(NowPlayer);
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
            const getValueCards = (isDying = false) =>{
                return NowPlayer.getCards('h').filter(card => {
                    if(!card.hasGaintag("sunzhaoxin_tag")) return false;
                    if(isDying) return true;
                    if(NowPlayer.canSaveCard(card, NowPlayer)) return false;
                    const canSaveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"];
                    return !canSaveNames.includes(get.name(card,NowPlayer));
                }).sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
            };
            const valueCards = getValueCards(type === "dying");
            if(!valueCards || valueCards.length === 0) return result;
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, NowPlayer, event)) continue;
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.hasValueTarget(Vcard)) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [Vcard];
                            result.chooseCards = valueCards.slice(0, 1);
                            result.order = Vorder;
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(NowPlayer, dying) >= 2) {
                        result.bool = true;
                        result.buttonCards = [Vcard];
                        result.chooseCards = valueCards.slice(0, 1);
                        result.order = 13;
                        break;
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [Vcard];
                    result.chooseCards = valueCards.slice(0, 1);
                    result.order = 2;
                    break;
                }
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖谦吞〗请选择视为使用或打出的牌：");
                let list = [];
                const filter = event.filterCard;
                /**@type {VCard[]} */
                const ViewAs = get.info("sunqiantun").getViewAs(player);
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
                const result = get.info("sunqiantun").getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: "sunqiantun",
                    popname: true,
                    filterCard: function (card) {
                        const tagCards = player.getCards("h", card => card.hasGaintag("sunzhaoxin_tag"));
                        return tagCards.includes(card);
                    },
                    selectCard: 1,
                    position: "h",
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    ai1: function (card) {
                        /**@type {Player} */
                        const NowPlayer = get.player();
                        const result = get.info("sunqiantun").getValueButtons(NowPlayer,get.event());
                        if(!result.bool) return 0;
                        const chooseCards = result.chooseCards;
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    },
                    precontent: async function (event, trigger, player) {
                        player.when({ global:["roundEnd"] }).filter((event2, player2, name2) => {
                            return true;
                        }).step(async (event2, trigger2, player2) => {
                            player2.storage[`sunqiantun`] = [];
                        });
                    },
                };
            },
            prompt: function (links, player) {
                /**@type {VCard} */
                const vCard = links[0];
                const name = get.translation(vCard.name), nature = get.translation(vCard.nature) || "";
                let cardName = name;
                if(vCard.name == "sha") cardName = nature + name;
                return setColor("是否要将一张「昭心」牌当作「"+ cardName + "」使用或打出？");
            },
        },
        promptfunc: function (event, player) {
            return setColor(`你可将一张「昭心」牌，当作一张本局游戏${get.poptip('sunqiantun_xy')}使用或打出(每轮每种牌名限一次)。`);
        },
        hiddenCard: function (player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info("sunqiantun").getViewAs(player);
            if(ViewAs.length > 0) {
                for(const card of ViewAs) {
                    if(card.name === name) return true;
                }
            }
            return false;
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                let order = 0;
                const result = get.info("sunqiantun").getValueButtons(NowPlayer,get.event());
                if(result.bool) {
                    order = result.order * 0.985;
                }
                return order;
            },
            result: {
                player: function(player) {
                    return get.order("sunqiantun",player);
                },
            },
        },
        "_priority": 0
    },
};