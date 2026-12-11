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
        async init(player, skill) {
            game.addGlobalSkill('sunsanshi_rule');
        },
        async onremove(player, skill) {
            /**@type {Player[]} */
            const players = game.players.filter((o) => {
                return o.hasSkill('sunsanshi',null,null,false) && o !== player;
            });
            if(!players.length) {
                game.removeGlobalSkill('sunsanshi_rule');
            }
        },
        trigger: {
            global: ["useCard"],
        },
        locked: false,
        filter: function(event, player, name) {
            const targets = event.targets;
            if(!targets || targets.length === 0) return false;
            const nowtype = get.type(event.card,event.player);
            const evts = game.getRoundHistory("everything", evt => {
                if(evt.name == "useCard") {
                    const type = get.type(evt.card,evt.player);
                    if(type == nowtype) {
                        const ts = evt.targets;
                        if(!ts || ts.length === 0) return false;
                        return targets.some(t => ts.includes(t));
                    }
                }
                return false;
            });
            if(!evts || evts.length === 0) return false;
            const getfirstBeTargets = () => {
                const findFirsts = [];
                for(const target of targets) {
                    let count = 0;
                    for(const evt of evts) {
                        if(evt.targets.includes(target)) count++;
                    }
                    if(count === 1) {
                        findFirsts.push(target);
                    }
                }
                return findFirsts;
            };
            return getfirstBeTargets().length > 0;
        },
        async cost(event, trigger, player) {
            /**@type {Player[]} */
            const targets = trigger.targets;
            const nowtype = get.type(trigger.card,trigger.player);
            const evts = game.getRoundHistory("everything", evt => {
                if(evt.name == "useCard") {
                    const type = get.type(evt.card,evt.player);
                    if(type == nowtype) {
                        const ts = evt.targets;
                        if(!ts || ts.length === 0) return false;
                        return targets.some(t => ts.includes(t));
                    }
                }
                return false;
            });
            if(!evts || evts.length === 0) return;
            const getfirstBeTargets = () => {
                const findFirsts = [];
                for(const target of targets) {
                    let count = 0;
                    for(const evt of evts) {
                        if(evt.targets.includes(target)) count++;
                    }
                    if(count === 1) {
                        findFirsts.push(target);
                    }
                }
                return findFirsts;
            };
            const firstBeTargets = getfirstBeTargets();
            if(firstBeTargets.length === 0) return;
            /**@type {Player[]} */
            let canUseTargets = [];
            if(!firstBeTargets.includes(player)) {
                canUseTargets = firstBeTargets;
            } else {//牌的目标包含你。
                const user = trigger.player;//此牌使用者
                const bool = user === player;
                if(bool) {//你是此牌的使用者
                    canUseTargets = firstBeTargets.filter(t => t !== player);
                } else {//你不是此牌的使用者
                    let counts = firstBeTargets.filter(t => t !== player);
                    if(!counts.includes(user)) counts.push(user);
                    canUseTargets = counts;
                }
            }
            if(canUseTargets.length === 0) return;
            const skillTargets = canUseTargets.filter(target => {
                const cards = target.getCards("h").filter((card) => {
                    if(!card.storage.sunsanshi) return true;
                    if(card.storage.sunsanshi === false) return true;
                    return false;
                });
                return cards.length > 0;
            });
            if(skillTargets.length > 0) {
                event.result = {
                    bool: true,
                    targets: skillTargets,//log日志
                    cost_data: skillTargets,
                };
            }
        },
        async content(event, trigger, player) {
            /**@param {Player} target */
            const useSkill  = (target) => {
                if(get.itemtype(target) == "player") {
                    const cards = target.getCards("h").filter((card) => {
                        if(!card.storage.sunsanshi) return true;
                        if(card.storage.sunsanshi === false) return true;
                        return false;
                    });
                    if(cards && cards.length > 0) {
                        const card = cards.randomGet();
                        target.addGainShownTag(card,"sunsanshi",true);
                        game.addCardKnower(card, player);
                        if(player.hasSkill("sunzhenrao")) {
                            if(!player.storage.sunzhenrao) player.storage.sunzhenrao = false;//转换技切换
                            const bool = player.storage.sunzhenrao;
                            if(!bool) {//阳
                                player.updateSanShiCards();
                            } else {//阴
                                player.updateSanShiCards(false);
                            }
                        }
                    }
                }
            };
            const targets = event.cost_data;
            if(targets && targets.length > 0) {
                for(const target of targets) {
                    useSkill(target);
                }
            }
        },
        /** @param {Player} player  */
        getSanShiCards: function(player) {
            const cards = [];
            if(!player.hasSkill("sunsanshi")) return cards;
            for(const target of game.players.filter(o => o != player)) {
                const getCards = target.getCards("h").filter((card) => {
                    if(card.storage["sunsanshi_tag"]) return card.storage["sunsanshi_tag"] === true;
                    return false;
                });
                if(!getCards.length) continue;
                cards.push(...getCards);
            }
            return [...new Set(cards)];
        },
        ai:{
            shownPlayerCard: (card, player, target, skill) => {
                if(card.storage["sunsanshi_tag"]) return true;
            },
        },
        "_priority": 0,
    },
    sunsanshi_rule: {
        audio: false,
        trigger: {
            global: [
                "gainEnd","loseAsyncEnd",
                "loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"
            ],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        silent: true,
        forced: true,
        filter: function(event, player, name) {
            if(name && typeof name == "string") {
                switch(name) {
                    case "gainEnd":
                    case "loseAsyncEnd":
                        return game.hasPlayer((current) => {
                            const cards = event.getg(current);
                            if(cards && cards.length) {
                                return cards.some(card => card.storage && card.storage["sunsanshi_tag"] === false);
                            }
                            return false;
                        });
                    default:
                        return game.hasPlayer((current) => {
                            const evt = event.getl(current);
                            if(evt && evt.cards2.length) {
                                return evt.cards2.some((card) => {
                                    if(card.storage["sunsanshi_tag"]) {
                                        return card.storage["sunsanshi_tag"] === true;
                                    }
                                    return false;
                                });
                            }
                            return false;
                        });
                }
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            /**@type {Player[]} */
            const targets = game.players.filter(Boolean);
            if(name && typeof name == "string") { 
                switch(name) {
                    case "gainEnd":
                    case "loseAsyncEnd":
                        //const todeleteCards = [];//彻底删除的卡牌的死士属性
                        for(const target of targets) {
                            const cards = trigger.getg(target);
                            if(cards && cards.length) {
                                for(const card of cards) {
                                    if(card.storage && card.storage["sunsanshi_tag"] === false) {
                                        delete card.storage["sunsanshi_tag"];
                                        //todeleteCards.push(card);
                                    }
                                }
                            }
                        }
                        break;
                    default:
                        const tofalseCards = [];//将卡牌的死士属性改为false
                        for(const target of targets) {
                            const evt = trigger.getl(target);
                            if(evt && evt.cards2.length) {
                                for(const card of evt.cards2) {
                                    if(card.storage["sunsanshi_tag"] && card.storage["sunsanshi_tag"] === true) {
                                        card.storage["sunsanshi_tag"] = false;
                                        //tofalseCards.push(card);
                                    }
                                }
                            }
                        }
                        for(const target of targets) {
                            if(target.hasSkill("sunsanshi")) {//未失效
                                if(!target.storage.sunzhenrao) target.storage.sunzhenrao = false;//转换技切换
                                const bool = target.storage.sunzhenrao;
                                if(!bool) {//阳
                                    target.updateSanShiCards();
                                } else {//阴
                                    target.updateSanShiCards(false);
                                }
                            }
                        }
                        break;
                }
            }
        },
        "_priority": Infinity,
    },
    sunzhenrao: {
        mod: {
            aiOrder:function (player, card, num) {
                const getChooseCards = player.getCards("hes").filter(card => {
                    if(card.isFake && card._cardid) {
                        return card.gaintag && card.gaintag.includes("sunsanshi_tag");
                    } else {
                        return false;
                    }
                });
                if (getChooseCards.length === 0 || !getChooseCards.includes(card)) return;
                /**@type {Card[]} */
                const cards = get.info("sunsanshi").getSanShiCards(player);
                if(!cards || cards.length == 0) return;
                const findCards = getChooseCards.filter(card => {
                    const cardx = cards.find(c => c.cardid === card._cardid);
                    if(cardx) {
                        const owner = get.owner(cardx);
                        if (owner) {
                            return get.attitude(player, owner) < 2;
                        }
                    }
                    return false
                });
                if(findCards.length === 0) {
                    return num * 1.05;
                } else {
                    return findCards.includes(card)? num * 2 : num * 1.05;
                }
            },
        },
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player) {
                const bool = player.storage.sunzhenrao;
                let yang = "阳，你可如手牌般使用或打出一张「死士」牌，此牌来源摸一张牌。",
                    yin = "阴，你可将任意一张黑桃/其他「死士」牌当作无懈可击/出其不意使用或打出。";
                return !bool ? setColor(yang) : setColor(yin);
            }
        },
        audio: "ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            if(!player.storage.sunzhenrao) player.storage.sunzhenrao = false;//转换技切换
            player.markSkill("sunzhenrao");
        },
        async onremove(player, skill) {
            player.updateSanShiCards(false);
            delete player.storage.sunzhenrao;
            player.unmarkSkill("sunzhenrao");
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        disSkillAfter: (skill, player) => {
            const cards = player.getCards("s", card => card.hasGaintag("sunsanshi_tag"));
            game.deleteFakeCards(cards);
        },
        async hooksCheckBegin(event, player, skill) {
            player.updateSanShiCards();
        },
        async hooksCheckEnd(event, player, skill) {
            const bool = player.storage.sunzhenrao;
            if(!bool) {//阳
                player.updateSanShiCards();
            } else {//阴
                player.updateSanShiCards(false);
            }
        },
        onChooseToUse(event) {
            if (game.online) return;
            if(!('sunzhenrao' in event.player.storage)) event.player.storage.sunzhenrao = false;//转换技切换
            const bool = event.player.storage.sunzhenrao;
            if(!bool) {//阳
                event.player.updateSanShiCards();
            } else {//阴
                event.player.updateSanShiCards(false);
            }
        },
        onChooseToRespond(event) {
            get.info("sunzhenrao").onChooseToUse(event);
        },
        /**@param {Player} player */
        getViewAs: function (player) {
            const ViewAs = [];
            const bool = player.storage.sunzhenrao;
            if(!bool) return ViewAs;
            /**@type {Card[]} */
            const sCard = get.info("sunsanshi").getSanShiCards(player);
            if(!sCard || sCard.length == 0) return ViewAs;
            const Vcards = [
                { name: "TAF_chuqibuyi", nature: "", isCard: true, sunzhenrao: true},
                { name: "wuxie", nature: "", isCard: true, sunzhenrao: true},
            ];
            if(sCard.filter(card => get.suit(card,player) !== "spade").length > 0) {
                const Vcard = get.autoViewAs(Vcards[0], "unsure");
                ViewAs.push(Vcard);
            }
            if(sCard.filter(card => get.suit(card,player) === "spade").length > 0) {
                const Vcard = get.autoViewAs(Vcards[1], "unsure");
                ViewAs.push(Vcard);
            }
            return ViewAs;
        },
        filter: function(event, player) {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            return ViewAs.some(card => filter(card, player, event));
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const tagCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunsanshi_tag"));
            if(!tagCards || tagCards.length === 0) return false;
            const spades = tagCards.filter(card => get.suit(card,player) === "spade");
            const others = tagCards.filter(card => get.suit(card,player) !== "spade");
            /**@type {VCard[]} */
            const ViewAs = get.info("sunzhenrao").getViewAs(player);
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, player, event)) continue;
                const name = Vcard.name;
                if(name === "TAF_chuqibuyi") {
                    if(others.includes(card)) return true;
                } else {
                    if(spades.includes(card)) return true;
                }
            }
            return false;
        },
        position: "hes",
        selectCard: 1,
        viewAs: function (cards, player) {
            if(cards.length) {
                const suit = get.suit(cards[0],player);
                /**@type {VCard[]} */
                const ViewAs = get.info("sunzhenrao").getViewAs(player);
                for(const Vcard of ViewAs) {
                    const name = Vcard.name;
                    if(name === "TAF_chuqibuyi" && suit !== "spade") {
                        return Vcard;
                    } else if(name === "wuxie" && suit === "spade") {
                        return Vcard;
                    }
                }
                return null;
            }
            return null;
        },
        /** @param {Player} NowPlayer */
        getValueCards(NowPlayer, isOrder = false){
            let chooseValueCards = [], order = 0;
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
            const tagCards = NowPlayer.getCards("s", card => card.gaintag && card.gaintag.includes("sunsanshi_tag"));
            const type = event.type;
            const spades = tagCards.filter(card => get.suit(card,NowPlayer) === "spade");
            const others = tagCards.filter(card => get.suit(card,NowPlayer) !== "spade");
            /**@param {Card[]} cards */
            const goonSortCards = (cards) => {
                const valueCards = [];
                const friendsCards = [], enemiesCards = [];
                /**@type {Card[]} */
                const sCard = get.info("sunsanshi").getSanShiCards(NowPlayer);
                if(!cards || cards.length === 0) return valueCards;
                for(const card of cards) {
                    const findCard = sCard.find(cardx => cardx.cardid === card.cardid);
                    if(findCard) {
                        /**@type {Player} */
                        const owner = get.owner(findCard);
                        if(owner && get.itemtype(owner) === 'player') {
                            if(get.attitude(NowPlayer, owner) >= 2) {
                                if(owner.canSaveCard(card,owner)) continue;
                                const canSaveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"];
                                if(canSaveNames.includes(card.name)) continue;
                                friendsCards.push(card);
                            } else {
                                enemiesCards.push(card);
                            }
                        } else {
                            enemiesCards.push(card);
                        }
                    } else {
                        enemiesCards.push(card);
                    }
                }
                if(enemiesCards.length > 0) {
                    const sorted = enemiesCards.sort((a, b) => get.value(b, NowPlayer) - get.value(a, NowPlayer));
                    valueCards.push(sorted[0]);
                } else if(friendsCards.length > 0) {
                    const sorted = friendsCards.sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
                    valueCards.push(sorted[0]);
                }
                return valueCards;
            };
            /**@type {VCard[]} */
            const ViewAs = get.info("sunzhenrao").getViewAs(NowPlayer);
            for(const Vcard of ViewAs){
                if(!filter(Vcard, NowPlayer, event)) continue;
                const name = Vcard.name;
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.getUseValue(Vcard) > 0) {
                        if(Vorder > order) {
                            order = Vorder;
                            const gotoChooseCards = name === "TAF_chuqibuyi" ? others : spades;
                            if(gotoChooseCards.length) {
                                chooseValueCards = goonSortCards(gotoChooseCards);
                            }
                        }
                    }
                } else {
                    order = 2;
                    const gotoChooseCards = name === "TAF_chuqibuyi" ? others : spades;
                    if(gotoChooseCards.length) {
                        chooseValueCards = goonSortCards(gotoChooseCards);
                    }
                }
            }
            return !isOrder ? chooseValueCards : order * 1.125;
        },
        check: function (card) {
            /**@type {Player} */
            const NowPlayer = get.player();
            const vlaueCards = get.info("sunzhenrao").getValueCards(NowPlayer);
            if(vlaueCards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                const Vcard = result.card, Scards = result.cards;
                if (Scards.length) {
                    for(let i = 0; i < result.cards.length; i++) {
                        const card = result.cards[i];
                        const taglist = card.gaintag;
                        if(taglist && taglist.includes("sunsanshi_tag")) {
                            const players = game.players.filter(Boolean);
                            for (const target of players) {
                                const cards = target.getCards("hes");
                                const cardx = cards.find(cardx => cardx.cardid == card._cardid);
                                if(cardx) {
                                    result.cards[i] = cardx;
                                    const owner = get.owner(cardx);
                                    if(owner && get.itemtype(owner) == "player") {
                                        owner.$throw(cardx);
                                    }
                                }
                            }
                        }
                    }
                }
                player.changeZhuanhuanji("sunzhenrao");
                player.updateSanShiCards(false);
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            //阴，你可将任意一张黑桃/其他「死士」牌当作无懈可击/出其不意使用或打出。
            /**@type {Card[]} */
            const sCard = get.info("sunsanshi").getSanShiCards(player);
            const spades = sCard.filter(card => get.suit(card,player) === "spade");
            const others = sCard.filter(card => get.suit(card,player) !== "spade");
            let str1 = "黑桃/其他「死士」牌", str2 = "无懈可击/出其不意";
            if(spades.length > 0 && others.length > 0) {
                str1 = "黑桃/其他「死士」牌";
                str2 = "无懈可击/出其不意";
            } else if(others.length > 0 && spades.length == 0) {
                str1 = "非黑桃「死士」牌";
                str2 = "出其不意";
            } else if(others.length === 0 && spades.length > 0) {
                str1 = "黑桃「死士」牌";
                str2 = "无懈可击";
            }
            return setColor("阴：是否要将一张"+str1+"当作"+str2+"使用或打出？");
        },
        hiddenCard: function (player, name) {
            const bool = player.storage.sunzhenrao;
            if(!bool) return false;
            /**@type {Card[]} */
            const sCard = get.info("sunsanshi").getSanShiCards(player);
            const spades = sCard.filter(card => get.suit(card,player) === "spade");
            const others = sCard.filter(card => get.suit(card,player) !== "spade");
            if (name == 'wuxie') return spades.length > 0;
            if (name == 'TAF_chuqibuyi') return others.length > 0;
            return false;
        },
        ai:{
            expose: 0.2,
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                const order = get.info("sunzhenrao").getValueCards(NowPlayer, true);
                return order;
            },
            basic: {
                useful: [6,4,3],
                value: [6,4,3],
            },
        },
        group: ["sunzhenrao_change"],
        subSkill: {
            change: {
                trigger: {
                    player: ["useCardBefore","respondBefore"],
                    global: ["roundStart"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    return true;
                },
                async content(event, trigger, player) {
                    if (["useCard", "respond"].includes(trigger.name)) {
                        for (let i = 0; i < trigger.cards.length; i++) {
                            const card = trigger.cards[i];
                            const taglist = card.gaintag;
                            if(taglist && taglist.includes("sunsanshi_tag")) {
                                const players = game.players.filter(Boolean);
                                for (const target of players) {
                                    const cards = target.getCards("hes");
                                    const cardx = cards.find(cardx => cardx.cardid == card._cardid);
                                    if(cardx) {
                                        await player.logSkill("sunzhenrao",target,'thunder');
                                        player.changeZhuanhuanji("sunzhenrao");
                                        player.updateSanShiCards(false);
                                        trigger.cards[i] = cardx;
                                        trigger.card.cards[i] = cardx;
                                        trigger.throw = false;
                                        const owner = get.owner(cardx);
                                        if(owner && get.itemtype(owner) == "player") {
                                            owner.$throw(cardx);
                                            await owner.draw(1);
                                        }
                                    }
                                }
                            }
                        }
                    } else {
                        if(!player.storage.sunzhenrao) player.storage.sunzhenrao = false;//转换技切换
                        let lists = ["阴","阳"];
                        let prompt = setColor("〖震扰〗：请选择本技能的阴阳状态：");
                        const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", control => {
                            /**@type {Card[]} */
                            const sCard = get.info("sunsanshi").getSanShiCards(player);
                            if(sCard.length === 0) {
                                return "阳";
                            } else {
                                const spades = sCard.filter(card => get.suit(card,player) === "spade");
                                if(spades.length === 0) return "阳";
                                let badJudges = player.getbadJudges();
                                if(spades.length > 0 && badJudges.length > 0) {
                                    return "阴";
                                }
                                return "阳";
                            }
                        }).forResult();
                        const bool = player.storage.sunzhenrao;
                        await player.logSkill("sunzhenrao");
                        if (result.control == "阳") {
                            if(bool) {//阴 转 阳
                                player.changeZhuanhuanji("sunzhenrao");
                                player.updateSanShiCards();
                            }
                        } else {
                            if(!bool) {//阳 转 阴
                                player.changeZhuanhuanji("sunzhenrao");
                                player.updateSanShiCards(false);
                            }
                        }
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
        mark: true,
        marktext: "<font color= #EE9A00>昭心</font>",
        intro: {
            name:"<font color= #EE9A00>昭心</font>",
            onunmark: true,
            content:(storage = [], player) => {
                let result = "已记录的花色：";
                const usedsuits = player.storage.sunzhaoxin || [];
                if (usedsuits.length) {
                    result += usedsuits.map(suit => get.translation(suit)).join('、');
                } else {
                    result += "无";
                }
                return result + '。';
            },
            markcount:function(storage, player) {
                const usedsuits = player.storage.sunzhaoxin || [];
                return usedsuits.map(suit => get.translation(suit));
            },
        },
        mod: {
            suit: function(card, suit) {
                const player = get.owner(card);
                if(player && get.itemtype(player) == "player") {
                    const setSuits = player.storage.sunzhaoxin || [];
                    for(const s of setSuits) {
                        if(suit === s) return 'heart';
                    }
                }
            },
            globalTo: function (from, to, distance) {
                if(!to.storage.sunzhaoxin) to.storage.sunzhaoxin = [];
                return distance + to.storage.sunzhaoxin.length;
            },
        },
        async init(player, skill) {
            if(!player.storage.sunzhaoxin) player.storage.sunzhaoxin = [];
            player.markSkill('sunzhaoxin');
        },
        async onremove(player, skill) {
            delete player.storage.sunzhaoxin;
            player.unmarkSkill('sunzhaoxin');
        },
        trigger: {
            global: ["gameDrawAfter","equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        forced: true,
        global: ["TAF_suijiyingbian_viewAs"],
        filter: function(event, player, name) {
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
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage.sunzhaoxin = [];
                await player2.removeSkill(event2.name);
            });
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
            const findsuit = setsuits.filter(s => s!== suit).randomGet();
            const cards2 = get.specifyCards(findsuit);
            if(cards2 && cards2.length > 0){
                await player.gain(cards2,'gain2');
            }
  
            /*
            if(getCards.length > 0) {废案
                if(!player.storage.sunxiezheng) player.storage.sunxiezheng = 0;
                player.storage.sunxiezheng ++;
                await player.addTempSkill('sunxiezheng_maxHandcard');
                player.markSkill("sunxiezheng_maxHandcard");
            }
                */
        },
        subSkill: {
            maxHandcard: {
                mark: true,
                marktext:"<font color= #EE9A00>挟</font>",
                intro:{
                    name:"<font color= #EE9A00>挟征</font>",
                    mark:function(dialog, storage, player) {
                        const num =  player.getHandcardLimit();
                        const changeNum = Math.min(num, 5);
                        const setnum = player.storage.sunxiezheng || 0;
                        return "手牌上限+" + setnum + "；本回合结束时，将手牌调整至" + changeNum + "张。";
                    },
                    markcount:function(storage, player) {
                        const setnum = player.storage.sunxiezheng || 0;
                        return setnum;
                    },
                },
                async init(player, skill) {
                    if(!player.storage.sunxiezheng) player.storage.sunxiezheng = 0;
                    player.markSkill("sunxiezheng_maxHandcard");
                },
                async onremove(player, skill) {
                    player.unmarkSkill('sunxiezheng_maxHandcard');
                },
                mod: {
                    maxHandcard: function (player, num) {
                        const setnum = player.storage.sunxiezheng || 0;
                        return setnum + num;
                    },
                },
                trigger: {
                    global: ["phaseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async content(event, trigger, player) {
                    if (player.isIn() && player.hasSkill("sunxiezheng")) {
                        const num =  player.getHandcardLimit();
                        const changeNum = Math.min(num, 5);
                        await player.changeCardsTo(changeNum);
                    }
                    player.storage.sunxiezheng = 0;
                    player.removeSkill('sunxiezheng_maxHandcard');
                },
                sub: true,
                sourceSkill: "sunxiezheng",
                "_priority": Infinity,
            },
        },
        "_priority": -25,
    },
    sunqiantun: {
        audio: "ext:银竹离火/audio/character/skill:4",
        async init(player, skill) {
            if(!player.storage.sunqiantun) player.storage.sunqiantun = [];
            if(!player.storage.sunqiantun_used) player.storage.sunqiantun_used = [];
        },
        async onremove(player, skill) {
            delete player.storage.sunqiantun;
            delete player.storage.sunqiantun_used;
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        /**@param {Player} player */
        getViewAs: function (player) {
            const ViewAs = [];
            if(!player.storage.sunqiantun || !player.storage.sunqiantun_used) return ViewAs;
            const cards = player.getCards('h').filter(card => card.gaintag && card.gaintag.includes("sunzhaoxin_tag"));
            if(!cards || cards.length === 0) return ViewAs;
            /**@type {VCard[]} */
            const viewAs = player.storage.sunqiantun;
            /**@type {VCard[]} */
            const useds = player.storage.sunqiantun_used;
            return viewAs.filter(card => !useds.some(cardx => cardx.name === card.name && cardx.nature === card.nature));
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
                    if (Vorder && Vorder > 0 && NowPlayer.getUseValue(Vcard) > 0) {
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
                        const cards = player.getCards('h').filter(card => card.gaintag && card.gaintag.includes("sunzhaoxin_tag"));
                        return cards.includes(card);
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
                        const result = event.result;
                        if(result.bool) {
                            const VCard = result.card, SCards = result.cards;
                            if(!player.storage.sunqiantun) player.storage.sunqiantun = [];
                            if(!player.storage.sunqiantun_used) player.storage.sunqiantun_used = [];
                            const Vcard = {name: VCard.name, nature:  VCard.nature, isCard: true, sunqiantun: true};
                            if(!player.storage.sunqiantun_used.some(card => card.name === Vcard.name && card.nature === Vcard.nature)) {
                                player.storage.sunqiantun_used.push(Vcard);
                            }
                            player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player2.storage.sunqiantun_used = [];
                                await player2.removeSkill(event2.name);
                            });
                        }
                    },
                    onrespond: async function (event,player) {

                    },
                    onuse: async function (result, player) {

                    },
                };
            },
            prompt: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return setColor("将一张「昭心」牌当作「"+ get.translation(viewAs) + "」使用或打出。");
            },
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
                    order = result.order * 0.75;
                }
                return order;
            },
            result: {
                player: function(player) {
                    return get.order("sunqiantun",player);
                },
            },
        },
        group: ["sunqiantun_yingbian"],
        subSkill: {
            yingbian: {
                trigger: {
                    global: ["useCardAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player) {
                    return event.card.sunzhaoxin;
                },
                async content(event, trigger, player) {
                    if(!player.storage.sunqiantun) player.storage.sunqiantun = [];
                    const name = trigger.card.name;
                    const nature = trigger.card.nature;
                    const Vcard = {name: name, nature: nature, isCard: true, sunqiantun: true};
                    if(!player.storage.sunqiantun.some(card => card.name === name && card.nature === nature)) {
                        player.storage.sunqiantun.push(Vcard);
                    }
                },
                sub: true,
                sourceSkill: "sunqiantun",
                "_priority": -25,
            },
        },
        "_priority": 0
    },
};