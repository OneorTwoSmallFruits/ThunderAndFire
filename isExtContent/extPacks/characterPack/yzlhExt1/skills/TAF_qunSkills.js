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
export const TAF_qunSkills = {
    //张琪瑛
    icefalu: {
        audio: "ext:银竹离火/audio/character/skill:4",
        createVCard(item, type, position, noclick, node) {
            node = ui.create.buttonPresets.vcard(item, "string", position, noclick);
            return node;
        },
        getTricks() {
            let tricks = [];
            const setPacks = ['standard', 'extra', 'guozhan', 'yingbian', 'yongjian', 'sp', 'zhulu'];
            for (const Packname of setPacks) {
                if(lib.cardPack?.[Packname]) {
                    tricks = tricks.concat(lib.cardPack[Packname].filter(name => get.type(name) === "trick"));
                }
            }
            return tricks;
        },
        updateIceFaluTricks(player) {
            if(!player.icefalu) player.icefalu = { trickused: [], trickRandom: [], suitused: []};
            /**@type {string[]} */
            const tricks = get.info('icefalu').getTricks();
            /**@type {string[]} */
            const usedTricks = player.icefalu.trickused;
            /**@type {string[]} */
            const RandomTricks = player.icefalu.trickRandom;
            const newlists = tricks.filter(name => !usedTricks.includes(name) && !RandomTricks.includes(name));
            if (newlists.length >= 4) {
                player.icefalu.trickused.push(...RandomTricks);
                const getRandom = newlists.randomGets(4);
                player.icefalu.trickRandom = getRandom;
                player.markSkill("icefalu_mark");
                game.log(player, setColor("随机获取了四张〖法箓锦囊〗牌，并置于武将牌上。"));
            } else {
                player.icefalu.trickused = [];
                player.icefalu.trickRandom = [];
                get.info('icefalu').updateIceFaluTricks(player);
            }
            return player.icefalu.trickRandom;
        },
        async init(player, skill) {
            if(!player.storage.icefalu) player.storage.icefalu = false;//转换技切换
            get.info('icefalu').updateIceFaluTricks(player);
        },
        async onremove(player, skill) {

        },
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        global: ['icefalu_gain'],
        /**@param {Player} player */
        getViewAs: function (player) {
            let list = [];
            if(!player.icefalu) return list;
            if(!player.icefalu.trickRandom || !Array.isArray(player.icefalu.trickRandom) || player.icefalu.trickRandom.length === 0) return list;
            /**@type {string[]} */
            const suitused = player.icefalu.suitused || [];
            const cards = player.getCards("he").filter(card => !suitused.includes(get.suit(card,player)));
            if(!cards || cards.length === 0) return list;
            /**@type {string[]} */
            const tricks = player.icefalu.trickRandom;
            for (const name of tricks) {
                const Vcard = {name: name, nature: "", isCard: true, icefalu: true,};
                const ViewAs = get.autoViewAs(Vcard, "unsure");
                list.push(ViewAs);
            }
            return list;
        },
        filter: function (event, player) {
            /**@type {VCard []} */
            const ViewAs = get.info('icefalu').getViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            if(!event.filterCard || typeof event.filterCard !== 'function') return false;
            return ViewAs.some(card => event.filterCard(card,player,event));
        },
        /**@param {Player} NowPlayer @param {GameEvent} event */
        getValueButtons(NowPlayer, event){
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0}; 
            /**@type {VCard []} */
            const ViewAs = get.info('icefalu').getViewAs(NowPlayer);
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
            /**@type {string[]} */
            const suitused = NowPlayer.icefalu.suitused || [];
            const cards = NowPlayer.getCards("he").filter(card => {
                if(suitused.includes(get.suit(card,NowPlayer))) return false;
                return NowPlayer.getAliveBool() ? true : !NowPlayer.canSaveCard(card, NowPlayer);
            }).sort((a, b) => get.value(a, NowPlayer) - get.value(b, NowPlayer));
            if(!cards || !cards.length) return result;
            const valueCards = cards.slice(0, 1);
            const type = event.type;
            for(const Vcard of ViewAs) {
                if(!filter(Vcard, NowPlayer, event)) continue;
                if(type === 'phase') {
                    const Vorder = get.order(Vcard, NowPlayer);
                    if (Vorder && Vorder > 0 && NowPlayer.getUseValue(Vcard) > 0) {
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
        chooseButton:{
            dialog:function (event, player) {
                const prompt = setColor("〖法箓〗请选择视为使用或打出的牌：");
                let list = [];
                const filter = event.filterCard;
                /**@type {VCard []} */
                const ViewAs = get.info('icefalu').getViewAs(player);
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
                const result = get.info("icefalu").getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: "icefalu",
                    popname: true,
                    filterCard(card) {
                        /**@type {string[]} */
                        const suitused = player?.icefalu?.suitused || [];
                        const cards = player.getCards("he").filter(card => !suitused.includes(get.suit(card,player)));
                        return cards.includes(card);
                    },
                    selectCard: 1,
                    position: "he",
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    ai1: function (card) {
                        /**@type {Player} */
                        const NowPlayer = get.player();
                        const result = get.info("icefalu").getValueButtons(NowPlayer,get.event());
                        if(!result.bool) return 0;
                        const chooseCards = result.chooseCards;
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    },
                    precontent: async function (event, trigger, player) {
                        const result = event.result;
                        if(result.bool) {
                            const step1 = () => {
                                const Vcard = result.card, SCards = result.cards;
                                if(SCards && SCards.length > 0) {
                                    const suit = get.suit(SCards[0], player);
                                    /**@type {string[]} */
                                    const suitused = player.icefalu.suitused;
                                    if(!suitused.includes(suit)) player.icefalu.suitused.push(suit);
                                    player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                                        return true;
                                    }).step(async (event2, trigger2, player2) => {
                                        player2.icefalu.suitused = [];
                                        if (player2.hasSkill("icefalu",null,null,false)) player2.markSkill("icefalu_mark");
                                        await player2.removeSkill(event2.name);
                                    });
                                    player.markSkill("icefalu_mark");
                                }
                            };
                            step1();
                            /**@type {Card[]} */
                            const pileCards = player.getCardsform_new('cardPile',true);
                            if(pileCards && pileCards.length > 0) {
                                const redCards = pileCards.filter(card => get.color(card) === "red").slice(0, 2);
                                const blackCards = pileCards.filter(card => get.color(card) === "black").slice(0, 2);
                                if(redCards.length > 0 || blackCards.length > 0) {
                                    const bool = player.storage.icefalu;
                                    const prompt = setColor("〖法箓〗");
                                    let prompt_one = "",prompt_two = "";
                                    let list_one = [],list_two = [];
                                    if(!bool) {//阳
                                        prompt_one = setColor("〖法箓〗：将红色牌以任意顺序置于〖牌堆顶〗！");
                                        list_one = [prompt_one, redCards];
                                        prompt_two = setColor("〖法箓〗：将黑色牌以任意顺序置于〖牌堆底〗！");
                                        list_two = [prompt_two, blackCards];
                                    } else {//阴
                                        prompt_one = setColor("〖法箓〗：将黑色牌以任意顺序置于〖牌堆顶〗！");
                                        list_one = [prompt_one, blackCards];
                                        prompt_two = setColor("〖法箓〗：将红色牌以任意顺序置于〖牌堆底〗！");
                                        list_two = [prompt_two, redCards];
                                    }
                                    game.cardsGotoOrdering(redCards.concat(blackCards));
                                    const Moveresult = await player.chooseToMove(prompt,true).set("list", [list_one,list_two]).set("filterMove", (from, to, moved) => {
                                        const isFromInListOne = moved[0].includes(from.link);
                                        const isToInListOne = moved[0].includes(to.link);
                                        const isFromInListTwo = moved[1].includes(from.link);
                                        const isToInListTwo = moved[1].includes(to.link);
                                        if ((isFromInListOne && isToInListOne) || (isFromInListTwo && isToInListTwo)) {
                                            return true;
                                        }
                                        return false;
                                    }).set('filterOk', (moved) => {
                                        return true;
                                    }).set("processAI", (list) => {
                                        let result = [[],[]];
                                        /**@type {Card[]} */
                                        const topcards = list[0][1];
                                        /**@type {Card[]} */
                                        const bottomcards = list[1][1];
                                        const sortBottomCards = bottomcards.sort((a, b) => player.getUseValue(b) - player.getUseValue(a));
                                        /**@type {Player} */
                                        const target = _status.currentPhase.next;
                                        const judges = target.getCards("j");
                                        if(target && judges && judges.length > 0) {
                                            let effect = 0;
                                            for(const judge of judges) {
                                                effect += get.effect(target, judge, player, player);
                                            }
                                            /**@type {Card[]} */
                                            const cheats = effect > 0 ? player.changeJudgesResult(judges, topcards, true) : player.changeJudgesResult(judges, topcards, false);
                                            const otherCards = topcards.filter(card => !cheats.includes(card)).sort((a, b) => {
                                                const bool = get.attitude(player, target) >= 2;
                                                return bool ? get.value(b, target) - get.value(a, target) : get.value(a, target) - get.value(b, target);
                                            });
                                            const sortTopCards = cheats.concat(otherCards);
                                            result = [[...sortTopCards], [...sortBottomCards]];
                                        } else {
                                            const isPhaseUsing = player.isPhaseUsing();
                                            const getUseValueCards = player.getCards("hes").filter(card => {
                                                return card.storage.icefalu && player.getUseValue(card) > 0;
                                            });
                                            const bool = (isPhaseUsing && getUseValueCards.length > 0) || (target && get.attitude(player, target) >= 2);
                                            const sortTopCards = topcards.sort((a, b) => {
                                                return bool ? player.getUseValue(b) - player.getUseValue(a) : get.value(a, target) - get.value(b, target);
                                            });
                                            result = [[...sortTopCards], [...sortBottomCards]];
                                        }
                                        return result;
                                    }).set('forced', true).forResult();
                                    if(Moveresult.bool) {
                                        const topcards = Moveresult.moved[0];
                                        const bottomcards = Moveresult.moved[1];
                                        const AllCards = topcards.concat(bottomcards);
                                        for(let card of AllCards) {
                                            if(!card.storage.icefalu) card.storage.icefalu = true;
                                        }
                                        if (topcards.length > 0) {
                                            await player.chooseCardsToPile(topcards,'top');
                                        }
                                        if (bottomcards.length > 0) {
                                            await player.chooseCardsToPile(bottomcards,'bottom');
                                        }
                                    }
                                }
                            }
                            get.info('icefalu').updateIceFaluTricks(player);
                            player.changeZhuanhuanji("icefalu");
                        }
                    },
                    onrespond: async function (event,player) {

                    },
                    onuse: async function (result, player) {

                    },
                };
            },
        },
        promptfunc: function (event, player) {
            const bool = player.storage.icefalu;
            if(!bool) {
                return setColor('〖阳〗：每轮每种花色限一次，你可将一张牌当作任意一张〖法箓锦囊〗使用或打出，并随机观看牌堆中不同颜色至多各两张牌：将红/黑色牌以任意顺序置于牌堆顶/底。以此法放置的牌称为「法箓」，然后〖法箓锦囊〗进入下一循环组。');
            } else {
                return setColor('〖阴〗：每轮每种花色限一次，你可将一张牌当作任意一张〖法箓锦囊〗使用或打出，并随机观看牌堆中不同颜色至多各两张牌：将黑/红色牌以任意顺序置于牌堆顶/底。以此法放置的牌称为「法箓」，然后〖法箓锦囊〗进入下一循环组。');
            }
        },
        hiddenCard: function (player, name) {
            /**@type {VCard []} */
            const ViewAs = get.info('icefalu').getViewAs(player);
            if(ViewAs.length > 0) {
                for(const card of ViewAs) {
                    if(card.name === name) return true;
                }
            }
            return false;
        },
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player) {
                const bool = player.storage.icefalu;
                let yang = "阳，将红/黑色牌以任意顺序置于牌堆顶/底。",
                    yin = "阴，将黑/红色牌以任意顺序置于牌堆顶/底。";
                return !bool ? setColor(yang) : setColor(yin);
            }
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                let NowPlayer = get.player();
                if(player && get.itemtype(player) === 'player') NowPlayer = player;
                let order = 0;
                const result = get.info("icefalu").getValueButtons(NowPlayer,get.event());
                if(result.bool) {
                    order = result.order * 1.125;
                }
                return order;
            },
            result: {
                player: function(player, target, card) {
                    return get.order('icefalu',player);
                },
            },
        },
        group: ["icefalu_mark"],
        subSkill: {
            gain : {
                trigger: {
                    player: ["gainEnd"],
                    global: ["loseAsyncEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    const cards = event.getg(player);
                    if (!cards || !Array.isArray(cards) || cards.length === 0) return false;
                    for (let card of cards) {
                        if (card && card.storage.icefalu) return true;
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const cards = trigger.getg(player);
                    if (cards && cards.length > 0) {
                        const totagCards = cards.filter(card => card.storage.icefalu);
                        player.addGainShownTag(totagCards, "icefalu");
                        const ZQY = game.players.filter(o => o.hasSkill('icefalu'));
                        if(ZQY && ZQY.length > 0) game.addCardKnower(totagCards, ZQY);
                    }
                },
                ai:{
                    effect: {
                        player: function (card, player, target) {
                            const ZQY = game.players.filter(o => o.hasSkill('icezhenyi'));
                            if(ZQY.length === 0 || player.hasSkill('icezhenyi')) return;
                            if(card && card.cards && card.cards.length === 1) {
                                /**@type {Card} */
                                const effectCard = card.cards[0];
                                /**  @param {Card} card  */
                                const checkFalu = (card) => {
                                    const cardinfo = get.info(card, false);
                                    if (cardinfo.allowMultiple === false) return false;
                                    if (cardinfo.multitarget === false) return false;
                                    return card.storage.icefalu && card.storage.icefalu === true;
                                };
                                if (!checkFalu(effectCard)) return;//不可用牌、或不可用的法箓牌则直接跳过！
                                //获取真仪能触发的增加目标！且玩家能对目标使用牌
                                const addTargets = game.players.filter(o => o.isIn() && lib.filter.targetEnabled2(card, player, o));
                                if (addTargets.length <= 1) return;
                                let attitude = 0;
                                for (const tz of ZQY) {
                                    const att = get.attitude(player, tz);
                                    attitude += att;
                                }
                                if (attitude >= 2) return 2;
                                else return [1, - 0.5];
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "icefalu",
                "_priority": -50,
            },
            mark: {
                async init(player, skill) {
                    if(!player.storage.icefalu) player.storage.icefalu = false;//转换技切换
                    if(!player.icefalu) player.icefalu = { trickused: [], trickRandom: [], suitused: []};
                },
                async onremove(player, skill) {

                },
                mark: true,
                marktext: "<font color= #AFEEEE>箓</font>",
                intro: {
                    mark:function (dialog, storage, player) {
                        const createVCard = get.info('icefalu').createVCard;
                        if(player.icefalu) {
                            const {trickused, trickRandom, suitused} = player.icefalu;
                            if (player.isUnderControl(true)) {
                                dialog.addSmall([player.icefalu.trickRandom, (item, type, position, noclick, node) => 
                                    createVCard(item, type, position, noclick, node)
                                ]);
                                const prompt = setColor("已使用的花色：" + suitused.map(suit => get.translation(suit)).join('、') + "。");
                                dialog.addText(prompt);
                            } else {
                                const prompt1 = setColor("共有" + get.cnNumber(trickRandom.length) + "张〖法箓锦囊〗牌！");
                                const prompt2 = setColor("已使用的花色：" + suitused.map(suit => get.translation(suit)).join('、') + "。");
                                dialog.addText(prompt1 + "<br/>" + prompt2);
                            }
                        } else {
                            const prompt2 = setColor("没有可用的〖法箓锦囊〗牌！");
                            dialog.addText(prompt2);
                        }
                    },
                    markcount:function (storage, player) {
                        if(player.icefalu) {
                            const {trickused, trickRandom, suitused} = player.icefalu;
                            return suitused.length;
                        } else {
                            return 0;
                        }
                    },
                    onunmark: true,
                    name: "<font color= #AFEEEE>法箓</font>",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "icefalu",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    icedianhua: {
        audio: "ext:银竹离火/audio/character/skill:4",
        mod: {
            maxHandcard: function (player, num) {
                const evts = game.getGlobalHistory("everything", evt => {
                    if(evt.name == "useSkill" || evt.name == "logSkill") {
                        const skill = get.sourceSkillFor(evt);
                        return skill && skill == "icedianhua" && evt.player == player;
                    }
                });
                return num + Math.max(evts.length, 1);
            },
            aiOrder:function (player, card, num) {
                if(get.info('icedianhua').checkDianhua(card, player)) {
                    if (player.isHealthy()) {
                        return num * 2;
                    } else if (player.hp > 0) {
                        return num * (player.hp % 2 === 1 ? 1.25 : 2);
                    } else {
                        return num;
                    }
                }
            },
        },
        trigger: {
            player: ["useCardAfter","respondAfter"],
        },
        locked:true,
        forced: true,
        async init(player, skill) {

        },
        checkDianhua(card, player) {
            if(extGame.checkIsViewAs(card)) return true;
            if(card.icefalu || card.storage?.icefalu) return true;
            return false;
        },
        clearFalu(event) {
            const card = event.card;
            const cards = event.cards || [];
            if (card && card.storage?.icefalu) {
                delete card.storage.icefalu;
            }
            if (card.cards && Array.isArray(card.cards)) {
                for (let c of card.cards) {
                    if (c && c.storage?.icefalu) delete c.storage.icefalu;
                }
            }
            if (Array.isArray(cards)) {
                for (let c of cards) {
                    if (c && c.storage?.icefalu) delete c.storage.icefalu;
                }
            }
        },
        filter: function(event, player, name) {
            const card = event.card;
            return get.info('icedianhua').checkDianhua(card, player);
        },
        async content(event, trigger, player) {
            if(player.isHealthy()) {
                await player.draw(2);
                await player.loseHp();
            } else {
                if(player.hp > 0) {
                    const php = player.hp;
                    if(php % 2 === 1) {
                        await player.recover(); 
                        await player.chooseToDiscard(1, 'he', true);
                    } else {
                        await player.draw(2);
                        await player.loseHp();
                    }
                }
            }
            get.info('icedianhua').clearFalu(trigger);
        },
        ai: {
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player: function (card, player, target) {
                    if(get.info('icedianhua').checkDianhua(card, player)) {
                        if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                        if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                        if (player.isHealthy()) {
                            return [1, 2];
                        } else if (player.hp > 0) {
                            return player.hp % 2 === 1 ? [1, 0.5] : [1, 2];
                        }
                    }
                },
            },
        },
        "_priority": 0,
    },
    icezhenyi: {
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            global: ["useCard"],
        },
        locked: false,
        async init(player, skill) {

        },
        checkFaluCards(event) {
            const card = event.card;
            const cards = event.cards || [];
            if (card.icefalu || card.storage?.icefalu) return true;
            if (card.cards && Array.isArray(card.cards)) {
                for (let c of card.cards) {
                    if (c.icefalu || (c.storage && c.storage.icefalu)) return true;
                }
            }
            if (Array.isArray(cards)) {
                for (let c of cards) {
                    if (c.icefalu || (c.storage && c.storage.icefalu)) return true;
                }
            }
            return false;
        },
        filter: function(event, player) {
            if (event.player === player) return false;
            if(!get.info('icezhenyi').checkFaluCards(event)) return false;
            const cardinfo = get.info(event.card, false);
            if (cardinfo.allowMultiple === false) return false;
            if (cardinfo.multitarget === false) return false;
            const targets = event.targets;
            if (!targets || targets.length === 0) return false;
            if (targets && targets.length > 1) return true;
            const addTargets = game.players.filter(o => o.isIn() && !targets.includes(o) && lib.filter.targetEnabled2(event.card, event.player, o));
            if (addTargets && addTargets.length > 0) return true;
            return false;
        },
        async cost(event, trigger, player) {
            const map = {bool: false, choices: [], targets: []}
            let text1, text2;
            const targets = trigger.targets;
            const addTargets = game.players.filter(o => o.isIn() && !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, trigger.player, o));
            text1 = addTargets.length > 0 ? "〖选项①〗：为" + get.translation(trigger.card) + "增加一个目标。" : "〖选项①〗：无此选项。";
            text2 = targets.length > 1 ? "〖选项②〗：为" + get.translation(trigger.card) + "减少一个目标。" : "〖选项②〗：无此选项。";
            const list = [text1, text2];
            const prompt = setColor("〖真仪〗：请选择一个选项执行之：");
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
                get.info('icedianhua').clearFalu(trigger);
                const choices = chooseButton.links;
                map.bool = true;
                map.choices = choices;
                const skillprompt = "〖真仪〗：请为"+ get.translation(trigger.card) + (choices.includes(0) ? "增加一个目标。" : "减少一个目标。");
                const chooseTargets = choices.includes(0) ? addTargets : targets;
                const result = await player.chooseTarget(skillprompt, (card, player, target) => {
                    return chooseTargets.includes(target);
                }).set("ai", (target) => {//前后要逻辑一致！不然胡乱返回会报错！因为接下来就只强制触发了！
                    return choices.includes(0) ? get.effect(target, trigger.card, trigger.player, player) > 0 : get.effect(target, trigger.card, trigger.player, player) <= 0;
                }).set('forced', true).forResult();
                if (result.bool) {
                    const target = result.targets[0];
                    map.targets = [target];
                    event.result = {
                        bool: true,
                        targets: map.targets,//log日志
                        cost_data: map,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const {bool, choices, targets} = event.cost_data;
            if(bool && choices && targets) {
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
        },
        "_priority": 0,
    },
    //吕玲绮新版
    iceguowu:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            aiValue: function (player, card, num) {
                const cards = player.getCards("h");
                if(!cards.includes(card)) return num;
                if(get.name(card) ==='sha') {
                    if(card.hasGaintag("iceguowu_tag")) return num;
                    return num * 0.95;
                }
            },
            aiUseful() {
                return get.info('iceguowu').mod.aiValue.apply(this, arguments);
            },
            cardUsable(card,player,num){
                const cards = card.cards || [];
                if(cards.length !== 1) return;
                if(cards[0].hasGaintag("iceguowu_tag")) return Infinity;
            },
        },
        enable:"phaseUse",
        locked:false,
        async init(player, skill) {
            if(!player.storage.iceguowu) player.storage.iceguowu = 0;
            if(!player.comboyinghao) player.comboyinghao = { gain: false, useCard: false };
            if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
        },
        async onremove(player, skill) {

        },
        skillInfo: '出牌阶段限一次，可摸一张牌，然后展示一张手牌，展示的牌无次数限制。',
        filter:function(event, player) {
            return player.storage.iceguowu <= player.storage.icezhuyong;
        },
        async contentBefore(event, trigger, player) {
            player.storage.iceguowu ++;
            player.when({ global:["phaseUseBegin","phaseUseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage.iceguowu = 0;
                await player2.removeSkill(event2.name);
            });
            const drawNum = Math.max(1, player.storage.icezhuyong + 1);
            await player.draw(drawNum);
        },
        async content(event, trigger, player) {
            const cards = player.getCards('h');
            if(cards.length > 0) {
                const setNum = Math.max(1, player.storage.icezhuyong + 1);
                const chooseNum = Math.min(setNum, cards.length);
                const prompt = setColor("〖帼舞〗:请展示"+ get.cnNumber(chooseNum) +"张手牌，展示的牌无次数限制。");
                const result = await player.chooseCard('h',prompt,[1,chooseNum],function(card) {
                    return cards.includes(card);
                }).set("ai", function (card) {
                    const notHasTags = cards.filter(card => !card.hasGaintag("iceguowu_tag"));
                    const shaCards = notHasTags.filter(card => get.name(card) === 'sha');
                    const jiuCards = notHasTags.filter(card => get.name(card) === 'jiu');
                    const otherCards = notHasTags.filter(card => !shaCards.includes(card) && !jiuCards.includes(card));
                    const sortNotHasTags = shaCards.concat(jiuCards, otherCards);
                    const allCards = sortNotHasTags.concat(cards.filter(card => card.hasGaintag("iceguowu_tag")));
                    const chooseValueShow = allCards.slice(0, chooseNum);
                    if (chooseValueShow.includes(card)) return 1; 
                    else return 0;
                }).set('forced', true).forResult();
                if (result.bool) {
                    const prompt = setColor(get.translation(player) + "〖帼舞〗的展示牌为：");
                    await player.showCards(result.cards,prompt);
                    player.addGaintag(result.cards, "iceguowu_tag");
                }
            }
        },
        ai: {
            threaten: 3,
            order: function (item, player) {
                if (player && _status.event.type == "phase") {
                    const getComboFilter = get.info('iceyinghao').getComboFilter(player);
                    const cards = player.getCards('hes');
                    const shaCards = cards.filter(card => get.name(card) === 'sha');
                    if (getComboFilter) {
                        return 1.5;//优先级一定要低于杀
                    } else {
                        return shaCards.length + extGet.originalOrder('sha', player);//优先级一定要高于卡牌杀！
                    }
                }
                return 3;
            },
            result:{
                player:function (player, target, card){
                    return 10;
                },
            },
        },
        "_priority":0,
    },
    iceyinghao:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            aiOrder:function (player, card, num) {
                const cards = player.getCards("hes");
                if(!cards.includes(card)) return num;
                if(get.name(card) !=='sha' && get.name(card) !=='juedou') return num;
                const getComboFilter = get.info('iceyinghao').getComboFilter(player);
                if (getComboFilter) {
                    if(!card.hasGaintag("iceguowu_tag")) return num * 3 + 30;
                    return num * 2 + 20;
                } else {
                    if(!card.hasGaintag("iceguowu_tag")) return num;
                    return num * 0.95;
                }
            },
        },
        trigger:{
            player:"useCardToPlayered",
        },
        async init(player, skill) {
            if(!player.storage.iceguowu) player.storage.iceguowu = 0;
            if(!player.comboyinghao) player.comboyinghao = { gain: false, useCard: false };
            if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
        },
        comboSkill: true,
        locked:false,
        /**
         * @param {Player} player 
         */
        getComboFilter(player) {
            if(!player.hasSkill('iceyinghao',null,null,false)) return false;
            const {gain, useCard} = player.comboyinghao;
            return gain === true && useCard === true;
        },
        filter:function(event, player){
            const getComboFilter = get.info('iceyinghao').getComboFilter(player);
            if (!getComboFilter) return false;
            if (event.getParent().triggeredTargets3.length > 1) return false;
            function check() {
                const targets = event.targets;
                if(targets.length === 0) return false;
                return targets.includes(player)? targets.length > 1 : targets.length > 0;
            }
            return check() && event.card && (event.card.name ==='sha' || event.card.name === 'juedou');
        },
        async cost(event, trigger, player) {
            const targets = trigger.targets.slice();
            let comboSkilltargets = [];
            if (targets.includes(player)) {
                comboSkilltargets = targets.filter(target => target !== player).sortBySeat(player);
                comboSkilltargets.push(player);
            } else {
                comboSkilltargets = targets.sortBySeat(player);
                comboSkilltargets.push(player);
            }
            /**
             * @param {Player[]} targets 
             */
            const comboSkill = async (targets) => {
                const map = {bool: false, targets: [], result: {}};
                player.comboyinghao.useCard = false;//选择发动后第一时间，解除连招键。不管成功与否
                map.targets = targets;
                for (const target of targets) {
                    const id = target.playerid;
                    if (!map.result[id]) map.result[id] = [];
                    const discards = target.getDiscardableCards(player, 'he');
                    if (discards.length === 0) continue;
                    const prompt = target === player ? 
                        setColor('〖英豪〗：请选择要弃置的任意牌，可取消不弃置。') :
                        setColor('〖英豪〗：请选择要弃置的任意牌，可取消不弃置，但后果自负。');
                    const result = await target.chooseCard('he',prompt, [0, Infinity], (card) => {
                        return discards.includes(card);
                    }).set("ai", (card) => {
                        const cards = target.getCards('he');
                        const basic = cards.filter(card => {
                            return get.type(card) === "basic" && (get.name(card) !== 'tao' || get.name(card) !== 'jiu');
                        }).sort((a, b) => get.value(a,player) - get.value(b,player));//获取非桃酒的基本牌。
                        const trick = cards.filter(card => {
                            return get.type(card) === "trick" || get.type(card) === "delay";
                        }).sort((a, b) => get.value(a,player) - get.value(b,player));//获取锦囊牌。
                        const equip = cards.filter(card => {
                            return get.type(card) === "equip"
                        }).sort((a, b) => get.value(a,player) - get.value(b,player));//获取装备牌。
                        const getcanUseShan = () => {
                            const canUseShan = [];
                            const shancards = basic.filter(card => get.name(card) === 'shan' || get.name(card) === 'TAF_leishan');
                            for(const card of shancards) {
                                const key1 = lib.filter.cardEnabled(card, player, "forceEnable");
                                const key2 = lib.filter.cardRespondable(card, player, trigger);
                                if (key1 && key2) {
                                    canUseShan.push(card);
                                    break;
                                }
                            }
                            return canUseShan;
                        };//目标玩家决策：获取一张能使用的闪或雷闪。
                        const getcanUseSha = () => {
                            const compareNum = player.getCards('hes').filter(card => get.name(card) === 'sha').length;
                            const canUseSha = [];
                            const shacards = basic.filter(card => get.name(card) === 'sha');
                            for(const card of shacards) {
                                const key1 = lib.filter.cardEnabled(card, player, "forceEnable");
                                const key2 = lib.filter.cardRespondable(card, player, trigger);
                                if (key1 && key2) {
                                    canUseSha.push(card);
                                }
                            }
                            if(canUseSha.length > compareNum) {
                                return canUseSha;
                            }
                            return [];
                        };//目标玩家决策：获取可使用的所有杀，并保证你决斗能赢。
                        const getUsecomboSkillValue = () => {
                            const getValueEquip = equip.filter(card => get.name(card) !== 'zhuge')
                            let chooseValues = [];
                            const alltargets = targets.filter(target => target !== player);
                            const friends = alltargets.filter(target => get.attitude(player, target) >= 2);
                            const enemies = alltargets.filter(target => !friends.includes(target));
                            if (enemies.length > 0) {
                                let allvalue = 0;
                                for(const target of alltargets) {
                                    const effect = get.effect(target, trigger.card, player, player);
                                    if (effect) {
                                        allvalue += effect;
                                    }
                                }
                                if (allvalue > 0) {
                                    const getCanSaveCards = () => {
                                        const canSaveCards = [];
                                        if (friends.length === 0) return canSaveCards;
                                        for(const target of game.players.filter(o => get.attitude(player, o) >= 2 && o.isIn())) {
                                            const getcanSaveCards = target.getCards('hes').filter(card => target.canSaveCard(card, target));
                                            if(getcanSaveCards.length === 0) continue;
                                            for(const card of getcanSaveCards) {
                                                if(canSaveCards.includes(card)) continue;
                                                for(const friend of friends) {
                                                    if(get.attitude(target, friend) < 2) continue;
                                                    if(target.canSaveCard(card, friend)) {
                                                        canSaveCards.push(card);
                                                    }
                                                }
                                            }
                                        }
                                        return canSaveCards;
                                    };
                                    if (friends.length > 0) {
                                        const canSaveCards = getCanSaveCards();
                                        const friendsHps = friends.reduce((a, b) => a + b.hp, 0);
                                        const aliveKey = friendsHps + canSaveCards.length - friends.length * 1.5 > 0;
                                        if (aliveKey) chooseValues = [...basic.slice(0, 1),...trick.slice(0, 1),...getValueEquip.slice(0, 1)];
                                    } else {
                                        chooseValues = [...basic.slice(0, 1),...trick.slice(0, 1),...getValueEquip.slice(0, 1)];
                                    }
                                }
                            }
                            return chooseValues;
                        };//获取连招技能玩家自身的选择的卡牌数组
                        if (target === player) {//玩家决策，调整第二版：因为选定目标就直接执行连招。
                            const chooseValues = getUsecomboSkillValue();
                            if (chooseValues.includes(card)) return 1;
                            else return 0;
                        } else {//目标玩家决策！公平公正角度
                            let chooseValues = [];
                            if (trigger.card.name === 'sha') {
                                const canUseShan = getcanUseShan();
                                const otherBasic = basic.filter(card => !canUseShan.includes(card));
                                if (canUseShan.length > 0) {//若有闪或雷闪，且能使用闪或雷闪。
                                    chooseValues = trick.length > 0? [...trick.slice(0, 1), ...otherBasic.slice(0, 1), ...equip.slice(0, 1)] : [...basic.slice(0, 1)];
                                } else {//已经相当于被强命了，尽量阻断增伤
                                    chooseValues = [...basic.slice(0, 1)];
                                }
                            } else if (trigger.card.name === 'juedou') {
                                const canUseSha = getcanUseSha();
                                if (canUseSha.length > 0) {//若有杀，且能使用杀，且你能决斗赢。
                                    chooseValues = trick.length > 0 ? [...trick.slice(0, 1)] : [...basic.slice(0, 1)];
                                } else {//已经相当于被强命了，尽量阻断增伤
                                    chooseValues = [...basic.slice(0, 1)];
                                }
                            }
                            if (chooseValues.includes(card)) return 1;
                            else return 0;
                        }
                    }).forResult();
                    if (result.bool) {
                        const chooseCards = result.cards;
                        target.addGaintag(chooseCards, "iceyinghao_tag");
                        map.bool = true;
                        map.result[id] = chooseCards;
                    }//只有有人选择弃牌了，整个cost才能返回true；谁也不知道谁选择的牌是什么。
                }
                return map;
            };
            const gainMap = await comboSkill(comboSkilltargets);
            if (gainMap.bool) {
                event.result = {
                    bool: true,
                    targets: trigger.targets,
                    cost_data: gainMap,
                }
            }
        },
        async content(event, trigger, player) {
            const {bool, targets, result} = event.cost_data;
            if (!bool) return;
            let disbasic = false, districk = false, disequip = false;
            const disCards = async () => {
                for (const target of targets) {
                    const id = target.playerid;
                    const cards = result[id] || [];
                    if (cards.length === 0) continue;
                    if (target === player) {
                        const basic = cards.filter(card => get.type(card) === "basic");
                        const trick = cards.filter(card => get.type(card) === "trick" || get.type(card) === "delay");
                        const equip = cards.filter(card => get.type(card) === "equip");
                        if (basic.length > 0) disbasic = true;
                        if (trick.length > 0) districk = true;
                        if (equip.length > 0) disequip = true;
                    }
                    const next = target.discard(cards);
                    next.discarder = player;
                    await next;
                }
            };
            await disCards();
            const choosetargets = targets.filter(target => target !== player);
            const changeDamaged = async () => {
                if(!disbasic) return;
                const map = trigger.customArgs;
                for (const target of choosetargets) {
                    const id = target.playerid;
                    const cards = result[id] || [];
                    const basic = cards.filter(card => get.type(card) === "basic");
                    if(basic.length > 0) continue;
                    map[id] ??= {};
                    map[id].extraDamage ??= 0;
                    map[id].extraDamage++;
                    game.log(target, "未弃置基本牌：", trigger.card, '对', target, '造成的伤害', '#y+1')
                }
            };//你弃置了基本牌, 目标角色未弃置基本牌
            await changeDamaged();
            const directHitAdd = async () => {
                if(!districk) return;
                for (const target of choosetargets) {
                    const id = target.playerid;
                    const cards = result[id] || [];
                    const trick = cards.filter(card => get.type(card) === "trick" || get.type(card) === "delay");
                    if(trick.length > 0) continue;
                    trigger.getParent().directHit.add(target);
                    game.log(target, "未弃置锦囊牌：其不能响应", player ,"使用" , trigger.card, "！");
                }
            };//你弃置了锦囊牌，目标角色未弃置锦囊牌
            await directHitAdd();
            const gainCards = async () => {
                if(!disequip) return;
                for (const target of choosetargets) {
                    const id = target.playerid;
                    const cards = result[id] || [];
                    const equip = cards.filter(card => get.type(card) === "equip");
                    if(equip.length > 0) continue;
                    game.log(target, "未弃置装备牌：", player ,"即将摸一张牌。" );
                    await player.draw();
                    
                }
            };//你弃置了装备牌，目标角色未弃置装备牌
            await gainCards();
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
                const prompt = player.comboyinghao.gain === true? setColor("〖英豪〗：可连击。") : setColor("〖英豪〗：不可连击。");
                event.prompt = prompt;
            }
        },
        ai:{
            threaten: 3,
            effect: {
                player:function (card, player, target) {
                    const getComboFilter = get.info('iceyinghao').getComboFilter(player);
                    if (!getComboFilter) return;
                    if (card && get.attitude(player, target) < 2) {
                        if (card.name ==='sha') {
                            return [1.5, 4.5];
                        } else if (card.name === 'juedou') {
                            const Tshas = target.getCards('hes').filter(card => {
                                return get.name(card) === 'sha' && lib.filter.cardEnabled(card, target, "forceEnable");
                            });
                            if (Tshas.length === 0) return [1, 3];
                        }
                    }
                },
            }
        },
        group: ["iceyinghao_combo"],
        subSkill: {
            combo:{
                trigger: { 
                    player: ["gainEnd","useCard"],
                    global: ["loseAsyncEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.storage.iceguowu) player.storage.iceguowu = 0;
                    if(!player.comboyinghao) player.comboyinghao = { gain: false, useCard: false };
                    if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
                },
                filter: function (event, player, name) {
                    if (name == "gainEnd" || name == "loseAsyncEnd") {
                        const cards = event.getg(player);
                        if (!cards || cards.length === 0) return false;
                        return cards.length > 0;
                    } else {
                        return true;
                    }
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if (time == "gainEnd" || time == "loseAsyncEnd") {
                        player.comboyinghao.gain = true;
                    } else {
                        const card = trigger.card;
                        if (card.name === 'juedou' || card.name ==='sha') {
                            player.comboyinghao.useCard = true;//使用完连招解除这个键
                        } else {
                            player.comboyinghao.gain = false;
                            player.comboyinghao.useCard = false;
                        }
                    }
                },
                sub: true,
                sourceSkill: "iceyinghao",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    icezhuyong:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            selectTarget:function (card, player, range){
                if(card && (card.name ==='sha' || card.name === 'juedou')) {
                    const targets = game.players.filter(target => {
                        return player.inRange(target) && target.isIn();
                    });
                    range[1] = targets.length;
                }
            },
        },
        trigger:{
            source: ["damageEnd"],
        },
        forced:true,
        locked:false,
        async init(player, skill) {
            if(!player.storage.iceguowu) player.storage.iceguowu = 0;
            if(!player.comboyinghao) player.comboyinghao = { gain: false, useCard: false };
            if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
        },
        async onremove(player, skill) {

        },
        skillInfo1: '你使用〖杀〗或〖决斗〗可以指定攻击范围内的所有合法目标；',
        skillInfo2: '当你造成伤害后，每回合限两次：令「帼舞数字丨手牌上限丨攻击距离」均加一，直到本回合结束并摸加成数张牌。',
        filter(event, player){
            return event.num > 0 && player.storage.icezhuyong < 2;
        },
        async content(event, trigger, player) {
            player.storage.icezhuyong ++ ;
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage.icezhuyong = 0;
                await player2.removeSkill(event2.name);
            });
            player.addTempSkill("icezhuyong_buff",{ player: "phaseEnd" } );
        },
        subSkill: {
            buff:{
                async init(player, skill) {
                    if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
                    player.markSkill("icezhuyong_buff");
                },
                async onremove(player, skill) {
                    if(!player.storage.icezhuyong) player.storage.icezhuyong = 0;
                    if (player.isIn() && player.hasSkill("icezhuyong",null,null,false) && player.storage.icezhuyong > 0) {
                        await player.draw(player.storage.icezhuyong);
                    }
                    player.storage.icezhuyong = 0;
                    player.unmarkSkill("icezhuyong_buff");
                },
                mod:{
                    maxHandcard: function (player, num) {
                        const setnum = player.storage.icezhuyong || 0;
                        return setnum + num;
                    },
                    attackFrom(from, to, distance) {
                        const setnum = from.storage.icezhuyong || 0;
                        return distance - setnum;
                    },
                },
                marktext:"<font color= #AFEEEE>逐</font>",
                intro:{
                    name:"<font color= #AFEEEE>逐勇</font>",
                    mark:function(dialog, storage, player) {
                        const setnum = player.storage.icezhuyong || 0;
                        return "手牌上限+" + setnum + "；攻击距离+" + setnum + "；本回合结束时摸" + setnum + "张牌";
                    },
                    markcount:function(storage, player) {
                        return player.storage.icezhuyong || 0;
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "icezhuyong",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    //张宁
    icetianze:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #AFEEEE>天则</font>",
        intro:{
            name:"<font color= #AFEEEE>天则</font>",
            mark:function(dialog, storage, player) {
                const cards = player.getCards('s', card => card.hasGaintag('icetianze_tag'));
                if (cards.length) {
                    dialog.addAuto(cards);
                } else {
                    dialog.addText(setColor('无「天则」牌！'));
                }
            },
            markcount:function(storage, player) {
                const num = player.getCards('s', card => card.hasGaintag('icetianze_tag')).length || 0;
                return num;
            },
        },
        async init(player, skill) {
            if(!player.storage.icetianze) player.storage.icetianze = 0;
        },
        /**
         * @param {Player} player 
         */
        async getTianZeCards(player) {
            if(!player.storage.icetianze) player.storage.icetianze = 0;
            const index = player.storage.icetianze % 4;
            const suit = ["diamond", "club","heart", "spade"][index];
            /**
             * @type {Card[]}
             */
            const gainCards = [];
            for (const card of player.getCardsform_new()) {
                if (get.suit(card) == suit) {
                    gainCards.push(card);
                    break;
                }
            }
            if (gainCards.length > 0) {
                player.storage.icetianze ++;
                await player.gain(gainCards, "gain2");
            }
            return gainCards;
        },
        trigger:{
            source:["damageBegin4"],
            player:["phaseBegin","damageBegin4","phaseEnd"],
            global:["judge"],
        },
        locked:false,
        filter(event, player, name) {
            if(["phaseBegin","damageBegin4","phaseEnd"].includes(name)) {
                const cards = player.getCards('s', card => card.hasGaintag('icetianze_tag'));
                return cards && cards.length < 4;
            } else if(["judge"].includes(name)) {
                const cards = player.getCards('s', card => card.hasGaintag('icetianze_tag'));
                return cards && cards.length > 0;
            } else {
                return false;
            }
        },
        async cost(event, trigger, player) {
            const time = event.triggername;
            const map = {type:null, targets:[], cards:[]};
            if(["phaseBegin","damageBegin4","phaseEnd"].includes(time)) {
                const cards = await get.info("icetianze").getTianZeCards(player);
                if(cards && cards.length) {
                    map.type = "gainCards";
                    map.targets = [player];
                    map.cards = cards;
                }
            } else if(["judge"].includes(time)) {
                const prompt = get.translation(trigger.player) + "的" + (trigger.judgestr || "") + "判定为" + get.translation(trigger.player.judging[0]) + "，" + get.prompt("icetianze");
                const result = await player.chooseCard(prompt ,"s", 1,(card) => {
                    const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
                    if (mod2 != "unchanged") return mod2;
                    const mod = game.checkMod(card, player, "unchanged", "cardRespondable", player);
                    if (mod != "unchanged") return mod;
                    return true;
                }).set("ai", (card) => {
                    const cards = player.getCards('s', card => card.hasGaintag('icetianze_tag'));
                    const getJudgeresult = player.getChangeJudge(trigger,cards);//最优解
                    if(getJudgeresult.includes(card)) return 1;
                    else {//因为张宁可以替换判定牌
                        const sortCards = cards.sort((a, b) => get.value(a,player) - get.value(b,player));
                        const orderingCards = trigger.orderingCards;
                        const targetCard = orderingCards[0];
                        if(targetCard && get.value(targetCard,player) > get.value(sortCards[0],player)) {
                            return card == sortCards[0];
                        } else {
                            return 0;
                        }
                    }
                }).forResult();
                if (result.bool) {
                    map.type = "changeJudge";
                    map.targets = [trigger.player];
                    map.cards = result.cards;
                }
            }
            if(map.type !== null) {
                event.result = {
                    bool: true,
                    targets: map.targets,
                    cost_data: map,
                }
            }
        },
        /**
         * @param {Player} player 
         * @param {Card} card 
         */
        async useGainCards(player,card) {
            const number = get.number(card,player), suit = get.suit(card,player);
            if (typeof number !== "number" || typeof suit !== "string") return;
            if (!["diamond", "club","heart", "spade"].includes(suit)) return;
            if (number == 11 || number == 12 || number == 13 || number == 1) {
                switch (suit) {
                    case "diamond":
                        const distargets = game.filterPlayer(o => o.getDiscardableCards('ej').length > 0);
                        if (distargets.length > 0) {
                            const disresult = await player.chooseTarget('是否弃置场上的一张牌？', (card, player, target) => {
                                return distargets.includes(target);
                            }).set('ai', target => {
                                const att = get.attitude(player, target);
                                if (att > 0 && (target.countCards('j') > 0 || target.countCards('e', function(card) {
                                    return get.value(card, target) < 0;
                                }))) return 2;
                                if (att <= 0 && target.countCards('e') > 0 && !target.hasSkillTag('noe')) return -1;
                                return 0;
                            }).forResult();
                            if (disresult.bool) {
                                const chat = ["让本小姐看看，弃置谁的牌好呢？", "那就你的吧(*^▽^*)！"].randomGet();
                                player.chat(chat);
                                await player.discardPlayerCard(disresult.targets[0],'ej',true);
                            }
                        }
                        break;
                    case "club":
                        if (player.canMoveCard()) await player.moveCard();
                        break;
                    case "heart":
                        await player.recover();
                        break;
                    case "spade":
                        const resultTarget = await player.chooseTarget('请选择一名其他角色对其造成一点⚡伤害。', (card, player, target) => {
                            return target != player
                        }).set('ai',  target => {
                            return - get.attitude(player, target);
                        }).forResult();
                        if (resultTarget.bool) {
                            player.line(result.targets[0], 'thunder');
                            await resultTarget.targets[0].damage("thunder", player);
                        }
                        break;
                    default:
                        break;
                }
            }
        },
        async content(event, trigger, player) {
            const {type, targets, cards} = event.cost_data;
            if(type) {
                switch(type) {
                    case "gainCards":
                        if(cards && cards.length) {
                            let next = player.loseToSpecial(cards, "icetianze_tag");
                            next.visible = true;
                            await next;
                            game.log(player, '将', cards, '放到了武将牌上');
                            player.markSkill("icetianze");
                            await get.info("icetianze").useGainCards(player,cards[0]);
                        }
                        break;
                    case "changeJudge":
                        if(cards && cards.length) {
                            await player.respond(cards[0], "highlight", "icetianze", "noOrdering");
                            player.$gain2(trigger.player.judging[0]);
                            await player.gain(trigger.player.judging[0]);
                            trigger.player.judging[0] = cards[0];
                            trigger.orderingCards.addArray(cards);
                            game.log(trigger.player, "的判定牌改为", cards[0]);
                            await game.delay(2);
                        }
                        break;
                    default:
                        break;
                }
            }
        },
        ai:{
            threaten:1.5,
            rejudge: true,
            tag: {
                rejudge: 1,
            },
            skillTagFilter: function (player, tag) {
                const cards = player.getCards('s', card => card.hasGaintag('icetianze_tag'));
                if (tag === "rejudge") {
                   if (cards.length > 0) return true;
                   return false;
                }
            },
        },
        "_priority":0,
    },
    icedifa:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable:"phaseUse",
        usable:1,
        filter:function(event, player) {
            return player.getCards('s', card => card.hasGaintag('icetianze_tag')).length > 0;
        },
        locked:false,
        async content(event, trigger, player) {
            const getBottomCards = async (player) => {
                const qunGroup = game.filterPlayer((current) => current.group == 'qun').length;
                const tianzeNum = player.getCards('s', card => card.hasGaintag('icetianze_tag')).length;
                const setnum = player.getDamagedHp() + tianzeNum + qunGroup;
                const chooseNum = Math.min(setnum, ui.cardPile.childNodes.length);
                if (chooseNum > 0 && tianzeNum > 0) {
                    return get.bottomCards(chooseNum);
                }
                return [];
            }
            const chooseCardButton = async (player) => {
                const otherResult = [];
                const cards = await getBottomCards(player);
                if (!cards || cards.length == 0) return otherResult;
                game.cardsGotoOrdering(cards);
                const prompt = setColor("〖地法〗：请选择点数不同且点数为贰至玖之间的至多四张牌。");
                const buttonresult = await player.chooseCardButton(prompt,cards, [0, 4]).set("filterButton", (button) => {
                    const selectedNumbers = ui.selected.buttons.map((button) => get.number(button.link));
                    const num = get.number(button.link);
                    return num >= 2 && num <= 9 && !selectedNumbers.includes(num);
                }).set("ai", (button) => {
                    const value = get.value(button.link);
                    return value;
                }).forResult();
                if (buttonresult.bool) {
                    const gainCards = buttonresult.links;
                    await player.gain(gainCards,'giveAuto','bySelf');
                    const otherCards = cards.filter(card => !gainCards.includes(card));
                    if(otherCards.length > 0) {
                        otherResult.push(...otherCards);
                    }
                } else {
                    otherResult.push(...cards);
                }
                return otherResult;
            }
            const otherResult = await chooseCardButton(player);
            if(otherResult.length > 0) {
                const prompt = setColor("〖地法〗");
                const text = setColor("〖地法〗：请将剩余的牌按任意顺序置于牌堆顶。");
                const result = await player.chooseToMove(prompt,true).set("list", [
                    [text, otherResult]
                ]).set("filterMove", (from, to, moved) => {
                    return true;
                }).set('filterOk', (moved) => {
                    return true;
                }).set("processAI", (list) => {
                    const cards = list[0][1];
                    let 排序后 = [[]];
                    /**
                     * @type { Player } 
                     */
                    const target = _status.currentPhase.next;
                    if(target) {
                        const judges = target.getCards('j');
                        if (judges.length > 0) {
                            let cheats = [];
                            if(get.attitude(player, target) >= 2) {
                                cheats = setjudgesResult(judges,cards,player,false);//令判定牌失效的卡牌
                            } else {
                                cheats = setjudgesResult(judges,cards,player,true);//令判定牌生效的卡牌
                            }
                            const remainingCards = cards.filter(card => !cheats.includes(card));
                            排序后 = [cheats.concat(remainingCards)];
                        } else {
                            if(get.attitude(player, target) >= 2) {
                                排序后 = [cards.sort((a, b) => get.value(b, target) - get.value(a, target))];
                            } else {
                                排序后 = [cards.sort((a, b) => get.value(a, target) - get.value(b, target))];
                            }
                        }
                    } else {
                        排序后 = [cards.sort((a, b) => get.value(a, player) - get.value(b, player))];
                    }
                    return 排序后;
                }).set('forced', true).forResult();
                if (result.bool) {
                    let topcards = result.moved[0];
                    if (topcards.length > 0) {
                        await player.chooseCardsToPile(topcards,"top");
                    }
                }
            }
        },
        ai: {
            threaten: 1.5,
            order: 13,
            result: {
                player: 1,
            },
        },
        "_priority":0,
    },
    //曹婴
    icelingren:{
        audio:"ext:银竹离火/audio/character/skill:4",
        mark:true,
        marktext:"☯",
        zhuanhuanji:true,
        intro:{
            content:function(event, player){
                let TXT = "";
                if(player.group === 'wei') {
                    TXT = setColor("魏：你的回合开始时，你将势力转换至「群」！");
                } else {
                    TXT = setColor("群：凌人获得全部衍生技后，你将势力转换至「魏」！");
                }
                return TXT;
            },
            name:"<font color= #AFEEEE>凌人</font>",
        },
        trigger:{
            player:["phaseBegin","useCardToPlayered"],
        },
        changeGroup:['qun','wei'],
        locked:false,
        direct:true,
        categories(skill, player) {
            const changeGroup = lib.skill[skill].changeGroup;
            if(Array.isArray(changeGroup) && changeGroup.length === 2) {
                return ['势力转换技'];
            } else {
                return [];
            }
        },
        async init(player, skill) {
            await extGame.changeGroupSkill(player, skill);
        },
        async onremove(player, skill) {
            await extGame.removeGroupSkill(player, skill);
        },
        filter(event, player, name) {
            if (name == 'phaseBegin') {
                return player.group !== 'qun';
            } else if (name == 'useCardToPlayered') {
                if (event.getParent().triggeredTargets3.length > 1) return;
                if (!["basic", "trick"].includes(get.type(event.card))) return;
                if (get.tag(event.card, "damage")) return true;
                return;
            }
        },
        derivation: ["icelingren_guixin","icelingren_xingshang"],
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === 'phaseBegin') {
                player.changeZhuanhuanji("icelingren");
                if (player.group !== 'qun') {
                    player.changeGroup("qun");
                }
                return;
            }
            const targets = [];
            const chooseTarget = await player.chooseTarget(get.prompt('icelingren'), '选择一名目标角色并猜测其手牌构成', function (card, player, target) {
                return _status.event.targets.includes(target);
            }).set('ai', function (target) {
                return 2 - get.attitude(_status.event.player, target);
            }).set('targets', trigger.targets).forResult();
            if (chooseTarget.bool) targets.push(...chooseTarget.targets);
            if (targets.length > 0) {
                const target = targets[0];
                const list = ["basic", "trick", "equip"];
                const result = await player.chooseButton([
                    "〖凌人〗：猜测其有哪些类别的手牌？",
                    [list, "vcard"]
                ]).set("selectButton", [0, 3]).set("forced", true).set("ai", (button) => {
                    const allCards = player.getCardsform_new(['allPile','hesjx']);
                    const setAll = {
                        basic: allCards.filter(card => get.type(card) === "basic"),
                        trick: allCards.filter(card => get.type(card) === "trick" || get.type(card) === "delay"),
                        equip: allCards.filter(card => get.type(card) === "equip")
                    };
                    const canSeeCards1 = player.getCardsform_new(['discardPile', 'ej']);
                    let canSeeCards2 = [];
                    const targets = game.filterPlayer(o => {
                        const key = player.hasSkill('icefujian');
                        return key && player.getStorage('icefujian').includes(o) && o.isAlive();
                    });
                    if (targets && targets.length > 0) {
                        for (const i of targets) {
                            canSeeCards2 = canSeeCards2.concat(i.getCards('hs'));
                        }
                    }
                    const hs = player.getCards('hs');
                    const knownCards = canSeeCards1.concat(canSeeCards2, hs);

                    const known = {
                        basic: knownCards.filter(card => get.type(card) === "basic"),
                        trick: knownCards.filter(card => get.type(card) === "trick" || get.type(card) === "delay"),
                        equip: knownCards.filter(card => get.type(card) === "equip")
                    };
                    const unknown = {
                        basic: setAll.basic.filter(card => !known.basic.includes(card)),
                        trick: setAll.trick.filter(card => !known.trick.includes(card)),
                        equip: setAll.equip.filter(card => !known.equip.includes(card))
                    }
                    /**
                     * 猜测占比概率模拟
                     */
                    function guess(type) {
                        let L = 0.5;
                        const key = player.hasSkill('icefujian');
                        if (key && player.getStorage('icefujian').includes(target) && target.isAlive()) {//百分百猜中！
                            L = 1;
                        } else if (target.getCards('h').length === 0) {//百分百猜中！
                            L = 1;
                        } else {
                            const unknownSum = unknown.basic.length + unknown.trick.length + unknown.equip.length;
                            if(unknown[type].length === 0 || unknownSum === 0) {//百分百猜中！
                                L = 1;
                            } else {//0.5为分界线，越往两端走猜中概率越大！
                                L = unknown[type].length / unknownSum >= 0.5 ? unknown[type].length / unknownSum : 1 - unknown[type].length / unknownSum;
                            }
                        }
                        return L;
                    }
                    switch (button.link[2]) {
                        case "basic":
                            const basics = target.getCards('h').filter(card => get.type(card) === "basic");
                            if (basics.length > 0) {
                                return Math.random() < guess("basic") ? true : false;
                            } else {
                                return Math.random() < guess("basic") ? false : true;
                            }
                        case "trick":
                            const tricks = target.getCards('h').filter(card => get.type(card) === "trick" || get.type(card) === "delay");
                            if (tricks.length > 0) {
                                return Math.random() < guess("trick") ? true : false;
                            } else {
                                return Math.random() < guess("trick") ? false : true;
                            }
                        case "equip":
                            const equips = target.getCards('h').filter(card => get.type(card) === "equip");
                            if (equips.length > 0) {
                                return Math.random() < guess("equip") ? true : false;
                            } else {
                                return Math.random() < guess("equip") ? false : true;
                            }
                    }
                }).forResult();
                if (result.bool) {
                    player.logSkill(event.name,target,'fire');
                    player.tempDisSkills('icelingren')
                    const choices = result.links.map(i => i[2]);
                    if (!event.isMine() && !event.isOnline()) await game.delayx();
                    let num = 0;
                    ["basic", "trick", "equip"].forEach(type => {
                        if (choices.includes(type) === target.hasCard({ type: type }, "h")) num ++;
                    });
                    player.popup(`猜对${get.cnNumber(num)}项`);
                    game.log(player, `猜对了${get.cnNumber(num)}项`);
                    if (num > 0) {
                        await player.draw();
                        if (trigger.target === target) {
                            trigger.getParent().baseDamage++;
                        }
                    }
                    if (num > 1) {
                        await player.draw();
                        player.addTempSkill('icelingren_guixin', { player: 'phaseBegin' });
                    }
                    if (num > 2) {
                        player.changeZhuanhuanji("icelingren");
                        if (player.group !== 'wei') player.changeGroup("wei");
                        await player.draw();
                        player.addTempSkill('icelingren_xingshang', { player: 'phaseBegin' });
                    }
                }
            }
        },
        ai:{
            expose:0.5,
            threaten: 3,
            unequip_ai: true,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    const key = player.hasSkill('icefujian');
                    const damage = get.tag(card, "damage") >= 1;
                    if (damage && get.attitude(player, target) < 0) {
                        if (key && player.getStorage('icefujian').includes(target)) return [2, 3];
                        return [2, 1.5];
                    }
                },
            },
        },
        "_priority":0,
    },
    icelingren_guixin:{
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #0088CC>归心</font>",
        onremove:true,
        intro:{
            content:function(storage, player) {
                const dislist = player.getDisSkills();
                const nummark = player.countMark('icelingren_guixin'); 
                if (dislist.includes('icelingren_guixin')) return '本回合已失效。';
                return '<font color= #0088CC>当前已使用次数=　</font>' + nummark;
            },
            name:"<font color= #0088CC>归心</font>",
        },
        trigger:{
            player:"damageBegin",
            global:["phaseAfter"],
        },
        locked:false,
        direct:true,
        filter:function (event, player, name) {
            if (name === 'phaseAfter') {
                player.clearMark('icelingren_guixin');
                return;
            } else if (name === 'damageBegin') {
                if (!event.source) return;
                return event.num > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time == "phaseAfter") return;
            let count = trigger.num || 1;
            while (count > 0) {
                count--;
                let result = await player.chooseBool(get.prompt2(event.name)).set('ai', function (bool) {
                    return get.info('thunderguixin').shouyi(player) > 0;
                }).forResult();
                if (result.bool) {
                    player.logSkill(event.name);
                    player.addMark(event.name, 1);
                    const nowei = game.filterPlayer(function (current) {
                        return current.group != 'wei';
                    }).sortBySeat();
                    if (nowei.length > 0) {
                        for ( let target of nowei) {
                            player.line(target, 'thunder');
                            await target.draw();
                        }
                    }
                    const choosetargets = game.filterPlayer(function (current) {
                        return current.isAlive() && current.getCards('hej').length > 0 && current.countGainableCards(player, "hej") > 0;
                    });
                    let count = 0;
                    if (choosetargets.length > 0) {
                        for (let target of choosetargets) {
                            count ++;
                            await player.gainPlayerCard(target, "hej", true);
                        }
                    }
                    const disnum = Math.floor(count / 2);
                    if (disnum > 0) {
                        await player.chooseToDiscard(disnum, 'he', true);
                    }
                    const nummark = player.countMark(event.name);
                    if (nummark > player.getDamagedHp()) {
                        player.tempDisSkills(event.name);
                        await player.changeCardsTo(4, 'he');
                        player.turnOver();
                        player.link(true);
                        player.damage(1, "thunder");
                    }
                }
            }
        },
        ai:{
            expose:0.2,
            maixie:true,
            "maixie_hp":true,
            threaten:1.5,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "maixie": return true;
                    case "maixie_hp": return true;
                    default: return false;
                }
            },
            effect:{
                target: function (card, player, target) {
                    if (get.tag(card, 'damage')) {
                        if (!target.hasFriend()) return;
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        return [1, get.info('thunderguixin').shouyi(target) - get.tag(card, "damage")];
                    }
                },
            },
        },
        "_priority":Infinity,
    },
    icelingren_xingshang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        marktext:"<font color= #0088CC>行殇</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #0088CC>行殇</font>",
        },
        trigger:{
            global:"dying",
        },
        locked:false,
        async init(player, skill) {

        },
        async onremove(player, skill) {

        },
        filter:function (event, player) {
            if (!player.hasZhuSkill('thundersongwei')){
                if (event.player === player) return;
            }
            if(player.getStorage('icelingren_xingshang').includes(event.player)) return false;
            const dissumA = Math.min(5, Math.max(player.getDamagedHp(), 1));
            const dissumB = Math.min(5, Math.max(player.hp, 1));
            const phe = player.getCards('he').length;
            return phe >= dissumA || phe >= dissumB;
        },
        skillInfo: '每轮游戏每名其他角色限一次，当其进入濒死状态时，可选择弃置区域内「已损失体力值数丨体力值数」张牌(至少为一至多为五)，若如此做执行对应项：①随机使用一张装备牌，失去一点体力并摸场上魏势力人数张牌；②随机失去一张装备牌，回复一点体力并获得其区域内半数向上取整张牌。',
        async cost(event, trigger, player) {
            const dissumA = Math.min(5, Math.max(player.getDamagedHp(), 1));
            const dissumB = Math.min(5, Math.max(player.hp, 1));
            const phe = player.getCards('he').length;
            const target = trigger.player;
            const weiGroup = game.filterPlayer(o => o.group == 'wei');
            const gainsum = Math.ceil(target.getCards('he').length / 2);
            const list = [
                setColor("〖选项一〗：弃置区域内" + get.cnNumber(dissumA) + "张牌：随机使用一张装备牌，失去一点体力并摸" + get.cnNumber(weiGroup.length) + "张牌。"),
                setColor("〖选项二〗：弃置区域内" + get.cnNumber(dissumB) + "张牌：随机失去一张装备牌，回复一点体力并获得" + get.translation(target) + "区域内" + get.cnNumber(gainsum) + "张牌。"),
            ];
            const chooseButton = await player.chooseButton([get.prompt('icelingren_xingshang'),
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) { //选项一
                    return phe >= dissumA;
                } else if (button.link === 1) { //选项二
                    return phe >= dissumB;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                function getlinksNum () {
                    let links = [];
                    if (phe >= dissumA) links.push(0);
                    if (phe >= dissumB) links.push(1);
                    return links;
                };
                function getValueLinks() {
                    const links = getlinksNum();
                    if (links.length == 0) return -1;
                    const att = get.attitude(player, target);
                    const La = getAliveNum(player,1) > 0 ? -0.5 : - Infinity;
                    const key1 = player.getCards('e').length > 0;
                    const key2 = player.isDamaged();
                    const Lb = key1 ? (key2 ? 0.5 : -1) : (key2 ? 1.5 : 0);
                    const shouyiA = - dissumA + weiGroup.length + La;
                    const shouyiB = - dissumB +  gainsum + Lb;
                    function getnum(){
                        if (shouyiA > 1 && shouyiA > shouyiB) {
                            if(links.includes(0)) return 0;
                            if(links.includes(1) && shouyiB > 0) return 1;
                            return -1;
                        } else if (shouyiB > 0 && shouyiB >= shouyiA) {
                            if(links.includes(1)) return 1;
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        } else if (player.getFriends_sorted(false).length === 0 && gainsum > 0) {
                            if(links.includes(1)) return 1;
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        }
                        return -1;
                    }
                    if (att < 2) {
                        return getnum();
                    } else {
                        const friends = player.getFriends_sorted();
                        const canSaveCards = [];
                        for(const friend of friends) {
                            const cards = friend.getCards('hes').filter(card => friend.canSaveCard(card, target));
                            canSaveCards.push(...cards);
                        }
                        if(canSaveCards.length > 0) { 
                            if(links.includes(0) && shouyiA > 1) return 0;
                            return -1;
                        } else {
                            return getnum();
                        }
                    }
                };
                if (getValueLinks() == -1) return false;
                switch (button.link) {
                    case 0:
                        return getValueLinks() == 0;
                    case 1:
                        return getValueLinks() == 1;
                }
            }).forResult();
            if (chooseButton.bool) {
                event.result = {
                    bool: true,
                    targets: [target],//log日志
                    cost_data : {
                        target: target,
                        choices: chooseButton.links,
                    }
                };
            }
        },
        async content(event, trigger, player) {
            const {target, choices} = event.cost_data;
            if(target) {
                if (!player.getStorage(event.name).includes(target)) {
                    player.markAuto(event.name, [target]);
                }
                if (choices.includes(0)) {
                    const dissumA = Math.max(player.getDamagedHp(), 1);
                    const weiGroup = game.filterPlayer(o => o.group == 'wei');
                    await player.chooseToDiscard(dissumA, 'he', true);
                    const equipcards = await player.specifyCards("equip");
                    if (equipcards.length > 0 && player.canEquip(equipcards[0])) {
                        await player.equip(equipcards[0]);
                    }
                    await player.loseHp();
                    if (weiGroup.length > 0) await player.draw(weiGroup.length);
                } else if (choices.includes(1)) {
                    const dissumB = Math.max(player.hp, 1);
                    await player.chooseToDiscard(dissumB, 'he', true);
                    const equipcards = player.getCards('es');
                    if (equipcards.length > 0) await player.discard(equipcards.randomGets(1));
                    await player.recover();
                    const gainsum = Math.ceil(target.getCards('he').length / 2);
                    if (gainsum > 0) {
                        const gaincards = target.getCards('he').randomGets(gainsum);
                        if (gaincards.length > 0) {
                            await player.gain(gaincards,target,'giveAuto','bySelf');
                            game.log(player, "发动了", "#g〖行殇〗", "从", target, "区域内获得了", gaincards.length, "张牌！");
                        }
                    }
                }
                player.when({ global:["roundStart"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    if (player2.hasSkill('thunderxingshang',null,null,false)) {
                        player2.removeStorage('thunderxingshang');
                        player2.unmarkSkill('thunderxingshang');
                    }
                    if (player2.hasSkill('icelingren_xingshang',null,null,false)) {
                        player2.removeStorage('icelingren_xingshang');
                        player2.unmarkSkill('icelingren_xingshang');
                    }
                    await player2.removeSkill(event2.name);
                });
            }
        },
        ai:{
            threaten: 1.5,
        },
        "_priority": Infinity,
    },
    icefujian:{
        mod:{
            globalFrom:function (from, to) {
                if (from.getStorage('icefujian').includes(to)) return -Infinity;
            },
        },
        audio:"ext:银竹离火/audio/character/skill:4",
        marktext:"<font color= #0088CC>伏间</font>",
        intro:{
            content: "players",
            onunmark:true,
            name:"<font color= #0088CC>伏间</font>",
        },
        trigger:{
            global:["phaseBegin","phaseEnd"],
        },
        async init(player, skill) {
            if (!player.checkfujian) player.checkfujian = function(){
                let checkfujian = { unused: [], used: [], view: [] };
                const targets = game.filterPlayer().filter(o=> o.isAlive() && o !== player);
                if (targets.length === 0) return null;
                checkfujian.unused = targets.filter(o=> !o.storage.icefujian_used);
                checkfujian.used = targets.filter(o=> o.storage.icefujian_used);
                checkfujian.view = targets.filter(o=> player.getStorage('icefujian').includes(o));
                return checkfujian;
            };
        },
        filter:function (event, player, name) {
            const checkfujian = player.checkfujian();
            if (!checkfujian || checkfujian === null) return false;
            if (name == 'phaseBegin') {
                return checkfujian.unused.length > 0 || checkfujian.view.length > 0;
            } else if (name == 'phaseEnd') {
                return checkfujian.view.length > 0 || checkfujian.used.length >= game.filterPlayer().filter(o=> o.isAlive() && o !== player).length;
            }
        },
        locked:false,
        direct:true,
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === 'phaseBegin') {
                const checkfujian = player.checkfujian();
                const targets = checkfujian.unused;
                if (targets.length > 0) {
                    const randomTarget = targets.randomGet();
                    randomTarget.storage.icefujian_used = true;
                    player.logSkill(event.name, randomTarget,'thunder');
                    if (!player.getStorage(event.name).includes(randomTarget)) {
                        player.markAuto(event.name, [randomTarget]);
                    }
                }
                if (trigger.player === player) {
                    const checkfujian = player.checkfujian();
                    const targets = checkfujian.view;
                    if (targets.length > 0) {
                        const randomTarget = targets.randomGet();
                        const tcards = randomTarget.getCards('hs').filter(card => get.tag(card, "damage"));
                        if (tcards.length > 0) {
                            player.logSkill(event.name, randomTarget,'thunder');
                            const gaincard = tcards[Math.floor(Math.random() * tcards.length)];
                            await player.gain(gaincard, 'gain2');
                            game.log(player, "从", randomTarget, "获得了", gaincard, "。");
                        } else {
                            const PileCards = player.getCardsform_new('cardPile').filter(card => get.tag(card, "damage"));
                            const allCards = tcards.concat(PileCards);
                            if (allCards.length > 0) {
                                await player.gain(allCards[0], 'gain2');
                            }
                        }

                    }
                }
            } else {
                player.removeStorage(event.name);
                player.unmarkSkill(event.name);
                const checkfujian = player.checkfujian();
                if (checkfujian.used.length >= game.filterPlayer().filter(o=> o.isAlive() && o !== player).length) {
                    player.logSkill(event.name,checkfujian.used,'thunder');
                    for( const target of checkfujian.used) {
                        target.storage.icefujian_used = false;
                    }
                }
            }
        },
        ai:{
            viewHandcard:true,
            threaten: 1.5,
            skillTagFilter:function (player, tag, arg) {
                return arg != player && !_status.auto && player.getStorage('icefujian').includes(arg);
            },
        },
        "_priority": Infinity,
    },
    //貂蝉
    icelijian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["damageAfter", "phaseAfter"],
        },
        locked:false,
        direct:true,
        async init(player, skill) {
            if (!player.storage.icelijian_one) player.storage.icelijian_one = 0;
            if (!player.storage.icelijian_two) player.storage.icelijian_two = 0;
            if (!player.getdamageNum) player.getdamageNum = function (target) {
                const evts = game.getAllGlobalHistory("everything", evt => {
                    if (!evt.name || evt.name !== "damage") return false;
                    return evt.source && evt.source === target && evt.num > 0;
                });
                if (!evts || evts.length === 0) return 0;
                return evts.length;
            };
            if (!player.getlijianSkills) player.getlijianSkills = function (target, type = 'has') {
                const setSkills = [ 'icelijian_tanbuff', 'icelijian_chenbuff', 'icelijian_chibuff', 'icelijian_libuff', 'icelijian_yibuff'];
                if (type == 'has') return setSkills.filter(skill => target.hasSkill(skill));
                else if (type == 'gain') return setSkills.filter(skill => !target.hasSkill(skill));
                return setSkills;
            };
        },
        icelijianCardsAI(player, target){
            return function(card) {
                const att = get.attitude(player, target);
                const equipcard = target.getEquip(1);  
                if (att >= 2) {
                    if (get.tag(card, "damage") > 0) {
                        if (get.name(card) === "sha") {
                            if (equipcard && get.name(equipcard) == "zhuge") {
                                return true;
                            }
                        } else if (get.type(card) === "trick") {
                            return true;
                        }
                    } else {
                        if (get.name(card) === "shan" && player.countCards("h", { name: "shan" }) < 2) {
                            return false;
                        } else if (get.name(card) === "zhuge" && target.countCards("h", { name: "sha" }) > 0) {
                            return true;
                        } else if (get.type(card) === "trick" || get.type(card) === "delay") {
                            return true;
                        } else if (get.type(card) === "equip") {
                            if (player.getEquip(2) && get.name(card) === get.name(player.getEquip(2))) {
                                return false;
                            } else if (player.getEquip(3) && get.name(card) === get.name(player.getEquip(3))) {
                                return true;
                            }
                        }
                    }
                }
                return false;
            };
        },
        filter(event, player, name) {
            if (name == 'damageAfter') {
                if (!event.source) return;
                if (_status.currentPhase != event.source) return;
                if (event.source == player) return;
                const target = event.source;
                const damagenum = player.getdamageNum(target);
                const one = player.storage.icelijian_one;
                const two = player.storage.icelijian_two;
                if (damagenum % 2 === 1 && one < 3) {
                    return player.countCards("he") > 0;
                } else if (damagenum % 2 === 0 && two < 3) {
                    const lijianSkills = player.getlijianSkills(target, 'has');
                    return lijianSkills.length < 3;
                }
            } else if (name == 'phaseAfter') {
                player.storage.icelijian_one = 0;
                player.storage.icelijian_two = 0;
                return;
            }
        },
        //derivation: ["icelijian_tanbuff", "icelijian_chenbuff", "icelijian_chibuff", "icelijian_libuff", "icelijian_yibuff"],
        async content(event, trigger, player) {
            const Time = event.triggername;
            if(Time !== 'damageAfter') return;
            const target = trigger.source;
            const att = get.attitude(player, target);
            const damagenum = player.getdamageNum(target);
            if (damagenum % 2 === 1) {
                const prompt = setColor('〖离间〗：是否要交给' +get.translation(target) + '一张牌？');
                let result = await player.chooseCard("he", prompt).set("ai", get.info('icelijian').icelijianCardsAI(player, target)).forResult();
                if (result.bool) {
                    const cards = result.cards;
                    player.logSkill(event.name, target, 'thunder');
                    player.storage.icelijian_one ++;
                    await player.give(cards, target);
                    let card = cards[0];
                    const listone = getCardNameNum(card);
                    const listtwo = getCardSuitNum(card);
                    if (!target.hasSkill('icelijian_damage')) target.addTempSkill("icelijian_damage");
                    if (!target.icelijian_damage) target.icelijian_damage = { one: 0, two: 0, diaochan: [] };
                    target.icelijian_damage = {
                        one: listone ? listone : 0,
                        two: listtwo ? listtwo : 0,
                        diaochan: [player],
                    };
                }
            } else if (damagenum % 2 === 0) {
                const lijianSkills = player.getlijianSkills(target, 'gain');
                const fanyi = lijianSkills.map(o => get.translation(o)).join('丨');
                const prompt = setColor('〖离间〗：是否要令' + get.translation(target) + '从「' + fanyi + '」技能中随机获得未拥有的一个技能，直到其下个回合结束(每名角色至多拥有三个)？');
                let result = await player.chooseBool(prompt).set('ai', function() {
                    return att < 2;
                }).forResult();
                if (result.bool) {
                    player.logSkill(event.name, target, 'thunder');
                    player.storage.icelijian_two ++;
                    const skill = lijianSkills[Math.floor(Math.random() * lijianSkills.length)];
                    await target.addSkill(skill);
                    if (!target.hasSkill('icelijian_LJ')) target.addSkill("icelijian_LJ");
                }
            }
        },
        ai:{
            expose: 0.65,
            threaten: 1.5,
        },
        subSkill: {
            LJ: {
                mark: true,
                marktext: "<font color= #AFEEEE>离间</font>",
                onremove: true,
                intro: {
                    content: function (storage, player) {
                        let result = "";
                        if (player.hasSkill('icelijian_tanbuff')) {
                            const maxHandnum = player.tanbuff_diaochandraw;
                            if (maxHandnum < 0) {
                                const drawnum = Math.abs(maxHandnum);
                                result += setColor("〖贪〗：使用牌后，每回合每种类型限一次，摸剩余类型数张牌并弃置已使用类型数张牌，每次使该回合手牌上限-该次获得牌数；该回合弃牌阶段开始时，场上所有貂蝉摸" + get.cnNumber(drawnum) + "张牌。<br>");
                            } else {
                                result += setColor("〖贪〗：使用牌后，每回合每种类型限一次，摸剩余类型数张牌并弃置已使用类型数张牌，每次使该回合手牌上限-该次获得牌数；该回合弃牌阶段开始时，场上所有貂蝉摸反向手牌上限数张牌。<br>");
                            }
                        }
                        if (player.hasSkill('icelijian_chenbuff')) {//立即随机获得两张牌，回合内只能使用这些类型的卡牌。
                            const lists = player.chenbuff_types;
                            const fanyi = lists.map(o => get.translation(o)).join('、');
                            if (lists && lists.length) {
                                result += setColor("〖嗔〗：回合内只能使用：" + fanyi + "，这" + get.cnNumber(lists.length) + "种类型的卡牌。<br>");
                            }
                        }
                        if (player.hasSkill('icelijian_chibuff')) {
                            result += setColor("〖痴〗：使用牌后，每回合每种花色限一次，选择执行一项：①弃置一张牌；②场上所有貂蝉摸一张牌。<br>");
                        }
                        if (player.hasSkill('icelijian_libuff')) {
                            result += setColor("〖戾〗：当戾/非戾角色，使用伤害标签牌指定单一的非貂蝉的目标后，若该目标为非戾/戾角色，则可弃置一张牌令场上所有貂蝉摸一张牌，若如此做，此牌对该目标角色造成的伤害+1。<br>");
                        }
                        if (player.hasSkill('icelijian_yibuff')) {
                            result += setColor("〖疑〗：回合内无法对自己/回合外无法对其他角色，使用非伤害标签牌。");
                        }
                        return result;
                    },
                    onunmark: true,
                    name: "<font color= #AFEEEE>离间</font>",
                },
                trigger: {
                    global: "phaseAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async init(player, skill) {
                    if (!player.checkdiaochans) player.checkdiaochans = function() {
                        return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
                    }
                    if (!player.hasLJskills) player.hasLJskills = function () {
                        const setSkills = [ 'icelijian_tanbuff', 'icelijian_chenbuff', 'icelijian_chibuff', 'icelijian_libuff', 'icelijian_yibuff'];
                        return setSkills.filter(skill => player.hasSkill(skill));
                    };
                },
                filter: function (event, player) {
                    return player.hasLJskills().length === 0 || player.checkdiaochans().length === 0;
                },
                async content(event, trigger, player) {
                    player.removeSkill("icelijian_LJ");
                },
                sub: true,
                sourceSkill: "icelijian",
                "_priority": -25,
            },
            damage: {
                trigger: {
                    source:"damageSource",
                    player: "phaseEnd",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async init(player, skill) {
                    if (!player.icelijian_damage) player.icelijian_damage = { one: 0, two: 0, diaochan: [] };
                },
                filter: function (event, player, name) {
                    if (name == 'damageSource') {
                        const diaochans = player.icelijian_damage.diaochan;
                        if (!diaochans || diaochans.length === 0) return false;
                        const key = event.source && event.source === player && event.num && event.num > 0;
                        return diaochans[0].isAlive() && key;
                    } else {
                        player.icelijian_damage = { one: 0, two: 0, diaochan: [] };
                        player.removeSkill("icelijian_damage");
                        player.update();
                        return;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time !== "damageSource") return;
                    const diaochan = player.icelijian_damage.diaochan[0];
                    const one = player.icelijian_damage.one;
                    const two = player.icelijian_damage.two;
                    if (one && typeof one === "number" && one > 0) {
                        await player.draw(one);
                    }
                    if (diaochan && two && typeof two === "number" && two > 0) {
                        diaochan.logSkill('icelijian', player, 'thunder');
                        await diaochan.draw(two);
                    }
                    player.icelijian_damage = { one: 0, two: 0, diaochan: [] };
                    player.removeSkill("icelijian_damage");
                    player.update();
                },
                sub: true,
                sourceSkill: "icelijian",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icebiyue: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod:{
            maxHandcard:function (player, num) {
                const quns = game.filterPlayer(function(current) {
                    return current.group == 'qun';
                }).length;
                return num + quns;
            },
        },
        trigger: {
            player: ["phaseBegin","phaseEnd"],
        },
        forced: true,
        async init(player, skill) {
            const setSkills = [ 'icelijian_tanbuff', 'icelijian_chenbuff', 'icelijian_chibuff', 'icelijian_libuff', 'icelijian_yibuff'];
            if (!player.checkBiyueTargets) player.checkBiyueTargets = function() {
                return game.filterPlayer(o => {
                    return o.isAlive() && setSkills.some(skill => o.hasSkill(skill));
                });
            };
            if (!player.checkBiyueDebuffs) player.checkBiyueDebuffs = function() {
                const targets = player.checkBiyueTargets();
                let debuffs = 0;
                if(!targets || targets.length === 0) return debuffs;
                for (let target of targets) {
                    for (let skill of setSkills) {
                        if (target.hasSkill(skill)) {
                            debuffs ++;
                        }
                    }
                }
                return debuffs;
            };
        },
        filter(event, player, name) {
            if (name == 'phaseBegin') {
                return player.checkBiyueTargets().length > 0;
            } else if (name == 'phaseEnd') {
                return player.checkBiyueDebuffs() > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "phaseBegin") {
                await player.draw(player.checkBiyueTargets().length);
            } else if (Time === "phaseEnd") {
                await player.draw(player.checkBiyueDebuffs());
            }
        },
        ai:{
            threaten: 1.5,
        },
        "_priority": Infinity,
    },
    icelijian_tanbuff: {
        mod:{
            maxHandcard:function (player, num) {
                const diaochans = player.checkdiaochans();
                if (!diaochans || diaochans.length === 0) return num;
                const setnum = player.tanbuff_maxHandcard;
                if (setnum && setnum > 0) {
                    player.tanbuff_diaochandraw = num - setnum;
                    return num - setnum;
                } else {
                    return num;
                }
            },
        },
        trigger: {
            player: ["useCardAfter","phaseBegin"],
            global: ["phaseDiscardBegin","phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        priority: 1,
        async init(player, skill) {
            if (!player.tanbuff_phaseBegin) player.tanbuff_phaseBegin = false;
            if (!player.checkdiaochans) player.checkdiaochans = function() {
                return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
            }

            if (!player.tanbuff_used) player.tanbuff_used = [];
            if (!player.tanbuff_maxHandcard) player.tanbuff_maxHandcard = 0;
            if (!player.tanbuff_diaochandraw) player.tanbuff_diaochandraw = 0;
            if (!player.checkTanbuff) player.checkTanbuff = function() {
                let typlist = [];
                for (let cardname of lib.inpile) {
                    const type = get.type(cardname);
                    if (type && !typlist.includes(type)) {
                        typlist.push(type);
                    }
                }
                return typlist.filter(type => !player.tanbuff_used.includes(type));
            }
        },
        filter(event, player, name) {
            if (name == 'useCardAfter') {
                const diaochans = player.checkdiaochans();
                const key = event.card && get.type(event.card);
                return diaochans && diaochans.length > 0 && key && !player.tanbuff_used.includes(get.type(event.card));
            } else if (name == 'phaseBegin') {
                player.tanbuff_phaseBegin = true;
                return;
            } else if (name == 'phaseDiscardBegin') {
                const diaochans = player.checkdiaochans();
                const maxHandnum = player.tanbuff_diaochandraw;
                return maxHandnum && maxHandnum < 0 && diaochans && diaochans.length > 0;
            } else {
                if (player.tanbuff_phaseBegin && event.player === player) {
                    delete player.tanbuff_phaseBegin;
                    delete player.tanbuff_used;
                    delete player.tanbuff_maxHandcard;
                    delete player.tanbuff_diaochandraw;
                    player.removeSkill("icelijian_tanbuff");
                    player.update();
                    return;
                } else {
                    player.tanbuff_used = [];
                    player.tanbuff_maxHandcard = 0;
                    player.tanbuff_diaochandraw = 0;
                    player.update();
                    return;
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "useCardAfter") {
                const type = get.type(trigger.card);
                if (!player.tanbuff_used.includes(type)) player.tanbuff_used.push(type);
                const numdraw = player.checkTanbuff().length;
                const numdis = player.tanbuff_used.length;
                if (numdraw > 0) {
                    await player.draw(numdraw);
                    game.log(player, "使用", trigger.card, "已获得", numdraw, "张牌，本次使自己的手牌上限减", numdraw,"。");
                    player.tanbuff_maxHandcard += numdraw;
                }
                if (numdis > 0) await player.chooseToDiscard(numdis, 'he', true);
            } else if (Time === "phaseDiscardBegin") {
                const diaochans = player.checkdiaochans();
                const maxHandnum = player.tanbuff_diaochandraw;
                if (maxHandnum && maxHandnum < 0) {
                    const drawnum = Math.abs(maxHandnum);
                    for (let diaochan of diaochans) {
                        await diaochan.draw(drawnum);
                        if (diaochan.hasSkill("icelijian")) {
                            diaochan.logSkill("icelijian",player,'thunder');
                        }
                    }
                }
            }
        },
    },
    icelijian_chenbuff: {   
        mod:{
            cardEnabled:function(card, player) {
                const diaochans = player.checkdiaochans();
                const Phase = _status.currentPhase == player;
                if (!diaochans || diaochans.length === 0 || !Phase) return;
                const type = get.type(card);
                const lists = player.chenbuff_types;
                if (type && lists && lists.length && lists.includes(type)) {
                    return true;
                } else {
                    return false;
                }
            },
            cardSavable: function(card, player) {
                const diaochans = player.checkdiaochans();
                const Phase = _status.currentPhase == player;
                if (!diaochans || diaochans.length === 0 || !Phase) return;
                const type = get.type(card);
                const lists = player.chenbuff_types;
                if (type && lists && lists.length && lists.includes(type)) {
                    return true;
                } else {
                    return false;
                }
            },
            cardRespondable: function(card, player){
                const diaochans = player.checkdiaochans();
                const Phase = _status.currentPhase == player;
                if (!diaochans || diaochans.length === 0 || !Phase) return;
                const type = get.type(card);
                const lists = player.chenbuff_types;
                if (type && lists && lists.length && lists.includes(type)) {
                    return true;
                } else {
                    return false;
                }
            },
        },
        trigger: {
            player: ["phaseBegin"],
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        priority: 2,
        async init(player, skill) {
            if (!player.chenbuff_phaseBegin) player.chenbuff_phaseBegin = false;
            if (!player.checkdiaochans) player.checkdiaochans = function() {
                return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
            }
            if (!player.chenbuff_types) player.chenbuff_types = [];
            const getcards = await player.gainCardsRandom(2);
            if (getcards && getcards.length) {
                for (let card of getcards) {
                    const type = get.type(card);
                    if (type && !player.chenbuff_types.includes(type)) {
                        player.chenbuff_types.push(type);
                    }
                }
            }
        },
        filter(event, player, name) {
            if (name == 'phaseBegin') {
                player.chenbuff_phaseBegin = true;
                return;
            } else {
                if (player.chenbuff_phaseBegin && event.player === player) {
                    delete player.chenbuff_phaseBegin;
                    delete player.chenbuff_types;
                    player.removeSkill("icelijian_chenbuff");
                    player.update();
                    return;
                } else {
                    return;
                }
            }
        },
    },
    icelijian_chibuff: {
        trigger: {
            player: ["useCardAfter","phaseBegin"],
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        priority: 3,
        async init(player, skill) {
            if (!player.chibuff_phaseBegin) player.chibuff_phaseBegin = false;
            if (!player.checkdiaochans) player.checkdiaochans = function() {
                return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
            }
            if (!player.chibuff_suitused) player.chibuff_suitused = [];
        },
        filter(event, player, name) {
            if (name == 'useCardAfter') {
                const diaochans = player.checkdiaochans();
                const key = event.card && get.suit(event.card);
                return diaochans && diaochans.length > 0 && key && !player.chibuff_suitused.includes(get.suit(event.card));
            } else if (name == 'phaseBegin') {
                player.chibuff_phaseBegin = true;
                return;
            } else {
                if (player.chibuff_phaseBegin && event.player === player) {
                    delete player.chibuff_phaseBegin;
                    delete player.chibuff_suitused;
                    player.removeSkill("icelijian_chibuff");
                    player.update();
                    return;
                } else {
                    player.chibuff_suitused = [];
                    player.update();
                    return;
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time !== "useCardAfter") return;
            const suit = get.suit(trigger.card);
            if (!player.chibuff_suitused.includes(suit)) player.chibuff_suitused.push(suit);
            const list = [
                setColor("〖选项一〗：你弃置一张牌。"),
                setColor("〖选项二〗：场上所有貂蝉摸一张牌。"),
            ];
            const prompt = setColor("〖痴〗：请选择一项执行之！");
            const result = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    const cards = player.getDiscardableCards(player, "he");
                    return cards.length > 0;
                }
                if (button.link === 1) {
                    const diaochans = player.checkdiaochans();
                    return diaochans.length > 0;
                }
            }).set("selectButton", 1).set("forced", true).set("ai", function (button) {
                let cards = player.getDiscardableCards(player, "he");
                const diaochans = player.checkdiaochans();
                function getValueLinks () {
                    let attitude = 0;
                    for (let diaochan of diaochans) {
                        const att = get.attitude(player, diaochan);
                        if (att) {
                            attitude += att;
                        }
                    }
                    if(attitude > 0) {
                        return 1;
                    } else {
                        if(cards && cards.length > Math.max(player.maxHp, 4)) {
                            const sorted = cards.sort((a, b) => get.value(a,player) - get.value(b,player));
                            if (get.value(sorted[0],player) < compareValue(player, 'tao')) {
                                return 0;
                            } else {
                                return 1;
                            }
                        } else {
                            return 1;
                        }
                    }
                }
                switch (button.link) {
                    case 0:
                        return getValueLinks() === 0;
                    case 1:
                        return getValueLinks() === 1;
                }
            }).forResult();
            if (result.bool) {
                const choices = result.links;
                if (choices.includes(0)) {
                    await player.chooseToDiscard(1, 'he', true);
                } else if (choices.includes(1)) {
                    const diaochans = player.checkdiaochans();
                    for (let diaochan of diaochans) {
                        await diaochan.draw();
                        if (diaochan.hasSkill("icelijian")) {
                            diaochan.logSkill("icelijian",player,'thunder');
                        }
                    }
                }
            }
        },
    },
    icelijian_libuff: {
        trigger: {
            player: ["useCardToPlayered","phaseBegin"],
            target: ["useCardToTargeted"],
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        priority: 4,
        async init(player, skill) {
            if (!player.libuff_phaseBegin) player.libuff_phaseBegin = false;
            if (!player.checkdiaochans) player.checkdiaochans = function() {
                return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
            }
        },
        filter(event, player, name) {
            const diaochans = player.checkdiaochans();
            if (name == 'useCardToPlayered') {
                if (!event.targets || event.targets.length !== 1) return false;
                if(event.targets[0].hasSkill("icelijian_libuff")) return false;
                const key = event.card && get.tag(event.card, "damage") > 0 && player.countCards('he') > 0;
                return diaochans && diaochans.length > 0 && !diaochans.includes(event.targets[0]) && key;
            } else if (name == 'useCardToTargeted') {
                if (!event.targets || event.targets.length !== 1) return false;
                if(event.player.hasSkill("icelijian_libuff")) return false;
                const key = event.card && get.tag(event.card, "damage") > 0 && event.player.countCards('he') > 0;
                return diaochans && diaochans.length > 0 && !diaochans.includes(player) && key;
            } else if (name == 'phaseBegin') {
                player.libuff_phaseBegin = true;
                return;
            } else {
                if (player.libuff_phaseBegin && event.player === player) {
                    delete player.libuff_phaseBegin;
                    player.removeSkill("icelijian_libuff");
                    player.update();
                    return;
                } else {
                    return;
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time !== "useCardToPlayered" && Time !== "useCardToTargeted") return;
            const target = trigger.targets[0];
            const tplayer = trigger.player;
            const prompt = setColor("〖戾〗：是否弃一张牌并令场上所有貂蝉摸一张牌，然后令" + get.translation(trigger.card.name) + "对" + get.translation(target) + "造成的伤害 + 1？");
            const result = await tplayer.chooseBool(prompt).set('ai', function() {
                return get.attitude(tplayer, target) < 2;
            }).forResult();
            if (result.bool) {
                await tplayer.chooseToDiscard(1, 'he', true);
                const diaochans = player.checkdiaochans();
                for (let diaochan of diaochans) {
                    await diaochan.draw();
                    if (diaochan.hasSkill("icelijian")) {
                        diaochan.logSkill("icelijian",tplayer,'thunder');
                    }
                }
                trigger.getParent().baseDamage++;
            }
        },
    },
    icelijian_yibuff: {
        mod:{
            playerEnabled:function (card, player, target) {
                const diaochans = player.checkdiaochans();
                if (!diaochans || diaochans.length === 0) return;
                const Phase = _status.currentPhase == player;
                const noDamage = !get.tag(card, "damage");
                if (noDamage) {
                    if (Phase) {
                        if (target == player) return false;
                    } else {
                        if (target != player) return false;
                    }
                }
            },
        },
        trigger: {
            player: ["phaseBegin"],
            global: ["phaseEnd"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        priority: 5,
        async init(player, skill) {
            if (!player.yibuff_phaseBegin) player.yibuff_phaseBegin = false;
            if (!player.checkdiaochans) player.checkdiaochans = function() {
                return game.filterPlayer(o => o.isAlive() && lib.translate[o.name].includes("貂蝉"));
            }
        },
        filter(event, player, name) {
            if (name == 'phaseBegin') {
                player.yibuff_phaseBegin = true;
                return;
            } else {
                if (player.yibuff_phaseBegin && event.player === player) {
                    delete player.yibuff_phaseBegin;
                    player.removeSkill("icelijian_yibuff");
                    player.update();
                    return;
                } else {
                    return;
                }
            }
        },
    },
};