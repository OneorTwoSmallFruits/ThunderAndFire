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
const TAF_shenhua_skill = {
    //神貂蝉
    TAFqingsui: {//情随
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext: "<font color= #EE9A00>情随</font>",
        intro: {
            content: "players",
            onunmark: true,
            name: "<font color= #EE9A00>情随</font>",
        },
        trigger:{
            player:["enterGame"],
            global:["phaseBefore"],
        },
        forced:true,
        locked:true,
        async init(player, skill) {
            if (game.phaseNumber > 0 || game.roundNumber > 0 ) {//中途切换角色加入神貂蝉
                await get.info("TAFqingsui").qingsui(player);
            };
        },
        async onremove(player, skill) {
            player.unmarkAuto('TAFqingsui');
            delete player.storage['TAFqingsui'];
        },
        filter(event, player, name) {
            if(!(event.name != "phase" || game.phaseNumber == 0)) return false;
            return game.players.some(o => o.isIn() && o !== player && !player.getStorage('TAFqingsui').includes(o));
        },
        async qingsui(player) {
            const targets = game.players.filter(o => o.isIn() && o !== player && !player.getStorage('TAFqingsui').includes(o));
            if(!targets.length) return;
            const getSkills = (o) => get.character(o.name)?.skills || [];
            const prompt = `〖情随〗：请选择一名其他角色，你视为拥有其武将牌上所有技能直到你或其进入濒死状态。`;
            const Targetresult = await player.chooseTarget(prompt, 1, (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const sortedTargets = targets.sort((a, b) => {
                    const aViewAs = a.countSkills('viewAs').length, bViewAs = b.countSkills('viewAs').length;
                    if(aViewAs != bViewAs) {
                        return bViewAs - aViewAs;
                    } else {
                        const aEffect = a.countSkills('effect').length, bEffect = b.countSkills('effect').length;
                        if(aEffect != bEffect) {
                            return bEffect - aEffect;
                        } else {
                            const aNum = getSkills(a).length, bNum = getSkills(b).length;
                            return bNum - aNum;
                        }
                    }
                });
                return sortedTargets[0] == target;
            }).forResult();
            if(Targetresult?.bool && Targetresult?.targets.length > 0) {
                const target = Targetresult.targets[0];
                player.line(target,'fire');
                player.markAuto('TAFqingsui', [target]);
                const skills = get.character(target.name)?.skills;
                if(skills && Array.isArray(skills) && skills.length > 0) {
                    await player.addSkills(skills);
                    const players = [player, target];
                    for(const p of players) {
                        p.when('dying').filter((event2, player2, name2) => {
                            return true;
                        }).step(async (event2, trigger2, player2) => {
                            if(player2 !== player) {
                                player.logSkill('TAFqingsui',player2, 'fire');
                            } else {
                                player.logSkill('TAFqingsui');
                            }
                            await player.removeSkills(skills.concat([event2.name]));
                            await player2.removeSkills(event2.name);
                        });
                    }
                }
            }
        },
        async content(event, trigger, player) {
            await get.info("TAFqingsui").qingsui(player);
        },
        "_priority": 0,
    },
    TAFhunyin: {//魂引
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 1,
        locked: false,
        filter: function(event, player) {
            //我不知道本体有没有不能交换座位的tag标签哈。
            return game.players.filter(o => o.isIn()).length > 1 && player.isIn();
        },
        async content(event, trigger, player) {
            const list = player.getStorage('TAFqingsui');
            const bool = list.some(o => get.itemtype(o) === 'player' && o.isIn());
            while(true) {
                let swapSeatPlayer = player;
                if(bool) {
                    const lists = [player, list[0]];
                    const prompt = `〖魂引〗：请选择移动的目标角色(取消默认自己)。`;
                    const funcAI_a = () =>{
                        const valueTargets = [];
                        for(const p of lists) {
                            const bool = get.attitude(player, p) >= 2;
                            const basicValue = get.info('TAFhunyin').swapSeatBasicAI(p, bool);
                            if(basicValue && basicValue.length) {
                                valueTargets.push(p);
                                break
                            }
                        }
                        if(!valueTargets.length) {
                            const target = extFunction.randomGet(lists);
                            valueTargets.push(target);
                        }
                        return valueTargets;
                    };
                    const valueTargets = funcAI_a();
                    const chooseButton = await player.chooseButtonTargetControl(lists, 1, prompt).set("ai", (target) => {
                        return valueTargets.includes(target);
                    }).forResult();
                    if(chooseButton?.bool && chooseButton?.targets.length > 0) {
                        swapSeatPlayer = chooseButton.targets[0];
                    }
                }
                const players = game.players.filter(o => o.isIn() && o !== swapSeatPlayer).sortBySeat();
                const name = swapSeatPlayer === player ? '自己' : get.translation(swapSeatPlayer.name);
                const prompt2 = `〖魂引〗：请为${name}交换座位。`;
                const funcAI_b = () =>{
                    const valueTargets = [];
                    const bool = get.attitude(player, swapSeatPlayer) >= 2;
                    const basicValue = get.info('TAFhunyin').swapSeatBasicAI(swapSeatPlayer, bool);
                    if(basicValue && basicValue.length) {
                        valueTargets.push(basicValue[0]);
                    } else {
                        const target = extFunction.randomGet(players);
                        valueTargets.push(target);
                    }
                    return valueTargets;
                };
                const valueTargets = funcAI_b();
                const chooseButton2 = await player.chooseButtonTargetControl(players, 1, prompt2).set("ai", (target) => {
                    return valueTargets.includes(target);
                }).forResult();
                if(chooseButton2?.bool && chooseButton2?.targets.length > 0) {
                    const target = chooseButton2.targets[0];
                    player.logSkill('TAFhunyin', [swapSeatPlayer, target], 'fire');
                    game.broadcastAll((a,b) => {
                        game.swapSeat(a, b);
                    }, swapSeatPlayer, target);
                    const tricks = extGet.viewAsCards('TAFhunyin', (card)=> get.type(card) === 'trick');
                    const prompt3 = setColor("〖魂引〗：请选择要使用的一张普通锦囊牌(无距离限制)。");
                    const useRresult = await player.chooseCardsToUse(tricks,prompt3,'nodistance').forResult();
                    if(useRresult.bool) {
                        const list = player.getStorage('TAFqingsui').slice();
                        const targets = [...new Set(list.concat([player]))].filter(o => o.isIn() && !('TAFhunyin' in o.storage));
                        if(!targets.length) break;
                        const prompt3 = `〖魂引〗：是否选择一名角色，其于下个出牌阶段结束时执行一个额外的回合。`;
                        const chooseButton3 = await player.chooseButtonTargetControl(targets, 1, prompt3).set("ai", (target) => {
                            return get.attitude(player, target) > 0;
                        }).forResult();
                        if(chooseButton3?.bool && chooseButton3?.targets.length > 0) {
                            /**@type {Player} */
                            const target = chooseButton3.targets[0];
                            player.logSkill('TAFhunyin', target, 'fire');
                            const logP = setColor(`于下个出牌阶段结束时执行一个额外的回合。`);
                            game.log(target, logP);
                            target.when("phaseUseBegin").filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player2.storage['TAFhunyin'] = true;
                                player2.when("phaseUseEnd").filter((event3, player3, name3) => {
                                    return true;
                                }).step(async (event3, trigger3, player3) => {
                                    delete player3.storage['TAFhunyin'];
                                    await player3.removeSkill(event3.name);
                                    const next = player3.phase(event.name);
                                    event3.next.remove(next);
                                    trigger3.next.push(next);
                                });
                                await player2.removeSkill(event2.name);
                            });
                        }
                    }
                    break;
                }
            }
        },
        /**
         * @param {Player} player 
         * @param {boolean} isValue - 是否反转
         * @example
         * get.info('TAFhunyin').swapSeatBasicAI(game.me, true);
         * get.info('TAFhunyin').swapSeatBasicAI(game.me.next, true);
         */
        swapSeatBasicAI(player, isValue = true){
            const result = [], value = [];
            /**@type {Player[]} */
            const allPlayers = game.players.filter(o => o.isIn()).sortBySeat();
            if(!allPlayers || allPlayers.length <= 1) return result;
            if(!player.isIn()) return result;
            const index = allPlayers.indexOf(player);
            const len = allPlayers.length;
            for (let i = 1; i < len; i++) {
                const p = allPlayers[(index + i) % len];
                const attitude = get.attitude(player, p);
                if(isValue) {
                    if (attitude >= 2) break;
                    if (attitude < 2) { value.push(p); break; }
                } else {
                    if (attitude >= 2) { value.push(p); break; } 
                    if (attitude < 2) break;
                }
            }
            for (let i = 1; i < len; i++) {
                const p = allPlayers[(index - i + len) % len];
                if(isValue) {
                    const attitude = get.attitude(player, p);
                    if (attitude >= 2) { value.push(p); break; }
                    if (attitude < 2) break;
                } else {
                    const attitude = get.attitude(player, p);
                    if (attitude >= 2) break;
                    if (attitude < 2) { value.push(p); break; }
                }
            }
            if(value.length) {
                if(value.length == 1) {
                    result.push(value[0]);
                } else {
                    const ts = value.filter(o => isValue ? get.attitude(player, o) >= 2 : get.attitude(player, o) < 2);
                    if(ts.length) result.push(ts[0]);
                    else result.push(value[0]);
                }
            } else {
                const targers = allPlayers.filter(o => {
                    if(o == player) return false;
                    return isValue ? get.attitude(player, o) >= 2 : get.attitude(player, o) < 2;
                });
                if(targers.length) {
                    const previous = targers.map(o => o.getPrevious()).filter(o => get.itemtype(o) === 'player' && o !== player).sortBySeat();
                    if(previous.length) result.push(previous[0]);
                }
            }
            return result;
        },
        ai:{
            order(item, player){
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                let order = 0;
                const allPlayers = game.players.filter(o => o.isIn()).sortBySeat();
                if(!allPlayers || allPlayers.length <= 1) return order;
                if(!NowPlayer.isIn()) return order;
                const list = NowPlayer.getStorage('TAFqingsui').slice();
                const targets = [...new Set(list.concat([NowPlayer]))].filter(o => o.isIn());
                for(const p of targets) {
                    const bool = get.attitude(NowPlayer, p) >= 2;
                    const basicValue = get.info('TAFhunyin').swapSeatBasicAI(p, bool);
                    if(basicValue && basicValue.length) {
                        order = 13;
                        break
                    }
                }
                return order;
            },
            result: {
                player(player, target) {
                    return get.order('TAFhunyin', player);
                },
            },
        },
        "_priority": 0,
    },
    TAFjueshi: {//绝世
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        limited: true,
        skillAnimation: true,
        animationColor: "thunder",
        intro: {
            content: "limited",
        },
        trigger:{
            player:['dying'],
        },
        async init(player, skill) {
            player.storage['TAFjueshi'] = false;
        },
        async onremove(player, skill) {
            delete player.storage['TAFjueshi'];
        },
        filter(event, player) {
            return !player.storage['TAFjueshi'];
        },
        async cost(event, trigger, player) {
            const prompt = setColor(`〖绝世〗：是否要使用场上角色手牌中的〖桃〗〖酒〗直到你${get.poptip('TAFjueshix')}。若场上没有记述牌，你将体力上限调整至1并回复1点体力？`);
            event.result = await player.chooseBool(prompt).set("ai", () => {
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            player.awakenSkill(event.name);
            const CanSaveCards = extGet.cardsForm('h', true, (card) => {
                const name = get.name(card);
                if(name !== 'tao' && name !== 'jiu') return false;
                return player.canSaveCard(card, player);
            });//随机排序
            if(!CanSaveCards.length) {
                const logP = setColor('场上角色手牌中没有记述牌〖桃〗〖酒〗。');
                game.log(player,logP);
                const maxHp = player.maxHp;
                if(maxHp - 1 > 0) {
                    await player.loseMaxHp(maxHp - 1);
                }
                await player.recoverTo(1);
            } else {
                while(player.hp !== player.maxHp) {
                    const CanSaveCards = extGet.cardsForm('h', true, (card) => {
                        const name = get.name(card);
                        if(name !== 'tao' && name !== 'jiu') return false;
                        return player.canSaveCard(card, player);
                    });//随机排序
                    let cards = CanSaveCards.slice();
                    while(cards.length) {
                        await player.chooseUseTarget(cards[0], true, false);
                        cards.remove(cards[0]);
                        if(player.hp === player.maxHp) break;
                    }
                    const num = Math.abs(player.maxHp - player.hp);
                    if(num > 0) await player.recover(num);
                    const lastChange = () => {
                        const num = Math.abs(player.maxHp - player.hp);
                        if(num > 0) {
                            player.hp = player.maxHp;
                            const logP = setColor('因受某种BUFF影响无法回复体力，现将体力值直接调整至体力值上限。');
                            game.log(player,logP);
                            player.update();
                        }
                    };
                    lastChange();
                }
            }
        },
        "_priority": 0,
    },
    //姜太虚
    TAFjingtu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global:['useCardAfter'],
        },
        persevereSkill: true,
        placeSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.placeSkill) return ['战场技'];
            return [];
        },
        forced:true,
        locked:false,
        async init(player, skill) {
            if(!player.storage['TAFjingtu']) player.storage['TAFjingtu'] = false;//形态切换
            if(!player.storage['TAFjingtu_RoundUsed']) player.storage['TAFjingtu_RoundUsed'] = [];
            await get.info("TAFjingtu").updateShenwangjingtu();
        },
        async onremove(player, skill) {
            /**@type {Player[]} */
            const players = game.players.filter((o) => {
                return o.hasSkill('TAFjingtu',null,null,false) && o !== player;
            });
            if(!players.length) {
                await get.info("TAFjingtu").updateShenwangjingtu(null,null,true);
            }
        },
        filter(event, player, name) {
            const card = event.card;
            if(card.TAFshenwangjingtu) return false;
            const evts = game.getRoundHistory("everything", evt => {
                return evt.name == "useCard" && evt.player == event.player && !evt.card.TAFshenwangjingtu;
            });
            return evts.length <= 4;
        },
        async content(event, trigger, player) {
            const drawResult = await player.draw().forResult();
            if(drawResult.bool) {
                player.addGaintag(drawResult.cards, "TAFjingtu_tag");
            }
            const tagcards = player.getCards("hes").filter(card => card.hasGaintag("TAFjingtu_tag"));
            if (tagcards && tagcards.length > 4) {
                /**
                 * 减少玩家不必要的操作体验，更加具有趣味性和随机性！
                 */
                const disnum = tagcards.length - 4;
                const disCards = tagcards.randomGet(disnum);
                await player.discard(disCards);
            }
            if (_status.shenwangjingtu < 13) await get.info("TAFjingtu").updateShenwangjingtu(1,player);
        },
        /**@param {number} num @param {Player} player @param {boolean} isclear */
        async updateShenwangjingtu(num, player, isclear = false) {
            if (ui.window) {
                let shenwangjingtu = document.querySelector('.shenwangjingtu-银竹离火');
                if (!shenwangjingtu) {
                    game.broadcastAll(function(){
                        if (!_status.shenwangjingtu) _status.shenwangjingtu = 0;
                        shenwangjingtu = ui.create.div('.shenwangjingtu-银竹离火');
                        shenwangjingtu.innerHTML = `神王净土：${_status.shenwangjingtu}`;
                        ui.window.appendChild(shenwangjingtu);
                        game.makeDiyDraggable(shenwangjingtu, { right: 90, bottom: 250 }, 'TAF_shenwangjingtu_position');
                    });
                } else {
                    if(!isclear) {
                        const next = game.createEvent('updateShenwangjingtu');
                        next.num = num;
                        next.player = player;
                        next.setContent(async function (event, trigger, player) {
                            const num = event.num;
                            game.broadcastAll(num => {
                                _status.shenwangjingtu += num;
                                _status.shenwangjingtu = Math.max(0, _status.shenwangjingtu);
                                shenwangjingtu.innerHTML = `神王净土：${_status.shenwangjingtu}`;
                            }, num);
                            game.log('#y士气', '#g' + (num > 0 ? '增加了' : '下降了') + Math.abs(num) + '点');
                            if(!player.storage['TAFjingtu']) player.storage['TAFjingtu'] = false;//形态切换
                            /**@type {number} */
                            const marknum = _status.shenwangjingtu;
                            const groups = game.players.map(o => o.group).filter(item => typeof item === "string");
                            const compareNum = Math.ceil(groups.length / 2) || 1;
                            if (marknum >= compareNum) {
                                if (player.checkSkins() === 'TAF_shen_jiangtaixu') player.changeSkins(1);
                                if(!player.storage['TAFjingtu']) {
                                    player.storage['TAFjingtu'] = true;//进入神王净土
                                    player.$fullscreenpop('神王净土', 'fire');
                                    const logP = setColor('进入了「神王净土」形态。')
                                    game.log(player, logP);
                                }
                                await player.addSkill('TAFshenwangjingtu');
                            } else if (marknum <= 0) {
                                if (player.checkSkins() === 'TAF_shen_jiangtaixu1') player.changeSkins(0);
                                if(player.storage['TAFjingtu']) {
                                    player.storage['TAFjingtu'] = false;//退出神王净土
                                    const logP = setColor('退出了「神王净土」形态。')
                                    game.log(player, logP);
                                }
                                await player.removeSkill('TAFshenwangjingtu');
                            }
                        });
                        await next;
                    } else {
                        game.broadcastAll(function(){
                            _status.shenwangjingtu = 0;
                            let shenwangjingtu = document.querySelector('.shenwangjingtu-银竹离火');
                            if (shenwangjingtu) shenwangjingtu.remove();
                        });
                    }
                }
            }
        },
        /**@param {Player} player */
        getViewAs: function (player) {
            let list = [];
            if (!_status.shenwangjingtu) return list;
            if(_status.shenwangjingtu < 2) return list;
            const tagcards = player.getCards("hes").filter(card => card.hasGaintag("TAFjingtu_tag"));
            if(!tagcards || tagcards.length === 0) return list;
            /**@type {VCard[]} */
            let usedCards_phase = [];
            const evts = player.getHistory("useCard");
            if(evts.length) {
                const getUsedCards = [];
                for(const evt of evts) {
                    const card = evt.card;
                    if(!card || card.TAFshenwangjingtu) continue;
                    getUsedCards.push(card);
                }
                usedCards_phase = player.getViewAsCards(getUsedCards,'TAFshenwangjingtu');
            };
            /**@type {VCard[]} */
            const usedCards_round = player.storage['TAFjingtu_RoundUsed'] || [];
            /**@type {VCard[]} */
            const usedCards = usedCards_phase.concat(usedCards_round);
            /**@type {VCard[]} */
            const allCards = player.getViewAsCards('牌堆','TAFshenwangjingtu',(card) => get.type(card) === "basic" || get.type(card) === "trick");
            return allCards.filter(card => !usedCards.some(cardx => card.name === cardx.name && card.nature == cardx.nature));
        },
        ai:{
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            threaten: 3,
        },
        group: ["TAFjingtu_clear"],
        subSkill: {
            clear:{
                trigger: {
                    player: ["dieBegin"],
                },
                firstDo: true,
                persevereSkill: true,
                charlotte:true,
                placeSkill: true,
                categories(skill, player) {
                    if (lib.skill[skill]?.placeSkill) return ['战场技'];
                    return [];
                },
                forceDie:true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player, name) {
                    const players = game.players.filter((o) => {
                        return o.hasSkill('TAFjingtu',null,null,false) && o !== player;
                    });
                    return players.length === 0;
                },
                async content(event, trigger, player) {
                    await get.info("TAFjingtu").updateShenwangjingtu(null,null,true);
                },
                sub: true,
                sourceSkill: "TAFjingtu",
                "_priority": Infinity,
            },
        },
        "_priority": 25,
    },
    TAFjuechen: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        limited: true,
        skillAnimation: "epic",
        animationColor: "thunder",
        intro: {
            content: function(storage, player){
                const bool = player.JueChen_change;
                if(!bool) {
                    return '阳：可以将任意张花色相同的牌当一张智囊使用。';
                } else {
                    return '阴：可以将任意张花色不同的牌当一张普通锦囊牌使用。';
                }
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        async init(player, skill) {
            if (!player.storage.TAFjuechen) player.storage.TAFjuechen = false;//限定技
            if (!player.JueChen_change) player.JueChen_change = false;//转换技
            if (!player.storage.TAFjuechen_RoundUsed) player.storage.TAFjuechen_RoundUsed = [];
        },
        async onremove(player, skill) {

        },
        /**@param {Player} player */
        checkJueChenCards: function(player) {
            const cards = player.getCards("he");
            if (!cards || cards.length < 2) return false;
            const bool = player.JueChen_change;
            if(!bool) {//阳
                const suitCount = {};
                for (const card of cards) {
                    const suit = get.suit(card, player);
                    if (suit) {
                        suitCount[suit] = (suitCount[suit] || 0) + 1;
                        if (suitCount[suit] >= 2) {
                            return true;
                        }
                    }
                }
                return false;
            } else {//阴
                const suits = new Set();
                for (const card of cards) {
                    const suit = get.suit(card, player);
                    if (suit) {
                        suits.add(suit);
                        if (suits.size >= 2) {
                            return true;
                        }
                    }
                }
                return false;
            }
        },
        /**@param {Player} player */
        getViewAs: function (player) {
            const list = [];
            const goon = get.info('TAFjuechen').checkJueChenCards(player);
            if(!goon) return list;
            const bool = player.JueChen_change;
            /**@type {VCard[]} */
            const usedCards= player.storage.TAFjuechen_RoundUsed || [];
            /**@type {VCard[]} */
            const allCards = player.getViewAsCards('牌堆','juechen');
            const zhinangCards = allCards.filter(card => get.zhinangs().includes(card.name));
            const trickCards = allCards.filter(card => !get.zhinangs().includes(card.name) && get.type(card) === "trick");
            if(!bool) {//阳
                return zhinangCards.filter(card => !usedCards.some(cardx => cardx.name === card.name && cardx.nature === card.nature));
            } else {//阴
                return trickCards.filter(card => !usedCards.some(cardx => cardx.name === card.name && cardx.nature === card.nature));
            }
        },
        filter(event, player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info('TAFjuechen').getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return ViewAs.some(card => event.filterCard(card,player,event));
        },
        /**@param {Player} NowPlayer  */
        getValueCards(NowPlayer) {
            let value = Infinity, valueCards = [];
            const cards = NowPlayer.getCards("he");
            const canSaveCards = cards.filter(cardx => {
                if(NowPlayer.canSaveCard(cardx, NowPlayer)) return true;
                const allActAliveCards = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan","tao"];
                return allActAliveCards.includes(get.name(cardx, NowPlayer));
            });
            const otherCards = cards.filter(cardx => !canSaveCards.includes(cardx));
            if(!otherCards || !otherCards.length) return valueCards;
            const bool = NowPlayer.JueChen_change;
            if (!bool) {//阳
                const sameSuit = {};
                for(const card of otherCards) {
                    const suit = get.suit(card, NowPlayer);
                    let key = 'none'
                    if(suit && typeof suit === "string") key = suit;
                    if(!sameSuit[key]) sameSuit[key] = [];
                    sameSuit[key].push(card);
                }
                for (const suit in sameSuit) {
                    /**@type {Card[]} */
                    const sameSuitCards = sameSuit[suit];
                    if (sameSuitCards.length >= 2) {
                        const topCards = sameSuitCards.sort((a, b) => get.value(a,NowPlayer) - get.value(b,NowPlayer)).slice(0,2);
                        const valueSum = topCards.reduce((sum, card) => sum + get.value(card,NowPlayer), 0);
                        if (valueSum < value) {
                            value = valueSum;
                            valueCards = topCards;
                        }
                    }
                }
            } else {//阴
                const diffSuit = [];
                const sortedCards = otherCards.sort((a, b) => get.value(a,NowPlayer) - get.value(b,NowPlayer));
                for(const card of otherCards) {
                    const suit = get.suit(card, NowPlayer);
                    let key = 'none'
                    if(suit && typeof suit === "string") key = suit;
                    if(diffSuit.includes(key)) continue;
                    diffSuit.push(key);
                    valueCards.push(card);
                    if(valueCards.length >= 2) break;
                }
            }
            if(valueCards.length < 2) return [];
            return valueCards;
        },
        /**@param {Player} NowPlayer @param {GameEvent} event */
        getValueButtons(NowPlayer, event){
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0}; 
            /**@type {VCard []} */
            const ViewAs = get.info('TAFjuechen').getViewAs(NowPlayer);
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
            /**@type {Card[]} */
            const getValueCards = get.info('TAFjuechen').getValueCards(NowPlayer);
            if(!getValueCards || getValueCards.length === 0) return result;
            const type = event.type;
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, NowPlayer, event)) continue;
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.getUseValue(Vcard) > 0) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [Vcard];
                            result.chooseCards = getValueCards;
                            result.order = Vorder;
                        }
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [Vcard];
                    result.chooseCards = getValueCards;
                    result.order = 2;
                }
            }
            return result;
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖绝尘〗请选择视为使用或打出的牌：");
                let list = [];
                const filter = event.filterCard;
                /**@type {VCard []} */
                const ViewAs = get.info('TAFjuechen').getViewAs(player);
                for(const card of ViewAs) {
                    if(!event.filterCard(card,player,event)) continue;
                    list.push(card);
                }
                if (list.length === 0) return;
                return ui.create.dialog(prompt, [list, "vcard"]);
            },
            check: function (button, list) {
                /**@type {VCard} */
                const card = button.link;
                /**@type {Player} */
                const NowPlayer = get.player();
                const parent = get.event().getParent();
                const result = get.info('TAFjuechen').getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: false,
                    popname: true,
                    filterCard: function (card, player) {
                        const suit = get.suit(card, player);
                        const selectedCards = ui.selected.cards;
                        if (selectedCards.length === 0) return true;
                        const bool = player.JueChen_change;
                        if (!bool) {//阳
                            const firstSuit = get.suit(selectedCards[0], player);
                            return suit === firstSuit;
                        } else {// 阴
                            const usedSuits = selectedCards.map(c => get.suit(c, player));
                            return !usedSuits.includes(suit); 
                        }
                    },
                    selectCard: [2, Infinity],
                    ai1: function (card) {
                        /**@type {Player} */
                        const NowPlayer = get.player();
                        const result = get.info('TAFjuechen').getValueButtons(NowPlayer,get.event());
                        if(!result.bool) return 0;
                        const chooseCards = result.chooseCards;
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    },
                    position: "he",
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        player.when({ global:["roundStart"] }).filter((event2, player2,name2) => {
                            return true;
                        }).step(async (event2, trigger2, player2) => {
                            player2.storage.TAFjuechen_RoundUsed = [];
                            await player2.removeSkill(event2.name);
                        });
                        const result = event.result;
                        if(result.bool) {
                            const card = result.card;
                            /**@type {VCard[]} */
                            const usedCards= player.storage.TAFjuechen_RoundUsed || [];
                            if(!usedCards.some(cardx => cardx.name === card.name && cardx.nature === card.nature)) {
                                player.storage.TAFjuechen_RoundUsed.push(card);
                            }
                            const bool = player.JueChen_change;
                            if(!bool) {
                                player.JueChen_change = true;
                            } else {
                                player.JueChen_change = false;
                            }
                            player.changeZhuanhuanji("TAFjuechen");
                            player.logSkill("TAFjuechen");
                            player.awakenSkill('TAFjuechen', true);
                        }
                    },
                };
            },
        },
        promptfunc: function (event, player) {
            const bool = player.JueChen_change;
            if(!bool) {
                return setColor('〖阳〗：可以将任意张花色相同的牌当一张智囊使用。');
            } else {
                return setColor('〖阴〗：可以将任意张花色不同的牌当一张普通锦囊牌使用。');
            }
        },
        hiddenCard: function (player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info('TAFjuechen').getViewAs(player);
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
                const result = get.info('TAFjuechen').getValueButtons(NowPlayer,get.event());
                if(result.bool) {
                    order = result.order * 0.5;
                }
                return order;
            },
            result: {
                player: function (player, target, card) {
                    return get.order('TAFjuechen',player);
                },
            },
        },
        "_priority": 0,
    },
    TAFshenqu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiOrder: function (player, card, num) {
                const cards = player.getCards("hs");
                if(!cards.includes(card)) return;
                let cardNum = 0;
                const number = get.number(card,player);
                if(number && typeof number === "number") cardNum = number;
                const getHasCards = () =>{
                    const hasAllCards = [];
                    const cards = player.getCards("hs");
                    /**@type {VCard[]} - 当前牌堆的所有牌去重*/
                    const ViewAs = player.getViewAsCards('inPile');
                    for(const cardx of ViewAs) {
                        const name = get.name(cardx, player);
                        const getSCards = cards.filter(card => get.name(card, player) === name);
                        if(getSCards.length > 0) continue;
                        if(player.hasUsableCard(name)){
                            hasAllCards.push(cardx);
                        }
                    }
                    return hasAllCards.concat(cards);
                };
                const getHasNumlist = () => {
                    const hasNumlist = new Set();
                    const cardxs = getHasCards();
                    for(const cardx of cardxs){
                        let cardNum = 0;
                        const number = get.number(cardx,player);
                        if(number && typeof number === "number") cardNum = number;
                        if(hasNumlist.has(cardNum)) continue;
                        hasNumlist.add(cardNum);
                    }
                    return [...hasNumlist];
                };
                const getValueNumlist = () => {
                    /**@type {number []} */
                    const hasnumbers = getHasNumlist();

                    const cards_h = player.getCards("h");
                    const allPlayers = game.players.filter(o => o.isAlive());
                    const NeedIncreas = cards_h.length - 1 <= allPlayers.length

                    const otherPlayers = game.players.filter(o => o.isIn() && o !== player && o.getDiscardableCards(o, "h").length > 0);
                    const friends = otherPlayers.filter(o => get.attitude(player,o) >= 2);
                    const enemies = otherPlayers.filter(o => !friends.includes(o));
                    const NeedDecreas =  friends.length <= enemies.length;

                    let sortedNumbers = [];
                    /**@type {number []} */
                    const usedNumlist = get.info('TAFshenqu').getHistoryNumberList(player);
                    if (usedNumlist.length < 2) {
                        if (NeedIncreas) {
                            sortedNumbers = hasnumbers.sort((a, b) => a - b); // 递增
                        } else if (NeedDecreas) {
                            sortedNumbers = hasnumbers.sort((a, b) => b - a); // 递减
                        }
                    } else {
                        const [prev, curr] = usedNumlist.slice(-2);
                        if (prev < curr) {// 递增趋势
                            if (NeedIncreas) {
                                const greaterNumbers = hasnumbers.filter(num => num > curr);
                                if (greaterNumbers.length > 0) {
                                    sortedNumbers = [...greaterNumbers].sort((a, b) => a - b); // 继续递增
                                } else {
                                    sortedNumbers = [...hasnumbers].sort((a, b) => b - a); // 切换递减
                                }
                            } else {
                                sortedNumbers = [...hasnumbers].sort((a, b) => b - a); // 切换递减
                            }
                        } else if (prev > curr) { // 递减趋势
                            if(NeedDecreas) {
                                const lessNumbers = hasnumbers.filter(num => num < curr);
                                if(lessNumbers.length > 0) {
                                    sortedNumbers = [...lessNumbers].sort((a, b) => b - a); // 继续递减
                                } else {
                                    sortedNumbers = [...hasnumbers].sort((a, b) => a - b); // 切换递增
                                }
                            } else {
                                sortedNumbers = [...hasnumbers].sort((a, b) => a - b); // 切换递增
                            }
                        }
                    }
                    return sortedNumbers;
                };
                const ValueNumlist = getValueNumlist();
                if(!ValueNumlist.length) return num;
                const index = ValueNumlist.indexOf(cardNum);
                if (index === -1) return num;//卡牌点数不在列表中返回默认值。
                const weight = 2;
                return num * (ValueNumlist.length - index) * weight;
            },
        },
        trigger:{
            player:["phaseDrawBegin2","useCard", "useCardAfter"],
        },
        forced:true,
        locked:true,
        /** @param {Player} player */
        getHistoryNumberList(player){
            /**@type {number []}  - 类似用丈八拍出的卡牌。将记录他们的和。没有点数的卡牌默认为0*/
            let usedNumlist = [];
            const getNumber = (cards) => {
                let sum = 0;
                if(cards && Array.isArray(cards) && cards.length > 0) {
                    for(const card of cards) {
                        const number = get.number(card,player);
                        if(number && typeof number === "number") sum += number;
                    }
                }
                return sum;
            }
            /**@type {GameEvent[]} */
            const evts = player.getHistory("useCard");
            if(evts && evts.length) {
                for(const evt of evts) {
                    /**@type {VCard} */
                    const card = evt.card;
                    if(!card) continue;
                    const number = get.number(card,player);
                    if(number && typeof number === "number") {
                        usedNumlist.push(number);
                    } else {
                        const cards1 = card.cards, cards2 = evt.cards;
                        let num = 0;
                        if(getNumber(cards1) > 0) {
                            num = getNumber(cards1);
                        } else if(getNumber(cards2) > 0) {
                            num = getNumber(cards2);
                        }
                        usedNumlist.push(num);
                    }
                }
            }
            return usedNumlist;
        },
        filter(event, player, name) {
            if (name === "phaseDrawBegin2") {
                return !event.numFixed;
            } else if(name === "useCard") {
                if(!player.awakenedSkills.includes('TAFjuechen')) return false;
                return player.hasHistory("lose", function (evt) {
                    if (evt.getParent() != event || !evt.gaintag_map || !evt.cards) return false;
                    for (let i in evt.gaintag_map) {
                        for (let tag of evt.gaintag_map[i]) {
                            if (tag === 'TAFshenqu_tag') return true;
                        }
                    }
                    return false;
                });
            } else if(name === "useCardAfter") {
                /**@type {number []} */
                const usedNumlist = get.info('TAFshenqu').getHistoryNumberList(player);
                if(usedNumlist.length < 3) return false;
                const lastThree = usedNumlist.slice(-3);
                const isIncreasing = lastThree[0] < lastThree[1] && lastThree[1] < lastThree[2];
                const isDecreasing = lastThree[0] > lastThree[1] && lastThree[1] > lastThree[2];
                if(isIncreasing) {
                    const allPlayers = game.players.filter(o => o.isAlive());
                    const cards = player.getCards('h');
                    return cards.length !== allPlayers.length;
                }
                if(isDecreasing){
                    const otherPlayers = game.players.filter(o => o.isIn() && o !== player && o.getDiscardableCards(o, "h").length > 0);
                    return otherPlayers.length > 0;
                }
                return false;
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "phaseDrawBegin2") {
                trigger.cancel();
                const gainCards = player.specifyCards_new('suit', 3, true);//第一个布尔值是随机。
                if(gainCards.length) {
                    await player.gain(gainCards, 'gain2');
                    player.addGaintag(gainCards, "TAFshenqu_tag");
                }
                const tagcards = player.getCards("hes").filter(card => card.hasGaintag("TAFjingtu_tag"));
                if (tagcards.length > 0) {
                    await player.discard(tagcards);
                    const drawResult = await player.draw().forResult();
                    if (drawResult.bool) {
                        player.addGaintag(drawResult.cards, "TAFshenqu_tag");
                    }
                }
            } else if(name === "useCard") {
                player.restoreSkill('TAFjuechen');
                game.log(player, "恢复了技能", '#g【' +  get.translation("TAFjuechen") + '】');
            } else if(name === "useCardAfter") {
                /**@type {number []} */
                const usedNumlist = get.info('TAFshenqu').getHistoryNumberList(player);
                if(usedNumlist.length < 3) return;
                const lastThree = usedNumlist.slice(-3);
                const isIncreasing = lastThree[0] < lastThree[1] && lastThree[1] < lastThree[2];
                const isDecreasing = lastThree[0] > lastThree[1] && lastThree[1] > lastThree[2];
                if(isIncreasing) {
                    game.log(player, '满足连续三次递增');
                    const allPlayers = game.players.filter(o => o.isAlive());
                    await player.changeCardsTo(allPlayers.length);
                }
                if(isDecreasing) {
                    game.log(player, '满足连续三次递减');
                    /**@type {Player[]} */
                    const otherPlayers = game.players.filter(o => o.isIn() && o !== player && o.getDiscardableCards(o, "h").length > 0).sortBySeat(player);
                    if(otherPlayers.length > 0) {
                        player.line(otherPlayers, 'fire');
                        for (const target of otherPlayers) {
                            await target.chooseToDiscard(1, 'h', true, (card)=> target.getDiscardableCards(target, 'h').includes(card));
                        }
                    }
                    
                }
            }
        },
        ai:{
            threaten: 1.5,
        },
        "_priority": 0,
    },
    //神姜维
    fireguxuan: {
        audio: "ext:银竹离火/audio/character/skill:2",
        skillInfo: '你的手牌上限始终为已损失体力值数；当你成为其他角色使用锦囊牌的目标后，你可弃置自身每个区域至多一张牌，然后选择弃置(若自身弃置了至少两张牌，则可失去一点体力将弃置改为获得)场上其他角色对应区域一张牌。',
        mod: {
            maxHandcardFinal: function (player, num) {
                return player.getDamagedHp() || 0;
            },
        },
        trigger: {
            target: "useCardToTargeted",
        },
        locked: false,
        filter(event, player, name) {
            if (get.type2(event.card) !== "trick") return false;
            if (event.player === player) return false;
            const hs = player.getCards("h"), es = player.getCards("e"), js = player.getCards("j");
            const targets = game.players.filter(o => o!== player && o.isIn());
            const hs_targets = targets.filter(o => o.getDiscardableCards(player, 'h').length > 0);
            const es_targets = targets.filter(o => o.getDiscardableCards(player, 'e').length > 0);
            const js_targets = targets.filter(o => o.getDiscardableCards(player, 'j').length > 0);
            const bool1 = hs.length > 0 && hs_targets.length > 0;
            const bool2 = es.length > 0 && es_targets.length > 0;
            const bool3 = js.length > 0 && js_targets.length > 0;
            return bool1 || bool2 || bool3;
        },
        async cost(event, trigger, player) {
            const map = { bool: false, selfDisCards: [], change: false, originals: {hs: [], es: [], js: []}, };
            const hs = player.getCards("h"), es = player.getCards("e"), js = player.getCards("j");
            const targets = game.players.filter(o => o!== player && o.isIn());
            const hs_targets = targets.filter(o => o.getDiscardableCards(player, 'h').length > 0);
            const es_targets = targets.filter(o => o.getDiscardableCards(player, 'e').length > 0);
            const js_targets = targets.filter(o => o.getDiscardableCards(player, 'j').length > 0);
            const hs_gains = targets.filter(o => o.getGainableCards(player, 'h').length > 0);
            const es_gains = targets.filter(o => o.getGainableCards(player, 'e').length > 0);
            const js_gains = targets.filter(o => o.getGainableCards(player, 'j').length > 0);
            const bool1 = hs.length > 0 && hs_targets.length > 0;
            const bool2 = es.length > 0 && es_targets.length > 0;
            const bool3 = js.length > 0 && js_targets.length > 0;
            const prompt = setColor("〖孤悬〗：请选择要弃置自身的牌：");
            const list = [prompt];
            let chooseNum = 0;
            if(bool1) {
                list.push('手牌区'); 
                list.push(hs);
                chooseNum++;
            };
            if(bool2) {
                list.push('装备区'); 
                list.push(es);
                chooseNum++;
            };
            if(bool3) {
                list.push('判定区'); 
                list.push(js);
                chooseNum++;
            };
            const result = await player.chooseButton(list, [1, chooseNum]).set('filterButton', (button, player) => {
                const card = button.link;
                const selected = ui.selected.buttons;
                if (selected.length === 0) return true;
                const selectedCards = selected.map(button => button.link);
                for (const c of selectedCards) {
                    if(hs.includes(c) && hs.includes(card)) return false;
                    if(es.includes(c) && es.includes(card)) return false;
                    if(js.includes(c) && js.includes(card)) return false;
                }
                return true;
                /*
                const card = button.link;
                const selected = ui.selected.buttons;
                if (selected.length === 0) return true;
                const selectedCards = selected.map(button => button.link);
                for (const c of selectedCards) {
                    if(hs.includes(c) && hs.includes(card)) return false;
                    if(js.includes(c) && js.includes(card)) return false;
                }
                if(es.includes(card) && selectedCards.filter(c => es.includes(c)).length >= 2) return false;
                return true;
                */
            }).set('ai', (button) => {
                const card = button.link;
                const value = get.value(card, player);
                if(bool1) {
                    if (hs.includes(card) && value < compareValue(player, 'tao')) {
                        const emptys = hs_targets.filter(o => get.attitude(player, o) < 2);
                        if (emptys.length > 0) return 1;
                    }
                }
                if(bool2) {
                    if (es.includes(card) && value < compareValue(player, 'bagua')) {
                        const emptys = es_targets.filter(o => get.attitude(player, o) < 2);
                        if (emptys.length > 0) return 1;
                    }

                }
                if(bool3) {
                    if (js.includes(card)) {
                        const effect = get.effect(player, card, player, player);
                        /**@param {Player[]} targets */
                        const getJcardsFunc = (targets) => {
                            if(targets.length == 0) return false;
                            for(const target of targets) {
                                const att = get.attitude(player, target);
                                const jcards = target.getCards('j').filter(card => {
                                    const effect = get.effect(target, card, target, target);
                                    return att >= 2 ? effect <= 0 : effect > 0;
                                });
                                if(jcards.length > 0) return true;
                            }
                            return false;
                        };
                        if(effect <= 0 || getJcardsFunc(js_targets)) return 1;
                    }
                }
                return 0;
            }).forResult();
            if (result.bool) {
                map.bool = true;
                map.selfDisCards = result.links;
                let newPrompt = setColor("〖孤悬〗：请选择一个区域。");
                if (result.links.length >= 2) {
                    const prompt = setColor("〖孤悬〗：是否要失去一点体力将弃置改为获得？");
                    const loseHp = await player.chooseBool(prompt).set('ai', () => {
                        return player.getAliveBool();
                    }).forResult();
                    if (loseHp.bool) {
                        map.change = true;
                    }
                }
                let setnum = result.links.length;
                let lists = [];
                for(const card of result.links) {
                    if(!map.change) {
                        if(hs.includes(card)) {
                            lists.push('手牌区');
                        } else if(es.includes(card)) {
                            lists.push('装备区');
                        } else if(js.includes(card)) {
                            lists.push('判定区');
                        }
                    } else {
                        if(hs.includes(card) && hs_gains.length > 0) {
                            lists.push('手牌区');
                        } else if(es.includes(card) && es_gains.length > 0) {
                            lists.push('装备区');
                        } else if(js.includes(card) && js_gains.length > 0) {
                            lists.push('判定区');
                        }
                    }
                }
                const setlists = lists.slice();
                while (setnum > 0) {
                    const control = await player.chooseControl(setlists).set('prompt', newPrompt).set ("ai", control => {
                        return setlists.randomGet();
                    }).forResult();
                    const str = control.control;
                    const chooseTarget = async function (str) {
                        const text = map.change ? '获得' : '弃置';
                        const skillPrompt = setColor("〖孤悬〗：请选择一名其他角色，并" + text + "其" + str + "一张牌。");
                        const getTargets = (str) => {
                            switch (str) {
                                case '手牌区':
                                    return map.change ? hs_gains : hs_targets;
                                case '装备区':
                                    return map.change ? es_gains : es_targets;
                                case '判定区':
                                    return map.change ? js_gains : js_targets;
                                default:
                                    return [];
                            }
                        };
                        const Targetresult = await player.chooseTarget(skillPrompt, 1, (card, player, target) => {
                            return getTargets(str).includes(target);
                        }).set('ai', target => {
                            const getVauleTargets = () => {
                                let result = [];
                                const setTargets = getTargets(str);
                                if (setTargets.length === 0) return result;
                                const friends = setTargets.filter(o => get.attitude(player, o) >= 2);
                                const enemies = setTargets.filter(o => !friends.includes(o));
                                if (str === '判定区') {
                                    let friendValues = [], enemyValues = [], used = [];
                                    for(const target of setTargets) {
                                        if (used.includes(target)) continue;
                                        const att = get.attitude(player, target);
                                        if (att >= 2) {
                                            const jcards = target.getCards('j').filter(card => {
                                                const effect = get.effect(target, card, target, target);
                                                return effect <= 0;
                                            });
                                            if (jcards.length > 0) {
                                                if(!friendValues.includes(target)) friendValues.push(target);
                                                if(!used.includes(target)) used.push(target);
                                            } 
                                        } else {
                                            const jcards = target.getCards('j').filter(card => {
                                                const effect = get.effect(target, card, target, target);
                                                return effect > 0;
                                            });
                                            if (jcards.length > 0) {
                                                if (!enemyValues.includes(target)) enemyValues.push(target);
                                                if(!used.includes(target)) used.push(target);
                                            }
                                        }
                                    }
                                    const otherTargets = setTargets.filter(o => !used.includes(o));
                                    /**@type {Player []} */
                                    const sotredfriendValues = player.getFriends_sorted(friendValues, false, true);
                                    /**@type {Player []} */
                                    const sotredenemyValues = player.getEnemies_sorted(enemyValues);
                                    const sotredTargets = sotredfriendValues.concat(sotredenemyValues, otherTargets);
                                    result = sotredTargets.slice(0, 1);
                                } else {
                                    /**@type {Player []} */
                                    const sotredfriends = player.getFriends_sorted(friends, false, true);
                                    /**@type {Player []} */
                                    const sotredEnemies = player.getEnemies_sorted(enemies);
                                    const sotredTargets = sotredEnemies.concat(sotredfriends);
                                    result = sotredTargets.slice(0, 1);
                                }
                                return result;
                            };
                            const vauleTargets = getVauleTargets();
                            if (vauleTargets.includes(target)) return 1;
                            else return 0;
                        }).forResult();
                        if (Targetresult.bool) {
                            switch (str) {
                                case '手牌区':
                                    map.originals.hs.push(...Targetresult.targets);
                                    break;
                                case '装备区':
                                    map.originals.es.push(...Targetresult.targets);
                                    break;
                                case '判定区':
                                    map.originals.js.push(...Targetresult.targets);
                                    break;
                                default:
                                    break;
                            }
                            setnum --;
                            setlists.splice(setlists.indexOf(str), 1);
                        }
                    };
                    await chooseTarget(str);
                }
            }
            if (map.bool === true) {
                const logTargets = [];
                const addTargets = (targets) => {
                    if (targets.length > 0) {
                        for(const target of targets) {
                            if (!logTargets.includes(target)) logTargets.push(target);
                        }
                    }
                }
                addTargets(map.originals.hs);
                addTargets(map.originals.es);
                addTargets(map.originals.js);
                event.result = {
                    bool: true,
                    targets: logTargets,//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const map = event.cost_data;
            if (map && map.bool === true) {
                const cards = map.selfDisCards;
                if (cards && cards.length > 0) await player.discard(cards);
                if (map.change && map.change === true) await player.loseHp();
                const originals = map.originals;
                if (originals) {
                    if (map.change && map.change === true) {
                        if (originals.hs && originals.hs.length > 0) {
                            await player.gainPlayerCard(originals.hs[0], 'h', true);
                        }
                        if (originals.es && originals.es.length > 0) {
                            await player.gainPlayerCard(originals.es[0], 'e', true);
                        }
                        if (originals.js && originals.js.length > 0) {
                            await player.gainPlayerCard(originals.js[0], 'j', true);
                        }
                    } else {
                        if (originals.hs && originals.hs.length > 0) {
                            await player.discardPlayerCard(originals.hs[0], 1, 'h', true);
                        }
                        if (originals.es && originals.es.length > 0) {
                            await player.discardPlayerCard(originals.es[0], 1, 'e', true);
                        }
                        if (originals.js && originals.js.length > 0) {
                            await player.discardPlayerCard(originals.js[0], 1, 'j', true);
                        }
                    }
                }
            }
        },
        "_priority": 0,
    },
    firexingzhen: {
        audio: "ext:银竹离火/audio/character/skill:2",
        skillInfo: '场上其他所有玩家若有手牌，则手牌中的〖星阵〗牌不少于一张，且〖星阵〗牌始终对你可见(随机生成，优先锦囊→基本→其他)；你的回合外/内，你可如手牌般使用或打出〖星阵〗牌中的基本牌/锦囊牌，然后此牌来源摸一张牌。',
        mod: {
            aiOrder:function (player, card, num) {
                const cards = player.getCards("s", card => card.gaintag && card.gaintag.includes("firexingzhen_tag"));
                if (cards.length === 0 || !cards.includes(card)) return;
                /** @type {Card[]} */
                const allCards = get.info("firexingzhen").getXingZhenCards();
                if (!allCards || allCards.length === 0) return;
                const friendCards = cards.filter(card => {
                    const cardx = allCards.find(cardx => cardx.cardid == card._cardid);
                    if (cardx) {
                        const owner = get.owner(cardx);
                        if (owner) {
                            return get.attitude(player, owner) >= 2;
                        }
                    }
                    return false;
                });
                const enemyCards = cards.filter(card => !friendCards.includes(card));
                if (enemyCards.includes(card)) return num + 10;
                return num;
            },
        },
        async init(player, skill) {
            if (!player.storage.firexingzhen) player.storage.firexingzhen = false;
            if (!player.storage.firexingzhen_used) player.storage.firexingzhen_used = [];
            player.storage.firexingzhen_used = [];
        },
        async onremove(player, skill) {

        },
        trigger: {
            player: ["useCardBefore","respondBefore"],
        },
        locked: false,
        forced: true,
        disSkillAfter: (skill, player) => {
            const cards = player.getCards("s", card => card.hasGaintag("firexingzhen_tag"));
            game.deleteFakeCards(cards);
            const players = game.players.filter(Boolean);
            for (const p of players) {
                const cards = p.getCards("h");
                if (cards.some(card => card.hasGaintag("firexingzhen_tag"))) {
                    p.removeGaintag("firexingzhen_tag");
                }
            }
        },
        filter(event, player) {
            /** @type {Card[]} */
            const allCards = get.info("firexingzhen").getXingZhenCards();
            if (!allCards || allCards.length === 0) return false;
            return event.cards && event.cards.some(card => {
                return allCards.some(cardx => cardx.cardid == card._cardid);
            });
        },
        async content(event, trigger, player) {
            /** @type {Card[]} */
            const allCards = get.info("firexingzhen").getXingZhenCards();
            if (!allCards || allCards.length === 0) return;
            for (let i = 0; i < trigger.cards.length; i++) {
                const card = trigger.cards[i];
                const cardx = allCards.find(cardx => cardx.cardid == card._cardid);
                if (cardx) {
                    const Vcard = { name: get.name(cardx), nature: get.nature(cardx), isCard: true, firexingzhen: true};
                    if (!player.storage.firexingzhen_used.some(card => get.name(card) == get.name(Vcard) && get.nature(card) == get.nature(Vcard))) {
                        player.storage.firexingzhen_used.push(Vcard);
                    }
                    trigger.cards[i] = cardx;
                    trigger.card.cards[i] = cardx;
                    trigger.throw = false;
                    const owner = get.owner(cardx);
                    if (owner) {
                        player.line(owner, "fire");
                        owner.$throw(cardx);
                        await owner.draw();
                    }
                }
            }
        },
        getXingZhenCards() {
            const players = game.players.filter(Boolean);
            const allCards = [];
            for (const p of players) {
                const cards = p.getCards("h");
                for (const card of cards) {
                    const gaintag = card.gaintag;
                    if (gaintag && gaintag.includes("firexingzhen_tag")) allCards.push(card);
                }
            }
            return allCards;
        },
        /**  @param {Player} player  */
        addXingZhentag(player) {
            let logSkill = false;
            const filter = () => {
                if (player.hasSkill("firexingzhen", null, null, false)) return false;
                const tagcards = player.getCards("h").filter(card => card.hasGaintag("firexingzhen_tag"));
                return tagcards.length === 0 && player.getCards("h").length > 0;
            };
            if (!filter()) return logSkill;
            const getAddTagCard = () => {
                const cards = player.getCards("h");
                let selectedCard = null;
                const tricks = cards.filter(card => get.type2(card) === "trick");
                const basics = cards.filter(card => get.type(card) === "basic");
                const others = cards.filter(card => !tricks.includes(card) && !basics.includes(card));
                let fanzhuan = false;
                for (const p of game.players.filter(Boolean)) {
                    if (p.hasSkill("firexingzhen", null, null, false)) {
                        const isTransformed = Boolean(p.storage.firexingzhen);
                        if (isTransformed) {
                            fanzhuan = true;
                            break;
                        }
                    }
                }
                const priorityCards = fanzhuan ? [basics, tricks, others] : [tricks, basics, others];
                for (const cards of priorityCards) {
                    if (cards.length > 0) {
                        selectedCard = cards.randomGet();
                        break;
                    }
                }
                return selectedCard;
            };
            const selectedCard = getAddTagCard();
            if (selectedCard != null) {
                player.addGainShownTag(selectedCard, "firexingzhen");
                for (const p of game.players.filter(Boolean)) {
                    if (p.hasSkill("firexingzhen", null, null, false) && p !== player) {
                        game.addCardKnower(selectedCard, p);
                        p.logSkill("firexingzhen", player, "fire");
                    }
                }
                logSkill = true;
            }
            return logSkill;
        },
        mark: true,
        marktext: "<font color= #FF2400>星</font>",
        intro: {
            mark:function (dialog, storage, player) {
                const prompt = setColor("没有〖星阵〗牌！");
                const allCards = get.info("firexingzhen").getXingZhenCards();
                if (!allCards || allCards.length === 0) {
                    dialog.addText(prompt);
                } else {
                    if (player.isUnderControl(true)) {
                        dialog.addAuto(allCards);
                    } else {
                        const prompt = setColor("共有"+ get.cnNumber(allCards.length) +"张〖星阵〗牌！");
                        dialog.addText(prompt);
                    }
                }
            },
            markcount:function (storage, player) {
                const allCards = get.info("firexingzhen").getXingZhenCards();
                return allCards.length || 0;
            },
            onunmark: true,
            name: "<font color= #FF2400>星阵</font>",
        },
        ai:{
            threaten: 1.5,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            shownPlayerCard: (card, player, target, skill) => {
                if(card.hasGaintag("firexingzhen_tag")) return true;
            },
            effect: {
                player:function (card, player, target) {
                    const cards = player.getCards("s", card => card.gaintag && card.gaintag.includes("firexingzhen_tag"));
                    if (cards.length === 0) return;
                    /** @type {Card[]} */
                    const allCards = get.info("firexingzhen").getXingZhenCards();
                    if (!allCards || allCards.length === 0) return;
                    const friendCards = cards.filter(card => {
                        const cardx = allCards.find(cardx => cardx.cardid == card._cardid);
                        if (cardx) {
                            const owner = get.owner(cardx);
                            if (owner) {
                                return get.attitude(player, owner) >= 2;
                            }
                        }
                        return false;
                    });
                    const enemyCards = cards.filter(card => !friendCards.includes(card));
                    if (card && card.cards && card.cards.length === 1) {
                        const effectcard = card.cards[0];
                        if (get.name(card) !== get.name(effectcard) || !cards.includes(effectcard)) return;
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
        global: ['firexingzhen_gainByglobal'],
        group: ["firexingzhen_gainByself"],
        subSkill: {
            gainByglobal:{
                trigger: {
                    global: ["gameDrawAfter","equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    if (player.hasSkill("firexingzhen", null, null, false)) return false;
                    const tagCards = player.getCards("h", card => card.gaintag && card.gaintag.includes("firexingzhen_tag"));
                    if (tagCards.length === 0 && player.getCards("h").length > 0) return true;//逻辑补全
                    if (player.getCards("h").length === 0) return true;//逻辑补全
                    return false;
                },
                async content(event, trigger, player) {
                    await get.info("firexingzhen").addXingZhentag(player);
                    const eventChange = () => {
                        const allCards = get.info("firexingzhen").getXingZhenCards();
                        const tricks = allCards.filter(card => get.type2(card) === "trick");
                        const basics = allCards.filter(card => get.type(card) === "basic");
                        /**  @type {Object.<string, Card[]>} */
                        const map = {};
                        for (const p of game.players.filter(Boolean)) {
                            if (p.hasSkill("firexingzhen", null, null, false)) {
                                const id = p.playerid;
                                if (!map[id]) map[id] = [];
                                const isPhase = _status.currentPhase === p;
                                const isTransformed = Boolean(p.storage.firexingzhen);
                                const bool = isPhase ? !isTransformed : isTransformed;
                                const extCards = bool ? tricks : basics;
                                map[id] = extCards;
                            }
                        }
                        return map;
                    };
                    event.set("toViewAs", eventChange());
                    await event.trigger("firexingzhenChange");
                },
                sub: true,
                sourceSkill: "firexingzhen",
                "_priority": -500,
            },
            gainByself:{
                trigger: {
                    global: ["phaseChange","firexingzhenChange"],
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    const isPhase = _status.currentPhase === player;
                    const isTransformed = Boolean(player.storage.firexingzhen);
                    /** @type {Card[]} */
                    const allCards = get.info("firexingzhen").getXingZhenCards();
                    const tricks = allCards.filter(card => get.type2(card) === "trick");
                    const basics = allCards.filter(card => get.type(card) === "basic");
                    const tagCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("firexingzhen_tag"));
                    const bool = isPhase ? !isTransformed : isTransformed;
                    const extCards = bool ? tricks : basics;
                    if (name === "phaseChange") {
                        if (tagCards.length !== extCards.length) return true;//逻辑补全
                        const FindCards = tagCards.filter(card => {
                            return !extCards.some(cardx => cardx.cardid == card._cardid);
                        });
                        return FindCards.length > 0;
                    } else if (name === "firexingzhenChange") {
                        if (tagCards.length !== extCards.length) return event.toViewAs && event.toViewAs[player.playerid];//逻辑补全
                        const FindCards = tagCards.filter(card => {
                            return !extCards.some(cardx => cardx.cardid == card._cardid);
                        });
                        return FindCards.length > 0 && event.toViewAs && event.toViewAs[player.playerid];//逻辑补全
                    }
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if (time === "phaseChange") {
                        const eventChange = () => {
                            const allCards = get.info("firexingzhen").getXingZhenCards();
                            const tricks = allCards.filter(card => get.type2(card) === "trick");
                            const basics = allCards.filter(card => get.type(card) === "basic");
                            /**  @type {Object.<string, Card[]>} */
                            const map = {};
                            const id = player.playerid;
                            if (!map[id]) map[id] = [];
                            const isPhase = _status.currentPhase === player;
                            const isTransformed = Boolean(player.storage.firexingzhen);
                            const bool = isPhase ? !isTransformed : isTransformed;
                            const extCards = bool ? tricks : basics;
                            map[id] = extCards;
                            return map;
                        };
                        event.set("toViewAs", eventChange());
                        await event.trigger("firexingzhenChange");
                    } else if (time === "firexingzhenChange") {
                        const step1 = async () => {
                            game.deleteFakeCards(player.getCards("s", card => card.gaintag && card.gaintag.includes("firexingzhen_tag")));
                            player.directgains(game.createFakeCards(trigger.toViewAs[player.playerid]), null, "firexingzhen_tag");
                        };
                        const step2 = async () => {
                            /** @type {Card[]} */
                            const allCards = get.info("firexingzhen").getXingZhenCards();
                            const cards = player.getCards("s", card => card.gaintag && card.gaintag.includes("firexingzhen_tag"));
                            for (const card of cards) {
                                card.style.border = '3px solid red';
                                card.style.boxShadow = '0 0 10px 5px red';
                                const id = card._cardid;
                                if (id) {
                                    const cardx = allCards.find(cardx => cardx.cardid == id);
                                    const owner = get.owner(cardx);
                                    if (owner) {
                                        const name = owner.name;
                                        player.addGaintag(card, name);
                                    }
                                }
                            }
                        };
                        await step1();
                        await step2();
                    }
                },
                sub: true,
                sourceSkill: "firexingzhen",
                "_priority": -500,
            },
        },
        "_priority": 0,
    },
    firehuitian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        skillInfo:'　　每轮游戏开始时，或每回合结束时，若有角色于本回进入过濒死状态，你须执行至多X个可执行项(整体三项为循环列表，每被选择一项移除一项)：1.对一名其他角色造成X点火焰伤害；2.摸一张牌回复X点体力；3.体力上限+X，并获得一个额外的回合。X：每轮游戏开始为1，每回合结束时本回合角色进入濒死状态的次数且至多为3。',
        async init(player, skill) {
            if (!player.storage.firehuitian_Button) player.storage.firehuitian_Button = {};
            player.storage.firehuitian_Button = { 0: true, 1: true, 2: true };
        },
        trigger: {
            global: ["roundStart", "phaseEnd"],
        },
        locked: false,
        filter(event, player, name) {
            if (name === "roundStart") {
                return true;
            } else {
                const evts = game.getGlobalHistory("everything", evt => {
                    return evt.name == "dying";
                });
                return evts.length > 0;
            }
        },
        async cost(event, trigger, player) {
            const getlinks = () => {
                let links = [];
                if (player.storage.firehuitian_Button[0]) links.push(0);
                if (player.storage.firehuitian_Button[1]) links.push(1);
                if (player.storage.firehuitian_Button[2]) links.push(2);
                return links;
            };
            const getchoicesNum = (type = true) => {
                const time = event.triggername;
                const links = getlinks();
                if (time === "roundStart") {
                    return Math.min(1, links.length);
                } else {
                    const evts = game.getGlobalHistory("everything", evt => {
                        return evt.name == "dying";
                    });
                    return type ? Math.min(links.length, evts.length, 3) : Math.min(evts.length, 3);
                }
            };
            const clearlinks = () => {
                if (getlinks().length == 0) {
                    player.storage.firehuitian_Button = { 0: true, 1: true, 2: true };
                }
                return player.storage.firehuitian_Button;
            };
            clearlinks();
            const prompt = setColor("〖回天〗：");
            const list = [
                setColor("〖选项一〗：对一名其他角色造成"+ get.cnNumber(getchoicesNum(false)) +"点火焰伤害。"),
                setColor("〖选项二〗：摸一张牌回复"+ get.cnNumber(getchoicesNum(false)) +"点体力。"),
                setColor("〖选项三〗：体力上限+"+ getchoicesNum(false) +"，并获得一个额外的回合。")
            ];
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", (button) => {
                if(button.link === 0) return player.storage.firehuitian_Button[0];
                if(button.link === 1) return player.storage.firehuitian_Button[1];
                if(button.link === 2) return player.storage.firehuitian_Button[2];
            }).set("selectButton", getchoicesNum()).set("ai", (button) => {
                const getValueLinks = () => {
                    const links = getlinks();
                    const bool = player.isDamaged() && player.hp <= Math.floor(player.maxHp / 2);
                    const valuelist = !bool? [2, 1, 0] : [1, 2, 0];
                    const getSortlinks = links.sort((a, b) => valuelist.indexOf(a) - valuelist.indexOf(b));
                    const getvalue = getSortlinks.slice(0, getchoicesNum());
                    return getvalue;
                };
                if(getValueLinks().includes(button.link)) return 1;
                else return 0;
            }).set("forced", true).forResult();
            if (chooseButton.bool) {
                const choices = chooseButton.links;
                const updatelinks = (choices) => {
                    if (choices.length) {
                        if (choices.includes(0)) player.storage.firehuitian_Button[0] = false;
                        if (choices.includes(1)) player.storage.firehuitian_Button[1] = false;
                        if (choices.includes(2)) player.storage.firehuitian_Button[2] = false;
                    }
                    return player.storage.firehuitian_Button;
                };
                updatelinks(choices);
                clearlinks();
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                    cost_data: {
                        num: getchoicesNum(false),
                        choices: choices,
                    },
                };
            }
        },
        async content(event, trigger, player) {
            const goonSortChoiced = async (choice,num) => {
                if([0, 1, 2].includes(choice)) {
                    switch(choice) {
                        case 0: 
                            const targets = game.players.filter(Boolean).filter(target => target !== player && target.isIn());
                            if (targets.length) {
                                const prompt = setColor("〖回天〗：请选择一名其他角色，对其造成"+ get.cnNumber(num) +"点火焰伤害。");
                                const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                                    return targets.includes(target);
                                }).set('ai', target => {
                                    return get.damageEffect(target, player, player, "fire") > 0;
                                }).forResult();
                                if(result.bool) {
                                    const target = result.targets[0];
                                    player.line(target);
                                    await target.damage(num, 'fire', "nocard", player);
                                }
                            }
                            break;
                        case 1: 
                            await player.draw();
                            await player.recover(num);
                            break;
                        case 2: 
                            await player.gainMaxHp(num);
                            player.insertPhase(event.name);
                            break;
                    }
                }
            };
            /** @type {number[]} */
            const {choices, num} = event.cost_data;
            if (choices && choices.length && num && num > 0) {
                for (let i = 0; i < choices.length; i++) {
                    const choice = choices[i];
                    await goonSortChoiced(choice,num);
                }
            }
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect:{
                target:function(card, player, target) {
                    if (get.tag(card, "damage")) {
                        if (!target.hasFriend()) return;
                        if (!target.getAliveBool()) return;
                        if (target.hp <= 1 && get.attitude(player, target) > 0) return;
                        return [1, 2];
                    }
                    if (get.tag(card, "recover") && _status.currentPhase == target && !target.needsToDiscard()) {
                        return [1, -2];
                    }
                },
            },
        },
        "_priority": 0,
    },
    firejuejin: {
        audio: "ext:银竹离火/audio/character/skill:2",
        skillInfo:'持恒技，限定技：<br>　　出牌阶段，若你的体力值上限不小于9点：你可弃置区域内所有牌并获得至多半数向上取整张基本牌，然后从场上、牌堆或弃牌堆中获得因〖星阵〗而使用过的牌名至多各一张，然后你于本回合反转〖星阵〗牌，使用基本牌无次数限制且每造成一点伤害扣减一点体力值上限。回合结束后，若于本回合杀死过一名其他角色，则选择失去〖星阵〗或〖回天〗，否则失去〖星阵〗与〖回天〗。',
        mark: true,
        marktext: "<font color= #FF2400>绝烬</font>",
        intro: {
            content: "limited",
            name: "<font color= #FF2400>绝烬·限定技</font>",
        },
        async init(player, skill) {
            if (!player.storage.firehuitian) player.storage.firehuitian = false;
        },
        enable: "phaseUse",
        unique:true,
        persevereSkill: true,
        limited: true,
        skillAnimation: true,
        animationColor: "fire",
        filter(event, player) {
            return player.maxHp >= 9 && !player.storage.firehuitian;
        },
        async content(event, trigger, player) {
            const step1 = async () => {
                const cards = player.getCards("hej").filter(card => {
                    return !card.gaintag || !card.gaintag.includes("firexingzhen_tag");
                });
                await player.discard(player.getCards("hej"));
                if (cards.length) {
                    const num = Math.ceil(cards.length / 2);
                    if (num > 0) await player.specifyCards("basic",num);
                }
                /** @type {VCard[]} */
                const usedCards = player.storage.firexingzhen_used || [];
                const getCards = [];
                const addedCards = new Set();
                /** @type {Card[]} */
                const allPilesCards = player.getCardsform_new(['allPile', 'hej']);
                for (const card of allPilesCards) {
                    const name = get.name(card);
                    const nature = get.nature(card);
                    const cardKey = `${name}_${nature}`;
                    if (addedCards.has(cardKey)) continue;
                    for (const Vcard of usedCards) {
                        const Vname = get.name(Vcard);
                        const Vnature = get.nature(Vcard);
                        if (Vname === name && Vnature === nature) {
                            getCards.push(card);
                            addedCards.add(cardKey);
                            break;
                        }
                    }
                }
                if (getCards.length) {
                    await player.gain(getCards, "gain2");
                }
            };
            await step1();
            const step2 = async () => {
                await player.addTempSkill("firejuejin_useBasic", { player: "phaseEnd" });
                await player.addSkill("firejuejin_button");
            };
            await step2();
            player.storage.firehuitian = true;
            player.awakenSkill(event.name);
        },
        ai:{
            order: 15,
            threaten:1.5,
            result: {
                player: function (player, target) {
                    return 1;
                },
            },
        },
        subSkill: {
            useBasic: {
                mod: {
                    cardUsable: function (card, player, num) {
                        if (!card || get.type(card) !== "basic") return;
                        return Infinity;
                    },
                },
                async init(player, skill) {
                    if (!player.storage.firexingzhen) player.storage.firexingzhen = false;
                    player.storage.firexingzhen = true;
                },
                async onremove(player, skill) {
                    player.storage.firexingzhen = false;
                },
                trigger: {
                    player: "phaseEnd",
                    source: "damageSource",
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player, name) {
                    if (name === "phaseEnd") return true;
                    const card = event.card;
                    const type = get.type(card);
                    return type && type === "basic" && event.num && event.num > 0 && event.source;
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if (time === "phaseEnd") {
                        player.storage.firexingzhen = false;
                        await player.removeSkill("firejuejin_useBasic");
                    } else {
                        await player.loseMaxHp(trigger.num);
                    }
                },
                sub: true,
                sourceSkill: "firejuejin",
                "_priority": -350,
            },
            button: { 
                trigger: {
                    global: "phaseAfter",
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player) {
                    return player.hasSkill("firexingzhen", null, null, false) || player.hasSkill("firehuitian", null, null, false);
                },
                async content(event, trigger, player) {
                    const evts = game.getGlobalHistory("everything", evt => {
                        if(evt.name == "die") {
                            const target = evt.player;
                            const source = evt.source;
                            return source && source === player && target !== player;
                        }
                        return false;
                    });
                    if (evts.length > 0) {
                        const list = [
                            setColor("〖选项一〗：失去〖星阵〗。"),
                            setColor("〖选项二〗：失去〖回天〗。"),
                        ];
                        const chooseButton = await player.chooseButton([setColor("〖绝烬〗") ,
                            [list.map((item, i) => {return [i, item];}),"textbutton",],
                        ]).set("filterButton", (button) => {
                            if (button.link === 0) {
                                return player.hasSkill("firexingzhen", null, null, false);
                            } else if (button.link === 1) {
                                return player.hasSkill("firehuitian", null, null, false);
                            }
                        }).set("selectButton", 1).set("ai", (button) => {
                            const getlinks = () => {
                                let links = [];
                                if (player.hasSkill("firexingzhen", null, null, false)) links.push(0);
                                if (player.hasSkill("firehuitian", null, null, false)) links.push(1);
                                return links;
                            };
                            const getValueLink = () => {
                                const links = getlinks();
                                const targets = game.players.filter(Boolean).filter(target => target !== player);
                                if(links.length === 0) return -1;
                                if(links.length === 1) return links[0];
                                if(targets.length > 2) return 1;
                                return 0;
                            };
                            if (getValueLink() === -1) return false;
                            return button.link === getValueLink();
                        }).set('forced', true).forResult();
                        if (chooseButton.bool) {
                            const choices = chooseButton.links;
                            if(choices.includes(0)) await player.removeSkill("firexingzhen");
                            if(choices.includes(1)) await player.removeSkill("firehuitian");
                        }
                    } else {
                        await player.removeSkill("firexingzhen");
                        await player.removeSkill("firehuitian");
                    }
                    await player.removeSkill("firejuejin_button");
                },
                sub: true,
                sourceSkill: "firejuejin",
                "_priority": -250,
            },
        },
        "_priority": 0,
    },
    //神庞统
    TAFxuanyu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #EE9A00>玄羽</font>",
        intro:{
            mark:function (dialog, storage, player) {
                const lists = player.storage['TAFxuanyu']?.characters || [];
                if(lists.length === 0) return "无〖玄羽〗牌！";
                if (player.isUnderControl(true)) {
                    dialog.addSmall([lists, (item, type, position, noclick, node) => get.info('TAFxuanyu').$createButton(item, player, "character", position, noclick, node)]);
                } else {
                    dialog.addText("共有" + get.cnNumber(lists.length) + "张〖玄羽〗牌！");
                }
            },
            markcount:function (storage, player) {
                const lists = player.storage['TAFxuanyu']?.characters || [];
                return lists.length;
            },
            onunmark: true,
            name: "<font color= #EE9A00>玄羽</font>",
        },
        async init(player, skill) {
            const map = get.info('TAFxuanyu').getCharacterMap(player);
            if(!player.storage['TAFxuanyuMap']) player.storage['TAFxuanyuMap'] = map;
            console.log('玄羽牌总映射表：', player.storage['TAFxuanyuMap']);
            if(!player.storage['TAFxuanyu']) player.storage['TAFxuanyu'] = {
                characters: [],//玄羽牌列表。
                allSkills:[],//总技能列表
                usedSkills: [],//已选择过的技能。
                choosed: [],//AI决策
            };
            if (game.phaseNumber > 0 || game.roundNumber > 0) {//中途切换角色加入神庞统
                player.logSkill(skill);
                await get.info('TAFxuanyu').enterGame(player);
            };
        },
        async onremove(player, skill) {
            delete player.storage['TAFxuanyu'];
            delete player.storage['TAFxuanyuMap'];
            player.unmarkSkill('TAFxuanyu');
        },
        mod:{
            maxHandcard:function(player, num) {
                return num + player.countSkills().length;
            },
        },
        trigger:{
            player:["enterGame"],
            global:["phaseBefore", "roundStart", "dying"],
        },
        locked:true,
        forced:true,
        filter(event, player, name) {
            if(name == "enterGame" || name == "phaseBefore") {
                if(event.name != "phase") return false;
                if(game.phaseNumber !== 0) return false;
                if(!player.storage['TAFxuanyu']) return false;
                const lists = player.storage['TAFxuanyu']?.characters || [];
                return lists.length === 0;
            } else {
                const map = player.storage['TAFxuanyu'];
                if(!map || typeof map !== 'object') return false;
                if(!('characters' in map)) return false;
                if(!('allSkills' in map)) return false;
                /**@type {string[]} */
                const lists = player.storage['TAFxuanyu'].characters;
                if(lists.length === 0) return false;
                const hasSkills = player.getSkills(null, false, false).filter(skill => map.allSkills.includes(skill));
                return hasSkills.length < 4;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name == 'enterGame' ||  name == 'phaseBefore') {
                await get.info('TAFxuanyu').enterGame(player);
            } else {
                await get.info('TAFxuanyu').chooseXuanYu(player);
            }
        },
        /**
         * @param {Player} player 
         */
        async enterGame(player) {
            if(!player || get.itemtype(player) !== "player") return;
            const map = player.storage['TAFxuanyuMap'];
            if(!map || typeof map !== "object") return;
            const map2 = player.storage['TAFxuanyu'];
            if(!map2 || typeof map2 !== "object") return;
            if(!('characters' in map2)) return;
            if(!('allSkills' in map2)) return;
            const enterGamelists = game.players.map(player => player.name).filter(n => typeof n === "string");
            for(const group in player.storage['TAFxuanyuMap']) {
                const names = player.storage['TAFxuanyuMap'][group].filter(n => !enterGamelists.includes(n));
                if(names.length === 0) continue;
                const name = extFunction.randomGet(names);
                player.storage['TAFxuanyu'].characters.push(name);
            }
            /**@type {string[]} */
            const lists = player.storage['TAFxuanyu'].characters;
            const getAllSkills = () =>{
                const result = [];
                for(const name of lists) {
                    const skills = get.character(name).skills.filter(skill => {
                        return get.info('TAFxuanyu').filterSkills(skill, player);
                    });
                    result.push(...skills);
                }
                return [...new Set(result)];
            };
            player.storage['TAFxuanyu'].allSkills = getAllSkills();
            if(lists.length > 0) {
                const prompt1 = setColor("从游戏外获得了");
                const prompt2 = setColor("张〖玄羽〗牌置于武将牌上。");
                game.log(player, prompt1, lists.length, prompt2);
            }
            player.markSkill('TAFxuanyu');
            return player.storage['TAFxuanyu'];
        },
        /**
         * @param {Player} player 
         */
        async chooseXuanYu(player) {
            if(!player || get.itemtype(player) !== "player") return;
            const map = player.storage['TAFxuanyuMap'];
            if(!map || typeof map !== "object") return;
            const map2 = player.storage['TAFxuanyu'];
            if(!map2 || typeof map2 !== "object") return;
            if(!('characters' in map2)) return;
            if(!('allSkills' in map2)) return;
            /**@type {string[]} */
            const lists = map2.characters;
            if(lists.length === 0) return;
            const hasSkills = player.getSkills(null, false, false).filter(skill => map2.allSkills.includes(skill));
            if(hasSkills.length >= 4) return;
            while(true) {
                const funcAI = () => {
                    const copyLists = lists.slice();
                    /**@type {string[]} */
                    const choosed = player.storage['TAFxuanyu'].choosed;//AI决策
                    if (choosed.length) {
                        const namex = copyLists.find(str => choosed.includes(str));
                        if(namex && typeof namex === 'string') return namex;
                    }
                    const sortEd = copyLists.sort((a,b) =>{
                        const aSkills = get.character(a).skills.filter(skill => {
                            if(!get.info('TAFxuanyu').filterSkills(skill, player)) return false;
                            return !player.storage['TAFxuanyu'].usedSkills.includes(skill);
                        });
                        const bSkills = get.character(b).skills.filter(skill => {
                            if(!get.info('TAFxuanyu').filterSkills(skill, player)) return false;
                            return !player.storage['TAFxuanyu'].usedSkills.includes(skill);
                        });
                        const aviewAs = aSkills.filter(skill => extGame.checkSkillHasType(skill, 'viewAs', player)).length;
                        const bviewAs = bSkills.filter(skill => extGame.checkSkillHasType(skill, 'viewAs', player)).length;
                        if(aviewAs !== bviewAs) {
                            return bviewAs - aviewAs;
                        } else {
                            const aEffect = aSkills.filter(skill => extGame.checkSkillHasType(skill, 'effect', player)).length;
                            const bEffect = bSkills.filter(skill => extGame.checkSkillHasType(skill, 'effect', player)).length;
                            if(aEffect != bEffect) {
                                return bEffect - aEffect;
                            } else {
                                return bSkills.length - aSkills.length;
                            }
                        }
                    });
                    return sortEd[0]
                };
                const valueName = funcAI();
                const prompt = setColor("〖玄羽〗：请选择一张玄羽牌。");
                const chooseButton = await player.chooseButton([prompt,
                    [
                        lists,
                        function (item, type, position, noclick, node) {
                            return get.info('TAFxuanyu').$createButton(item, player, "character", position, noclick, node);
                        },
                    ],
                    [1, 1],
                ]).set("selectButton", 1).set("ai", (button) => {
                    return button.link === valueName;
                }).forResult();
                if (chooseButton.bool) {
                    const name = chooseButton.links[0];
                    const skills = get.character(name).skills.filter(skill => {
                        if(!get.info('TAFxuanyu').filterSkills(skill, player)) return false;
                        return !player.storage['TAFxuanyu'].usedSkills.includes(skill);
                    });
                    const numberskills = [], typeskills = [], viewAsSkills = [];
                    for(const skill of skills) {
                        if(extGame.checkSkillHasType(skill, 'number', player)){
                            numberskills.push(skill);
                        }
                        const categories = get.skillCategoriesOf(skill, player);
                        if(categories.length) {
                            typeskills.push(skill);
                        }
                        if(extGame.checkSkillHasType(skill, 'viewAs', player)){
                            viewAsSkills.push(skill);
                        }
                    }
                    const numberfanyi = numberskills.map(i => get.translation(i)).join("、") || "无";
                    const typefanyi = typeskills.map(i => get.translation(i)).join("、") || "无";
                    const viewAsfanyi = viewAsSkills.map(i => get.translation(i)).join("、") || "无";
                    const prompt2 = setColor("〖玄羽〗：请选择一个特定分类，然后选择获得其中一个技能：");
                    const typeList = [
                        setColor("〖数字〗：") + numberfanyi,
                        setColor("〖标签〗：") + typefanyi,
                        setColor("〖转化〗：") + viewAsfanyi,
                    ];
                    const funcAI2 = () =>{
                        if(viewAsSkills.length) {
                            return 2;
                        } else {
                            if(typeskills.length && typeskills.some(skill => extGame.checkSkillHasType(skill, 'effect', player))) {
                                return 1;
                            } else if(numberskills.length && numberskills.some(skill => extGame.checkSkillHasType(skill, 'effect', player))) {
                                return 0;
                            } else if(numberskills.length) {
                                return 0;
                            } else if(typeskills.length) {
                                return 1;
                            }
                        }
                    };
                    const valueChoice = funcAI2();
                    const chooseButton2 = await player.chooseButton([prompt2,
                        [typeList.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", (button) => {
                        if (button.link === 0) {
                            return numberskills.length > 0;
                        } else if (button.link === 1) {
                            return typeskills.length > 0;
                        } else if (button.link === 2) {
                            return viewAsSkills.length > 0;
                        }
                    }).set("selectButton", 1).set("ai", (button) => {
                        return button.link === valueChoice;
                    }).forResult();
                    if (chooseButton2.bool) {
                        const choices = chooseButton2.links;
                        const prompt3 = setColor("〖玄羽〗：请选择获得其中一个技能：");
                        const skillList = [];
                        if (choices.includes(0)) {
                            skillList.push(...numberskills);
                        } else if (choices.includes(1)) {
                            skillList.push(...typeskills);
                        } else if (choices.includes(2)) {
                            skillList.push(...viewAsSkills);
                        }
                        if(skillList.length) {
                            const chooseList = skillList.concat(['cancel2']);
                            const result = await player.chooseControl(chooseList).set('prompt', prompt3).set ("ai", control => {
                                return skillList.randomGet();
                            }).forResult();
                            if(result.control !== 'cancel2'){
                                await player.addSkill(result.control);
                                game.log(player, "获得了技能", '#g【' +  get.translation(result.control) + '】');
                                player.storage['TAFxuanyu'].usedSkills.push(result.control);
                                const updateMarks = async () => {
                                    /**@type {string[]} */
                                    const lists = player.storage['TAFxuanyu'].characters;
                                    const removeList = [];
                                    for(const name of lists) {
                                        const skills = get.character(name).skills.filter(skill => {
                                            if(!get.info('TAFxuanyu').filterSkills(skill, player)) return false;
                                            return !player.storage['TAFxuanyu'].usedSkills.includes(skill);
                                        });
                                        if(!skills.length) {
                                            removeList.push(name);
                                        }
                                    }
                                    player.storage['TAFxuanyu'].choosed = [name];//AI决策
                                    if(removeList.length) {
                                        if(removeList.includes(name)) player.storage['TAFxuanyu'].choosed = [];
                                        player.storage['TAFxuanyu'].characters = lists.filter(i => !removeList.includes(i));
                                        const logP = setColor('移除了'+ get.cnNumber(removeList.length) +'张〖玄羽〗牌。');
                                        game.log(player, logP);
                                        player.markSkill('TAFxuanyu');
                                    }
                                    if(player.storage['TAFxuanyu'].characters.length === 0) {
                                        player.unmarkSkill('TAFxuanyu');
                                        const logP = setColor('的〖玄羽〗牌，已经使用完。');
                                        game.log(player, logP);
                                    }
                                };
                                await updateMarks();
                                break;
                            }
                        }
                    }
                }
            }
        },
        /**
         * @example
         * get.info('TAFxuanyu').getCharacterMap(game.me);
         */
        getCharacterMap(player) {
            const filterPacks = [
                'standard','shenhua',
                'old','sixiang','diy', 'key','collab',
                'yzlhExtOne', 'yzlhExtTwo',
            ];
            const groupMap = { wei:[], shu:[], wu:[], qun:[], jin:[], western:[], shen:[], devil:[] };
            const result = extGet.packsCharacter(false, (pack, name, character) => {
                if(filterPacks.includes(pack)) return false;
                const names = extGet.playerRealNames(name);
                if(names.some(n => n.includes("庞统"))) return false;
                const group = character.group;
                if(!group || typeof group !== "string") return false;
                if(!groupMap[group]) groupMap[group] = [];
                const skills = character.skills;
                if(!skills || !Array.isArray(skills) || skills.length === 0) return false;
                if(skills.some(skill => get.info('TAFxuanyu').filterSkills(skill, player))){
                    groupMap[group].push(name);
                    return true;
                }
                return false;
            });
            return groupMap;
        },
        filterSkills(skill, player) {
            if(!extGame.yzlhFilterSkills(skill, player)) return false;
            const bannedTypes = ["主公技","限定技","觉醒技","隐匿技","势力技","使命技","阵法技","主将技","副将技","君主技","Charlotte","威主技"];
            const categories = get.skillCategoriesOf(skill, player);
            if(categories.some(c => bannedTypes.includes(c))) return false;
            if(categories.length) return true;//1.含有标签
            if(extGame.checkSkillHasType(skill, 'viewAs', player)) return true;//2.转化类技能
            if(extGame.checkSkillHasType(skill, 'number', player)) return true;//3.技能翻译含有数字的技能
            return false;
        },
        $createButton(item, player, type = "character", position, noclick, node) {
            node = ui.create.buttonPresets.character(item, type, position, noclick);
            const info = lib.character[item] || get.character(item);
            const getSkills = () => {
                return info.skills.filter(skill => {
                    if(!get.info('TAFxuanyu').filterSkills(skill, player)) return false;
                    return !player.storage['TAFxuanyu'].usedSkills.includes(skill);
                });
            };
            const skills = getSkills();
            if (skills.length) {
                const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
                const skillnode = ui.create.caption(`<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`, node);
                skillnode.style.left = "2px";
                skillnode.style.bottom = "2px";
            }
            node._customintro = function (uiintro, evt) {
                const character = node.link,
                    characterInfo = get.character(node.link);
                let capt = get.translation(character);
                if (characterInfo) {
                    capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                    let charactergroup;
                    const charactergroups = get.is.double(character, true);
                    if (charactergroups) {
                        charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                    } else {
                        charactergroup = get.translation(characterInfo.group);
                    }
                    capt += `&nbsp;&nbsp;${charactergroup}`;
                }
                uiintro.add(capt);

                if (lib.characterTitle[node.link]) {
                    uiintro.addText(get.colorspan(lib.characterTitle[node.link]));
                }
                for (let i = 0; i < skills.length; i++) {
                    if (lib.translate[skills[i] + "_info"]) {
                        let translation = lib.translate[skills[i] + "_ab"] || get.translation(skills[i]).slice(0, 2);
                        if (lib.skill[skills[i]] && lib.skill[skills[i]].nobracket) {
                            uiintro.add('<div><div class="skilln">' + get.translation(skills[i]) + "</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                        } else {
                            uiintro.add('<div><div class="skill">【' + translation + "】</div><div>" + get.skillInfoTranslation(skills[i]) + "</div></div>");
                        }
                        if (lib.translate[skills[i] + "_append"]) {
                            uiintro._place_text = uiintro.add('<div class="text">' + lib.translate[skills[i] + "_append"] + "</div>");
                        }
                    }
                }
            };
            return node;
        },
        "_priority": Infinity,
    },
    TAFfenshen: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        onremove: true,
        zhuanhuanji: true,
        intro: {
            content: function(storage, player) {
                const bool = player.storage.TAFfenshen;
                if (!bool) {
                    return setColor("阳：你失去一点体力，目标角色重铸一张基本牌，然后令此牌额外结算一次。");
                } else {
                    return setColor("阴：你失去一点体力上限，与目标角色各摸一张牌，然后令此牌无法响应。");
                }
            }
        },
        trigger:{
            player:["useCardToPlayer"],
        },
        locked:true,
        async init(player, skill) {
            if(!player.storage.TAFfenshen) player.storage.TAFfenshen = false;
        },
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const targets = event.targets;
            if(!targets || targets.length !== 1 || targets.includes(player)) return false;
            return get.type(card) === "basic" || get.type(card) === "trick";
        },
        async cost(event, trigger, player) {
            const target = trigger.targets[0];
            const bool = player.storage.TAFfenshen;
            let prompt = setColor("〖焚身〗：");
            if(!bool) {
                prompt += "是否选择失去一点体力，" + get.translation(target) + "重铸一张基本牌，然后令" + get.translation(trigger.card) + "额外结算一次？";
            } else {
                prompt += "是否选择失去一点体力上限，与" + get.translation(target) + "各摸一张牌，然后令" + get.translation(trigger.card) + "无法响应？";
            }
            const result = await player.chooseBool(prompt).set('ai', function() {
                const effect = get.effect(target, trigger.card, player, player);
                if(effect <= 0) return false;
                const skills = player.countSkills();
                if(!bool) {
                    if(player.getAliveBool(1,true)) return true;
                    if(!player.hasSkill('TAFyuhuo')) return false;
                    const cards = extGet.specifyCards("fireDamage");
                    if(cards.length) return true;
                    const skills = player.countSkills();
                    if(skills.length) return true;
                    return false;
                } else {
                    if(!player.hasSkill('TAFyuhuo')) return false;
                    const cards = extGet.specifyCards("fireDamage");
                    if(cards.length) return true;
                    const skills = player.countSkills();
                    if(skills.length) return true;
                    return false;
                }
            }).forResult();
            if (result.bool) {
                event.result = {
                    bool: true,
                    targets: [target],
                };
            }
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = trigger.targets[0];
            const bool = player.storage.TAFfenshen;
            if(!bool) {
                await player.loseHp();
                const basicCards = target.getCards("h").filter(card => target.canRecast(card) && get.type(card) === "basic");
                if(basicCards.length) {
                    const prompt = setColor("〖焚身〗：请选择一张基本牌重铸。");
                    const sorted = basicCards.sort((a,b) => get.value(a,target) - get.value(b,target));
                    const result = await target.chooseCard(prompt, 'h', 1, (card) => {
                        return basicCards.includes(card);
                    }).set('ai', (card) => {
                        return sorted[0] === card;
                    }).set("forced", true).forResult();
                    if (result.bool) {
                        const card = result.cards[0];
                        await target.recast(card);
                    }
                }
                trigger.getParent().effectCount ++;
                game.log(player, '使用的', trigger.card, "额外结算一次！");
            } else {
                await player.loseMaxHp();
                await player.draw();
                await target.draw();
                trigger.getParent().directHit.addArray(game.filterPlayer());
                game.log(player, '使用的', trigger.card, "不可被响应！");
            }
            player.changeZhuanhuanji(event.name);
        },
        ai:{
            threaten: 3,
        },
        "_priority": 0,
    },
    TAFyuhuo: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["dieBegin"],
        },
        locked:true,
        async init(player, skill) {
            if(!player.storage.TAFyuhuo) player.storage.TAFyuhuo = player.maxHp;
        },
        filter(event, player, name) {
            const cards = extGet.specifyCards("fireDamage");
            if(cards.length) return true;
            const skills = player.countSkills();
            if(skills.length) return true;
            return false;
        },
        async cost(event, trigger, player) {
            const list = [
                setColor("〖选项一〗：移除武将牌上的一个技能。"),
                setColor("〖选项二〗：将牌堆或弃牌堆中的一张火属性伤害牌移除游戏。"),
            ];
            const prompt = setColor("〖浴火〗：请选择一项执行之！")
            const funcAI = () => {
                if (extGet.specifyCards("fireDamage").length) {
                    return 1;
                } else {
                    return 0;
                }
            };
            const valueChoice = funcAI();
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", (button) => {
                if (button.link === 0) {
                    return player.countSkills().length > 0;
                } else if (button.link === 1) {
                    return extGet.specifyCards("fireDamage").length > 0;
                }
            }).set("selectButton", 1).set("ai", (button) => {
                return button.link === valueChoice;
            }).set("forced", true).forResult();
            if (chooseButton.bool) {
                event.result = {
                    bool: true,
                    cost_data: chooseButton.links,
                };
            }
        },
        async content(event, trigger, player) {
            const choices = event.cost_data;
            if(choices && Array.isArray(choices) && choices.length){
                if (choices.includes(0)) {
                    /**@type {string[]} */
                    const lists = player.countSkills();
                    const funcAI = () => {
                        if(lists.includes('TAFxuanyu')) {
                            const map = player.storage['TAFxuanyu'];
                            if(map && typeof map === 'object' && ('characters' in map)) {
                                if(map.characters.length === 0) return 'TAFxuanyu';
                            }
                        }
                        /**@type {string[]} */
                        const viewAs = player.countSkills('viewAs');
                        /**@type {string[]} */
                        const effects = player.countSkills('effect');
                        const otherSkills = lists.filter(skill => {
                            if(viewAs.includes(skill)) return false;
                            if(effects.includes(skill)) return false;
                            if(skill === 'TAFyuhuo') return false;
                            if(skill === 'TAFxuanyu') return false;
                            if(skill === 'TAFfenshen') return false;
                            return true;
                        });
                        if(otherSkills.length) return extFunction.randomGet(otherSkills);
                        if(lists.includes('TAFfenshen')) return 'TAFfenshen';
                        if(lists.includes('TAFxuanyu')) return 'TAFxuanyu';
                        return extFunction.randomGet(lists);
                    };
                    const valueSkill = funcAI();
                    const prompt = setColor("〖浴火〗：请选择失去其中一个技能。");
                    const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", () => {
                        return valueSkill;
                    }).set("forced", true).forResult();
                    const skill = result.control;
                    await player.removeSkill(skill);
                    game.log(player, "移除了技能", '#g【' +  get.translation(skill) + '】');
                } else if (choices.includes(1)) {
                    const cards = extGet.specifyCards("fireDamage",true);
                    game.cardsGotoSpecial(cards);
                    game.log(player, "将", cards, "移出游戏");
                }
                trigger.cancel();
                let num = player.storage.TAFyuhuo;
                if(!num || typeof num !== 'number' || num <= 0) num = 2;
                player.maxHp = num;
                player.update();
                await player.recoverTo(1);
            }
        },
        ai:{
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if(att > 2) return 0.5;
                return player.countSkills().length;
            },
        },
        group:["TAFyuhuo_maxHp"],
        subSkill: {
            maxHp: {
                trigger: {
                    global: ["changeHp","gainMaxHpAfter","loseMaxHpAfter","equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async init(player, skill) {
                    if(!player.storage.TAFyuhuo) player.storage.TAFyuhuo = player.maxHp;
                },
                filter(event, player, name) {
                    return player.storage.TAFyuhuo < player.maxHp;
                },
                async content(event, trigger, player) {
                    const num = player.storage.TAFyuhuo;
                    if(player.maxHp > num) {
                        player.storage.TAFyuhuo = player.maxHp;
                    }
                },
                sub: true,
                sourceSkill: "TAFyuhuo",
                "_priority": -350,
            },
        },
        "_priority": 0,
    },
    //神孙权
    watercangming: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            maxHandcard: function (player, num) {
                const cards = player.getExpansions("watercangming_mark") || [];
                const addNum = Math.min(cards.length, 5);
                return num + addNum;
            },
        },
        trigger: {
            global: ["cardsDiscardAfter"],
        },
        locked: false,
        /**  @param {GameEvent} event */
        isUseOrRespond(event) {
            if (event.name !== "cardsDiscard") return false;
            const evtx = event.getParent();
            if (evtx.name !== "orderingDiscard") return false;
            const evt2 = evtx.relatedEvent || evtx.getParent();
            return ["useCard", "respond"].includes(evt2.name);
        },
        /**  @param {GameEvent} event */
        getCards(event) {
            const cards = [];
            const bool = get.info("watercangming").isUseOrRespond(event);
            if (!bool) return cards;
            const evtx = event.getParent();
            /** @type {GameEvent} */
            const evt2 = evtx.relatedEvent || evtx.getParent();
            const card = evt2.card, Scards = evt2.cards, target = evt2.player;
            if(!card || !Scards || Scards.length === 0 || !target) return cards;
            const updateCards = () => {
                const bool = card.waterchouxi;
                if (bool) {
                    const index = Scards.findIndex(c => get.name(c) === get.name(card));
                    if (index !== -1) {
                        const newCards = Scards.slice();
                        newCards.splice(index, 1);
                        return newCards;
                    }
                    return Scards;
                } else {
                    return Scards;
                }
            };//避免利用筹汐技能进行嵌套回收刚使用过的牌。
            const getCards = updateCards();
            for (const c of getCards) {
                const bool1 = get.type(c) === "basic" || get.type(c) === "trick";
                const bool2 = get.position(c) === "d";
                const name = get.name(c), nature = get.nature(c);
                /** @type {Card[]} */
                const cangmingCards = get.info("watercangming_mark").getCangMingCards();
                if (bool1 && bool2 && !cangmingCards.some(cardx => get.name(cardx) === name && get.nature(cardx) === nature)) cards.push(c);
            }
            return cards;
        },
        filter(event, player, name) {
            return get.info("watercangming").getCards(event).length > 0;
        },
        async cost(event, trigger, player) {
            /** @type {Card[]} */
            const cards = get.info("watercangming").getCards(trigger);
            const target = trigger.getParent()?.relatedEvent?.player || trigger.getParent()?.getParent()?.player;
            const text = target === player ? "「你」" : "「" + get.translation(target) + "」";
            const prompt = setColor("〖沧溟〗：是否选择将其中一张牌置于" + text + "武将牌上的〖溟〗中？");
            const result = await player.chooseCardButton(cards, prompt).set('ai', (button) => {
                /**@type {Card} */
                const card = button.link;
                const type = get.type(card);
                const att = get.attitude(player, target);
                const valuableCards = {
                    basic: ["tao", "jiu", 'TAF_leishan','TAF_huoshan','TAF_bingshan'],
                    trick: ["wuzhong", "shunshou", "guohe", "wuxie", "caochuan"]
                };
                if(valuableCards[type]?.includes(get.name(card,player))) return 1;
                if(type === "trick" && get.tag(card, "damage") && get.tag(card, "damage") >=1) return 1;
                const valueCards = cards.sort((a, b) => get.value(b, player) - get.value(a, player)).slice(0, 1);
                if(att >= 2 && get.type(valueCards[0]) === "trick") {
                    if(valueCards.includes(card)) return 1;
                }
                if(att < 2 && get.type(valueCards[0]) === "basic") {
                    if(valueCards.includes(card)) return 1;
                }
                return 0;
            }).forResult();
            if (result.bool) {
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                    cost_data: {
                        target: target,
                        cards: result.links
                    },
                };
            }
        },
        async content(event, trigger, player) {
            const {target, cards} = event.cost_data;
            if (target && cards && cards.length > 0) {
                if(!target.hasSkill("watercangming_mark")) target.addSkill("watercangming_mark");
                await target.addToExpansion(cards, 'giveAuto', player).set('gaintag',['watercangming_mark']);
                const numX =  player.getHandcardLimit();
                const cardsX = player.getCards("h").filter(card => {
                    return !card.gaintag || !card.gaintag.includes("watercangming_mark");
                });
                if(numX > cardsX.length) await player.draw();
            }
        },
        subSkill: {
            mark: {
                mark: true,
                marktext: "<font color= #48D1CC>溟</font>",
                intro: {
                    content: "expansion",
                    markcount: "expansion",
                    name: "<font color= #48D1CC>沧溟</font>",
                },
                getCangMingCards() {
                    const players = game.players.filter(Boolean);
                    const cangmingCards = [];
                    for (const player of players) {
                        const cards = player.getExpansions("watercangming_mark");
                        cangmingCards.push(...cards);
                    }
                    return cangmingCards;
                },
                async init(player, skill) {

                },
                async onremove(player, skill) {
                    const cards = player.getExpansions(skill);
                    if (cards.length) player.loseToDiscardpile(cards);
                    player.unmarkSkill(skill);
                },
                trigger: {
                    player: ["dieBegin"],
                },
                forceDie: true,
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player) {
                    return true;
                },
                async content(event, trigger, player) {
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(Boolean);
                    const cangMingPlayers = allPlayers.filter(o => {
                        const bool = o.hasSkill("watercangming", null, null, false) || o.hasSkill("waterjichao", null, null, false);
                        return bool && o !== player;
                    });
                    if(!cangMingPlayers || cangMingPlayers.length === 0) {
                        const hasThisSkill = allPlayers.filter(o => o.hasSkill("watercangming_mark", null, null, false));
                        for(const p of hasThisSkill) {
                            await p.removeSkill("watercangming_mark");
                        }
                    } else {
                        await player.removeSkill("watercangming_mark");
                    }
                },
                sub: true,
                sourceSkill: "watercangming",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    waterchouxi: {
        audio: "ext:银竹离火/audio/character/skill:3",
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player){
                const bool = player.storage.waterchouxi;
                if(!bool) {
                    return '阳：你可将一张基本牌与一张锦囊〖溟〗当作此锦囊牌使用或打出(无距离限制)，然后此〖溟〗来源摸一张牌。';
                } else {
                    return '阴：你可将一张非基本牌与一张基本〖溟〗当作此基本牌使用或打出(无次数限制)，然后此〖溟〗来源弃一张牌。';
                }
            },
        },
        mod: {
            targetInRange: function(card, player, target) {
                const bool = player.storage.waterchouxi;
                if (card.waterchouxi && !bool) return true;
            },
            cardUsable: function (card, player, num) {
                const bool = player.storage.waterchouxi;
                if (card.waterchouxi && bool) return Infinity;
            },
        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        async init(player, skill) {
            if (!player.storage.waterchouxi) player.storage.waterchouxi = false;
            if (!player.storage.waterchouxi_used) player.storage.waterchouxi_used = [];
            player.storage.waterchouxi_used = [];
        },
        async onremove(player, skill) {

        },
        disSkillAfter: (skill, player) => {
            const cards = player.getCards("s", card => card.hasGaintag("watercangming_mark"));
            game.deleteFakeCards(cards);
        },
        async hooksCheckBegin(event, player, skill) {
            player.updateChouXiCards();
        },
        async hooksCheckEnd(event, player, skill) {
            player.updateChouXiCards(false);
        },
        /**  @param {Player} player  */
        getChouXiCards(player, type = "viewAs") {
            const players = game.players.filter(Boolean);
            const cangmingCards = [], viewAs = [], sCards = [];
            const usedCards = player.storage.waterchouxi_used || [];
            for (const player of players) {
                const cards = player.getExpansions("watercangming_mark");
                cangmingCards.push(...cards);
            }
            if(!cangmingCards || cangmingCards.length === 0) return [];
            const allCards = player.getCards("hes");
            const tagCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
            const cards = allCards.filter(card => !tagCards.includes(card));
            if(!cards || cards.length === 0) return [];
            const bool = player.storage.waterchouxi;
            if(!bool) {//阳
                const basicCards = cards.filter(card => get.type(card) === "basic");
                const trickCards = cangmingCards.filter(card => get.type(card) === "trick");
                for(const c of trickCards) {
                    const name = get.name(c,player), nature = get.nature(c,player);
                    const Vcard = { name: name, nature: nature, isCard: true, waterchouxi: true};
                    if(!usedCards.some(cardx => get.name(cardx,player) === name && get.nature(cardx,player) === nature)) {
                        viewAs.push(Vcard);
                        sCards.push(c);
                    }
                }
                return type === "viewAs" ? (basicCards.length > 0 ? viewAs : []) : (basicCards.length > 0 ? sCards : []);
            } else {//阴
                const otherCards = cards.filter(card => get.type(card) !== "basic");
                const basicCards = cangmingCards.filter(card => get.type(card) === "basic");
                for(const c of basicCards) {
                    const name = get.name(c,player), nature = get.nature(c,player);
                    const Vcard = { name: name, nature: nature, isCard: true, waterchouxi: true};
                    if(!usedCards.some(cardx => get.name(cardx,player) === name && get.nature(cardx,player) === nature)) {
                        viewAs.push(Vcard);
                        sCards.push(c);
                    }
                }
                return type === "viewAs" ? (otherCards.length > 0 ? viewAs : []) : (otherCards.length > 0 ? sCards : []);
            }
        },
        filter(event, player, name) {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /** @type {VCard[]} */
            const viewAs = get.info("waterchouxi").getChouXiCards(player);
            if(!viewAs || viewAs.length === 0) return false;
            for(const card of viewAs) {
                if (filter(get.autoViewAs(card, "unsure"), player, event)) return true;
            }
            return false;
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            const allCards = player.getCards("hes");
            const tagCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
            const cards = allCards.filter(card => !tagCards.includes(card));
            const basicCards = cards.filter(card => get.type(card) === "basic");
            const otherCards = cards.filter(card => get.type(card) !== "basic");
            const canUseCards = tagCards.filter(card => {
                /**  @type {Card[]} */
                const sCards = get.info("waterchouxi").getChouXiCards(player, "sCards");
                const cardx = sCards.find(cardx => cardx.cardid == card._cardid);
                if(cardx) {
                    const Vcard = { name: get.name(cardx, player), nature: get.nature(cardx, player), isCard: true, waterchouxi: true};
                    return filter(get.autoViewAs(Vcard, "unsure"), player, event);
                }
                return false;
            });
            const bool = player.storage.waterchouxi;
            const selectedCards = ui.selected.cards;
            if (!bool) {//阳
                const chooseCards = basicCards.concat(canUseCards);
                const selectedTypes = selectedCards.map(c => get.type(c, player));
                const type = get.type(card);
                return chooseCards.includes(card) && !selectedTypes.includes(type);
            } else {//阴
                const chooseCards = otherCards.concat(canUseCards);
                const selectedTypes = selectedCards.map(c => get.type(c, player));
                const type = get.type(card);
                return chooseCards.includes(card) && !selectedTypes.includes(type);
            }
        },
        position: "hes",
        selectCard: 2,
        complexCard: true,
        /** @param {Player} player */
        getValueCards(player){
            const chooseValueCards = [];
            const event = get.event();
            const getFilter = () =>{
                let filter = event?._backup?.filterCard;
                if(!filter || typeof filter !== 'function') {
                    filter = event?.filterCard;
                }
                return filter;
            }
            const filter = getFilter();
            if(!filter || typeof filter !== 'function') return chooseValueCards;
            const creatViewAs = (card) => {
                const Vcard = { name: get.name(card, player), nature: get.nature(card, player), isCard: true, waterchouxi: true};
                return get.autoViewAs(Vcard, "unsure");
            };
            const allCards = player.getCards("hes");
            const tagCards = player.getCards("s", card => card.hasGaintag("watercangming_mark"));
            const cards = allCards.filter(card => !tagCards.includes(card));
            /**  @type {Card[]} */
            const sCards = get.info("waterchouxi").getChouXiCards(player, "sCards");
            const friendCards = [], enemysCards =[];
            const canUseCards = tagCards.filter(card => {
                const cardx = sCards.find(cardx => cardx.cardid == card._cardid);
                if(!cardx) return false;
                const viewAs = creatViewAs(card);
                if(filter(viewAs, player, event)) {
                    const owner = get.owner(cardx);
                    if(owner && get.itemtype(owner) === 'player') {
                        if(get.attitude(player, owner) >= 2) {
                            friendCards.push(card);
                        } else {
                            enemysCards.push(card);
                        }
                    } else {
                        enemysCards.push(card);
                    }
                    return true;
                }
                return false
            });
            if(!canUseCards || !canUseCards.length) return chooseValueCards;
            const bool = player.storage.waterchouxi;
            const distance = !bool ? false : true;
            const includecard = !bool ? true : false;
            const type = event.type;
            if(!bool) {//阳：你可将一张基本牌与一张锦囊〖溟〗当作此锦囊牌使用或打出(无距离限制)，然后此〖溟〗来源摸一张牌
                const basicCards = cards.filter(card => {
                    if(get.type(card) !== "basic") return false;
                    return !player.canSaveCard(card, player);
                }).sort((a,b) => get.value(a,player) - get.value(b,player));
                const valueBasic = basicCards.slice(0, 1);
                if(!valueBasic || !valueBasic.length) return chooseValueCards;
                if(type === "phase") {
                    const getfriendUseValueCards = friendCards.sort((a, b) => player.getUseValue(b,distance,includecard) - player.getUseValue(a,distance,includecard));
                    const getenemysUseValueCards = enemysCards.sort((a, b) => player.getUseValue(b,distance,includecard) - player.getUseValue(a,distance,includecard));
                    const sorted = getfriendUseValueCards.concat(getenemysUseValueCards).filter(card => player.getUseValue(card,distance,includecard) > 0);
                    if(!sorted || !sorted.length) return chooseValueCards;
                    chooseValueCards.push(valueBasic[0],sorted[0]);
                } else {
                    const sorted = friendCards.concat(enemysCards);
                    chooseValueCards.push(valueBasic[0],sorted[0]);
                }
            } else {//阴：你可将一张非基本牌与一张基本〖溟〗当作此基本牌使用或打出(无次数限制)，然后此〖溟〗来源弃一张牌
                const otherCards = cards.filter(card => get.type(card) !== "basic").sort((a,b) => get.value(a,player) - get.value(b,player));
                const valueOther = otherCards.slice(0, 1);
                if(!valueOther || !valueOther.length) return chooseValueCards;
                if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(player, dying) >= 2) {
                        const canSaveCards_e = enemysCards.filter(card => player.canSaveCard(card, dying));
                        if(canSaveCards_e.length) {
                            chooseValueCards.push(valueOther[0],canSaveCards_e[0]);
                        } else {
                            const canSaveCards_self = cards.filter(card => player.canSaveCard(card, dying));
                            if(canSaveCards_self.length) return chooseValueCards;
                            const canSaveCards_f = friendCards.filter(card => player.canSaveCard(card, dying));
                            if(canSaveCards_f.length) {
                                chooseValueCards.push(valueOther[0],canSaveCards_f[0]);
                            }
                        }
                    }
                } else if(type === "phase") {//与阳状态相反！
                    const getenemysUseValueCards = enemysCards.sort((a, b) => player.getUseValue(b,distance,includecard) - player.getUseValue(a,distance,includecard));
                    const getfriendUseValueCards = friendCards.sort((a, b) => player.getUseValue(b,distance,includecard) - player.getUseValue(a,distance,includecard));
                    const sorted = getenemysUseValueCards.concat(getfriendUseValueCards).filter(card => player.getUseValue(card,distance,includecard) > 0);
                    if(!sorted || !sorted.length) return chooseValueCards;
                    chooseValueCards.push(valueOther[0],sorted[0]);
                } else {
                    const sorted = enemysCards.concat(friendCards);
                    chooseValueCards.push(valueOther[0],sorted[0]);
                }
            }
            return chooseValueCards;
        },
        check: function (card, list) {
            /**@type {Player} */
            const NowPlayer = get.player();
            const vlaueCards = get.info("waterchouxi").getValueCards(NowPlayer);
            if(vlaueCards.includes(card)) return 1;
            else return 0;
        },
        viewAs: function (cards, player) {
            if (cards.length) {
                const card = cards.find(card => card.gaintag && card.gaintag.includes("watercangming_mark"));
                if (card) {
                    return {name: get.name(card, player), nature: get.nature(card, player), isCard: true, waterchouxi: true};
                } else {
                    return {name: 'TAF_Skill_waterchouxi', nature: '', isCard: true, waterchouxi: true};
                }
            }
            return null;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                player.updateChouXiCards(false);
                const setStorage = () =>{
                    const card = result.card;
                    if(!player.storage.waterchouxi_used.some(cardx => get.name(cardx,player) === get.name(card,player) && get.nature(cardx,player) === get.nature(card,player))) {
                        player.storage.waterchouxi_used.push(card);
                    }
                    player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.storage.waterchouxi_used = [];
                        await player2.removeSkill(event2.name);
                    });
                };
                setStorage();
                const cards = result.cards;
                if(cards && cards.length) {
                    const bool = player.storage.waterchouxi;
                    player.changeZhuanhuanji("waterchouxi");
                    for(let i = 0; i < result.cards.length; i++) {
                        const card = result.cards[i];
                        const taglist = card.gaintag;
                        if(taglist && taglist.includes("watercangming_mark")) {
                            const players = game.players.filter(Boolean);
                            for (const player of players) {
                                const cards = player.getExpansions("watercangming_mark");
                                const cardx = cards.find(cardx => cardx.cardid == card._cardid);
                                if (cardx) {
                                    result.cards[i] = cardx;
                                    /**@type {Player} */
                                    const owner = get.owner(cardx);
                                    if(owner) {
                                        owner.$throw(cardx);
                                        if(!bool) {//阳
                                            await owner.draw();
                                        } else {//阴
                                            const cards = owner.getDiscardableCards(owner,'he').filter(card => !result.cards.includes(card));
                                            await owner.chooseToDiscard(1, true, (card)=> cards.includes(card));
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                player.when("useCard").filter((event2, player2,name2) => {
                    return event2.getParent() == event.getParent();
                }).step(async (event2, trigger2, player2) => {
                    const type = get.type(trigger2.card);
                    if(type === "basic") {
                        if (trigger2.addCount !== false) trigger2.addCount = false;
                    }
                    await player2.removeSkill(event2.name);
                });
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            const bool = player.storage.waterchouxi;
            const prompt阳 = setColor("〖阳〗：每回合每种牌名限一次，是否将一张基本牌与一张锦囊〖溟〗当作此锦囊牌使用或打出(无距离限制)，然后此〖溟〗来源摸一张牌。");
            const prompt阴 = setColor("〖阴〗：每回合每种牌名限一次，是否将一张非基本牌与一张基本〖溟〗当作此基本牌使用或打出(无次数限制)，然后此〖溟〗来源弃一张牌。");
            return !bool ? prompt阳 : prompt阴;
        },
        hiddenCard: function (player, name) {
            /** @type {VCard[]} */
            const viewAs = get.info("waterchouxi").getChouXiCards(player);
            if(!viewAs || viewAs.length === 0) return false;
            for(const card of viewAs) {
                if(card.name === name) return true;
            }
            return false;
        },
        ai:{
            respondSha: true,
            respondShan: true,
            save: true,
            respondTao: true,
            unequip_ai: true,
            tag: {
                recover: 1,
                save: 1,
            },
            skillTagFilter: function(player, tag) {
                /** @type {VCard[]} */
                const viewAs = get.info("waterchouxi").getChouXiCards(player);
                let name;
                switch(tag) {
                    case "respondSha": name = "sha"; break;
                    case "respondShan": name = "shan"; break;
                    case "save": name = "jiu"; break;
                    case "respondTao": name = "tao"; break;
                    case "unequip_ai": return true;
                    default: return false;
                }
                return viewAs.length > 0 && viewAs.some(card => get.name(card) === name);
            },
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                let order = 0;
                const event = get.event();
                const getFilter = () =>{
                    let filter = event?._backup?.filterCard;
                    if(!filter || typeof filter !== 'function') {
                        filter = event?.filterCard;
                    }
                    return filter;
                }
                const filter = getFilter();
                if(!filter || typeof filter !== 'function') return order;//区别
                const allCards = NowPlayer.getCards("hes");
                //这时候tagCards其实为空，我这边设定了只有点击技能的时候才会将这些卡牌加入手牌区。
                const tagCards = NowPlayer.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
                const cards = allCards.filter(card => !tagCards.includes(card));
                const creatViewAs = (card) => {
                    const Vcard = { name: get.name(card, NowPlayer), nature: get.nature(card, NowPlayer), isCard: true, waterchouxi: true};
                    return get.autoViewAs(Vcard, "unsure");
                };
                const friendCards = [], enemysCards =[];
                /**  @type {Card[]} */
                const sCards = get.info("waterchouxi").getChouXiCards(NowPlayer, "sCards");
                const canUseCards = sCards.filter(card => {
                    const viewAs = creatViewAs(card);
                    if(filter(viewAs, NowPlayer, event)) {
                        const owner = get.owner(card);
                        if(owner && get.itemtype(owner) === 'player') {
                            if(get.attitude(NowPlayer, owner) >= 2) {
                                friendCards.push(card);//实体牌
                            } else {
                                enemysCards.push(card);//实体牌
                            }
                        } else {
                            enemysCards.push(card);//实体牌
                        }
                        return true;
                    }
                    return false;
                });//区别，这为实体牌。
                if(!canUseCards || !canUseCards.length) return order;
                const bool = NowPlayer.storage.waterchouxi;
                const distance = !bool ? false : true;
                const includecard = !bool ? true : false;
                const type = event.type;
                if(type === "phase") {
                    for(const card of canUseCards) {
                        const viewAs = creatViewAs(card);
                        const Vorder = get.order(viewAs, NowPlayer);
                        if (Vorder && Vorder > 0 && NowPlayer.hasValueTarget(viewAs, distance, includecard) && NowPlayer.getUseValue(viewAs, distance, includecard) > 0) {
                            const isFirend = friendCards.includes(card);
                            const LX = !bool ? (isFirend ? 1.125 : 0.985) : (isFirend ? 0.985 : 1.125);
                            const ordernum = Vorder * LX;
                            if (ordernum > order) {
                                order = ordernum;
                            }
                        }
                    }
                } else {
                    if(!bool) {//阳
                        order = 1.5;
                    } else {//阴
                        if(type === "dying") {
                            /**@type {Player} */
                            const dying = event.dying;
                            if(get.attitude(NowPlayer, dying) >= 2) {
                                const canSaveCards_e = enemysCards.filter(card => NowPlayer.canSaveCard(creatViewAs(card), dying));
                                if(canSaveCards_e.length> 0) {
                                    order = 13;
                                } else {
                                    const canSaveCards_self = cards.filter(card => NowPlayer.canSaveCard(card, dying));
                                    if(!canSaveCards_self.length) {
                                        const canSaveCards_f = friendCards.filter(card => NowPlayer.canSaveCard(creatViewAs(card), dying));
                                        if(canSaveCards_f.length) {
                                            order = 13;
                                        }
                                    }
                                }
                            }
                        } else {
                            order = 1.5;
                        }
                    }
                }
                return order;
            },
        },
        "_priority": 0,
    },
    waterjichao: {
        audio: "ext:银竹离火/audio/character/skill:3",
        trigger: {
            global: ["roundStart"],
        },
        locked: false,
        /**  @param {Player} player  */
        getTargets(player) {
            /**@type {Player[]} */
            const targets = game.players.filter(o => o != player && o.isIn());
            const getTargets = targets.filter(target => {
                /** @type {Card[]} */
                const cangmingCards = get.info("watercangming_mark").getCangMingCards();
                const cards = target.getCards("h");
                const basicCards = cards.filter(card => get.type(card) === "basic" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                const trickCards = cards.filter(card => get.type(card) === "trick" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                const getCards = cards.filter(card => (get.type(card) === "basic" || get.type(card) === "trick") && cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                return basicCards.length > 0 || trickCards.length > 0 || getCards.length > 0;
            });
            return getTargets;
        },
        filter(event, player, name) {
            return get.info("waterjichao").getTargets(player).length > 0;
        },
        async cost(event, trigger, player) {
            const prompt = setColor("〖激潮〗：是否令其他所有角色依次选择执行满足条件的一项：①将手牌中一张不在场上〖溟〗中的基本牌，置于其武将牌上的〖溟〗中；②将手牌中一张不在场上〖溟〗中的普通锦囊牌，置于其武将牌上的〖溟〗中；③令其随机弃置手牌中同场上〖溟〗中每种牌名一张，然后摸一张牌？");
            const result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
            if (result.bool) {
                const targets = get.info("waterjichao").getTargets(player).sortBySeat(player);
                event.result = {
                    bool: true,
                    targets: targets,//log日志
                };
            }
        },
        async content(event, trigger, player) {
            /**  @param {Player} target  */
            const chooseButton = async (target) => {
                /** @type {Card[]} */
                const cangmingCards = get.info("watercangming_mark").getCangMingCards();
                const cards = target.getCards("h");
                const basicCards = cards.filter(card => get.type(card) === "basic" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                const trickCards = cards.filter(card => get.type(card) === "trick" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                const getCards = cards.filter(card => (get.type(card) === "basic" || get.type(card) === "trick") && cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                const list = [
                    setColor("〖选项①〗：将手牌中一张不在场上〖溟〗中的基本牌，置于自身武将牌上的〖溟〗中。"),
                    setColor("〖选项②〗：将手牌中一张不在场上〖溟〗中的普通锦囊牌，置于自身武将牌上的〖溟〗中。"),
                    setColor("〖选项③〗：随机弃置手牌中同场上〖溟〗中每种牌名一张，然后摸一张牌。"),
                ];
                const prompt = setColor("〖激潮〗：请选择一个选项执行之：");
                const chooseButton = await target.chooseButton([prompt,
                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", (button) => {
                    if (button.link === 0) {
                        return basicCards.length > 0;
                    } else if (button.link === 1) {
                        return trickCards.length > 0;
                    } else if (button.link === 2) {
                        return getCards.length > 0;
                    }
                }).set("selectButton", 1).set("forced", true).set("ai", (button) => {
                    const getlinks = () => {
                        let links = [];
                        if (basicCards.length > 0) links.push(0);
                        if (trickCards.length > 0) links.push(1);
                        if (getCards.length > 0) links.push(2);
                        return links;
                    };
                    const links = getlinks();
                    if(!links.length) return false;
                    const getToDiscard = () => {//模拟随机弃牌
                        const shuffledCards = getCards.slice().sort(() => Math.random() - 0.5);
                        const toDiscard = [], usedCombinations = [];
                        for (const card of shuffledCards) {
                            const name = get.name(card, target);
                            const nature = get.nature(card, target);
                            const combination = name + '|' + nature;
                            if (!usedCombinations.includes(combination)) {
                                usedCombinations.push(combination);
                                toDiscard.push(card);
                            }
                        }
                        return toDiscard;
                    };
                    const getDisAfterAliveValue = () => {
                        const beforeBool = Boolean(target.getAliveBool());
                        if(beforeBool === false)  return 0;
                        const ToDisCards = getToDiscard();
                        const playerCards = target.getCards("hes").filter(card => !ToDisCards.includes(card));
                        let actAlive = 0;
                        const allActAliveCards = ["shan", "TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan","tao","jiu"];
                        const creatActAliveCards = () => {
                            let Vcards = [];
                            const natureShansMap = { 
                                TAF_leishan: "thunder", 
                                TAF_huoshan: "fire", 
                                TAF_bingshan: "ice"
                            };
                            for(const name of allActAliveCards) {
                                const getSCards = playerCards.filter(card => get.name(card, player) === name);
                                if(getSCards.length) continue;
                                if(player.hasUsableCard(name)){
                                    const Vcard = get.autoViewAs({name: name, nature: natureShansMap[name] || "", isCard: true}, "unsure");
                                    Vcards.push(Vcard);
                                }
                            }
                            return Vcards;
                        };
                        const allCards = playerCards.concat(creatActAliveCards()).filter(cardx => {
                            const mod2 = game.checkMod(cardx, target, "unchanged", "cardRespondable", target);
                            const mod3 = game.checkMod(cardx, target, "unchanged", "cardEnabled2", target);
                            if(mod2 != "unchanged" && mod2 === false) return false;
                            if(mod3 != "unchanged" && mod3 === false) return false;
                            return true;
                        });
                        let inPhase = false;//是否在回合内
                        const result = target.getPhaseInfo();
                        if(result.bool) {
                            if(result.player === target) inPhase = true;
                        }
                        if(!inPhase) {
                            for (const card of allCards) {
                                const name = get.name(card, target);
                                const canSaveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan","tao","jiu"];
                                if (target.canSaveCard(card, target) || canSaveNames.includes(name)) {
                                    actAlive ++;
                                } else if (name === "shan") {
                                    actAlive += 0.5;
                                } else if (name === "wuxie") {
                                    actAlive += 0.25;
                                } else if (name === "sha") {
                                    actAlive += 0.125;
                                }
                            }
                        } else {
                            const taoCards = allCards.filter(card => get.name(card, target) === "tao");
                            actAlive = taoCards.length;
                        }
                        /**@type {Player[]}} */
                        const targets = game.players.filter(Boolean);
                        const enemies = targets.filter((o) => {
                            if (get.attitude(target, o) < 2 && o.inRange(target)) {
                                const damageCards = o.getCards('hes').filter(c => get.tag(c, 'damage') && o.canUse(c, target));
                                return damageCards.length > 0;
                            } else {
                                return false;
                            }
                        });
                        const setNum = Math.max(enemies.length, 1);
                        let maxHp = 0;;
                        const smaxHp = target.getSmaxHp();
                        if(smaxHp && typeof smaxHp === 'number') {
                            maxHp = smaxHp;
                        } else {
                            maxHp = target.maxHp;
                        }
                        const compareNum = maxHp > 8 ? target.getSmaxHpFraction(1/3,false) : target.getSmaxHpFraction(1/2,false);
                        const afterBool = target.hp + actAlive - setNum >= compareNum;
                        if(afterBool === false) return 1;
                        return 0;
                    };
                    const get制衡Value = () => {
                        let value = 2.5;
                        const ToDisCards = getToDiscard();
                        value = value - ToDisCards.length;
                        const getDisAfteResult = getDisAfterAliveValue();
                        if(getDisAfteResult > 0) {
                            value = -1;
                        }
                        return value;
                    };
                    const getValueLink = () => {
                        const att = get.attitude(target, player);
                        if (links.length === 1) return links[0];
                        if (links.length === 2) {
                            if (links.includes(0) && links.includes(1)) {
                                if(att >= 2) return 1;
                                const chooseCards = [...basicCards, ...trickCards];
                                const sorted = chooseCards.sort((a, b) => get.value(a,target) - get.value(b,target));
                                const type = get.type(sorted[0]);
                                return type === "basic" ? 0 : 1;
                            } else {
                                if (links.includes(0)) {
                                    if (get制衡Value() > 0) return 2;//通用
                                    if(att >= 2) return 0;
                                    const sorted = basicCards.sort((a, b) => get.value(a,target) - get.value(b,target)).slice(0, 1);
                                    const valueCards = sorted.filter(card => get.name(card, target) !== 'tao');
                                    if(valueCards.length > 0) return 0;
                                    return Math.random() < 0.85 ? 0 : 2;
                                } else {
                                    if(att >= 2) return 1;
                                    if (get制衡Value() > 0) return 2;//通用
                                    return 1;
                                }
                            }
                        } else {
                            if(att >= 2) return 1;
                            if (get制衡Value() > 0) return 2;//通用
                            const chooseCards = [...basicCards, ...trickCards];
                            const sorted = chooseCards.sort((a, b) => get.value(a,target) - get.value(b,target));
                            const type = get.type(sorted[0]);
                            return type === "basic" ? 0 : 1;
                        }
                    };
                    return button.link === getValueLink();
                }).forResult();
                if (chooseButton.bool) {
                    const choices = chooseButton.links;
                    if (choices.includes(0)) {
                        await chooseChoices(target, 0);
                    } else if (choices.includes(1)) {
                        await chooseChoices(target, 1);
                    } else if (choices.includes(2)) {
                        await chooseChoices(target, 2);
                    }
                }
            };
            /**  @param {Player} target  */
            const chooseChoices = async (target, choice = 0) => {
                /** @type {Card[]} */
                const cangmingCards = get.info("watercangming_mark").getCangMingCards();
                const cards = target.getCards("h");
                if (choice === 0 || choice === 1) {
                    let text = choice === 0 ? "基本牌" : "普通锦囊牌";
                    const basicCards = cards.filter(card => get.type(card) === "basic" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                    const trickCards = cards.filter(card => get.type(card) === "trick" && !cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                    let chooseCards = choice === 0 ? basicCards : trickCards;
                    const prompt = setColor("〖激潮〗：请选择其中一张"+ text +"，置于你武将牌上的〖溟〗中。");
                    const result = await target.chooseCard(prompt, 'h', true, (card) => {
                        return chooseCards.includes(card);
                    }).set('ai', (card) => {
                        const sorted = chooseCards.sort((a, b) => get.value(a,player) - get.value(b,player));
                        return card === sorted[0];
                    }).forResult();
                    if (result.bool) {
                        if(!target.hasSkill("watercangming_mark")) target.addSkill("watercangming_mark");
                        await target.addToExpansion(result.cards, 'giveAuto', target).set('gaintag',['watercangming_mark']);
                    }
                } else {
                    const getCards = cards.filter(card => (get.type(card) === "basic" || get.type(card) === "trick") && cangmingCards.some(cardx => get.name(cardx,target) === get.name(card,target) && get.nature(cardx,target) === get.nature(card,target)));
                    if (getCards.length > 0) {
                        const shuffledCards = getCards.slice().sort(() => Math.random() - 0.5);
                        const toDiscard = [], usedCombinations = [];
                        for (const card of shuffledCards) {
                            const name = get.name(card, target);
                            const nature = get.nature(card, target);
                            const combination = name + '|' + nature;
                            if (!usedCombinations.includes(combination)) {
                                usedCombinations.push(combination);
                                toDiscard.push(card);
                            }
                        }
                        if (toDiscard.length > 0) {
                            await target.discard(toDiscard);
                            await target.draw();
                        }
                    }
                }
            };
            const targets = get.info("waterjichao").getTargets(player).sortBySeat(player);
            for (const target of targets) {
                await chooseButton(target);
            }
        },
        "_priority": 0,
    },
    //天启星魂
    TAFtianci: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["damageBefore"],
        },
        locked:true,
        forced:true,
        async init(player, skill) {

        },
        filter(event, player, name) {
            const card = event.card , cards = event.cards, color = get.color(event.card);
            const setColors = ['red', 'black'];
            if(card && cards && cards.length > 0 && color && setColors.includes(color)) {
                if (color == "black") return !event.nature || event.nature !== "thunder";
                else return !event.nature || event.nature !== "fire";
            } else {
                return true;
            }
        },
        async content(event, trigger, player) {
            const card = trigger.card, cards = trigger.cards, color = get.color(card);
            const setColors = ['red', 'black'];
            if(card && cards && cards.length > 0 && color && setColors.includes(color)) {
                if (color == "black") trigger.nature = 'thunder';
                else trigger.nature = 'fire';
            } else {
                trigger.cancel();
                game.log(player, "取消了本次伤害！");
            }
        },
        "_priority": -25,
    },
    TAFxingqi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        onremove: true,
        zhuanhuanji: true,
        intro:{
            content:function(storage, player) {
                const bool = player.storage.TAFxingqi;
                if (!bool) {
                    return '阳：可从牌堆中获得一张红色牌，然后将一张红色牌当作兵粮寸断置入判定区。';
                } else {
                    return '阴：可从弃牌堆中获得一张黑色牌，然后将一张黑色牌当作乐不思蜀置入判定区。';
                }
            },
            name:"<font color= #EE9A00>星启</font>",
        },
        trigger:{
            player:["damageAfter"],
        },
        locked:false,
        async init(player, skill) {
            if (!player.storage.TAFxingqi) player.storage.TAFxingqi = false;
            if (!player.getXingqiCards) player.getXingqiCards = function () {
                const key = player.storage.TAFxingqi;
                const pile = key ? ui.discardPile : ui.cardPile;
                const targetColor = key ? "black" : "red";
                const gainCards = [];
                for (const card of pile.childNodes) {
                    if (get.color(card) === targetColor) {
                        gainCards.push(card);
                        break;
                    }
                }
                return gainCards;
            };
        },
        filter(event, player, name) {
            if(player.isDisabledJudge()) return false;
            return event.hasNature();
        },
        async cost(event, trigger, player) {
            const bool = player.storage.TAFxingqi;
            const prompt = !bool ? 
                setColor('〖星启〗：是否要从牌堆中获得一张红色牌，然后将一张红色牌当作兵粮寸断置入判定区？') : 
                setColor('〖星启〗：是否要从弃牌堆中获得一张黑色牌，然后将一张黑色牌当作乐不思蜀置入判定区？');
            const result = await player.chooseBool(prompt).set('ai', function() {
                return true;
            }).forResult();
            if (result.bool) {
                event.result = {
                    bool: true,
                    targets: [player], //log日志
                    cost_data: !bool ? '阳' : '阴',
                };
            }
        },
        async content(event, trigger, player) {
            const str = event.cost_data;
            if (str && typeof str == "string") {
                const cards = player.getXingqiCards();
                if (cards.length > 0) await player.gain(cards, 'gain2');
                const checkGoon = () => {
                    const hecards = player.getCards("he");
                    if (hecards.length == 0) return false;
                    if (str == "阳") {
                        return hecards.some(card => get.color(card) == "red");
                    } else {
                        return hecards.some(card => get.color(card) == "black");
                    }
                };
                if (!checkGoon()) {
                    player.changeZhuanhuanji("TAFxingqi");
                } else {
                    const prompt = str == "阳" ? 
                        setColor('〖星启〗：请将一张红色牌当作兵粮寸断置入判定区。') : 
                        setColor('〖星启〗：请将一张黑色牌当作乐不思蜀置入判定区。');
                    const next = player.chooseToUse(true);
                    next.set("prompt",  prompt);
                    next.set('norestore', true);
                    next.set('_backupevent', 'TAFxingqi_backup');
                    next.set('addCount', false);
                    next.set('custom', {
                        add: {},
                        replace: { window() {} }
                    });
                    next.backup('TAFxingqi_backup');
                }
            }
        },
        ai:{
            threaten: 1.5,
        },
        subSkill: {
            backup: {
                charlotte: true,
                filterCard: function(card, player) {
                    const bool = player.storage.TAFxingqi;
                    return !bool ? get.color(card) == "red" : get.color(card) == "black";
                },
                selectCard: 1,
                position: "he",
                viewAs: function (cards, player) {
                    const bool = player.storage.TAFxingqi;
                    return !bool? { name: "bingliang", nature: "", isCard: true, xingqi: true } : { name: "lebu", nature: "", isCard: true, xingqi: true };
                },
                filterTarget: function(card, player, target) {
                    return target == player;
                },
                selectTarget: 1,
                check: function(card) {
                    const player = _status.event.player;
                    const cards = player.getCards("he");
                    const bool = player.storage.TAFxingqi;
                    if (!bool) {//阳
                        const reds = cards.filter(card => get.color(card) == "red").sort((a, b) => get.value(a, player) - get.value(b, player));
                        const redsCards = reds.slice(0, 1);
                        if (redsCards.includes(card)) return 1;
                        else return 0;
                    } else {//阴
                        const blacks = cards.filter(card => get.color(card) == "black").sort((a, b) => get.value(a, player) - get.value(b, player));
                        const blacksCards = blacks.slice(0, 1);
                        if (blacksCards.includes(card)) return 1;
                        else return 0;
                    }
                },
                precontent: async function () {
                    const player = _status.event.player;
                    player.changeZhuanhuanji("TAFxingqi");
                },
                log: false,
                sub: true,
                sourceSkill: "TAFxingqi",
                "_priority": -25,
            },
        },
        "_priority": 1314,
    },
    TAFxingpan: {
        audio:"ext:银竹离火/audio/character/skill:4",
        mark: true,
        marktext: "<font color= #EE9A00>星盘</font>",
        onremove: function (player, skill) {
            const cards = player.getExpansions(skill);
            if (cards.length) player.loseToDiscardpile(cards);
        },
        intro: {
            content: "expansion",
            markcount: "expansion",
            name: "<font color= #EE9A00>星盘</font>",
        },
        mod: {
            aiValue: function(player, card, num) {
                const type = get.type(card,player);
                if (type && type == "delay") return 1.5;
                else return num;
            },
        },
        trigger:{
            player:["judgeEnd"],
            global:["phaseBegin","phaseEnd"],
        },
        locked:true,
        forced:true,
        async init(player, skill) {

        },
        filter(event, player, name) {
            if(name == "judgeEnd") {
                return true;
            } else {
                return event.player !== player && player.getCards('j').length > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == "judgeEnd") {
                const result = trigger.result;
                if (result.bool) {
                    const color = result.color;
                    if (color === "black") {
                        const cards = await player.specifyCards("red", 2);
                        if (cards.length > 0) {
                            await player.addToExpansion(cards, 'giveAuto', player).set('gaintag',['TAFxingpan']);
                        }
                    } else if (color === "red") {
                        const cards = await player.specifyCards("black", 2);
                        if (cards.length > 0) {
                            await player.addToExpansion(cards, 'giveAuto', player).set('gaintag',['TAFxingpan']);
                        }
                    }
                } else {
                    player.recover();
                    const cards = trigger.orderingCards;
                    if (cards.length > 0) {
                        await player.gain(cards, 'gain2');
                        await player.addToExpansion(cards, 'giveAuto', player).set('gaintag',['TAFxingpan']);
                    }
                }
                const setlist = ['phaseDraw','phaseUse'];
                player.skipList = player.skipList.filter(o => !setlist.includes(o));//手动清除
            } else {
                const next = player.phaseJudge();
                event.next.remove(next);
                trigger.next.push(next);
            }
        },
        async changeCharacter(player, name, skill) {
            const fanyi = lib.translate[name];
            const hp = player.hp;
            const maxHp = player.maxHp;
            if (fanyi) {
                const skills = lib.character[name][3];
                if (skills && skills.length > 0) {
                    await player.link(false);
                    await player.turnOver(false);
                    await player.discard(player.getCards('hejsx'));
                    await player.gainCardsSuits(4);
                    player.reinit(player.name, name);
                    if (name === 'TAF_shen_tongyu_shadow') {
                        player.maxHp = maxHp - 1;
                        player.hp = hp;
                    } else {
                        const skill = 'TAFfanzhuan_change';
                        if(lib.skill[skill]) {
                            if(player.hasSkill(skill)) {
                                await player.removeSkill(skill);
                            }
                        }
                        player.maxHp = maxHp + 1;
                        player.hp = hp;
                    }
                    player.update();
                    for (const j in player.tempSkills) {
                        player.removeSkill(j);
                    }
                    const getskills = player.getSkills();
                    for (let i = 0; i < getskills.length; i++) {
                        const skillName = getskills[i];
                        const skill = lib.skill[skillName];
                        if (skill && skill.vanish) {
                            player.removeSkill(skillName);
                        }
                    }
                    player.update();
                    ui.clear();
                    if (name === 'TAF_shen_tongyu_shadow') {
                        let evtU = _status.event.getParent("phaseUse");
                        let evtP = _status.event.getParent("phase");
                        if (evtU && evtU.name == "phaseUse") {
                            evtU.skipped = true;
                            player.insertPhase(skill);
                            player.logSkill(skill, game.filterPlayer());
                            return;
                        } else if (evtP && evtP.name == "phase") {
                            evtP.finish();
                            player.insertPhase(skill);
                            player.logSkill(skill, game.filterPlayer());
                            return;
                        }
                    } 
                }
            }
        },
        ai:{
            threaten: 1.5,
            effect: {
                target: function(card, player, target) {
                    const type = get.type(card);
                    if (type && type == "delay") {
                        return [1, 3];
                    }
                },
            }
        },
        group: ["TAFxingpan_change"],
        subSkill: {
            change: {
                trigger:{
                    player:["TAFxingpanAfter"],
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player, name) {
                    return player.getExpansions('TAFxingpan').length >= 4;
                },
                async content(event, trigger, player) {
                    await get.info('TAFxingpan').changeCharacter(player, "TAF_shen_tongyu_shadow", "TAFxingpan");
                },
                sub: true,
                sourceSkill: "TAFxingqi",
                "_priority": -25,
            },
        },
        "_priority": 1314,
    },
    TAFshuangjiang: {
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            source:["damageBefore"],
            player:["damageBefore"],
        },
        forced:true,
        async init(player, skill) {

        },
        filter(event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            trigger.nature = 'ice';
            await player.changeCardsTo(4);
        },
        ai:{
            effect: {
                player: function(card, player, target) {
                    const damage = get.tag(card, "damage");
                    if (damage && damage >= 1 && player !== target) {
                        const att = get.attitude(player, target);
                        if (target.hasSkillTag("nodamage", false, player)) return 0;
                        if (target.hasSkillTag("natureDamage", false, player)) return 0;
                        if (target.hasSkillTag("iceDamage", false, player)) return 0;
                        const equipcard = target.getEquip(2);
                        if (equipcard && get.name(equipcard) == "tengjia" && att < 2) return [1, 1];
                    }
                },
            }
        },
        "_priority": -25,
    },
    TAFxuewu: {
        audio:"ext:银竹离火/audio/character/skill:4",
        mark: true,
        marktext: "<font color= #EE9A00>雪舞</font>",
        intro: {
            name: "<font color= #EE9A00>雪舞</font>",
            onunmark: true,
            mark: function(dialog, storage, player) {
                let result = "已使用的花色：";
                const usedsuits = player.TAFxuewu_usedsuits || [];
                if (usedsuits.length > 0) {
                    result += usedsuits.map(suit => get.translation(suit)).join('、');
                } else {
                    result += "无";
                }
                dialog.addText(result);
            },
            markcount: function(storage, player) {
                const usedsuits = player.TAFxuewu_usedsuits || [];
                return usedsuits.length;
            },
        },
        trigger:{
            player: ["useCardAfter","respondAfter"],
        },
        locked:false,
        async init(player, skill) {
            if (!player.TAFxuewu_usedsuits) player.TAFxuewu_usedsuits = [];
        },
        async onremove(player, skill) {

        },
        filter(event, player, name) {
            if(!player.hasSkill("TAFxingpan_shadow",null,null,false)) return false;
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const cardsuit = get.suit(event.card);
            if (!cardsuit) return false;
            if (!setsuits.includes(cardsuit)) return false;
            const usedsuits = player.TAFxuewu_usedsuits || [];
            if (usedsuits.includes(cardsuit)) return false;
            const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
            if(!bool) return false;
            const cards = Array.from(player.node.xingpan_shadow.childNodes);
            return cards.length > 0 || player.getCards('h').length > 0;
        },
        async cost(event, trigger, player) {
            const suit = get.suit(trigger.card);
            const usedsuits = player.TAFxuewu_usedsuits || [];
            if (usedsuits.includes(suit)) return;
            const prompt1 = usedsuits.length ? setColor('〖雪舞〗：已使用花色：') + usedsuits.map(suit => get.translation(suit)).join('、') : setColor('〖雪舞〗：已使用花色：无');
            const prompt2 = setColor('〖雪舞〗：每回合每种额定花色限一次，是否要调转手牌区与星盘区的牌？');
            const result = await player.chooseBool(prompt1 + '<br>' + prompt2).set('ai', function() {
                const xingpanCards = Array.from(player.node.xingpan_shadow.childNodes);
                const hasUseValues_xingpan = xingpanCards.filter(card => player.hasValueTarget(card) && player.getUseValue(card) > 0);
                const getValueCards_xingpan = xingpanCards.filter(card => get.value(card, player) >= compareValue(player, 'tao'));
                const cards_h = player.getCards('h');
                const hasUseValues_h = cards_h.filter(card => player.hasValueTarget(card) && player.getUseValue(card) > 0);
                const getValueCards_h = cards_h.filter(card => get.value(card, player) >= compareValue(player, 'tao'));
                if(cards_h.length <= xingpanCards.length) {
                    return hasUseValues_xingpan.length >= hasUseValues_h.length || (player.isDamaged() && getValueCards_xingpan.length > getValueCards_h.length);
                } else {
                    if(hasUseValues_h === 0) return true;
                    if(player.isDamaged() && getValueCards_h.length === 0) return true;
                    return false;
                }
            }).forResult();
            if(result.bool) { 
                if (!player.TAFxuewu_usedsuits.includes(suit)) player.TAFxuewu_usedsuits.push(suit);
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.TAFxuewu_usedsuits = [];
                    if (player2.hasSkill('TAFxuewu',null,null,false)) player2.markSkill('TAFxuewu');
                    await player2.removeSkill(event2.name);
                });
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                }
            }
        },
        async content(event, trigger, player) {
            await get.info("TAFxingpan_shadow").changeXingpanEvent(player,'TAFxuewu');
        },
        ai:{
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            threaten: 1.5,
            effect: {
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    const allSuits = ["spade", "heart", "club", "diamond"];
                    const usedsuits = player.TAFxuewu_usedsuits || [];
                    const unusedSuits = allSuits.filter(suit => !usedsuits.includes(suit));
                    if (unusedSuits.length === 0) return;
                    const suit = get.suit(card);
                    if (suit && unusedSuits.includes(suit)) return [1, 2];
                },
            }
        },
        "_priority": 1314,
    },
    TAFxingpan_shadow: {
        audio:"ext:银竹离火/audio/character/skill:4",
        /**
         * @param {Player} player
         * @returns {boolean}
         */
        checkXingpanDiv(player) { 
            try {
                return player.node && player.node.xingpan_shadow && player.node.xingpan_shadow.nodeType === Node.ELEMENT_NODE;
            } catch (e) {
                return false;
            }
        },
        async init(player, skill) {
            if (!player.setXingpanSuits) player.setXingpanSuits = ['spade', 'heart', 'club', 'diamond'];//核心参数
            const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
            if(!bool) {
                player.node.xingpan_shadow = document.createElement('div');
            }
        },
        onremove: function (player, skill) {
            const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
            if(bool) {
                const cards = Array.from(player.node.xingpan_shadow.childNodes);
                if (cards.length) {
                    const fragment_xingpan = document.createDocumentFragment();
                    for (let i = cards.length - 1; i >= 0; i--) {
                        fragment_xingpan.appendChild(cards[i]);
                    }
                    ui.discardPile.appendChild(fragment_xingpan);
                    game.log(player,'的', '#g【星盘】', '发生了变化：移除了', cards.length, '张牌：', cards);
                    game.updateRoundNumber();
                    game.delayx();
                    player.unmarkSkill('TAFxingpan_shadow');
                }
                player.node.xingpan_shadow.remove();
            }
        },
        createButton: function (item, type, position, noclick, node) {
            node = ui.create.buttonPresets.vcard(item, "string", position, noclick);
            return node;
        },
        mark: true,
        marktext: "<font color= #EE9A00>星盘</font>",
        intro: {
            name: "<font color= #EE9A00>星盘</font>",
            mark: function (dialog, storage, player) {
                const prompt = setColor("〖星盘〗：");
                const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
                if (bool) {
                    const cards = Array.from(player.node.xingpan_shadow.childNodes);
                    const func = get.info('TAFxingpan_shadow').createButton;
                    if (cards.length > 0) {
                        if (player.isUnderControl(true)) {
                            dialog.addSmall([cards, (item, type, position, noclick, node) => 
                                func(item, type, position, noclick, node)
                            ]);
                        } else {
                            dialog.addText(prompt + "共" + get.cnNumber(cards.length) + "张牌。");
                        }
                    } else {
                        dialog.addText(prompt + "无牌。");
                    }
                } else { 
                    dialog.addText(prompt + "无牌。");
                }
            },
            markcount: function (storage, player) {
                const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
                if (bool) {
                    const cards = Array.from(player.node.xingpan_shadow.childNodes);
                    return cards.length || 0;
                } else {
                    return 0;
                }
            },
        },
        /**
         * @param {Player} player
         */
        async changeXingpanEvent(player, skill = "TAFxingpan_shadow"){
            const result = [[],[]];
            const bool = get.info("TAFxingpan_shadow").checkXingpanDiv(player);
            if(!bool) return result;
            const skills = ["TAFxingpan_shadow", "TAFxuewu"];
            if(!skills.includes(skill)) return result;
            let next = game.createEvent("changeXingpan");
            next.player = player;
            next.setContent( 
                /**
                 * @param {Player} player
                 */
                async function (event, trigger, player) {
                    if (!player.setXingpanSuits) player.setXingpanSuits = ['spade', 'heart', 'club', 'diamond'];//核心参数
                    if (skill === "TAFxingpan_shadow") {
                        async function gain() {
                            const suits = player.setXingpanSuits;
                            const missingSuits = suits.filter(suit => {
                                const cards = Array.from(player.node.xingpan_shadow.childNodes).filter(card => get.suit(card) === suit);
                                return cards.length === 0;
                            });
                            if (missingSuits.length > 0) {
                                const missingCards = [];
                                const newSuits = new Set();
                                for (const card of player.getCardsform_new()) {
                                    const suit = get.suit(card);
                                    if(newSuits.has(suit) || !missingSuits.includes(suit)) continue;
                                    newSuits.add(suit);
                                    missingCards.push(card);
                                }
                                if (missingCards.length > 0) {
                                    const fragment = document.createDocumentFragment();
                                    for (const card of missingCards) {
                                        if (get.itemtype(card) === 'card') {
                                            fragment.appendChild(card);
                                        }
                                    }
                                    player.node.xingpan_shadow.appendChild(fragment);
                                    game.log(player,'的', '#g【星盘】', '发生了变化：增加了', missingCards.length, '张牌。');
                                    game.updateRoundNumber();
                                    game.delayx();
                                    player.markSkill('TAFxingpan_shadow');
                                }
                            }
                        }
                        async function repeat() {
                            const cards = Array.from(player.node.xingpan_shadow.childNodes);
                            if (cards.length <= 1) return;
                            const repeatCards = [], suitGroups = {};
                            for (let i = 0; i < cards.length; i++) {
                                const card = cards[i];
                                const suit = get.suit(card);
                                if (suit) {
                                    if (!suitGroups[suit]) suitGroups[suit] = [];
                                    suitGroups[suit].push(card);
                                }
                            }
                            for (const suit in suitGroups) {
                                /**
                                 * @type {Card[]}
                                 */
                                const cards = suitGroups[suit];
                                if(!player.setXingpanSuits.includes(suit)) {
                                    repeatCards.push(...cards);
                                } else {
                                    if (cards.length > 1) {
                                        const keepCard = cards.randomGet();
                                        const repeats = cards.filter(card => card !== keepCard);
                                        repeatCards.push(...repeats);
                                    }
                                }
                            }
                            if (repeatCards.length > 0) {
                                const fragment_xingpan = document.createDocumentFragment();
                                for (let i = repeatCards.length - 1; i >= 0; i--) {
                                    fragment_xingpan.appendChild(repeatCards[i]);
                                }
                                ui.discardPile.appendChild(fragment_xingpan);
                                game.log(player,'的', '#g【星盘】', '发生了变化：移除了', repeatCards.length, '张牌：', repeatCards);
                                game.updateRoundNumber();
                                game.delayx();
                                player.markSkill('TAFxingpan_shadow');
                            }
                        }
                        await gain();
                        await repeat();
                    } else if (skill === "TAFxuewu") {
                        const cards_h = player.getCards('h');
                        const cards_xingpan = Array.from(player.node.xingpan_shadow.childNodes);
                        const fragment_h = document.createDocumentFragment();
                        const fragment_xingpan = document.createDocumentFragment();
                        for (const card of cards_h) {
                            if (get.itemtype(card) === 'card') {
                                fragment_h.appendChild(card);
                            }
                        }
                        for (const card of cards_xingpan) {
                            if (get.itemtype(card) === 'card') {
                                fragment_xingpan.appendChild(card);
                            }
                        }
                        player.node.xingpan_shadow.appendChild(fragment_h);
                        player.node.handcards1.appendChild(fragment_xingpan);
                        player.directgain(player.getCards("hs"), false);
                        game.updateRoundNumber();
                        game.delayx();
                    }
                }
            );
            return next;
        },
        trigger:{
            player: ["dying"],
            global: [
                "loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter",
                "changeXingpanAfter","changeHpAfter",//特殊时机，因为星盘自动移除花色，产生体力值变化，更改星盘数。
            ],
        },
        persevereSkill: true,
        locked:false,
        filter(event, player, name) {
            if(name == "dying") {
                return player.setXingpanSuits.length > 0;
            } else {
                function gain() {
                    const suits = player.setXingpanSuits;
                    const missingSuits = suits.filter(suit => {
                        const cards = Array.from(player.node.xingpan_shadow.childNodes).filter(card => get.suit(card) === suit);
                        return cards.length === 0;
                    });
                    if (missingSuits.length > 0) {
                        const missingCards = [];
                        const newSuits = new Set();
                        for (const card of player.getCardsform_new()) {
                            const suit = get.suit(card);
                            if(newSuits.has(suit) || !missingSuits.includes(suit)) continue;
                            newSuits.add(suit);
                            missingCards.push(card);
                            if (missingCards.length > 0) return true;
                        }
                        return false;
                    }
                    return false;
                }
                function repeat() {
                    const cards = Array.from(player.node.xingpan_shadow.childNodes);
                    if (cards.length <= 1) return false;
                    const suitGroups = {};
                    for (let i = 0; i < cards.length; i++) {
                        const card = cards[i];
                        const suit = get.suit(card);
                        if (suit) {
                            if (!suitGroups[suit]) suitGroups[suit] = [];
                            suitGroups[suit].push(card);
                        }
                    }
                    for (const suit in suitGroups) {
                        /**
                         * @type {Card[]}
                         */
                        const cards = suitGroups[suit];
                        if(!player.setXingpanSuits.includes(suit) && cards.length > 0) {
                            return true;
                        } else {
                            if (cards.length > 1) return true;
                        }
                    }
                    return false;
                }
                return (gain() || repeat());
            }
        },
        async cost(event, trigger, player) {
            const time = event.triggername;
            const map = { type:null, targets:[], result:null};
            if (time === "dying") {
                let lists = [];
                const suitlists = player.setXingpanSuits;
                lists = [...suitlists, 'cancel2'];
                const prompt = setColor("〖星盘〗：是否选择永久移除一种花色，并将体力值调整至一点，然后退出本阶段？");
                const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", control => {
                    const friends = getFriends(player);
                    let canSaveCard = [];
                    for (const friend of friends) {
                        const cards = friend.getCards('hes');
                        for (const card of cards) {
                            const key = friend.canSaveCard(card, player);
                            if (key && !canSaveCard.includes(card)) {
                                canSaveCard.push(card);
                            }
                        }
                    }
                    if (canSaveCard.length > 0) return 'cancel2';
                    if (lists.includes('club')) return 'club';
                    if (lists.includes('spade')) return 'spade';
                    if (lists.includes('diamond')) return 'diamond';
                    if (lists.includes('heart')) return 'heart';
                }).forResult();
                if (result.control !== 'cancel2') {
                    player.setXingpanSuits = player.setXingpanSuits.filter(suit => suit!== result.control);
                    map.type = "dying";
                    map.targets = [player];
                    map.result = result.control;
                }
            } else {
                map.type = "other";
                map.targets = [player];
            }
            if (map.type !== null) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                }
            }
        },
        async content(event, trigger, player) {
            const { type, targets, result } = event.cost_data;
            if(type) {
                switch (type) {
                    case "dying":
                        if(result && result !== "cancel2") {
                            await player.recoverTo(1);
                            game.log(player,'发动了技能', '#g【星盘】', '选择永久移除了', result, '。');
                            await get.info('TAFxingpan').changeCharacter(player, "TAF_shen_tongyu", "TAFxingpan_shadow");
                        }
                        break;
                    case "other":
                        await get.info("TAFxingpan_shadow").changeXingpanEvent(player);
                        break;
                    default:
                        break;
                }
            }
        },
        "_priority": 0,
    },
    TAFfanzhuan: {
        audio:false,
        mod: {
            judge: function(player, result) {
                if (result.bool == false) result.bool = true;
                else result.bool = false;
            },
        },
        trigger:{
            player:["phaseBeforeStart"],
            global:["phaseUseAfter",'phaseJudgeBefore'],
        },
        persevereSkill: true,
        silent: true,
        locked:true,
        forced:true,
        popup: false,
        filter:function(event, player, name) {
            if (name === "phaseBeforeStart") {
                return true;
            } else if (name === "phaseUseAfter") {
                return event.player === player.getPrevious();
            } else if (name === "phaseJudgeBefore") {
                return event.player === player.getNext();
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "phaseBeforeStart") {
                trigger.phaseList = ['phaseJieshu', 'phaseDiscard', 'phaseDraw', 'phaseZhunbei'];
            } else if (Time === "phaseUseAfter") {
                const next = player.phaseJudge();
                event.next.remove(next);
                trigger.next.push(next);
            } else if (Time === "phaseJudgeBefore") {
                const next = player.phaseUse();
                event.next.remove(next);
                trigger.next.push(next);
            }
        },
        ai:{
            effect: {
                target: function(card, player, target) {
                    if (get.type(card) == "delay") {
                        if (card.name == "shandian") return [1, -2];
                        else return 0.5;
                    }
                },   
            }
        },
        "_priority": 0,
    },
    //神赵云
    TAFjuejing: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            maxHandcard:function(player, num) {
                return num + 2;
            },
            globalFrom:function(from, to, distance) {
                return distance - 1;
            },
        },
        trigger:{
            player:["changeHpBefore","changeHpAfter"],
        },
        locked:true,
        forced: true,
        async init(player, skill) {
            const setlist = ['changeHp'];
            for(let time of setlist) {
                if (!player[time + "Beforehp"]) player[time + "Beforehp"] = 0;
                if (!player[time + "Afterhp"]) player[time + "Afterhp"] = 0;
            }
        },
        async onremove(player, skill) {
            const setlist = ['changeHp'];
            for(let time of setlist) {
                if (player[time + "Beforehp"]) delete player[time + "Beforehp"];
                if (player[time + "Afterhp"]) delete player[time + "Afterhp"];
            }
        },
        filter(event, player, name) {
            const setlist = ['changeHp'];
            for(let time of setlist) {
                if (name == time + "Before") {
                    if(!player[name + "hp"]) player[name + "hp"] = 0;
                    player[name + "hp"] = player.hp;
                    return false;
                } else if (name == time + "After") {
                    if(!player[name + "hp"]) player[name + "hp"] = 0;
                    player[name + "hp"] = player.hp;
                    const timetime = time + "Before";
                    const Before_num = player[timetime + "hp"];
                    const After_num = player[name + "hp"];
                    if(Math.abs(Before_num - After_num) > 0){
                        return player.isAlive();
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            const setlist = ['changeHp'];
            for(let time of setlist) {
                if (Time == time + "After") {
                    const Before_num = player[time + "Beforehp"];
                    const After_num = player[time + "Afterhp"];
                    if(Math.abs(Before_num - After_num) > 0){
                        await player.gainCardsRandom(Math.abs(Before_num - After_num));
                    }
                }
            }
        },
        ai:{
            maixie:true,
            "maixie_hp":true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect: {
                target(card, player, target) {
                    const damage = get.tag(card, "damage");
                    const recover = get.tag(card, "recover");
                    if (recover && get.attitude(player, target) >= 2 && target.isDamaged()) {
                        return [1, 1];
                    } else if (damage && get.attitude(player, target) >= 2) {
                        const canSaveCards = player.getCards('hes').filter(card => {
                            const key1 = get.suit(card,player) === 'heart';
                            const key2 = player.canSaveCard(card, target);
                            return player.hasSkill("TAFlonghun") ? (key1 || key2) : key2;
                        });
                        if (canSaveCards.length > 0) return [1, 0.5];
                    } else if (damage && get.attitude(player, target) < 2) {
                        if (!target.hasFriend()) return;
                        const canSaveCards = target.getCards('e').filter(card => {
                            return target.hasSkill("TAFlonghun") && get.suit(card,target) === 'heart';
                        });
                        const cards = target.getCards("hs");
                        if (cards.length <= 1 && canSaveCards.length === 0) return [1, -2];
                        if (canSaveCards.length > 0) return [1, 1];
                        return [1, 0.5];
                    }
                },
            }
        },
        "_priority": 0,
    },
    TAFlonghun: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue: function(player, card, num) {
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                if (num <= 0) return num;
                const suit = get.suit(card, player);
                if (suit === "heart") return num + 3.6;
                if (suit === "club") return num + 1;
                if (suit === "spade") return num + 1.8;
                return num;
            },
            aiUseful: function(player, card, num) {
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                if (num <= 0) return num;
                const suit = get.suit(card, player);
                if (suit === "heart") return num + 3;
                if (suit === "club") return num + 1;
                if (suit === "spade") return num + 1;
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
                    TAFlonghun: true,
                };
                const Vcard = get.autoViewAs(card, "unsure");
                ViewAs.push(Vcard);
            }
            return ViewAs;
        },
        filter: function(event, player) {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("TAFlonghun").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                const hasSuits = player.getCards("hes").filter(card => get.suit(card,player) === suit);
                if(filter(Vcard, player, event) && hasSuits.length > 0) return true;
            }
            return false
        },
        filterCard: function (card, player, event) {
            if (ui.selected.cards.length) return get.suit(card, player) == get.suit(ui.selected.cards[0], player);
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("TAFlonghun").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                if(filter(Vcard, player, event) && get.suit(card, player) === suit) return true;
            }
            return false
        },
        viewAs: function (cards, player) {
            if (cards.length) {
                /**@type {VCard[]} */
                const ViewAs = get.info("TAFlonghun").getViewAs();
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
            const ViewAs = get.info("TAFlonghun").getViewAs();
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
            const vlaueCards = get.info('TAFlonghun').getValueCards(NowPlayer);
            if(vlaueCards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                const VCard = result.card, SCards = result.cards;
                if (VCard && SCards.length > 0) {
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
            /**@type {VCard[]} */
            const ViewAs = get.info("TAFlonghun").getViewAs();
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
                /**@type {Card []} */
                const allCards = player.getCards("hes");
                switch (tag) {
                    case "respondSha":
                        return  allCards.some(card => get.suit(card, player) === "diamond");
                    case "save":
                    case "respondTao":
                        return  allCards.some(card => get.suit(card, player) === "heart");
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
                const order = get.info('TAFlonghun').getValueCards(NowPlayer, true);
                return order;
            },
            effect: {
                player: function(card, player, target) {
                    const TAFlonghun = card.TAFlonghun;
                    if (TAFlonghun) {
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
                    const hasSkill = NowPlayer.hasSkill('TAFlonghun');
                    if(hasSkill) {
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
                    const info = get.info('TAFlonghun');
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        result = info.ai.tag.damage(item, player);
                    }
                    return result;
                },
                fireDamage: function(item, player) {
                    let result = 0;
                    const info = get.info('TAFlonghun');
                    if(info && info.ai && info.ai.tag && info.ai.tag.damage) {
                        result = info.ai.tag.damage(item, player);
                    }
                    return result;
                },
            },
        },
        group: ["TAFlonghun_useCard"],
        subSkill: {
            useCard: {
                trigger:{
                    player:["useCard","useCardAfter","respondAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter:function (event, player, name) {
                    if(name === "useCard") {
                        return ["sha", "tao"].includes(event.card.name) && event.skill == "TAFlonghun" && event.cards && event.cards.length == 2;
                    } else {
                        /**@type {Player} */
                        const target = _status.currentPhase;
                        if(!target || target === player) return false;
                        const gainCards = target.getGainableCards(player, 'he');
                        if(!gainCards || gainCards.length === 0) return false;
                        return ["TAF_huoshan", "wuxie"].includes(event.card.name) && event.skill == "TAFlonghun" && event.cards && event.cards.length == 2;
                    }
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === "useCard") {
                        trigger.baseDamage ++;
                        game.log(player, '使用技能', '#g【龙魂】', '转化的' ,trigger.card, "基础数值+1！");
                    } else {
                        player.line(_status.currentPhase, "fire");
                        await player.gainPlayerCard(_status.currentPhase, 'he', true);
                    }
                },
                sub: true,
                sourceSkill: "TAFlonghun",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_shenhua_buff = {
    TAFshenwangjingtu: {
        audio: "TAFjingtu",
        mark: true,
        marktext:"<font color= #EE9A00>净土</font>",
        intro:{
            name:"<font color= #EE9A00>神王净土</font>",
            onunmark:true,
            content: function(storage, player){
                const bool = player.storage['TAFjingtu'];
                return bool? '处于神王净土状态。' : '非神王净土状态';
            },
        },
        trigger: {
            global: ["useCardToBefore"]
        },
        firstDo: true,
        persevereSkill: true,
        charlotte:true,
        placeSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.placeSkill) return ['战场技'];
            return [];
        },
        nopop: true,
        async init(player, skill) {
            if(!player.storage['TAFjingtu']) player.storage['TAFjingtu'] = false;//形态切换
            if(!player.storage['TAFjingtu_RoundUsed']) player.storage['TAFjingtu_RoundUsed'] = [];
            player.markSkill(skill);
        },
        async onremove(player, skill) {
            player.unmarkSkill(skill);
        },
        filter(event, player, name) {
            if(!player.hasSkill('TAFjingtu',null,null,false)) return false;
            if(event.card?.TAFshenwangjingtu) return false;
            if(!player.storage['TAFjingtu']) return false;
            if(event.player === player) return false;
            const targets = event.targets;
            if (!targets || targets.length !== 1) return false;
            const target = event.targets[0];
            /**@type {VCard []} */
            const ViewAs = get.info('TAFjingtu').getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            return ViewAs.some(card => event.player.canUse(card, target, false, false));
        },
        async cost(event, trigger, player) {
            const setResult = {bool: false, targets:[], cards: []};
            const target = trigger.targets[0];
            /**@type {VCard []} */
            const ViewAs = get.info('TAFjingtu').getViewAs(player);
            const list = [];
            for(const card of ViewAs) {
                if(trigger.player.canUse(card, target, false, false)) {
                    list.push(card);
                }
            }
            if(!list.length) return;
            const getValueChooseAI =()=>{
                const valueCards = [];
                const eff = get.effect(target, trigger.card, trigger.player, player);
                if(eff > 0) return valueCards;
                const sortlist = list.sort((a, b) => get.effect(target, b, trigger.player, player) - get.effect(target, a, trigger.player, player));
                const getCards = sortlist.slice(0,1);
                const card = getCards[0];
                if(get.effect(target, card, trigger.player, player) > 0) {
                    valueCards.push(card);
                }
                return valueCards;
            };
            const valueCards = getValueChooseAI();
            const prompt = setColor("〖神王净土〗：是否消耗两点士气值并弃置一张〖净土〗牌，更改") + 
                get.translation(trigger.player) + "对" + get.translation(target) + 
                "使用的" + get.translation(trigger.card) + "的效果？";
            const chooseButton = await player.chooseButton([
                prompt, [list, "vcard"]
            ]).set("ai", (button) => {
                const card = button.link;
                if(!valueCards.length) return false;
                const valueCard = valueCards[0];
                return get.name(card, player) === get.name(valueCard, player) && get.nature(card, player) === get.nature(valueCard, player);
            }).forResult();
            if (chooseButton.bool) {
                const card = chooseButton.links[0];
                if (!player.storage['TAFjingtu_RoundUsed'].some(cardx => cardx.name === card.name && cardx.nature === card.nature)) {
                    player.storage['TAFjingtu_RoundUsed'].push(card);
                }
                await get.info("TAFjingtu").updateShenwangjingtu(-2, player);
                const tagcards = player.getCards("hes").filter(card => card.hasGaintag("TAFjingtu_tag"));
                await player.chooseToDiscard(1, 'hes', true, (card) => tagcards.includes(card));
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.storage['TAFjingtu_RoundUsed'] = [];
                    await player2.removeSkill(event2.name);
                });
                player.when({ global:["dying"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    if(player2.hasSkill('TAFjingtu',null,null,false)){
                        /**@type {number} */
                        const marknum = _status.shenwangjingtu;
                        if(marknum > 0) {
                            const reason = event.reason;
                            if (reason && reason?.card) {
                                const evt = reason.getParent();
                                const type = reason.card?.TAFshenwangjingtu;
                                if(evt && type && type === true) {
                                    await get.info("TAFjingtu").updateShenwangjingtu(-marknum, player2);
                                }
                            }
                        }
                    }
                    await player2.removeSkill(event2.name);
                });
                setResult.bool = true;
                const targets = [...new Set([trigger.player, target])]
                setResult.targets.push(...targets);
                setResult.cards.push(card);
            }
            event.result = {
                bool: setResult.bool,
                targets: setResult.targets,//log日志。
                cost_data: setResult,
            };
        },
        async content(event, trigger, player) {
            const {cards} = event.cost_data;
            if (cards && cards.length > 0) {
                trigger.cancel();
                await trigger.player.appendChildCards(trigger.cards);
                game.log(player, '令', trigger.player, '对', trigger.targets[0], '使用的' , trigger.card, "更改为", cards[0], '。');
                await trigger.player.viewAsToUse(
                    cards[0], trigger.cards, trigger.targets, true, "nocount", "nodistance"
                ).set("useCardToBefore", async (event2, trigger2, player2, name2) => {
                    if(trigger2.card.TAFshenwangjingtu && trigger2.targets && trigger2.targets.length > 0 && !trigger2.targets.includes(player)) {
                        const prompt = setColor("〖神王净土〗：是否要成为"+ get.translation(trigger2.card) +"的目标？");
                        const result = await player.chooseBool(prompt).set('ai', function() {
                            return get.effect(player, trigger2.card, player2, player) > 0;
                        }).forResult();
                        if (result.bool) {
                            trigger2.targets.push(player);
                            player.logSkill('TAFshenwangjingtu', player2, 'fire')
                            game.log(player, '成为了', trigger2.card, "的目标。");
                        }
                    }
                });
                /**
对选择使用的每一张卡牌，的使用事件的一次性回调。可以set所有卡牌使用事件：
"useCard0","useCard1","yingbian","useCard2","useCard"
"useCardToPlayered","useCardToTargeted"
"useCardToPlayer","useCardToTarget"
"useCard" + "Before","Begin","End","After"
"useCardTo" + "Before","Begin","End","After"
                 */
            }
        },
    },
};
export const TAF_shenhuaSkills = {
    ...TAF_shenhua_skill,
    ...TAF_shenhua_buff,
};