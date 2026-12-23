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
const TAF_anotherWorld_skill = {
    yj_langke:{//浪客
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext: "<font color= #f3c5ff>剑心</font>",
        intro: {
            onunmark: true,
            name: "<font color= #f3c5ff>剑心</font>",
            mark:function (dialog, storage, player) {
                const map = player.storage.yj_langke;
                if(!map || typeof map !== "object") {
                    const prompt = setColor("〖剑心〗：无。");
                    dialog.addText(prompt);
                } else {
                    const { seatNum , targets } = map;
                    const prompt = targets.length ? 
                        setColor("座次：" +seatNum +"。<br>") :
                        setColor("座次：" +seatNum +"。");
                    dialog.addText(prompt);
                    if(targets.length) dialog.addSmall(targets);
                }
            },
            markcount:function (storage, player) {
                const map = player.storage.yj_langke;
                if(!map || typeof map !== "object") {
                    return 0;
                } else {
                    const { seatNum , targets } = map;
                    return targets.length;
                }
            },
        },
        async init (player, skill) {
            if (game.phaseNumber > 0 || game.roundNumber > 0) {
                const num = player.getSeatNum();
                if(!player.storage.yj_langke) player.storage.yj_langke = {seatNum: num, targets: []};
                player.logSkill(skill);
                player.markSkill("yj_langke");
            }
        },
        async onremove(player, skill) {
            delete player.storage.yj_langke;
        },
        trigger:{
            player: ["enterGame","phaseBeforeEnd"],
            global: ["phaseBefore","dieAfter","lolswapSeatAfter","phaseBegin"],
        },
        persevereSkill:true,
        locked:true,
        forced:true,
        filter(event, player, name) {
            if(name === "enterGame" || name === "phaseBefore") {
                return (event.name != 'phase' || game.phaseNumber == 0);
            } else if(name === "phaseBeforeEnd") {
                const num = player.getSeatNum();
                const map = player.storage.yj_langke;
                if(map && map.seatNum && typeof map.seatNum === "number") {
                    return num != map.seatNum && (!event.skill || event.skill != 'yj_langke');
                }
                return false;
            } else if(name === "lolswapSeatAfter" || name === "dieAfter") {
                const map = player.storage.yj_langke;
                if(!map || typeof map !== "object") return false;
                const { seatNum , targets } = map;
                if(seatNum && typeof seatNum === "number") {
                    /**@type {Player[]} */
                    const otherPlayers = game.players.filter(o => o !== player);
                    if(otherPlayers.length === 0) return false;
                    const num = player.getSeatNum();
                    if(num != seatNum) {
                        if(targets.length === 0) {
                            return true;
                        } else {
                            /**@type {Player} */
                            const target = targets[0];
                            const sortedPlayers = otherPlayers.sort((a, b) => a.getSeatNum() - b.getSeatNum());
                            let nextPlayer = otherPlayers.find(p => p.getSeatNum() >= seatNum);
                            if (!nextPlayer) nextPlayer = sortedPlayers[0];
                            return target != nextPlayer;
                        }
                    } else {
                        return targets.length > 0;
                    }
                    return false;
                }
                return false;
            } else if(name === "phaseBegin") {
                const map = player.storage.yj_langke;
                if(!map || typeof map !== "object") return false;
                const { seatNum , targets } = map;
                const num = player.getSeatNum();
                const target = event.player;
                return num != seatNum && targets.includes(target);
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "enterGame" || name === "phaseBefore") {
                const num = player.getSeatNum();
                if(!player.storage.yj_langke) player.storage.yj_langke = {seatNum: num, targets: []};
                player.storage.yj_langke.seatNum = num;
                player.storage.yj_langke.targets = [];
                player.markSkill("yj_langke");
            } else if(name === "phaseBeforeEnd") {
                trigger.finish();
                game.log(player, "跳过了自身的额定回合。");
            } else if(name === "lolswapSeatAfter" || name === "dieAfter") {
                const { seatNum , targets } = player.storage.yj_langke;
                const num = player.getSeatNum();
                if(num != seatNum) {
                    /**@type {Player[]} */
                    const otherPlayers = game.players.filter(o => o !== player);
                    const sortedPlayers = otherPlayers.sort((a, b) => a.getSeatNum() - b.getSeatNum());
                    let nextPlayer = otherPlayers.find(p => p.getSeatNum() >= seatNum);
                    if (!nextPlayer) nextPlayer = sortedPlayers[0];
                    player.storage.yj_langke.targets = [nextPlayer];
                } else {
                    player.storage.yj_langke.targets = [];
                }
                player.markSkill("yj_langke");
            } else if(name === "phaseBegin") {
                await player.phase('yj_langke');
            }
        },
        group:["yj_langke_phase"],
        subSkill:{
            phase: {
                mod:{
                    maxHandcard:function(player, num) {
                        const phase = _status.event.getParent('phase');
                        if(phase && phase.skill && phase.skill === 'yj_langke' && phase.player === player) {
                            return num + 1;
                        } else {
                            return num;
                        }
                    },
                    cardUsable: function(card, player, num) {
                        if (card.name === 'sha' && player.isPhaseUsing()) {
                            const phase = _status.event.getParent('phase');
                            if(phase && phase.skill && phase.skill === 'yj_langke' && phase.player === player) {
                                return num + 1;
                            } else {
                                return num;
                            }
                        }
                        return num;
                    },
                },
                trigger: {
                    player:["phaseDrawBegin"]
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter: function(event, player) {
                    const phase = event.getParent('phase');
                    return !event.numFixed && (phase.skill && phase.skill === 'yj_langke');
                },
                async content(event, trigger, player) {
                    trigger.num ++;
                },
                sub: true,
                sourceSkill: "yj_langke",
                "_priority": -25,
            },
        },
        "_priority":0,
    },
    yj_yishan:{//一闪
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #f3c5ff>一闪</font>",
        intro: {
            content: function(storage, player) {
                const nummark = player.countMark('yj_yishan');
                return '已造成伤害次数：' + nummark;
            },
            name: "<font color= #f3c5ff>一闪</font>",
        },
        trigger:{
            source: ["damageBegin2"],
        },
        locked:true,
        filter(event, player, name) {
            if(!event.player || !event.player.isIn()) return false;
            if(!event.source || event.source !== player) return false;
            if(!event.num || event.num <= 0) return false;
            return true;
        },
        async cost(event, trigger, player) {
            player.addMark('yj_yishan', 1);
            const nummark = player.countMark('yj_yishan');
            if(nummark > 2) {
                player.clearMark('yj_yishan');
                event.result = {
                    bool: true,
                    targets: [trigger.player],
                };
            }
        },
        async content(event, trigger, player) {
            const phase = trigger.getParent('phase');
            if(phase && phase.player === player && phase.skill && phase.skill === 'yj_langke') {
                await player.draw(2);
                await trigger.player.playLOLbuff('lol_knockUp',player);
                const e_cards = trigger.player.getCards("e");
                const h_cards = trigger.player.getCards("h");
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
                    await trigger.player.discard(disCards);
                }
            } else {
                await player.draw(1);
                await trigger.player.playLOLbuff('lol_knockUp',player);
            }
        },
        "_priority":0,
    },
    yj_juexi:{//绝息
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global: ['lol_knockUp_BuffBegin'],
        },
        locked:false,
        filter(event, player, name) {
            const target = event.player;
            if(!target || !target.isIn()) return false;
            return true;
        },
        async cost(event, trigger, player) {
            const next = trigger.player.getNext();
            const previous = trigger.player.getPrevious();
            let chooseList = [];
            if(next && get.itemtype(next) === "player" && next !== player) chooseList.push(next);
            if(previous && get.itemtype(previous) === "player" && previous !== player) {
                if(next !== previous) chooseList.push(previous);
            }
            if(chooseList.length !== 2) {
                chooseList = [trigger.player];
            }
            if(chooseList.length) {
                const name = get.translation(trigger.player);
                const prompt = setColor("〖绝息〗：是否选择其中一名角色与其交换座位，并获得「"+name+"」区域内至多一张牌？");
                const resultTarget = await player.chooseTarget(prompt, 1, (card, player, target) => {
                    return chooseList.includes(target);
                }).set('ai', function (target) {
                    const att = get.attitude(player, trigger.player);
                    if(att >= 2) {
                        return false;
                    } else {
                        const index = Math.floor(Math.random() * chooseList.length);
                        const findtarget = chooseList[index];
                        return findtarget === target;
                    }
                    //这个AI不对。但是随机跑得了。
                }).forResult();
                if(resultTarget.bool) {
                    const target = resultTarget.targets[0];
                    event.result = {
                        bool: true,
                        target: target,
                        targets: [target],
                        cost_data: target,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const target = event.cost_data;
            if(target && get.itemtype(target) === "player") {
                await player.lolswapSeat(target);
                const gainCards = trigger.player.getGainableCards(player, "he");
                if(gainCards.length > 0) {
                    await player.gainPlayerCard(trigger.player, 1, "he", true);
                }
            }
        },
        "_priority":0,
    },
    //白月魁
    yj_guwu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player: ["phaseAnyBegin","phaseAnyEnd",],
        },
        locked:true,
        forced:true,
        async init (player, skill) {
            if (!player.yj_liuhe_map) player.yj_liuhe_map = {
                phaselist: ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'],
                last偶数牌: null,
                last奇数牌: null,
            };
        },
        filter(event, player, name) {
            if (!player.yj_liuhe_map) return false;
            const phaselist = player.yj_liuhe_map.phaselist;
            if (!phaselist || !Array.isArray(phaselist)) return false;
            const NowPlayer = _status.currentPhase;
            if (!NowPlayer || NowPlayer !== player) return false;
            const allPileCards = extGet.cardsForm();
            if(!allPileCards || allPileCards.length === 0) return false;
            for (const card of allPileCards) {
                const number = get.number(card);
                if(number && typeof number === "number") {
                    const 首位 = parseInt(number.toString()[0]);
                    if(首位 >= 1 && 首位 <= 6) {
                        if(name.endsWith("Begin")) {
                            const fristphase = phaselist[0];
                            return name === fristphase + "Begin";
                        } else if(name.endsWith("End")) {
                            const lastphase = phaselist[phaselist.length - 1];
                            return name === lastphase + "End";
                        }
                    }
                }
            }
            return false;
        },
        async content(event, trigger, player) {
            const time = event.triggername;
            if(time.endsWith("Begin")) {
                const phaselist = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
                const prompt = setColor("〖古武〗：请选择一个阶段随机获得一张该阶段的「六合」牌：");
                const result = await player.chooseControl(phaselist).set('prompt', prompt).set ("ai", control => {
                    return extFunction.randomGet(phaselist);
                }).forResult();
                const phase = result.control;
                const index = phaselist.indexOf(phase);
                const allPileCards = extGet.cardsForm();
                const selectedCards = [];
                for (const card of allPileCards) {
                    const number = get.number(card);
                    if(number && typeof number === "number") {
                        const 首位 = parseInt(number.toString()[0]);
                        if(首位 === index + 1) {
                            selectedCards.push(card);
                            break;
                        }
                    }
                }
                if(selectedCards.length) await player.gain(selectedCards, 'gain2');
                const card = player.getEquip('TAF_xuanbing');
                if(!card && player.canEquip('TAF_xuanbing',true)) {
                    const newCard = game.createCard('TAF_xuanbing', 'spade', 1);
                    player.$gain2(newCard);
                    await player.equip(newCard);
                }
            } else if(time.endsWith("End")) {
                const allPileCards = extGet.cardsForm();
                const selectedCards = [], usedNum = [];
                for (const card of allPileCards) {
                    const number = get.number(card);
                    if(number && typeof number === "number") {
                        if(usedNum.includes(number)) continue;
                        const 首位 = parseInt(number.toString()[0]);
                        if(首位 >= 1 && 首位 <= 6 && !selectedCards.includes(card)) {
                            selectedCards.push(card);
                            usedNum.push(number);
                        }
                    }
                    if(selectedCards.length >= 2) break;
                }
                if(selectedCards.length > 0) await player.gain(selectedCards, 'gain2');
            }
        },
        "_priority":0,
    },
    yj_liuhe:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiOrder:function (player, card, num) {
                /*** @type {Card[]} */
                const LiuHeCards = get.info("yj_liuhe").getLiuHeCards(player);
                if(!LiuHeCards || LiuHeCards.length === 0) return;
                if(!LiuHeCards.includes(card)) return;
                const getShouyi = (card) => {
                    let shouyi = 0;
                    const number = get.number(card);
                    const filter = () => {
                        if(number % 2 === 0) {//偶数
                            return player.yj_liuhe_map.last奇数牌 !== null && typeof player.yj_liuhe_map.last奇数牌 === "number";
                        } else {//奇数
                            return player.yj_liuhe_map.last偶数牌 !== null && typeof player.yj_liuhe_map.last偶数牌 === "number";
                        }
                    };
                    if(!filter()) return shouyi;
                    const isEven = number % 2 === 0;
                    const lastIndex = isEven ? player.yj_liuhe_map.last奇数牌 : player.yj_liuhe_map.last偶数牌;
                    const 首位 = parseInt(number.toString()[0]);
                    if(首位 - lastIndex === 0) {
                        shouyi = 1;
                    } else {
                        const cards = player.getCards("h");
                        const numchange = Math.abs(首位 - lastIndex);
                        const getAliveBool = Boolean(player.getAliveBool(2,'allFriends'));
                        shouyi = numchange > cards.length ? (numchange - cards.length) : (getAliveBool ? 0.5 : numchange - cards.length);
                    }
                    return shouyi;
                };
                const shouyi = getShouyi(card);
                return shouyi >= 1 ? num * (shouyi + 1) : Math.max(0.5, num + shouyi);
            },
        },
        async init (player, skill) {
            if (!player.yj_liuhe_map) player.yj_liuhe_map = {
                phaselist: ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'],
                last偶数牌: null,
                last奇数牌: null,
            };
        },
        async onremove(player, skill) {

        },
        mark: true,
        marktext: "<font color= #f3c5ff>六合</font>",
        intro: {
            name:"<font color= #f3c5ff>六合</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                const phaselist = player.yj_liuhe_map.phaselist;
                const start = "〖六合〗：<br>";
                const prompt = "「" + phaselist.map(name => get.translation(name)).join("丨") + "」<br>";
                const 偶数Num = typeof player.yj_liuhe_map.last偶数牌 === "number"? player.yj_liuhe_map.last偶数牌 : 0;
                const 奇数Num = typeof player.yj_liuhe_map.last奇数牌 === "number"? player.yj_liuhe_map.last奇数牌 : 0;
                const prompt2 = "last偶数牌首位：" + 偶数Num + "；<br>";
                const prompt3 = "last奇数牌首位：" + 奇数Num + "。";
                const result1 = setColor(start + prompt + prompt2 + prompt3);
                const result2 = setColor(start + prompt2 + prompt3);
                if (player.isUnderControl(true)) {
                    dialog.addText(result1);
                } else {
                    dialog.addText(result2);
                }
            },
            markcount:function(storage, player) {

            },
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        locked:false,
        filter(event, player, name) {
            const number = get.number(event.card);
            if(!number || typeof number !== "number") return false;
            const 首位 = parseInt(number.toString()[0]);
            return 首位 >= 1 && 首位 <= 6;
        },
        async cost(event, trigger, player) {
            const number = get.number(trigger.card);
            const 首位 = parseInt(number.toString()[0]);
            const step1 = () => {
                if(number % 2 === 0) {//偶数
                    player.yj_liuhe_map.last偶数牌 = 首位;
                } else {//奇数
                    player.yj_liuhe_map.last奇数牌 = 首位;
                }
            };
            step1();
            const step2 = () => {
                const filter = () => {
                    if(number % 2 === 0) {//偶数
                        return player.yj_liuhe_map.last奇数牌 !== null && typeof player.yj_liuhe_map.last奇数牌 === "number";
                    } else {//奇数
                        return player.yj_liuhe_map.last偶数牌 !== null && typeof player.yj_liuhe_map.last偶数牌 === "number";
                    }
                };
                if(!filter()) return null;
                return number % 2 === 0 ? '偶数' : '奇数';
            };
            const result = step2();
            if(result === null) return;
            event.result = {
                bool: true,
                cost_data: result,
            };
        },
        async content(event, trigger, player) {
            const phaselist = player.yj_liuhe_map.phaselist, number = get.number(trigger.card);
            const 首位 = parseInt(number.toString()[0]);
            const result = event.cost_data;
            
            if(result && (result === '偶数' || result === '奇数')) {
                const isEven = result === '偶数';
                const lastIndex = isEven ? player.yj_liuhe_map.last奇数牌 : player.yj_liuhe_map.last偶数牌;
                
                if(首位 !== lastIndex) {
                    const index首位 = 首位 - 1;
                    const indexLast = lastIndex - 1;
                    const phase1 = phaselist[index首位], phase2 = phaselist[indexLast];
                    player.yj_liuhe_map.phaselist[index首位] = phase2;
                    player.yj_liuhe_map.phaselist[indexLast] = phase1;
                    player.markSkill('yj_liuhe');
                }
                const NowPhase = trigger.getParent("phase");
                if(NowPhase && NowPhase.player && NowPhase.player === player && NowPhase.phaseList) {
                    /**@type {string[]}} */
                    const NowPhaseList = NowPhase.phaseList;
                    /**@type {string[]}} */
                    const toChangeList = player.yj_liuhe_map.phaselist;
                    const sortOldphaselist = [];
                    for (let i = 0; i < toChangeList.length; i++) {
                        const newPhase = toChangeList[i];
                        const findPhases = NowPhaseList.filter(oldPhase => (oldPhase.includes(newPhase) || oldPhase === newPhase));
                        if(findPhases.length) {
                            sortOldphaselist.push(...findPhases)
                        }
                    }
                    const otherPhaseList = NowPhaseList.filter(oldPhase => !sortOldphaselist.includes(oldPhase));
                    const endPhaseList = sortOldphaselist.concat(otherPhaseList);
                    NowPhase.phaseList = endPhaseList;
                }
                const numchange = Math.abs(首位 - lastIndex);
                if(numchange === 0) {
                    await player.draw();
                } else {
                    await player.changeCardsTo(numchange);
                }
            }
        },
        /*** @param {Player} player */
        getLiuHeCards(player) {
            /*** @type {Card[]} */
            const LiuHeCards = [];
            if (!player.yj_liuhe_map) return LiuHeCards;
            if (!player.yj_liuhe_map.phaselist || !Array.isArray(player.yj_liuhe_map.phaselist)) return LiuHeCards;
            const cards = player.getCards("hs");
            if(cards.length === 0) return LiuHeCards;
            for (const card of cards) {
                const number = get.number(card);
                if(!number || typeof number !== "number") continue;
                const 首位 = parseInt(number.toString()[0]);
                if(首位 < 1 || 首位 > 6) continue;
                LiuHeCards.push(card);
            }
            return LiuHeCards;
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
                const phaselist = player.yj_liuhe_map.phaselist;
                const start = "〖六合〗：<br>";
                const prompt = "「" + phaselist.map(name => get.translation(name)).join("丨") + "」<br>";
                const 偶数Num = typeof player.yj_liuhe_map.last偶数牌 === "number"? player.yj_liuhe_map.last偶数牌 : 0;
                const 奇数Num = typeof player.yj_liuhe_map.last奇数牌 === "number"? player.yj_liuhe_map.last奇数牌 : 0;
                const 偶数phase = typeof player.yj_liuhe_map.last偶数牌 === "number"? "「" + get.translation(phaselist[偶数Num - 1]) + "」" : "暂无";
                const 奇数phase = typeof player.yj_liuhe_map.last奇数牌 === "number"? "「" + get.translation(phaselist[奇数Num - 1]) + "」" : "暂无";
                const prompt2 = "last偶数牌首位：" + 偶数Num + "、" + 偶数phase + "；<br>";
                const prompt3 = "last奇数牌首位：" + 奇数Num + "、" + 奇数phase + "。";
                const result = setColor(start + prompt + prompt2 + prompt3);
                event.prompt = result;
            }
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
            effect:{
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, 'damage') && get.attitude(player, target) >= 2) return;
                    if (get.type(card) === "delay" && get.attitude(player, target) >= 2) return;
                    /*** @type {Card[]} */
                    const LiuHeCards = get.info("yj_liuhe").getLiuHeCards(player);
                    if(LiuHeCards && LiuHeCards.length) {
                        if (card && card.cards && card.cards.length === 1) {
                            const effectcard = card.cards[0];
                            if (LiuHeCards.includes(effectcard)) {
                                const number = get.number(effectcard);
                                if(number && typeof number === "number") {
                                    const getShouyi = (card) => {
                                        let shouyi = 0;
                                        const number = get.number(card);
                                        const filter = () => {
                                            if(number % 2 === 0) {//偶数
                                                return player.yj_liuhe_map.last奇数牌 !== null && typeof player.yj_liuhe_map.last奇数牌 === "number";
                                            } else {//奇数
                                                return player.yj_liuhe_map.last偶数牌 !== null && typeof player.yj_liuhe_map.last偶数牌 === "number";
                                            }
                                        };
                                        if(!filter()) return shouyi;
                                        const isEven = number % 2 === 0;
                                        const lastIndex = isEven ? player.yj_liuhe_map.last奇数牌 : player.yj_liuhe_map.last偶数牌;
                                        const 首位 = parseInt(number.toString()[0]);
                                        if(首位 - lastIndex === 0) {
                                            shouyi = 1;
                                        } else {
                                            const cards = player.getCards("h");
                                            const numchange = Math.abs(首位 - lastIndex);
                                            const getAliveBool = Boolean(player.getAliveBool(2,'allFriends'));
                                            shouyi = numchange > cards.length ? (numchange - cards.length) : (getAliveBool ? 0.5 : numchange - cards.length);
                                        }
                                        return shouyi;
                                    };
                                    const shouyi = getShouyi(effectcard);
                                    return [1, Math.max(0.25, shouyi)] 
                                }
                            }
                        }
                    }
                },
            },
        },
        group: [ "yj_liuhe_change" ],
        subSkill:{
            change: {
                trigger: {
                    player:["phaseBeforeStart"],
                    global: ["gameDrawAfter","equipAfter","addJudgeAfter","loseAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
                },
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter: function(event, player, name) {
                    if(name === "phaseBeforeStart") {
                        return player.yj_liuhe_map && player.yj_liuhe_map.phaselist;
                    } else {
                        /*** @type {Card[]} */
                        const LiuHeCards = get.info("yj_liuhe").getLiuHeCards(player);
                        if(!LiuHeCards || LiuHeCards.length === 0) return false;
                        for (const card of LiuHeCards) {
                            const number = get.number(card);
                            const 首位 = parseInt(number.toString()[0]);
                            const phaselist = player.yj_liuhe_map.phaselist;
                            const phase = phaselist[首位 - 1];
                            if(!card.hasGaintag(phase)) return true;
                        }
                        return false;
                    }
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if(time === "phaseBeforeStart") {
                        /**@type {string[]}} */
                        const NowPhaseList = trigger.phaseList;
                        /**@type {string[]}} */
                        const toChangeList = player.yj_liuhe_map.phaselist;
                        const sortOldphaselist = [];
                        for (let i = 0; i < toChangeList.length; i++) {
                            const newPhase = toChangeList[i];
                            const findPhases = NowPhaseList.filter(oldPhase => (oldPhase.includes(newPhase) || oldPhase === newPhase));
                            if(findPhases.length) {
                                sortOldphaselist.push(...findPhases)
                            }
                        }
                        const otherPhaseList = NowPhaseList.filter(oldPhase => !sortOldphaselist.includes(oldPhase));
                        const endPhaseList = sortOldphaselist.concat(otherPhaseList);
                        trigger.phaseList = endPhaseList;
                    } else {
                        const updateTags = () => {
                            const LiuHeCards = get.info("yj_liuhe").getLiuHeCards(player);
                            const phaselist = player.yj_liuhe_map.phaselist;
                            for (const name of phaselist) {
                                player.removeGaintag(name);
                            }
                            for (const card of LiuHeCards) {
                                const number = get.number(card);
                                const 首位 = parseInt(number.toString()[0]);
                                const phase = phaselist[首位 - 1];
                                player.addGaintag(card, phase);
                            }
                        };
                        updateTags();
                    }
                },
                sub: true,
                sourceSkill: "yj_liuhe",
                "_priority": -510,
            },
        },
        "_priority":0,
    },
    yj_guiyuan:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["yj_liuheAfter"],
        },
        skillInfo: '因〖六合〗调整致自身「六大阶段」均不在额定次序后，可重置自身「六大阶段」次序并将手牌随机调至为不同点数的六张牌，然后可对一名其他角色使用一张〖轮回之钥〗。',
        locked:false,
        async init (player, skill) {
            if (!player.yj_liuhe_map) player.yj_liuhe_map = {
                phaselist: ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'],
                last偶数牌: null,
                last奇数牌: null,
            };
        },
        filter(event, player, name) {
            if(!player.hasSkill('yj_liuhe', null, null, false)) return false;
            if (!player.yj_liuhe_map) return false;
            if (!player.yj_liuhe_map.phaselist || !Array.isArray(player.yj_liuhe_map.phaselist)) return false;
            const normalphaselist = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
            const phaselist = player.yj_liuhe_map.phaselist;
            return normalphaselist.every((phase, index) => phase !== phaselist[index]);
        },
        async changeCards(player, changeTo = 6) {
            const change = {
                async one() {
                    const selectedCards = [];
                    const cards_h = player.getCards('h').slice();
                    function shuffle(array) {
                        for (let i = array.length - 1; i > 0; i--) {
                            const j = Math.floor(Math.random() * (i + 1));
                            [array[i], array[j]] = [array[j], array[i]];
                        }
                    }
                    shuffle(cards_h);
                    for (const card of cards_h) {
                        const info = get.number(card);
                        if (info) {
                            if (!selectedCards.some(c => get.number(c) === info)) {
                                selectedCards.push(card);
                            }
                        }
                    }
                    const otherCards = player.getCards('h').filter(card =>!selectedCards.includes(card));
                    await player.discard(otherCards);
                },
                async two() {
                    const cards_h2 = player.getCards('h').slice();
                    if (cards_h2.length > changeTo) {
                        await player.chooseToDiscard(cards_h2.length - changeTo, 'h', true);
                    } else if (cards_h2.length < changeTo) {
                        const uniqueNumbers = [...new Set(cards_h2.map(card => get.number(card)))];
                        const drawnum = changeTo - cards_h2.length;
                        const selectedCards = [];
                        for (const card of player.getCardsform_new()) {
                            const info = get.number(card);
                            if (info) {
                                if (selectedCards.length >= drawnum) break;
                                if (!uniqueNumbers.includes(info)) {
                                    if (!selectedCards.some(c => get.number(c) === info)) {
                                        selectedCards.push(card);
                                    }
                                }
                            }
                        }
                        if (selectedCards.length > 0) {
                            await player.gain(selectedCards);
                        }
                    }
                },
            }
            await change.one();
            await change.two();
        },
        async cost(event, trigger, player) {
            const prompt = setColor('〖归元〗：是否要重置自身六大阶段顺序并将手牌随机调至为不同点数的六张牌，然后可对一名其他角色使用一张〖轮回之钥〗？');
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return true;
            }).forResult();
        },
        async content(event, trigger, player) {
            player.yj_liuhe_map.phaselist = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
            const NowPhase = trigger.getParent("phase");
            if(NowPhase && NowPhase.player && NowPhase.player === player && NowPhase.phaseList) {
                NowPhase.phaseList = player.yj_liuhe_map.phaselist;
            }
            await get.info("yj_guiyuan").changeCards(player);
            await player.viewAsToUse("TAF_lunhuizhiyao");
            player.markSkill('yj_liuhe');
        },
        "_priority":0,
    },
    //王玄甫
    yj_daozhun:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: "die",
        },
        shenyinSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.shenyinSkill) return ['神隐技'];
            return [];
        },
        charlotte: true,
        forceDie:true,
        forced: true,
        async init (player, skill) {
            get.info("yj_tianxuanxinglin").updateTianxuanxinglin();
            player.logSkill('yj_daozhun')
            player.$fullscreenpop("天璇星临", "shenmm");
            game.addGlobalSkill('yj_tianxuanxinglin');
        },
        async onremove (player, skill) {

        },
        filter(event, player) {
            return true;
        },
        async content(event, trigger, player) {
            const daozuns = game.players.filter(o => {
                o.isAlive() && o.hasSkill('yj_daozhun', null, null, false)
            });
            if(!daozuns.length) {
                get.info("yj_tianxuanxinglin").updateTianxuanxinglin("clear");
                player.$fullscreenpop("天璇星临", "shenmm");
                game.removeGlobalSkill('yj_tianxuanxinglin');
            }
        },
        "_priority":0,
    },
    yj_jingjian:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext:"<font color= #f3c5ff>镜鉴</font>",
        intro:{
            content:function (storage, player, skill) {
                const ownedSkills = lib.character[player.name][3] || [];
                const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                const dislist = skills.filter(s => !ownedSkills.includes(s) && !openedSkills.includes(s) && !foreverOpened.includes(s));
                const getAllOpened = skills.filter(s => !dislist.includes(s));
                const str1 =  setColor("未解放：") + get.translation(dislist) + "。<br>";
                const str2 =  setColor("已解放：") + get.translation(getAllOpened) + "。<br>";
                return str1 + str2;
            },
            markcount:function(storage, player) {
                const ownedSkills = lib.character[player.name][3] || [];
                const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                const dislist = skills.filter(s => !ownedSkills.includes(s) && !openedSkills.includes(s) && !foreverOpened.includes(s));
                const getAllOpened = skills.filter(s => !dislist.includes(s));
                return getAllOpened.length || 0;
            },
            onunmark:true,
            name:"<font color= #f3c5ff>镜鉴</font>",
        },
        trigger:{
            global: [
                "useSkill","logSkillBegin", "useCardAfter","damageAfter",
                "phaseEnd",
            ],
        },
        persevereSkill: true,
        locked:false,
        async init (player, skill) {
            if(!player.yj_jingjian) player.yj_jingjian = { 
                skills: [], 
                openedSkills: [],
                foreverOpened: [],
                cards: [], 
                damageType: [],
                usedCards: [],
            };
            player.addSkill('yj_jingjian_clear');
            player.addSkill('yj_jingjian_copy');
        },
        async onremove(player, skill) {
            player.removeSkill('yj_jingjian_clear');
            player.removeSkill('yj_jingjian_copy');
        },
        filter(event, player, name) {
            const target = _status.currentPhase;
            if (name === "useSkill" || name === "logSkillBegin") {
                if (!target || event.player !== target) return false;
                if (event.player === player) return false;
                const skill = get.sourceSkillFor(event);
                if (skill && lib.skill[skill].NihilismSkill) return false;
                const ownedNowSkills = event.player.countSkills().filter(s => {
                    const categories = get.skillCategoriesOf(skill, event.player);
                    return !categories.includes("将灵技") && !lib.skill[s].NihilismSkill;
                }) || [];
                return skill && ownedNowSkills.includes(skill) && !player.yj_jingjian.skills.includes(skill);
            } else if (name === "useCardAfter") {
                if (!target || event.player !== target) return false;
                if (event.player === player) return false;
                const cardinfo = get.info(event.card, false);
                if (cardinfo.allowMultiple === false) return false;
                if (cardinfo.multitarget === false) return false;
                const name = event.card?.name, nature = event.card?.nature || "";
                return !player.yj_jingjian.cards.some(c => c.name === name && c.nature === nature);
            } else if (name === "damageAfter") {
                const source = event.source;
                if (!target || !source || source !== target) return false;
                if (source === player) return false;
                return event.num > 0 && event.nature && !player.yj_jingjian.damageType.includes(event.nature);
            } else if (name === "phaseEnd") {
                if (event.player === player) return false;
                const set = {
                    filter1: function () {//技能
                        const ownedNowSkills = event.player.countSkills().filter(s => {
                            const categories = get.skillCategoriesOf(s, event.player);
                            return !categories.includes("将灵技") && !lib.skill[s].NihilismSkill;
                        }) || [];
                        const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                        const canOpens = skills.filter(s => ownedNowSkills.includes(s) && !openedSkills.includes(s) && !foreverOpened.includes(s));
                        return canOpens.length > 0;
                    },
                    filter2: function () {//卡牌
                        const ViewAs = player.yj_jingjian?.cards || [];
                        if (!ViewAs.length) return false;
                        for (const card of ViewAs) {
                            if (player.hasUseTarget(card)) return true;
                        }
                        return false;
                    },
                    filter3: function () {//属性
                        const damageType = player.yj_jingjian?.damageType || [];
                        return damageType.length > 0 && game.filterPlayer(o => o.isIn()).length > 0;
                    },
                };
                return set.filter1() || set.filter2() || set.filter3();
            }
            return false;
        },
        async cost(event, trigger, player) {
            const time = event.triggername;
            const map = { 
                type: null, 
                targets: [], //log日志。
                copy: [], 
                useSkill: {
                    "技能": [],
                    "卡牌": [],
                    "属性": { natures: [], targets: [] },
                }
            };
            if (time === "useSkill" || time === "logSkillBegin") {
                const skill = get.sourceSkillFor(trigger);
                const ownedNowSkills = trigger.player.countSkills().filter(s => {
                    const categories = get.skillCategoriesOf(s, trigger.player);
                    return !categories.includes("将灵技") && !lib.skill[s].NihilismSkill;
                }) || [];
                if (skill && ownedNowSkills.includes(skill) && !player.yj_jingjian.skills.includes(skill)) {
                    map.type = "技能";
                    if (trigger.player && !map.targets.includes(trigger.player)) {
                        map.targets.push(trigger.player);
                    }
                    map.copy.push(skill);
                }
            } else if (time === "useCardAfter") {
                const card = trigger.card;
                const Vcard = {name: card.name, nature: card.nature || "", isCard: true, yj_jingjian: true};
                if (!player.yj_jingjian.cards.some(c => c.name === Vcard.name && c.nature === Vcard.nature)) {
                    map.type = "卡牌";
                    if (trigger.player && !map.targets.includes(trigger.player)) {
                        map.targets.push(trigger.player);
                    }
                    map.copy.push(Vcard);
                }
            } else if (time === "damageAfter") {
                const nature = trigger.nature;
                if(nature && !player.yj_jingjian.damageType.includes(nature)) {
                    map.type = "属性";
                    if (trigger.source && !map.targets.includes(trigger.source)) {
                        map.targets.push(trigger.source);
                    }
                    map.copy.push(nature);
                }
            } else if (time === "phaseEnd") {
                const set = {
                    func1: function () {//技能
                        const ownedNowSkills = trigger.player.countSkills().filter(s => {
                            const categories = get.skillCategoriesOf(s, trigger.player);
                            return !categories.includes("将灵技") && !lib.skill[s].NihilismSkill;
                        }) || [];
                        const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                        const canOpens = skills.filter(s => ownedNowSkills.includes(s) && !openedSkills.includes(s) && !foreverOpened.includes(s));
                        return canOpens;
                    },
                    func2: function () {//卡牌
                        let list = [];
                        const ViewAs = player.yj_jingjian?.cards || [];
                        if (!ViewAs.length) return list;
                        for (const card of ViewAs) {
                            if (player.hasUseTarget(card)) {
                                const type = get.type(card);
                                list.push([type, '', card.name, card.nature]);
                            }
                        }
                        return list;
                    },
                    func3: function () {//属性
                        let list = [];
                        const damageType = player.yj_jingjian?.damageType || [];
                        if (damageType.length > 0 && game.filterPlayer(o => o.isIn()).length > 0) {
                            list.push(...damageType);
                        }
                        return list;
                    },
                };
                if (set.func1().length) {
                    const prompt = setColor("〖镜鉴〗：请选择临时解放一个已记录技能，直到你发动该技能后：");
                    const Controlresult = await player.chooseControl(set.func1()).set('prompt', prompt).set ("ai", () => {
                        return set.func1().randomGet();
                    }).set("forced", true).forResult();
                    map.type = "镜鉴";
                    if (trigger.player && !map.targets.includes(trigger.player)) {
                        map.targets.push(trigger.player);//log日志。
                    }
                    map.useSkill.技能.push(Controlresult.control);
                }
                if (set.func2().length) {
                    await player.draw();
                    const prompt = setColor("〖镜鉴〗：请选择视为使用一张牌：");
                    const result = await player.chooseButton([ prompt, [set.func2(), "vcard"]]).set("ai", function (button) {
                        const Vcards = [];
                        const ViewAs = player.yj_jingjian?.cards || [];
                        for (const card of ViewAs) {
                            if (player.hasUseTarget(card)) {
                                Vcards.push(card);
                            }
                        }
                        const sorted = Vcards.sort((a, b) => player.getUseValue(b) - player.getUseValue(a));
                        return button.link[2] === sorted[0].name && button.link[3] === sorted[0].nature;
                    }).set('forced', true).forResult();
                    if (result.bool) {
                        const Vcard = { name: result.links[0][2], nature: result.links[0][3], isCard: true, yj_jingjian: true };
                        map.type = "镜鉴";
                        map.useSkill.卡牌.push(Vcard);
                    }
                }
                if (set.func3().length && game.filterPlayer(o => o.isIn()).length > 0) {
                    const fanyi = set.func3().map(n => get.translation(n)).join("丨");
                    const prompt1 = setColor("〖镜鉴〗：请选择一名角色对其造成一点「" + fanyi + "」属性伤害。");
                    const prompt2 = setColor("〖镜鉴〗：请选择一名角色对其造成一点随机属性伤害：「" + fanyi + "」");
                    const prompt = set.func3().length > 1 ? prompt2 : prompt1;
                    const resultTarget = await player.chooseTarget(prompt, 1, function (card, player, target) {
                        return game.filterPlayer(o => o.isIn()).includes(target);
                    }).set('ai', function (target) {
                        const nature = set.func3().randomGet();
                        return get.damageEffect(target, player, player, nature);
                    }).set('forced', true).forResult();
                    if (resultTarget.bool) {
                        map.type = "镜鉴";
                        if (!map.targets.includes(resultTarget.targets[0])) {
                            map.targets.push(resultTarget.targets[0]);//log日志。
                        }
                        map.useSkill.属性.natures.push(...set.func3());
                        map.useSkill.属性.targets.push(resultTarget.targets[0]);
                    }
                }
            }
            if (map.type && (map.copy.length > 0 || map.useSkill.技能.length > 0 || map.useSkill.卡牌.length > 0 || (map.useSkill.属性.natures.length > 0 && map.useSkill.属性.targets.length > 0))) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志。
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {type, copy, useSkill} = event.cost_data;
            if(type) {
                switch (type) {
                    case "技能":
                        if(copy.length) player.yj_jingjian.skills.push(copy[0]);
                        break;
                    case "卡牌":
                        if(copy.length) player.yj_jingjian.cards.push(copy[0]);
                        break;
                    case "属性":
                        if(copy.length) player.yj_jingjian.damageType.push(copy[0]);
                        break;
                    case "镜鉴":
                        if (useSkill?.技能.length) {
                            player.yj_jingjian.openedSkills.push(useSkill.技能[0]);
                            const fanyi = "「" + get.translation(useSkill.技能[0])+ "」";
                            player.addSkill(useSkill.技能[0]);
                            player.markSkill('yj_jingjian');
                            game.log(player, setColor("临时解放了技能：" + fanyi + "。"));
                        }
                        if (useSkill?.卡牌.length) {
                            const Vcard = useSkill.卡牌[0];
                            if (!player.yj_jingjian.usedCards.some(c => c.name === Vcard.name && c.nature === Vcard.nature)) {
                                player.yj_jingjian.usedCards.push(Vcard);
                            }
                            await player.chooseUseTarget(Vcard, true, false);
                        }
                        if (useSkill?.属性?.natures.length > 0 && useSkill?.属性?.targets.length > 0) {
                            const target = useSkill.属性.targets[0];
                            const nature = useSkill.属性.natures.randomGet();
                            await target.damage(1, 'nocard', nature, player);
                        }
                        break;
                    default:
                        break;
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
        subSkill:{
            copy: {
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init (player, skill) {
                    if(!player.yj_jingjian) player.yj_jingjian = { 
                        skills: [], 
                        openedSkills: [],
                        foreverOpened: [],
                        cards: [], 
                        damageType: [],
                        usedCards: [],
                    };
                    player.addSkillBlocker(skill);
                    player.addTip(skill, "镜鉴");
                },
                onremove:function (player, skill) {
                    player.unmarkSkill(skill);
                    player.removeSkillBlocker(skill);
                    player.removeTip(skill);
                },
                skillBlocker:function (skill, player) {
                    const ownedSkills = lib.character[player.name][3] || [];
                    const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                    const dislist = skills.filter(s => !ownedSkills.includes(s) && !openedSkills.includes(s) && !foreverOpened.includes(s));
                    return dislist.includes(skill);
                },
                sub: true,
                sourceSkill: "yj_jingjian",
                "_priority": Infinity,
            },
            clear: {
                audio: false,
                trigger: {
                    global: ["phaseAfter"],
                    player: ["useSkill","logSkillBegin"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init (player, skill) {
                    if(!player.yj_jingjian) player.yj_jingjian = { 
                        skills: [], 
                        openedSkills: [],
                        foreverOpened: [],
                        cards: [], 
                        damageType: [],
                        usedCards: [],
                    };
                },
                filter(event, player, name) {
                    if (name === "phaseAfter") {
                        return true;
                    } else if (name === "useSkill" || name === "logSkillBegin") {
                        const skill = get.sourceSkillFor(event);
                        const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
                        return skill && skills.includes(skill) && openedSkills.includes(skill) && !foreverOpened.includes(skill);
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if (time === "phaseAfter") {
                        player.yj_jingjian.cards = [];
                        player.yj_jingjian.damageType = [];
                    } else if (time === "useSkill" || time === "logSkillBegin") {
                        const skill = get.sourceSkillFor(trigger);
                        player.yj_jingjian.openedSkills = player.yj_jingjian.openedSkills.filter(s => s!== skill);
                        if(player.hasSkill('yj_jingjian')) {
                            player.logSkill('yj_jingjian');
                            player.markSkill("yj_jingjian");
                            player.removeSkill(skill);
                            const fanyi = "「" + get.translation(skill)+ "」";
                            game.log(player, setColor("移除了一个已解放的技能：" + fanyi + "。"));
                        }
                    }
                },
                sub: true,
                sourceSkill: "yj_jingjian",
                "_priority": Infinity,
            },
        },
        "_priority":23,
    },
    yj_wanxiang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #f3c5ff>万象</font>",
        intro: {
            content: "limited",
            name: "<font color= #f3c5ff>万象</font>",
        },
        enable: "phaseUse",
        limited: true,
        skillAnimation: "epic",
        animationColor: "thunder",
        async init (player, skill) {
            get.info("yj_tianxuanxinglin").updateTianxuanxinglin();
            if(!player.storage.yj_wanxiang) player.storage.yj_wanxiang = false;
            if(!player.yj_jingjian) player.yj_jingjian = { 
                skills: [], 
                openedSkills: [],
                foreverOpened: [],
                cards: [], 
                damageType: [],
                usedCards: [], 
            };
        },
        filter(event, player, name) {
            const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
            const canforeverOpens = skills.filter(s => !foreverOpened.includes(s));
            return canforeverOpens.length > 0 && _status.tianxuanxinglin && _status.tianxuanxinglin > 0;
        },
        filterSkills(skills, type = "value") {
            if (typeof skills === "string") skills = [skills];
            if (skills.length === 0) return [];
            const filterSkills = skills.filter(skill => {
                const info = get.info(skill);
                const fanyi = lib.translate[skill];
                const fanyiInfo = lib.translate[skill + "_info"];
                return info && fanyi && fanyiInfo;
            });
            if (!filterSkills || !filterSkills.length) return [];
            if (type === "value") {//转化类技能、视为技、有AI收益的技能：优先？
                const getBasetValues = [];
                for (const skill of filterSkills) {
                    const info1 = lib.skill[skill]?.viewAs;
                    const info2 = lib.skill[skill]?.chooseButton;
                    const effect = lib.skill[skill]?.ai?.effect;
                    const fanyi = lib.translate[skill + "_info"];
                    if (info1 && !getBasetValues.includes(skill)) {
                        getBasetValues.push(skill);
                    }
                    if (info2 && !getBasetValues.includes(skill)) {
                        getBasetValues.push(skill);
                    }
                    if (effect && (typeof effect.player === 'function' || typeof effect.target === 'function')) {
                        if (!getBasetValues.includes(skill)) {
                            getBasetValues.push(skill);
                        }
                    }
                    if (fanyi && typeof fanyi === "string") {
                        const hasViewAs = /视为使用/.test(fanyi);
                        if (hasViewAs && !getBasetValues.includes(skill)) {
                            getBasetValues.push(skill);
                        }
                    }
                }
                return getBasetValues;//调试成功
            } else {
                return filterSkills;
            }
        },
        async content(event, trigger, player) {
            player.storage.yj_wanxiang = true;
            player.awakenSkill(event.name);
            const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
            const canforeverOpens = skills.filter(s => !foreverOpened.includes(s));
            const lists = [];
            for (const skill of canforeverOpens) {
                const name = lib.translate[skill] || '无';
                const info = lib.translate[skill + '_info'] || '无';
                const str = setColor("〖"+name+"〗：" + info);
                lists.push(str);
            }
            if(!lists.length) return;
            const chooseNum = Math.min(_status.tianxuanxinglin, lists.length, 4);
            const prompt = setColor("〖万象〗：请选择至多" + get.cnNumber(chooseNum) + "个技能，进行永久解放。");
            const result = await player.chooseButton([prompt,
                [lists.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                return true;
            }).set("selectButton", chooseNum).set("ai", function (button) {
                //const valueskills = get.info("yj_wanxiang").filterSkills(canforeverOpens, "value");
                //待定！
            }).set('forced', true).forResult();
            if (result.bool) {
                const Indexs = result.links;
                const selectedSkills = Indexs.map(index => canforeverOpens[index]);
                player.yj_jingjian.foreverOpened.push(...selectedSkills);
                for (const skill of selectedSkills) {
                    player.addSkill(skill);
                }
                const skillNames = "「" + selectedSkills.map(skill => get.translation(skill)).join("丨") + "」";
                game.log(player, setColor("永久解放了" + skillNames + "。"));
            }
            const usedCards = player.yj_jingjian?.usedCards || [];
            if (usedCards.length) {
                const getCards = [];
                const addedCards = new Set();
                const allPilesCards = player.getCardsform_new();
                for (const card of allPilesCards) {
                    const name = card.name;
                    const nature = card?.nature || "";
                    const cardKey = `${name}_${nature}`;
                    if (addedCards.has(cardKey)) continue;
                    for (const Vcard of usedCards) {
                        const Vname = Vcard.name;
                        const Vnature = Vcard.nature || "";
                        if (name === Vname && nature === Vnature) {
                            getCards.push(card);
                            addedCards.add(cardKey);
                            break;
                        }
                    }
                }
                if (getCards.length) {
                    await player.gain(getCards, "gain2");
                }
            }
            const targets = game.players.filter(o => o !== player && !o.hasSkill('fengyin'));
            if (targets.length) {
                player.line(targets, 'thunder');
                for (const target of targets) {
                    target.addTempSkill('fengyin',{player:"phaseEnd"});
                }
            }
        },
        ai:{
            order: 15,
            threaten:1.5,
            result: {
                player: function (player, target) {
                    return get.info("yj_tianxuanxinglin").checkUseWanXiang(player);
                },
            },
        },
        "_priority":0,
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_anotherWorld_buff = {   
    yj_shenyin:{//神隐
        mark: true,
        marktext: "<font color= #f3c5ff>神隐</font>",
        intro: {
            name: "<font color= #f3c5ff>神隐</font>",
            onunmark: true,
            mark: function (dialog, storage, player) {
                /**@type {Player[]} */
                const allPlayers = game.players.filter(Boolean);
                const findChangeHps = allPlayers.filter((o) => o.storage.yj_shenyin_changeHpAfter && o.storage.yj_shenyin_changeHpAfter === true);
                const findDisCards = allPlayers.filter((o) => o.storage.yj_shenyin_discardAfter && o.storage.yj_shenyin_discardAfter >= 4);
                const prompt1 = setColor("体力值变化：" + findChangeHps.length + "位。");
                const prompt2 = setColor("弃置四张牌：" + findDisCards.length + "位。");
                const result = prompt1 +"<br/>" +prompt2;
                dialog.addText(result);
            },
        },
        async init(player,skill) {
            player.markSkill('yj_shenyin');
            game.log(player, setColor("进入了〖神隐〗状态。"));
        },
        async onremove(player,skill) {
            player.unmarkSkill('yj_shenyin');
            game.log(player, setColor("退出了〖神隐〗状态。"));
        },
        mod:{
            targetEnabled:function (card, player, target) {
                if (player !== target && card.cards && card.cards.length) {
                    const cards_h = player.getCards("h");
                    const filterCard = card.cards.filter(c => cards_h.includes(c));
                    if (filterCard.length) {
                        return false;
                    }
                }
            },
            playerEnabled:function (card, player, target) {
                if (player !== target && card.cards && card.cards.length) {
                    const cards_h = player.getCards("h");
                    const filterCard = card.cards.filter(c => cards_h.includes(c));
                    if (filterCard.length) {
                        return false;
                    }
                }
            },
        },
        firstDo: true,
        charlotte: true,
        forced: true,
        "_priority":-25,
    },
    yj_tianxuanxinglin:{//天璇星临
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue(player, card, num) {
                const name = get.name(card);
                if(!name || name !== "shan") return;
                const shan = player.getCards("h").filter(c => c.name === "shan");
                const phase = _status.currentPhase;
                if (!phase || phase !== player || !shan.length) return;
                const maxPlayer = get.info("yj_tianxuanxinglin").getMaxOrMinHp("max");
                const minPlayer = get.info("yj_tianxuanxinglin").getMaxOrMinHp("min");
                const key1 = maxPlayer && maxPlayer === player, key2 = minPlayer && minPlayer === player;
                const setToNum = player?.getNowMaxHp + 4 || player.maxHp + 4;
                if (key1 || key2) {
                    const compareNum = Math.floor(player.maxHp / 3) + 1;
                    const getAlive = getAliveNum(player,shan.length);
                    return player.maxHp < setToNum? getAlive >= compareNum ? getAlive - 0.5 : - shan.length : - shan.length;
                }
                return num;
            },
            aiUseful() {
                return get.info("yj_tianxuanxinglin").mod.aiValue.apply(this, arguments);
            },
        },
        trigger: {
            player: ["phaseEnd"],
        },
        ruleSkill: true,
        firstDo: true,
        superCharlotte: true,
        charlotte: true,
        forced: true,
        popup: false,
        silent: true,
        getMaxOrMinHp(type = "max") {
            const players = game.filterPlayer(() => true);
            if (players.length === 0) return null;
            if (type === "max") {
                const maxHp = Math.max(...players.map(p => p.hp));
                const maxPlayers = players.filter(p => p.hp === maxHp);
                return maxPlayers.length === 1 ? maxPlayers[0] : null;
            } else if (type === "min") {
                const minHp = Math.min(...players.map(p => p.hp));
                const minPlayers = players.filter(p => p.hp === minHp);
                return minPlayers.length === 1 ? minPlayers[0] : null;
            }
            return null;
        },
        updateTianxuanxinglin(type = "update") {
            if (type === "update") {
                if (!_status.tianxuanxinglin) _status.tianxuanxinglin = 0;
                if (ui.window) {
                    let tianxuanxinglin = document.querySelector('.tianxuanxinglin-银竹离火');
                    if (!tianxuanxinglin) {
                        tianxuanxinglin = ui.create.div('.tianxuanxinglin-银竹离火');
                        tianxuanxinglin.innerHTML = `天璇星临：${_status.tianxuanxinglin}`;
                        ui.window.appendChild(tianxuanxinglin);
                        game.makeDiyDraggable(tianxuanxinglin, { right: 90, bottom: 215 }, 'TAF_tianxuanxinglin_position');
                    } else {
                        tianxuanxinglin.innerHTML = `天璇星临：${_status.tianxuanxinglin}`;
                    }
                }
            } else if (type === "clear") {
                if (!_status.tianxuanxinglin) _status.tianxuanxinglin = 0;
                _status.tianxuanxinglin = 0;
                if (ui.window) {
                    let tianxuanxinglin = document.querySelector('.tianxuanxinglin-银竹离火');
                    if (tianxuanxinglin) tianxuanxinglin.remove();
                }
            }
        },
        checkUseWanXiang(player) {
            if (!_status.tianxuanxinglin) _status.tianxuanxinglin = 0;
            if(!player.yj_jingjian) player.yj_jingjian = { 
                skills: [], 
                openedSkills: [],
                foreverOpened: [],
                cards: [], 
                damageType: [],
                usedCards: [], 
            };
            const {skills, openedSkills, foreverOpened} = player.yj_jingjian;
            const canforeverOpens = skills.filter(s => !foreverOpened.includes(s));
            const bool = canforeverOpens.length > 0 && _status.tianxuanxinglin && _status.tianxuanxinglin > 0;
            if (!bool) return 0;
            const players = game.players.filter(Boolean);
            const deads = game.dead.filter(Boolean);
            const allPlayers = deads.concat(players);
            const targets = allPlayers.filter(o => o !== player);
            let canCopySkills = [];
            for (const target of targets) {
                const ownedNowSkills = target.countSkills().filter(s => {
                    const categories = get.skillCategoriesOf(s, target);
                    return !categories.includes("将灵技") && !lib.skill[s].NihilismSkill;
                }) || [];
                canCopySkills = canCopySkills.concat(ownedNowSkills);
            }
            if (canCopySkills.length === 0) return 0;
            if (getAliveNum(player,1) + 1 < 2) {
                return 1;
            } else {
                const compareNum = Math.min(4, canCopySkills.length);
                if (canforeverOpens.length >= compareNum && _status.tianxuanxinglin >= compareNum) {
                    return 1;
                }
            }
            return 0;
        },
        filter(event, player) {
            const maxPlayer = this.getMaxOrMinHp("max");
            const minPlayer = this.getMaxOrMinHp("min");
            const key1 = maxPlayer && maxPlayer === player;
            const key2 = minPlayer && minPlayer === player;
            return key1 || key2;
        },
        async content(event, trigger, player) {
            game.log(setColor("〖天璇星临〗："), player, setColor("开始进行〖天劫〗。"));
            player.$fullscreenpop("天劫", "thunder");
            const shan = player.getCards("h").filter(c => c.name === "shan");
            if (shan && shan.length > 0) {
                player.chat('......')
                const prompt = setColor(get.translation(player) + "的〖天劫〗：共有" + get.cnNumber(shan.length) + "张〖闪〗。");
                await player.showCards(shan, prompt);
                await player.damage(shan.length, 'nocard', "thunder", "nosource");
            } else {
                player.chat('（๑ `▽´๑)۶:没想到吧，我居然没有闪！')
            }
            if (!player.getNowMaxHp) player.getNowMaxHp = player.maxHp;
            if (player.maxHp < player.getNowMaxHp + 4) {
                await player.gainMaxHp();
                if (!_status.tianxuanxinglin) _status.tianxuanxinglin = 0;
                if(_status.tianxuanxinglin < 4) {
                    _status.tianxuanxinglin ++;
                }
            }
            const 王玄甫s = game.filterPlayer(o => {
                const name = o.name;
                return lib.translate[name] && lib.translate[name].includes("王玄甫") && o.isAlive();
            });
            if (王玄甫s.length) {
                for (const 王玄甫 of 王玄甫s) {
                    王玄甫.logSkill('yj_tianxuanxinglin');
                    await 王玄甫.draw(2);
                }
            }
            get.info("yj_tianxuanxinglin").updateTianxuanxinglin();
        },
        "_priority":-25,
    },
};
/** @type {Object<string, extSkill>}*/
const lolbuff = {   
    lol_knockUp:{//击飞
        async init(player, skill) {
            player.addSkillBlocker(skill);
            player.addTip(skill, "非锁定技失效");
        },
        onremove:function (player, skill) {
            player.removeSkillBlocker(skill);
            player.removeTip(skill);
        },
        skillBlocker:function (skill, player) {
            return !lib.skill[skill].persevereSkill && !lib.skill[skill].charlotte && !get.is.locked(skill, player);
        },
        mark:true,
        intro:{
            content:function (storage, player, skill) {
                const list = player.getSkills(null, false, false).filter(skill => {
                    return lib.skill.lol_knockUp.skillBlocker(skill, player);
                });
                const result = '〖击飞〗：<br>　　状态技：不可响应其他角色对你使用的下一张伤害牌，在此期间非锁定技失效；已失效的技能：';
                const prompt = list.length ? get.translation(list) : "无";
                return result + prompt + "。";
            },
        },
        trigger: {
            target: ["useCardToTargeted"],
        },
        forced: true,
        charlotte: true,
        popup: false,
        silent: true,
        lolBuff: true,
        nopop: true,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const user = event.player;
            if(!user || user === player) return false;
            const target = event.target;
            if(!target || target !== player) return false;
            return get.tag(card, "damage") >= 1;
        },
        async content(event, trigger, player) {
            trigger.directHit.add(player);
            await player.playLOLbuff('lol_knockUp',false);
        },
    },
    lol_stun:{//眩晕
        mark:true,
        intro:{
            content:function (storage, player, skill) {
                const result = '〖眩晕〗：<br>　　状态技：不可响应其他角色对你使用的下一张牌，并随机弃置一张牌(优先装备牌)。';
                return setColor(result);
            },
        },
        trigger: {
            target: ["useCardToTargeted"],
        },
        forced: true,
        charlotte: true,
        popup: false,
        silent: true,
        lolBuff: true,
        nopop: true,
        filter(event, player, name) {
            const card = event.card;
            if(!card) return false;
            const user = event.player;
            if(!user || user === player) return false;
            const target = event.target;
            if(!target || target !== player) return false;
            return true;
        },
        async content(event, trigger, player) {
            const e_cards = player.getCards("e");
            const h_cards = player.getCards("h");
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
                await player.discard(disCards);
            }
            await player.playLOLbuff('lol_stun',false);
        },
    },
};
export const TAF_anotherWorld = {
    ...TAF_anotherWorld_skill,
    ...TAF_anotherWorld_buff,
    ...lolbuff,
};