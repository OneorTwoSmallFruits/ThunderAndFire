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
export const TAF_wuSkills = {
    //陆抗
    waterkegou:{
        audio:"ext:银竹离火/audio/character/skill:4",
        mark:true,
        marktext:"<font color= #48D1CC>克构</font>",
        intro:{
            name: "<font color= #48D1CC>克构</font>",
            onunmark: true,
            content: function (storage, player) {
                /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                const waterkegou = player.storage.waterkegou;
                if(!waterkegou || typeof waterkegou !== "object") {
                    return "未设置克构点数";
                } else {
                    const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                    const str1 = setColor("〖克构点数〗：" + keGouNumlist.join("、") + "；<br>");
                    const str2 = setColor("〖非克构点数〗："+ otherNumlist.join("、") + "。");
                    return str1 + str2;
                }
            },
        },
        trigger:{
            player:["phaseBegin","phaseEnd"],
            global: ["washCard"],
        },
        locked:false,
        forced: true,
        async init(player, skill) {
            player.logSkill(skill);
            get.info('waterkegou').updateKeGouNumlist(player);
        },
        /**@param {Player} player */
        updateKeGouNumlist(player) {
            const allNumbers = [1,2,3,4,5,6,7,8,9,10,11,12,13];
            const numlist = [...allNumbers].sort(() => Math.random() - 0.5).slice(0, 7).sort((a, b) => a - b);
            if(player && get.itemtype(player)  === "player") {
                if(!player.storage.waterkegou) player.storage.waterkegou = { keGouNumlist: [], otherNumlist: [], kegouMap: {} };
                player.storage.waterkegou.keGouNumlist = numlist;
                player.storage.waterkegou.otherNumlist = allNumbers.filter(num => !numlist.includes(num)).sort((a, b) => a - b);
                for(let i = 0; i < numlist.length; i++) {
                    const number = numlist[i];
                    let name;
                    switch(i) {
                        case 0: name = "tiesuo"; break;
                        case 1: name = "shuiyanqijunx";break;
                        case 2: name = "huogong";break;
                        case 3: name = "yiyi";break;
                        case 4: name = "zhibi";break;
                        case 5: name = "shunshou";break;
                        case 6: name = "guohe";break;
                    }
                    if(name && typeof name === "string") {
                        player.storage.waterkegou.kegouMap[number] = name;
                    }
                }
            }
        },
        /**@param {Player} player */
        getOtherMaxMinCards(player){
            const result = { minCards:[], maxCards:[] };
            if(player && get.itemtype(player)  === "player") {
                /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                const waterkegou = player.storage.waterkegou;
                if(!waterkegou || typeof waterkegou !== "object") return result;
                const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                const cards = player.getCards('he');
                const otherCards = cards.filter(card => otherNumlist.includes(get.number(card,player)));
                if (otherCards && otherCards.length > 0) {
                    const numbers = otherCards.map(card => get.number(card, player));
                    const minNum = Math.min(...numbers);
                    const maxNum = Math.max(...numbers);
                    if(minNum === maxNum) return result;
                    const minCards = otherCards.filter(card => get.number(card, player) === minNum);
                    const maxCards = otherCards.filter(card => get.number(card, player) === maxNum);
                    result.minCards.push(...minCards);
                    result.maxCards.push(...maxCards);
                }
            }
            return result;
        },
        /**@param {Player} player */
        getWaterposhiViewAs(player) {
            /**@type {VCard[]} */
            const ViewAs = [];
            if(player && get.itemtype(player)  === "player") {
                /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                const waterkegou = player.storage.waterkegou;
                if(!waterkegou || typeof waterkegou !== "object") return ViewAs;
                const { keGouNumlist, otherNumlist, kegouMap } = waterkegou;
                const cards = player.getCards('he');
                const cardsNumlist = cards.map(card => get.number(card,player));
                const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(player);
                if(minCards && minCards.length > 0) {
                    /**@type {VCard} */
                    const Vcard = {name: "sha", nature: "ice", isCard: true, waterposhi: true};
                    ViewAs.push(Vcard);
                }
                if(maxCards && maxCards.length > 0) {
                    /**@type {VCard} */
                    const Vcard2 = {name: "wuxie", nature: "", isCard: true, waterposhi: true};
                    ViewAs.push(Vcard2);
                }
                for(let i = 0; i < keGouNumlist.length; i++) {
                    const number = keGouNumlist[i];
                    if(cardsNumlist.includes(number)) {
                        let name;
                        switch(i) {
                            case 0: name = "tiesuo"; break;
                            case 1: name = "shuiyanqijunx";break;
                            case 2: name = "huogong";break;
                            case 3: name = "yiyi";break;
                            case 4: name = "zhibi";break;
                            case 5: name = "shunshou";break;
                            case 6: name = "guohe";break;
                        }
                        if(name && typeof name === "string") {
                            /**@type {VCard} */
                            const Vcard = {name: name, nature: "", isCard: true, waterposhi: true};
                            ViewAs.push(Vcard);
                        }
                    }
                }
            }
            return ViewAs;
        },
        filter:function(event, player, name) {
            const waterkegou = player.storage.waterkegou;
            if(!waterkegou || typeof waterkegou !== "object") return false;
            return true;
        },
        async content(event, trigger, player) {
            //登场时或洗牌后，从[1-13]点数中随机抽取至多7个点数组成〖克构〗；回合开始/结束时，随机从牌堆获得至多一张点数最小/最大〖非克构牌〗。
            const name = event.triggername;
            /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
            const waterkegou = player.storage.waterkegou;
            const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
            if (name === "phaseBegin") {
                const number = Math.min(...otherNumlist);
                if(number && typeof number === "number") {
                    const cards = player.specifyCards_new(number, 1,'cardPile',true);
                    if(cards && cards.length > 0) {
                        await player.gain(cards[0], "gain2");
                    }
                }
            } else if (name === "phaseEnd") {
                const number = Math.max(...otherNumlist);
                if(number && typeof number === "number") {
                    const cards = player.specifyCards_new(number,1,'cardPile',true);
                    if(cards && cards.length > 0) {
                        await player.gain(cards[0], "gain2");
                    }
                }
            } else if (name === "washCard") { 
                get.info('waterkegou').updateKeGouNumlist(player);
            }
        },
        "_priority":0,
    },
    waterposhi:{
        audio:"ext:银竹离火/audio/character/skill:4",
        enable:["chooseToUse","chooseToRespond"],
        locked: false,
        async init(player, skill) {
            if(!player.storage.waterposhi_used) player.storage.waterposhi_used = [];
        },
        async onremove(player, skill) {
            delete player.storage.waterposhi_used;
        },
        /**@param {Player} player */
        getWaterposhiViewAs(player){
            const result = [];
            if(player && get.itemtype(player)  === "player") {
                /**@type {VCard[]} */
                const ViewAs = get.info('waterkegou').getWaterposhiViewAs(player);
                if(!ViewAs || ViewAs.length === 0) return result;
                /**@type {VCard[]} */
                const used = player.storage.waterposhi_used || [];
                return ViewAs.filter(card => !used.some(usedCard => usedCard.name === card.name && usedCard.nature === card.nature));
            }
            return result;
        },
        filter(event, player) {
            const filter = event.filterCard;
            if(!filter || typeof filter !== "function") return false;
            /**@type {VCard[]} */
            const ViewAs = get.info('waterposhi').getWaterposhiViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                if (filter(get.autoViewAs(Vcard, "unsure"), player, event)) return true;
            }
            return false;
        },
        filterCard: function (card, player, event) {
            //每回合每种牌名限一次：①你可以将〖克构牌〗按照点数递增分别当作「铁索丨水淹丨火攻丨以逸丨知己丨顺手丨过拆」使用或打出，并随机获得一张〖非克构牌〗；②你可以将自身区域内〖非克构牌〗点数最小/大的牌当作「冰杀丨无懈」使用或打出，并随机获得一张〖克构牌〗。
            event = event || _status.event;
            const filter = event._backup.filterCard;
            /**@type {VCard[]} */
            const ViewAs = get.info('waterposhi').getWaterposhiViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
            const waterkegou = player.storage.waterkegou;
            const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
            for(const Vcard of ViewAs) {
                if(filter(get.autoViewAs(Vcard, "unsure"), player, event)) {
                    if(Vcard.name === "sha" || Vcard.name === "wuxie") {
                        /**@type {{minCards: Card[], maxCards: Card[]}} */
                        const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(player);
                        if(Vcard.name === "sha") {
                            if(minCards.includes(card)) return true;
                        } else {
                            if(maxCards.includes(card)) return true;
                        }
                    } else {
                        const number = get.number(card,player);
                        const name = kegouMap[number];
                        if(name && typeof name === "string" && name === Vcard.name) return true;
                    }
                }
            }
            return false;
        },
        position: "he",
        selectCard: 1,
        viewAs: function (cards, player) {
            if (cards.length) {
                const card = cards[0];
                /**@type {{minCards: Card[], maxCards: Card[]}} */
                const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(player);
                if(minCards.includes(card)) {
                    return {name: "sha", nature: "ice", isCard: true, waterposhi: true};
                } else if(maxCards.includes(card)) {
                    return {name: "wuxie", nature: "", isCard: true, waterposhi: true};
                } else {
                    /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                    const waterkegou = player.storage.waterkegou;
                    const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                    const number = get.number(card,player);
                    return {name: kegouMap[number], nature: "", isCard: true, waterposhi: true};
                }
            }
            return null;
        },
        check: function (card) {
            /**@type {Player} */
            const getPlayer = get.player();
            /**@type {VCard[]} */
            const ViewAs = get.info('waterposhi').getWaterposhiViewAs(getPlayer);
            if(!ViewAs || ViewAs.length === 0) return 0;
            let chooseValueCards = [];
            const cards = getPlayer.getCards('he');
            for(const Vcard of ViewAs) {
                const name = Vcard.name;
                const Vorder = get.order(Vcard, getPlayer);
                if (_status.event.type == "phase") {
                    if (Vorder && Vorder > 0 && getPlayer.hasValueTarget(Vcard) && getPlayer.getUseValue(Vcard) > 0) {
                        if(name === "sha" || name === "wuxie") {
                            /**@type {{minCards: Card[], maxCards: Card[]}} */
                            const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(getPlayer);
                            if(name === "sha") {
                                const sortminCards = minCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(sortminCards && sortminCards.length > 0) {
                                    const chooseCard = sortminCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        chooseValueCards.push(chooseCard);
                                    }
                                }
                            } else {
                                const sortmaxCards = maxCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(sortmaxCards && sortmaxCards.length > 0) {
                                    const chooseCard = sortmaxCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        chooseValueCards.push(chooseCard);
                                    }
                                }
                            }
                        } else {
                            /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                            const waterkegou = getPlayer.storage.waterkegou;
                            const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                            const number = keGouNumlist.find(num => kegouMap[num] === name);
                            if(number && typeof number === "number") {
                                const getCards = cards.filter(card => get.number(card, getPlayer) === number).sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(getCards && getCards.length > 0) {
                                    const chooseCard = getCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        chooseValueCards.push(chooseCard);
                                    }
                                }
                            }
                        }
                    }
                } else if (_status.event.type == "wuxie") {
                    if(name === "wuxie") {
                        /**@type {{minCards: Card[], maxCards: Card[]}} */
                        const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(getPlayer);
                        const sortmaxCards = maxCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                        if(sortmaxCards && sortmaxCards.length > 0) {
                            const chooseCard = sortmaxCards[0];
                            if(get.value(chooseCard, getPlayer) < compareValue(getPlayer,'tao')) {
                                chooseValueCards.push(chooseCard);
                            }
                        }
                    }
                } else {
                    if(name === "sha") {
                        /**@type {{minCards: Card[], maxCards: Card[]}} */
                        const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(getPlayer);
                        const sortminCards = minCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                        if(sortminCards && sortminCards.length > 0) {
                            const chooseCard = sortminCards[0];
                            if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                chooseValueCards.push(chooseCard);
                            }
                        }
                    }
                }
            }
            if(chooseValueCards.includes(card)) return 1;
            else return 0;
        },
        precontent: async function (event, trigger, player) {
            const result = event.result;
            if(result.bool) {
                /**@type {VCard} */
                const Vcard = result.card;
                /**@type {VCard[]} */
                const used = player.storage.waterposhi_used;
                if (!used.some(card => card.name === Vcard.name && card.nature === Vcard.nature)) {
                    player.storage.waterposhi_used.push(Vcard);
                }
                player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.storage.waterposhi_used = [];
                    await player2.removeSkill(event2.name);
                });
                /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                const waterkegou = player.storage.waterkegou;
                const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                const targetList = (Vcard.name === "sha" || Vcard.name === "wuxie") ? keGouNumlist : otherNumlist;
                /**@param {number[]} list */
                const gainRandomCardByNumber = async (list) => {
                    if (!list || list.length === 0) return;
                    const usednum = [];
                    while (usednum.length < list.length) {
                        const availableNums = list.filter(num => !usednum.includes(num));
                        const randomIndex = Math.floor(Math.random() * availableNums.length);
                        const number = availableNums[randomIndex];
                        usednum.push(number);
                        const cards = player.specifyCards_new(number, 1, 'cardPile', true);
                        if (cards && cards.length > 0) {
                            await player.gain(cards[0], "gain2");
                            break;
                        }
                    }
                };
                await gainRandomCardByNumber(targetList);
            }
        },
        onrespond: async function (event,player) {

        },
        onuse: async function (result, player) {

        },
        hiddenCard: function (player, name) {
            /**@type {VCard[]} */
            const ViewAs = get.info('waterposhi').getWaterposhiViewAs(player);
            if(!ViewAs || ViewAs.length === 0) return false;
            for(const Vcard of ViewAs) {
                if (name === Vcard.name) return true;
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
                /**@type {VCard[]} */
                const ViewAs = get.info('waterposhi').getWaterposhiViewAs(player);
                if(ViewAs && ViewAs.length > 0) {
                    let prompt = setColor("〖破势〗：<br>");
                    /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                    const waterkegou = player.storage.waterkegou;
                    const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                    const names  = [], numlist = [];
                    for(const Vcard of ViewAs) {
                        const name = Vcard.name;
                        const fanyi = get.translation(name);
                        names.push(fanyi);
                        if(name === "sha" || name === "wuxie") {
                            /**@type {{minCards: Card[], maxCards: Card[]}} */
                            const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(player);
                            if(name === "sha") {
                                const minNum = get.number(minCards[0], player);
                                numlist.push(minNum);
                            } else {
                                const maxNum = get.number(maxCards[0], player);
                                numlist.push(maxNum);
                            }
                        } else {
                            const number = keGouNumlist.find(num => kegouMap[num] === name);
                            if(number && typeof number === "number") {
                                numlist.push(number);
                            }
                        }
                    }
                    const namestr = names.length > 0 ? names.join("丨") : "无";
                    const numstr = numlist.length > 0 ? numlist.join("丨") : "无";
                    const text1 = setColor("①可转化牌：「" + namestr +"」；<br>");
                    const text2 = setColor("②对应点数：「" + numstr +"」。");
                    event.prompt = prompt + text1 + text2;
                }
            }
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                let getPlayer;
                if(player && get.itemtype(player)  === "player") {
                    getPlayer = player;
                } else {
                    getPlayer = get.player();
                }
                let order = 0;
                let ordernumlist = [];
                //每回合每种牌名限一次：①你可以将〖克构牌〗按照点数递增分别当作「铁索丨水淹丨火攻丨以逸丨知己丨顺手丨过拆」使用或打出，并随机获得一张〖非克构牌〗；②你可以将自身区域内〖非克构牌〗点数最小/大的牌当作「冰杀丨无懈」使用或打出，并随机获得一张〖克构牌〗。
                /**@type {VCard[]} */
                const ViewAs = get.info('waterposhi').getWaterposhiViewAs(getPlayer);
                if(!ViewAs || ViewAs.length === 0) return order;
                const cards = getPlayer.getCards('he');
                for(const Vcard of ViewAs) {
                    const name = Vcard.name;
                    const Vorder = get.order(Vcard, getPlayer);
                    if (Vorder && Vorder > 0 && getPlayer.hasValueTarget(Vcard) && getPlayer.getUseValue(Vcard) > 0) {
                        if(name === "sha" || name === "wuxie") {
                            /**@type {{minCards: Card[], maxCards: Card[]}} */
                            const {minCards, maxCards} = get.info('waterkegou').getOtherMaxMinCards(getPlayer);
                            if(name === "sha") {
                                const sortminCards = minCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(sortminCards && sortminCards.length > 0) {
                                    const chooseCard = sortminCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        ordernumlist.push(Vorder);
                                    }
                                }
                            } else {
                                const sortmaxCards = maxCards.sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(sortmaxCards && sortmaxCards.length > 0) {
                                    const chooseCard = sortmaxCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        ordernumlist.push(Vorder);
                                    }
                                }
                            }
                        } else {
                            /** @type {{ keGouNumlist: number[], otherNumlist: number[], kegouMap: { [key: number]: string } }} */
                            const waterkegou = player.storage.waterkegou;
                            const { keGouNumlist, otherNumlist, kegouMap} = waterkegou;
                            const number = keGouNumlist.find(num => kegouMap[num] === name);
                            if(number && typeof number === "number") {
                                const getCards = cards.filter(card => get.number(card, getPlayer) === number).sort((a, b) => get.value(a, getPlayer) - get.value(b, getPlayer));
                                if(getCards && getCards.length > 0) {
                                    const chooseCard = getCards[0];
                                    if(get.value(chooseCard, getPlayer) <= get.value(Vcard, getPlayer)) {
                                        ordernumlist.push(Vorder);
                                    }
                                }
                            }
                        }
                    }
                }
                const maxOrder = Math.max(...ordernumlist);
                return Math.max(1, maxOrder);
            },
            effect: {
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    if (get.type(card) === "delay" && get.attitude(player, target) >= 2) return;
                    const waterposhi = card.waterposhi;
                    if (waterposhi) return [1,1];
                },
            },
            result: {
                player: function (player) {
                    return 1;
                },
            },
        },
        "_priority":0,
    },
    //陆逊
    waterjunlve:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue: function (player, card, num) {
                /**
                 * 仅处理出牌阶段时：1.联动技能摧克，偶数军略标签弃牌卡牌价值修正；2.在此基础上，额外修正联动技能绽火的花色收集！
                 */
                const useKey = player.isPhaseUsing() && player.hasSkill("watercuike");
                if (!useKey) return;
                const cards = player.getCards("h");
                if (cards.length === 0 || !cards.includes(card)) return;
                const tagCards = player.getCards("h").filter(c => c.hasGaintag("waterjunlve_tag") && player.hasUseTarget(c));
                if (tagCards.length && tagCards.includes(card)) return num;//优先排除可用的标签牌，不做修改！
                if((card.name == "tao" && player.isDamaged()) || card.name == "zhuge") return num;//排除对诸葛连弩和桃牌的影响修正，不做修改！
                const allSuits = ["spade", "heart", "club", "diamond"];
                const usedSuits = player.waterjunlve_used;//已记录花色
                const unusedSuits = allSuits.filter(suit => !usedSuits.includes(suit));//未记录花色
                const suits_cycle = player.getJunlveSuits();//当前循环节，即循环花色。
                if(unusedSuits.length > 0 && !player.hasSkill("waterjunlve_key") && player.hasSkill("waterzhanhuo")) {
                    for (const suit of unusedSuits) {
                        if (get.suit(card, player) === suit) {
                            const value = - player.countCards("h", { suit: suit }) || -2;
                            return value * 3;
                        }
                    }
                }
                if (suits_cycle) {
                    for (const suit of suits_cycle) {
                        if (get.suit(card, player) === suit) {
                            const value = - player.countCards("h", { suit: suit }) || -2;
                            return value * 2;
                        }
                    }
                }
            },
            aiUseful() {
                return get.info('waterjunlve').mod.aiValue.apply(this, arguments);
            },
            aiOrder:function (player, card, num) {
                const cards = player.getCards("h");
                if (cards.length === 0 || !cards.includes(card)) return;
                const allSuits = ["spade", "heart", "club", "diamond"];
                const usedSuits = player.waterjunlve_used;//已记录花色
                const unusedSuits = allSuits.filter(suit => !usedSuits.includes(suit));//未记录花色
                const suits_cycle = player.getJunlveSuits();//当前循环节，即循环花色。
                //1.优先使用军略标签牌，联动二技能；2.优先处理并使用未记录花色, 联动三技能，3.处理并使用循环花色触发军略过牌。
                if (card.hasGaintag('waterjunlve_tag')) return num * 4;
                if(unusedSuits.length > 0 && !player.hasSkill("waterjunlve_key") && player.hasSkill("waterzhanhuo")) {
                    for (const suit of unusedSuits) {
                        if (get.suit(card, player) === suit) {
                            return num * 2;
                        }
                    }
                }
                if (suits_cycle) {
                    for (const suit of suits_cycle) {
                        if (get.suit(card, player) === suit) {
                            const addorder = player.countCards("h", { suit: suit });
                            return num + addorder * 2;
                        }
                    }
                }
            },
        },
        mark:true,
        marktext:"<font color= #48D1CC>军略</font>",
        intro:{
            content: function (storage, player) {
                const suits_used = player.waterjunlve_used.map(get.translation).join('、');
                const suits_cycle = player.getJunlveSuits().map(get.translation).join('、');
                let result = "<font color= #48D1CC><b>已记录花色</b></font>：" + suits_used;
                    result += "<br><font color= #48D1CC><b>当前循环节</b></font>：" + suits_cycle;
                return result;
            },
            markcount:function(storage, player) {
                const num = player.waterjunlve_used.length || 0;
                return num;
            },
            onunmark: true,
            name:"<font color= #48D1CC>军略</font>",
        },
        trigger:{
            player:["loseAfter"],
            global:["equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        unique:true,
        locked:true,
        direct:true,
        async init(player, skill) {
            const setSuits = [['spade', 'heart'],['heart', 'club'],['club', 'diamond'], ['diamond', 'spade']];
            if(!player.waterjunlve_setSuits) player.waterjunlve_setSuits = setSuits;
            if(!player.waterjunlve_index) player.waterjunlve_index = 0;
            if(!player.getJunlveSuits) {
                player.getJunlveSuits = function() {
                    const Ordersuits = player.waterjunlve_setSuits;
                    const index = player.waterjunlve_index % 4;
                    return Ordersuits[index];
                }
            }
            if(!player.waterjunlve_used) player.waterjunlve_used = [];
            if(!player.clearJunlveSuits) {
                player.clearJunlveSuits = function() {
                    player.addTempSkill("waterjunlve_key");
                    player.waterjunlve_used = [];
                }
            }
            if(!player.gainJunlveCards) {
                player.gainJunlveCards = function() {
                    const suits = player.getJunlveSuits();
                    const missingSuits = suits.filter(suit => {
                        const cards = player.getCards("h").filter(card => get.suit(card) === suit);
                        return cards.length === 0;
                    });
                    if (missingSuits.length === 0) return [];
                    let missingCards = [];
                    const newSuits = new Set();
                    for (const card of player.getCardsform_new()) {
                        const suit = get.suit(card);
                        if(newSuits.has(suit)) continue;
                        if (missingSuits.includes(suit) && !missingCards.includes(card)) {
                            missingCards.push(card);
                            newSuits.add(suit);
                        } 
                    }
                    return missingCards;
                }
            }
        },
        filter:function(event, player) {
            const suits = player.getJunlveSuits();
            const missingSuits = suits.filter(suit => player.countCards('h', { suit: suit }) === 0);
            return missingSuits.length > 0;
        },
        async content(event, trigger, player) {
            const cards = player.gainJunlveCards();
            if (cards && cards.length > 0) {
                player.waterjunlve_index ++;//循环节，进入下一组循环
                player.logSkill(event.name);
                await player.gain(cards, "gain2");
                for(const card of cards) {
                    const suit = get.suit(card);
                    if (suit && !player.waterjunlve_used.includes(suit)) {
                        player.waterjunlve_used.push(suit);
                        player.markSkill("waterjunlve");
                        player.addGaintag(card, "waterjunlve_tag");
                    }
                }
                if (player.waterjunlve_used.length >= 4) {
                    player.clearJunlveSuits();
                }
            }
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
                const suits_used = player.waterjunlve_used.map(get.translation).join('、');
                const suits_cycle = player.getJunlveSuits().map(get.translation).join('、');
                let result = "<font color= #48D1CC><b>已记录花色</b></font>：" + suits_used;
                    result += "<br><font color= #48D1CC><b>当前循环节</b></font>：" + suits_cycle;
                const prompt = setColor("〖军略〗：<br>");
                event.prompt = prompt + result;
            }
        },
        ai:{
            noh: true,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten: 1.5,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": 
                        const cards = player.getCards("h");
                        return cards.length <= 2;
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    const cards = player.getCards("h");
                    if (cards.length === 0) return;
                    const allSuits = ["spade", "heart", "club", "diamond"];
                    const usedSuits = player.waterjunlve_used;//已记录花色
                    const unusedSuits = allSuits.filter(suit => !usedSuits.includes(suit));//未记录花色
                    const suits_cycle = player.getJunlveSuits();//当前循环节，即循环花色。
                    //1.优先使用军略标签牌，联动二技能；2.优先处理并使用未记录花色, 联动三技能，3.处理并使用循环花色触发军略过牌。
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;//排除AI单机胡乱用桃牌救敌方的情况！
                    if (card && card.cards && card.cards.length > 0) {
                        for (const effectcard of card.cards) {
                            if (effectcard.hasGaintag('waterjunlve_tag')) {
                                return [1, 3.5];
                            }
                        }
                    }
                    if(unusedSuits.length > 0 && !player.hasSkill("waterjunlve_key") && player.hasSkill("waterzhanhuo")) {
                        for (let suit of unusedSuits) {
                            if (get.suit(card, player) === suit) {
                                return [1, 2];
                            }
                        }
                    }
                    if (suits_cycle) {
                        for (let suit of suits_cycle) {
                            if (get.suit(card, player) === suit) {
                                const addorder = player.countCards("h", { suit: suit });
                                return [1, addorder];
                            }
                        }
                    }
                },

            },
        },
        subSkill:{
            key:{
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub:true,
                sourceSkill:"waterjunlve",
            },
        },
        "_priority":0,
    },
    watercuike:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        filter:function(event, player) {
            return player.hasHistory("lose", function (evt) {
                if (evt.getParent() != event || !evt.gaintag_map || !evt.cards) return false;
                for (let i in evt.gaintag_map) {
                    for (let tag of evt.gaintag_map[i]) {
                        if (tag === 'waterjunlve_tag') return true;
                    }
                }
                return false;
            });
        },
        locked:false,
        async cost(event, trigger, player) {
            const allSuits = ["spade", "heart", "club", "diamond"];
            const loseTagCards = () => {
                const cardids = [], loseCards = [];
                const loseEvts = player.getHistory("lose", function (evt) {
                    if (evt.getParent() != trigger || !evt.gaintag_map || !evt.cards) return false;
                    const ids = [];
                    for (let i in evt.gaintag_map) {
                        for (let tag of evt.gaintag_map[i]) {
                            if (tag === 'waterjunlve_tag') {
                                cardids.push(i);
                                ids.push(i);
                            }
                        }
                    }
                    return ids.length > 0;
                });
                if (loseEvts && loseEvts.length > 0) {
                    for (let loseEvt of loseEvts) {
                        for (let card of loseEvt.cards) {
                            const cardid = card.cardid;
                            const card_suit = get.suit(card, player);
                            for (let id of cardids) {
                                if (cardid === id && !loseCards.includes(card) && allSuits.includes(card_suit)) {
                                    loseCards.push(card);
                                }
                            }
                        }
                    }
                    return loseCards;
                }
                return loseCards;
            }
            /** @type {Array<Card>} */
            const loseCards = loseTagCards();
            const map = {};
            const chooseedCards = [];
            for(const card of loseCards) {
                const id = card.cardid;
                if (!map[id]) map[id] = {type: null, suit: null, cards: [], targets: []};
                let number = get.number(card);
                if(typeof number !== "number") number = 0;
                const suit = get.suit(card);
                if (number % 2 === 1) {
                    const targets = game.filterPlayer(o => o !== player && o.isIn());
                    if(!targets || targets.length === 0) continue;
                    const prompt = setColor("〖摧克〗：是否要横置一名其他角色，令其弃置一张花色为") + get.translation(suit) + "的手牌？";
                    const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', (target) => {
                        const enemies = player.getEnemies_sorted().filter(target => !target.isLinked()).slice(0, 1);
                        if (enemies.includes(target)) return 1;
                        else return get.attitude(player, target) < 2;
                    }).forResult();
                    if (result.bool) {
                        map[id].type = "奇数";
                        map[id].suit = suit;
                        map[id].targets.push(result.targets[0]);
                    }
                } else {
                    const prompt = setColor("〖摧克〗：是否要解除横置并重铸一张花色不为") + get.translation(suit) + "的手牌，然后弃一张牌？";
                    const cards = player.getCards("h").filter(card => player.canRecast(card) && get.suit(card) !== suit && !chooseedCards.includes(card));
                    if (!cards || cards.length === 0) continue;
                    const result = await player.chooseCard(prompt, 'h', 1, (card) => {
                        return cards.includes(card);
                    }).set('ai', (card) => {
                        const sortedCards = cards.sort((a,b) => {
                            return get.value(a,player) - get.value(b,player);
                        });
                        const value = get.value(sortedCards[0], player) || 0;
                        return get.value(card,player) <= value && value < compareValue(player, 'tao');
                    }).forResult();
                    if (result.bool) {
                        map[id].type = "偶数";
                        map[id].suit = suit;
                        map[id].cards = [result.cards[0]];
                        chooseedCards.push(result.cards[0]);
                        player.addGaintag(result.cards[0], "watercuike");
                        map[id].targets.push(player);
                    }
                }
            }
            if (Object.keys(map).length > 0) {
                const logTargets = [];
                for(const id in map) {
                    if (map[id].type && map[id].suit && map[id].targets.length > 0) {
                        if (!logTargets.includes(map[id].targets[0])) {
                            logTargets.push(map[id].targets[0]);
                        }
                    }
                }
                if (logTargets.length > 0) {
                    event.result = {
                        bool: true,
                        targets: logTargets,//log日志
                        cost_data: map,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            /**
             * @param {string} type 
             * @param {string} suit 
             * @param {Array<Card>} cards 
             * @param {Array<Player>} targets 
             * @returns {Promise<void>}
             */
            const watercuike = async (type, suit, cards, targets) => {
                const types = ['奇数', '偶数'];
                if (!types.includes(type)) return;
                const target = targets[0];
                switch(type) {
                    case '奇数':
                        player.line(target, 'fire');
                        target.link(true);
                        const suitcards = target.getCards("h").filter(card => get.suit(card) === suit);
                        if (suitcards.length > 0) {
                            await target.chooseToDiscard('h', 1, true, (card) => {
                                return get.suit(card) === suit;
                            });
                        }
                        break;
                    case '偶数':
                        if (cards && cards.length > 0) {
                            if (player.isLinked()) player.link(false);
                            await player.recast(cards);
                            const cards_h = player.getCards("h").filter(card => !card.hasGaintag('watercuike'));
                            if (cards_h.length > 0) {
                                await player.chooseToDiscard('h', 1, true, (card) => {
                                    return !card.hasGaintag('watercuike');
                                }).set('ai', function(card) {
                                    const sorted = cards_h.sort((a, b) => get.value(a,player) - get.value(b,player));
                                    //不要问，问就是联动军略的卡牌价值和保留价值的设定！
                                    return get.value(card,player) === get.value(sorted[0],player);
                                });
                            }
                        }
                        break;
                    default:
                        break;
                };
            };
            const map = event.cost_data;
            if(map && typeof map == 'object') { 
                const keys = Object.keys(map);
                if (keys.length > 0) {
                    for(const id in map) {
                        if (map[id].type && map[id].suit && map[id].targets.length > 0) {
                            await watercuike(map[id].type, map[id].suit, map[id].cards, map[id].targets);
                        }
                    }
                }
            }
        },
        ai:{
            expose:0.5,
            threaten: 1.5,
        },
        "_priority":0,
    },
    waterzhanhuo:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        onremove: true,
        zhuanhuanji: true,
        intro:{
            content:function(storage, player) {
                const bool = player.storage.waterzhanhuo;
                let yang = "阳，选择一名其他角色，对其造成一点🔥伤害。";
                let yin = "阴，选择至多两名其他角色，各随机弃置至多两张牌优先装备牌。";
                return !bool? yang : yin;
            },
            name:"<font color= #48D1CC>绽火</font>",
        },
        trigger:{
            player:"waterjunlveAfter",
        },
        locked:false,
        async init (player, skill) {
            if(!player.storage.waterzhanhuo) player.storage.waterzhanhuo = false;
        },
        filter:function(event, player) {
            const targets = game.filterPlayer(o => o !== player && o.isIn());
            const bool = player.hasSkill('waterjunlve_key') && !player.hasSkill('waterzhanhuo_off');
            return bool && targets.length > 0;
        },
        async cost(event, trigger, player) {
            const map = {type: null, targets: []};
            const bool = player.storage.waterzhanhuo;
            let yang = setColor("〖绽火〗：是否要选择一名其他角色，对其造成一点🔥伤害。");
            let yin = setColor("〖绽火〗：是否要选择至多两名其他角色，各随机弃置至多两张牌优先装备牌。");
            const prompt = !bool ? yang : yin;
            const chooseNum = !bool ? 1 : 2;
            const result = await player.chooseTarget(prompt, [1, chooseNum], function(card, player, target) {
                const targets = game.filterPlayer(function(current) {
                    return current !== player;
                });
                return targets.includes(target);
            }).set('ai', function(target) {
                if (bool) {
                    const enemies = player.getEnemies_sorted().reverse().slice(0, 2);
                    if (enemies.includes(target)) return 1;
                    else return 0;
                } else {
                    return get.damageEffect(target, player, player, "fire") > 0;
                }
            }).forResult();
            if (result.bool) {
                map.type = !bool ? "阳" : "阴";
                map.targets.push(...result.targets);
            }
            if (map.type && map.targets.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const { type, targets } = event.cost_data;
            player.addTempSkill("waterzhanhuo_off");
            player.changeZhuanhuanji("waterzhanhuo");
            if (type === "阳") {
                const target = targets[0];
                player.line(target, 'fire');
                await target.damage(1, 'fire', "nocard", player);
            } else if (type === "阴") {
                for (const target of targets.sortBySeat(player)) {
                    const e_cards = target.getCards("e");
                    const h_cards = target.getCards("h");
                    function shuffle(array) {
                        for (let i = array.length - 1; i > 0; i--) {
                            const j = Math.floor(Math.random() * (i + 1));
                            [array[i], array[j]] = [array[j], array[i]];
                        }
                        return array;
                    }
                    const shuffled_e = shuffle([...e_cards]);
                    const shuffled_h = shuffle([...h_cards]);
                    const disCards = shuffled_e.concat(shuffled_h).slice(0, 2);
                    if (disCards.length > 0) {
                        await target.discard(disCards);
                    }
                }
            }
        },
        ai:{
            expose:0.5,
            threaten:1.5,
        },
        subSkill:{
            off:{
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub:true,
                sourceSkill:"waterzhanhuo",
            },
        },
        "_priority":0,
    },
    //孙策
    waterhunzi:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            maxHandcardFinal:() => 0,
            yzlhDyingNumberResult: (player, num) => {
                const maxHp = isNaN(player.maxHp) ? 0 : player.maxHp;
                return Math.min(-4, maxHp -1);
            },
            globalFrom:function(from, to, distance) {
                return distance - 1;
            },
        },
        trigger: {
            global: ["gameDrawBegin"],
        },
        forced: true,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhunzi_tag"));
            game.deleteFakeCards(tagCards);
        },
        filter:function(event, player, name) {
            return true;
        },
        async content(event, trigger, player) {
            const me = player;
            const numx = trigger.num;
            trigger.num = function(player2) {
                return player2 == me ? 0 : (typeof numx == "function" ? numx(player2) : numx);
            };
        },
        ai:{
            threaten: 1.5,
            noe: true,
            reverseEquip: true,
            "unequip_ai": true,
            dyingNum: (skill, player) => -4,
            disPhase: (skill, player) => "phaseDraw",
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            updateCards: async (skill, event, player) => {
                const cards = extGet.cardsForm('cardPile');
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhunzi_tag"));
                const bool = player.storage['waterhunyou'];
                let numx = Math.min(Math.abs(player.hp), 5);
                let numy = Math.min(extGet.damagedMagatama‌s(player), 5);
                if(bool) {
                    numx = Math.min(extGet.damagedMagatama‌s(player), 5);
                    numy = Math.min(Math.abs(player.hp), 5);
                }
                const sum = numx + numy;
                if(sum <= 0 || !cards.length) {
                    game.deleteFakeCards(tagCards);
                } else {
                    const topCards = cards.slice(0, numx);
                    const bottomCards = cards.slice(Math.max(cards.length - numy, 0));
                    const getCards = [...new Set(topCards.concat(bottomCards))];
                    const changeFilter = () => {
                        if(tagCards.length !== getCards.length) return true;
                        return getCards.some(card => !tagCards.some(cardx => cardx._cardid === card.cardid));
                    };
                    if(changeFilter()) {
                        game.deleteFakeCards(tagCards);
                        const newCards = game.createFakeCards(getCards);
                        player.directgains(newCards, null, "waterhunzi_tag");
                        const edTops = topCards.slice();
                        const edBottoms = getCards.filter(card => !edTops.includes(card));
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("waterhunzi_tag"));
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
        },
        "_priority":Infinity,
    },
    waterhunyou:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if (!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        trigger:{
            player: ["changeHpAfter"],
        },
        locked:false,
        filter:(event, player, name) => {
            const evts = game.getGlobalHistory("changeHp", evt => {
                return evt.player === player && Math.abs(evt.num || 0) > 0;
            });
            if(evts.length > 1) return false;
            const bool = player.storage['waterhunyou'];
            let numx = Math.min(Math.abs(player.hp), 5);
            if(bool) {
                numx = Math.min(extGet.damagedMagatama‌s(player), 5);
            }
            const cards = extGet.cardsForm('cardPile');
            return numx > 0 && cards.length > 0;
        },
        async cost(event, trigger, player) {
            const bool = player.storage['waterhunyou'];
            let numx = Math.min(Math.abs(player.hp), 5);
            if(bool) {
                numx = Math.min(extGet.damagedMagatama‌s(player), 5);
            }
            const cards = extGet.cardsForm('cardPile');
            const bottomCards = cards.slice(Math.max(cards.length - numx, 0));
            const prompt = setColor("请以任意顺序放回〖牌堆顶〗。");
            const lists = [prompt,bottomCards];
            const Moveresult = await player.chooseToMove(setColor("〖魂佑〗")).set("list", [lists]).set("filterMove", (from, to, moved) => {
                return true;
            }).set('filterOk', (moved) => {
                return true;
            }).set("processAI", (list) => {//2026年12月10日 毕竟重塑技能，懒得细化AI策略了，这样够用了。
                /**@type {Card[]} */
                const cards = list[0][1];
                const phase = extGet.phaseInfo();
                if(phase.bool) {
                    const target = phase.player;
                    const isFriend = get.attitude(player, target) >= 2;
                    const sorted = cards.sort((a, b) => {
                        return isFriend ? get.value(b, target) - get.value(a, target) : get.value(a, target) - get.value(b, target);
                    });
                    return [sorted];
                } else {
                    const sorted = cards.sort((a, b) => get.value(a, player) - get.value(b, player));
                    return [sorted];
                }
            }).forResult();
            if (Moveresult.bool) {
                const cards = Moveresult.moved[0];
                event.result = {
                    bool: true,
                    cards: cards,
                };
            }
        },
        derivation: ["wateryinghun"],
        async content(event, trigger, player) {
            const cards = event.cards;
            await player.chooseCardsToPile(cards,'top');
            const targets = game.filterPlayer(target => get.info('wateryinghun').filterTarget(null, player, target));
            if (targets.length > 0) {
                const skillprompt = setColor("〖魂佑〗：是否选择一名其他角色对其发动〖英魂〗？");
                const chooseTarget = await player.chooseTarget(skillprompt, 1, (card, player, target) => {
                    return targets.includes(target);
                }).set('ai', (target) => {
                    const result = get.info('wateryinghun').effectResult(player);
                    if(result.bool && result.targets && result.targets.length) {
                        const values = result.targets.slice(0, 1);
                        if(values.includes(target)) return 1;
                        else return 0;
                    }
                    return 0;
                }).forResult();
                if (chooseTarget.bool && chooseTarget.targets && chooseTarget.targets.length > 0) {
                    await player.useSkill("wateryinghun", chooseTarget.targets);
                }
            }
            const bool = player.storage['waterhunyou'];
            if(!bool) {
                player.storage['waterhunyou'] = true;
            } else {
                player.storage['waterhunyou'] = false;
            }
        },
        ai:{
            threaten: 3,
        },
        "_priority":0,
    },
    wateryinghun:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 1,
        popup: false,
        filter:(event, player, name) => {
            return game.hasPlayer(target => get.info('wateryinghun').filterTarget(null, player, target));
        },
        filterTarget: function(card, player, target) {
            if(!player || !target) return false;
            if(player === target) return false;
            if(player.hp >= player.maxHp) return false;
            const bool = player.storage['waterhunyou'];
            let numx = Math.min(Math.abs(player.hp), 5);
            let numy = Math.min(extGet.damagedMagatama‌s(player), 5);
            if(bool) {
                numx = Math.min(extGet.damagedMagatama‌s(player), 5);
                numy = Math.min(Math.abs(player.hp), 5);
            }
            if(numx > 0) return extGet.cardsForm().length > 0;
            if(numy > 0) return target.getDiscardableCards(target, "he").length > 0;
            return false;
        },
        selectTarget:1,
        ai2:(target) => {
            const player = get.player();
            const result = get.info('wateryinghun').effectResult(player);
            if(result.bool && result.targets && result.targets.length) {
                const values = result.targets.slice(0, 1);
                if(values.includes(target)) return 1;
                else return 0;
            }
            return 0;
        },
        async content(event, trigger, player) {
            /**@type {Player}*/
            const target = event.target;
            const bool = player.storage['waterhunyou'];
            let numx = Math.min(Math.abs(player.hp), 5);
            let numy = Math.min(extGet.damagedMagatama‌s(player), 5);
            if(bool) {
                numx = Math.min(extGet.damagedMagatama‌s(player), 5);
                numy = Math.min(Math.abs(player.hp), 5);
            }
            const getDraw = Math.min(numx, extGet.cardsForm().length);
            const getDis = Math.min(numy, target.getDiscardableCards(target, "he").length);
            const fanyi = get.translation(target);
            const prompt = setColor("〖英魂〗：请选择一项：");
            const list = [
                setColor("〖选项一〗：令「"+fanyi+"」摸" + get.cnNumber(getDraw) + "张牌。"),
                setColor("〖选项二〗：令「"+fanyi+"」弃" + get.cnNumber(getDis) + "张牌。"),
                setColor("若该角色因此摸牌/弃牌后，区域内牌数多于七张，则其受到一点🔥/❄️伤害。"),
            ];
            const control1 = [list,"textbutton"];
            const control2 = [[],"tdnodes"];
            if(getDraw > 0) control2[0].push(`选项一`);
            if(getDis > 0) control2[0].push(`选项二`);
            if(!control2[0].length) return;
            const controls = [prompt, [control1, control2]];
            const chooseValueAI = () => {
                let buttons = [];
                const att = get.attitude(player, target);
                if(att >= 2) {
                    if(control2[0].includes(`选项一`)) {
                        const hs = target.countCards('he');
                        const endNum = hs + getDraw;
                        if (endNum <= 7) {
                            buttons = [`选项一`];
                        } else {
                            const tags = ["nofire","nodamage"];
                            if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player}))) {
                                buttons = [`选项一`];
                            } else if (target.getAliveBool(1,true)) {
                                buttons = [`选项一`];
                            }
                        }
                    }
                } else {
                    if(control2[0].includes(`选项二`)) {
                        buttons = [`选项二`];
                    } else if(control2[0].includes(`选项一`)) {
                        const hs = target.countCards('he');
                        const endNum = hs + getDraw;
                        if(endNum > 7 && !target.getAliveBool(1,true)) {
                            const tags = ["nofire","nodamage"];
                            if(!tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player}))) {
                                buttons = [`选项一`];
                            }
                        }
                    }
                }
                return buttons;
            };
            const chooseValue = chooseValueAI();
            const chooseButton = await player.chooseButton(controls,true).set('filterButton', (button) => {
                const link = button.link;
                return control2[0].includes(link);
            }).set('selectButton', 1).set('ai', (button) => {
                const link = button.link;
                if(chooseValue.includes(link)) return 1;
                else return 0;
            }).set('filterOk', () => {
                const selected = ui.selected.buttons;
                const selectedLinks = selected.map(button => button.link);
                return selectedLinks.length === 1 && selectedLinks.some(link => control2[0].includes(link));
            }).forResult();
            if(chooseButton.bool) {
                const link = chooseButton.links[0];
                const damage = async (target, nature = 'fire') => {
                    const hs = target.countCards('he');
                    if(hs > 7) await target.damage(1, 'nocard', player, nature);
                };
                if(link === `选项一` && getDraw > 0) {
                    await target.draw(getDraw);
                    await damage(target, 'fire');
                } else if(link === `选项二` && getDis > 0) {
                    const prompt = setColor('〖英魂〗：请弃置' + get.cnNumber(getDis) + '张手牌。');
                    await target.chooseToDiscard(prompt, 'he', getDis, true, (card) =>{
                        return target.getDiscardableCards(target, "he").includes(card);
                    }).set('ai', (card)=> {
                        const sorted = target.getDiscardableCards(target, "he").sort((a, b) => get.value(a,target) - get.value(b,target));
                        const chooseCards = sorted.slice(0, getDis);
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    });
                    await damage(target, 'ice');
                }
            }
        },
        /**@example get.info('wateryinghun').effectResult(game.me)*/
        effectResult:(player) => {
            const result = { bool: false, targets:[], effect: 0 };
            if(!player || get.itemtype(player) !== 'player') return result;
            /**@type {Player[]} */
            const targets = game.filterPlayer(target => get.info('wateryinghun').filterTarget(null, player, target));
            if(!targets.length) return result;
            const bool = player.storage['waterhunyou'];
            let numx = Math.min(Math.abs(player.hp), 5);
            let numy = Math.min(extGet.damagedMagatama‌s(player), 5);
            if(bool) {
                numx = Math.min(extGet.damagedMagatama‌s(player), 5);
                numy = Math.min(Math.abs(player.hp), 5);
            }
            const getDraw = () => Math.min(numx, extGet.cardsForm().length);
            const drawNum = getDraw();
            const getDis = (target) => Math.min(numy, target.getDiscardableCards(target, "he").length);
            const friends = targets.filter(target => get.attitude(player, target) >= 2);
            const enemies = targets.filter(target => !friends.includes(target));

            const best_fs = [], best_fNum = drawNum;
            for (const target of friends) {
                if(drawNum <= 0) break;
                const hs = target.countCards('he');
                const endNum = hs + drawNum;
                if (endNum <= 7) {
                    best_fs.push(target);
                } else {
                    const tags = ["nofire","nodamage"];
                    if(tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player}))) {
                        best_fs.push(target);
                    } else if (target.getAliveBool(1,true)) {
                        best_fs.push(target);
                    }
                }
            }
            let best_es = [], best_eNum = 0, damages = [];
            for (const target of enemies) {
                const disNum = getDis(target);
                if(disNum > 0 && disNum > best_eNum) {
                    best_es = [target];
                    best_eNum = disNum;
                } else if(disNum > 0 && disNum === best_eNum) {
                    best_es.push(target);
                } else if(disNum === 0 && drawNum > 0) {
                    const hs = target.countCards('he');
                    const endNum = hs + drawNum;
                    if(endNum > 7 && !target.getAliveBool(1,true)) {
                        const tags = ["nofire","nodamage"];
                        if(!tags.some(tag => target.hasSkillTag(tag, null, { player: target , target: player}))) {
                            damages.push(target);
                        }
                    }
                }
            }
            const sort = (a, b) => {
                const a_eff = a.countSkills('effect').length, b_eff = b.countSkills('effect').length;
                if(a_eff !== b_eff) return friends.includes(a) ? b_eff - a_eff : a_eff - b_eff;
                const a_hes = a.countCards('hes'), b_hes = b.countCards('hes');
                if(a_hes !== b_hes) return friends.includes(a) ? a_hes - b_hes : b_hes - a_hes;
                return a.hp - b.hp;
            };
            if(damages.length) {
                result.bool = true;
                result.targets = damages.sort(sort);
                result.effect = Math.max(2, best_eNum);
            } else {
                if(best_fNum >= best_eNum && best_fs.length) {
                    result.bool = true;
                    result.targets = best_fs.sort(sort);
                    result.effect = best_fNum;
                } else if(best_eNum > 0 && best_es.length) {
                    result.bool = true;
                    result.targets = best_es.sort(sort);
                    result.effect = best_eNum;
                }
            }
            return result;
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = (player && get.itemtype(player) === 'player') ? player : get.player();
                let order = 0;
                const result = get.info('wateryinghun').effectResult(NowPlayer);
                if(result.bool) order = 13
                return order;
            },
            threaten: 3.5,
            result:{
                player: function (player, target, card) {
                    const result = get.info('wateryinghun').effectResult(player);
                    if(result.bool && result.targets && result.targets.length) {
                        if(result.targets.includes(target)) return 1;
                        else return 0;
                    }
                    return 0;
                },
            },
        },
        "_priority":0,
    },
    //孙尚香
    watershuren:{
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 1,
        locked:false,
        filter:function(event, player) {
            return player.hasEnabledSlot() && extGet.cardsForm('cardPile', 3, true).length > 0;
        },
        async changeSkins(player){
            if(player.getSkinID() == 'water_sunshangxiang') {
                await player.changeSkins(1);
            } else if(player.getSkinID() == 'water_sunshangxiang1') {
                await player.changeSkins();
            }
        },
        async content(event, trigger, player) {
            if(!('watershuren' in player.storage)) player.storage.watershuren = 3;
            player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                delete player2.storage.watershuren;
                await player2.removeSkill(event2.name);
            });
            const { control } = await player.chooseToDisable({
                ai(event, player, list) {
                    const eCards = player.getCards("e");
                    const valueList = ['equip4', 'equip5', 'equip2', 'equip3', 'equip1'];
                    for(let i = 0; i < valueList.length; i++) {
                        const equip = valueList[i];
                        if(!list.includes(equip)) continue;
                        if(eCards.some(card => {
                            if(get.subtype(card) != equip) return false;
                            if(get.name(card,player) === 'zhuge') {
                                return player.getUseValueCards('sha').length > 1 ? false : true;
                            } else {
                                return true;
                            }
                        })) {
                            return equip;
                        }
                    }
                    return valueList.filter(i => list.includes(i))[0];
                },
            }).forResult();
            if(!control) return;
            const restore = player.hasHistory("lose", evt => {
                let num = 1,
                    list = ["loseToDiscardpile", "disableEquip", "chooseToDisable"];
                while (num < 3) {
                    const evtx = evt.getParent(num);
                    if (evtx?.name != list[num - 1] || evtx?.player != player) {
                        return false;
                    }
                    num++;
                }
                return evt.getParent(4) == event;
            });
            const cards = extGet.cardsForm('cardPile', 3, true);
            if(cards.length) {
                await player.showCards(cards, `${get.translation(player)}发动了〖淑任〗`, true).set("clearArena", false);
                const prompt1 = setColor("〖淑任〗：请选择要使用的牌。");
                const prompt2 = setColor("〖淑任〗：请选择要获得的牌。");
                const prompt3 = setColor("〖淑任〗：是否选择一名其他角色获得其中一张牌？");
                while(true) {
                    const unUseBool = cards.some(card => {
                        const bool1 = player.maxHp - player.hp <= 1 &&  player.canSaveCard(card, player) && get.name(card,player) === 'tao';
                        const bool2 = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"].includes(get.name(card,player));
                        return bool1 || bool2;
                    });
                    const useRresult = await player.chooseCardsToUse(cards, prompt1).set('ai',(card,player,targets,cards) => {
                        if(unUseBool) return false;
                        const sorted = cards.sort((a, b) => player.getUseValue(b, true, true) - player.getUseValue(a, true, true));
                        const valueCard = sorted[0];
                        if(player.getUseValue(valueCard, true, true) > 0) {
                            return card === valueCard;
                        } else {
                            return false;
                        }
                    }).set("useCard", async (event2, trigger2, player2, name2) => {
                        const card = trigger2.card;
                        if(get.type(card, null, player2) == 'basic' && player2.storage.watershuren > 0) {
                            player2.storage.watershuren --;
                            const name = get.name(card,player2);
                            const stat = player2.getStat("card");
                            if(stat[name] && typeof stat[name] == 'number') {
                                stat[name] --;
                                game.log(player2,'使用的', card, '不计入使用次数。')
                            }
                        }
                    }).forResult();
                    if(useRresult.bool) {
                        cards.removeArray(useRresult.cards);
                        if (game.getGlobalHistory("everything", evt => {
                            if (evt.name != "dying") return false;
                            if (!evt.source || evt.source != player) return false;
                            const findevt = evt.getParent(event.name);
                            if(!findevt || get.itemtype(findevt) !== 'event') return false;
                            return findevt == event;
                        }).length > 0) {
                            await player.tempDisSkills(event.name);
                        }
                        break;
                    } else {
                        const gainResult = await player.chooseCardButton(cards, prompt2).set("ai", button => {
                            return get.value(button.link, player);
                        }).forResult();
                        if (gainResult.bool) {
                            cards.removeArray(gainResult.links);
                            await player.gain(gainResult.links, "gain2");
                            break;
                        }
                    }
                }
                if(cards.length) {
                    const resultEd = await player.chooseTarget(prompt3, 1, (card, player, target) => {
                        return player != target;
                    }).set('ai', (target) => {
                        return getFriends(player).includes(target);
                    }).forResult();
                    if (resultEd.bool) {
                        const target = resultEd.targets[0];
                        player.line(target,'fire');
                        const gainResult2 = await target.chooseCardButton(cards, prompt2).set("ai", button => {
                            return get.value(button.link, target);
                        }).forResult();
                        if (gainResult2.bool && gainResult2.links?.length) {
                            await target.gain(gainResult2.links, "gain2");
                        }
                    }
                }
            }
            game.broadcastAll(ui.clear);
            if (restore) {
                if (player.getStat("skill")[event.name]) {
                    delete player.getStat("skill")[event.name];
                }
                await player.recover(1);
            }
            await get.info("watershuren").changeSkins(player);
        },
        ai: {
            order(item, player){
                /**@type {Player} */
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                if(!NowPlayer.hasEnabledSlot() || !extGet.cardsForm('cardPile', 3, true).length) return 0;
                const useBasic = NowPlayer.storage.watershuren ?? 3;
                const hasEquip = NowPlayer.getCards('hs').some(card => {
                    const type = get.type(card, null, NowPlayer);
                    if(type !== 'equip' || !NowPlayer.canEquip(card, true)) return false;
                    const subtype = get.subtype(card);
                    return subtype && NowPlayer.hasEmptySlot(subtype);
                });
                if(hasEquip) return 0;
                const eCards = NowPlayer.getCards("e");
                const values = [];
                const valueList = ['equip4', 'equip5', 'equip2', 'equip3', 'equip1'];
                for(let i = 0; i < valueList.length; i++) {
                    const equip = valueList[i];
                    if(!NowPlayer.hasEnabledSlot(equip)) continue;
                    if(eCards.some(card => {
                        if(get.subtype(card) != equip) return false;
                        if(get.name(card,NowPlayer) === 'zhuge') {
                            return NowPlayer.getUseValueCards('sha').length > 1 ? false : true;
                        } else {
                            return true;
                        }
                    })) {
                        values.push(equip);
                    }
                }
                if(values.length) {
                    return useBasic > 0 ? get.order({name: 'sha'}, NowPlayer) * 1.125 : 1;
                } else {
                    return 1;
                }
            },
            result: {
                player(player, target) {
                    return get.order('watershuren', player);
                },
            },
        },
        "_priority":Infinity,
    },
    watersaran:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            globalFrom:function(from, to, distance) {
                const num = Math.min(3, from.countDisabledSlot());
                return distance - num;
            },
        },
        trigger:{
			source: ["damageEnd"],
			player: ["damageEnd"],
        },
        locked:false,
		getIndex(event, player) {
			return event.num;
		},
        async cost(event, trigger, player) {
            let prompt;
            if(player.hasDisabledSlot()) {
                prompt = setColor("〖飒然〗：是否先恢复一个废弃装备栏？");
            } else if(extGet.specifyCards('equip', (card) => player.canEquip(card,true)).length) {
                prompt = setColor("〖飒然〗：是否要从牌堆或弃牌堆中随机使用一张装备牌？");
            }
            if(!prompt) return;
            event.result = await player.chooseBool(prompt).set("ai", () => true).forResult();
		},
        async content(event, trigger, player) {
            if(player.hasDisabledSlot()) {
                await player.chooseToEnable({ai(event, player, list) {
                    const valueList = ['equip4', 'equip5', 'equip2', 'equip3', 'equip1'].reverse();
                    for(let i = 0; i < valueList.length; i++) {
                        const equip = valueList[i];
                        if(player.hasDisabledSlot(equip)) {
                            return equip;
                        }
                    }
                    return list[0];
                }});
            }
            const equipCards = extGet.specifyCards('equip', (card) => player.canEquip(card,true));
            if(equipCards.length) {
                await player.chooseUseTarget(equipCards[0], true);
            }
            await get.info("watershuren").changeSkins(player);
        },
        ai: {
            effect: {
                target: function (card, player, target) {
                    if(!target.hasSkill('watershuren')) return;
                    if (get.tag(card, "damage") && get.tag(card, "damage") >= 1 && player && player === target) {
                        let damage = get.tag(card, "damage");
                        if(get.tag(card, "fireDamage")) {
                            const eCards = target.getCards("e").filter(card => {
                                const name = get.name(card, target);
                                return name === 'tengjia' || name === 'rewrite_tengjia';
                            });
                            damage = eCards.length ? damage * 2 : damage;
                        }
                        return target.getAliveBool(damage,true) ? [0, damage] : [damage, - damage];
                    }
                },
                player:function (card, player, target) {
                    if(!player.hasSkill('watershuren')) return;
                    if (get.tag(card, "damage") && get.tag(card, "damage") >= 1 && target && target === player) {
                        let damage = get.tag(card, "damage");
                        if(get.tag(card, "fireDamage")) {
                            const eCards = player.getCards("e").filter(card => {
                                const name = get.name(card, player);
                                return name === 'tengjia' || name === 'rewrite_tengjia';
                            });
                            damage = eCards.length ? damage * 2 : damage;
                        }
                        return player.getAliveBool(damage,true) ? [0, damage] : [damage, - damage];
                    }
                },
            },
        },
        group:["watersaran_draw"],
        subSkill:{
            draw:{
                audio:"watersaran",
                trigger:{
                    player: ["phaseEnd"],
                },
                forced:true,
                filter(event, player) {
                    return player.countDisabledSlot() > 0;
                },
                async content(event, trigger, player) {
                    const num = Math.min(3, player.countDisabledSlot());
                    await player.draw(num);
                },
            },
        },
        "_priority":Infinity,
    },
    //孙寒华
    waterhuiling:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            aiValue: function(player, card, num) {
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
                if(!tagCards.includes(card)) return num;
                const original = extGet.originalValue('wuxie', player);
                return Math.max(num, original);
            },
            aiUseful: function(player, card, num) {
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
                if(!tagCards.includes(card)) return num;
                const original = extGet.originalUseful('wuxie', player);
                return Math.max(num, original);
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = 0;
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        enable:["chooseToUse","chooseToRespond"],
        trigger:{
            global: ["phaseBegin"],
        },
        forced:true,
        disSkillAfter: (skill, player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
            game.deleteFakeCards(tagCards);
        },
        filter:(event, player, name) => {
            if(name && typeof name === 'string' && name === "phaseBegin") {
                /**@type {Player} */
                const target = event.player;
                const exCards = target.getExpansions('waterhuiling_tag');
                if(exCards.length > 0) return false;
                if(!(`waterhuiling` in player.storage) || typeof player.storage[`waterhuiling`] !== 'number') {
                    player.storage[`waterhuiling`] = 0;
                }
                const setSuits = ["spade", "heart", "club", "diamond"];
                const storage = player.storage[`waterhuiling`];
                const suit = setSuits[storage % 4];
                const cards = extGet.specifyCards(suit);
                return cards.length > 0;
            } else if(["chooseToUse","chooseToRespond"].includes(event.name)) {
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
                if(!tagCards.length) return false;
                const filter = event.filterCard;
                if(!filter || typeof filter !== "function") return false;
                const wuxie = get.autoViewAs({
                    name: "wuxie", 
                    nature: undefined, 
                    cards: [], 
                    isCard: true,
                    storage: { waterhuiling: true },
                    waterhuiling: true,
                }, "unsure");
                return filter(wuxie, player, event);
            } else return false;
        },
        filterCard: function (card, player, event) {
            event = event || _status.event;
            const filter = event._backup.filterCard;
            if(!filter || typeof filter !== "function") return false;
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
            if(!tagCards.length) return false;
            const wuxie = get.autoViewAs({
                name: "wuxie", 
                nature: undefined, 
                cards: [], 
                isCard: true,
                storage: { waterhuiling: true },
                waterhuiling: true,
            }, "unsure");
            return filter(wuxie, player, event) && tagCards.includes(card);
        },
        viewAsFilter:(player) => {
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
            return tagCards.length > 0;
        },
        viewAs: (cards, player) => {
            if(cards.length) {
                return { 
                    name: "wuxie", 
                    nature: undefined, 
                    cards: cards, 
                    isCard: true,
                    storage: { waterhuiling: true },
                    waterhuiling: true,
                };
            }
            return null;
        },
        check: (card) => {
            /**@type {Player} */
            const player = get.owner(card);
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
            const sortEd = tagCards.sort((a, b) => get.value(a, player) - get.value(b, player));
            let valueCards = [];
            for(const card of sortEd) {
                if(player.canSaveCard(card, player)) continue;
                valueCards.push(card);
                break;
            }
            return valueCards.includes(card) ? 1 : 0;
        },
        precontent: async function (event, trigger, player) {
            player.when("useCard").assign({ lastDo: true }).filter((event2, player2, name2) => {
                return event2.getParent() == event.getParent();
            }).step(async (event2, trigger2, player2) => {
                const name = get.name(trigger2.card);
                if(name === 'wuxie' && `waterhuiling` in trigger2.card && trigger2.card[`waterhuiling`] === true) {
                    game.log(player, '使用的', trigger2.card, "不可被响应。");
                    player2.line(game.players.filter(o => o !== player), 'green');
                    trigger2.directHit.addArray(game.players.concat(game.dead));
                }
            });
        },
        promptfunc: function (event, player) {
            return setColor(`是否要将一张「汇灵」牌当作${get.poptip('wuxie')}使用或打出，且以此法打出的无懈可击不可被响应？`);
        },
        hiddenCard: function (player, name) {
            if(name !== 'wuxie') return false;
            const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
            return tagCards.length > 0;
        },
        logTarget:(event, player, name)=>{
            if(name && typeof name === 'string' && name === "phaseBegin") {
                return [event.player];
            }
            return [];
        },
        line:`green`,
        async content(event, trigger, player) {
            const name = event.triggername;
            if(!name || typeof name !== 'string' || name !== "phaseBegin") return;
            const setSuits = ["spade", "heart", "club", "diamond"];
            const storage = player.storage[`waterhuiling`];
            const suit = setSuits[storage % 4];
            const cards = extGet.specifyCards(suit);
            if(cards.length) {
                await player.gain(cards, 'gain2')
                if(!trigger.player.hasSkill("waterhuiling_tag", null, null, false)) {
                    await trigger.player.addSkill("waterhuiling_tag");
                }
                await trigger.player.addToExpansion({ cards: cards, source: player, animate: "give", gaintag: ["waterhuiling_tag"] });
                player.storage[`waterhuiling`] ++;
                if(player.storage[`waterhuiling`] >= 4) player.storage[`waterhuiling`] = 0;
            }
        },
        group: ["waterhuiling_draw"],
        ai:{
            updateCards: (skill, event, player) => {
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
                const cards = get.info("waterhuiling_tag").getHuiLingCards();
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
                        player.directgains(newCards, null, "waterhuiling_tag");
                        const nowTagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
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
            },
            expose:0.2,
            order: 2,
            basic: {
                useful: [6,4,3],
                value: [6,4,3],
            },
            result: {
                player: 1,
            },
        },
        subSkill: {
            draw: {
                trigger: {
                    player: ["phaseDrawBegin2"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced: true,
                filter: function (event, player, name) {
                    return !event.numFixed && event.num !== 1;
                },
                async content(event, trigger, player) {
                    trigger.num = 1;
                },
                sub: true,
                sourceSkill: "waterhuiling",
                "_priority": Infinity,
            },
            tag: {
                mark: true,
                marktext: "<font color= #48D1CC>汇</font>",
                intro: {
                    content: "expansion",
                    markcount: "expansion",
                    name: "<font color= #48D1CC>汇灵</font>",
                },
                getHuiLingCards() {
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(Boolean);
                    return allPlayers.map(o => o.getExpansions("waterhuiling_tag")).flat();
                },
                async init(player, skill) {
                    player.markSkill(skill);
                },
                async onremove(player, skill) {
                    const cards = player.getExpansions(skill);
                    if (cards.length) player.loseToDiscardpile(cards);
                    player.unmarkSkill(skill);
                },
                trigger: {
                    global: ["die"],
                },
                forceDie: true,
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player) {
                    /**@type {Player[]} */
                    const allPlayers = game.players.filter(Boolean);
                    const hasHuilingSkills = allPlayers.filter(o => o.hasSkill("waterhuiling", null, null, false));
                    return !hasHuilingSkills.length || event.player === player;
                },
                async content(event, trigger, player) {
                    await player.removeSkill("waterhuiling_tag");
                },
                sub: true,
                sourceSkill: "waterhuiling",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    watertaji:{
        audio:"ext:银竹离火/audio/character/skill:4",
        mod: {
            aiOrder:function (player, card, num) {
                const setsuits = ['spade', 'heart', 'club', 'diamond'];
                const usedsuits = player.watertaji_usedsuits || [];
                const unusedsuits = setsuits.filter(suit => !usedsuits.includes(suit));
                if (!unusedsuits || unusedsuits.length === 0) return;
                const cards = player.getCards('h');
                if (!cards || cards.length === 0) return;
                if (!cards.includes(card)) return num;
                for (let suit of unusedsuits) {
                    const canRecasts = player.getCards('h').filter(card => get.suit(card) === suit && player.canRecast(card));
                    if (canRecasts.length <= 1) {
                        if (get.suit(card) === suit) return num;
                    } else {
                        const shouyi = Math.min(canRecasts.length, unusedsuits.length);
                        if (get.suit(card) === suit) return num * (shouyi + 1);
                    }
                }
            },
        },
        mark: true,
        marktext: "<font color= #EE9A00>踏寂</font>",
        intro: {
            name:"<font color= #EE9A00>踏寂</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                let result = "已使用的花色：";
                const usedsuits = player.watertaji_usedsuits || [];
                if (usedsuits.length > 0) {
                    result += usedsuits.map(suit => get.translation(suit)).join('、');
                } else {
                    result += "无";
                }
                dialog.addText(result);
            },
            markcount:function(storage, player) {
                const usedsuits = player.watertaji_usedsuits || [];
                let num = 0;
                if (usedsuits.length > 0) {
                    num = usedsuits.length;
                }
                return num;
            },
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
            global: ["phaseEnd"],
        },
        locked:false,
        changeGroup:['wu','shen'],
        categories(skill, player) {
            const changeGroup = lib.skill[skill].changeGroup;
            if(Array.isArray(changeGroup) && changeGroup.length === 2) {
                return ['势力转换技'];
            } else {
                return [];
            }
        },
        async init (player, skill) {
            if (!player.watertaji_usedsuits) player.watertaji_usedsuits = [];
            await game.changeGroupSkill(player, skill);
        },
        async onremove(player, skill) {
            await game.removeGroupSkill(player, skill);
        },
        changeSkins: function (player, id) {
            const names = ["water_sunhanhua", "water_sunhanhua1", "water_sunhanhua2", "water_sunhanhua3"];
            if (!game.getExtensionConfig('银竹离火', "TAFset_skinschange")) return;
            const skinsID = player.checkSkins();
            if (!names.includes(skinsID)) return;
            if (id === 0) player.changeSkins(0);
            else if (id === 1) player.changeSkins(1);
            else if (id === 2) player.changeSkins(2);
            else if (id === 3) player.changeSkins(3);
        },
        filter:function (event, player, name) {
            if(name == "phaseEnd") {
                return player.watertaji_usedsuits && player.watertaji_usedsuits.length > 3;
            } else {
                const setsuits = ['spade', 'heart', 'club', 'diamond'];
                const cardsuit = get.suit(event.card);
                if (!cardsuit || !setsuits.includes(cardsuit)) return false;
                const usedsuits = player.watertaji_usedsuits || [];
                if (usedsuits.includes(cardsuit)) return false;
                return true;
            }
        },
        async cost(event, trigger, player) {
            const time = event.triggername;
            const map = { bool:false, targets:[], choice: 0 };
            if (time == "phaseEnd") {
                map.bool = true;
                map.choice = 0;
                map.targets = [player];
            } else { 
                if (!player.watertaji_usedsuits) player.watertaji_usedsuits = [];
                const suit = get.suit(trigger.card);
                const usedsuits = player.watertaji_usedsuits || [];
                const setsuits = ['spade', 'heart', 'club', 'diamond'];
                const step1 = async function () { 
                    if (trigger.targets && trigger.targets.length == 1 && !trigger.targets[0].isLinked()) {
                        await trigger.targets[0].link(true);
                    }
                };
                const step2 = async function () {
                    const canRecasts = player.getCards('h').filter(card => get.suit(card) === suit && player.canRecast(card));
                    if (canRecasts && canRecasts.length > 0) {
                        const unusedsuits = setsuits.filter(suit => !usedsuits.includes(suit));
                        const recastnum = Math.min(canRecasts.length, unusedsuits.length);
                        if (recastnum > 0) {
                            const recastcards = canRecasts.slice().sort(() => 0.5 - Math.random()).slice(0, recastnum);
                            await player.recast(recastcards);
                        }
                    }
                };
                await step1();
                await step2();
                const step3 = async function () {
                    if (!player.watertaji_usedsuits.includes(suit)) player.watertaji_usedsuits.push(suit);
                    player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                        return true;
                    }).step(async (event2, trigger2, player2) => {
                        player2.watertaji_usedsuits = [];
                        const changeSkins = get.info('watertaji').changeSkins;
                        const skinsID = player2.checkSkins();
                        if (skinsID !== "water_sunhanhua" && player.name === "water_sunhanhua") changeSkins(player, 0);
                        if(player2.hasSkill("watertaji",null,null,false)) player2.markSkill("watertaji");
                        await player2.removeSkill(event2.name);
                    });
                    const choice = player.watertaji_usedsuits.length;
                    if (choice === 1) {
                        const result = await player.chooseBool(setColor("〖踏寂〗：是否摸一张牌？")).set('ai', function(bool) {
                            return true;
                        }).forResult();
                        if (result.bool) {
                            map.bool = true;
                            map.choice = 1;
                            map.targets = [player];
                        }
                    } else {
                        let prompt = "〖踏寂〗：", choosenum = 1;
                        switch(choice) {
                            case 2:
                                prompt += "是否令一名角色弃置一张牌？";
                                choosenum = 1;
                                break;
                            case 3:
                                prompt += "是否令至多两名角色各摸一张牌？";
                                choosenum = 2;
                                break;
                            case 4:
                                prompt += "是否选择至多三名角色视为对其使用一张「万箭齐发」？";
                                choosenum = 3;
                                break;
                            default:
                                return;
                        }
                        const result = await player.chooseTarget(setColor(prompt), [1, choosenum], (card, player, target) => {
                            switch(choice) {
                                case 2: return target.countCards('he') > 0;
                                case 3: return game.players.filter(Boolean).length > 0;
                                case 4:
                                    const targets = game.players.filter(Boolean);
                                    const useWanJian = targets.filter(target => player.canUse("wanjian", target ,false ,false));
                                    return useWanJian.length > 0;
                                default: return false;
                            }
                        }).set('ai', (target) => {
                            switch(choice) {
                                case 2: return get.attitude(player, target) < 2;
                                case 3: return get.attitude(player, target) >= 2;
                                case 4:
                                    const targets = game.players.filter(Boolean);
                                    const useWanJian = targets.filter(target => player.canUse("wanjian", target ,false ,false));
                                    const getUseValue = [];
                                    for (const t of useWanJian) {
                                        const Vcard = { name: "wanjian", nature: '', isCard: true };
                                        const effect = get.effect(t, Vcard, player, player);
                                        if (effect && effect > 0) getUseValue.push(t);
                                    }
                                    const chooseTargets = getUseValue.sort((a, b) => {
                                        if (a.countCards('h') != b.countCards('h')) return a.countCards('h') - b.countCards('h');
                                        return a.hp - b.hp;
                                    }).slice(0, 3);
                                    if (chooseTargets.includes(target)) return 1;
                                    else return 0;
                                default: return false;
                            }
                        }).forResult();
                        if (result.bool) {
                            map.bool = true;
                            map.choice = choice;
                            map.targets = result.targets;
                        }
                    }
                };
                await step3();
            }
            if (map.bool) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const time = event.triggername;
            const changeSkins = get.info('watertaji').changeSkins;
            const {bool, choice, targets} = event.cost_data;
            if(!bool) return;
            if (time == "phaseEnd") {
                if (player.group !== 'wu') player.changeGroup("wu");
                await player.loseHp();
                await player.draw();
            } else {
                switch(choice) {
                    case 1:
                        await player.draw();
                        break;
                    case 2:
                        changeSkins(player, 1);
                        await targets[0].chooseToDiscard('he', true);
                        break;
                    case 3:
                        changeSkins(player, 2);
                        for (let target of targets) {
                            await target.draw();
                        }
                        break;
                    case 4:
                        changeSkins(player, 3);
                        if (player.group !== 'shen') player.changeGroup("shen");
                        await player.recover();
                        await player.chooseToDiscard(1, 'he', true);
                        await player.useCard({ name: "wanjian" }, targets, false);
                        if(player.hasSkill('waterqinghuang',null,null,false)) {
                            player.removeDisSkills('waterqinghuang');
                        }
                        break;
                }
            }
        },
        ai:{
            expose:0.3,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten:3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noe": return true;
                    case "reverseEquip": return true;
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
            effect: {
                player:function (card, player, target) {
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    const setsuits = ['spade', 'heart', 'club', 'diamond'];
                    const usedsuits = player.watertaji_usedsuits || [];
                    const unusedsuits = setsuits.filter(suit => !usedsuits.includes(suit));
                    if (!unusedsuits || unusedsuits.length === 0) return;
                    const cards = player.getCards('h');
                    if (!cards || cards.length === 0) return;
                    for (let suit of unusedsuits) {
                        const canRecasts = player.getCards('h').filter(card => get.suit(card) === suit && player.canRecast(card));
                        if (canRecasts.length <= 1) {
                            if (get.suit(card) === suit) return [1, 0];
                        } else {
                            if (get.suit(card) === suit) {
                                let shouyi = Math.min(canRecasts.length, unusedsuits.length) + 0.5;
                                return [1, shouyi];
                            }
                        }
                    }
                },
            },
        },
        "_priority":0,
    },
    waterqinghuang:{
        audio:"ext:银竹离火/audio/character/skill:4",
        trigger:{
            player:"damageBefore",
        },
        locked:false,
        forced:true,
        async init(player) {
            if (!player.waterqinghuang_suits) player.waterqinghuang_suits = [];
        },
        filter:function (event, player, name) {
            if (!event.card) return false;
            if (!event.cards || event.cards.length === 0) return false;
            if (!event.num || event.num <= 0) return false;
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const getsuits = [], SCards = [];
            for(const card of event.cards) {
                if(get.itemtype(card) === "card") {
                    const suit = get.suit(card);
                    if(suit && setsuits.includes(suit)) {
                        SCards.push(card);
                        if(getsuits.includes(suit)) continue;
                        getsuits.push(suit);
                    }
                }
            }
            const unINgetsuits = setsuits.filter(suit => !getsuits.includes(suit));
            if(SCards.length === 0 || unINgetsuits.length === 0) return false;
            /**@type {Array<Card>}*/
            const allPileCards = player.getCardsform_new();
            for (const card of allPileCards) {
                const suit = get.suit(card);
                if (suit && unINgetsuits.includes(suit)) return true;
            }
            return false;
        },
        async content(event, trigger, player) {
            const { cards } = trigger;
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const getsuits = [], SCards = [];
            for(const card of cards) {
                if(get.itemtype(card) === "card") {
                    const suit = get.suit(card);
                    if(suit && setsuits.includes(suit)) {
                        if(getsuits.includes(suit)) continue;
                        getsuits.push(suit);
                    }
                }
            }
            const unINgetsuits = setsuits.filter(suit => !getsuits.includes(suit));
            /**@type {Array<Card>}*/
            const allPileCards = player.getCardsform_new();
            const gainCards = [], selectedSuits = new Set();
            for (const card of allPileCards) {
                const suit = get.suit(card);
                if (suit && unINgetsuits.includes(suit) && !selectedSuits.has(suit)) {
                    gainCards.push(card);
                    selectedSuits.add(suit);
                }
                if (gainCards.length >= unINgetsuits.length) break;
            }
            if (gainCards.length > 0) {
                await player.gain(gainCards, "gain2");
                const result = await player.judge((card) => {
                    const suitValues = { 'spade': 10, 'heart': -5, 'club': 1, 'diamond': -3 };
                    return suitValues[get.suit(card)];
                }).forResult();
                const card = result.card;
                if (card) {
                    const suit = get.suit(card);
                    if(suit && setsuits.includes(suit)) {
                        if (!player.waterqinghuang_suits) player.waterqinghuang_suits = [];
                        if (!player.waterqinghuang_suits.includes(suit)) player.waterqinghuang_suits.push(suit);
                        if (!player.hasSkill('waterqinghuang_suits',null,null,false)) player.addTempSkill('waterqinghuang_suits', { global: 'roundStart' });
                        if (suit !== 'spade') player.tempDisSkills('waterqinghuang', { global: 'roundStart' });
                    }
                }
            }
        },
        ai:{
            maixie:true,
            maixie_hp:true,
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
                    if (get.tag(card, "damage")) {
                        if (!target.hasFriend()) return;
                        if (player.hasSkillTag("jueqing", false, target)) return [1, -2];
                        if(card && card.cards && card.cards.length > 0) {
                            const setsuits = ['spade', 'heart', 'club', 'diamond'];
                            const getsuits = [], SCards = [];
                            for(const c of card.cards) {
                                if(get.itemtype(c) === "card") {
                                    const suit = get.suit(c);
                                    if(suit && setsuits.includes(suit)) {
                                        SCards.push(c);
                                        if(getsuits.includes(suit)) continue;
                                        getsuits.push(suit);
                                    }
                                }
                            }
                            const unINgetsuits = setsuits.filter(suit => !getsuits.includes(suit));
                            if(target.getAliveBool()) return [1, unINgetsuits.length];
                            return [1,-2];
                        }
                    }
                },
            },
        },
        subSkill:{
            suits:{
                mark:true,
                marktext:"<font color= #48D1CC>荒</font>",
                async init(player, skill) {
                    if (!player.waterqinghuang_suits) player.waterqinghuang_suits = [];
                    player.markSkill(skill);
                },
                async onremove(player, skill) {
                    player.waterqinghuang_suits = [];
                    player.unmarkSkill(skill);
                },
                intro: {
                    name:"<font color= #48D1CC>清荒</font>",
                    onunmark: true,
                    mark:function(dialog, storage, player) {
                        let result1 = "视为桃的花色为：", result2 = "视为酒的花色为：";
                        /**@type {Array<string>}*/
                        const marksuits = player.waterqinghuang_suits || [];
                        if (marksuits.length > 0) {
                            const tao = marksuits.filter(suit => suit === 'spade');
                            const jiu = marksuits.filter(suit => suit !== 'spade');
                            result1 += tao.length > 0 ? tao.map(suit => get.translation(suit)).join('、')  + "。" : "无。";
                            result2 += jiu.length > 0 ? jiu.map(suit => get.translation(suit)).join('、')  + "。" : "无。";
                        }
                        const result = result1 +"<br>"+ result2;
                        dialog.addText(result);
                    },
                    markcount:function(storage, player) {
                        const marksuits = player.waterqinghuang_suits || [];
                        return marksuits.length;
                    },
                },
                mod:{
                    cardname:function (card, player, name) {
                        const marksuits = player.waterqinghuang_suits || [];
                        if (!marksuits || marksuits.length === 0) return;
                        for (const suit of marksuits) {
                            if (suit === 'spade') {
                                if(get.suit(card) === suit) return "tao";
                            } else {
                                if(get.suit(card) === suit) return "jiu";
                            }
                        }
                    },
                },
                trigger:{
                    global:"roundStart",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter:function (event, player, name) {
                    return true;
                },
                async content(event, trigger, player) {
                    player.removeSkill('waterqinghuang_suits');
                },
                sub:true,
                sourceSkill:"waterqinghuang",
            },
        },
        "_priority":Infinity,
    },
};