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
        mark:true,
        marktext:"<font color= #48D1CC>军略</font>",
        intro:{
            name:"<font color= #48D1CC>军略</font>",
            onunmark: true,
            content: function (storage, player) {
                const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                return `当前循环节：${suits_cycle.map(suit => get.translation(suit))}`;
            },
            markcount:function(storage, player) {
                const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                return `${suits_cycle.map(suit => get.translation(suit))}`;
            },
        },
        init: async function (player, skill) {
            const keys = [`waterjunlve`, `waterjunlve_used`];
            for(const item of keys) {
                if(!(item in player.storage) || typeof player.storage[item] !== "number") player.storage[item] = 0;
            }
            player.markSkill(skill);
        },
        onremove: async function (player, skill) {
            player.unmarkSkill(skill);
            const keys = [`waterjunlve`, `waterjunlve_used`];
            for(const item of keys) delete player.storage[item];
        },
        mod: {
            aiValue:(player, card, num) => {
                const cards = player.getCards("h");
                if(!cards.includes(card)) return num;
                if(player.isDamaged() && player.canSaveCard(card, player)) return num;//若已受伤，对可救援的牌不做修正
                /**@type {string[]} */
                const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                const suit = get.suit(card, player);
                if(!suits_cycle.includes(suit)) return num;//不是当前循环节的牌，不做修正
                if(player.isPhaseUsing() && card.hasGaintag("waterjunlve_tag") && player.hasValueTarget(card)) return num;
                const lowMap = {};
                for(const suit of suits_cycle) {
                    const hasNum = player.countCards('h', { suit: suit });
                    if(hasNum > 0) lowMap[suit] = hasNum;
                }
                const lowList = Object.keys(lowMap);
                if(!lowList.length || !lowList.includes(suit)) return num;
                const sorted = lowList.sort((a, b) => lowMap[b] - lowMap[a]);
                const valueList = player.getCards("he").map(card => extGet.originalValue(card, player));
                const min = Math.min(...valueList);
                const suitIndex = sorted.indexOf(suit);
                return min * (suitIndex + 1) / sorted.length;
            },
            aiUseful:(player, card, num) => {
                const cards = player.getCards("h");
                if(!cards.includes(card)) return num;
                if(player.isDamaged() && player.canSaveCard(card, player)) return num;//若已受伤，对可救援的牌不做修正
                /**@type {string[]} */
                const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                const suit = get.suit(card, player);
                if(!suits_cycle.includes(suit)) return num;//不是当前循环节的牌，不做修正
                if(player.isPhaseUsing() && card.hasGaintag("waterjunlve_tag") && player.hasValueTarget(card)) return num;
                const lowMap = {};
                for(const suit of suits_cycle) {
                    const hasNum = player.countCards('h', { suit: suit });
                    if(hasNum > 0) lowMap[suit] = hasNum;
                }
                const lowList = Object.keys(lowMap);
                if(!lowList.length || !lowList.includes(suit)) return num;
                const sorted = lowList.sort((a, b) => lowMap[b] - lowMap[a]);
                const usefulList = player.getCards("h").map(card => extGet.originalUseful(card, player));
                const min = Math.min(...usefulList);
                const suitIndex = sorted.indexOf(suit);
                return min * (suitIndex + 1) / sorted.length;
            },
            aiOrder:(player, card, num) => {
                const cards = player.getCards("h");
                if(!cards.includes(card)) return num;
                /**@type {string[]} */
                const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                const suit = get.suit(card, player);
                if(!suits_cycle.includes(suit)) return num;//不是当前循环节的牌，不做修正
                const useMap = {};
                for(const suit of suits_cycle) {
                    const hasNum = player.countCards('h', { suit: suit });
                    if(hasNum > 0) useMap[suit] = hasNum;
                }
                const useList = Object.keys(useMap);
                if(!useList.length || !useList.includes(suit)) return num;
                const sorted = useList.sort((a, b) => useMap[a] - useMap[b]);
                const orderList = player.getCards("hs").map(card => extGet.originalOrder(card, player));
                const max = Math.max(...orderList);
                const suitIndex = sorted.indexOf(suit);
                if(player.hasSkill(`watercuike`)) {
                    let add = 0;
                    if(card.hasGaintag("waterjunlve_tag")) {
                        const usedSuits = player.storage[`watercuike`] || [];
                        if(usedSuits.includes(suit)) add = 1;
                        else add = 2;
                    }
                    return max + (sorted.length - suitIndex) / sorted.length + add;
                } else {
                    return max +  (sorted.length - suitIndex) / sorted.length;
                }
            },
        },
        trigger:{
            player:["loseAfter"],
            global:["equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        forced:true,
        getJunlveCycle:(player) => {
            const setSuits = [['spade', 'heart'],['heart', 'club'],['club', 'diamond'], ['diamond', 'spade']];
            let index = 0;
            if(player && get.itemtype(player) == "player") {
                const item = `waterjunlve`;
                if(!(item in player.storage) || typeof player.storage[item] != "number") player.storage[item] = 0;
                index = player.storage[item] % setSuits.length;
            }
            return setSuits[index];
        },
        filter:(event, player) => {
            /**@type {string[]} */
            const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
            return suits_cycle.some(suit => player.countCards('h', { suit: suit }) === 0 && extGet.specifyCards(suit).length > 0);
        },
        async content(event, trigger, player) {
            /**@type {string[]} */
            const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
            const gainCards = [];
            for(const suit of suits_cycle) {
                if(player.countCards('h', { suit: suit }) === 0) {
                    const cards = extGet.specifyCards(suit);
                    if(cards.length > 0) {
                        gainCards.push(...cards);
                    }
                }
            }
            if(gainCards.length > 0) {
                await player.gain(gainCards, 'gain2');
                player.addGaintag(gainCards, "waterjunlve_tag");
                const keys = [`waterjunlve`, `waterjunlve_used`];
                for(const item of keys) {
                    if(!(item in player.storage) || typeof player.storage[item] !== "number") player.storage[item] = 0;
                }
                player.storage[`waterjunlve_used`]++;
                if(player.storage[`waterjunlve_used`] % 2 == 0) {
                    player.storage[`waterjunlve`]++;
                    if(player.storage[`waterjunlve`] % 2 == 1) {
                        await player.changeSkins(1);
                    } else {
                        await player.changeSkins(0);
                    }
                }
                for(const item of keys) {
                    if(player.storage[item] >= 4) player.storage[item] = 0;
                }
            }
        },
        ai:{
            noh: true,
            noe: true,
            reverseEquip:true,
            unequip_ai: true,
            threaten: 1.5,
            //disPhase: (skill, player) => "phaseDraw",
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "noh": 
                    case "noe": 
                    case "reverseEquip": 
                    case "unequip_ai":
                        return player.countCards('h') <= 2;
                    default: 
                        return false;
                }
            },
            effect: {
                player: (card, player, target) => {
                    if(!extGame.checkIsScard(card)) return;
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    if (get.type(card) == "delay" && get.attitude(player, target) >= 2) return;
                    const sCard = card.cards[0];
                    /**@type {string[]} */
                    const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                    const suit = get.suit(sCard, player);
                    if(!suits_cycle.includes(suit)) return;
                    const useMap = {};
                    for(const suit of suits_cycle) {
                        const hasNum = player.countCards('h', { suit: suit });
                        if(hasNum > 0) useMap[suit] = hasNum;
                    }
                    const useList = Object.keys(useMap);
                    if(!useList.length || !useList.includes(suit)) return;
                    const sorted = useList.sort((a, b) => useMap[a] - useMap[b]);
                    const suitIndex = sorted.indexOf(suit);
                    if(player.hasSkill(`watercuike`)) {
                        let add = 0;
                        if(sCard.hasGaintag("waterjunlve_tag")) {
                            const usedSuits = player.storage[`watercuike`] || [];
                            if(usedSuits.includes(suit)) add = 1;
                            else add = 2;
                        }
                        return [1, 0.5 + (sorted.length - suitIndex) / sorted.length + add];
                    } else {
                        return [1, 0.5 + (sorted.length - suitIndex) / sorted.length];
                    }
                },
            },
        },
        "_priority":0,
    },
    watercuike:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #EE9A00>摧克</font>",
        intro: {
            name:"<font color= #EE9A00>摧克</font>",
            onunmark: true,
            content:(storage = [], player) => {
                const usedSuits = player.storage[`watercuike`] || [];
                return `已记录的花色：${usedSuits.map(suit => get.translation(suit)).join('、')}`;
            },
            markcount:function(storage, player) {
                const usedSuits = player.storage[`watercuike`] || [];
                if(usedSuits.length >= 4) return usedSuits.length;
                return `${usedSuits.map(suit => get.translation(suit))}`;
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = [];
            player.markSkill(skill);
        },
        onremove: async function (player, skill) {
            player.unmarkSkill(skill);
            delete player.storage[skill];
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        filter:(event, player) => {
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
                let number = get.number(card, player);
                if(typeof number !== "number") number = 0;
                const suit = get.suit(card, player);
                if (number % 2 === 1) {
                    const targets = game.filterPlayer(o => o.isIn());
                    if(!targets || targets.length === 0) continue;
                    const prompt = setColor("〖摧克〗：是否要横置一名角色，令其弃一张") + get.translation(suit) + "牌？";
                    const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', (target) => {
                        const enemies = getEnemies(player, targets).filter(target => {
                            const es = target.getDiscardableCards(target,"e", (card) => get.suit(card, target) === suit);
                            if(es.length) return true;
                            return target.hasKnownCards(player, (card) => {
                                return get.suit(card, target) == suit && target.getDiscardableCards(target,"h").includes(card)
                            });
                        }).slice(0, 1);
                        if (enemies.includes(target)) return 1;
                        if(player.hasSkill(`waterjunlve`) && targets.includes(player)) {
                            /**@type {string[]} */
                            const suits_cycle = get.info(`waterjunlve`).getJunlveCycle(player);
                            const bool = suits_cycle.some(suit => {
                                const cards = player.getDiscardableCards(player,"h", (card) => {
                                    if(get.suit(card, player) !== suit) return false;
                                    if(player.isDamaged() && player.canSaveCard(card, player)) return false;
                                    return true;
                                });
                                return cards.length === 1;
                            });
                            if(bool) return target === player ? 1 : 0;
                        }
                        return get.attitude(player, target) < 2;
                    }).forResult();
                    if (result.bool) {
                        map[id].type = "奇数";
                        map[id].suit = suit;
                        map[id].targets.push(result.targets[0]);
                    }
                } else {
                    const prompt = setColor("〖摧克〗：是否要重铸一张非") + get.translation(suit) + "牌，然后弃一张牌？";
                    const cards = player.getCards("he").filter(card => player.canRecast(card) && get.suit(card) !== suit && !chooseedCards.includes(card));
                    if (!cards || cards.length === 0) continue;
                    const result = await player.chooseCard(prompt, 'he', 1, (card) => {
                        return cards.includes(card);
                    }).set('ai', (card) => {
                        const values = [];
                        const sortedCards = cards.sort((a,b) => get.value(a,player) - get.value(b,player));
                        for(const card of sortedCards) {
                            if(player.canSaveCard(card, player)) continue;
                            values.push(card);
                            break;
                        }
                        return values.includes(card) ? 1 : 0;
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
        line: 'green',
        async content(event, trigger, player) {
            /** @param {string} type @param {string} suit @param {Array<Card>} cards @param {Array<Player>} targets */
            const watercuike = async (type, suit, cards, targets) => {
                const types = ['奇数', '偶数'];
                if (!types.includes(type)) return;
                const target = targets[0];
                switch(type) {
                    case '奇数':
                        target.link(true);
                        const canDisCards = target.getDiscardableCards(target,"he", (card) => get.suit(card, target) === suit);
                        if (canDisCards.length === 0) break;
                        const prompt = setColor("〖摧克〗：请弃一张") + get.translation(suit) + "牌。";
                        await target.chooseToDiscard(prompt, 'he', 1, true, (card) => get.suit(card, target) === suit);
                        break;
                    case '偶数':
                        if(!cards || cards.length === 0) break;
                        await player.recast(cards);
                        const canDisCards2 = player.getDiscardableCards(player,"he", (card) => !card.hasGaintag('watercuike'));
                        if (canDisCards2.length === 0) break;
                        await player.chooseToDiscard('he', 1, true, (card) => {
                            return canDisCards2.includes(card);
                        }).set('ai', (card) => {
                            const sorted = canDisCards2.sort((a, b) => get.value(a,player) - get.value(b,player));
                            const canSaves = sorted.filter(card => player.canSaveCard(card, player));
                            const other = sorted.filter(card => !canSaves.includes(card));
                            const values = other.concat(canSaves).slice(0, 1);
                            return values.includes(card) ? 1 : 0;
                        });
                        break;
                    default:
                        break;
                };
                if(!(`watercuike` in player.storage) || !Array.isArray(player.storage[`watercuike`])) player.storage[`watercuike`] = [];
                if(!player.storage[`watercuike`].includes(suit)) player.storage[`watercuike`].push(suit);
                player.markSkill(`watercuike`);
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
        },
        "_priority":0,
    },
    waterzhanhuo:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        intro:{
            name:"<font color= #48D1CC>绽火</font>",
            onunmark: true,
            content:function(storage, player) {
                const bool = player.storage[`waterzhanhuo`];
                let yang = "阳，选择一名其他角色，对其造成一点🔥伤害。";
                let yin = `阴，选择至多两名其他角色，目标角色随机${get.poptip('waterzhanhuo_dis')}至多两张牌。`;
                return !bool? yang : yin;
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = false;
        },
        onremove: async function (player, skill) {
            player.unmarkSkill(skill);
            delete player.storage[skill];
        },
        enable: "phaseUse",
        zhuanhuanji:(player, skill) => {
            player.storage[skill] = !player.storage[skill];
        },
        locked:false,
        filter:(event, player) => {
            const usedSuits = player.storage[`watercuike`] || [];
            return usedSuits.length >= 4 && game.hasPlayer(o => get.info(`waterzhanhuo`).filterTarget(null, player, o));
        },
        filterTarget:(card, player, target) => {
            if(player === target || !target.isIn()) return false;
            const bool = player.storage[`waterzhanhuo`];
            if(!bool) return true;
            const canDisCards = target.getDiscardableCards(player,"he");
            return canDisCards.length > 0;
        },
        selectTarget:() => {
            const player = get.player();
            const bool = player.storage[`waterzhanhuo`];
            if(bool) return [1, 1];
            return [1, 2];
        },
        prompt:(event, player)=>{
            const bool = player.storage[`waterzhanhuo`];
            if(!bool) {
                return setColor("〖绽火〗：是否要选择一名其他角色，对其造成一点🔥伤害。");
            } else {
                const targets = game.filterPlayer(o => get.info(`waterzhanhuo`).filterTarget(null, player, o));
                let num = Math.min(2, targets.length);
                return setColor(`〖绽火〗：是否要选择至多${get.cnNumber(num)}名其他角色，目标角色随机${get.poptip('waterzhanhuo_dis')}至多两张牌。`);
            }
        },
        multitarget: true,
        multiline: true,
        line:`green`,
        async content(event, trigger, player) {
            const bool = player.storage[`waterzhanhuo`];
            if(!bool) {
                const target = event.targets[0];
                await target.damage(1, 'fire', "nocard", player);
            } else {
                for (const target of event.targets.sortBySeat()) {
                    const es = target.getDiscardableCards(player,"e");
                    const hs = target.getDiscardableCards(player,"h");
                    const sorte_es = extFunction.fyShuffle(es);
                    const sorte_hs = extFunction.fyShuffle(hs);
                    const toDisCards = sorte_es.concat(sorte_hs).slice(0, 2);
                    if(toDisCards.length > 0) {
                        await target.discard(toDisCards, player);
                    }
                }
            }
            player.changeZhuanhuanji(`waterzhanhuo`);
            player.storage[`watercuike`] = [];
            if(player.hasSkill(`watercuike`,null,null,false)) {
                player.markSkill(`watercuike`);
            }
        },
        ai:{
            expose:0.5,
            order:100,
            result:{
                player:(player, target)=>{
                    const bool = player.storage[`waterzhanhuo`];
                    if(!bool) {
                        return get.damageEffect(target, player, player, "fire");
                    } else {
                        return - get.attitude(player, target);
                    }
                },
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
                        player.logSkill(skill);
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
                    const useRresult = await player.chooseCardsToUse(cards, prompt1).set('ai', (card, player, targets, cards) => {
                        const unUseBool = cards.some(card => {
                            const bool1 = player.hp <= player.getSmaxHpFraction(3) &&  player.canSaveCard(card, player) && get.name(card,player) === 'tao';
                            const bool2 = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"].includes(get.name(card,player));
                            return bool1 || bool2;
                        });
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
                    game.log(player, `重置了`, '#g【淑任】','的使用次数。')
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
            const emptySlots = Array.from({ length: 5 }, (_, i) => i + 1).filter((i) => player.hasEmptySlot(i)).map((i) => `equip${i}`);
            if(emptySlots.length) {
                const sortEd = extFunction.fyShuffle(emptySlots);
                for(const slot of sortEd) {
                    const cards = extGet.specifyCards(slot, (card) => player.canEquip(card,true) && player.hasUseTarget(card));
                    if(cards.length) {
                        await player.chooseUseTarget(cards[0], true);
                        break;
                    }
                }
            }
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
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #EE9A00>踏寂</font>",
        intro: {
            name:"<font color= #EE9A00>踏寂</font>",
            onunmark: true,
            content:(storage = [], player) => {
                const usedSuits = player.storage[`watertaji`] || [];
                return `已记录的花色：${usedSuits.map(suit => get.translation(suit)).join('、')}。`;
            },
            markcount:function(storage, player) {
                const usedSuits = player.storage[`watertaji`] || [];
                if(usedSuits.length >= 4) return usedSuits.length;
                return `${usedSuits.map(suit => get.translation(suit))}`;
            },
        },
        init: async function (player, skill) {
            if(!player.storage[skill]) player.storage[skill] = [];
        },
        onremove: async function (player, skill) {
            delete player.storage[skill];
        },
        mod: {
            aiOrder:function (player, card, num) {
                const setSuits = ["spade", "heart", "club", "diamond"];
                const suit = get.suit(card, player);
                if(!suit || !setSuits.includes(suit)) return num;
                const cards = player.getCards('hes');
                if(!cards.includes(card)) return num;
                const usedSuits = player.storage[`watertaji`] || [];
                const unUsed = setSuits.filter(suit => !usedSuits.includes(suit));
                if(unUsed.length <= 1) return num;
                if(!unUsed.includes(suit)) return num;
                const addMap = {};
                for(const s of unUsed) {
                    const canRecasts = player.getCards('h', card => get.suit(card, player) === s && player.canRecast(card));
                    if(canRecasts.length > 1) {
                        const recastNum = Math.min(canRecasts.length - 1, unUsed.length - 1);
                        if(recastNum > 0) {
                            addMap[s] = recastNum;
                        }
                    }
                }
                const addList = Object.keys(addMap);
                const tagCards = player.getCards("s", card => card.hasGaintag("waterhuiling_tag"));
                if(!addList.length || !addList.includes(suit)) {
                    if(tagCards.includes(card)) return num + 0.125;
                    else return num;
                } else {
                    const sorted = addList.sort((a, b) => addMap[b] - addMap[a]);
                    const suitIndex = sorted.indexOf(suit);
                    const orderList = cards.map(card => extGet.originalOrder(card, player));
                    const max = Math.max(...orderList);
                    const addlx = tagCards.includes(card) ? 1 : 0;
                    return max + addlx + (sorted.length - suitIndex) / sorted.length;
                }
            },
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        locked:false,
        forced:true,
        filter:(event, player) => {
            const setSuits = ["spade", "heart", "club", "diamond"];
            const suit = get.suit(event.card, player);
            if(!setSuits.includes(suit)) return false;
            if(!(`watertaji` in player.storage) || !Array.isArray(player.storage[`watertaji`])) player.storage[`watertaji`] = [];
            const usedSuits = player.storage[`watertaji`];
            return !usedSuits.includes(suit);
        },
        logTarget:(event, player) => {
            const result = [];
            /**@type {Player[]} */
            const targets = event.targets || [];
            if(targets && targets.length === 1 && !targets[0].isLinked()) {
                result.push(targets[0]);
            }
            const suit = get.suit(event.card, player);
            const setSuits = ["spade", "heart", "club", "diamond"];
            const usedSuits = player.storage[`watertaji`] || [];
            if(!usedSuits.includes(suit)) {
                const allUsed = [... new Set(usedSuits.concat([suit]))]
                const unUsed = setSuits.filter(suit => !allUsed.includes(suit));
                if(unUsed.length > 0) {
                    const canRecasts = player.getCards('h', card => get.suit(card, player) === suit && player.canRecast(card));
                    if(canRecasts.length > 0) {
                        result.unshift(player);
                    }
                }
            }
            return result;
        },
        line:`green`,
        async content(event, trigger, player) {
            if(!(`watertaji` in player.storage) || !Array.isArray(player.storage[`watertaji`])) player.storage[`watertaji`] = [];
            const suit = get.suit(trigger.card, player);
            player.storage[`watertaji`].push(suit);
            player.when({global:['phaseAfter']}).assign({ firstDo: true }).filter((event2, player2, name2) => {
                return true;
            }).step(async (event2, trigger2, player2) => {
                player2.storage[`watertaji`] = [];
                if(player2.hasSkill('watertaji', null, null, false)) {
                    player2.markSkill('watertaji');
                }
            });
            const targets = trigger.targets || [];
            if(targets && targets.length === 1 && !targets[0].isLinked()) {
                await targets[0].link(true);
            }
            const setSuits = ["spade", "heart", "club", "diamond"];
            const usedSuits = player.storage[`watertaji`];
            const unUsed = setSuits.filter(suit => !usedSuits.includes(suit));
            if(unUsed.length > 0) {
                const canRecasts = player.getCards('h', card => get.suit(card, player) === suit && player.canRecast(card));
                if(canRecasts.length > 0) {
                    const recastNum = Math.min(canRecasts.length, unUsed.length);
                    const recastCards = extFunction.fyShuffle(canRecasts).slice(0, recastNum);
                    await player.recast(recastCards);
                }
            }
            const usedNum = usedSuits.length;
            switch(usedNum){
                case 1:
                    await player.draw();
                    break;
                case 2:
                    const canDis = player.getDiscardableCards(player,'he');
                    if(!canDis.length) break;
                    await player.chooseToDiscard(1, 'he', true, (card) => {
                        return canDis.includes(card)
                    }).set('ai', (card) => {
                        const sortEd = canDis.sort((a, b) => get.value(a, player) - get.value(b, player));
                        let valueCards = [];
                        for(const card of sortEd) {
                            if(player.canSaveCard(card, player)) continue;
                            valueCards.push(card);
                            break;
                        }
                        if(valueCards.length) {
                            return valueCards.includes(card) ? 1 : 0;
                        } else {
                            return sortEd.slice(0, 1).includes(card) ? 1 : 0;
                        }
                    });
                    break;
                case 3:
                    const allCards = extGet.cardsForm();
                    if(!allCards.length) break;
                    const targets = game.filterPlayer(o => o.isIn());
                    if(!targets.length) break;
                    const choosenum = Math.min(targets.length, 2);
                    const prompt = setColor(`〖踏寂〗：请选择至多${choosenum}个目标，令每个目标摸一张牌。`);
                    const result = await player.chooseTarget(setColor(prompt), [1, choosenum], true, (card, player, target) => {
                        return targets.includes(target);
                    }).set('ai', (target) => {
                        const friends = player.getFriends_sorted(targets);
                        if(friends.length) {
                            const values = friends.slice(0, choosenum);
                            return values.includes(target) ? 1 : 0;
                        } else {
                            if(targets.includes(player)) {
                                if(player === target) return 1;
                                else return 0;
                            } else {
                                const values = extFunction.fyShuffle(targets).slice(0, 1);
                                return values.includes(target) ? 1 : 0;
                            }
                        }
                    }).forResult();
                    if (result.bool && result.targets && result.targets.length) {
                        for(const target of result.targets.sortBySeat(player)) await target.draw();
                    }
                    break;
                case 4:
                    const wanjianjue = get.autoViewAs({
                        name: "TAF_wanjianjue", 
                        nature: 'thunder', 
                        cards: [], 
                        isCard: true,
                        storage: { watertaji: true },
                        watertaji: true,
                    }, "unsure");
                    if(game.hasPlayer(o => player.canUse(wanjianjue, o))) {
                        await player.chooseUseTarget(wanjianjue, true, false);
                    }
                    if(player.hasSkill('waterqinghuang',null,null,false) && !player.hasSkill('waterqinghuang')) {
                        await player.removeDisSkills('waterqinghuang');
                    }
                    break;
            };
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
                player: (card, player, target) => {
                    if(!extGame.checkIsScard(card)) return;
                    if (get.tag(card, "recover") && get.attitude(player, target) < 2) return;
                    if (get.tag(card, "damage") && get.attitude(player, target) >= 2) return;
                    if (get.type(card) == "delay" && get.attitude(player, target) >= 2) return;
                    const sCard = card.cards[0];
                    const setSuits = ["spade", "heart", "club", "diamond"];
                    const suit = get.suit(sCard, player);
                    if(!suit || !setSuits.includes(suit)) return;
                    const usedSuits = player.storage[`watertaji`] || [];
                    const unUsed = setSuits.filter(suit => !usedSuits.includes(suit));
                    if(unUsed.length <= 1) return;
                    if(!unUsed.includes(suit)) return;
                    const addMap = {};
                    for(const s of unUsed) {
                        const canRecasts = player.getCards('h', card => get.suit(card, player) === s && player.canRecast(card));
                        if(canRecasts.length > 1) {
                            const recastNum = Math.min(canRecasts.length - 1, unUsed.length - 1);
                            if(recastNum > 0) {
                                addMap[s] = recastNum;
                            }
                        }
                    }
                    const addList = Object.keys(addMap);
                    if(!addList.length || !addList.includes(suit)) return;
                    const sorted = addList.sort((a, b) => addMap[b] - addMap[a]);
                    const suitIndex = sorted.indexOf(suit);
                    const add = sCard.hasGaintag("waterhuiling_tag") ? 1 : 0;
                    return [1, 0.5 + (sorted.length - suitIndex) / sorted.length + add];
                },
            },
        },
        "_priority":0,
    },
    waterqinghuang:{
        audio:"ext:银竹离火/audio/character/skill:2",
        init: async function (player, skill) {
            if(!player.storage[skill+`_suits`]) player.storage[skill+`_suits`] = [];
        },
        onremove: async function (player, skill) {
            delete player.storage[skill+`_suits`];
        },
        trigger:{
            player:["damageBegin"],
        },
        locked:false,
        filter:(event, player) => {
            if (!event.card) return false;
            if (!event.num || event.num <= 0) return false;
            const setSuits = ["spade", "heart", "club", "diamond"];
            let source = event.source;
            if(!source || get.itemtype(source) !== `player`) {
                source = false;
            }
            const suit = get.suit(event.card, source);
            return setSuits.includes(suit) && extGet.cardsForm().length > 0;
        },
        async cost(event, trigger, player) {
            const prompt = setColor(`〖清荒〗：是否进行判定并获得判定牌？`);
            const result = await player.chooseBool(prompt).set('ai', () => true).forResult();
            if(result.bool) {
                const judgeResult = await player.judge(`waterqinghuang`, (card) => {
                    const suitValues = { 'spade': 1, 'heart': -5, 'club': -1, 'diamond': -3 };
                    return suitValues[get.suit(card, false)];
                }).forResult();
                const card = judgeResult.card;
                const suit = judgeResult.suit;
                let targets = [];
                if(trigger.source && get.itemtype(trigger.source) === `player`) targets = [trigger.source];
                event.result = { 
                    bool:true, 
                    cards:[card], 
                    targets:targets,
                    cost_data:{
                        cards:[card], 
                        targets:targets,
                        suit:suit,
                    }
                };
            }
        },
        line:`green`,
        async content(event, trigger, player) {
            const { cards, targets, suit } = event.cost_data;
            if(cards && cards.length) {
                await player.gain(cards, 'gain2');
            }
            const setSuits = ["spade", "heart", "club", "diamond"];
            if(suit && setSuits.includes(suit)) {
                if (!player.hasSkill('waterqinghuang_suits',null,null,false)) {
                    await player.addSkill('waterqinghuang_suits');
                }
                if(!(`waterqinghuang_suits` in player.storage) || !Array.isArray(player.storage[`waterqinghuang_suits`])) {
                    player.storage[`waterqinghuang_suits`] = [];
                }
                if(!player.storage[`waterqinghuang_suits`].includes(suit)) {
                    player.storage[`waterqinghuang_suits`].push(suit);
                    player.markSkill('waterqinghuang_suits');
                }
            }
            if(!suit || suit !== 'spade') {
                await player.tempDisSkills('waterqinghuang', { global: 'roundEnd' });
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
                        const setsuits = ['spade', 'heart', 'club', 'diamond'];
                        const suit = get.suit(card, player);
                        if(!setsuits.includes(suit)) return;
                        if(target.getAliveBool()) return [1, 1];
                    }
                },
            },
        },
        subSkill:{
            suits:{
                mark:true,
                marktext:"<font color= #48D1CC>荒</font>",
                intro: {
                    name:"<font color= #48D1CC>清荒</font>",
                    onunmark: true,
                    content:(storage = [], player) => {
                        const suits = player.storage[`waterqinghuang_suits`] || [];
                        const spades = suits.filter(suit => suit === 'spade');
                        const others = suits.filter(suit => suit !== 'spade');
                        let start1 = `视为桃的花色为：`;
                        let start2 = `视为酒的花色为：`;
                        const end = `。`;
                        if(spades.length) {
                            start1 += spades.map(suit => get.translation(suit)).join('、');
                        }
                        if(others.length) {
                            start2 += others.map(suit => get.translation(suit)).join('、');
                        }
                        start1 += end;
                        start2 += end;
                        return setColor(`${start1}<br>${start2}`);
                    },
                    markcount:function(storage, player) {
                        const suits = player.storage[`waterqinghuang_suits`] || [];
                        return suits.length;
                    },
                },
                async init(player, skill) {
                    if(!(`waterqinghuang_suits` in player.storage) || !Array.isArray(player.storage[`waterqinghuang_suits`])) {
                        player.storage[`waterqinghuang_suits`] = [];
                    }
                    player.markSkill(skill);
                },
                async onremove(player, skill) {
                    player.storage[`waterqinghuang_suits`] = [];
                    player.unmarkSkill(skill);
                },
                mod:{
                    cardname:function (card, player, name) {
                        const suits = player.storage[`waterqinghuang_suits`] || [];
                        if (!suits || suits.length === 0) return;
                        for (const suit of suits) {
                            if (suit === 'spade') {
                                if(get.suit(card, player) === suit) return "tao";
                            } else {
                                if(get.suit(card, player) === suit) return "jiu";
                            }
                        }
                    },
                },
                trigger:{
                    global:["roundEnd"],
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