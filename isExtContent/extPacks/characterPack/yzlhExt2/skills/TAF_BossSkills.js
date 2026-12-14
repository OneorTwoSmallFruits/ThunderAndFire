import { lib, game, ui, get, ai, _status } from '../../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from'../../../../main.js';
/** @typedef {import('../../../../extLib/settings/extConfig.js').Skill} extSkill */
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
const 龙魂 = setColor("将一张「♦丨♣丨♥丨♠」牌当作对应的「火杀丨火闪丨桃丨无懈」使用或打出。");
/** @type {Object<string, extSkill>}*/
const TAF_boss_lvbu = {//虎牢神吕布
    TAF_hulao_mashu:{
        mod:{
            maxHandcardBase: function (player, num) {
                return 12;
            },
            globalFrom: function(from, to, distance) {
                return distance - 1;
            },
        },
        forced:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        ai: {
            threaten: 3,
        },
        "_priority":Infinity,
    },
    TAF_hulao_wushuang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["useCardToPlayered","useCardToBefore"],
            target:["useCardToTargeted"],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        getViewAs:(card, player) => {
            const color = get.hpColor(player);
            let nature = undefined;
            if(color === "yellow") {
                nature = "thunder";
            } else if(color === "red") {
                nature = "fire";
            }
            const vCard = get.autoViewAs({ name: 'sha', nature: nature, isCard: true }, "unsure");
            if(card && typeof card === 'object' && card !== null && card.name) {
                const keys = ['cardid', 'color', 'number', 'suit', 'storage', 'cards'];
                for(const key of keys) {
                    if(key in card) vCard[key] = card[key];
                }
            }
            return vCard;
        },
        filter:(event, player, name) => {
            if(name === 'useCardToBefore') {
                if(!event.card || get.name(event.card) == 'juedou') return false;
                if(get.type(event.card, null, player) != 'trick') return false;
                const target = event.target, targets = event.targets;
                if(!target || target === player) return false;
                return targets && targets.length > 0 && targets.some(target => target !== player);
            } else {
                if(get.name(event.card) === 'sha') {
                    return !event.getParent()?.directHit.includes(event.target);
                } else if(get.name(event.card) === 'juedou') {
                    return true;
                }
                return false;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name ==='useCardToBefore') {
                const target = trigger.target;
                trigger.cancel();
                const viewAs = get.info('TAFjuemou').getViewAs(trigger.card, player);
                if(player.canUse(viewAs, target, false, false)) {
                    await player.useCard(viewAs, [target], "noai").set('cards', trigger.cards);
                } else {
                    game.log(player, "不能对", target, "使用", viewAs, "。");
                }
            } else {
                const name2 = trigger.card.name;
                if(name2 ==='sha') {
                    const id = trigger.target.playerid;
                    const map = trigger.getParent().customArgs;
                    if (!map[id]) map[id] = {};
                    if (typeof map[id].shanRequired == "number") {
                        map[id].shanRequired++;
                    } else {
                        map[id].shanRequired = 2;
                    }
                } else if(name2 === 'juedou') {
                    const id = (player == trigger.player ? trigger.target : trigger.player)["playerid"];
                    const idt = trigger.target.playerid;
                    const map = trigger.getParent().customArgs;
                    if (!map[idt]) map[idt] = {};
                    if (!map[idt].shaReq) map[idt].shaReq = {};
                    if (!map[idt].shaReq[id]) map[idt].shaReq[id] = 1;
                    map[idt].shaReq[id]++;
                }
            }
        },
        ai: {
            "directHit_ai": true,
            threaten: 3,
            skillTagFilter: function(player, tag, arg) {
                if (tag === "directHit_ai") {
                    if(!arg.card || !arg.target) return false;
                    const name = arg.card.name;
                    if(name ==='sha') {
                        return arg.target.countCards("hes", "shan") < 2;
                    } else if(name === 'juedou') {
                        return Math.floor(arg.target.countCards("hes", "sha") / 2) <= player.countCards("hes", "sha");
                    } else return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    if(!card || get.type(card, null, player) !== 'trick') return;
                    if(get.name(card) == 'juedou' || get.name(card) == 'sha') return;
                    if(!target || target === player) return;
                    const viewAs = get.info('TAFjuemou').getViewAs(card, player);
                    const bool = player.canUse(viewAs, target, false, false);
                    if(!bool) return "zeroplayertarget";
                    return get.attitude(player, target) >= 2 ? [1, -2] : [1, 2];
                },
            },
        },
        "_priority":Infinity,
    },
    TAF_hulao_baguan:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["phaseAfter"],
            player: ["phaseDrawBegin"],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            if(name === "phaseAfter") return event.player != player;
            const evt = event.getParent("phase");
            if (evt && get.itemtype(evt) == 'event' && evt.name === "phase") {
                return !event.numFixed && evt.skill && evt.skill === 'TAF_hulao_baguan';
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "phaseAfter") {
                const next = player.phase(event.name);
                event.next.remove(next);
                trigger.next.push(next);
            } else {
                trigger.num = 4;
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority":Infinity,
    },
    TAF_hulao_zhanjia:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = { one: 3, two: 3, three: 3 };
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        trigger: {
            player: [ 
                "changeHpBegin", "loseMaxHpBegin",
                "changeHpEnd", "loseMaxHpEnd",
            ],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            if(!('TAF_hulao_zhanjia' in player.storage)) return false;
            const num = event.num || 0;
            const changeNum = Math.abs(num);
            const evtName = event.name;
            const setNum = evtName == "changeHp" ? 2 : 1;
            if(name.endsWith("Begin")) {
                return evtName === "changeHp" ? (changeNum > setNum && player.storage['TAF_hulao_zhanjia'].one > 0) : 
                    (changeNum >= setNum && player.getEnemies().length > 0 && player.storage['TAF_hulao_zhanjia'].two > 0);
            } else {
                const useNum = player.storage['TAF_hulao_zhanjia'].three || 0;
                if(useNum <= 0) return false;
                const evts = game.getAllGlobalHistory('everything', evt => {
                    if(!evt.name || evt.name !== evtName) return false;
                    const target = evt.player;
                    if(!target || get.itemtype(target) !== 'player' || target !== player) return false;
                    const num2 = evt.num || 0;
                    return Math.abs(num2) > 0;
                });
                const changeSum = evts.reduce((count, evt) => count + Math.abs(evt.num || 0), 0);
                const history = changeSum - changeNum;
                if(changeSum < setNum) return false;
                return Math.floor(changeSum / setNum) - Math.floor(history / setNum) > 0;
            }
        },
        async content(event, trigger, player) {
            const num = trigger.num || 0;
            const changeNum = Math.abs(num);
            const evtName = trigger.name;
            const setNum = evtName == "changeHp" ? 2 : 1;
            const name = event.triggername;
            if(name.endsWith("Begin")) {
                if(evtName === "changeHp") {
                    if(num < -2) {
                        trigger.num = -2;
                    } else if(num > 2) {
                        trigger.num = 2;
                    }
                    game.log(player, "将体力值变化削减至两点！");
                    player.storage['TAF_hulao_zhanjia'].one --;
                } else {
                    const targets = player.getEnemies();
                    if(targets && targets.length > 0) {
                        player.line(targets, "fire");
                        for(const target of targets) {
                            await target.loseMaxHp(changeNum * 2);
                        }
                        player.storage['TAF_hulao_zhanjia'].two --;
                    }
                }
            } else {
                const evts = game.getAllGlobalHistory('everything', evt => {
                    if(!evt.name || evt.name !== evtName) return false;
                    const target = evt.player;
                    if(!target || get.itemtype(target) !== 'player' || target !== player) return false;
                    const num2 = evt.num || 0;
                    return Math.abs(num2) > 0;
                });
                const changeSum = evts.reduce((count, evt) => count + Math.abs(evt.num || 0), 0);
                const history = changeSum - changeNum;
                if(changeSum >= setNum) {
                    const newNum = Math.floor(changeSum / setNum) - Math.floor(history / setNum);
                    let count = newNum > 0 ? newNum : 0;
                    while(count > 0 && player.storage['TAF_hulao_zhanjia'].three > 0) {
                        await player.draw(3);
                        count--;
                        player.storage['TAF_hulao_zhanjia'].three --;
                    }
                }
            }
            player.when({ global:["phaseAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage['TAF_hulao_zhanjia'] = { one: 3, two: 3, three: 3 };
                await player2.removeSkill(event2.name);
            });
        },
        ai: {
            threaten: 3,
        },
        "_priority":-25,//特殊！
    },
    TAF_hulao_xuli:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = false;
            if(!player.storage[skill + '_hp']) player.storage[skill + '_hp'] = player.hp;
            if(!player.storage[skill + '_maxHp']) player.storage[skill + '_maxHp'] = player.maxHp;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
            delete player.storage[skill + '_hp'];
            delete player.storage[skill + '_maxHp'];
        },
        trigger: {
            player: ["changeHpAfter"],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            return player.getDamagedHp() > player.hp && !player.storage['TAF_hulao_xuli'];
        },  
        async content(event, trigger, player) {
            player.storage['TAF_hulao_xuli'] = true;
            if(player.group !== "shen") await player.changeGroup("shen");
            if(player.isLinked()) await player.link(false);
            if(player.isTurnedOver()) await player.turnOver(false);
            const hp = Math.ceil(player.storage['TAF_hulao_xuli_hp'] / 2);
            const maxHp = Math.ceil(player.storage['TAF_hulao_xuli_maxHp'] / 2);
            await player.discard(player.getCards('hejsx'));
            await player.draw(15);
            await player.asyncReinit('TAF_boss_shenlvbu2',()=>{
                player.hp = hp;
                player.maxHp = maxHp;
            });
            const evtU = trigger.getParent("phaseUse");
            const evtP = trigger.getParent("phase");
            if (evtU && evtU.name == "phaseUse") {
                evtU.skipped = true;
            } else if (evtP && evtP.name == "phase") {
                evtP.finish();
            }
            const next = player.phase(event.name);
            event.next.remove(next);
            trigger.next.push(next);
        },
        ai: {
            threaten: 3,
        },
        "_priority":Infinity,
    },
    /**
     * 第二阶段
     */
    TAF_hulao_chiyan:{
        mod:{
            maxHandcardBase: function (player, num) {
                return 15;
            },
            globalFrom: function(from, to, distance) {
                return distance - 1;
            },
            cardname:(card, player) => {
                const info = get.info(card,false);
                if (info && info.type === 'equip' && info.subtype === 'equip4') return "sha";
                if (info && info.type === 'equip' && info.subtype === 'equip3') return "juedou";
            },
            cardnature:(card, player) => {
                const info = get.info(card,false);
                if (info && info.type === 'equip' && info.subtype === 'equip4') {
                    const color = get.hpColor(player);
                    if(color === "yellow") {
                        return "thunder";
                    } else if(color === "red") {
                        return "fire";
                    }
                }
            },
            targetEnabled:(card) => {
                if (get.type(card) == "delay") return false;
            },
        },
        audio:true,
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        ai: {
            threaten: 3,
            noTurnover: true,
        },
        "_priority":Infinity,
    },
    TAF_hulao_zhankai:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["phaseUseBegin", "damageAfter"],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            if(name === "phaseUseBegin") {
                const equip1 = ['TAF_fumojingangchu','TAF_feijiangshenweijian','TAF_wushuangxiuluoji'];
                const equip5 = ['TAF_honglianzijinguan','TAF_youhuoshepoling'];
                const bool1 = equip1.some(name => {
                    if(!lib.card[name]) return false;
                    if(!player.canEquip(name,true)) return false;
                    const card = player.getEquip('equip1');
                    if(!card) return true;
                    else return !equip1.includes(get.name(card,false));
                });
                const bool5 = equip5.some(name => {
                    if(!lib.card[name]) return false;
                    if(!player.canEquip(name,true)) return false;
                    const card = player.getEquip('equip5');
                    if(!card) return true;
                    else return !equip5.includes(get.name(card,false));
                });
                return bool1 || bool5;
            } else {
                /**@type {Player} */
                const target = event.source;
                if(!target || get.itemtype(target) !== "player" || target === player) return false;
                const num = event.num || 0;
                if(num <= 0) return false;
                const handNum =  player.getHandcardLimit();
                const es = target.getDiscardableCards(player, "e");
                const hs = target.getDiscardableCards(player, "h");
                return es.length > 0 || hs.length > 0 || player.countCards('h') < handNum;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "phaseUseBegin") {
                const list1 = [], list5 = [];
                const equip1 = ['TAF_fumojingangchu','TAF_feijiangshenweijian','TAF_wushuangxiuluoji'];
                const equip5 = ['TAF_honglianzijinguan','TAF_youhuoshepoling'];
                for(const name of equip1) {
                    if(!lib.card[name]) continue;
                    if(!player.canEquip(name,true)) continue;
                    const card = player.getEquip('equip1');
                    if(!card) {
                        list1.push(name);
                    } else {
                        if(!equip1.includes(get.name(card,false))) list1.push(name);
                    }
                }
                for(const name of equip5) {
                    if(!lib.card[name]) continue;
                    if(!player.canEquip(name,true)) continue;
                    const card = player.getEquip('equip5');
                    if(!card) {
                        list5.push(name);
                    } else {
                        if(!equip5.includes(get.name(card,false))) list5.push(name);
                    }
                }
                const list = [];
                if(list1.length) list.push(1);
                if(list5.length) list.push(5);
                if(list.length) {
                    const num = extFunction.randomGet(list);
                    const equips = num === 1 ? list1 : list5;
                    const name = extFunction.randomGet(equips);
                    let suit = undefined;
                    let number = 0;
                    switch(name){
                        case 'TAF_fumojingangchu':
                            suit = 'spade';
                            number = 13;
                            break;
                        case 'TAF_feijiangshenweijian':
                            suit = 'heart';
                            number = 13;
                            break;
                        case 'TAF_wushuangxiuluoji':
                            suit = 'diamond';
                            number = 13;
                            break;
                        case 'TAF_honglianzijinguan':
                            suit = 'heart';
                            number = 1;
                            break;
                        case 'TAF_youhuoshepoling':
                            suit = 'club';
                            number = 13;
                            break;
                    }
                    const args = [name, suit, number];
                    const newCard = game.createCard(...args);
                    player.$gain2(newCard);
                    await player.equip(newCard);
                }
            } else {
                let count = trigger.num || 0;
                /**@type {Player} */
                const target = trigger.source;
                while(count > 0) {
                    let disNum = 1;
                    let disCards = target.getDiscardableCards(player, "e");
                    if(!disCards.length) {
                        disCards = target.getDiscardableCards(player, "h");
                        disNum = 2;
                    }
                    if(disCards.length) {
                        const cards = extFunction.randomGets(disCards, disNum);
                        await target.discard(cards, player);
                    }
                    const handNum = player.getHandcardLimit();
                    if(player.countCards('h') < handNum) {
                        await player.draw(2);
                    }
                    count --;
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority":Infinity,
    },
    TAF_hulao_xiuluo:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = { one: Math.floor(player.hp / 3 * 2), two: Math.floor(player.hp / 3) };
            if(!player.storage[skill + '_add']) player.storage[skill + '_add'] = { skils1: ['TAF_fumo','TAF_jingang'], skils2: ['TAF_shenfeng','TAF_liechu'] };
            player.logSkill(skill);
            const hulaoBGM = () => {
                ui.backgroundMusic.pause();
                ui.backgroundMusic.src = lib.assetURL + 'extension/银竹离火/audio/gameBGM/征战虎牢.mp3';
            }
            hulaoBGM();
            ui.backgroundMusic.addEventListener('ended', hulaoBGM);
            const skills = player.storage[skill + '_add'].skils1;
            const add = extFunction.randomGet(skills);
            await player.addSkills(add);
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
            delete player.storage[skill + '_add'];
        },
        trigger:{
            player: ["changeHpAfter"],
        },
        skillAnimation: "legend",
        animationColor: "metal",
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            if(!('TAF_hulao_xiuluo' in player.storage)) return false;
            if(!('TAF_hulao_xiuluo_add' in player.storage)) return false;
            const { one, two } = player.storage['TAF_hulao_xiuluo'];
            const { skils1, skils2 } = player.storage['TAF_hulao_xiuluo_add'];
            if(typeof one === "number" && player.hp <= one && Array.isArray(skils2) && skils2.length > 0) return true;
            if(typeof two === "number" && player.hp <= two) return true;
            return false;
        },
        derivation: ['TAF_shenfeng','TAF_liechu','TAF_fumo','TAF_jingang','TAF_shenji'],
        async content(event, trigger, player) {
            const { one, two } = player.storage['TAF_hulao_xiuluo'];
            const { skils2 } = player.storage['TAF_hulao_xiuluo_add'];
            let count = 0;
            if(typeof one === "number" && player.hp <= one && Array.isArray(skils2) && skils2.length > 0) {
                const add = extFunction.randomGet(skils2);
                await player.addSkills(add);
                player.storage['TAF_hulao_xiuluo'].one = null;
                count ++;
            }
            if(typeof two === "number" && player.hp <= two) {
                await player.addSkills(['TAF_shenji']);
                player.storage['TAF_hulao_xiuluo'].two = null;
                count ++;
            }
            const evtU = trigger.getParent("phaseUse");
            const evtP = trigger.getParent("phase");
            if (evtU && evtU.name == "phaseUse") {
                evtU.skipped = true;
            } else if (evtP && evtP.name == "phase") {
                evtP.finish();
            }
            if(count > 0) {
                const next = player.phase(event.name);
                event.next.remove(next);
                trigger.next.push(next);
                if(count > 1) {
                    player.when({ global:["phaseJieshuAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        const evt = trigger2.getParent("phase");
                        if (evt && get.itemtype(evt) == 'event' && evt.name === "phase") {
                            if(evt.skill && evt.skill === 'TAF_hulao_xiuluo' && evt.player === player2) {
                                const next2 = player2.phase(event.name);
                                event2.next.remove(next2);
                                trigger2.next.push(next2);
                            }
                        }
                        await player2.removeSkill(event2.name);
                    });
                }
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority":Infinity,
    },
    TAF_shenfeng:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["useCardToPlayered"],
        },
        forced:true,
        lastDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player, name) => {
            if (event.getParent().triggeredTargets3.length > 1) return false;
            return event.card && (event.card.name ==='sha' || event.card.name === 'juedou');
        },
        filter:function(event, player){
            const targets = event.targets;
            if(!targets || targets.length !== 1) return false;
            return event.card && (event.card.name ==='sha' || event.card.name === 'juedou');
        },
        async content(event, trigger, player) {
            const getbool = extGame.checkIsViewAs(trigger.card);
            const nature = getbool ? 'thunder' : 'fire';
            const from = getbool ? 'h' : 'e';
            /**@type {Player[]} */
            const targets = trigger.targets;
            for(const target of targets) {
                player.line(target, nature);
                const cards = target.getGainableCards(player, from);
                if(cards && cards.length > 0) {
                    const card = extFunction.randomGet(cards);
                    await player.gain(card, target, "gain2", "bySelf");
                } else {
                    await target.damage(1, nature, 'nocard', player);
                }
            }
        },
        ai: {
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player: function(card, player, target) {
                    if(get.name(card,player) === 'juedou' || get.name(card,player) ==='sha') {
                        if(get.attitude(player, target) > 0) return;
                        const getbool = extGame.checkIsViewAs(card);
                        const nature = getbool ? 'thunder' : 'fire';
                        const from = getbool ? 'h' : 'e';
                        const isjuedou = get.name(card,player) === 'juedou';
                        const filterFunc = () => {
                            const hasWushang = player.hasSkill("TAF_hulao_wushuang");
                            const Pshas = player.countCards("hs", "sha");
                            const Tshas = target.countCards("hs", "sha");
                            if (Tshas === 0) return true;
                            return hasWushang ? Pshas >= Math.floor(Tshas / 2) : Pshas >= Tshas;
                        };
                        const cards = target.getGainableCards(player, from);
                        if(cards && cards.length > 0) {
                            if(isjuedou) {
                                if(filterFunc()) return [1, 1];
                            } else {
                                return [1, 1];
                            }
                        } else {
                            const tag = 'no' + nature;
                            if(target.hasSkillTag(tag) || target.hasSkillTag("nodamage")) return;
                            if(isjuedou) {
                                if(filterFunc()) return [2, 0];
                            } else {
                                return [2, 0];
                            }
                        }
                    }
                },
            },
        },
        "_priority": -25,
    },
    TAF_liechu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            source:["damageAfter"],
        },
        forced:true,
        lastDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player) => {
            const num = event.num || 0;
            if(num <= 0) return false;
            if(!event.card) return false;
            const name = get.name(event.card);
            if(name !== 'sha' && name !== 'juedou') return false;
            const cards = extGet.cardsForm('cardPile');
            if(!cards.length) return false;
            const getbool = extGame.checkIsViewAs(event.card);
            const evts = player.getHistory('useCard', evt => {
                return get.name(evt.card) === name && extGame.checkIsViewAs(evt.card) === getbool;
            });
            return evts.length <= 2;
        },
        async content(event, trigger, player) {
            const getbool = extGame.checkIsViewAs(trigger.card);
            const cards = extGet.cardsForm('cardPile');
            const setCards = getbool ? cards.slice(0, 6) : cards.slice(-6, cards.length);
            await player.showCards(setCards, `${get.translation(player)}发动了〖烈杵〗`, true).set("clearArena", false);
            const gain = [];
            for(const card of setCards) {
                const info = get.info(card,false);
                if(info.type === 'equip' || info.type === 'basic') {
                    gain.push(card);
                } else if(get.name(card,false) === 'juedou') {
                    gain.push(card);
                }
            }
            if(gain.length > 0) {
                await player.gain(gain, "gain2");
            }
            game.broadcastAll(ui.clear);
        },
        ai: {
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player: function(card, player, target) {
                    if(get.name(card, player) === 'juedou' || get.name(card, player) ==='sha') {
                        if(get.attitude(player, target) > 0) return;
                        const cards = extGet.cardsForm('cardPile');
                        if(!cards.length) return;
                        const getbool = extGame.checkIsViewAs(card);
                        const name = get.name(card, player);
                        const evts = player.getHistory('useCard', evt => {
                            return get.name(evt.card) === name && extGame.checkIsViewAs(evt.card) === getbool;
                        });
                        if(evts.length < 2) {
                            const isjuedou = get.name(card,player) === 'juedou';
                            const filterFunc = () => {
                                const hasWushang = player.hasSkill("TAF_hulao_wushuang");
                                const Pshas = player.countCards("hs", "sha");
                                const Tshas = target.countCards("hs", "sha");
                                if (Tshas === 0) return true;
                                return hasWushang ? Pshas >= Math.floor(Tshas / 2) : Pshas >= Tshas;
                            };
                            const numbers = [0, 1, 2, 3, 4, 5, 6];
                            const shouyi = extFunction.randomGet(numbers);
                            if(isjuedou) {
                                if(filterFunc()) return [1, shouyi];
                            } else {
                                return [1, shouyi];
                            }
                        }
                    }
                },
            },
        },
        "_priority": -25,
    },
    TAF_fumo:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global:["equipAfter","addJudgeAfter","gainAfter", "loseAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        lastDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        getIndex: (event, player) => {
            let useNum = 0;
            const targets = game.filterPlayer2(o => o != player && o.getDiscardableCards(player, "he").length > 0);
            if(!targets || targets.length === 0) return useNum;
            const evt = event.getl(player);
            if(evt && evt.es && evt.es.length) {
                useNum = evt.es.length;
            }
            return useNum;
        },
        async cost(event, trigger, player) {
            const targets = game.filterPlayer2(o => o != player && o.getDiscardableCards(player, "he").length > 0);
            if(!targets || targets.length === 0) return;
            const chooseNum = Math.min(targets.length, 3);
            const prompt = setColor('〖伏魔〗：是否令其中至多' + get.cnNumber(chooseNum) + '名角色随机弃置至多两张牌(优先装备牌)，然后若手牌中有对应的副类型的牌，则随机装备其中一张牌？');
            event.result = await player.chooseTarget(prompt, [1,chooseNum], (card, player, target) => {
                return targets.includes(target);
            }).set('ai', target => {
                const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a,b) =>{
                    const es1 = a.countCards('e'), es2 = b.countCards('e');
                    const hs1 = a.countCards('hs'), hs2 = b.countCards('hs');
                    if(es1 !== es2) return es2 - es1;
                    if(hs1 !== hs2) return hs2 - hs1;
                    return a.hp - b.hp;
                });
                const values = enemies.slice(0, chooseNum);
                if (values.includes(target)) return 1;
                else return 0;
            }).forResult();
        },
        async content(event, trigger, player) {
            /**@type {Player[]} */
            const targets = event.targets.sortBySeat();
            for(const target of targets) {
                const es = target.getDiscardableCards(player, "e");
                const hs = target.getDiscardableCards(player, "h");
                const sort_es = extFunction.fyShuffle(es);
                const sort_hs = extFunction.fyShuffle(hs);
                const disCards = sort_es.concat(sort_hs).slice(0, 2);
                if (disCards.length > 0) {
                    await target.discard(disCards, player);
                }
            }
            const subtypes = [];
            const hs = player.getCards("h");
            const list = ['equip1', 'equip2', 'equip3', 'equip4', 'equip5'];
            for(const subtype of list) {
                if(!player.hasEmptySlot(subtype)) continue;
                if(hs.some(card => get.subtype(card, player) === subtype && player.canEquip(card, true))) {
                    subtypes.push(subtype);
                }
            }
            if(subtypes.length) {
                const subtype = extFunction.randomGet(subtypes);
                const cards = hs.filter(card => get.subtype(card, player) === subtype && player.canEquip(card, true));
                if(cards.length) {
                    const equipCard = extFunction.randomGet(cards);
                    await player.equip(equipCard);
                }
            }
        },
        ai: {
            noe: true,
            reverseEquip: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    default: return false;
                }
            },
            threaten: 3,
            effect: {
                target: function(card, player, target) {
                    if (get.type(card, null, target) == "equip" && !get.cardtag(card, "gifts")) {
                        const targets = game.filterPlayer2(o => o != target && o.getDiscardableCards(target, "he").length > 0);
                        if(!targets || targets.length === 0) return;
                        const enemies = targets.filter(o => get.attitude(target, o) < 2).sort((a,b) =>{
                            const hes1 = a.countCards('he'), hes2 = b.countCards('he');
                            if(hes1 !== hes2) return hes2 - hes1;
                            return a.hp - b.hp;
                        });
                        if(!enemies || enemies.length === 0) return;
                        const chooseNum = Math.min(enemies.length, 3);
                        let shouyi = 0, useNum = 0;
                        for(const enemy of enemies) {
                            const disCards = enemy.getDiscardableCards(target, "he");
                            const num = Math.min(disCards.length, 2);
                            shouyi += num;
                            useNum ++;
                            if(useNum >= chooseNum) break;
                        }
                        return [1, shouyi];
                    }
                },
            },
        },
        "_priority": -25,
    },
    TAF_jingang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["damageAfter"],
        },
        forced:true,
        lastDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player) => {
            /**@type {Player} */
            const target = event.source;
            if(!target || get.itemtype(target) !== "player" || target === player) return false;
            const num = event.num || 0;
            return num > 0;
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = trigger.source;
            if(!(event.name in target.storage)) target.storage[event.name] = [];
            /**@type {string[]} */
            const chooseEd = target.storage[event.name];
            const nature = extFunction.randomGet(['fire', 'thunder']);
            player.line(target,nature);
            const getSkillCards = target.getCards('he', card =>{
                return !chooseEd.includes(get.suit(card, false));
            });
            if(!getSkillCards.length) {
                await target.damage(1, nature, "nosource");
            } else {
                const prompt = setColor(`〖金刚〗：是否交给${get.translation(player)}一张牌(每回合每种花色的牌限一次)？否则受到一点无来源的随机属性伤害。`);
                const result = await target.chooseCard(prompt, "he", 1, (card) => {
                    return !chooseEd.includes(get.suit(card, false));
                }).set("ai", (card) => {
                    const cards = target.getCards('he', card => !chooseEd.includes(get.suit(card, false)));
                    if (get.attitude(target, player) < 2) {
                        if(target.hasSkillTag("nodamage")) return 0;
                        if(target.hasSkillTag('nothunder') && target.hasSkillTag('nofire')) return 0;
                        const getValueCards = () => {
                            const saveCards = cards.filter(card => target.canSaveCard(card, target));
                            const otherCards = cards.filter(card => !saveCards.includes(card)).sort((a,b) => get.value(a,target) - get.value(b,target));
                            const values = otherCards.slice(0,1);
                            if(target.getAliveBool(1, true)) {
                                if(target.hasSkillTag("maixue", false, player)) {
                                    if(player.hasSkillTag("jueqing", false, target)) {
                                        return values;
                                    } else {
                                        return [];
                                    }
                                } else {
                                    return [];
                                }
                            } else {
                                return values;
                            }
                        };
                        const values = getValueCards();
                        const tag = 'no' + nature;
                        if(target.hasSkillTag(tag)) {
                            const bool = Math.random() < 0.35;
                            if(bool) {
                                return 0;
                            } else {
                                if(values.includes(card)) return 1;
                                else return 0;
                            }
                        } else {
                            if(values.includes(card)) return 1;
                            else return 0;
                        }
                    } else {
                        const getCards = extFunction.randomGets(cards,1);
                        if(getCards.includes(card)) return 1;
                        else return 0;
                    }
                }).forResult();
                if(result.bool && result.cards && result.cards.length > 0) {
                    await target.give(result.cards, player);
                    const suits = result.cards.map(card => get.suit(card, false));
                    for(const suit of suits) {
                        if(!target.storage[event.name].includes(suit)) target.storage[event.name].push(suit);
                    }
                    target.when({ global:["phaseAfter"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.storage[event.name] = [];
                        await player2.removeSkill(event2.name);
                    });
                } else {
                    await target.damage(1, nature, "nosource");
                }
            }
            const taos = player.getCards('hes', card => {
                return lib.filter.cardEnabled(card, player, "forceEnable") && get.name(card, false) === 'tao';
            });
            if(taos.length) {
                const prompt = setColor("〖金刚〗：是否使用一张〖桃〗牌？");
                const next = player.chooseToUse({ name: "tao" }, prompt);
                next.set("type", event.name);
                next.set("prompt", prompt);
                next.set("position", 'hes');
                next.set("filterCard", function (card, player) {
                    return lib.filter.cardEnabled(card, player, "forceEnable") && get.name(card, false) === 'tao';
                });
                next.set("ai1", function (item) {
                    return get.recoverEffect(player, player, player);
                });
                await next;
            }
        },
        ai: {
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
            effect: {
                target: function(card, player, target) {
                    if(player.hasSkillTag("jueqing", false, target)) return;
                    if(player.hasSkillTag("nodamage")) return;
                    if(player.hasSkillTag("nothunder") && player.hasSkillTag("nofire")) return;
                    if(get.tag(card, "damage") && get.attitude(player, target) < 2) {
                        const getShouyi = () => {
                            let shouyi = 0;
                            /**@type {string[]} */
                            const chooseEd = player.storage['TAF_jingang'] || [];
                            const cards = player.getCards('he', card =>{
                                return !chooseEd.includes(get.suit(card, false));
                            });
                            const saveCards = cards.filter(card => player.canSaveCard(card, player));
                            const otherCards = cards.filter(card => !saveCards.includes(card)).sort((a,b) => get.value(a,player) - get.value(b,player));
                            const values = otherCards.slice(0,1);
                            if(!cards.length) {//必受到一点随机属性伤害。
                                if(player.getAliveBool(1,true) && player.hasSkillTag("maixue", false, target) && !target.hasSkillTag("jueqing", false, player)) {
                                    shouyi = 0.5;
                                } else {
                                    shouyi = 2;
                                }
                            } else {
                                if(player.getAliveBool(1,true)) {
                                    if(player.hasSkillTag("maixue", false, target)) {
                                        if(target.hasSkillTag("jueqing", false, player)) {
                                            shouyi = values.length > 0? values.length : 2;
                                        } else {
                                            shouyi = 0.5;
                                        }
                                    } else {
                                        shouyi = 0.5;
                                    }
                                } else {
                                    shouyi = values.length > 0? values.length : 2;
                                }
                            }
                            return shouyi;
                        };
                        const nature = extFunction.randomGet(['fire', 'thunder']);
                        const tag = 'no' + nature;
                        if(player.hasSkillTag(tag)) {
                            const bool = Math.random() < 0.35;
                            if(bool) {
                                return;
                            } else {
                                return [1, getShouyi()];
                            }
                        } else {
                            return [1, getShouyi()];
                        }
                    }
                },
            },
        },
        "_priority": -25,
    },
    TAF_shenji:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            aiOrder:(player, card, num) => {
                const cards = player.getCards('h', card => get.name(card, player) === 'sha');
                if(cards.includes(card)) {
                    const name = get.name(card,false);
                    if(name !== 'sha') return num * 0.85;
                    return num;
                }
                return num;
            },
            cardname:(card, player) => {
                const info = get.info(card,false);
                if (info && info.type === 'equip' && info.subtype === 'equip1') return "sha";
            },
            cardnature:(card, player) => {
                const info = get.info(card,false);
                if (info && info.type === 'equip' && info.subtype === 'equip1') {
                    const color = get.hpColor(player);
                    if(color === "yellow") {
                        return "thunder";
                    } else if(color === "red") {
                        return "fire";
                    }
                }
            },
            selectTarget:(card, player, range) => {
                const name = get.name(card, false);
                if(name === 'sha' || name === 'juedou') {
                    const getbool = extGame.checkIsViewAs(card);
                    if(!getbool) range[1] += 2;
                }
            },
            cardUsable:(card, player, num) => {
                const name = get.name(card, false);
                if(name === 'sha') {
                    const getbool = extGame.checkIsViewAs(card);
                    if(getbool) {
                        return num + Infinity;
                    } else {
                        return num + 2;
                    }
                }
            },
            targetInRange:(card,player,target) => {
                const name = get.name(card, false);
                if(name === 'sha' || name === 'juedou') {
                    const getbool = extGame.checkIsViewAs(card);
                    if(getbool) return true;
                }
            },
        },
        trigger: {
            player: ["phaseDrawBegin"],
        },
        lastDo:true,
        smallfruitSkill:true,
        smallfruitSkill_charlotte:['TAF_boss_shenlvbu1','TAF_boss_shenlvbu2'],
        filter:(event, player) => {
            return !event.numFixed;
        },
        async cost(event, trigger, player) {
            const handNum = player.getHandcardLimit();
            const prompt = setColor("〖神戟〗：是否要弃置所有手牌，然后将手牌摸至" + get.cnNumber(handNum) + " 张？");
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return player.countCards('h') <= handNum;
            }).forResult();
        },
        async content(event, trigger, player) {
            trigger.cancel();
            const cards = player.getCards('h');
            if(cards.length > 0) await player.discard(cards);
            const handNum = player.getHandcardLimit();
            await player.changeCardsTo(handNum);
        },
        ai: {
            threaten: 3,
            unequip: true,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                if (tag === "unequip") {
                    if(!arg.card || !arg.target) return false;
                    if(arg.card.name === 'sha' || arg.card.name === 'juedou') {
                        return extGame.checkIsViewAs(arg.card);
                    }
                    return false;
                } else if (tag === "unequip_ai") {
                    return true;
                }
            },
        },
        "_priority": -25,
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_boss_shenguigaoda = {//神鬼高达
    TAF_boss_juejing:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player: [
                "enterGame",
                "phaseBegin", 
                "recoverBegin",
                "gainMaxHpBegin","loseMaxHpBegin"
            ],
            global: [
                "phaseBefore", 
                "loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"
            ],
        },
        forced:true,
        smallfruitSkill:true,
        initGroup:'shen',
        /**  @param {Player} player  */
        async equipQingGang(player){
            if(player.hasDisabledSlot(1) || !player.canEquip('qinggang',true)) return;
            /**@type {Card[]} */
            const findCards = player.getCardsform_new(['allPile','hesjx']).filter(card => card.name === 'qinggang');
            if(findCards.length > 0) {
                if(player.canEquip(findCards[0], true)) await player.equip(findCards[0]);
                const targets = game.filterPlayer(() => true);
                targets.forEach(target => {
                    target.updateMark();
                    target.update();
                });
            } else {
                const newCard = game.createCard2('qinggang', 'heart', 6);
                qinggang = newCard;
                player.$gain2(newCard);
                if(player.canEquip(newCard, true)) await player.equip(newCard);
            }
        },
        async init(player, skill) {
            const car = Array.from(ui.cardPile.childNodes);
            if(car && car.length > 0) {
                const findqinggang = car.filter(card => card.name === 'qinggang' && card.suit === 'heart' && card.number === 6);
                if(!findqinggang.length) {
                    player.logSkill(skill);
                    const newCard = game.createCard2('qinggang', 'heart', 6);
                    game.cardsGotoPile([newCard], function() {
                        return ui.cardPile.childNodes[get.rand(0, ui.cardPile.childNodes.length - 1)];
                    });
                    game.updateRoundNumber();
                    game.log(player, "将一张新的", newCard, "置入牌堆");
                }
            }
        },
        filter:function(event, player, name){
            if(name && typeof name === "string") {
                switch (name) {
                    case "enterGame":
                    case "phaseBefore":
                        return (event.name !== 'phase' || game.phaseNumber == 0) && player.maxHp !== 2;
                    case "phaseBegin":
                        return !player.hasDisabledSlot(1) && player.canEquip('qinggang',true);
                    case "recoverBegin":
                        return player.hp > 0;
                    case "gainMaxHpBegin":
                    case "loseMaxHpBegin":
                        return true;
                    default:
                        const allPileCards = player.getCardsform_new();
                        const cards = player.getCards('h');
                        return cards.length !== 4 && allPileCards.length > 0;
                }
            };
            return false;
        },
        async content(event, trigger, player) {
            if(player.group !== "shen") player.changeGroup("shen");
            if(player.maxHp !== 2) { player.maxHp = 2; player.update();};
            const name = event.triggername;
            if(name && typeof name === "string") {
                switch (name) {
                    case "enterGame":
                    case "phaseBefore":
                        break;
                    case "phaseBegin":
                        await get.info('TAF_boss_juejing').equipQingGang(player);
                        break;
                    case "recoverBegin":
                        trigger.cancel();
                        game.log(player, "取消回复体力的效果。");
                        break;
                    case "gainMaxHpBegin":
                    case "loseMaxHpBegin":
                        trigger.cancel();
                        game.log(player, "取消获得/失去最大体力的效果。");
                        break;
                    default:
                        await player.changeCardsTo(4).set('ai', (card, player,cards) => {
                            //console.log([card, player,cards]);
                        });
                }
            };
        },
        ai: {
            noh: true,
            nogain: true,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            disPhase: ['phaseDraw'],
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noh": return true;
                    case "nogain": return true;
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            threaten: 3,
            effect: {
                target: function(card, player, target) {
                    if(get.name(card) === 'bingliang') return 0;
                    if (get.tag(card, "recover") && target.hp > 0) {
                        const canSaveCards = target.getCards('hes').filter(card => {
                            const key1 = get.suit(card) === 'heart';
                            const key2 = target.canSaveCard(card, target);
                            return target.hasSkill("TAF_boss_longhun") ? (key1 || key2) : key2;
                        });
                        return player !== target ? "zeroplayertarget" : (canSaveCards.length > 1 ? [0, 1.5] : [0, -3]);
                    }
                    const subtype = get.subtype(card, target);
                    const valueSuits = ['heart', 'spade'];
                    if (subtype && !get.cardtag(card, "gifts")) {
                        if (subtype === "equip1") {
                            const equip1 = target.getEquip(1);
                            if (equip1 && get.name(equip1) === "zhuge") {
                                return [1, -3];
                            } else {
                                return [1, 1];
                            }
                        } else if (["equip2", "equip3", "equip4", "equip5"].includes(subtype)) {
                            const equipIndex = parseInt(subtype.slice(5), 10);
                            const equipCard = target.getEquip(equipIndex);
                            if (equipCard) {
                                const suit = get.suit(equipCard);
                                if (valueSuits.includes(suit)) return [1, -1];
                            } else {
                                return [1, 1];
                            }
                        }
                    }
                },
                player: function(card, player, target) {
                    if (get.tag(card, "recover") && player.hp > 0) {
                        const canSaveCards = player.getCards('hes').filter(card => {
                            const key1 = get.suit(card) === 'heart';
                            const key2 = player.canSaveCard(card, player);
                            return player.hasSkill("TAF_boss_longhun") ? (key1 || key2) : key2;
                        });
                        return player !== target ? (get.attitude(player, target) >= 2 ? [1, 2] : [1,-10]) : (canSaveCards.length > 1 ? [0, 1.5] : [0, -3]);
                    }
                    const subtype = get.subtype(card, player);
                    const valueSuits = ['heart', 'spade'];
                    if (subtype && !get.cardtag(card, "gifts")) {
                        if (subtype === "equip1") {
                            const equip1 = player.getEquip(1);
                            if (equip1 && get.name(equip1) === "zhuge") {
                                return [1, -3];
                            } else {
                                return [1, 1];
                            }
                        } else if (["equip2", "equip3", "equip4", "equip5"].includes(subtype)) {
                            const equipIndex = parseInt(subtype.slice(5), 10);
                            const equipCard = player.getEquip(equipIndex);
                            if (equipCard) {
                                const suit = get.suit(equipCard);
                                if (valueSuits.includes(suit)) {
                                    return [1, -1];
                                }
                            } else {
                                return [1, 1];
                            }
                        }
                    }
                    if(get.tag(card, "damage") && get.attitude(player, target) < 2) return [1, 1];
                },
            },
        },
        "_priority":-250,
    },
    TAF_boss_wushuang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:"useCardToPlayered",
            target:"useCardToTargeted",
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        filter:function(event, player){
            if(get.name(event.card) === 'sha') {
                return !event.getParent()?.directHit.includes(event.target);
            } else if(get.name(event.card) === 'juedou') {
                return true;
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = trigger.card.name;
            if(name ==='sha') {
                const id = trigger.target.playerid;
                const map = trigger.getParent().customArgs;
                if (!map[id]) map[id] = {};
                if (typeof map[id].shanRequired == "number") {
                    map[id].shanRequired++;
                } else {
                    map[id].shanRequired = 2;
                }
            } else if(name === 'juedou') {
                const id = (player == trigger.player ? trigger.target : trigger.player)["playerid"];
                const idt = trigger.target.playerid;
                const map = trigger.getParent().customArgs;
                if (!map[idt]) map[idt] = {};
                if (!map[idt].shaReq) map[idt].shaReq = {};
                if (!map[idt].shaReq[id]) map[idt].shaReq[id] = 1;
                map[idt].shaReq[id]++;
            }
        },
        ai: {
            "directHit_ai": true,
            skillTagFilter: function(player, tag, arg) {
                if (tag === "directHit_ai") {
                    if(!arg.card || !arg.target) return false;
                    const name = arg.card.name;
                    if(name ==='sha') {
                        return arg.target.countCards("hes", "shan") < 2;
                    } else if(name === 'juedou') {
                        return Math.floor(arg.target.countCards("hes", "sha") / 2) <= player.countCards("hes", "sha");
                    } else return false;
                }
            },
        },
        "_priority":Infinity,
    },
    TAF_boss_longhun:{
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
        smallfruitSkill:true,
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
                    boss_longhun: true,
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
            const ViewAs = get.info("TAF_boss_longhun").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                const hasSuits = player.getCards("hes").filter(card => get.suit(card,player) === suit);
                if(filter(Vcard, player, event) && hasSuits.length > 0) return true;
            }
            return false
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_longhun").getViewAs();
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
                const ViewAs = get.info("TAF_boss_longhun").getViewAs();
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
        selectCard: 1,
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
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_longhun").getViewAs();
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
                            const valueCards = hasSuits2.length > 0 ? hasSuits2.slice(0, 1) : hasSuits.slice(0, 1);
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
                    chooseValueCards = hasSuits2.length > 0 ? hasSuits2.slice(0, 1) : hasSuits.slice(0, 1);
                    order = 2;
                    break;
                }
            }
            return !isOrder ? chooseValueCards : order * 1.125;
        },
        check: function (card, cards) {
            /**@type {Player} */
            const NowPlayer = get.player();
            const vlaueCards = get.info("TAF_boss_longhun").getValueCards(NowPlayer);
            if(vlaueCards.includes(card)) return 1;
            else return 0;
        },
        hiddenCard: function (player, name) {
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_longhun").getViewAs();
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                const hasSuits = player.getCards("hes").filter(card => get.suit(card,player) === suit);
                if(name === Vcard.name && hasSuits.length > 0) return true;
            }
            return false;
        },
        ai: {
            threaten: 3,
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
                const order = get.info("TAF_boss_longhun").getValueCards(NowPlayer, true);
                return order;
            },
        },
        subSkill: {
            backup: {
                charlotte: true,
                unique:true,
                filterCard: function(card, player) {
                    const heart = player.getCards('hes').filter(card => get.suit(card, player) === "heart");
                    return heart.includes(card);
                },
                selectCard: 1,
                position: "hes",
                viewAs: function (cards, player) {
                    if (cards.length) {
                        /**@type {VCard[]} */
                        const ViewAs = get.info("TAF_boss_longhun").getViewAs();
                        const Vcard = ViewAs.find(card => card.suitInMap === "heart");
                        if(Vcard) return Vcard;
                        return null;
                    }
                    return null;
                },
                filterTarget: function(card, player, target) {
                    return target === player && target.isDamaged();
                },
                selectTarget: 1,
                ai1: function (card) {
                    /**@type {Player} */
                    const player = get.owner(card) || get.player();
                    const heart = player.getCards('hes').filter(card => get.suit(card, player) === "heart").sort((a, b) => get.value(a, player) - get.value(b, player));
                    const valueCards = heart.slice(0, 1);
                    if(player.hasSkill("TAF_boss_juejing")) {
                        const canSaveCards = player.getCards('hes').filter(card => {
                            const key1 = get.suit(card) === 'heart';
                            const key2 = player.canSaveCard(card, player);
                            return player.hasSkill("TAF_boss_longhun") ? (key1 || key2) : key2;
                        });
                        if(canSaveCards.length > 1) {
                            if(valueCards.includes(card)) return 1;
                            else return 0;
                        } else {
                            return 0;
                        }
                    } else {
                        if(valueCards.includes(card)) return 1;
                        else return 0;
                    }
                },
                precontent: async function (event, trigger, player) {
                    player.logSkill('TAF_boss_longhun');
                },
                onrespond: async function (event,player) {

                },
                onuse: async function (result, player) {

                },
                log: false,
                sub: true,
                sourceSkill: "TAF_boss_longhun",
                "_priority": -25,
            },
        },
        "_priority": 0,
    },
    TAF_boss_jiwu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        locked:false,
        smallfruitSkill:true,
        /**  @param {Player} player  */
        getjiwuSuits(player) {
            let suitlist = [];
            if (!player.hasSkill("TAF_boss_xuanfeng",null,null,false)) suitlist.push("diamond");
            if (!player.hasSkill("TAF_boss_wansha",null,null,false)) suitlist.push("club");
            if (!player.hasSkill("TAF_boss_qiangxi",null,null,false)) suitlist.push("heart");
            if (!player.hasSkill("TAF_boss_tieji",null,null,false)) suitlist.push("spade");
            return suitlist;
        },
        async init(player, skill) {

        },
        async onremove(player, skill) {
            const yanshengSkills = ["TAF_boss_xuanfeng","TAF_boss_wansha","TAF_boss_qiangxi","TAF_boss_tieji"];
            for(const skill of yanshengSkills) {
                if (player.hasSkill(skill,null,null,false)) await player.removeSkill(skill);
            }
        },
        /**  @param {Player} player  */
        filter:function (event, player) {
            /**@type {String[]} */
            const suitlist = get.info('TAF_boss_jiwu').getjiwuSuits(player);
            if(!suitlist || !Array.isArray(suitlist) || suitlist.length === 0) return false;
            const cards = player.getCards('he');
            if (cards.length === 0) return false;
            for(const suit of suitlist) {
                if(cards.filter(card => get.suit(card) === suit).length > 0) return true;
            }
            return false;
        },
        derivation: ["TAF_boss_xuanfeng","TAF_boss_wansha","TAF_boss_qiangxi","TAF_boss_tieji"],
        filterCard: function (card, player, event) {
            /**@type {String[]} */
            const suitlist = get.info('TAF_boss_jiwu').getjiwuSuits(player);
            return suitlist.includes(get.suit(card, player));
        },
        selectCard: 1,
        position: "he",
        check: function(card) {
            /**@type {Player} */
            const NowPlayer = get.owner(card);
            /**@type {String[]} */
            const suitlist = get.info('TAF_boss_jiwu').getjiwuSuits(NowPlayer);
            if(!suitlist || !Array.isArray(suitlist) || suitlist.length === 0) return 0;
            const zhugeCards = NowPlayer.getCards('hes').filter(card => get.name(card) === 'zhuge');
            for(const suit of suitlist) {
                const hasSuits = NowPlayer.getCards('he').filter(card => get.suit(card, NowPlayer) === suit);
                if(hasSuits && hasSuits.length > 0) {
                    const getValueCards = hasSuits.filter(card => {
                        if(NowPlayer.hasSkill("TAF_boss_juejing")) {
                            return zhugeCards.length === 1 ? get.name(card, NowPlayer) !== 'zhuge' : true;
                        } else {
                            return get.value(card, NowPlayer) < compareValue(NowPlayer, "tao");
                        }
                    }).sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
                    if(getValueCards && getValueCards.length > 0) {
                        const valueCards = getValueCards.slice(0, 1);
                        if(valueCards.includes(card)) return 1;
                        else return 0;
                    }
                }
            }
            return 0;
        },
        async content(event, trigger, player) {
            const cards = event.cards;
            if (cards.length === 0) return;
            const suit = get.suit(cards[0], player);
            if (suit) {
                switch (suit) {
                    case "diamond":
                        player.addTempSkill("TAF_boss_xuanfeng");
                        game.log(player, '获得了技能', '#g【旋风】', '。');
                        break;
                    case "club":
                        player.addTempSkill("TAF_boss_wansha");
                        game.log(player, '获得了技能', '#g【完杀】', '。');
                        break;
                    case "heart":
                        player.addTempSkill("TAF_boss_qiangxi");
                        game.log(player, '获得了技能', '#g【强袭】', '。');
                        break;
                    case "spade":
                        player.addTempSkill("TAF_boss_tieji");
                        game.log(player, '获得了技能', '#g【铁骑】', '。');
                        break;
                    default:
                        break;
                }
            }
        },
        ai: {
            threaten: 3,
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = get.player();
                /**@type {String[]} */
                const suitlist = get.info('TAF_boss_jiwu').getjiwuSuits(NowPlayer);
                if(!suitlist || !Array.isArray(suitlist) || suitlist.length === 0) return 0;
                const zhugeCards = NowPlayer.getCards('hes').filter(card => get.name(card) === 'zhuge');
                for(const suit of suitlist) {
                    const hasSuits = NowPlayer.getCards('he').filter(card => get.suit(card, NowPlayer) === suit);
                    if(hasSuits && hasSuits.length > 0) {
                        const getValueCards = hasSuits.filter(card => {
                            if(NowPlayer.hasSkill("TAF_boss_juejing")) {
                                return zhugeCards.length === 1 ? get.name(card, NowPlayer) !== 'zhuge' : true;
                            } else {
                                return get.value(card, NowPlayer) < compareValue(NowPlayer, "tao");
                            }
                        });
                        if(getValueCards && getValueCards.length > 0) return 99;
                    }
                }
                return 0;
            },
            result:{
                player:1,
            },
        },
        "_priority": Infinity,
    },
    TAF_boss_shenqu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player: ["dyingBefore","dyingAfter"],
            global: ["phaseBegin"],
        },
        locked: false,
        smallfruitSkill:true,
        filter:function(event, player , name){
            if(name === "phaseBegin"){
                return event.player !== player && player.countDiscardableCards(player, 'he') > 0;
            } else if(name === "dyingBefore"){
                return player.countDiscardableCards(player, 'he') > 0;
            } else if(name === "dyingAfter"){
                /**@type {VCard[]} */
                const ViewAs = get.info("TAF_boss_longhun").getViewAs();
                const Vcard = ViewAs.find(card => card.suitInMap === "heart");
                if(Vcard) {
                    if (!lib.filter.cardEnabled(Vcard, player, event)) return false
                    const heart = player.getCards('hes').filter(card => {
                        return get.suit(card, player) === "heart" && lib.filter.cardEnabled(card, player, "forceEnable");
                    });
                    return player.isAlive() && heart.length > 0;
                }
                return false;
            }
            return false;
        },
        async cost(event, trigger, player) {
            const name = event.triggername;
            const prompt = name === "dyingAfter" ? setColor("〖神躯〗：是否使用一张龙魂〖桃〗牌？") : setColor("〖神躯〗：是否弃置两张牌？");
            event.result = await player.chooseBool(prompt).set('ai', () => {
                const canSaveCards = player.getCards('hes').filter(card => {
                    const key1 = get.suit(card) === 'heart';
                    const key2 = player.canSaveCard(card, player);
                    return player.hasSkill("TAF_boss_longhun") ? (key1 || key2) : key2;
                });
                if(name === "dyingAfter") {
                    if(player.hasSkill("TAF_boss_juejing")) {
                        return canSaveCards.length > 1;
                    } else {
                        return true;
                    }
                } else {
                    if(player.hasSkill("TAF_boss_juejing")) {
                        return canSaveCards.length < 2;
                    } else {
                        return false;
                    }
                }
            }).forResult();
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "phaseBegin" || name === "dyingBefore") {
                await player.chooseToDiscard(2, 'he', true).set('ai', function(card) {
                    const hsCards = player.getCards('h').sort((a, b) => get.value(a,player) - get.value(b,player));
                    const topTwo1 = hsCards.slice(0, 2);
                    if(topTwo1.length >= 2) {
                        if (topTwo1.includes(card)) return 1;
                        else return 0;
                    } else {
                        const allCards = player.getCards('he').sort((a, b) => get.value(a,player) - get.value(b,player));
                        const topTwo2 = cards.slice(0, 2);
                        if (topTwo2.includes(card)) return 1;
                        else return 0;
                    }
                });
            } else if(name === "dyingAfter") {
                const prompt = setColor("〖神躯〗：请使用一张龙魂〖桃〗牌。");
                const next = player.chooseToUse(true);
                next.set("prompt", prompt);
                next.set('norestore', true);
                next.set('_backupevent', 'TAF_boss_longhun_backup');
                next.set('addCount', false);
                next.set('custom', {
                    add: {},
                    replace: {},
                });
                next.backup('TAF_boss_longhun_backup');
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": 0,
    },
    TAF_boss_xuanfeng:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global: ["loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        locked: false,
        direct:true,
        async init(player, skill) {
            if(!player.checkTargets_xuanfeng) player.checkTargets_xuanfeng = function(){
                const targets = game.filterPlayer(o => {
                    return o.isIn() && o.countCards('he') > 0 && o.countDiscardableCards(player, "he") > 0;
                });
                return targets;
            };
        },
        filter:function(event, player, name){
            if (_status.dying.length > 0) return false;
            const evt = event.getl(player);
            const targets = player.checkTargets_xuanfeng();
            return evt && evt.es && evt.es.length > 0 && targets.length > 0;
        },
        async content(event, trigger, player) {
            const evt = trigger.getl(player);
            let count = evt?.es?.length || 1;
            while (count > 0) {
                count--;
                if (_status.dying.length > 0) return;
                const targets = player.checkTargets_xuanfeng();
                if (targets.length === 0) return;
                const numchoose = Math.min(2, targets.length);
                const prompt = setColor("〖旋风〗：是否要弃置至多"+ get.cnNumber(numchoose) +"名其他角色共计"+ get.cnNumber(numchoose) +"张牌？");
                const result = await player.chooseTarget(prompt, [0, numchoose], function (card, player, target) {
                    return targets.includes(target);
                }).set('ai', function (target) {
                    const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a, b) => {
                        const a_hs = a.getCards('hs').length, b_hs = b.getCards('hs').length;
                        const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                        if (a_es !== b_es) return b_es - a_es;
                        if (a_hs !== b_hs) return b_hs - a_hs;
                        return a.hp - b.hp;
                    });
                    if (enemies.length > 1) {
                        const selectedTargets = enemies.slice(0, 2);
                        if (selectedTargets.includes(target)) return 1;
                        else return 0;
                    } else if (enemies.length === 1) {
                        if (targets.includes(player)) {
                            const selectedTargets = [player, enemies[0]];
                            if (selectedTargets.includes(target)) return 1;
                            else return 0;
                        } else {
                            return 0;
                        }
                    } else {
                        return 0;
                    }
                }).forResult();
                if (result.bool) {
                    player.logSkill(event.name, result.targets);
                    let numdiscard = 0;
                    for (const target of result.targets) {
                        numdiscard ++;
                        player.line(target,'fire');
                        await player.discardPlayerCard(target, "he", true);
                    }
                    if (numdiscard >= 2) {
                        const fanyi = result.targets.map(o => get.translation(o)).join('、');
                        const prompt = setColor("〖旋风〗：是否要从" + fanyi + " 中选择一名对其造成一点伤害？");
                        const Targetresult = await player.chooseTarget(prompt, function (card, player, target) {
                            return result.targets.includes(target);
                        }).set('ai', function (target) {
                            return get.damageEffect(target, player, player);
                        }).forResult();
                        if (Targetresult.bool) {
                            const target = Targetresult.targets[0];
                            player.logSkill(event.name, target);
                            player.line(target,'fire');
                            await target.damage(1, 'nocard', player);
                        }
                    }
                }
            }
        },
        "_priority":0,
    },
    TAF_boss_wansha:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            global: ["dying"],
        },
        forced: true,
        global: ["TAF_boss_wansha_buff"],
        async init(player, skill) {},
        filter:function(event, player, name){ return _status.currentPhase == player && event.player != player; },
        async content(event, trigger, player) {},
        "_priority": 0,
    },
    TAF_boss_wansha_buff:{
        audio:"TAF_boss_wansha",
        mod: {
            cardSavable: function(card, player) {
                if (card.name == "tao" && _status.currentPhase?.isIn() && _status.currentPhase.hasSkill("TAF_boss_wansha") && _status.currentPhase != player) {
                    if (!player.isDying()) {
                        return false;
                    }
                }
            },
            cardEnabled: function (card, player) {
                if (card.name == "tao" && _status.currentPhase?.isIn() && _status.currentPhase.hasSkill("TAF_boss_wansha") && _status.currentPhase != player) {
                    if (!player.isDying()) {
                        return false;
                    }
                }
            },
        },
        charlotte: true,
        forced: true,
        "_priority": 0,
    },
    TAF_boss_qiangxi:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 2,
        locked: false,
        async init(player, skill) {
            if (!player._qiangxiCards) player._qiangxiCards = function() {
                const cards = player.getCards('he').filter(card => {
                    return get.subtype(card, player) == "equip1";
                });
                return cards;
            };
        },
        filter:function (event, player) {
            return player._qiangxiCards().length > 0 || player.hp > 0;
        },
        filterCard: function (card, player, event) {
            return get.subtype(card) == "equip1";
        },
        selectCard: function () {
            const equip1 = _status.event.player._qiangxiCards();
            if (equip1 && equip1.length > 0) {
                return [0, 1];
            } else {
                return 0;
            }
        },
        position: "he",
        filterTarget: function (card, player, target) {
            if (player == target) return false;
            const stat = player.getStat()._boss_qiangxi;
            return !stat || !stat.includes(target);
        },
        selectTarget: function () {
            return 1;
        },
        logTarget: "target",
        line: "fire",
        async content(event, trigger, player) {
            const stat = player.getStat();
            if (!stat._boss_qiangxi) stat._boss_qiangxi = [];
            const cards = event.cards;
            const targets = event.targets;
            if (cards.length === 0) await player.loseHp();
            if (targets.length === 0) return;
            stat._boss_qiangxi.push(targets[0]);
            await targets[0].damage(1, 'nocard', player);
        },
        ai: {
            threaten: 3,
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = get.player();
                return compareOrder(NowPlayer, 'sha') * 0.95;
            },
            result:{
                target:function (player, target, card){
                    if (ui.selected.cards && ui.selected.cards.length > 0) {
                        return get.damageEffect(target, player, target);
                    } else {
                        const canSaveCards = player.getCards('hes').filter(card => {
                            const key1 = get.suit(card) === 'heart';
                            const key2 = player.canSaveCard(card, player);
                            return player.hasSkill("TAF_boss_longhun") ? (key1 || key2) : key2;
                        });
                        if (canSaveCards.length > 1) {
                            return get.damageEffect(target, player, target);
                        } else {
                            return 0;
                        }
                    }
                },
            },
        },
        "_priority":0,
    },
    TAF_boss_tieji:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["useCardToPlayered"],
        },
        logTarget: "target",
        frequent: true,
        preHidden: true,
        shaRelated: true,
        filter(event, player, name) {
            const targets = event.targets;
            if (!targets || targets.length !== 1) return false;
            const card = event.card;
            return card.name === 'sha' || card.name === 'juedou';
        },
        check(event, player) {
            return get.attitude(player, event.target) < 2;
        },
        async content(event, trigger, player) {
            const name = trigger.card.name;
            const target = trigger.targets[0];
            const skillKey = player.hasSkill('TAF_boss_wushuang');
            /**
             * 史上最人性化的铁骑AI。
             */
            const judgeresult = await player.judge(function (card) {
                const suit = get.suit(card);
                const cards_he = target.getCards('he').sort((a, b) => get.value(a,target) - get.value(b,target));
                if(!cards_he || cards_he.length === 0) return 0;
                let setValueSuits = []; 
                for(const card of cards_he) {
                    const suit = get.suit(card, target);
                    if(setValueSuits.includes(suit)) continue;
                    setValueSuits.push(suit);
                }
                let getValueSuits = [];//模拟对于玩家不重要的花色
                if(setValueSuits.length <= 1) {
                    getValueSuits = setValueSuits.slice(0,1);
                } else {
                    getValueSuits = setValueSuits.slice(0,2);
                }
                if(!getValueSuits.includes(suit)) {//提前返回判定结果
                    return -4;
                } else {
                    const getValuecards = [];//模拟对于玩家不重要的对应花色牌，排序后的第一张价值最低的牌
                    const selectSuits = [];
                    for(const card of cards_he) {
                        const suit = get.suit(card, target);
                        if(getValueSuits.includes(suit) && !selectSuits.includes(suit)) {
                            getValuecards.push(card);
                            selectSuits.push(suit);
                        }
                    }
                    const filtercards = cards_he.filter(card => !getValuecards.includes(card));//过滤出模拟对于玩家不重要的对应花色牌首张牌。
                    if(name ==='sha') {
                        const selected = filtercards.filter(c => get.name(c) === 'shan');
                        if(skillKey) {//玩家有无双技能
                            if(selected.length > 1 && getValueSuits.includes(suit)) return 2;
                            return - 2;
                        } else {//玩家没有无双技能
                            if(selected.length > 0 && getValueSuits.includes(suit)) return 2;
                            return - 2;
                        }
                    } else if(name ==='juedou') {
                        const selected = filtercards.filter(c => get.name(c) === 'sha');
                        if(skillKey) {
                            if(selected.length > 1 && getValueSuits.includes(suit)) return 2;
                            return - 2;
                        } else {
                            if(selected.length > 0 && getValueSuits.includes(suit)) return 2;
                            return - 2;
                        }
                    } else {
                        return - 1;
                    }
                }
            }).forResult();
            const suit = judgeresult.suit;
            if(name ==='sha') {
                if(!target.hasSkill('fire_fengyin')) target.addTempSkill('fire_fengyin');
            } else if(name === 'juedou') {
                if(!target.hasSkill('fire_yijue')) target.addTempSkill('fire_yijue');
            }
            const prompt = setColor("请弃置一张" + get.translation(suit) + "牌，否则不能响应" + get.translation(trigger.card) + "！");
            const disresult = await target.chooseToDiscard(prompt, 1, 'he', function(card) {
                return get.suit(card) === suit;
            }).set('ai', function(card) {
                /**
                 * 就问你思路清晰不清晰！
                 */
                if (judgeresult.bool === true) {
                    const filtercards = target.getCards('he').filter(card => get.suit(card) === suit).sort((a, b) => get.value(a, target) - get.value(b, target));
                    if(filtercards.length > 0) return get.value(card, target) === get.value(filtercards[0], target);
                    return false;
                }
                return false;
            }).forResult();
            if(!disresult.bool) {
                trigger.getParent().directHit.add(target);
                game.log(target, "未弃置" , suit , "牌，其不能响应", player ,"使用" , trigger.card, "！");
            }
        },
        ai:{
            order: 13,
            "directHit_ai": true,
            ignoreSkill: true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg){
                if (tag == "directHit_ai") {
                    return arg?.target && get.attitude(player, arg.target) < 2;
                }
                if (tag == "ignoreSkill") {
                    if (!arg || arg.isLink || !arg.card) return false;
                    if (arg.card.name !== "sha" || arg.card.name !== "juedou") return false;
                    if (!arg.target || get.attitude(player, arg.target) >= 2) return false;
                    const skill = arg.skill;
                    const target = arg.target;
                    if (!target || !skill) return false;
                    if (!target.getSkills(true, false).includes(skill)) return false;
                    const key1 = lib.skill[skill].persevereSkill;
                    const key2 = lib.skill[skill].charlotte;
                    const key3 = get.is.locked(skill, target);
                    if (arg.card.name === "juedou") {//锁定技失效，忽略锁定技的effec收益
                        if (!key1 && !key2 && key3) return true;
                    }
                    if (arg.card.name === "sha") {//非锁定技失效，忽略非锁定技的effec收益
                        if (!key1 && !key2 && !key3) return true;
                    }
                    return false;
                }
            },
        },
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_boss_fengdu = {//酆都大帝

};
/** @type {Object<string, extSkill>}*/
const TAF_boss_sunwukong = {//孙悟空
    TAF_boss_qitian:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #EE9A00>齐天</font>",
        intro: {
            name: "<font color= #EE9A00>齐天</font>",
            onunmark: true,
            content: (storage = [], player) => {
                const setSuits = ['spade', 'heart', 'club', 'diamond'];
                const storagex = player.storage['TAF_boss_qitian'] || 0;
                const index = storagex % 4;
                const suit = setSuits[index];
                return `当前循环节：${get.translation(suit)}。`;
            },
            markcount: function(storage, player) {
                const setSuits = ['spade', 'heart', 'club', 'diamond'];
                const storagex = player.storage['TAF_boss_qitian'] || 0;
                const index = storagex % 4;
                const suit = setSuits[index];
                return get.translation(suit);
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = 0;
            player.markSkill(skill);
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
            player.unmarkSkill(skill);
        },
        mod: {
            aiOrder: (player, card, num) => {
                const tagCards = player.getCards("s", card => card.hasGaintag("boss_qitian_tag"));
                if(!tagCards.includes(card)) return num;
                return num + 0.25;
            },
            maxHandcardFinal:() => 3,
        },
        trigger:{
            global: ["useCardAfter"], 
            source: ["damageAfter"],
            player: ["damageAfter"],
        },
        firstDo: true,
        forced: true,
        smallfruitSkill:true,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("boss_qitian_tag"));
            game.deleteFakeCards(tagCards);
        },
        filter:(event, player, name) => {
            if(event.name === "useCard") {
                if(event.player === player) return false;
                const bool = extGame.checkIsScard(event);
                if(!bool) return false;
                const evts = game.getAllGlobalHistory('useCard', evt => {
                    return evt.player !== player && extGame.checkIsScard(evt);
                });
                return evts.length >= 36 && evts.length % 36 === 0;
            } else {
                let target;
                if(!event.source || get.itemtype(event.source) !== "player") return false;
                if(event.source === player) target = event.player;
                else target = event.source;
                if(!target || get.itemtype(target) !== "player" || target === player) return false;
                const cards = target.getCards('h');
                if(!cards.length) return false;
                const setSuits = ['spade', 'heart', 'club', 'diamond'];
                const storage = player.storage['TAF_boss_qitian'] || 0;
                const index = storage % 4;
                const suit = setSuits[index];
                const hasBool = cards.some(card => card.hasGaintag("boss_qitian_tag") && get.suit(card,target) === suit);
                if(hasBool) return false;
                return event.num && event.num > 0 && cards.some(card => get.suit(card,target) === suit);
            }
        },
        async content(event, trigger, player) {
            if(trigger.name === "useCard") {
                player.line(trigger.player, 'fire');
                const next = player.phase('TAF_boss_qitian');
                event.next.remove(next);
                trigger.next.push(next);
            } else {
                if(!('TAF_boss_qitian' in player.storage) || typeof player.storage['TAF_boss_qitian'] !== 'number') {
                    player.storage['TAF_boss_qitian'] = 0;
                }
                let target;
                if(trigger.source === player) target = trigger.player;
                else target = trigger.source;
                const cards = target.getCards('h');
                const setSuits = ['spade', 'heart', 'club', 'diamond'];
                const storage = player.storage['TAF_boss_qitian'] || 0;
                const index = storage % 4;
                const suit = setSuits[index];
                const toCards = cards.filter(card => get.suit(card,target) === suit);
                if(toCards.length) {
                    const card = extFunction.randomGet(toCards);
                    if(card && get.itemtype(card) === "card") {
                        target.addGaintag(card,"boss_qitian_tag");
                        target.directgains(target.getCards("h"));
                        target.update();
                        player.storage['TAF_boss_qitian']++;
                        player.markSkill('TAF_boss_qitian');
                    }
                }
            }
        },
        ai: {
            threaten: 3,
            setMaxHp: (skill, player) => 72,
            disPhase: (skill, player) => "phaseDraw",
            shownPlayerCard: (card, player, target, skill) => {
                if(card.hasGaintag("boss_qitian_tag")) return true;
            },
            updateCards: (skill, event, player) => {
                const cards = extGet.cardsForm('cardPile');
                const others = [];
                for(const target of game.filterPlayer().sortBySeat(player)) {
                    const tagCards = target.getCards("h", card => card.hasGaintag("boss_qitian_tag"));
                    if(tagCards.length) others.push(...tagCards);
                }
                const tagCards = player.getCards("s", card => card.hasGaintag("boss_qitian_tag"));
                if(cards.length + others.length === 0) {
                    game.deleteFakeCards(tagCards);
                } else {
                    const topCards = cards.slice(0, 1);
                    const bottomCards = cards.slice(-2);
                    const getCards = [...new Set(topCards.concat(bottomCards))];//牌堆的卡牌
                    const toFakeCards = [...new Set(getCards.concat(others))];
                    const changeFilter = () => {
                        if(tagCards.length !== toFakeCards.length) return true;
                        return toFakeCards.some(card => !tagCards.some(cardx => cardx._cardid === card.cardid));
                    };
                    if(changeFilter()) {
                        game.deleteFakeCards(tagCards);
                        const newCards = game.createFakeCards(toFakeCards);
                        player.directgains(newCards, null, "boss_qitian_tag");
                        const edTops = topCards.slice();
                        const edBottoms = getCards.filter(card => !edTops.includes(card));
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("boss_qitian_tag"));
                        for (const card of nowTagCards) {
                            const id = card._cardid;
                            const top = edTops.find(card => card.cardid == id);
                            if(top) player.addGaintag(card, "cp_top_tag");
                            const bottom = edBottoms.find(card => card.cardid == id);
                            if(bottom) player.addGaintag(card, "cp_bottom_tag");
                            if(others.length) {
                                const cardx = others.find(cardx => cardx.cardid == id);
                                if(cardx) {
                                    const owner = get.owner(cardx);
                                    if (owner && get.itemtype(owner) == "player") {
                                        const name = owner.name;
                                        player.addGaintag(card, name);
                                    }
                                }
                            }
                        }
                    }
                }
            },
            changeCards: {
                filter: (event, player, name) => player.countCards('h') > 3,
                content: async (event, trigger, player) => {
                    const disNum = player.countCards('h') - 3;
                    if(disNum > 0) {
                        const prompt = setColor('〖齐天〗：请弃置' + get.cnNumber(disNum) + '张手牌。');
                        await player.chooseToDiscard(prompt, 'h', disNum, true).set('ai', (card)=> {
                            const sorted = player.getCards('h').sort((a, b) => get.value(a,player) - get.value(b,player));
                            const chooseCards = sorted.slice(0, disNum);
                            if(chooseCards.includes(card)) return 1;
                            else return 0;
                        });
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_boss_bianhua:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext:"<font color= #FF2400>变化</font>",
        intro: {
            name:"<font color= #FF2400>变化</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                const used = player.storage['TAF_boss_bianhua_used'] || [];
                const start = `已进行${used.length}次变化：［`;
                const end = `］。`;
                dialog.addText(start);
                if(used.length) {
                    const button = get.info("TAF_boss_bianhua").button;
                    const list = [];
                    for(const name of used) list.push([name,player]);
                    dialog.addSmall([list, (item, type, position, noclick, node) => button(item, "character", position, noclick, node)]);
                }
                dialog.addText(end);
            },
            markcount:function(storage, player) {
                const used = player.storage['TAF_boss_bianhua_used'] || [];
                return `${used.length}`;
            },
        },
        init: async function (player, skill) {
            const map = get.info('TAF_boss_bianhua').getPhaseSkills(player);
            if(!player.storage[skill]) player.storage[skill] = map;
            console.log('孙悟空变化Map',player.storage[skill]);
            if(!player.storage[skill + '_used']) player.storage[skill + '_used'] = [];
            if(!player.storage[skill + '_clearSkills']) player.storage[skill + '_clearSkills'] = [];
            player.markSkill(skill);
        },
        onremove: async function (player, skill) {
            player.unmarkSkill(skill);
            delete player.storage[skill];
            delete player.storage[skill + '_used'];
        },
        trigger:{
            player: ["phaseBeginStart","phaseBegin","phaseAnyAfter"],
        },
        lastDo: true,
        forced: true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            const { phaseList, index } = extGet.phaseInfo();
            if(name === "phaseBeginStart") {
                return get.info("TAF_boss_bianhua").getBianHua(player, "回合开始").length > 0;
            } else if(name === "phaseBegin") {
                const fanyi = get.translation(phaseList[0]);
                return get.info("TAF_boss_bianhua").getBianHua(player, fanyi).length > 0;
            } else {
                if(phaseList[index +1]) {
                    const fanyi = get.translation(phaseList[index +1]);
                    return get.info("TAF_boss_bianhua").getBianHua(player, fanyi).length > 0;
                } else {
                    return get.info("TAF_boss_bianhua").getBianHua(player, "回合结束").length > 0;
                }
            }
        },
        /**@param {Player} player @param {string} name  */
        async useSkill(player, name, clearTime, logv = true) {
            if(!player.hasSkill('TAF_boss_bianhua')) return;
            if(!('TAF_boss_bianhua_used' in player.storage) || !Array.isArray(player.storage['TAF_boss_bianhua_used'])) {
                player.storage['TAF_boss_bianhua_used'] = [];
            }
            if(!('TAF_boss_bianhua_clearSkills' in player.storage) || !Array.isArray(player.storage['TAF_boss_bianhua_clearSkills'])) {
                player.storage['TAF_boss_bianhua_clearSkills'] = [];
            }
            const used = player.storage['TAF_boss_bianhua_used'];
            const startSkills = player.getSkills(null, null, false);
            const info = get.character(name) || lib.character[name];
            if(info && info.skills && Array.isArray(info.skills) && info.skills.length) {
                const skills = info.skills.filter(i => extGame.yzlhFilterSkills(i, player));
                if(skills.length) {
                    if(!used.includes(name)) player.storage['TAF_boss_bianhua_used'].unshift(name);
                    player.markSkill('TAF_boss_bianhua');
                    const group = info.group;
                    if(group && typeof group === 'string') await player.changeGroup(group);
                    const sex = info.sex;
                    if(sex && typeof sex === 'string' && player.sex !== sex) {
                        player.sex = sex;
                        game.log(player, '将性别转换为', get.translation(sex), '性。');
                    }
                    await player.restoreSelf([1,2,3,4,5,'judge']);
                    player.flashAvatar("TAF_boss_bianhua", name);
                    await player.addSkill(skills);
                    const endSkills = player.getSkills(null, null, false);
                    const otherSkills = endSkills.filter(skill => !startSkills.includes(skill));
                    player.storage['TAF_boss_bianhua_clearSkills'] = skills.concat(otherSkills);
                    player.when(clearTime).assign({ firstDo: true }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        const originalSkills = ["TAF_boss_qitian","TAF_boss_bianhua","TAF_boss_jingang"];
                        const clearSkills = skills.concat(otherSkills, [event2.name]);
                        const newclearSkills = [...new Set(clearSkills)];
                        await Promise.all(newclearSkills.map(async (skill) => {
                            /**@type {string[]} */
                            const allSkills = game.expandSkills([skill], true);
                            for(const skill of allSkills) {
                                const markNunm  = player2.countMark(skill);
                                if(markNunm && typeof markNunm === 'number') {
                                    player2.clearMark(skill);
                                }
                                player2.unmarkSkill(skill);
                            }
                            await player2.removeSkill(skill);
                        }));
                    });
                    if(player.storage['TAF_boss_bianhua_used'].length >= 72) {
                        player.storage['TAF_boss_bianhua_used'] = [];
                        player.markSkill('TAF_boss_bianhua');
                        const players = game.filterPlayer().sortBySeat(player);
                        player.line(players,'fire');
                        players.forEach(p => {
                            if(!p.isLinked()) p.link(true);
                        });
                        await player.damage(3, 'thunder', "nocard", "nosource");
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            const { phaseList, index } = extGet.phaseInfo();
            if(name === "phaseBeginStart") {
                const list = get.info("TAF_boss_bianhua").getBianHua(player, "回合开始");
                if(list.length) {
                    const name = extFunction.randomGet(list);
                    const clearTime = phaseList[0] + 'Before';
                    await get.info("TAF_boss_bianhua").useSkill(player, name, clearTime);
                }
            } else if(name === "phaseBegin") {
                const fanyi = get.translation(phaseList[0]);
                const list = get.info("TAF_boss_bianhua").getBianHua(player, fanyi);
                if(list.length) {
                    const name = extFunction.randomGet(list);
                    const clearTime = phaseList[1] + 'Before';
                    await get.info("TAF_boss_bianhua").useSkill(player, name, clearTime);
                }
            } else {
                const { phaseList, index } = extGet.phaseInfo();
                if(phaseList[index + 1]) {
                    const fanyi = get.translation(phaseList[index +1]);
                    const list = get.info("TAF_boss_bianhua").getBianHua(player, fanyi);
                    if(list.length) {
                        const name = extFunction.randomGet(list);
                        let clearTime = 'phaseEnd';
                        if(phaseList[index + 2]) {
                            clearTime = phaseList[index + 2] + 'Before';
                        }
                        await get.info("TAF_boss_bianhua").useSkill(player, name, clearTime);
                    }
                } else {
                    const list = get.info("TAF_boss_bianhua").getBianHua(player, "回合结束");
                    if(list.length) {
                        const name = extFunction.randomGet(list);
                        const clearTime = "phaseBeginStart";
                        await get.info("TAF_boss_bianhua").useSkill(player, name, clearTime);
                    }
                }
            }
        },
        /**
         * @example
         * get.info("TAF_boss_bianhua").getPhaseSkills(game.me);
         */
        getPhaseSkills(player) {
            /**@type {Map<string, Object.<string, string[]>} */
            const skillMap = new Map();
            const phaseMap = {
                回合开始: ['phaseBefore','phaseBegin'],
                准备阶段: ['phaseZhunbei'],
                判定阶段: ['phaseJudge','judge'],
                摸牌阶段: ['phaseDraw'],
                出牌阶段: ['phaseUse','chooseToUse'],
                弃牌阶段: ['phaseDiscard'],
                结束阶段: ['phaseJieshu'],
                回合结束: ['phaseEnd','phaseAfter'],
            };
            for(const name in phaseMap) if(!skillMap.has(name)) skillMap.set(name, {});
            /**@param {string} skill */
            const checkSkill = (skill, value = '回合开始') => {
                const info = get.info(skill);
                const sourceSkill = get.sourceSkillFor(skill);
                const sourceText = get.skillInfoTranslation(sourceSkill, player);
                if(typeof sourceText !== 'string' || !sourceText.length) return false;
                const toCheck = value === '出牌阶段' ? info.enable : info.trigger;
                if(!toCheck) return false;
                /**@type {string[]} */
                const checkList = phaseMap[value];
                if(!checkList || !Array.isArray(checkList) || !checkList.length) return false;
                if(value !== '出牌阶段') {
                    for(const item of ['player', 'global', 'source', 'target']) {
                        if(!toCheck[item]) continue;
                        const target = toCheck[item];
                        if(typeof target === 'string' && checkList.some(i => target === i || target.includes(i))) {
                            return true;
                        } else if(Array.isArray(target) && target.some(str => checkList.some(i => str === i || str.includes(i)))) {
                            return true;
                        }
                    }
                } else {
                    if(typeof toCheck === 'string' && checkList.some(i => toCheck === i || toCheck.includes(i))) {
                        return true;
                    } else if(Array.isArray(toCheck) && toCheck.some(str => checkList.some(i => str === i || str.includes(i)))) {
                        return true;
                    }
                }
                return false;
            };
            const result = extGet.packsCharacter(true, (pack, name, character) => {
                const fanyi = lib.translate[name];
                if(fanyi.includes("悟空") || name.includes('wukong')) return false;
                const group = character.group;
                if(!group || typeof group !== 'string') return false;
                /**@type {string[]} */
                const allSkills = game.expandSkills(character.skills.slice());
                if(!allSkills.length) return false;
                const skills = allSkills.filter((thisSkill) => extGame.yzlhFilterSkills(thisSkill, player));
                if(!skills.length) return false;
                let isAdd = false;
                for(const [phase, map] of skillMap) {
                    if(skills.some(skill => checkSkill(skill, phase))) {
                        if(!map[group]) map[group] = [];
                        if(!map[group].includes(name)) {
                            map[group].push(name);
                            isAdd = true;
                        }
                    }
                }
                return isAdd;
            });
            return skillMap;
        },
        /**
         * @example 
         * game.me.storage['TAF_boss_bianhua_used'].push("lukang")
         * game.me.markSkill("TAF_boss_bianhua");
         * get.info("TAF_boss_bianhua").getBianHua(game.me, "出牌阶段");
         */
        getBianHua(player, phase2) {
            let result = [];
            /**@type {Map<string, Object.<string, string[]>} */
            const skillMap = player.storage['TAF_boss_bianhua'];
            if(!skillMap || !(skillMap instanceof Map)) return result;
            const used = player.storage['TAF_boss_bianhua_used'] || [];
            for(const [phase, map] of skillMap) {
                if(phase === phase2) {
                    const groups = Object.keys(map).sort(lib.sort.group);
                    for(const group of groups) {
                        const names = map[group];
                        if(!names || names.length === 0) continue;
                        const others = names.filter(name => !used.includes(name));
                        if(!others.length) continue;
                        const name = extFunction.randomGet(others);
                        result.push(name);
                    }
                }
            }
            return result;
        },
        button: function (args, type = "character", position, noclick, node) {
            let item = undefined,  player = get.player();
            for(const arg of args) {
                if(typeof arg === "string") item = arg;
                else if(get.itemtype(arg)) player = arg;
            }
            node = ui.create.buttonPresets.character(item, "character", position, noclick);
            node.player = player;
            node.link = item;
            const info = get.character(item);
            const getSkills = () => {
                const skills = info.skills || [];
                return skills.filter(i => extGame.yzlhFilterSkills(i, player));
            };
            const skills = getSkills();
            node.skills = skills;
            if (skills.length) {
                const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
                const skillnode = ui.create.caption(
                    `<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`,
                    node
                );
                skillnode.style.left = "2px";
                skillnode.style.bottom = "2px";
            }
            node._customintro = function (uiintro, evt) {
                const character = node.link;
                const characterInfo = get.character(node.link);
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
        ai: {
            threaten: 3,
        },
        group: ['TAF_boss_bianhua_phaseUse'],
        subSkill:{
            phaseUse: {
                audio: "TAF_boss_bianhua",
                init: async function (player, skill) {
                    if(!player.storage[skill]) player.storage[skill] = [];
                },
                enable: "phaseUse",
                usable: 1,
                filter:function(event, player, name){
                    return get.info("TAF_boss_bianhua").getBianHua(player, "出牌阶段").length > 0;
                },
                chooseButton: {
                    dialog: function (event, player) {
                        const prompt = setColor("〖变化〗：请选择一张武将牌并获得其全部技能直到下个变化开始前。");
                        const button = get.info("TAF_boss_bianhua").button;
                        const used = player.storage['TAF_boss_bianhua_used'] || [];
                        const list = player.storage['TAF_boss_bianhua_phaseUse'] || [];
                        if(!list.length || list.some(i => used.includes(i))) {
                            player.storage['TAF_boss_bianhua_phaseUse'] = get.info("TAF_boss_bianhua").getBianHua(player, "出牌阶段");
                        }
                        const buttons = [];
                        for(const name of player.storage['TAF_boss_bianhua_phaseUse']) buttons.push([name,player]);
                        return ui.create.dialog(prompt, [buttons, (item, type, position, noclick, node) => button(item, type, position, noclick, node)]);
                    },
                    check: function (button) {
                        const player = button.player;
                        const list = player.storage['TAF_boss_bianhua_phaseUse'] || [];
                        if(!list.length) return 0;
                        const sortlist = list.slice().sort((a, b) => {
                            const ainfo = get.character(a);
                            const binfo = get.character(b);
                            if(ainfo && binfo) {
                                const askills = ainfo.skills.filter(i => extGame.yzlhFilterSkills(i, player)).length;
                                const bskills = binfo.skills.filter(i => extGame.yzlhFilterSkills(i, player)).length;
                                return bskills - askills;
                            } else {
                                return 0;
                            }
                        });//简单且抽象
                        if(button.link === sortlist[0]) return 1;
                        else return 0;
                    },
                    backup: function (links, player) {
                        const name = links[0];
                        player.storage['TAF_boss_bianhua_phaseUse'] = [];
                        return {
                            filterCard: () => false,
                            selectCard: -1,
                            log: false,
                            async content(content, trigger, player) {
                                const { phaseList, index } = extGet.phaseInfo();
                                const getIndex = phaseList.indexOf("phaseUse");
                                let clearTime = 'phaseEnd';
                                if(phaseList[getIndex + 1]) {
                                    clearTime = phaseList[index + 1] + 'Before';
                                }
                                const clearSkills = player.storage['TAF_boss_bianhua_clearSkills'] || [];
                                const newclearSkills = [...new Set(clearSkills)];
                                await Promise.all(newclearSkills.map(async (skill) => {
                                    /**@type {string[]} */
                                    const allSkills = game.expandSkills([skill], true);
                                    for(const skill of allSkills) {
                                        const markNunm  = player.countMark(skill);
                                        if(markNunm && typeof markNunm === 'number') {
                                            player.clearMark(skill);
                                        }
                                        player.unmarkSkill(skill);
                                    }
                                    await player.removeSkill(skill);
                                }));
                                player.logSkill("TAF_boss_bianhua");
                                await get.info("TAF_boss_bianhua").useSkill(player, name, clearTime);
                            },
                        };
                    },
                    prompt(links, player) {
                        const name = links[0];
                        return setColor(`〖变化〗：是否要获得〖${get.translation(name)}〗的全部技能直到下个变化开始前？`);
                    },
                },
                ai:{
                    order: function (item, player) {
                        /**@type {Player} */
                        let NowPlayer = get.player();
                        if(player && get.itemtype(player) === 'player') NowPlayer = player;
                        let order = Infinity;
                        const clearSkills = NowPlayer.storage['TAF_boss_bianhua_clearSkills'] || [];
                        for(const skill of clearSkills) {
                            const thisOrder = get.order(skill, NowPlayer);
                            if(thisOrder && typeof thisOrder === 'number' && thisOrder > 0) {
                                if(thisOrder <= order) order = thisOrder * 0.985;
                            }
                        }
                        return order === Infinity? 13 : order;
                    },
                    result:{
                        player: 1,
                    },
                },
                sub: true,
                sourceSkill: "TAF_boss_bianhua",
                "_priority": Infinity,
            },
        },
        "_priority": -Infinity,
    },
    TAF_boss_jingang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: [ "changeHpBegin" ],
        },
        forced:true,
        lastDo:true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            return event.num < -2 || event.num > 2;
        },
        async content(event, trigger, player) {
            if(trigger.num < -2) {
                trigger.num = -2;
            } else if(trigger.num > 2) {
                trigger.num = 2;
            }
            game.log(player, "将体力值变化削减至两点！");
            /**  @param {Player} target */
            const goon = async (target) => {
                if(target == player) return false;
                const Pcards = player.getCards('h');
                const TallCards = target.getCards('hej');
                if(TallCards.length > Pcards.length) {
                    const setDisNum = Math.abs(TallCards.length - Pcards.length);
                    const es = target.getDiscardableCards(player, "e");
                    const hs = target.getDiscardableCards(player, "h");
                    const js = target.getDiscardableCards(player, "j");
                    const setDisCards = es.concat(hs, js);
                    /**  @param {Card[]} array  */
                    const shuffle = (array) =>{
                        for (let i = array.length - 1; i > 0; i--) {
                            const j = Math.floor(Math.random() * (i + 1));
                            [array[i], array[j]] = [array[j], array[i]];
                        }
                        return array;
                    }
                    const disNum = Math.min(setDisNum, setDisCards.length);
                    if(disNum > 0) {
                        const sortEs = shuffle(es), sortHs = shuffle(hs), sortJs = shuffle(js);
                        const sortDisCards = sortEs.concat(sortHs, sortJs).slice(0, disNum);
                        if(sortDisCards.length > 0) {
                            player.line(target,'fire');
                            let next = target.discard(sortDisCards);
                            next.discarder = player;
                            await next;
                        }
                    }
                    const loseHpNum = Math.max(1, Math.floor(TallCards.length / 7));
                    await target.loseHp(loseHpNum);
                    return true;
                } else {
                    return false;
                }
            };
            const evt = trigger.getParent();
            if(evt && evt.name === "damage") {//因伤害
                if(evt.source && evt.source !== player) {
                    player.line(evt.source, "fire");
                    const goonResult = await goon(evt.source);
                }
            } else {
                const targets = player.getEnemies();
                if (targets && targets.length) {
                    const findTargets = targets.filter((target) => {
                        const Pcards = player.getCards('h');
                        const TallCards = target.getCards('hej');
                        return TallCards.length > Pcards.length && target !== player;
                    });
                    if(findTargets.length > 0) {
                        const target = findTargets.randomGet();
                        player.line(target, "fire");
                        game.log(player, '使用技能', '#g【金刚】', '随机选择了一名敌方角色：', target, '。');
                        const goonResult = await goon(target);
                    }
                }
            }
            player.update();
        },
        ai: {
            threaten: 3,
            noTurnover: true,
            skipList: (skill, player) => true,
        },
        "_priority":-25,//特殊！
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_boss_yangjian = {//杨戬
    TAF_boss_xuangong:{
        audio: "ext:银竹离火/audio/character/skill:4",
        init: async function (player, skill) {
            if(!player.storage.boss_xuangong) {
                player.storage.boss_xuangong = { begin:[], end:[] };
                player.storage.boss_xuangong.begin = get.info('TAF_boss_xuangong').getDamageSkills(player, true);
                player.storage.boss_xuangong.end = get.info('TAF_boss_xuangong').getDamageSkills(player, false);
            }
            if(!player.storage.boss_xuangong_used) player.storage.boss_xuangong_used = { source:[], player:[]};
            console.log('杨戬玄功Map',player.storage.boss_xuangong);
        },
        onremove: async function (player, skill) {
            const { begin, end } = player.storage.boss_xuangong;
            if(begin && Array.isArray(begin)) {
                await player.removeSkill(begin);
            }
            if(end && Array.isArray(end)) {
                await player.removeSkill(end);
            }
            delete player.storage.boss_xuangong;
            delete player.storage.boss_xuangong_used;
            player.updateMarks();
        },
        mod: {
            aiOrder: (player, card, num) => {
                const tagCards = player.getCards("s", card => card.hasGaintag("boss_xuangong_tag"));
                if(!tagCards.includes(card)) return num;
                return num + 0.25;
            },
            maxHandcardFinal:() => 5,
            yzlhDyingNumberResult: (player, num) => {
                const maxHp = isNaN(player.maxHp) ? 0 : player.maxHp;
                return Math.min(-8, maxHp -1);
            },
        },
        trigger: {
            global: ["changeHpAfter"],
            source: ["damageBefore"],
            player: ["damageBefore"],
        },
        firstDo: true,
        forced: true,
        smallfruitSkill:true,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("boss_xuangong_tag"));
            game.deleteFakeCards(tagCards);
        },
        filter:(event, player, name) => {
            const usedMap = player.storage.boss_xuangong_used;
            if(!usedMap || typeof usedMap !== 'object' || usedMap === null) return false;
            const keys = ['source', 'player'];
            if(keys.some(item => !(item in usedMap))) return false;
            const getSkills = get.info('TAF_boss_xuangong').getCanUseSkills(event, player, name,  true);
            return getSkills.length > 0;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            let type = undefined;
            const clearTrigger = {
                global: ["phaseAfter"],
                source: [],
                player: [],
            }
            if (name === "damageBefore") {
                if (trigger.source && trigger.source === player && player.hp > 0) {//你造成伤害时
                    clearTrigger.source.push("damageAfter");
                    type = "source";
                } else if (trigger.player && trigger.player === player && player.hp <= 0) {//你受到伤害时
                    clearTrigger.player.push("damageAfter");
                    type = "player";
                }
            } else if (name === "changeHpAfter") {
                const damageEvt = trigger.getParent();
                if (damageEvt.source && damageEvt.source === player && player.hp <= 0) {//你造成伤害后
                    clearTrigger.source.push("damageAfter");
                    type = "source";
                } else if (damageEvt.player && damageEvt.player === player && player.hp > 0) {//你受到伤害后
                    clearTrigger.player.push("damageAfter");
                    type = "player";
                }
            }
            if(typeof type !== 'string') return;
            /**@type {string[]} */
            const used = player.storage.boss_xuangong_used[type];
            /**@type {string[]} */
            const getSkills = get.info('TAF_boss_xuangong').getCanUseSkills(trigger, player, name, false);
            if(!getSkills.length) return;
            let toAdd = extFunction.randomGet(getSkills);
            if(used.length) {
                await Promise.all(used.map(async (skill) => {
                    if(player.hasSkill(skill,null,null,false)) {
                        await player.removeSkill(skill);
                    }
                }));
                const targetSkills = getSkills.filter(skill => !used.includes(skill));
                if(targetSkills.length > 0) {
                    toAdd = extFunction.randomGet(targetSkills);
                    player.storage.boss_xuangong_used[type].push(toAdd);
                } else {
                    player.storage.boss_xuangong_used[type] = [toAdd];
                }
            } else {
                player.storage.boss_xuangong_used[type].push(toAdd);
            }
            clearTrigger['player'].push(toAdd + "After");
            await player.restoreSelf([1,2,3,4,5,'judge']);
            const characterName = get.info('TAF_boss_xuangong').getCharacterName(toAdd);
            if(characterName && typeof characterName === 'string') {
                const info = lib.character[characterName] || get.character(characterName);
                const group = info.group;
                if(group && typeof group === 'string') await player.changeGroup(group);
                const sex = info.sex;
                if(sex && typeof sex === 'string' && player.sex !== sex) {
                    player.sex = sex;
                    game.log(player, '将性别转换为', get.translation(sex), '性。');
                }
                player.flashAvatar("TAF_boss_xuangong", characterName);
                player.update();
            }
            const startSkills = player.getSkills(null, null, false);
            await player.addSkill(toAdd);
            const endSkills = player.getSkills(null, null, false);
            const otherSkills = endSkills.filter(skill => !startSkills.includes(skill));
            
            player.when(clearTrigger).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                const originalSkills = ["TAF_boss_xuangong","TAF_boss_xuanjian","TAF_boss_yjshenqu","TAF_boss_yjshenwu","TAF_boss_yjshenzhi"];
                const needClears = player2.getSkills(null, null, false).filter(skill =>{
                    if(originalSkills.includes(skill)) return false;
                    if(skill.startsWith("player_when_")) return false;
                    return true;
                });
                const clearSkills = needClears.concat(otherSkills, [toAdd, event2.name]);
                const newclearSkills = [...new Set(clearSkills)];
                await Promise.all(newclearSkills.map(async (skill) => {
                    /**@type {string[]} */
                    const allSkills = game.expandSkills([skill], true);
                    for(const skill of allSkills) {
                        const markNunm  = player2.countMark(skill);
                        if(markNunm && typeof markNunm === 'number') {
                            player2.clearMark(skill);
                        }
                        player2.unmarkSkill(skill);
                    }
                    await player2.removeSkill(skill);
                }));
            });
        },
        /** @param {GameEvent} event @param {Player} player @param {string} name */
        getCanUseSkills:(event, player, name, isFilter = false) =>{
            const getSkills = new Set();
            const map = player.storage.boss_xuangong;
            if(!map || typeof map !== 'object' || map === null) return [...getSkills];
            const keys = ['begin', 'end'];
            if(keys.some(item => !(item in map))) return [...getSkills];
            const getEventResult = () => {
                /** @type {{bool: boolean, event: GameEvent, type: string, endKeys: string[], skills: string[]}}*/
                const result = { 
                    bool: false, 
                    event: undefined, 
                    type: undefined,
                    endKeys: [],
                    skills: [],
                };
                if (name === "damageBefore") {
                    if (event.source && event.source === player && player.hp > 0) {//第一形态：你造成伤害前，体力值大于0；
                        result.bool = true;
                        result.event = event;
                        result.type = "source";
                        result.endKeys = ['Before', 'Begin'];
                        result.skills = player.storage.boss_xuangong.begin;
                    } else if (event.player && event.player === player && player.hp <= 0) {//第二形态：你受到伤害前，体力值不大于0；
                        result.bool = true;
                        result.event = event;
                        result.type = "player";
                        result.endKeys = ['Before', 'Begin'];
                        result.skills = player.storage.boss_xuangong.begin;
                    }
                } else if (name === "changeHpAfter") {
                    if(player.isAlive() && event.num < 0) {
                        const damageEvt = event.getParent();
                        if (damageEvt && damageEvt.name === "damage") {
                            if (damageEvt.source && damageEvt.source === player && player.hp <= 0) {//第二形态，你造成伤害后，体力值不大于0时
                                result.bool = true;
                                result.event = damageEvt;
                                result.type = "source";
                                result.endKeys = ['End', 'After', 'Source'];
                                result.skills = player.storage.boss_xuangong.end;
                            } else if (damageEvt.player && damageEvt.player === player && player.hp > 0) {//第一形态：你受到伤害后，体力值大于0；
                                result.bool = true;
                                result.event = damageEvt;
                                result.type = "player";
                                result.endKeys = ['End', 'After', 'Source'];
                                result.skills = player.storage.boss_xuangong.end;
                            }
                        }
                    }
                }
                return result;
            };
            const getResult = getEventResult();
            if(!getResult.bool) return [...getSkills];
            const evt = getResult.event, type = getResult.type, endKeys = getResult.endKeys, skills = getResult.skills;
            if(!skills.length) return [...getSkills];
            const checkTypeList = ['global', type];//新增一个全局触发器的判断。
            const findTrigger = endKeys.map(str => "damage" + str);
            /** @param {string} skill */
            const checkGoOn = (skill) => {
                /**@type {string[]} */
                const allSkills = game.expandSkills([skill]);
                if(allSkills.some(skill => {
                    const info = get.info(skill);
                    return info.init && typeof info.init === 'function';
                })) return false;
                /** @param {string} item */
                const filter = (item) => {
                    let bool = false;
                    const info = get.info(item);
                    const getTrigger = info.trigger;
                    if (!getTrigger) return bool;
                    for(const type of checkTypeList) {
                        /** @type {string|string[]} */
                        const targetTrigger = getTrigger[type];
                        if(!targetTrigger) continue;
                        const triggernamelist = [];
                        if(Array.isArray(targetTrigger)) {
                            const list = targetTrigger.filter(item => {
                                return findTrigger.some(item2 => item.includes(item2));
                            });
                            triggernamelist.push(...list);
                        } else if(typeof targetTrigger === 'string') {
                            if(findTrigger.some(item => targetTrigger.includes(item))) {
                                triggernamelist.push(targetTrigger);
                            }
                        }
                        if(!triggernamelist.length) continue;
                        const getIndex = info.getIndex;//？？？
                        const getFilter = info.filter;
                        if (typeof getIndex == "function") {
                            try {
                                for(const triggername of triggernamelist) {
                                    const indexedResult = getIndex(evt, player, triggername);
                                    if (Array.isArray(indexedResult)) {
                                        if (!getFilter || indexedResult.some(indexedData => getFilter(evt, player, triggername, indexedData))) {
                                            bool = true;
                                            break;
                                        }
                                    }
                                    if (typeof indexedResult == "number" && indexedResult > 0) {
                                        if (!getFilter || getFilter(evt, player, triggername)) {
                                            bool = true;
                                            break;
                                        }
                                    }
                                }
                            } catch (e) {
                                bool = false;
                            }
                        } else if(getFilter) {
                            try {
                                for(const triggername of triggernamelist) {
                                    const getBool = getFilter(evt, player, triggername);
                                    if(typeof getBool === 'boolean' && getBool) {
                                        bool = true;
                                        break;
                                    }
                                }
                            } catch (e) {
                                bool = false;
                            }
                        } else {
                            bool = true;
                        }
                    }
                    return bool;
                };
                return allSkills.some(skill => filter(skill));
            };
            for(const skill of skills) {
                if(checkGoOn(skill)) getSkills.add(skill);
                if(isFilter && getSkills.size > 0) break;
            }
            return [...getSkills];
        },
        /**
         * 获取[造成伤害或受到伤害] 时/后的技能
         * @param {boolean} isBegin 时/后
         * @param {Player} player 
         * @example
         * get.info('TAF_boss_xuangong').getDamageSkills(game.me, true);
         * get.info('TAF_boss_xuangong').getDamageSkills(game.me, false);
         */
        getDamageSkills(player, isBegin = true){
            const damageList = isBegin ? ['Before', 'Begin'] : ['End', 'After', 'Source'];
            const findList = damageList.map(str => "damage" + str);
            const getConfig = Number(game.getExtensionConfig("银竹离火", "TAFset_TAF_YJ_xuangong"));
            let isNoName = true;
            if(getConfig === 2) isNoName = false;
            /**@param {Object.<string, string[]|string>} obj */
            const filter = (obj) => {
                if(!obj || typeof obj !== 'object' || obj === null) return false;
                for(const key in obj) {
                    if(!obj.hasOwnProperty(key)) continue;
                    const value = obj[key];
                    if(Array.isArray(value)) {
                        if(value.some(item => findList.some(str => item.includes(str)))) return true;
                    } else if(typeof value === 'string') {
                        if(findList.some(str => value.includes(str))) return true;
                    }
                }
                return false;
            };
            const getSkills = new Set();
            const result = extGet.packsCharacter(isNoName, (pack, name, character) => {
                /**@type {string[]} */
                const allSkills = game.expandSkills(character.skills.slice());
                if(!allSkills || allSkills.length === 0) return false;
                const skills = allSkills.filter((thisSkill) => {
                    if(!extGame.yzlhFilterSkills(thisSkill, player)) return false;
                    const info = get.info(thisSkill);
                    return filter(info.trigger)
                });
                if(skills.length === 0) return false;
                const sourceSkills = skills.map(skill => get.sourceSkillFor(skill)).filter(i => typeof i === 'string' && i.length);
                sourceSkills.forEach(skill => getSkills.add(skill));
                return true;
            });
            return [...getSkills];
        },
        getCharacterName(skill){
            for(const name in lib.character) {
                const info = lib.character[name] || get.character(name);
                if(!info) continue;
                if(info.skills && info.skills.includes(skill)) {
                    return name;
                }
            }
            return undefined;
        },
        ai: {
            noe: true,
            nogain: true,
            reverseEquip:true,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe":
                    case "reverseEquip":
                        const cards = player.getCards("s", card => card.hasGaintag("boss_xuangong_tag"));
                        return cards.length > 0;
                    case "nogain": 
                        return player.countCards('h') >= 5;
                    default: 
                        return false;
                }
            },
            dyingNum: (skill, player) => -8,
            disPhase: (skill, player) => "phaseDraw",
            setMaxHp: (skill, player) => 9,
            updateCards: (skill, event, player) => {
                const cards = extGet.cardsForm('cardPile');
                const tagCards = player.getCards("s", card => card.hasGaintag("boss_xuangong_tag"));
                if(!cards.length) {
                    game.deleteFakeCards(tagCards);
                } else {
                    const topCards = cards.slice(0, 2);
                    const bottomCards = cards.slice(-2);
                    const getCards = [...new Set(topCards.concat(bottomCards))];
                    const changeFilter = () => {
                        if(tagCards.length !== getCards.length) return true;
                        return getCards.some(card => !tagCards.some(cardx => cardx._cardid === card.cardid));
                    };
                    if(changeFilter()) {
                        game.deleteFakeCards(tagCards);
                        const newCards = game.createFakeCards(getCards);
                        player.directgains(newCards, null, "boss_xuangong_tag");
                        const edTops = topCards.slice();
                        const edBottoms = getCards.filter(card => !edTops.includes(card));
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("boss_xuangong_tag"));
                        for (const card of nowTagCards) {
                            const id = card._cardid;
                            const top = edTops.find(card => card.cardid == id);
                            if(top) player.addGaintag(card, "cp_top_tag");
                            const bottom = edBottoms.find(card => card.cardid == id);
                            if(bottom) player.addGaintag(card, "cp_bottom_tag");
                        }
                    }
                }
            },
            changeCards: {
                filter: (event, player, name) => player.countCards('h') > 5,
                content: async (event, trigger, player) => {
                    const disNum = player.countCards('h') - 5;
                    if(disNum > 0) {
                        const prompt = setColor('〖玄功〗：请弃置' + get.cnNumber(disNum) + '张手牌。');
                        await player.chooseToDiscard(prompt, 'h', disNum, true).set('ai', (card)=> {
                            const sorted = player.getCards('h').sort((a, b) => get.value(a,player) - get.value(b,player));
                            const chooseCards = sorted.slice(0, disNum);
                            if(chooseCards.includes(card)) return 1;
                            else return 0;
                        });
                    }
                },
            },
        },
        "_priority": Infinity,
    },
    TAF_boss_xuanjian: {
        audio:"ext:银竹离火/audio/character/skill:4",
        mod: {
            aiValue: (player, card, num) => {
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                const suit = get.suit(card, player);
                /**@type {VCard[]} */
                const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
                for(const Vcard of ViewAs) {
                    if(suit === Vcard.suitInMap) {
                        const original = extGet.originalValue(Vcard, player);
                        return Math.max(num, original);
                    }
                }
                return num;
            },
            aiUseful: (player, card, num) => {
                const allCards = player.getCards("hes");
                if(!allCards.includes(card)) return num;
                const suit = get.suit(card, player);
                /**@type {VCard[]} */
                const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
                for(const Vcard of ViewAs) {
                    if(suit === Vcard.suitInMap) {
                        const original = extGet.originalUseful(Vcard, player);
                        return Math.max(num, original);
                    }
                }
                return num;
            },
        },
        init: async function (player, skill) {
            if (!player.storage.TAF_boss_xuanjian) player.storage.TAF_boss_xuanjian = false;
        },
        onremove: async function (player, skill) {
            delete player.storage.TAF_boss_xuanjian;
        },
        enable: ["chooseToUse", "chooseToRespond"],
        locked: false,
        smallfruitSkill:true,
        /**@param {Player} player */
        getViewAs: (player) => {
            const ViewAs = [];
            const bool = player.storage.TAF_boss_xuanjian;
            let suitMap = { sha: "diamond", TAF_leishan: "club", jiu: "heart", wuxie: "spade" };
            let natureMap = { sha: "thunder", TAF_leishan: "thunder", jiu: undefined, wuxie: undefined };
            if(bool) {
                suitMap = { sha: "diamond", TAF_bingshan: "club", tao: "heart", wuxie: "spade" };
                natureMap = { sha: "ice", TAF_bingshan: "ice", tao: undefined, wuxie: undefined };
            }
            const names = Object.keys(suitMap);
            for(const name of names) {
                const card = {
                    name: name,
                    nature: natureMap[name],
                    suitInMap: suitMap[name],
                    isCard: true,
                    boss_xuanjian: true,
                };
                const Vcard = get.autoViewAs(card, "unsure");
                ViewAs.push(Vcard);
            }
            return ViewAs;
        },
        filter:(event, player) => {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            return ViewAs.some(card => {
                return filter(card, player, event) && player.countCards("hes", { suit: card.suitInMap }) > 0;
            });
        },
        filterCard: (card, player, event) => {
            if (ui.selected.cards.length) return get.suit(card, player) == get.suit(ui.selected.cards[0], player);
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const suit = Vcard.suitInMap;
                if(filter(Vcard, player, event) && get.suit(card, player) === suit) return true;
            }
            return false
        },
        position: "hes",
        selectCard: [1,2],
        complexCard: true,
        yzlhViewAs:['TAF_leishan','TAF_bingshan'],
        viewAs: (cards, player) => {
            if (cards.length) {
                const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
                for(const Vcard of ViewAs) {
                    const suit = Vcard.suitInMap;
                    if(get.suit(cards[0], player) !== suit) continue;
                    return Vcard;
                }
                return null;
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
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return result;
            const type = event.type;
            const hes = player.getCards("hes").sort((a, b) => get.value(a, player) - get.value(b, player));
            const hs = player.getCards("hs").sort((a, b) => get.value(a, player) - get.value(b, player));
            const getDisBool = () => {
                /**@type {Player} */
                const target = _status.currentPhase;
                if(!target || get.attitude(player, target) >= 2) return false;
                return target.countDiscardableCards(player, 'he') > 0;
            };
            const disBool = getDisBool();
            for(const Vcard of ViewAs){
                if(!filter(Vcard, player, event)) continue;
                const suit = Vcard.suitInMap, name = Vcard.name;
                if(!player.countCards("hes", { suit: suit })) continue;
                const suitCards1 = hes.filter(card => get.suit(card, player) === suit);
                const suitCards2 = hs.filter(card => get.suit(card, player) === suit);
                const Vorder = get.order(Vcard, player);
                if(type == 'phase') {
                    if(name === "jiu") {
                        result.bool = true;
                        result.order = 13;
                        result.cards = suitCards2.length ? suitCards2.slice(0, 1) : suitCards1.slice(0, 1);
                    } else if (Vorder > 0 && player.hasValueTarget(Vcard)) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.order = Vorder + 0.25;
                            let num = 1;
                            if(suit === "heart") {
                                num = 1;
                            } else if(suit === "diamond") {
                                num = 2;
                            } else {
                                num = disBool ? 2 : 1;
                            }
                            result.cards = suitCards2.length >= num ? suitCards2.slice(0, num) : suitCards1.slice(0, num);
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(player, dying) < 2) break;
                    result.bool = true;
                    result.order = 13;
                    result.cards = suitCards2.length ? suitCards2.slice(0, 1) : suitCards1.slice(0, 1);
                    break;
                } else {
                    let num = 1;
                    if(suit === "spade" || suit === "club") {
                        num = disBool ? 2 : 1;
                    }
                    result.bool = true;
                    result.order = Vorder + 0.25;
                    result.cards = suitCards2.length >= num ? suitCards2.slice(0, num) : suitCards1.slice(0, num);
                    break;
                }
            }
            return result;
        },
        check: (card) => {
            /**@type {Player} */
            const player = get.player();
            const result = get.info("TAF_boss_xuanjian").getValueCards(player);
            if(!result.bool || !result.cards || result.cards.length === 0) return 0;
            if(result.cards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            player.changeZhuanhuanji("TAF_boss_xuanjian");
            player.when("useCard").assign({ lastDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const cards = trigger2.cards || [];
                const name = get.name(trigger2.card);
                if(["sha", "tao", "jiu"].includes(name) && cards.length == 2) {
                    trigger2.baseDamage ++;
                    game.log(player2, '使用技能', '#g【玄鉴】', '转化的' ,trigger2.card, "基础数值+1。");
                }
            });
            player.when(["useCardAfter","respondAfter"]).assign({ lastDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const cards = trigger2.cards || [];
                const name = get.name(trigger2.card);
                if(["TAF_leishan","TAF_bingshan", "wuxie"].includes(name) && cards.length == 2) {
                    /**@type {Player} */
                    const target = _status.currentPhase;
                    if(target && get.itemtype(target) === "player" && target !== player2) {
                        const disNum = target.countDiscardableCards(player2, 'he');
                        if(disNum > 0) {
                            player2.line(target, "thunder");
                            await player2.discardPlayerCard(target, 'he', true);
                        }
                    }
                }
            });
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        promptfunc: function (event, player) {
            const bool = player.storage.TAF_boss_xuanjian;
            if(!bool) {
                return setColor('〖阳〗：你可以将同花色的一至两张牌「♦丨♣丨♥丨♠」当作对应的「雷杀丨雷闪丨酒丨无懈」使用或打出。');
            } else {
                return setColor('〖阴〗：你可以将同花色的一至两张牌「♦丨♣丨♥丨♠」当作对应的「冰杀丨冰闪丨桃丨无懈」使用或打出。');
            }
        },
        hiddenCard: function (player, name) {
            /**@type {VCard[]} */
            const ViewAs = get.info("TAF_boss_xuanjian").getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                const num = player.countCards("hes", { suit: Vcard.suitInMap });
                if(name === Vcard.name && num > 0) return true;
            }
            return false;
        },
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player){
                const bool = player.storage.TAF_boss_xuanjian;
                if(!bool) {
                    return setColor('〖阳〗：你可以将同花色的一至两张牌「♦丨♣丨♥丨♠」当作对应的「雷杀丨雷闪丨酒丨无懈」使用或打出。');
                } else {
                    return setColor('〖阴〗：你可以将同花色的一至两张牌「♦丨♣丨♥丨♠」当作对应的「冰杀丨冰闪丨桃丨无懈」使用或打出。');
                }
            },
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
                        return  allCards.some(card => get.suit(card, player) === "heart");
                    case "respondTao":
                        return  allCards.some(card => get.suit(card, player) === "heart") && player.storage.TAF_boss_xuanjian;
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
                const result = get.info("TAF_boss_xuanjian").getValueCards(NowPlayer);
                if(!result.bool || !result.cards || result.cards.length === 0) return 0;
                return result.order;
            },
            effect: {
                player: function(card, player, target) {
                    if(!card || typeof card !== "object" || card == null) return;
                    if(!('boss_xuanjian' in card)) return;
                    if(player === target && get.name(card) === 'jiu') {
                        return [1, 3];
                    }
                },
            },
        },
        "_priority": 0,
    },
    TAF_boss_yjshenqu:{
        audio:"ext:银竹离火/audio/character/skill:6",
        trigger: {
            player: [ "changeHpBegin"],
        },
        forced:true,
        lastDo:true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            return event.num < -2 || event.num > 2;
        },
        async content(event, trigger, player) {
            const changeNum = Math.abs(trigger.num);
                if(trigger.num < -2) {
                trigger.num = -2;
            } else if(trigger.num > 2) {
                trigger.num = 2;
            }
            game.log(player, "将体力值变化削减至两点！");
            if(changeNum > 2) {
                let targets = [], isMode = false;
                const mode = get.mode();
                const banMode = ["identity", "guozhan", "doudizhu", "versus"];
                if(banMode.includes(mode)) {
                    targets = game.players.filter(o => o.isIn() && o !== player)
                } else {
                    targets = player.getEnemies();
                    isMode = true;
                }
                if (targets && targets.length) {
                    const target = targets.randomGet();
                    player.line(target, "thunder");
                    const logP = isMode? '随机选择了一名敌方角色：': '随机选择了一名其他角色：'
                    game.log(player, '发动技能', '#g【神躯】', logP, target, '。');
                    await target.loseHp(1);
                }
            }
            player.update();
        },
        ai: {
            threaten: 3,
            noTurnover: true,
            skipList: (skill, player) => true,
        },
        "_priority":-50,//特殊！
    },
    TAF_boss_yjshenwu:{
        audio:"ext:银竹离火/audio/character/skill:6",
        trigger: {
            global: ["phaseAfter"],
            player: ["phaseUseBegin"],
        },
        forced:true,
        firstDo:true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            if(name === "phaseAfter") return event.player != player;
            const evt = event.getParent("phase");
            if (evt && get.itemtype(evt) == 'event' && evt.name === "phase") {
                if(!evt.skill || evt.skill !== 'TAF_boss_yjshenwu') return false;
                const equip1 = ['TAF_zhanyaojian','TAF_sanjianliangrendao','TAF_kaishanfu'];
                return !player.hasDisabledSlot(1) && equip1.some(item => lib.card[item] && player.canEquip(item,true));
            }
            return false;
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            if(name === "phaseAfter") {
                const next = player.phase(event.name);
                event.next.remove(next);
                trigger.next.push(next);
            } else {
                const list = [];
                const equip1 = ['TAF_zhanyaojian','TAF_sanjianliangrendao','TAF_kaishanfu'];
                for(const name of equip1) {
                    if(!lib.card[name]) continue;
                    if(!player.canEquip(name,true)) continue;
                    list.push(name);
                }
                if(list.length) {
                    const name = extFunction.randomGet(list);
                    let suit = undefined;
                    let number = 0;
                    switch (name) {
                        case 'TAF_kaishanfu':
                            suit = 'diamond';
                            number = 5;
                            break;
                        case 'TAF_zhanyaojian':
                            suit = 'heart';
                            number = 2;
                            break;
                        case 'TAF_sanjianliangrendao':
                            suit = 'club';
                            number = 12;
                            break;
                        default:
                            break;
                    }
                    const args = [name, suit, number];
                    const newCard = game.createCard(...args);
                    player.$gain2(newCard);
                    await player.equip(newCard);
                    const Vcard1 = { name: 'TAF_wuleijue', nature: "thunder", isCard: true };
                    const Vcard2 = { name: 'TAF_wanjianjue', nature: "thunder", isCard: true };
                    const result = await player.chooseCardsToUse([Vcard1, Vcard2]).forResult();
                }

            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": Infinity,
    },
    TAF_boss_yjshenzhi:{
        audio:"ext:银竹离火/audio/character/skill:7",
        trigger: {
            global: ["damageAfter","dyingAfter"],
        },
        lastDo:true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            const type = event.name;
            /** @type {Player} */
            const target = type == 'damage' ? event.source : event.player;
            if(!target || get.itemtype(target) !== 'player' || target === player) return false;
            if(!target.isIn()) return false;
            let bool = false;
            if(type == 'damage') {
                const nowNum = event.num || 0;
                if(nowNum <= 0) return false;
                const evts = target.getAllHistory("sourceDamage");
                const damageSum = evts.reduce((acc, evt) => {
                    return acc + (evt.num || 0);
                }, 0);
                if(damageSum < 9) return false;
                const history = damageSum - nowNum;
                const count = Math.floor(damageSum / 9) - Math.floor(history / 9);
                if(count > 0) bool = true;
            } else {
                const evts = game.getRoundHistory("everything", evt => {
                    if(evt.name !== type) return false;
                    return evt.player === target;
                });
                if(evts.length <= 1) bool = true;
            }
            /**@type {Player[]} */
            const getXTs = game.filterPlayer2((o) => o.name === 'TAF_boss_xiaotianquan');
            if(getXTs.some(xT => {
                const storage = xT.storage['TAF_boss_shenzhi'] || [];
                return storage.includes(target);
            })) return false;
            const card = get.autoViewAs({
                name: 'TAF_Character_xiaotianquan', 
                nature: 'thunder', 
                suit: 'club',
                number: 2,
                isCard: true,
            }, "unsure");
            return bool && player.canUse(card,target);
        },
        async cost(event, trigger, player) {
            const type = trigger.name;
            /** @type {Player} */
            const target = type == 'damage' ? trigger.source : trigger.player;
            const prompt = setColor(`〖神旨〗：是否要召唤神犬${get.poptip('TAF_Character_xiaotianquan')}暂时咬定「${get.translation(target)}」？`);
            const result = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, target) < 2;
            }).forResult();
            if(result.bool) {
                event.result = { bool: true, targets: [target], };
            }
        },
        async content(event, trigger, player) {
            let targets = event.targets || [];
            const card = get.autoViewAs({
                name: 'TAF_Character_xiaotianquan', 
                nature: 'thunder', 
                suit: 'club',
                number: 2,
                isCard: true,
            }, "unsure");
            targets = targets.filter(target => get.itemtype(target) === 'player' && target !== player && player.canUse(card,target));
            if(targets.length) {
                await player.useCard(card, targets, "noai");
            }
        },
        ai: {
            threaten: 3,
        },
        "_priority": -50,//特殊！
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_boss_xiaotianquan = {//哮天犬
    TAF_boss_shenzhi:{
        audio: true,
        init: async function (player, skill) {
            if(!('TAF_boss_shenzhi' in player.storage)) player.storage['TAF_boss_shenzhi'] = [];
            if(!('TAF_boss_shenzhi_yaoding' in player.storage)) player.storage['TAF_boss_shenzhi_yaoding'] = 2;
            let targets = player.storage['TAF_boss_shenzhi'] || [];
            targets = targets.filter(target => {
                if(get.itemtype(target) !== 'player') return false;
                return !extGet.checkTargetHas(target,'杨戬');
            });
            if(!targets.length) {
                let next = game.createEvent(skill);
                next.player = player;
                _status.event.next.remove(next);
                _status.event.after.unshift(next);
                next.setContent(async function(event, trigger, player) {
                    player.chat('为何要召唤吾？后会有期！')
                    player.logSkill(skill);
                    const allcards = player.getCards('hejsx');
                    if(allcards && allcards.length > 0) {
                        await player.loseToDiscardpile(allcards);
                    }
                    game.log(player, "退出战场。");
                    await game.removePlayerOL(player);
                });
            } else {
                player.storage['TAF_boss_shenzhi'] = targets;
                player.storage['TAF_boss_shenzhi_yaoding'] = 2;
                player.markSkill(skill);
            }
        },
        onremove: async function (player, skill) {
            const skills = ['TAF_boss_xianshao','TAF_boss_shenyin'];
            await player.removeSkill(skills);
            delete player.storage['TAF_boss_shenzhi'];
            delete player.storage['TAF_boss_shenzhi_yaoding'];
            player.unmarkSkill(skill);
        },
        mark: true,
        marktext: "<font color= #EE9A00>神旨</font>",
        intro: {
            name:"<font color= #EE9A00>神旨</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                let targets = player.storage['TAF_boss_shenzhi'] || [];
                targets = targets.filter(target => {
                    if(get.itemtype(target) !== 'player') return false;
                    return !extGet.checkTargetHas(target,'杨戬');
                });
                if (targets.length) {
                    const button = get.info("sznLingyuMark").$createButton;
                    dialog.addText("暂时咬定［");
                    dialog.addSmall([targets, (item, type, position, noclick, node) => button(item, "character", position, noclick, node)]);
                    dialog.addText("］。");
                } else {
                    dialog.addText("未咬定任何角色。");
                }
            },
            markcount:function(storage, player) {
                if(!('TAF_boss_shenzhi' in player.storage) || !('TAF_boss_shenzhi_yaoding' in player.storage)) return 0;
                if(!Array.isArray(player.storage['TAF_boss_shenzhi']) || player.storage['TAF_boss_shenzhi'].length === 0) return 0;
                if(typeof player.storage['TAF_boss_shenzhi_yaoding'] !== 'number') return 0;
                return player.storage['TAF_boss_shenzhi_yaoding'] || 0;
            },
        },
        trigger: {
            global: [ "dieAfter" ],
        },
        firstDo: true,
        forced: true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            let targets = player.storage['TAF_boss_shenzhi'] || [];
            targets = targets.filter(target => {
                if(get.itemtype(target) !== 'player') return false;
                return !extGet.checkTargetHas(target,'杨戬');
            });
            return targets.includes(event.player) && targets.length - 1 === 0;
        },
        async content(event, trigger, player) {
            player.storage['TAF_boss_shenzhi'] = [];
            const allcards = player.getCards('hejsx');
            if(allcards && allcards.length > 0) {
                await player.loseToDiscardpile(allcards);
            }
            game.log(player, "退出战场。");
            await game.removePlayerOL(player);
        },
        "_priority": Infinity,
    },
    TAF_boss_xianshao:{
        audio: true,
        mod: {
            cardUsable: (card,player,num) => {
                if (get.tag(card,'damage')) {
                    return num + Infinity;
                }
            },
            targetInRange: (card,player,target) => {
                if (get.tag(card,'damage')) return true;
            },
        },
        trigger: {
            player: ["phaseBegin","phaseEnd"],
            global: ["useCard1","gameDrawAfter"],
        },
        firstDo: true,
        forced: true,
        smallfruitSkill:true,
        global:['TAF_boss_xianshao_yaoding'],
        filter:(event, player, name) => {
            switch(name) {
                case "phaseBegin":
                case "phaseEnd":
                case "gameDrawAfter":
                    return player.countCards('h') < 9;
                case "useCard1":
                    if(!get.tag(event.card,'damage')) return false;
                    const yaodings = (tx) => {
                        /**@type {Player[]} */
                        let targets = tx.storage['TAF_boss_shenzhi'] || [];
                        targets = targets.filter(target => {
                            if(get.itemtype(target) !== 'player') return false;
                            return !extGet.checkTargetHas(target,'杨戬');
                        });
                        return targets;
                    };
                    return yaodings(player).includes(event.player);
                default:
                    return false;
            }
        },
        async content(event, trigger, player) {
            const name = event.triggername;
            switch(name) {
                case "phaseBegin":
                case "phaseEnd":
                case "gameDrawAfter":
                    if(player.countCards('h') < 9) await player.draw(9 - player.countCards('h'));
                    break;
                case "useCard1":
                    player.line(trigger.player, 'fire');
                    break;
                default:
                    break;
            }
        },
        ai: {
            disPhase: ['phaseDraw'],
            effect: {
                player: function(card, player, target) {
                    if (get.tag(card,'damage')) {
                        let targets = player.storage['TAF_boss_shenzhi'] || [];
                        targets = targets.filter(target => {
                            if(get.itemtype(target) !== 'player') return false;
                            return !extGet.checkTargetHas(target,'杨戬');
                        });
                        if(targets.includes(target)) return [1, 9];
                    }
                },
            },
        },
        subSkill:{
            yaoding:{
                mod: {
                    playerEnabled: function (card, player, target) {
                        const yaodings = (tx) => {
                            /**@type {Player[]} */
                            let targets = tx.storage['TAF_boss_shenzhi'] || [];
                            targets = targets.filter(target => {
                                if(get.itemtype(target) !== 'player') return false;
                                return !extGet.checkTargetHas(target,'杨戬');
                            });
                            return targets;
                        };
                        if (get.tag(card,'damage')) {
                            if(player.hasSkill("TAF_boss_xianshao")) {
                                return yaodings(player).includes(target);
                            } else {
                                const skilltargets = game.filterPlayer2(o => o.hasSkill("TAF_boss_xianshao") && yaodings(o).includes(player));
                                if(skilltargets.length) {
                                    return skilltargets.includes(target);
                                }
                            }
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
                sourceSkill: "TAF_boss_xianshao",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    TAF_boss_shenyin:{
        audio: true,
        trigger: {
            player: [ "changeHpAfter" ],
            global: [ "phaseEnd" ],
        },
        firstDo: true,
        forced: true,
        smallfruitSkill:true,
        filter:(event, player, name) => {
            switch(name) {
                case "changeHpAfter":
                    return player.hp <= 0;
                case "phaseEnd":
                    let targets = player.storage['TAF_boss_shenzhi'] || [];
                    targets = targets.filter(target => {
                        if(get.itemtype(target) !== 'player') return false;
                        return !extGet.checkTargetHas(target,'杨戬');
                    });
                    if(!targets.includes(event.player)) return false;
                    let yaoding = player.storage['TAF_boss_shenzhi_yaoding'] || 0;
                    return yaoding > 0;
                default:
                    return false;
            }
        },
        async content(event, trigger, player) {
            /** @param {Player} player*/
            const removePlayer = async (player) => {
                /**@type {Player[]} */
                let targets = player.storage['TAF_boss_shenzhi'] || [];
                targets = targets.filter(target => {
                    if(get.itemtype(target) !== 'player') return false;
                    return !extGet.checkTargetHas(target,'杨戬');
                });
                if(targets && targets.length > 0) {
                    for(const target of targets) {
                        if(!target.isIn()) continue;
                        player.line(target, 'fire');
                        const evts = target.getAllHistory("sourceDamage", evt => {
                            return evt.player === player && evt.source === target && evt.num > 0;
                        });
                        const damageSum = evts.reduce((acc, evt) => acc + (evt.num || 0), 0);
                        if(damageSum >= 4) {
                            await target.specifyCards('suit', 4);
                        }
                    }
                }
                player.storage['TAF_boss_shenzhi'] = [];
                player.storage['TAF_boss_shenzhi_yaoding'] = 0;
                const allcards = player.getCards('hejsx');
                if(allcards && allcards.length > 0) {
                    await player.loseToDiscardpile(allcards);
                }
                game.log(player, "退出战场。");
                await game.removePlayerOL(player);
            };
            const name = event.triggername;
            switch(name) {
                case "changeHpAfter":
                    await removePlayer(player);
                    break;
                case "phaseEnd":
                    player.storage['TAF_boss_shenzhi_yaoding'] --;
                    if(player.hasSkill("TAF_boss_shenzhi")) player.markSkill('TAF_boss_shenzhi');
                    if(player.storage['TAF_boss_shenzhi_yaoding'] <= 0) {
                        await removePlayer(player);
                    }
                    break;
                default:
                    break;
            }
        },
        "_priority": Infinity,
    },
};
export const TAF_BossSkills = {
    ...TAF_boss_lvbu,
    ...TAF_boss_shenguigaoda,
    ...TAF_boss_fengdu,
    ...TAF_boss_sunwukong,
    ...TAF_boss_yangjian,
    ...TAF_boss_xiaotianquan,
};