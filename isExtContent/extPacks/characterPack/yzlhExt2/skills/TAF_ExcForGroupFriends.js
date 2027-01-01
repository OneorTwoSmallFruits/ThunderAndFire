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
const TAF_ExcForGroupFriends_skill = {
    //SE庞德公
    iceguanshi: {
        audio:"ext:银竹离火/audio/character/skill:5",
        async init (player, skill) {
            if(!player.storage[skill + '_round']) player.storage[skill + '_round'] = [];
            if(!player.storage[skill + '_links']) player.storage[skill + '_links'] = [];
            if(!player.storage[skill + '_roundcount']) player.storage[skill + '_roundcount'] = 0;
        },
        async onremove (player, skill) {
            delete player.storage[skill + '_round'];
            delete player.storage[skill + '_links'];
            delete player.storage[skill + '_roundcount'];
        },
        enable: ["chooseToUse","chooseToRespond"],
        locked: false,
        filter: function(event, player, name) {
            const roundcount = player.storage['iceguanshi_roundcount'] || 0;
            const nummark = player.countMark('iceyinyi');
            if(roundcount >= nummark) return false;
            const count = player.countCards('h');
            if(!count || count === 0) return false;
            /**@type {number[]} */
            const usedNum = player.storage['iceguanshi_links'] || [];
            let hasAvailable = false;
            for(let i = 1; i <= count; i++) {
                if(!usedNum.includes(i)) {
                    hasAvailable = true;
                    break;
                }
            }
            if(!hasAvailable) return false;
            const used = player.storage['iceguanshi_round'] || [];
            const viewAs = extGet.viewAsCards('iceguanshi', card => {
                if(used.some(c => c.name === card.name && c.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return false;
            return viewAs.some(card => event.filterCard(card, player, event));
        },
        chooseButton: {
            dialog: function (event, player) {
                const prompt = setColor("〖观世〗：请选择视为使用或打出的牌：");
                const used = player.storage['iceguanshi_round'] || [];
                const viewAs = extGet.viewAsCards('iceguanshi', card => {
                    if(used.some(c => c.name === card.name && c.nature === card.nature)) return false;
                    return get.type(card) === 'basic' || get.type(card) === 'trick';
                });
                let list = [];
                for(const card of viewAs) {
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
                const result = get.info('iceguanshi').getValueButtons(NowPlayer,parent);
                if(!result.bool) return false;
                const buttonCard = result.buttonCards[0];
                return get.name(card, NowPlayer) === get.name(buttonCard, NowPlayer) && get.nature(card, NowPlayer) === get.nature(buttonCard, NowPlayer);
            },
            backup: function (links, player) {
                /**@type {VCard} */
                const viewAs = links[0];
                return {
                    audio: 'iceguanshi',
                    popname: true,
                    position: 'h',
                    ai1: function (card) {
                        /**@type {Player} */
                        const NowPlayer = get.player();
                        const result = get.info('iceguanshi').getValueButtons(NowPlayer,get.event());
                        if(!result.bool) return 0;
                        const chooseCards = result.chooseCards;
                        if(chooseCards.includes(card)) return 1;
                        else return 0;
                    },
                    filterCard: (card, player) => true,
                    selectCard: () => {
                        const choosed = ui.selected?.cards || [];
                        if(!choosed || choosed.length === 0) {
                            return [1, Infinity];
                        } else {
                            /**@type {number[]} */
                            const usedNum = get.player().storage['iceguanshi_links'] || [];
                            if(usedNum.includes(choosed.length)) {
                                return [choosed.length + 1, Infinity];
                            } else {
                                return [choosed.length, Infinity]; 
                            }
                        }
                    },
                    viewAs: function (cards, player) {
                        return viewAs;
                    },
                    precontent: async function (event, trigger, player) {
                        if(event.result && event.result.bool) {
                            const card = event.result?.card, cards = event.result?.cards || [];
                            player.storage['iceguanshi_roundcount'] ++;
                            if(card && !player.storage['iceguanshi_round'].some(c => c.name === card.name && c.nature === card.nature)) {
                                player.storage['iceguanshi_round'].push(card);
                            }
                            if(cards.length > 0 && !player.storage['iceguanshi_links'].includes(cards.length)) {
                                player.storage['iceguanshi_links'].push(cards.length);
                                const tags = ['iceguanshi_a','iceguanshi_b','iceguanshi_c','iceguanshi_d'];
                                const bool = tags.some(tag => cards.some(card => card.hasGaintag(tag)));
                                if(bool) {
                                    player.when("useCard").assign({ firstDo: true }).filter((event2, player2, name2) => {
                                        if(event2.getParent() === event.getParent()) {
                                            return player.hasHistory("lose", function (evt) {
                                                if (evt.getParent() != event2 || !evt.gaintag_map || !evt.cards) return false;
                                                for (let i in evt.gaintag_map) {
                                                    for (let tag of evt.gaintag_map[i]) {
                                                        return tags.some(t => tag === t);
                                                    }
                                                }
                                                return false;
                                            });
                                        }
                                        return false;
                                    }).step(async (event2, trigger2, player2) => {
                                        const loseTags = [];
                                        const loseEvts = player.getHistory("lose", function (evt) {
                                            if (evt.getParent() != trigger2 || !evt.gaintag_map || !evt.cards) return false;
                                            for (let i in evt.gaintag_map) {
                                                for (let tag of evt.gaintag_map[i]) {
                                                    if(tags.includes(tag) && !loseTags.includes(tag)) {
                                                        loseTags.push(tag);
                                                    }
                                                }
                                            }
                                            return loseTags.length > 0;
                                        });
                                        if(loseTags.includes('iceguanshi_a')) {
                                            trigger2.directHit.addArray(game.players);
                                            game.log(player, '使用技能', '#g【观世】', '转化的' ,trigger2.card, "不可被响应。");
                                        }
                                        const bool = loseTags.includes('iceguanshi_b') || loseTags.includes('iceguanshi_c');
                                        if(bool && trigger2.baseDamage && typeof trigger2.baseDamage === 'number') {
                                            if(loseTags.includes('iceguanshi_b') && get.tag(trigger2.card, "damage")) {
                                                trigger2.baseDamage ++;
                                                game.log(player, '使用技能', '#g【观世】', '转化的' ,trigger2.card, "基础伤害数值+1。");
                                            } else if(loseTags.includes('iceguanshi_c') && get.tag(trigger2.card, "recover")) {
                                                trigger2.baseDamage ++;
                                                game.log(player, '使用技能', '#g【观世】', '转化的' ,trigger2.card, "基础回复数值+1。");
                                            }
                                        }
                                        if(loseTags.includes('iceguanshi_d')) {
                                            trigger2.effectCount ++;
                                            game.log(player, '使用技能', '#g【观世】', '转化的' ,trigger2.card, "额外执行一次。");
                                        }
                                    });
                                }
                            }
                            player.when({ global:["roundStart"] }).assign({ firstDo: true }).filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                player.storage['iceguanshi_round'] = [];
                                player.storage['iceguanshi_links'] = [];
                                player.storage['iceguanshi_roundcount'] = 0;
                                await player2.removeSkill(event2.name);
                            });
                        }
                    },
                };
            },
            prompt(links, player){
                /**@type {number[]} */
                const usedNum = player.storage['iceguanshi_links'] || [];
                let prompt = setColor(`〖观世〗：是否将至少一张手牌当作一张${get.translation(links[0])}使用或打出？`);
                if(usedNum.length > 0) {
                    prompt += `<br>本轮已使用过的手牌数量：${usedNum.join('、')}。`;
                }
                return prompt;
            },
        },
        hiddenCard: (player, name) => {
            const roundcount = player.storage['iceguanshi_roundcount'] || 0;
            const nummark = player.countMark('iceyinyi');
            if(roundcount >= nummark) return false;
            const count = player.countCards('h');
            if(!count || count === 0) return false;
            /**@type {number[]} */
            const usedNum = player.storage['iceguanshi_links'] || [];
            let hasAvailable = false;
            for(let i = 1; i <= count; i++) {
                if(!usedNum.includes(i)) {
                    hasAvailable = true;
                    break;
                }
            }
            if(!hasAvailable) return false;
            const used = player.storage['iceguanshi_round'] || [];
            const viewAs = extGet.viewAsCards('iceguanshi', card => {
                if(used.some(c => c.name === card.name && c.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return false;
            for(const card of viewAs) {
                if(name === get.name(card,player)) return true;
            }
            return false;
        },
        /**@param {VCard} viewAs @param {Player} player, @param {string} type */ 
        getValueCards:(viewAs, player, type) => {
            const cards = player.getCards('h');
            /**@type {Card[]} */
            const canAliveCards = player.getCanAliveCards('h').slice().sort((a, b) => get.value(a, player) - get.value(b, player));
            const otherCards = cards.filter(cardx => !canAliveCards.includes(cardx)).sort((a, b) => get.value(a, player) - get.value(b, player));
            /**@type {Card[]} */
            const sortEd = otherCards.concat(canAliveCards);
            /**@type {number[]} */
            const usedNum = player.storage['iceguanshi_links'] || [];
            let valueChooseNum = 0;
            for(let i = 1; i <= cards.length; i++) {
                if(!usedNum.includes(i)) {
                    valueChooseNum = i;
                    break;
                }
            }
            if(valueChooseNum == 0) return [];
            const tags = ['iceguanshi_a','iceguanshi_b','iceguanshi_c','iceguanshi_d'];
            const cardName = get.name(viewAs, player);
            const cardNature = get.nature(viewAs, player) || '';
            const newName = cardNature + cardName;
            const cardType = get.type(viewAs, null, player);
            const hasBool = player.getCards('hs').some(cardx => {
                const name2 = get.name(cardx, player);
                const nature2 = get.nature(cardx, player) || '';
                return name2 === cardName && nature2 === cardNature;
            });
            const vauleCards = new Set(), choosedTags = new Set();
            let canchoose = false;
            for(const card of sortEd) {
                if(type === "phase") {
                    if(get.tag(viewAs, "damage") || cardType === 'basic') {
                        const setTags = ['iceguanshi_a','iceguanshi_b','iceguanshi_d'];
                        if(setTags.some(tag => card.hasGaintag(tag) && !choosedTags.has(tag))) {
                            vauleCards.add(card);
                            canchoose = true;
                            for(const tag of setTags) {
                                if(card.hasGaintag(tag) && !choosedTags.has(tag)) {
                                    choosedTags.add(tag);
                                }
                            }
                        }
                    } else if(get.tag(viewAs, "recover")) {
                        const setTags = cardType === 'basic' ? ['iceguanshi_c','iceguanshi_d'] : ['iceguanshi_a','iceguanshi_c','iceguanshi_d'];
                        if(setTags.some(tag => card.hasGaintag(tag) && !choosedTags.has(tag))) {
                            vauleCards.add(card);
                            canchoose = true;
                            for(const tag of setTags) {
                                if(card.hasGaintag(tag) && !choosedTags.has(tag)) {
                                    choosedTags.add(tag);
                                }
                            }
                        }
                    } else if(cardName === 'tiesuo' && !hasBool && !choosedTags.has('iceguanshi_a')) {
                        if(card.hasGaintag('iceguanshi_d')) continue;
                        if(card.hasGaintag('iceguanshi_a')) {
                            vauleCards.add(card);
                            canchoose = true;
                            choosedTags.add('iceguanshi_a');
                        }
                    } else {
                        const setTags = ['iceguanshi_a','iceguanshi_d'];
                        if(setTags.some(tag => card.hasGaintag(tag) && !choosedTags.has(tag))) {
                            vauleCards.add(card);
                            canchoose = true;
                            for(const tag of setTags) {
                                if(card.hasGaintag(tag) && !choosedTags.has(tag)) {
                                    choosedTags.add(tag);
                                }
                            }
                        }
                    }
                } else if(type === "dying" && !hasBool) {
                    const setTags = cardType === 'basic' ? ['iceguanshi_c','iceguanshi_d'] : ['iceguanshi_a','iceguanshi_c','iceguanshi_d'];
                    if(setTags.some(tag => card.hasGaintag(tag) && !choosedTags.has(tag))) {
                        vauleCards.add(card);
                        canchoose = true;
                        for(const tag of setTags) {
                            if(card.hasGaintag(tag) && !choosedTags.has(tag)) {
                                choosedTags.add(tag);
                            }
                        }
                    }
                } else if(type === "wuxie" && !hasBool && !choosedTags.has('iceguanshi_a')) {
                    if(card.hasGaintag('iceguanshi_d')) continue;
                    if(card.hasGaintag('iceguanshi_a')) {
                        vauleCards.add(card);
                        canchoose = true;
                        choosedTags.add('iceguanshi_a');
                    }
                } else {
                    vauleCards.add(card);
                }
                if(vauleCards.size >= valueChooseNum) {
                    break;
                }
            }
            if(vauleCards.size >= valueChooseNum) {
                return [...vauleCards];
            } else {
                if(!canchoose) {
                    return [];
                } else {
                    const endCards = new Set();
                    for(const card of sortEd) {
                        if(vauleCards.has(card)) continue;
                        if(type === "phase") {
                            if(get.tag(viewAs, "damage") || cardType === 'basic') {
                                endCards.add(card);
                            } else if(get.tag(viewAs, "recover")) {
                                endCards.add(card);
                            } else if(cardName === 'tiesuo' && !card.hasGaintag('iceguanshi_d')) {
                                endCards.add(card);
                            } else {
                                endCards.add(card);
                            }
                        } else if(type === "dying") {
                            endCards.add(card);
                        } else if(type === "wuxie" && !card.hasGaintag('iceguanshi_d')) {
                            endCards.add(card);
                        } else {
                            endCards.add(card);
                        }
                        if(vauleCards.size + endCards.size >= valueChooseNum) {
                            break;
                        }
                    }
                    return vauleCards.size + endCards.size >= valueChooseNum ? [...vauleCards, ...endCards] : [];
                }
            }
        },
        /**@param {Player} player @param {GameEvent} event */
        getValueButtons:(player, event) => {
            const result = { bool: false, buttonCards: [], chooseCards: [], order: 0 };
            const roundcount = player.storage['iceguanshi_roundcount'] || 0;
            const nummark = player.countMark('iceyinyi');
            if(roundcount >= nummark) return result;
            const count = player.countCards('h');
            if(!count || count === 0) return result;
            /**@type {number[]} */
            const usedNum = player.storage['iceguanshi_links'] || [];
            let hasAvailable = false;
            for(let i = 1; i <= count; i++) {
                if(!usedNum.includes(i)) {
                    hasAvailable = true;
                    break;
                }
            }
            if(!hasAvailable) return result;
            const used = player.storage['iceguanshi_round'] || [];
            const viewAs = extGet.viewAsCards('iceguanshi', card => {
                if(used.some(c => c.name === card.name && c.nature === card.nature)) return false;
                return get.type(card) === 'basic' || get.type(card) === 'trick';
            });
            if(!viewAs || viewAs.length === 0) return result;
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
            for(const card of viewAs) {
                if(!filter(card, player, event)) continue;
                /**@type {Card[]} */
                const getValueCards = get.info('iceguanshi').getValueCards(card, player, type);
                if(!getValueCards || getValueCards.length === 0) return result;
                if(type === 'phase') {
                    const Vorder = get.order(card, player);
                    if (Vorder && Vorder > 0 && player.getUseValue(card) > 0) {
                        if(Vorder > result.order) {
                            result.bool = true;
                            result.buttonCards = [card];
                            result.chooseCards = getValueCards;
                            result.order = Vorder;
                        }
                    }
                } else if(type === "dying") {
                    /**@type {Player} */
                    const dying = event.dying;
                    if(get.attitude(player, dying) >= 2) {
                        result.bool = true;
                        result.buttonCards = [card];
                        result.chooseCards = getValueCards;
                        result.order = 13;
                        break;
                    }
                } else {
                    result.bool = true;
                    result.buttonCards = [card];
                    result.chooseCards = getValueCards;
                    result.order = 2;
                }
            }
            return result;
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                let order = 0;
                const result = get.info('iceguanshi').getValueButtons(NowPlayer, get.event());
                if(result.bool) {
                    order = result.order * 1.125;
                }
                return order;
            },
            result: {
                player: function (player, target, card) {
                    const roundcount = player.storage['iceguanshi_roundcount'] || 0;
                    const nummark = player.countMark('iceyinyi');
                    if(roundcount >= nummark) return 0;
                    const count = player.countCards('h');
                    if(!count || count === 0) return 0;
                    /**@type {number[]} */
                    const usedNum = player.storage['iceguanshi_links'] || [];
                    let hasAvailable = false;
                    for(let i = 1; i <= count; i++) {
                        if(!usedNum.includes(i)) {
                            hasAvailable = true;
                            break;
                        }
                    }
                    if(!hasAvailable) return 0;
                    const used = player.storage['iceguanshi_round'] || [];
                    const viewAs = extGet.viewAsCards('iceguanshi', card => {
                        if(used.some(c => c.name === card.name && c.nature === card.nature)) return false;
                        return get.type(card) === 'basic' || get.type(card) === 'trick';
                    });
                    if(!viewAs || viewAs.length === 0) return 0;
                    if (_status.event.dying) return get.attitude(player, _status.event.dying);
                    return 1;
                },
            },
        },
        group:["iceguanshi_addTag"],
        subSkill:{
            addTag:{
                audio:"iceguanshi",
                trigger: {
                    player: ["phaseUseBegin"],
                },
                firstDo: true,
                locked:true,
                filter: function(event, player, name) {
                    const nummark = player.countMark('iceyinyi');
                    if(!nummark || nummark === 0) return false;
                    const cards = player.getCards('h');
                    if(!cards || cards.length === 0) return false;
                    const tags = ['iceguanshi_a','iceguanshi_b','iceguanshi_c','iceguanshi_d'];
                    return cards.some(card => {
                        return tags.some(tag => !card.hasGaintag(tag));
                    });                    
                },
                async cost(event, trigger, player) {
                    let nums = [];
                    const nummark = player.countMark('iceyinyi');
                    for(let i = 1; i <= nummark && i <= 4; i++) {
                        nums.push(i);
                    }
                    nums.push('cancel2');
                    const prompt = setColor("〖观世〗：请选择消耗「逸」标记的数量：");
                    const result = await player.chooseControl(nums).set('prompt', prompt).set ("ai", control => {
                        return nums.length - 2 >= 0 ? nums[nums.length - 2].toString() : 'cancel2';
                    }).forResult();
                    if (result.control !== 'cancel2') {
                        event.result = {
                            bool: true,
                            cost_data: result.control
                        }
                    }
                },
                async content(event, trigger, player) {
                    const num = event.cost_data || 0;
                    if(num > 0) {
                        player.removeMark('iceyinyi', num);
                        const tags = ['iceguanshi_a','iceguanshi_b','iceguanshi_c','iceguanshi_d'];
                        /**@type {string[]} */
                        const getTags = extFunction.randomGets(tags, num);
                        const cards = player.getCards('h');
                        /** @param {Card[]} cards  @param {string} tag  @returns {Card[]} sorted */
                        const getSorted = (cards, tag) => {
                            const otherTags = tags.filter(t => t !== tag);
                            const noThis = cards.filter(card => !card.hasGaintag(tag));//没有这个标签
                            const hasThis = cards.filter(card => card.hasGaintag(tag));//有这个标签
                            const tags0 = noThis.filter(card => {//其他的标签数量为0个
                                return otherTags.filter(t => card.hasGaintag(t)).length === 0;
                            });
                            const tags1 = noThis.filter(card => {//其他的标签，有且仅有一个
                                return otherTags.filter(t => card.hasGaintag(t)).length === 1;
                            });
                            const tags2 = noThis.filter(card => {//其他的标签，有且仅有两个
                                return otherTags.filter(t => card.hasGaintag(t)).length === 2;
                            });
                            const tags3 = noThis.filter(card => {//其他的标签，有且仅有三个
                                return otherTags.filter(t => card.hasGaintag(t)).length === 3;
                            });
                            const list = [tags0, tags1, tags2, tags3];
                            const others = noThis.filter(card => !list.some(arr => arr.includes(card)));
                            const sorted1 = extFunction.fyShuffle(tags0);
                            const sorted2 = extFunction.fyShuffle(tags1);
                            const sorted3 = extFunction.fyShuffle(tags2);
                            const sorted4 = extFunction.fyShuffle(tags3);
                            const sorted5 = extFunction.fyShuffle(others);
                            const sorted6 = extFunction.fyShuffle(hasThis);
                            return sorted1.concat(sorted2, sorted3, sorted4, sorted5, sorted6);
                        };
                        const usedCard = new Set();
                        for(const tag of getTags) {
                            let placed = false;
                            const sorted = getSorted(cards, tag);
                            for(const card of sorted) {
                                if(!usedCard.has(card) && !card.hasGaintag(tag)) {
                                    player.addGaintag(card, tag);
                                    usedCard.add(card);
                                    placed = true;
                                    break;
                                }
                            }
                            if(!placed) {
                                const sorted2 = getSorted(cards, tag);
                                for(const card of sorted2) {
                                    if(!card.hasGaintag(tag)) {
                                        player.addGaintag(card, tag);
                                        break;
                                    }
                                }
                            }
                        }
                    }
                },
                sub: true,
                sourceSkill: "iceguanshi",
                "_priority": 1,
            },
        },
        "_priority": 0,
    },
    iceyinyi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            globalTo(from, to, distance) {
                return distance + 1;
            },
        },
        mark: true,
        marktext: "<font color= #AFEEEE>逸</font>",
        intro: {
            name: "<font color= #AFEEEE>隐逸</font>",
            content: function(storage, player) {
                const nummark = player.countMark('iceyinyi');
                return '「逸」标记数量：' + nummark;
            },
        },
        trigger:{
            global:["useCard"],
        },
        locked: true,
        forced: true,
        filter: function(event, player) {
            const nummark = player.countMark('iceyinyi');
            if(nummark >= 7) return false;
            const card = event.card;
            const name = get.name(card, event.player);
            const nature = get.nature(card, event.player) || '';
            const newName = nature + name;
            const evts = event.player.getRoundHistory("useCard", evt => {
                const card2 = evt.card;
                const name2 = get.name(card2, event.player);
                const nature2 = get.nature(card2, event.player) || '';
                const newName2 = nature2 + name2;
                return newName2 === newName;
            });
            return !evts.length || evts.length < 2;
        },
        async content(event, trigger, player) {
            await player.draw(1);
            player.addMark('iceyinyi', 1);
        },
        "_priority": 0,
    },
    //SE刘彻
    icetuien: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init (player, skill) {
            if(!player.storage.icetuien) player.storage.icetuien = false;
        },
        async onremove (player, skill) {
            delete player.storage.icetuien;
        },
        enable: "phaseUse",
        trigger:{
            player:["damageEnd"]
        },
        locked: false,
        filter: function(event, player, name) {
            const bool = game.players.some(o => get.info('icetuien').filterTarget(null, player, o));
            if(event.type && event.type === 'phase') {
                return !player.storage.icetuien && bool;
            } else {
                const source = event.source, num = event.num;
                return bool && source && num > 0;
            }
        },
        filterTarget: function(card, player, target) {
            /**@type {Player[]} */
            const allTargets = game.players.filter(o => o.isIn());
            if(!allTargets.includes(target)) return false;
            const hp_max = Math.max(...allTargets.map(o => o.hp));
            const hs_max = Math.max(...allTargets.map(o => o.getCards('h').length));
            const bool = target.hp == hp_max || target.getCards('h').length == hs_max;
            return bool && target.getCards('h').length !== target.maxHp;
        },
        selectTarget:1,
        multitarget:true,
        multiline:true,
        line:"fire",
        ai2(target){
            const player = get.player();
            return get.info('icetuien').icetuienAI(player).includes(target);
        },
        promptfunc(event, player){
            const prompt = setColor(`〖推恩〗：请选择一名角色，令其手牌调整至其体力上限，其弃置的牌顺时针随机分配给其他角色每人至多一张牌(包括你)，多余的牌由你获得。`);
            return prompt;
        },
        async cost(event, trigger, player) {
            event.result = await player.chooseTarget(get.info('icetuien').promptfunc(), 1, (card, player, target) => {
                return get.info('icetuien').filterTarget(card, player, target);
            }).set('ai', (target) => {
                return get.info('icetuien').icetuienAI(player).includes(target);
            }).forResult();
        },
        async content(event, trigger, player) {
            if (!trigger) {
                player.storage.icetuien = true;
                player.when({ global:["phaseUseBegin","phaseUseEnd"] }).filter((event2, player2, name2) => {
                    return true;
                }).step(async (event2, trigger2, player2) => {
                    player2.storage.icetuien = false
                    await player2.removeSkill(event2.name);
                    delete lib.skill[event2.name];
                });
            }
            /**@type {Player} */
            const target = event.targets[0];
            const cards = target.getCards('h');
            if(cards.length > target.maxHp) {
                const disNum = cards.length - target.maxHp;
                /**@type {Player[]} */
                const allTargets = game.players.filter(o => o.isIn()).sortBySeat(target.getNext()).reverse();
                const result = await target.chooseToDiscard('h', disNum, true).forResult();
                if(result.bool && result.cards && result.cards.length) {
                    const disCards = extFunction.fyShuffle(result.cards);
                    const skillTargets = target !== player ? allTargets.filter(o => o !== target) : allTargets;
                    const giveNum = Math.min(disCards.length, skillTargets.length);
                    for(let i = 0; i < giveNum; i++) {
                        await skillTargets[i].gain(disCards[i], 'gain2');
                    }
                    if(disCards.length > giveNum) {
                        await player.gain(disCards.slice(giveNum), 'gain2');
                    }
                }
            } else if (cards.length < target.maxHp) {
                await target.draw(target.maxHp - cards.length);
            }
        },
        /**
         * @example
         * get.info('icetuien').icetuienAI(game.me);
         * get.info('icetuien').icetuienAI(game.me, true);
         */
        icetuienAI(player, isEffect = false) {
            /**@type {Player[]} 有效目标 */
            const targets = game.players.filter(o => get.info('icetuien').filterTarget(null, player, o));
            if(!targets.length) {
                return !isEffect ? [] : 0;
            } else {
                let value_fp = null, value_ep = null;
                let value_f = 0, value_e = 0;
                for(const target of targets) {
                    const isFriend = get.attitude(player, target) >= 2;
                    const hsNum = target.getCards('h').length, hpNum = target.maxHp;
                    if(isFriend && hsNum < hpNum) {
                        const drawNum = hpNum - hsNum;
                        if(value_f < drawNum) {
                            value_f = drawNum;
                            value_fp = target;
                        }
                    } else if(!isFriend && hsNum > hpNum) {
                        const disNum = hsNum - hpNum;
                        if(value_e < disNum) {
                            value_e = disNum;
                            value_ep = target;
                        }
                    }
                }
                const maxValue = Math.max(value_f, value_e);
                if(maxValue > 0) {
                    return !isEffect ? (value_f >= value_e ? [value_fp] : [value_ep]) : maxValue;
                } else {
                    return !isEffect ? [] : 0;
                }
            }
        },
        ai:{
            order: function (item, player) {
                /**@type {Player} */
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                const effect = get.info('icetuien').icetuienAI(NowPlayer, true);
                return effect > 0 ? 10 : 0;
            },
            result:{
                player: function(player, target, card) {
                    return get.info('icetuien').icetuienAI(player, true);
                },
            },
        },
        "_priority": 0,
    },
    icezhengfa: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod:{
            cardUsableTarget(card, player, target) {
                if(target !== player && player.hasSkill('icezhengfa') && target.hasSkill('icezhengfa_buff')) return true;
            },
            targetInRange(card, player, target) {
                if(target !== player && player.hasSkill('icezhengfa') && target.hasSkill('icezhengfa_buff')) return true;
            },
        },
        enable: "phaseUse",
        usable: 1,
        locked: false,
        filter: function(event, player, name) {
            return game.players.some(target => get.info('icezhengfa').filterTarget(null, player, target));
        },
        filterTarget: function(card, player, target) {
            return player !== target && target.isIn();
        },
        selectTarget:1,
        multitarget:true,
        multiline:true,
        line:"fire",
        ai2(target){
            const player = get.player();
            const allTargets = game.players.filter(target => get.info('icezhengfa').filterTarget(null, player, target));
            const enemies = getEnemies(player, allTargets).slice(0, 1);
            return enemies.includes(target) ? 1 : 0;
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            await target.addSkill('icezhengfa_buff');
            target.when({global:["dieBegin","phaseBegin"]}).filter((event2, player2, name2) => {
                return event2.player === player;
            }).step(async (event2, trigger2, player2) => {
                await player2.removeSkill([event2.name, 'icezhengfa_buff']);
                delete lib.skill[event2.name];
            });
        },
        geticezhengfaPlayers(isAll = false){
            /**@type {Player[]} */
            const allTargets = game.players.filter(o => o.isIn());
            return allTargets.filter(target => {
                return !isAll ? target.hasSkill('icezhengfa') : target.hasSkill('icezhengfa', null, null, false);
            });
        },
        ai:{
            order: function (item, player) {
                const NowPlayer = player && get.itemtype(player) === 'player' ? player : get.player();
                const allTargets = game.players.filter(target => get.info('icezhengfa').filterTarget(null, player, target));
                const enemies = getEnemies(NowPlayer, allTargets).slice(0, 1);
                return enemies.length ? 13 : 0.5;
            },
            result:{
                player: function(player, target, card) {
                    return get.order('icezhengfa', player);
                },
            },
        },
        subSkill:{
            buff:{
                mark: true,
                marktext: "<font color= #AFEEEE>伐</font>",
                intro: {
                    onunmark: true,
                    name: "<font color= #AFEEEE>征伐</font>",
                    content: function (storage, player) {
                        return get.translation('icezhengfaEx_info');
                    },
                },
                trigger: {
                    global: ["useCardAfter"],
                    player: ["damageEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player, name) {
                    if(name === 'useCardAfter') {
                        const nowPhase = _status.currentPhase;
                        /**@type {Player} */
                        const user = event.player;
                        if(nowPhase !== user) return false;
                        if(user === player) return false;
                        if(user.hasSkill('icezhengfa')) return false;
                        const evts = user.getHistory('useCard',(evt)=>{
                            const name = get.name(evt.card, user);
                            const targets = evt.targets || [];
                            return name === 'sha' && targets.includes(player);
                        });
                        return !evts.length && get.info('icezhengfa').geticezhengfaPlayers().length > 0;
                    } else if (name === 'damageEnd') {
                        const source = event.source, num = event.num;
                        const card = get.autoViewAs({name:'juedou'});
                        return source && source.hasSkill('icezhengfa') && num > 0 && player.canUse(card, source);
                    }
                    return false;
                },
                async content(event, trigger, player) {
                    const name = event.triggername;
                    if(name === 'useCardAfter') {
                        /**@type {Player} */
                        const user = trigger.player;
                        /**@type {Player[]} */
                        const targets = get.info('icezhengfa').geticezhengfaPlayers().sortBySeat(user);
                        for(const target of targets) {
                            const prompt = setColor(`〖征伐〗：是否要交给${get.translation(target)}一张牌？否则受到其一点伤害。`);
                            const chooseAI = () => {
                                const sortEd = user.getCards('he').sort((a, b) => get.value(a, user) - get.value(b, user));
                                const damageEffect = get.damageEffect(user, target, user);
                                return damageEffect > 0 ? [] : sortEd.slice(0, 1).filter(card => !user.canSaveCard(card, user));
                            };
                            const valueCards = chooseAI();
                            const result = await user.chooseCard(prompt, 1,'he').set('ai', (card) => {
                                return valueCards.includes(card);
                            }).forResult();
                            if(result.bool && result.cards && result.cards.length > 0) {
                                await user.give(result.cards, target);
                            } else {
                                await user.damage(1, target, "nocard");
                            }
                        }
                    } else if (name === 'damageEnd') {
                        const source = trigger.source;
                        const card = get.autoViewAs({name:'juedou'});
                        const prompt = setColor(`〖征伐〗：是否要对${get.translation(source)}发动〖决斗〗？`);
                        const result = await player.chooseBool(prompt).set('ai', () => {
                            return get.effect(source, card, player, player);
                        }).forResult();
                        if(result.bool) {
                            await player.useCard(card, source, "noai");
                        }
                    }
                },
                sub: true,
                sourceSkill: "icezhengfa",
                "_priority": 1,
            },
        },
        "_priority": 0,
    },
    //SE刘备
    firebuze: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init (player, skill) {
            if(!player.storage.firebuze_suits) player.storage.firebuze_suits = false;
            if(!player.storage.firebuze_outPhase) player.storage.firebuze_outPhase = false;
        },
        enable: "phaseUse",
        usable: 1,
        locked: false,
        filter: function(event, player, name) {
            const cards = player.getCards("he");
            if (!cards || !cards.length) return false;
            return game.players.some(target => get.info('firebuze').filterTarget(null, player, target));
        },
        filterTarget: function(card, player, target) {
            return player !== target && target.isIn();
        },
        selectTarget:1,
        multitarget:true,
        multiline:true,
        line:"fire",
        ai2(target){
            const player = get.player();
            //待写
        },
        async content(event, trigger, player) {
            /**@type {Player} */
            const target = event.target;
            const prompt = setColor(`〖布泽〗：请选择至少一张牌交给${get.translation(target)}。`);
            const result = await player.chooseCard(prompt, [1,Infinity],'he', true).set('ai', (card) => {

            }).forResult();
            if(result.bool && result.cards && result.cards.length > 0) {
                const nowPhase = _status.currentPhase;
                if(nowPhase && nowPhase !== player) {
                    player.storage.firebuze_outPhase = true;
                    if(player.hasSkill('fireshiren', null, null, false)) player.markSkill('fireshiren');
                }
                const cards = result.cards;
                await player.give(cards, target);
                const allSuits = cards.map(card => get.suit(card)).filter(suit => typeof suit === "string");
                const suits = new Set(allSuits);
                const count = suits.size;
                if(count >= 2) {
                    const basic = extGet.viewAsCards('firebuze', card => get.type(card) === 'basic');
                    const result = await player.chooseCardsToUse(basic, 1).forResult();
                }
                if(count >= 3) {
                    player.storage.firebuze_suits = true;
                    if(player.hasSkill('fireshiren', null, null, false)) player.markSkill('fireshiren');
                    const targets = game.players.filter(o => {
                        return o.isIn() && target.inRange(o) && o.getGainableCards(player,'he').length > 0;
                    });
                    if(targets.length) {
                        const prompt = setColor("〖布泽〗：是否选择一名角色，获得其区域内的一张牌，并移动一张牌。");
                        const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                            return targets.includes(target);
                        }).forResult();
                        if(result.bool && result.targets && result.targets.length > 0) {
                            const targetx = result.targets[0];
                            await player.gainPlayerCard(targetx, 'he', true);
                            if (player.canMoveCard()) await player.moveCard();
                        }
                    }
                }
                if(count >= 4) {
                    await player.draw(3);
                }
            }
        },
        ai:{
            order: function (item, player) {
                //待写
            },
            result:{
                player: function(player, target, card) {
                    //待写
                },
            },
        },
        "_priority": 0,
    },
    fireshiren: {
        audio:"ext:银竹离火/audio/character/skill:2",
        async init (player, skill) {
            if(!player.storage.firebuze_suits) player.storage.firebuze_suits = false;
            if(!player.storage.firebuze_outPhase) player.storage.firebuze_outPhase = false;
            if(!player.storage.fireshiren) player.storage.fireshiren = false;
        },
        async onremove (player, skill) {
            player.unmarkSkill('fireshiren');
        },
        mark: true,
        marktext: "<font color= #FF2400>仁</font>",
        intro: {
            content: function (storage, player) {
                let add = 0;
                if(player.storage.firebuze_suits) add++;
                if(player.storage.firebuze_outPhase) add++;
                if(player.storage.fireshiren) add++;
                return '摸牌阶段，可额外摸' + add + '张牌。';
            },
            markcount: function(storage, player) {
                let add = 0;
                if(player.storage.firebuze_suits) add++;
                if(player.storage.firebuze_outPhase) add++;
                if(player.storage.fireshiren) add++;
                return add;
            },
            onunmark: true,
            name: "<font color= #FF2400>施仁</font>",
        },
        trigger: {
            player: ["phaseDrawBegin"],
        },
        locked: true,
        forced: true,
        firstDo: true,
        filter: function(event, player, name) {
            if(event.numFixed) return false;
            let add = 0;
            if(player.storage.firebuze_suits) add++;
            if(player.storage.firebuze_outPhase) add++;
            if(player.storage.fireshiren) add++;
            return add > 0;
        },
        async content(event, trigger, player) {
            let add = 0;
            if(player.storage.firebuze_suits) add++;
            if(player.storage.firebuze_outPhase) add++;
            if(player.storage.fireshiren) add++;
            trigger.num += add;
            player.storage.firebuze_suits = false;
            player.storage.firebuze_outPhase = false;
            player.storage.fireshiren = false;
            player.markSkill('fireshiren');
        },
        group:["fireshiren_useCard"],
        subSkill:{
            useCard:{
                trigger: {
                    player: ["useCardAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function(event, player) {
                    if(player.storage.fireshiren) return false;
                    const nowPhase = _status.currentPhase;
                    if(nowPhase && nowPhase == player) return false;
                    const name = get.name(event.card,player);
                    if(name != 'tao' && name != 'jiu' && name != 'taoyuan') return false;
                    const targets = event.targets;
                    return targets && targets.length && targets.some(target => target != player);
                },
                async content(event, trigger, player) {
                    player.storage.fireshiren = true;
                    player.markSkill('fireshiren');
                },
            },
        },
        "_priority": 0,
    },
    firetuyi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mod: {
            cardSavable(card, player, target) {
                const name = get.name(card,player);
                if(target !== player) {
                    if(name == 'tao' || name == 'jiu' || name == 'taoyuan') return true;
                }
            },
        },
        trigger: {
            global:["_saveAfter"],
        },
        locked: false,
        lastDo: true,
        filter: function(event, player) {
            const target = event.dying;
            const dyingNum = target.getDyingNum();
            if(target == player || target.nodying || !target.isAlive() || target.isOut() || target.removed || target.hp <= dyingNum) return false;
            const evts = event.childEvents.filter(evt => evt.name == "chooseToUse");
            const lastEvt = evts[evts.length - 1];
            if(lastEvt && get.itemtype(lastEvt) === 'event' && lastEvt.player === player) {
                const result = lastEvt.result;
                if(result && result.bool && result.card) {
                    const name = get.name(result.card, player);
                    return name == 'tao' || name == 'jiu' || name == 'taoyuan';
                }
            }
            return false;
        },
        async cost(event, trigger, player) {
            const evts = trigger.childEvents.filter(evt => evt.name == "chooseToUse");
            const lastEvt = evts[evts.length - 1];
            const result = lastEvt.result;
            const name = get.name(result.card, player);
            let text = '摸两张牌';
            if(name == 'jiu') text = '随机获得两张异色牌';
            if(name == 'taoyuan') text = '随机获得三张不同花色的牌';
            const prompt = setColor(`〖图义〗：是否要${text}并对${get.translation(trigger.dying)}发动${get.poptip('firebuze')}？`);
            event.result = await player.chooseBool(prompt).set('ai', () => {
                return get.attitude(player, trigger.dying) >= 2;
            }).forResult();
        },
        async content(event, trigger, player) {
            const evts = trigger.childEvents.filter(evt => evt.name == "chooseToUse");
            const lastEvt = evts[evts.length - 1];
            const result = lastEvt.result;
            const name = get.name(result.card, player);
            if(name === 'tao') {
                await player.draw(2);
            } else if(name === 'jiu') {
                await player.specifyCards('color', 2);
            } else if(name === 'taoyuan') {
                await player.specifyCards('suit', 3);
            }
            await player.useSkill("firebuze", [trigger.dying]);
        },
        "_priority": 0,
    },
    //SE杜预
    icesuijing: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        async init (player, skill) {
            if(!player.storage.icesuijing) player.storage.icesuijing = 0;
            if(!player.storage.icesuijing_used) player.storage.icesuijing_used = [];
        },
        trigger: {
            global:["loseAfter","loseAsyncAfter","cardsDiscardAfter","equipAfter"],
        },
        locked: false,
        filter: function(event, player, name) {
            const cards = event.getd();
            return cards && cards.length > 0;
        },
        async cost(event, trigger, player) {
            if(!player.storage.icesuijing) player.storage.icesuijing = 0;
            if(!player.storage.icesuijing_used) player.storage.icesuijing_used = [];
            const Dcards = trigger.getd();
            if(Dcards.length > 0) player.storage.icesuijing += Dcards.length;
            const count = player.storage.icesuijing;
            const usedPoints = player.storage.icesuijing_used;
            const triggerTimes = Math.floor(count / 12);
            let availableTriggers = [];
            for(let i = 1; i <= triggerTimes; i++) {
                const point = i * 12;
                if(!usedPoints.includes(point)) {
                    availableTriggers.push(point);
                    player.storage.icesuijing_used.push(point);
                }
            }
            if(availableTriggers.length > 0) {
                let chooseNum = availableTriggers.length;
                const targets = [];
                while(chooseNum > 0) {
                    const prompt = setColor("〖绥荆〗：是否令一名角色摸两张牌，若以此法获得的牌颜色相同，其回复一点体力？");
                    const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                        return true;
                    }).set('ai', (target) => {
                        return get.attitude(player, target) >= 2;
                    }).forResult();
                    if(result.bool) {
                        targets.push(result.targets[0]);
                    }
                    chooseNum--;
                }
                if(targets.length > 0) {
                    const logTargets = Array.from(new Set(targets)); // 去重
                    event.result = {
                        bool: true,
                        targets: logTargets,//log日志
                        cost_data: targets,
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const targets = event.cost_data;
            if(targets && targets.length > 0) {
                for(const target of targets) {
                    const drawResult = await target.draw(2).forResult();
                    if(drawResult.bool && drawResult.cards && drawResult.cards.length === 2) {
                        const color1 = get.color(drawResult.cards[0]);
                        const color2 = get.color(drawResult.cards[1]);
                        if(color1 == color2) {
                            await target.recover();
                        }
                    }
                }
            }
        },
        "_priority": 0,
    },
    icewuku: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        mod: {
            ignoredHandcard: function(card, player) {
                const number = get.number(card);
                if(number && number === 12) return true;
                return false;
            },
            cardDiscardable: function(card, player, name) {
                if (name == "phaseDiscard") {
                    const number = get.number(card);
                    if(number && number === 12) return false;
                }
                return true;
            },
        },
        async init(player, skill) {
            if (!player.storage.icewuku_Button) {
                player.storage.icewuku_Button = {};
                player.storage.icewuku_Button = { 0: true, 1: true, 2: true };
            }
            if (!player.storage.icewuku_used) {
                player.storage.icewuku_used = {};
                player.storage.icewuku_used.phase = 1;
                player.storage.icewuku_used.damage = 1;
            }
        },
        enable: "phaseUse",
        trigger:{
            source:["damageBegin1"]
        },
        locked:false,
        direct: true,
        getlinks: function(player) {
            if (!player.storage.icewuku_Button) {
                player.storage.icewuku_Button = { 0: true, 1: true, 2: true };
            }
            let links = [];
            if (player.storage.icewuku_Button[0]) links.push(0);
            if (player.storage.icewuku_Button[1]) {
                const targets = game.players.filter(o => {
                    const cards = o.getDiscardableCards(player, "hej");
                    return cards.length > 0;
                });
                if (targets.length > 0) links.push(1);
            }
            if (player.storage.icewuku_Button[2]) links.push(2);
            return links;
        },
        clearlinks: function(player) {
            if (!player.storage.icewuku_Button) {
                player.storage.icewuku_Button = { 0: true, 1: true, 2: true };
            }
            const bool1 = Boolean(player.storage.icewuku_Button[0]);
            const bool2 = Boolean(player.storage.icewuku_Button[1]);
            const bool3 = Boolean(player.storage.icewuku_Button[2]);
            if (!bool1 && !bool2 && !bool3) {
                player.storage.icewuku_Button = { 0: true, 1: true, 2: true };
            }
            return player.storage.icewuku_Button;
        },
        filter: function(event, player, name) {
            get.info('icewuku').clearlinks(player);
            /**@type {number[]}*/
            const links = get.info('icewuku').getlinks(player);
            if(event.type && event.type === 'phase') {
                return links.length > 0 && player.storage.icewuku_used.phase > 0;
            } else {
                const target = event.player, source = event.source, num = event.num;
                return links.length > 0 && source && target && num && num > 0 && player.storage.icewuku_used.damage > 0;
            }
        },
        async content(event, trigger, player) {
            const prompt = setColor("〖武库〗：");
            const list = [
                setColor("〖选项一〗：令至多一名角色获得一点护甲。"),
                setColor("〖选项二〗：弃置至多两名角色区域内各一张牌并摸一张牌。"),
                setColor("〖选项三〗：令至多三名角色横置。")
            ];
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", (button) => {
                if(button.link === 0) return player.storage.icewuku_Button[0];
                if(button.link === 1) return player.storage.icewuku_Button[1];
                if(button.link === 2) return player.storage.icewuku_Button[2];
            }).set("selectButton", 1).set("ai", (button) => {
                const links = get.info('icewuku').getlinks(player);
                if(links.includes(1)) return button.link === 1;
                if(links.includes(0)) return button.link === 0;
                if(links.includes(2)) return button.link === 2;
            }).forResult();
            if (chooseButton.bool) {
                await player.specifyCards(12);
                const choices = chooseButton.links;
                const choice = choices[0];
                const getPrompt = () => {
                    const start = "〖武库〗：", end = "。";
                    let prompt = '';
                    if(choice === 0) prompt = "请令一名角色获得一点护甲";
                    if(choice === 1) prompt = "请弃置至多两名角色区域内各一张牌并摸一张牌";
                    if(choice === 2) prompt = "请令至多三名角色横置";
                    return setColor(start + prompt + end);
                };
                const skillprompt = getPrompt();
                const result = await player.chooseTarget(skillprompt, [1, choice + 1], (card, player, target) => {
                    if(choice === 0 || choice === 2) return true;
                    if(choice === 1) {
                        const cards = target.getDiscardableCards(player, "hej");
                        return cards.length > 0;
                    }
                }).set('ai', (target) => {
                    if(choice === 0) return get.attitude(player, target) >= 2;
                    if(choice === 1) {
                        const targets = game.players.filter(o => {
                            const cards = o.getDiscardableCards(player, "hej");
                            return cards.length > 0;
                        });
                        const friendHasBadJ = targets.filter(target => {
                            const cardsJ = target.getCards("j").filter(card => get.effect(target, card, player, player) < 0);
                            const cards = target.getDiscardableCards(player, "hej");
                            const inCanDis = cardsJ.filter(card => cards.includes(card));
                            return inCanDis.length > 0 && get.attitude(player, target) >= 2;
                        });
                        const enemies = targets.filter(o => {
                            return get.attitude(player, o) < 2 && !friendHasBadJ.includes(o);
                        }).sort((a, b) => {
                            const a_hs = a.getCards('hs').length, b_hs = b.getCards('hs').length;
                            const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                            if (a_es !== b_es) return b_es - a_es;
                            if (a_hs !== b_hs) return b_hs - a_hs;
                            return a.hp - b.hp;
                        });
                        const others = targets.filter(o => !friendHasBadJ.includes(o) && !enemies.includes(o));
                        const sortALLTargets = friendHasBadJ.concat(enemies, others).slice(0, 2);
                        if(sortALLTargets.includes(target)) return 1;
                        else return 0;
                    }
                    if(choice === 2) {
                        const enemies = game.players.filter(o => get.attitude(player, o) < 2);
                        const isLinked = enemies.filter(o => o.isLinked());
                        const unLinked = enemies.filter(o => !isLinked.includes(o));
                        const sortALLenemies = unLinked.concat(isLinked);
                        if(sortALLenemies.length > 0) {
                            const values = sortALLenemies.slice(0, 3);
                            if(values.includes(target)) return 1;
                            else return 0;
                        } else {
                            const friends = game.players.filter(o => !enemies.includes(o));
                            const sortALLTargets = unLinked.concat(isLinked, friends);
                            const values = sortALLTargets.slice(0, 3);
                            if(values.includes(target)) return 1;
                            else return 0;
                        }
                    }
                }).set("forced", true).forResult();
                if(result.bool) {
                    const targets = result.targets;
                    player.logSkill("icewuku", targets, "fire");
                    for(const target of targets) {
                        switch(choice) {
                            case 0:
                                await target.changeHujia(1, null, true);
                                player.storage.icewuku_Button[0] = false;
                                break;
                            case 1:
                                const cards = target.getDiscardableCards(player, "hej");
                                if(cards.length > 0) {
                                    await player.discardPlayerCard(target, 1, 'hej', true);
                                    await player.draw();
                                }
                                player.storage.icewuku_Button[1] = false;
                                break;
                            case 2:
                                await target.link(true);
                                player.storage.icewuku_Button[2] = false;
                                break;
                            default:
                                break;
                        }
                    }
                    if (!trigger) {
                        player.storage.icewuku_used.phase --;
                    } else {
                        player.storage.icewuku_used.damage --;
                    }
                    player.when({ global:["phaseBegin","phaseEnd"] }).filter((event2, player2, name2) => {
                        return player2.storage.icewuku_used;
                    }).step(async (event2, trigger2, player2) => {
                        player2.storage.icewuku_used.phase = 1;
                        player2.storage.icewuku_used.damage = 1;
                        await player2.removeSkill(event2.name);
                    });
                }
            }
            get.info('icewuku').clearlinks(player);
        },
        ai: {
            order: 13,
            result:{
                player: 1,
            },
        },
        "_priority": 0,
    },
    icepozhu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        mark: true,
        marktext: "<font color= #AFEEEE>破竹</font>",
        intro: {
            content: "limited",
            name: "<font color= #AFEEEE>破竹·限定技</font>",
        },
        limited: true,
        skillAnimation: "epic",
        animationColor: "thunder",
        async init(player, skill) {
            if (!player.storage.icepozhu) player.storage.icepozhu === false;
        },
        enable: "phaseUse",
        filter:function (event, player) {
            return !player.storage.icepozhu;
        },
        async content(event, trigger, player) {
            player.storage.icepozhu = true;
            player.awakenSkill(event.name);
            player.addTempSkill("icepozhu_source");
        },
        ai:{
            order: 15,
            threaten:1.5,
            result: {
                player: function (player, target) {
                    const cards = player.getCards('hes');
                    let canUseCards = [];
                    for(const card of cards) {
                        if(!get.tag(card, "damage") || get.tag(card, "damage") < 1) continue;
                        if (player.hasUseTarget(card) && player.hasValueTarget(card) && player.getUseValue(card) > 0) {
                            canUseCards.push(card);
                        }
                    }
                    if(!canUseCards || canUseCards.length === 0) return 0;
                    const enemies = game.players.filter(o => {
                        const bool1 = get.attitude(player, o) < 2;
                        let useNum = 0;
                        for(const card of canUseCards) {
                            if (player.canUse(card, o) && get.effect(o, card, player, player) > 0) useNum ++;
                        }
                        return bool1 && useNum >= o.hp;
                    });
                    if(enemies.length > 0) return 1;
                    return 0;
                },
            },
        },
        subSkill: {
            source: {
                trigger:{
                    player:"useCardToPlayered",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter: function (event, player) {
                    const card = event.card;
                    if (event.getParent().triggeredTargets3.length > 1) return false;
                    return get.tag(card, "damage") && get.tag(card, "damage") >= 1;
                },
                async content(event, trigger, player) {
                    const baseDamage = trigger.getParent().baseDamage;
                    if(baseDamage && typeof baseDamage == "number") {
                        await player.draw();
                        trigger.getParent().baseDamage ++;
                        const targets = trigger.targets.slice();
                        if(targets && targets.length > 0) {
                            for(const target of targets) {
                                if(target.isHealthy()) continue;
                                const cards = target.getDiscardableCards(player, "hej");
                                if(cards && cards.length > 0) {
                                    await player.discardPlayerCard(target, 1, 'hej');
                                }
                            }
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
                        player: function (card, player, target) {
                            const damage = get.tag(card, "damage") >= 1;
                            if (damage && get.attitude(player, target) < 2) {
                                if(target.isHealthy()) return [2, 1];
                                return [2, 2];
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "icepozhu",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //SE姜维
    firejiufa: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        async init (player, skill) {
            if(!player.storage.firejiufa) player.storage.firejiufa = null;
        },
        trigger: {
            player: ["phaseZhunbeiBegin"],
        },
        locked: true,
        filter: function(event, player, name) {
            const cards = player.getCards('h');
            const basic = cards.filter(card => get.type(card) === 'basic');
            const other = cards.filter(card => get.type(card) !== 'basic');
            if(basic.length > 0) return player.hasUseTarget('nanman',false,false);
            if(other.length > 0) return player.hasUseTarget('wanjian',false,false);
        },
        async cost(event, trigger, player) {
            let lists = [];
            const cards = player.getCards('h');
            const basic = cards.filter(card => get.type(card) === 'basic');
            const other = cards.filter(card => get.type(card) !== 'basic');
            if(basic.length > 0 && player.hasUseTarget('nanman',false,false)) lists.push('nanman');
            if(other.length > 0 && player.hasUseTarget('wanjian',false,false)) lists.push('wanjian');
            const prompt = setColor("〖九伐〗：请选择：");
            const result = await player.chooseControl(lists).set('prompt', prompt).set ("ai", control => {
                const bool = player.getAliveBool();//判定姜维的生存能力。
                const canSaveCards = player.getCards('hes').filter(card => {
                    const name = get.name(card);
                    return player.canSaveCard(card, player) || name === 'TAF_leishan';
                });
                const getValueChoose = () => {
                    let basicNum = 0, otherNum = 0;
                    for(const card of basic) {
                        const num = get.value(card, player);
                        if(num && num > 0) basicNum += num;
                    }
                    for(const card of other) {
                        const num = get.value(card, player);
                        if(num > 0) otherNum += num;
                    }
                    if(!bool && canSaveCards.length > 0 && lists.includes('wanjian')) return 'wanjian';
                    if(basicNum < otherNum && basic.length > 0) return 'nanman';
                    if(basicNum > otherNum && other.length > 0) return 'wanjian';
                    return lists.randomGet();
                };
                return getValueChoose();
            }).set("forced", true).forResult();
            if(!player.storage.firejiufa) player.storage.firejiufa = null;
            player.storage.firejiufa = result.control === 'nanman' ? 'wanjian' : 'nanman';
            event.result = {
                bool: true,
                targets: [],//log日志
                cost_data: result.control,
            };
        },
        async content(event, trigger, player) {
            const name = event.cost_data;
            if(name && typeof name == "string") {
                const cards = player.getCards('h');
                const basic = cards.filter(card => get.type(card) === 'basic');
                const other = cards.filter(card => get.type(card) !== 'basic');
                const Vcard = {name: name, nature: "", isCard: true,  firejiufa: true};
                const change = name === "nanman" ? "基本手牌" : "非基本手牌"
                const prompt = "〖九伐〗：请将所有" + change + "当作「" + get.translation(name) + "」使用！";
                switch(name) {
                    case 'nanman':
                        await player.viewAsToUse(Vcard,basic,prompt,-1,true);
                        break;
                    case 'wanjian':
                        await player.viewAsToUse(Vcard,other,prompt,-1,true);
                        break;
                }
            }
        },
        group: ["firejiufa_damage"],
        subSkill: {
            damage: {
                trigger: {
                    global: ["damageAfter"],
                },
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player, name) {
                    const isPhase = _status.currentPhase === player;
                    return event.card && event.card.firejiufa && isPhase;
                },
                async content(event, trigger, player) {
                    if(!player.storage.firejiufa) player.storage.firejiufa = null;
                    const target = trigger.player;
                    if(!target.storage.firejiufa_use) target.storage.firejiufa_use = {};
                    const damageMap = target.storage.firejiufa_use;
                    if(!damageMap[player.playerid]) damageMap[player.playerid] = null;
                    damageMap[player.playerid] = player.storage.firejiufa;
                    await target.addSkill('firejiufa_use');
                },
                sub: true,
                sourceSkill: "firejiufa",
                "_priority": -500,
            },
            use: {
                mark: true,
                marktext:"<font color= #FF2400>伐</font>",
                intro:{
                    content: function (storage, player) {
                        const start = "你的回合开始时：";
                        const strLists = [];
                        const damageMap = player.storage.firejiufa_use;
                        if(damageMap) {
                            for(const id in damageMap) {
                                const targets = game.players.filter(Boolean);
                                const target = targets.find(o => o.playerid === id);
                                if(target && target.hasSkill('firejiufa',null,null,false)) {//拥有九伐的角色
                                    const cardName = player.storage.firejiufa_use[id];
                                    if(typeof cardName == "string" && target.canUse(cardName, player, false,false) && ["nanman", "wanjian"].includes(cardName)) {
                                        const cardFanyi = "「" + get.translation(cardName) + "」", targetFanyi = get.translation(target);
                                        const str = targetFanyi + "可对你使用" + cardFanyi;
                                        strLists.push(str);
                                    }
                                }
                            }
                        }
                        return strLists.length > 0 ? start + strLists.join("、") + "。" : start + "无效果。";
                    },
                    onunmark: true,
                    name:"<font color= #FF2400>九伐</font>",
                },
                async init (player, skill) {
                    if(!player.storage.firejiufa_use) player.storage.firejiufa_use = {};
                },
                trigger: {
                    player: ["phaseBegin"],
                },
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                filter(event, player, name) {
                    const damageMap = player.storage.firejiufa_use;
                    if(damageMap) return true;//如果有键就生效。
                    return false;
                },
                async content(event, trigger, player) {
                    const damageMap = player.storage.firejiufa_use;
                    if(damageMap) {
                        for(const id in damageMap) {
                            const targets = game.players.filter(Boolean);
                            const target = targets.find(o => o.playerid === id);
                            if(target && target.hasSkill('firejiufa')) {//九伐未失效
                                const cardName = player.storage.firejiufa_use[id];
                                if(typeof cardName == "string" && target.canUse(cardName, player, false,false) && ["nanman", "wanjian"].includes(cardName)) {
                                    const cards = target.getCards('h');
                                    const basic = cards.filter(card => get.type(card) === 'basic');
                                    const other = cards.filter(card => get.type(card) !== 'basic');
                                    const Vcard = {name: cardName, nature: "", isCard: true,  firejiufa: true};
                                    const change = cardName === "nanman" ? "基本手牌" : "非基本手牌"
                                    const prompt = "〖九伐〗：是否将所有" + change + "当作「" + get.translation(cardName) + "」对「" + get.translation(player) + "」使用！";
                                    switch(cardName) {
                                        case 'nanman':
                                            if(basic.length > 0) {
                                                await target.viewAsToUse(Vcard,basic,prompt, -1, player,async ()=>{
                                                    target.logSkill('firejiufa',player,'fire');
                                                });
                                            }
                                            break;
                                        case 'wanjian':
                                            if(other.length > 0) {
                                                await target.viewAsToUse(Vcard,other,prompt, -1, player,async ()=>{
                                                    target.logSkill('firejiufa',player,'fire');
                                                });
                                            }
                                            break;
                                    }
                                }
                            }
                        }
                        delete player.storage.firejiufa_use;
                        await player.removeSkill('firejiufa_use');
                    }
                },
                sub: true,
                sourceSkill: "firejiufa",
                "_priority": -500,
            },
        },
        "_priority": 0,
    },
    firexianzhi: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        trigger: {
            global: ["phaseEnd"],
        },
        locked: false,
        filter: function(event, player, name) {
            if(event.player === player) return false
            const evts = game.getGlobalHistory("everything", evt => {
                if(evt.name == "useSkill" || evt.name == "logSkill") {
                    const skill = get.sourceSkillFor(evt);
                    return skill && skill == "firejiufa" && evt.player == player;
                }
            });
            return evts.length === 0;
        },
        derivation: ["firetiaoxin"],
        async cost(event, trigger, player) {
            const targetFanyi = "「" + get.translation(trigger.player) + "」";
            const prompt = setColor("〖衔志〗：是否要摸两张牌并与"+ targetFanyi +"依次对对方发动〖挑衅〗？");
            const getResult = await player.chooseBool(prompt).set('ai', () => {
                if(get.attitude(player, trigger.player) < 2) {
                    const cards = player.getCards('hes').filter(card => get.name(card) === "shan" || get.name(card) === "TAF_leishan" || player.canSaveCard(card, player));
                    if(!trigger.player.inRange(player)) return true;
                    if(cards.length) return true;
                    if(player.getAliveBool()) return true;
                } else {
                    const cards = player.getCards('h');
                    if(cards.length <= player.maxHp && trigger.player.getAliveBool()) return true;
                    return false;
                }
                return false;
            }).forResult();
            if(getResult.bool) {
                event.result = {
                    bool: true,
                    targets: [trigger.player],//log日志
                };
            }
        },
        async content(event, trigger, player) {
            await player.draw(2);
            const targets = [player, trigger.player];
            for(let i = 0; i < targets.length; i++) {
                const current = targets[i];
                const next = targets[(i + 1) % targets.length];
                current.useSkill("firetiaoxin", [next]);
            }
        },
        "_priority": 0,
    },
    firetiaoxin: {
        audio:"ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        usable: 1,
        locked: false,
        filter: function(event, player) {
            return game.hasPlayer(target => get.info('firetiaoxin').filterTarget(null, player, target));
        },
        filterTarget: function(card, player, target) {
            return target != player && target.inRange(player) && target.countCards("he") > 0;
        },
        async content(event, trigger, player) {
            const prompt = setColor("〖挑衅〗：请对"+ get.translation(player) +"使用一张〖杀〗，否则其弃置你一张牌。");
            const { target } = event;
            const result = await target
                .chooseToUse(function (card, player, event) {
                    if (get.name(card) != "sha") {
                        return false;
                    }
                    return lib.filter.filterCard.apply(this, arguments);
                }, prompt)
                .set("targetRequired", true)
                .set("complexSelect", true)
                .set("complexTarget", true)
                .set("filterTarget", function (card, player, target) {
                    if (target != _status.event.sourcex && !ui.selected.targets.includes(_status.event.sourcex)) {
                        return false;
                    }
                    return lib.filter.filterTarget.apply(this, arguments);
                })
                .set("sourcex", player).forResult();
            if ( !result.bool) {
                if (target.countDiscardableCards(player, "he") > 0) {
                    await player.discardPlayerCard(target, "he", true).set("boolline", true);
                }
            }
        },
        ai: {
            order: 4,
            expose: 0.2,
            result: {
                player(player, target) {
                    if(get.attitude(player, target) >=2) return 0;
                    const cards = target.getDiscardableCards(player, "he");
                    if (cards.length == 0) return 0;
                    if(player.getAliveBool()) return 1;
                    return 0;
                },
            },
            threaten: 1.1,
        },
        "_priority": 0,
    },
    fireqinggu: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '',
        mod: {
            maxHandcardBase: function (player, num) {
                const targets = game.players.filter(Boolean);
                return targets.length;
            },
        },
        trigger: {
            player: ["useCard", "respond"],
        },
        locked: false,
        forced: true,
        filter: function(event, player, name) {
            const isPhase = _status.currentPhase === player;
            if(isPhase) return false;
            const cards = event.cards;
            if(!cards || cards.length === 0) return false;
            for(const card of cards) {
                return get.itemtype(card) === "card";
            }
            return false;
        },
        async content(event, trigger, player) {
            const { cards } = trigger;
            let count = 0;
            if(cards.length > 0) {
                for(const card of cards) {
                    if(get.itemtype(card) === "card") count ++;
                }
            }
            if(count > 0) await player.draw(count);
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
                    const isPhase = _status.currentPhase === player;
                    if(!isPhase) {
                        if(card.cards && card.cards.length) {
                            if(get.tag(card, 'damage') && get.attitude(player, target) < 2) {
                                return [1, card.cards.length];
                            } else if(get.tag(card, 'recover') && get.attitude(player, target) < 2) {
                                return [1, -10];
                            } else {
                                return [1, card.cards.length];
                            }
                        }
                    }
                },
            },
        },
        "_priority": 0,
    },
    //张臶
    iceshoujing: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '觉醒技：<br>　　一名角色的回合结束时，若其有发动过的觉醒技或限定技，你选择〖安韵〗的两个选项，交换其效果，然后将体力值调整至体力上限。',
        trigger: {
            global: ["phaseEnd"],
        },
        skillAnimation: true,
        animationColor: "thunder",
        juexingji: true,
        locked: true,
        forced: true,
        filter: function(event, player, name) {
            const index = player.storage.iceanyun;
            if(!index || typeof index != "number" || index < 1 || index > 4) return false;
            if(!player.useAnyun || !player.useAnyun) return false;
            const getSkills = event.player.awakenedSkills.filter(skillName => {
                const info = get.info(skillName);
                return info && (info.juexingji || info.limited);
            });
            return getSkills.length > 0;
        },
        async content(event, trigger, player) {
            const list = [
                setColor("〖选项①〗：失去一点体力。"),
                setColor("〖选项②〗：随机弃置你与一名角色各一半手牌。"),
                setColor("〖选项③〗：下次受到的伤害增加体力值上限的位数。"),
                setColor("〖选项④〗：将手牌摸至当前体力上限的一半。"),
            ];
            let txt = setColor("〖守静〗：请选择〖安韵〗的两个选项，交换其效果！")
            const chooseButton = await player.chooseButton([txt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                return true;
            }).set("selectButton", 2).set("forced", true).set("ai", (button) => {

            }).forResult();
            if (chooseButton.bool) {
                const choices = chooseButton.links;
                const choice1 = choices[0] + 1, choice2 = choices[1] + 1;
                player.useAnyun[choice1] = player.setAnyun[choice2];
                player.useAnyun[choice2] = player.setAnyun[choice1];
            }
            if(player.hp < player.maxHp) {
                await player.recover(player.maxHp - player.hp);
            }
            player.awakenSkill(event.name);
        },
        ai: {
            combo: "iceanyun",
        },
        "_priority": 0,
    },
    iceyueshou: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '锁定技：<br>　　当你获得牌时，你回复等量的体力值，当你因体力值满而无法回复体力时，改为增加等量的体力上限(至多增加至105点)。',
        trigger: {
            player: ["gainEnd"],
            global: ["gameDrawAfter","loseAsyncEnd"],
        },
        locked: true,
        forced: true,
        filter: function(event, player, name) {
            const getCards = () => {
                if(name === "gameDrawAfter") return player.getCards('hesjx');
                const cards = event.getg(player);
                if (!cards || !Array.isArray(cards) || cards.length === 0) return [];
                return cards;
            };
            const cards = getCards();
            if(cards.length === 0) return false;
            if(player.isHealthy()) {
                if(player.maxHp + cards.length <= 105) {
                    return true;
                } else { 
                    const addNum = 105 - player.maxHp;
                    return addNum > 0;
                }
            } else {
                return true;
            }
        },
        async content(event, trigger, player) {
            const time = event.triggername;
            const getCards = () => {
                if(time === "gameDrawAfter") return player.getCards('hesjx');
                const cards = trigger.getg(player);
                if (!cards || !Array.isArray(cards) || cards.length === 0) return [];
                return cards;
            };
            const cards = getCards();
            if (cards && cards.length > 0) {
                if(player.isHealthy()) {
                    if(player.maxHp + cards.length <= 105) {
                        await player.gainMaxHp(cards.length);
                    } else {
                        const addNum = 105 - player.maxHp;
                        if(addNum > 0) {
                            await player.gainMaxHp(addNum);
                        }
                    }
                } else {
                    if(player.hp + cards.length <= player.maxHp) {
                        await player.recover(cards.length);
                    } else {
                        await player.recover(player.maxHp - player.hp);
                        const addNum = player.hp + cards.length - player.maxHp;
                        if(player.maxHp + addNum <= 105) {
                            await player.gainMaxHp(addNum);
                        } else { 
                            const gainNum = 105 - player.maxHp;
                            if(gainNum > 0) {
                                await player.gainMaxHp(gainNum);
                            }
                        }
                    }
                }
            }
        },
        "_priority": 0,
    },
    iceanyun: {
        audio:"ext:银竹离火/audio/character/skill:2",
        skillInfo: '锁定技：<br>　　一名角色的回合结束后或当你执行④后，将本技能状态置为①；一名角色受到伤害后，你执行当前状态选项并进入下一个状态：①失去一点体力；②随机弃置你与一名角色各一半手牌；③下次受到的伤害增加体力值上限的位数；④将手牌摸至当前体力上限的一半。',
        trigger: {
            global: ["damageEnd"],
        },
        locked: true,
        forced: true,
        async init (player, skill) {
            if(!player.useAnyun) player.useAnyun = {
                1: async function() {},
                2: async function() {},
                3: async function() {},
                4: async function() {},
            };
            if(!player.setAnyun) player.setAnyun = {
                1: async function() {
                    await player.loseHp();
                },
                2: async function() {
                    const targets = game.players.filter(o => o.isIn() && o !== player);
                    if(targets.length > 0) {
                        const handCards = player.getCards('h');
                        const numP = Math.floor(handCards.length / 2);
                        const target = targets.randomGet();
                        const numT = Math.floor(target.getCards('h').length / 2);
                        const prompt = setColor("发动〖安韵〗，随机选择的玩家为：" + get.translation(target) + "。");
                        game.log(player, prompt);
                        if(numP > 0) {
                            const cards = handCards.randomGets(numP);
                            await player.discard(cards);
                        }
                        if(numT > 0) {
                            const cards = target.getCards('h').randomGets(numT);
                            await target.discard(cards);
                        }
                    } else {
                        const handCards = player.getCards('h');
                        const num = Math.floor(handCards.length / 2);
                        if(num > 0) {
                            const cards = handCards.randomGets(num);
                            await player.discard(cards);
                        }
                    }
                },
                3: async function() {
                    if(!player.hasSkill("iceanyun_addDamage")) player.addSkill("iceanyun_addDamage");
                },
                4: async function() {
                    const handCards = player.getCards('h'), drawToNum = Math.floor(player.maxHp / 2);
                    if(handCards.length < drawToNum) {
                        await player.draw(drawToNum - handCards.length);
                    }
                },
            };
            if(!player.storage.iceanyun) player.storage.iceanyun = 1;//本技能状态，初始为①
            player.useAnyun[1] = player.setAnyun[1];
            player.useAnyun[2] = player.setAnyun[2];
            player.useAnyun[3] = player.setAnyun[3];
            player.useAnyun[4] = player.setAnyun[4];
        },
        filter: function(event, player, name) {
            const index = player.storage.iceanyun;
            if(!index || typeof index != "number" || index < 1 || index > 4) return false;
            return event.num > 0 && player.useAnyun && player.useAnyun[index] && typeof player.useAnyun[index] === "function";
        },
        async content(event, trigger, player) {
            await player.useAnyun[player.storage.iceanyun]();
            if(player.storage.iceanyun < 4) {
                player.storage.iceanyun ++;
            } else {
                player.storage.iceanyun = 1;
            }
            player.when({ global:["phaseAfter"] }).filter((event2, player2, name2) => {
                return player2.storage.iceanyun && typeof player2.storage.iceanyun == "number";
            }).step(async (event2, trigger2, player2) => {
                player2.storage.iceanyun = 1;
                await player2.removeSkill(event2.name);
            });
        },
        subSkill:{
            addDamage: {
                mark: true,
                marktext: "<font color= #AFEEEE>伤</font>",
                intro: {
                    name: "<font color= #AFEEEE>安韵·伤</font>",
                    onunmark: true,
                    content: function (storage, player) {
                        const digits = Math.floor(Math.log10(player.maxHp)) + 1;
                        return "受到的伤害增加" + get.cnNumber(digits) + "点。";
                    },
                },
                trigger: {
                    player: ["damageBegin4"]
                },
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player, name) {
                    return event.num > 0;
                },
                async content(event, trigger, player) {
                    const digits = Math.floor(Math.log10(player.maxHp)) + 1;
                    trigger.num += digits;
                    await player.removeSkill("iceanyun_addDamage");
                },
                sub: true,
                sourceSkill: "iceanyun",
                "_priority": -500,
            },
        },
        "_priority": 0,
    },
    icetianze_new:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #AFEEEE>符</font>",
        intro:{
            content:"expansion",
            markcount:"expansion",
            name:"<font color= #AFEEEE>天则</font>",
        },
        trigger:{
            global:["judgeBefore","judge","cardsDiscardAfter"],
        },
        locked:false,
        async init (player, skill) {
            if(!player.storage.icetianze_new) player.storage.icetianze_new = 0;//记录获得过的符数量
        },
        skillInfo: '一张判定牌生效前/时，你可观看牌堆顶至多三张牌然后用手牌替换/将一张「符」代替之且「符」花色由你指定。生效的判定牌进入弃牌堆时，你可摸一张牌并置于「符」中。',
        filter(event, player, name) {
            if(name == "judgeBefore") {
                const pilecards = ui.cardPile.childNodes;
                return player.getCards("h").length > 0 && pilecards.length > 0;
            } else if(name == "judge") {
                return player.getExpansions('icetianze_new').length > 0 && event.player;
            } else if(name == "cardsDiscardAfter") {
                const evt = event.getParent().relatedEvent;
                return evt && evt.name == "judge" && event.cards.filterInD("d").length;
            }
        },
        async cost(event, trigger, player) {
            const map = { type: null ,targets:[], cards: [], judgeResult: { one:null, two:null} };
            const time = event.triggername;
            if(time == "judgeBefore") {
                const getNum = Math.min(3, ui.cardPile.childNodes.length);
                const prompt = setColor("〖天则〗：是否要观看牌堆顶至多"+get.cnNumber(getNum)+"张牌然后用手牌替换？");
                const getResult = await player.chooseBool(prompt).set('ai', () => {
                    return true;
                }).forResult();
                if (!getResult.bool) return;
                const topCards = get.cards(getNum), handCards = player.getCards("h");
                await game.cardsGotoOrdering(topCards.concat(handCards));
                const prompt1 = setColor("〖天则〗：请选择要替换的牌(牌堆顶)");
                const prompt2 = setColor("〖天则〗：这是您的手牌区。");
                const listOne = [ prompt1, topCards ];
                const listTwo = [ prompt2, handCards ];
                const skillprompt = setColor("〖天则〗");
                const Moveresult = await player.chooseToMove(skillprompt).set("list", [listOne,listTwo]).set("filterMove", (from, to, moved) => {
                    const isFromInListOne = moved[0].includes(from.link);
                    const isToInListOne = moved[0].includes(to.link);
                    const isFromInListTwo = moved[1].includes(from.link);
                    const isToInListTwo = moved[1].includes(to.link);
                    if ((isFromInListOne && isToInListOne) || (isFromInListTwo && isToInListTwo)) return true;
                    if ((isFromInListOne && isToInListTwo) || (isFromInListTwo && isToInListOne)) return true;
                    return false;
                }).set('filterOk', (moved) => {
                    return moved[0].length === getNum;
                }).set("processAI", (list) => {
                    const topCards = list[0][1];
                    const handCards = list[1][1];
                    /**  @type {Card[]} */
                    const allCards = topCards.concat(handCards);
                    const getValueTopCards = () => {
                        const black = allCards.filter(card => get.color(card) === "black" && (get.name(card) !== 'bagua' && get.name(card) !== 'TAF_leishan')).sort((a, b) => {
                            return get.value(a,player) - get.value(b,player);
                        }).slice(0,1);
                        const Num2至9 = allCards.filter(card => !black.includes(card) && get.number(card) >= 2 && get.number(card) <= 9).sort((a, b) => {
                            return get.value(a,player) - get.value(b,player);
                        }).slice(0,1);
                        const otherCards = allCards.filter(card => !black.includes(card) && !Num2至9.includes(card)).sort((a, b) => {
                            return get.value(a,player) - get.value(b,player);
                        }).slice(0,1);
                        return black.concat(Num2至9, otherCards);
                    };
                    const getValueTops = getValueTopCards();
                    const getValueOthers = allCards.filter(card => !getValueTops.includes(card)).sort((a, b) => {
                        return get.value(a,player) - get.value(b,player);
                    });
                    const sortAllCards = getValueTops.concat(getValueOthers);
                    const topEds = sortAllCards.slice(0,topCards.length);
                    const handEds = sortAllCards.slice(topCards.length);
                    return [topEds, handEds];
                }).set('forced', true).forResult();
                if (Moveresult.bool) {
                    map.type = "观牌";
                    map.judgeResult.one = Moveresult.moved[0];
                    map.judgeResult.two = Moveresult.moved[1];
                }
            } else if(time == "judge") {
                const getChangeJudgeCards = () => {
                    const exCards = player.getExpansions('icetianze_new');
                    const result = [];
                    const suits = ["heart", "diamond", "club", "spade"];
                    for(const card of exCards) {
                        const name = card.name || "";
                        const number = card.number || "";
                        const nature = card.nature || "";
                        for(const suit of suits) {
                            /**  @type {VCard} */
                            const changeCard = { name: name, number: number, nature: nature, suit: suit, isCard: true, };
                            result.push(changeCard);
                        }
                    }
                    return result;
                };//获取本技能可改判本次判定事件中的的所有虚拟牌。
                /**@type {VCard[]} */
                const getJudgeresult = player.getChangeJudge(trigger,getChangeJudgeCards());//AI改判最优解

                const setSuits = ["heart", "diamond", "club", "spade", "cancel2"];
                const prompt1 = setColor("〖天则〗：是否选择一张「符」代替之？");
                const prompt2 = setColor("〖天则〗：是否指定「符」的花色？若如此做，将更改本次判定的最终结果。");
                const chooseButton = await player.chooseCardButton(player.getExpansions('icetianze_new'),prompt1, 1).set("filterButton", (button) => {
                    return true;
                }).set("ai", (button) => {
                    if(getJudgeresult && getJudgeresult.length > 0) {
                        const changeJudge = getJudgeresult[0];
                        const name = changeJudge.name, number = changeJudge.number;
                        const get实体牌s = player.getExpansions('icetianze_new').filter(card => get.name(card) === name && get.number(card) === number);
                        if (get实体牌s.includes(button.link)) return 1;
                        else return 0;
                    } else {
                        return false;
                    }
                }).forResult();
                if (chooseButton.bool) {
                    const cards = chooseButton.links;
                    map.type = "改判";
                    map.targets = [trigger.player];
                    map.cards = cards;
                    const result = await player.chooseControl(setSuits).set('prompt', prompt2).set ("ai", () => {
                        if(getJudgeresult && getJudgeresult.length > 0) {
                            const changeJudge = getJudgeresult[0];
                            const suit = changeJudge.suit;
                            if(setSuits.includes(suit)) return suit;
                            else return "cancel2";
                        } else {
                            return "cancel2";
                        }
                    }).forResult();
                    if (result.control !== 'cancel2') {
                        map.judgeResult.one = result.control;
                        map.judgeResult.two = cards[0].number;
                    }
                }
            } else if(time == "cardsDiscardAfter") {
                map.type = "增加符";
            }
            if (map.type !== null) {
                event.result = {
                    bool: true,
                    targets: map.targets,
                    cost_data: map,
                }
            }
        },
        async content(event, trigger, player) {
            const {type, targets, cards, judgeResult} = event.cost_data;
            if(type) {
                switch(type) {
                    case "观牌":
                        if(judgeResult) {
                            const topCards = judgeResult.one, handCards = judgeResult.two;
                            if(topCards && topCards.length > 0) await player.chooseCardsToPile(topCards, 'top');
                            if(handCards && handCards.length > 0) await player.appendChildCards(handCards);
                        }
                        break;
                    case "改判":
                        if(cards && cards.length > 0) {
                            await player.respond(cards[0], "highlight", "icetianze_new", "noOrdering");
                            trigger.player.judging[0] = cards[0];
                            trigger.orderingCards.addArray(cards);
                            game.log(trigger.player, "的判定牌代替为了：", cards[0], "。");
                            await game.delay(2);
                            const bool = judgeResult && judgeResult.one && judgeResult.two && judgeResult.one !== null && judgeResult.two !== null;
                            if (bool) {
                                if (!trigger.fixedResult) trigger.fixedResult = {};
                                //点数
                                trigger.fixedResult.number = judgeResult.two;
                                player.popup(judgeResult.two, "fire");
                                //花色
                                trigger.fixedResult.suit = judgeResult.one;
                                if (judgeResult.one == "club" || judgeResult.one == "spade") {
                                    trigger.fixedResult.color = "black";
                                } else if (judgeResult.one == "heart" || judgeResult.one == "diamond") {
                                    trigger.fixedResult.color = "red";
                                }
                                player.popup(judgeResult.one, "fire");
                                game.log(trigger.player, "的最终判定结果更改为：", "#g" + judgeResult.one, "#g" + judgeResult.two, "，此结果无法被更改。");
                            }
                        }
                        break;
                    case "增加符":
                        const drawResult = await player.draw().forResult();
                        if(drawResult.bool) {
                            const cards = player.getCards('hes');
                            if(cards.includes(drawResult.cards[0])) {
                                player.storage.icetianze_new ++ ;
                                await player.addToExpansion(drawResult.cards, 'giveAuto', player).set('gaintag',['icetianze_new']);
                            }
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
                if (tag === "rejudge") {
                   return player.getExpansions('icetianze_new').length > 0;
                }
            },
        },
        "_priority":0,
    },
    icedifa_new:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "☯",
        zhuanhuanji: true,
        intro: {
            content: function(storage, player){
                const bool = player.storage.icedifa_new;
                const setNum = Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                if(!bool) {
                    return "阳：你可「弃"+ get.cnNumber(setNum) +"张牌并选择一名手牌数与体力值上限不同且可使用“雷杀”的角色」若如此做：其进行一次判定，若判定结果为黑色，其将手牌调整至体力值上限，并合法视为使用一张无距离与次数限制的〖雷杀〗，若未造成伤害此技能视为未发动。";
                } else {
                    return "阴：你可「摸"+ get.cnNumber(setNum) +"张牌」若如此做：须选择一名手牌数不为全场最多的角色，其进行一次伤害为1点的闪电判定，若造成伤害此技能视为未发动。";
                }
            },
        },
        enable:"phaseUse",
        locked:false,
        direct: true,
        async init(player, skill) {
            if(!player.storage.icedifa_new) player.storage.icedifa_new = false;//转换技键值
            if(!player.storage.icedifa_new_key) player.storage.icedifa_new_key = false;//限一次的键值。
            if(!player.storage.icedifa_new_usedNum) player.storage.icedifa_new_usedNum = 0;//本技能使用的次数
            if(!player.storage.icedifa_new_used) player.storage.icedifa_new_used = false;//是否发动了本技能
            player.addSkill("icedifa_new_clear");
        },
        async onremove(player, skill) {
            player.removeSkill("icedifa_new_clear");
        },
        /**  @param {Player} player */
        checkTargets(player){
            const targets = game.players.filter(o => o.isIn());
            if(targets.length === 0) return [];
            const 阳 = () => {
                const setNum = Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                const canDisCards = player.getDiscardableCards(player, 'hes');
                if(canDisCards.length < setNum) return [];
                const Vcard = {name: "sha", nature: "thunder", isCard: true, icedifa_new: true};
                const findTargets = targets.filter(o => {
                    const cards = o.getCards("h"), maxHp = o.maxHp;
                    return cards.length !== maxHp && o.hasUseTarget(Vcard,false, false);
                });//手牌数与体力值上限不同且可使用“雷杀”的角色
                return findTargets;
            };
            const 阴 = () => {
                if(targets.length < 2) return [];
                const sortTargets = targets.sort((a,b) => {
                    const cards_a = a.getCards("h").length, cards_b = b.getCards("h").length;
                    return cards_b - cards_a;
                });
                const first = sortTargets[0], last = sortTargets[sortTargets.length - 1];
                const cards_first = first.getCards("h").length, cards_last = last.getCards("h").length;
                if(cards_first === cards_last) return [];
                const findTargets = targets.filter(o => {
                    const cards = o.getCards("h").length;
                    return cards < cards_first;
                });//手牌数不为全场最多的角色
                return findTargets;
            };
            return !player.storage.icedifa_new ? 阳() : 阴();
        },
        filter(event, player, name) {
            const bool = player.storage.icedifa_new;
            if(player.storage.icedifa_new_key) return false;
            const checkTargets = get.info("icedifa_new").checkTargets(player);
            return !bool ? checkTargets.length > 0: true;
        },
        async content(event, trigger, player) {
            const bool = player.storage.icedifa_new;
            if(!bool) {//阳
                /** @param {Player} player */
                const check八卦或闪 = (player) => {
                    const shans = player.getCards('hes').filter(card => {
                        const key1 = lib.filter.cardEnabled(card, player, "forceEnable");
                        const key2 = lib.filter.cardRespondable(card, player);
                        return key1 && key2 && (get.name(card) === 'shan' || get.name(card) === 'TAF_leishan');
                    });
                    const 八卦 = player.getCards('e').filter(card => get.name(card) === 'bagua' || get.name(card) === 'rewrite_bagua');
                    return shans.length > 0 || 八卦.length > 0;
                };
                const checkTargets = get.info("icedifa_new").checkTargets(player);
                const setNum = Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                const prompt = setColor("〖地法〗：是否要「弃"+ get.cnNumber(setNum) +"张牌并选择一名手牌数与体力值上限不同且可使用“雷杀”的角色」若如此做：其进行一次判定，若判定结果为黑色，其将手牌调整至体力值上限，并合法视为使用一张无距离与次数限制的〖雷杀〗，若未造成伤害此技能视为未发动？");
                const result = await player.chooseCardTarget({
                    filterCard(card) {
                        const canDisCards = player.getDiscardableCards(player, 'hes');
                        return canDisCards.includes(card);
                    },
                    filterTarget(card, player, target) {
                        return checkTargets.includes(target);
                    },
                    selectCard() {
                        return  Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                    },
                    position: "hes",
                    prompt: prompt,
                    ai1(card) {
                        const p = get.owner(card);
                        const cards = p.getDiscardableCards(player, 'hes').sort((a,b) => get.value(a,player) - get.value(b,player));
                        const disNum = Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                        const getdisCards = cards.slice(0, disNum);
                        if(getdisCards.length === disNum) {
                            if(getdisCards.includes(card)) return 1;
                            else return 0;
                        }
                        return 0;
                    },
                    ai2(target) {
                        const friends = checkTargets.filter(o => get.attitude(player, o) >= 2);
                        const enemies = checkTargets.filter(o => !friends.includes(o));
                        if(friends.length > 0) {
                            if(friends.includes(target)) return 1;
                            else return 0;
                        }
                        if(check八卦或闪(player) && enemies.length > 0) {
                            if(enemies.includes(target)) return 1;//测试正确
                            else return 0;
                        }
                        return 0;
                    },
                }).forResult();
                if(result.bool) {
                    player.changeZhuanhuanji("icedifa_new");
                    player.storage.icedifa_new_key = true;//限一次的键值。
                    player.storage.icedifa_new_usedNum ++ ;//本技能使用的次数
                    player.storage.icedifa_new_used = true;//是否发动了本技能
                    const cards = result.cards, target = result.targets[0];
                    player.logSkill("icedifa_new",target, "thunder");
                    await player.discard(cards);
                    const judgeresult = await target.judge(function (card) {
                        const color = get.color(card), suit = get.suit(card);
                        const 张宁s = game.players.filter(o => o.isIn() && o.hasSkill('icedifa_new') && o.hasSkill('icetianze_new'));
                        let shouyi = 0;
                        for(const t of 张宁s) {
                            const att = get.attitude(t, target);
                            if(att > 0) {
                                shouyi += att;
                            } else {
                                if(check八卦或闪(t)) shouyi += att;
                                else shouyi += - att;
                            }
                        }
                        const judgebool = (color && color === "black") || (suit && (suit === "spade" || suit === "club"));
                        return judgebool? shouyi >= 0 ? 2 : -2 : 0;
                    }).forResult();
                    if(judgeresult.color && judgeresult.color === "black") {
                        const Vcard = {name: "sha", nature: "thunder", isCard: true, icedifa_new: true};
                        await target.changeCardsTo(target.maxHp);
                        await target.viewAsToUse(Vcard,true,false,false);
                    }
                }
            } else {//阴
                const setNum = Math.min(player.storage.icedifa_new_usedNum + 1, 5);
                const prompt = setColor("〖地法〗：是否要「摸"+ get.cnNumber(setNum) +"张牌」若如此做：须选择一名手牌数不为全场最多的角色，其进行一次伤害为1点的闪电判定，若造成伤害此技能视为未发动？");
                const getResult = await player.chooseBool(prompt).set('ai', () => {
                    return true;
                }).forResult();
                if (!getResult.bool) return;
                player.storage.icedifa_new_key = true;//限一次的键值。
                player.storage.icedifa_new_usedNum ++ ;//本技能使用的次数
                player.storage.icedifa_new_used = true;//是否发动了本技能
                if(player.storage.icedifa_new_usedNum > 0) {
                    const numdraw = Math.min(player.storage.icedifa_new_usedNum, 5);
                    await player.draw(numdraw);
                }
                const checkTargets = get.info("icedifa_new").checkTargets(player);//必须在摸牌后调用！
                if(checkTargets.length > 0) {
                    const prompt2 = setColor("〖地法〗：请选择其中一名角色，令其进行一次伤害为1点的闪电判定，若造成伤害此技能视为未发动？");
                    const result = await player.chooseTarget(prompt2, 1, (card, player, target) => {
                        return checkTargets.includes(target);
                    }).set('ai', (target) => {
                        return get.damageEffect(target, player, player, "thunder");
                    }).set("forced", true).forResult();
                    if(result.bool) {
                        player.changeZhuanhuanji("icedifa_new");//此时再切换转换技
                        const target = result.targets[0];
                        player.logSkill("icedifa_new",target, "thunder");
                        await target.executeDelayCardEffect('TAF_shandian');
                    }
                } else {
                    player.changeZhuanhuanji("icedifa_new");//此时再切换转换技
                }
            }
        },
        /**  @param {Player} player */
        aiFunc(player, result = true){
            const checkTargets = get.info("icedifa_new").checkTargets(player);
            const bool = player.storage.icedifa_new;
            const checkFilter = () => {
                if(player.storage.icedifa_new_key) return false;
                return !bool ? checkTargets.length > 0: true;
            };
            if(!checkFilter()) return 0;
            if(result) {
                const 阳 = () => {
                    const friends = checkTargets.filter(o => get.attitude(player, o) >= 2);
                    const enemies = checkTargets.filter(o => !friends.includes(o));
                    const check八卦或闪 = () => {
                        const shans = player.getCards('hes').filter(card => {
                            const key1 = lib.filter.cardEnabled(card, player, "forceEnable");
                            const key2 = lib.filter.cardRespondable(card, player);
                            return key1 && key2 && (get.name(card) === 'shan' || get.name(card) === 'TAF_leishan');
                        });
                        const 八卦 = player.getCards('e').filter(card => get.name(card) === 'bagua' || get.name(card) === 'rewrite_bagua');
                        return shans.length > 0 || 八卦.length > 0;
                    };
                    if(friends.length > 0) {
                        return 1;
                    } else if(check八卦或闪() && enemies.length > 0) {
                        return 1;
                    }
                    return 0;
                };
                const 阴 = () => 1;
                return !bool ? 阳() : 阴();//简单写写能跑就行
            } else {
                const 八卦 = player.getCards('e').filter(card => get.name(card) === 'bagua' || get.name(card) === 'rewrite_bagua');
                if (八卦.length) return 30;
                const 八卦2 = player.getCards('hs').filter(card => {
                    const bool = get.name(card) === 'bagua' || get.name(card) === 'rewrite_bagua';
                    return get.type(card) === 'equip' && player.canEquip(card, true) && bool;
                });
                if (八卦2.length) {
                    const Vorder = Math.max(compareOrder(player, 'bagua'), compareOrder(player, 'rewrite_bagua'));
                    return Vorder > 0 ? Vorder - 0.25 : 7.5;
                }
                return 1.5;
            }
        },
        ai:{
            threaten: 3,
            order: function (item, player) {
                return get.info("icedifa_new").aiFunc(get.player(), false);
            },
            result: {
                player: function (player, target) {
                    return get.info("icedifa_new").aiFunc(player);
                },
            },
            effect: {
                target: function(card, player, target) {
                    if (get.type(card) == "equip" && !get.cardtag(card, "gifts")) {
                        const 八卦bool1 = card && card.name && (card.name === 'bagua' || card.name === 'rewrite_bagua');
                        const 八卦bool2 = target.getCards('e').filter(card => get.name(card) === 'bagua' || get.name(card) === 'rewrite_bagua');
                        if (八卦bool1 && 八卦bool2.length === 0) return [1, 3];
                    }
                },
            },
        },
        group: ["icedifa_new_checkDamage","icedifa_new_thunder"],
        subSkill:{
            checkDamage: {
                trigger: {
                    global: ["shaMiss","eventNeutralized","useCardAfter","damageAfter"]
                },
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init (player, skill) {

                },
                filter(event, player, name) {
                    if(name === "shaMiss" || name === "eventNeutralized") {
                        if(!event.type || event.type !== "card") return false;
                        if(!event.name || event.name !== "sha") return false;
                        return event.card && event.card.icedifa_new && event.card.icedifa_new === true;
                    } else if(name === "useCardAfter") {
                        if(!event.card || !event.card.icedifa_new) return false;
                        const evts = player.getHistory("sourceDamage", evt => {
                            return evt.card && evt.card == event.card;
                        });
                        return evts.length === 0;
                    } else if(name === "damageAfter") {
                        if(!event.card || !event.num) return false;
                        return event.card.name === "TAF_shandian" && event.num > 0;
                    }
                },
                async content(event, trigger, player) {
                    player.storage.icedifa_new_key = false;//重置本技能
                    const prompt = setColor("〖地法〗");
                    game.log(player, "重置了技能：", prompt);
                },
                sub: true,
                sourceSkill: "icedifa_new",
                "_priority": -500,
            },
            thunder: {
                trigger: {
                    player: "icedifa_newAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                direct: true,
                async init (player, skill) {

                },
                filter(event, player, name) {
                    const targets = game.players.filter(o => o.isIn());
                    const usedNum = player.storage.icedifa_new_usedNum || 0;
                    return player.storage.icedifa_new_used && player.storage.icedifa_new_key && targets.length > 0 && usedNum > 0;
                },
                async content(event, trigger, player) {
                    const setNum = Math.min(player.storage.icedifa_new_usedNum, 5);
                    const prompt = setColor("〖地法〗：此技能重置失败，是否要选择一名角色对其造成" + get.cnNumber(setNum) + "点雷电伤害？");
                    const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                        const targets = game.players.filter(o => o.isIn());
                        return targets.includes(target);
                    }).set('ai', (target) => {
                        return get.damageEffect(target, player, player, "thunder");
                    }).forResult();
                    if(result.bool) {
                        const target = result.targets[0];
                        player.logSkill("icedifa_new", target, "thunder");
                        await target.damage(setNum, "thunder", player);
                    }
                },
                sub: true,
                sourceSkill: "icedifa_new",
                "_priority": Infinity,
            },
            clear:{
                trigger: { 
                    global: ["phaseEnd"], 
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.storage.icedifa_new_key) player.storage.icedifa_new_key = false;//限一次的键值。
                    if(!player.storage.icedifa_new_usedNum) player.storage.icedifa_new_usedNum = 0;//本技能使用的次数
                    if(!player.storage.icedifa_new_used) player.storage.icedifa_new_used = false;//是否发动了本技能
                },
                async content(event, trigger, player) {
                    player.storage.icedifa_new_key = false;
                    player.storage.icedifa_new_usedNum = 0;
                    player.storage.icedifa_new_used = false;
                },
                sub: true,
                sourceSkill: "icedifa_new",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    iceshoujie_new:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player: "icetianze_newAfter",
        },
        forced: true,
        juexingji: true,
        skillAnimation: true,
        animationColor: "thunder",
        async init (player, skill) {
            if(!player.storage.iceshoujie_new) player.storage.iceshoujie_new = false;
            if(!player.storage.icetianze_new) player.storage.icetianze_new = 0;//记录获得过的符数量
        },
        skillInfo: '当你累计至少获得8张「符」时，你可回复一点体力并摸两张牌，或将「符」数量从牌堆补充至体力上限。然后你选择一名其他角色为「信徒」，你与「信徒」每轮首次造成属性伤害时，你可弃置一张「符」令此伤害+1。',
        filter(event, player, name) {
            return player.storage.icetianze_new >= 8 && !player.storage.iceshoujie_new;
        },
        async content(event, trigger, player) {
            const list = [
                setColor("〖选项一〗：回复一点体力并摸两张牌。"),
                setColor("〖选项二〗：将「符」数量补充至"+ get.cnNumber(player.maxHp) + "张。"),
            ];
            const txt = setColor("〖授劫〗：请选择一项执行之！")
            const chooseButton = await player.chooseButton([txt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    return true;
                } else if (button.link === 1) {
                    return player.getExpansions('icetianze_new').length < player.maxHp;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                function getButtonLink() {//获取可选项
                    let linklist = [0];
                    if (player.getExpansions('icetianze_new').length < player.maxHp) linklist.push(1);
                    return linklist;
                };
                function getValueNum() {//公平站在目标角度获取最优选项
                    const linklist = getButtonLink();
                    if (linklist.includes(1) && linklist.includes(0)) {
                        if (player.getDamagedHp() > player.hp) return 0;
                        else return 1;
                    }
                    return 0;
                };
                return button.link === getValueNum();
            }).set("forced", true).forResult();
            if (chooseButton.bool) {
                const choices = chooseButton.links;
                if (choices.includes(0)) {
                    await player.recover();
                    await player.draw(2);
                } else if (choices.includes(1)) {
                    if (player.getExpansions('icetianze_new').length < player.maxHp) {
                        const drawNum = player.maxHp - player.getExpansions('icetianze_new').length;
                        const drawResult = await player.draw(drawNum).forResult();
                        if(drawResult.bool) {
                            const cards = player.getCards('hes');
                            const add符 = cards.filter(card => drawResult.cards.includes(card));
                            if(add符.length > 0) {
                                await player.addToExpansion(add符, 'giveAuto', player).set('gaintag',['icetianze_new']);
                            }
                        }
                    }
                }
            }
            const targets = game.players.filter(o => o.isIn() && o !== player);
            if(!player.hasSkill("iceshoujie_new_xintu")) player.addSkill("iceshoujie_new_xintu");
            if(targets.length > 0) {
                const prompt = setColor("〖授劫〗：请选择一名其他角色作为你的「信徒」！");
                const result = await player.chooseTarget(prompt, 1, (card, player, target) => {
                    return targets.includes(target);
                }).set('ai', (target) => {
                    if(get.attitude(player, target) >= 2) return 5;
                    else return 1;
                }).set("forced", true).forResult();
                if(result.bool) {
                    const target = result.targets[0];
                    player.line(target, 'thunder');
                    if(!player.storage.iceshoujie_new_xintu) player.storage.iceshoujie_new_xintu = false;
                    if(!target.storage.iceshoujie_new_xintu) target.storage.iceshoujie_new_xintu = false;
                    if(!player.storage.iceshoujie_信徒) player.storage.iceshoujie_信徒 = [];
                    player.storage.iceshoujie_信徒.push(target);
                }
            }
            player.storage.iceshoujie_new = true;
            player.awakenSkill("iceshoujie_new");
            player.removeSkill("iceshoujie_new");
        },
        ai: {
            combo: "icetianze_new",
        },
        subSkill:{
            xintu: {
                audio:"ext:银竹离火/audio/character/skill:2",
                mark: true,
                marktext: "<font color= #AFEEEE>信</font>",
                intro: {
                    content: function (storage, player) {
                        const 信徒 = player.storage.iceshoujie_信徒 || [];
                        if(信徒 && 信徒.length > 0) return setColor("〖授劫·信徒〗：" + 信徒.map(o => get.translation(o)).join("、") +  "。");
                        return setColor("〖授劫·信徒〗：无。");
                    },
                    markcount: function(storage, player) {
                        const num = player.storage?.iceshoujie_信徒.length || 0;
                        return num;
                    },
                    onunmark: true,
                    name: "<font color= #AFEEEE>授劫</font>",
                },
                trigger: {
                    global: ["damageBegin3","roundStart"],
                },
                locked: false,
                direct: true,
                async init (player, skill) {
                    if(!player.storage.iceshoujie_new_xintu) player.storage.iceshoujie_new_xintu = false;
                    if(!player.storage.iceshoujie_信徒) player.storage.iceshoujie_信徒 = [];
                },
                filter: function(event, player, name) {
                    if(name === "damageBegin3") {
                        const cards = player.getExpansions('icetianze_new');
                        if(!cards || cards.length == 0) return false;
                        if(!event.source || !event.num || !event.nature || !event.player) return false;
                        if(event.source === player) {
                            return !player.storage.iceshoujie_new_xintu;
                        } else {
                            const 信徒 = player.storage.iceshoujie_信徒 || [];
                            return 信徒.includes(event.source) && !event.source.storage.iceshoujie_new_xintu;
                        }
                    } else if(name === "roundStart") {
                        return true;
                    }
                },
                async content(event, trigger, player) {
                    const time = event.triggername;
                    if(time === "roundStart") {
                        const targets = game.players.filter(o => {
                            return o.storage.iceshoujie_new_xintu;
                        });
                        for(const target of targets) {
                            target.storage.iceshoujie_new_xintu = false;
                        }
                    } else if(time === "damageBegin3") {
                        const target = trigger.player, source = trigger.source, damageNum = trigger.num, nature = trigger.nature;
                        const prompt = setColor("〖授劫〗：是否要弃置一张「符」令" + get.translation(source) + "对" + get.translation(target) + "造成的" + get.cnNumber(damageNum) + "点" + get.translation(nature) + "属性伤害，再增加一点？");
                        const cards = player.getExpansions('icetianze_new');
                        if(!cards || cards.length == 0) return;
                        const chooseButton = await player.chooseCardButton(cards,prompt, 1).set("ai", function (button) {
                            return get.attitude(player, target) < 2;
                        }).forResult();
                        if (chooseButton.bool) {
                            player.logSkill("iceshoujie_new_xintu", target, "thunder");
                            if(!source.storage.iceshoujie_new_xintu) source.storage.iceshoujie_new_xintu = true;
                            const cards = chooseButton.links;
                            await player.discard(cards);
                            trigger.num ++;
                            game.log(player, "弃置一张", cards[0], "，并令", target, "即将受到的", damageNum, "点", nature, "属性伤害增加一点。");
                        }
                    }
                },
                sub: true,
                sourceSkill: "iceshoujie_new",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    //SE毛玠
    thunderbingqing:{
        audio:"ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #0088CC>秉清</font>",
        intro: {
            name:"<font color= #0088CC>秉清</font>",
            onunmark: true,
            mark:function(dialog, storage, player) {
                let result = "已使用的花色：";
                const usedsuits = player.thunderbingqing_usedsuits || [];
                if (usedsuits.length > 0) {
                    result += usedsuits.map(suit => get.translation(suit)).join('、');
                } else {
                    result += "无";
                }
                dialog.addText(result);
            },
            markcount:function(storage, player) {
                const usedsuits = player.thunderbingqing_usedsuits || [];
                return usedsuits.length;
            },
        },
        trigger:{
            player:["useCardAfter","respondAfter"],
        },
        locked:false,
        async init (player, skill) {
            if (!player.thunderbingqing_usedsuits) player.thunderbingqing_usedsuits = [];
            if (!player.thunderbingqing_viewAs) player.thunderbingqing_viewAs = 1;
            if (!player.thunderfengying) player.thunderfengying = { choiceOne: false, choiceTwo: false };
        },
        skillInfo: '1：令至多一名角色摸一张非此花色牌；2：令至多两名角色横置(若场上均已横置改为各重铸一张牌)；3：强化〖秉清〗直到该回合结束；4：弃置至多三名角色各一张牌，并获得至多等张同类型的牌。',
        filter(event, player, name) {
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const cardsuit = get.suit(event.card);
            if (!setsuits.includes(cardsuit)) return false;
            const usedsuits = player.thunderbingqing_usedsuits || [];
            return cardsuit && !usedsuits.includes(cardsuit) && setsuits.includes(cardsuit);
        },
        async cost(event, trigger, player) {
            const suit = get.suit(trigger.card);
            player.thunderbingqing_usedsuits.push(suit);
            const usedsuits = player.thunderbingqing_usedsuits;
            player.markSkill('thunderbingqing');
            const map = { bool:false, targets:[], choice: 0 };
            const usedsuitsNum = usedsuits.length;
            if (usedsuitsNum === 1 || usedsuitsNum === 2 || usedsuitsNum === 4) {
                let prompt = setColor("是否发动〖秉清〗：");
                let chooseNum = 0;
                /**  @type {Player[]} */
                let chooseTargets = [];
                const checkFliter = () =>{
                    const targets = game.players.filter(o => o.isIn());
                    switch(usedsuitsNum) {
                        case 1: 
                            if(targets.length > 0) {
                                chooseNum = 1;
                                prompt += "令至多一名角色摸一张非"+get.translation(suit)+"牌？";
                                chooseTargets = targets;
                                return true;
                            }
                            return false;
                        case 2:
                            if(targets.length > 0) {
                                const isAllLinked = targets.filter(o => o.isLinked()).length === targets.length;
                                const canRecastTargets = targets.filter(o => {
                                    const canRecastCards = o.getCards("he").filter(card => o.canRecast(card));
                                    return canRecastCards.length > 0;
                                });
                                chooseNum = !isAllLinked? Math.min(targets.length, 2) : Math.min(canRecastTargets.length, 2);
                                const prompt1 = "令至多" + get.cnNumber(chooseNum) + "名角色横置？";
                                const prompt2 = "令至多" + get.cnNumber(chooseNum) + "名角色各重铸一张牌？";
                                prompt += !isAllLinked? prompt1 : prompt2;
                                chooseTargets = !isAllLinked? targets : canRecastTargets;
                                if(chooseNum > 0) return true;
                                return false;
                            }
                            return false;
                        case 4: 
                            const candisTargets = targets.filter(o => {
                                const cards = o.getDiscardableCards(player, 'hej');
                                return cards.length > 0;
                            });
                            if(candisTargets.length > 0) {
                                chooseNum = Math.min(candisTargets.length, 3);
                                prompt += "弃置至多" + get.cnNumber(chooseNum) + "名角色各一张牌，并获得至多等张同类型的牌？";
                                chooseTargets = candisTargets;
                                return true;
                            }
                            return false;
                        default: 
                            return false;
                    }
                };
                if (!checkFliter()) return;
                const result = await player.chooseTarget(prompt, [1, chooseNum], (card, player, target) => {
                    return chooseTargets.includes(target);
                }).set('ai', (target) => {
                    const friends = chooseTargets.filter(o => get.attitude(player, o) >= 2);
                    const enemies = chooseTargets.filter(o => !friends.includes(o));
                    if(usedsuitsNum === 1) return get.attitude(player, target) >= 2;
                    if(usedsuitsNum === 2) {
                        const allPlayers = game.players.filter(o => o.isIn());
                        const isAllLinked = allPlayers.filter(o => o.isLinked()).length === allPlayers.length;
                        if(!isAllLinked) {
                            const enemies_unlinked = enemies.filter(o => !o.isLinked());
                            const enemies_islinked = enemies.filter(o => o.isLinked());
                            const friends_unlinked = friends.filter(o => !o.isLinked());
                            const friends_islinked = friends.filter(o => o.isLinked());
                            const sortTargets = enemies_unlinked.concat(friends_unlinked).concat(enemies_islinked).concat(friends_islinked);
                            const chooseValue = sortTargets.slice(0, chooseNum);
                            if(chooseValue.includes(target)) return 1;
                            else return 0;
                        } else {
                            const friends_canRecast = friends.filter(o => { 
                                const canRecastCards = o.getCards("he").filter(card => {
                                    return o.canRecast(card)
                                }).sort((a, b) => get.value(a, o) - get.value(b, o));
                                return canRecastCards.length > 0 && get.value(canRecastCards[0], o) < compareValue(o, 'shan');
                            });
                            const enemies_canRecast = enemies.filter(o => { 
                                const canRecastCards = o.getCards("he").filter(card => {
                                    return o.canRecast(card)
                                }).sort((a, b) => get.value(a, o) - get.value(b, o));
                                return canRecastCards.length > 0 && get.value(canRecastCards[0], o) >= compareValue(o, 'shan');
                            });
                            const chooseValue = friends_canRecast.concat(enemies_canRecast).slice(0, chooseNum);
                            if(chooseValue.includes(target)) return 1;
                            else return 0;
                        }
                    }
                    if(usedsuitsNum === 4) {
                        let hasBadjCards = [];
                        for (const friend of friends) {
                            const jcards = friend.getCards('j').filter(card => {
                                const effect = get.effect(friend, card, friend, friend);
                                return effect && effect < 0;
                            });
                            if (jcards.length > 0 && !hasBadjCards.includes(friend)) {
                                hasBadjCards.push(friend);
                            }
                        }
                        const chooseValue = hasBadjCards.concat(enemies).slice(0, chooseNum);
                        if(chooseValue.length < 3 && !chooseValue.includes(player)) {
                            chooseValue.push(player);
                            if(chooseValue.includes(target)) return 1;
                            else return 0;
                        }
                        if(chooseValue.includes(target)) return 1;
                        else return 0;
                    }
                }).forResult();
                if (result.bool) {
                    map.bool = true;
                    map.targets = result.targets;
                    map.choice = usedsuitsNum;
                }
            } else if (usedsuitsNum === 3) {
                map.bool = true;
                map.choice = 3;
            }
            if(map.bool) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const {bool, choice, targets} = event.cost_data;
            if(!bool) return;
            switch(choice) {
                case 1:
                    const suit = get.suit(trigger.card);
                    const setsuits = ['spade', 'heart', 'club', 'diamond'];
                    const getsuit = setsuits.filter(s => s != suit).randomGet();
                    await targets[0].specifyCards(getsuit);
                    break;
                case 2:
                    const allPlayers = game.players.filter(o => o.isIn());
                    const isAllLinked = allPlayers.filter(o => o.isLinked()).length === allPlayers.length;
                    if(!isAllLinked) {
                        for(const target of targets.sortBySeat(player)) {
                            await target.link(true);
                        }
                    } else {
                        for(const target of targets.sortBySeat(player)) {
                            const canRecastCards = target.getCards("he").filter(card => target.canRecast(card));
                            if(!canRecastCards || !canRecastCards.length) continue;
                            const prompt = setColor("〖秉清〗：请重铸一张牌。");
                            const result = await target.chooseCard(prompt, 'h', 1, (card) => {
                                return canRecastCards.includes(card);
                            }).set('ai', (card) => {
                                const sortedCards = canRecastCards.sort((a,b) => {
                                    return get.value(a,target) - get.value(b,target);
                                });
                                return card === sortedCards[0];
                            }).set('forced', true).forResult();
                            if(result.bool) {
                                await target.recast(result.cards);
                            }
                        }
                    }
                    break;
                case 3:
                    const prompt = setColor("强化了技能：〖秉清〗直到本回合结束。");
                    game.log(player, prompt);
                    break;
                case 4:
                    for(const target of targets.sortBySeat(player)) {
                        const result = await player.discardPlayerCard(target, 1, 'hej', true).forResult();
                        if (result.bool) {
                            const card = result.cards[0];
                            const type = get.type(card);
                            await player.specifyCards(type);
                        }
                    }
                    break;
            }
        },
        onChooseToUse(event) {
            if (!game.online) {//木牛BUG
                const bool = event.player.hasSkill("muniu_skill",null,null,false);
                if(bool) {
                    const cards = event.player.getVCards("e").filter(card => card.name == "muniu" && !card?.storage?.used);
                    event.set("muniu_skill", cards);
                }
            }
            if (!game.check() || !lib.config.auto_confirm || !_status.dying.length) {
                const player = event.player;
                const usedsuits = player.thunderbingqing_usedsuits || [];
                const used翻译 = usedsuits.length > 0 ? usedsuits.map(get.translation).join('、') : '无';
                event.prompt = setColor("〖秉清〗：" + used翻译 + "。");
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
                target:function (card, player, target) {

                },
                player:function (card, player, target) {

                },
            },
        },
        group: ["thunderbingqing_viewAs", "thunderbingqing_clear"],
        subSkill:{
            viewAs:{
                audio: "thunderbingqing",
                enable: ["chooseToUse", "chooseToRespond"],
                locked: false,
                async init (player, skill) {
                    if (!player.thunderbingqing_usedsuits) player.thunderbingqing_usedsuits = [];
                    if (!player.thunderbingqing_viewAs) player.thunderbingqing_viewAs = 1;
                    if (!player.thunderfengying) player.thunderfengying = { choiceOne: false, choiceTwo: false };
                },
                filter(event, player) {
                    const cards = player.getCards("hes");
                    if (!cards || !cards.length) return false;
                    if(player.thunderbingqing_usedsuits.length < 3 || player.thunderbingqing_viewAs <= 0) return false;
                    const filter = event.filterCard;
                    if(!filter || typeof filter !== "function") return false;
                    const natures = lib.inpile_nature || [];
                    const names = lib.inpile || [];
                    for (const name of names) {
                        const type = get.type(name);
                        if (type === "basic") {
                            if (name === "sha") {
                                if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) return true;
                                for (const nature of natures) {
                                    if (filter(get.autoViewAs({ name: name, nature: nature }, "unsure"), player, event)) return true;
                                }
                            } else {
                                if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) return true;
                            }
                        } else if (type === "trick") {
                            if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) return true;
                        }
                    }
                    return false;
                },
                chooseButton: {
                    dialog(event, player) {
                        const prompt = setColor("〖秉清〗：请选择视为使用或打出的牌：");
                        const filter = event.filterCard;
                        const natures = lib.inpile_nature || [];
                        const names = lib.inpile || [];
                        let list = [];
                        for (const name of names) {
                            const type = get.type(name);
                            if (type === "basic") {
                                if (name === "sha") {
                                    if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) list.push(["basic", '', name]);
                                    for (let nature of natures) {
                                        if (filter(get.autoViewAs({ name: name, nature: nature }, "unsure"), player, event)) list.push(["basic", '', name, nature]);
                                    }
                                } else {
                                    if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) list.push(["basic", '', name]);
                                }
                            } else if (type === "trick") {
                                if (filter(get.autoViewAs({ name: name, nature: "" }, "unsure"), player, event)) list.push(["trick", '', name]);
                            }
                        }
                        if (list.length == 0) return;
                        return ui.create.dialog(prompt, [list, "vcard"]);
                    },
                    check(button,lists) {
                        const player = _status.event.player;
                        let canUselist = [];
                        if (lists && lists.length > 0) {
                            for(let list of lists){
                                const vcard = {name: list.link[2], nature: list.link[3], isCard: true};
                                if (player.hasUseTarget(vcard) && player.hasValueTarget(vcard) && player.getUseValue(vcard) > 0) {
                                    canUselist.push(vcard);
                                }
                            }
                        }
                        if (canUselist.length > 0) {
                            const setCards = canUselist.sort((a, b) => player.getUseValue(b) - player.getUseValue(a));
                            return button.link[2] == setCards[0].name && button.link[3] == setCards[0].nature;
                        }
                    },
                    backup(links, player) {
                        return {
                            audio: "thunderbingqing",
                            popname: true,
                            filterCard(card, player, event) {
                                const cards = player.getCards("hes");
                                return cards.includes(card);
                            },
                            position: "hes",
                            selectCard: 1,
                            viewAs: { 
                                name: links[0][2], 
                                nature: links[0][3],
                                isCard: true,
                                thunderbingqing: true,
                            },
                            check(card) {
                                const player = _status.event.player;
                                const cards = player.getCards("hes").sort((a,b) => get.value(a,player) - get.value(b,player));
                                return card === cards[0] && get.name(card) !== 'tao';
                            },
                            precontent: async function (event, trigger, player) {
                                const result = event.result;
                                if(result.bool) {
                                    const Scard = result.cards[0];
                                    const suit = get.suit(Scard);
                                    const setsuits = ['spade', 'heart', 'club', 'diamond'];
                                    const getsuit = setsuits.filter(s => s != suit).randomGet();
                                    await player.specifyCards(getsuit);
                                    player.thunderbingqing_viewAs --;
                                }
                            },
                            onrespond: async function (event,player) {

                            },
                            onuse: async function (result, player) {

                            },
                        };
                    },
                    prompt: function (links, player) {
                        return "将一张牌当作" + (get.translation(links[0][3]) || "") + get.translation(links[0][2]) + "使用或打出，并摸一张非此花色牌。";
                    },
                },
                hiddenCard: function (player, name) {
                    if (!lib.inpile.includes(name)) return false;
                    if(player.thunderbingqing_usedsuits.length < 3 || player.thunderbingqing_viewAs <= 0) return false;
                    return player.getCards("hes").length > 0;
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
                    skillTagFilter(player, tag, arg) {
                        if(player.thunderbingqing_usedsuits.length < 3 || player.thunderbingqing_viewAs <= 0) return false;
                        return player.getCards("hes").length > 0;
                    },
                    order(item, player) {
                        if (player && _status.event.type == "phase") {
                            let order = 0;
                            const cards = player.getCards("hes");
                            if (!cards || !cards.length) return order;
                            if(player.thunderbingqing_usedsuits.length < 3 || player.thunderbingqing_viewAs <= 0) return order;
                            const canUselist = [];
                            const names = lib.inpile || [];
                            for (const name of names) {
                                const Vcard = {name: name, nature: '', isCard: true};
                                if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0) {
                                    canUselist.push(Vcard);
                                }
                            }
                            if (!canUselist || canUselist.length == 0) return order;
                            const ordernumlist = [];
                            for (const Vcard of canUselist) {
                                const Vorder = get.order(Vcard,player);
                                if (Vorder && Vorder > order && !ordernumlist.includes(Vorder)) {
                                    ordernumlist.push(Vorder);
                                }
                            }
                            if (!ordernumlist || ordernumlist.length == 0) return order;
                            return Math.min(...ordernumlist) + 0.5;
                        }
                        return get.player().getCards("hes").length > 0 ? 1.5 : 0;
                    },
                    result: {
                        player(player, target, card) {
                            if(player.thunderbingqing_usedsuits.length < 3 || player.thunderbingqing_viewAs <= 0) return 0;
                            if (_status.event.dying) return get.attitude(player, _status.event.dying);
                            return 1;
                        },
                    },
                },
                sub: true,
                sourceSkill: "thunderbingqing",
                "_priority": Infinity,
            },
            clear: {
                trigger: {
                    global: "phaseAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init (player, skill) {
                    if (!player.thunderbingqing_usedsuits) player.thunderbingqing_usedsuits = [];
                    if (!player.thunderbingqing_viewAs) player.thunderbingqing_viewAs = 1;
                    if (!player.thunderfengying) player.thunderfengying = { choiceOne: false, choiceTwo: false };
                },
                async content(event, trigger, player) {
                    player.thunderbingqing_usedsuits = [];
                    const { choiceOne, choiceTwo } = player.thunderfengying;
                    if(choiceOne && choiceTwo) {
                        player.thunderbingqing_viewAs = 2;
                    } else {
                        player.thunderbingqing_viewAs = 1;
                    }
                    player.markSkill('thunderbingqing');
                },
                sub: true,
                sourceSkill: "thunderbingqing",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    thunderfengying:{
        audio:"ext:银竹离火/audio/character/skill:2",
        trigger:{
            player:["thunderbingqingAfter"],
        },
        locked:false,
        usable:2,
        async init (player, skill) {
            if (!player.thunderbingqing_usedsuits) player.thunderbingqing_usedsuits = [];
            if (!player.thunderbingqing_viewAs) player.thunderbingqing_viewAs = 1;
            if (!player.thunderfengying) player.thunderfengying = { choiceOne: false, choiceTwo: false };
        },
        filter(event, player, name) {
            return player.thunderbingqing_usedsuits.length >= 4 && player.hasSkill('thunderbingqing');
        },
        async cost(event, trigger, player) {
            const map = { bool:false, targets:[], choice: 0 };
            const list = [
                setColor("〖选项一〗：令至多两名角色将手牌额定花色补齐，然后你本回合手牌不计入手牌上限。"),
                setColor("〖选项二〗：获得不同花色至多两张牌，然后重置〖秉清〗。"),
            ];
            const prompt = setColor("〖迎奉〗：请选择一项执行之：");
            const chooseButton = await player.chooseButton([prompt,
                [list.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", (button) => {
                if (button.link === 0) { 
                    return game.players.filter(o => o.isIn()).length > 0;
                } else if (button.link === 1) {
                    return player.hasSkill('thunderbingqing');
                }
            }).set("selectButton", 1).set("ai", (button) => {
                function getButtonLink() {//获取可选项
                    let linklist = [];
                    if (game.players.filter(o => o.isIn()).length > 0) linklist.push(0);
                    if (player.hasSkill('thunderbingqing')) linklist.push(1);
                    return linklist;
                };
                function getValueNum() {//获取最优项
                    const linklist = getButtonLink();
                    const { choiceOne, choiceTwo } = player.thunderfengying;
                    if(linklist.includes(0)) {
                        if(!choiceOne) return 0;
                        if(player.thunderbingqing_viewAs > 0) return 0;
                    }
                    if(linklist.includes(1)) {
                        if(!choiceTwo) return 1;
                        if(player.thunderbingqing_viewAs <= 0) return 1;
                    }
                    return -1;
                };
                if(getValueNum() === -1) return false;
                return button.link === getValueNum();
            }).forResult();
            if (chooseButton.bool) {
                const choices = chooseButton.links;
                if (choices.includes(0)) {
                    map.bool = true;
                    map.choice = 0;
                    const allPlayers = game.players.filter(o => o.isIn());
                    const chooseNum = Math.min(2, allPlayers.length);
                    const prompt1 = setColor("〖迎奉〗：请选择至多" + get.cnNumber(chooseNum) + "名角色令其将手牌调整至体力值上限，你的手牌上限+2。");
                    const result = await player.chooseTarget(prompt1, [1, chooseNum], (card, player, target) => {
                        return allPlayers.includes(target);
                    }).set('ai', (target) => {
                        if(get.attitude(player, target) >= 2) return 1;
                        else return 0;
                    }).set("forced", true).forResult();
                    if (result.bool) {
                        map.targets = result.targets;
                    }
                } else if (choices.includes(1)) {
                    map.bool = true;
                    map.choice = 1;
                }
            }
            if(map.bool) {
                event.result = {
                    bool: true,
                    targets: map.targets,//log日志
                    cost_data: map,
                };
            }
        },
        /**  @param {Player} player */
        async gainCardsBYsuits(player) {
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const missingSuits = setsuits.filter(suit => {
                const cards = player.getCards("h").filter(card => get.suit(card) === suit);
                return cards.length === 0;
            });
            if(missingSuits.length === 0) return [];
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
        },
        async content(event, trigger, player) {
            const { choiceOne, choiceTwo } = player.thunderfengying;
            const { bool, targets, choice } = event.cost_data;
            if(!bool) return;
            if(choice === 0) {
                if(!choiceOne) player.thunderfengying.choiceOne = true;
                if(targets && targets.length > 0) {
                    for(const target of targets) {
                        const cards = await get.info('thunderfengying').gainCardsBYsuits(target);
                        if(cards && cards.length > 0) {
                            await target.gain(cards, "gain2");
                        }
                    }
                }
                if(!player.hasSkill('thunderfengying_buff')) {
                    player.addTempSkill('thunderfengying_buff');
                }
            } else if(choice === 1) {
                if(!choiceTwo) player.thunderfengying.choiceTwo = true;
                await player.gainCardsSuits(2);
                const restoreSkill = async () => {
                    if(!player.hasSkill('thunderbingqing')) return;
                    player.thunderbingqing_usedsuits = [];
                    const { choiceOne, choiceTwo } = player.thunderfengying;
                    if(choiceOne && choiceTwo) {
                        player.thunderbingqing_viewAs = 2;
                    } else {
                        player.thunderbingqing_viewAs = 1;
                    }
                    player.markSkill('thunderbingqing');
                };
                await restoreSkill();
            }
        },
        subSkill:{
            buff: {
                mark: true,
                marktext: "<font color= #0088CC>迎奉</font>",
                intro: {
                    name:"<font color= #0088CC>迎奉</font>",
                    onunmark: true,
                    content: function(storage, player, skill) {
                        return "本回合手牌不计入手牌上限。";
                    },
                },
                mod:{
                    ignoredHandcard: function(card, player) {
                        return true;
                    },
                    cardDiscardable: function(card, player, name) {
                        if (name == "phaseDiscard") {
                            return false;
                        }
                        return true;
                    },
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "thunderfengying",
                "_priority": Infinity,
            },
        },
        "_priority":0,
    },
    //SE孙鲁班
    waterjiaoman: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod:{
            maxHandcard:function (player, num) {
                return num + player.countSkills().length;
            },
        },
        mark:true,
        marktext:"<font color= #48D1CC>权欲</font>",
        intro:{
            content:function(storage, player) {
                let nummark = player.countMark('waterjiaoman');
                return '<font color= #48D1CC>当前权欲值：</font>' + nummark;
            },
            name:"<font color= #48D1CC>权欲</font>",
        },
        trigger: {
            global: [
                "gainEnd","loseAsyncEnd",
                "loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter",
                "damageAfter",
            ],
        },
        async init(player, skill) {
            player.logSkill('waterjiaoman');
            await get.info('waterjiaoman').updateMark(player,get.info('waterjiaoman').quanyuBegin);
        },
        async onremove(player, skill) {
            const yanshengSkills = ["waterzenhui","waterxieming","waterfuxiong","waterzhanqing"];
            for(const skill of yanshengSkills) {
                if (player.hasSkill(skill,null,null,false)) await player.removeSkill(skill);
            }
        },
        one:["gainEnd","loseAsyncEnd"],
        two:["loseAfter","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        three:["damageAfter"],
        quanyuBegin:15,
        quanyuMax:99,
        locked:true,
        forced:true,
        async updateMark(player,num){
            const maxNum = player.storage.waterzhanqing? 75 : get.info('waterjiaoman').quanyuMax;
            const markNum = player.countMark('waterjiaoman');
            if(markNum >= maxNum || typeof num!== 'number' || num <= 0) return 0;
            const addNum = Math.min(num,maxNum-markNum);
            player.addMark('waterjiaoman',Math.min(num,maxNum-markNum));
            return addNum;
        },
        filter: function(event, player, name) {
            const maxNum = player.storage.waterzhanqing? 75 : get.info('waterjiaoman').quanyuMax;
            if(player.countMark('waterjiaoman') >= maxNum) return false;
            const skillInfo = get.info('waterjiaoman');
            if(skillInfo.one.includes(name)) {
                const cards = event.getg(player);
                return cards && cards.length > 0;
            } else if(skillInfo.two.includes(name)) {
                const evt = event?.getl(player);
                return evt && evt.es && evt.es.length > 0;
            } else if(skillInfo.three.includes(name)) {
                const key1 = !event.card;
                const key2 = event.card && event.cards && event.cards.length === 0;
                const key3 = event.card && event.card.cards && event.card.cards.length === 0;
                if(!event.num || event.num <= 0) return false;
                if(key1 || key2 || key3) return true;
                return false;
            }
            return false;
        },
        derivation:["waterzenhui","waterxieming","waterfuxiong","waterzhanqing","waterjiaoman_FAQ"],
        async content(event, trigger, player) {
            const Time = event.triggername;
            const {one, two, three, updateMark} = get.info('waterjiaoman');
            if(one.includes(Time)) {
                await updateMark(player,10);
            } else if(two.includes(Time)) {
                await updateMark(player,15);
            } else if(three.includes(Time)) {
                await updateMark(player,20);
            }
            const nummark = player.countMark('waterjiaoman');
            if(nummark >= 25) {
                if(!player.hasSkill('waterzenhui')) player.addSkill('waterzenhui');
            }
            if(nummark >= 50) {
                if(!player.hasSkill('waterxieming')) player.addSkill('waterxieming');
            }
            if(nummark >= 75) {
                if(!player.hasSkill('waterfuxiong')) player.addSkill('waterfuxiong');
            }
            if(nummark >= 99 && !player.storage.waterzhanqing) {
                if(!player.hasSkill('waterzhanqing')) player.addSkill('waterzhanqing');
            }
        },
        "_priority": 0,
    },
    waterzenhui: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player:['phaseUseBegin'],
        },
        async init(player, skill) {

        },
        locked: false,
        async getyishi(player){
            const map = { no:[], yes:[] };
            const canyishis = game.filterPlayer(o => o.isIn() && o.getCards('he').length > 0).sortBySeat(player);
            const getnos = game.filterPlayer().filter(o => !canyishis.includes(o));
            let getyishis = [];
            for(const target of canyishis) {
                const prompt = setColor("〖谮毁〗：是否参与议事？");
                const result = await target.chooseBool(prompt).set('ai', function() {
                    if(target.hasSkill('waterzenhui')) return true;
                    return Math.random() < 0.85;
                }).forResult();
                if (result.bool) {
                    target.chat('我选择参与〖议事〗。')
                    getyishis.push(target);
                } else {
                    target.chat('不参与！！！')
                }
            }
            const others = canyishis.filter(o => o.isIn() &&!getyishis.includes(o));
            map.no = getnos.concat(others);
            map.yes = getyishis;
            return map;
        },
        filter: function(event, player, name) {
            if(!player.hasSkill('waterjiaoman')) return false;
            if(player.countMark('waterjiaoman') < 25) return false;
            return game.filterPlayer(o => o.isIn() && o.getCards('he').length > 0);
        },
        async cost(event, trigger, player) {
            const {no,yes} = await get.info('waterzenhui').getyishi(player);
            if(yes.length > 0) {
                const result = await player.chooseToDebate(yes).forResult();
                if(result && result.opinion && typeof result.opinion === "string") {
                    event.result = {
                        bool: true,
                        targets: result.targets,//log日志
                        cost_data: {
                            color: result.opinion,
                            targets: result.targets,
                            others: no,
                        }
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { color, targets, others } = event.cost_data;
            let prompt;
            const red = color && color === "red" && others && others.length > 0;
            const black = color && color === "black" && targets && targets.length > 0;
            if(red) {
                prompt = setColor("〖谮毁〗：是否选择一名未进行议事的角色，对其造成两点伤害？");
            } else if(black) {
                await player.draw(3);
                prompt = setColor("〖谮毁〗：是否选择一名已进行议事的角色，令其非锁定技失效直到你的回合结束？");
            }
            if(red || black) {
                const resultTarget = await player.chooseTarget(prompt, 1, function (card, player, target) {
                    if(red) {
                        return others.includes(target);
                    } else if(black) {
                        return targets.includes(target);
                    }
                    return false;
                }).set('ai', function (target) {
                    if(red) {
                        return get.damageEffect(target, player, player, "damage") > 0;
                    } else if(black) {
                        return get.attitude(player, target) < 2;
                    }
                    return false;
                })/*.set('forced', true)*/.forResult();
                if (resultTarget.bool) {
                    const target = resultTarget.targets[0];
                    if(red) {
                        player.line(target, "fire");
                        await target.damage(2, 'nocard', player);
                    } else if(black) {
                        player.line(target, "thunder");
                        await target.addTempSkill('fengyin');
                    }
                }
            }
        },
        group: "waterzenhui_debate",
        subSkill: {
            debate: {
                audio: "waterzenhui",
                trigger: {
                    global: "debateShowOpinion",
                },
                filter(event, player) {
                    return event.targets.includes(player) && event.opinions.some(i => event[i].flat().includes(player));
                },
                forced: true,
                locked: false,
                content() {
                    const ops = trigger.opinions.filter(i => trigger[i].flat().includes(player));
                    for (const op of ops) {
                        for (const list of trigger[op]) {
                            if (list[0] === player) {
                                const color = typeof list[1] == "string" ? list[1] : get.color(list[1], list[0]);
                                trigger[op].push([player, color]);
                                game.log(player, "的", "#g" + get.translation(color) + "意见+1");
                                break;
                            }
                        }
                    }
                },
                sub: true,
                sourceSkill: "waterzenhui",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
    waterxieming: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player:['phaseEnd','damageEnd'],
        },
        locked: false,
        async init(player, skill) {
            if(!player.waterfuxiong) player.waterfuxiong = { usedChars: [], nowChars: [], usedSkills: [] };
        },
        filter: function(event, player) {
            if(!player.hasSkill('waterjiaoman')) return false;
            if(player.countMark('waterjiaoman') < 50) return false;
            return player.countSkills().length > 0 || (game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player).length > 0 && player.getCards('h').length > 0);
        },
        async cost(event, trigger, player) {
            const map = { getshowNums: [], targets: [] };
            const lists = [
                setColor("〖选项一〗：失去武将牌上一个技能并摸两张牌展示之。"),
                setColor("〖选项二〗：选择一名其他角色与你各展示一张手牌。"),
                setColor("若如此做：你可弃置一名角色区域内一张牌其摸一张牌，若此牌点数处于展示牌点数之间/之外，随机装备一张装备牌/随机获得一张与之点数相同的牌。"),
            ];
            const prompt = setColor("〖挟名〗：请选择执行项：");
            const result = await player.chooseButton([prompt,
                [lists.map((item, i) => {return [i, item];}),"textbutton",],
            ]).set("filterButton", function (button) {
                if (button.link === 0) {
                    return player.countSkills().length > 0;
                } else if (button.link === 1) {
                    return game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player).length > 0 && player.getCards('h').length > 0;
                } else if (button.link === 2) {
                    return false;
                }
            }).set("selectButton", 1).set("ai", function (button) {
                    function getlinksNum () {
                        let links = [];
                        if (player.countSkills().length > 0) links.push(0);
                        if (
                            game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player).length > 0 && 
                            player.getCards('h').length > 0
                        ) links.push(1);
                        return links;
                    }
                    function getValueLinks() {
                        const links = getlinksNum();
                        if (links.length === 0) return -1;
                        const getskills = player.countSkills();
                        if(getskills.includes('waterzhanqing') && player.waterzhanqing_guanghuan) return 0;
                        const setSkills = ["waterjiaoman","waterzenhui","waterxieming","waterfuxiong","waterzhanqing"];
                        const otherSkills = getskills.filter(skill=> !setSkills.includes(skill));
                        if(otherSkills && otherSkills.length > 0) return 0;
                        if(links.includes(1)) return 1;
                        return -1;
                    }
                    if (getValueLinks() === -1) return false;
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
                    const getskills = player.countSkills();
                    const prompt = setColor("〖挟名〗：失去武将牌上一个技能并摸两张牌展示之。");
                    const Controlresult = await player.chooseControl(getskills).set('prompt', prompt).set ("ai", () => {
                        if(getskills.includes('waterzhanqing') && player.waterzhanqing_guanghuan) return 'waterzhanqing';//第一条！
                        const setSkills = ["waterjiaoman","waterzenhui","waterxieming","waterfuxiong","waterzhanqing"];
                        const otherSkills = getskills.filter(skill=> !setSkills.includes(skill));
                        if(otherSkills && otherSkills.length > 0) {
                            return otherSkills[Math.floor(Math.random()*otherSkills.length)];
                        } else {
                            if(getskills.includes('waterzhanqing')) return 'waterzhanqing';
                            if(getskills.includes('waterfuxiong')) return 'waterfuxiong';
                            if(getskills.includes('waterxieming')) return 'waterxieming';
                            if(getskills.includes('waterzenhui')) return 'waterzenhui';
                            return getskills.randomGet();
                        }
                    }).set("forced", true).forResult();
                    await player.removeSkill(Controlresult.control);
                    const usedSkills = player.waterfuxiong?.usedSkills || [];
                    if(usedSkills && !usedSkills.includes(Controlresult.control)) player.waterfuxiong?.usedSkills.push(Controlresult.control);
                    if(player.hasSkill('waterfuxiong')) player.markSkill('waterfuxiong');
                    game.log(player, "失去了技能", '#g【' +  get.translation(Controlresult.control) + '】');
                    const drawResult = await player.draw(2).forResult();
                    if(drawResult.bool) {
                        const cards = drawResult.cards.sort((a, b) => a.number - b.number);
                        const numbers = cards.map(card => card?.number || 0);
                        const prompt = setColor(get.translation(player) + "发动了〖挟名〗：展示牌的点数分别为：" + numbers.join("、") + "。");
                        await player.showCards(cards, prompt);
                        map.getshowNums.push(...numbers);
                        map.targets.push(player);
                    }
                } else if (choices.includes(1)) {
                    const prompt = setColor("〖挟名〗：选择一名其他角色与你随机展示一张手牌。");
                    const resultTarget = await player.chooseTarget(prompt, 1, function (card, player, target) {
                        return game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player).includes(target);
                    }).set('ai', function (target) {
                        const targets = game.filterPlayer(o => o.isIn() && o.getCards('h').length > 0 && o !== player);
                        const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a, b) => {
                            const a_hs = a.getCards('h').length, b_hs = b.getCards('h').length;
                            const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                            if (a_hs !== b_hs) return a_hs - b_hs;
                            if (a_es !== b_es) return a_es - b_es;
                            return a.hp - b.hp;
                        });
                        if(enemies && enemies.length > 0) {
                            return target === enemies[0];
                        } else {
                            return target === targets[Math.floor(Math.random() * targets.length)]
                        }
                    }).set('forced', true).forResult();
                    if (resultTarget.bool) {
                        const target = resultTarget.targets[0];
                        const randomCard1 = player.getCards('h').randomGet();
                        if(randomCard1){
                            const num1 = randomCard1?.number || 0;
                            const prompt1 = setColor(get.translation(player) + "发动了〖挟名〗：随机展示牌的点数为：" + num1 + "。");
                            await player.showCards(randomCard1, prompt1);
                        }
                        const randomCard2 = target.getCards('h').randomGet();
                        if(randomCard2){
                            const num2 = randomCard2?.number || 0;
                            const prompt2 = setColor(get.translation(target) + "因〖挟名〗：随机展示牌的点数为：" + num2 + "。");
                            await target.showCards(randomCard2, prompt2);
                        }
                        if (randomCard1 && randomCard2) {
                            const numbers = [randomCard1, randomCard2].map(card => card?.number || 0).sort((a, b) => a - b);
                            map.getshowNums.push(...numbers);
                            map.targets.push(player, target);
                        }
                    }
                } else {
                    return;
                }
            }
            const targets = game.filterPlayer(o => {
                const cards = o.getDiscardableCards(player, 'hej');
                return o.isIn() && cards.length > 0;
            });
            if(map.getshowNums.length > 0 && targets && targets.length > 0) {
                const prompt = setColor("〖挟名〗：是否选择弃置一名角色区域内一张牌其摸一张牌，若此牌点数处于展示牌点数之间/之外，你随机装备一张装备牌/随机获得一张与之点数相同的牌。");
                const resultTarget = await player.chooseTarget(prompt, 1, function (card, player, target) {
                    return targets.includes(target);
                }).set('ai', function (target) {
                    const friends = targets.filter(o => get.attitude(player, o) >= 2);
                    const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a, b) => {
                        const a_hs = a.getCards('h').length, b_hs = b.getCards('h').length;
                        const a_es = a.getCards('e').length, b_es = b.getCards('e').length;
                        if (a_hs !== b_hs) return a_hs - b_hs;
                        if (a_es !== b_es) return a_es - b_es;
                        return a.hp - b.hp;
                    });
                    let hasBadjCards = [];
                    for (const friend of friends) {
                        const jcards = friend.getCards('j').filter(card => {
                            const effect = get.effect(friend, card, friend, friend);
                            return effect && effect < 0;
                        });
                        if (jcards.length > 0 && !hasBadjCards.includes(friend)) {
                            hasBadjCards.push(friend);
                        }
                    }
                    if (hasBadjCards.length > 0) return target === hasBadjCards[0];//优先帮助友方解决判定区卡牌。
                    let equips = [];
                    for (const enemy of enemies) {
                        const cards = enemy.getDiscardableCards(player, 'hej');
                        for (let i = 0; i < cards.length; i++) {
                            if (get.equipValue(cards[i]) >= 6) {
                                equips.push(enemy);
                            }
                        }
                    }
                    if (equips.length > 0) return target === equips[0];
                    if (enemies && enemies.length > 0) return target === enemies[0];
                    return target === targets[Math.floor(Math.random() * targets.length)];
                }).set('forced', true).forResult();
                if (resultTarget.bool) {
                    const target = resultTarget.targets[0];
                    if(!map.targets.includes(target)) map.targets.push(target);
                    event.result = {
                        bool: true,
                        targets: map.targets,//log日志
                        cost_data: {
                            numbers: map.getshowNums,
                            targets: resultTarget.targets,
                        }
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { numbers, targets } = event.cost_data;
            if(numbers && numbers.length > 0 && targets && targets.length > 0) {
                const target = targets[0];
                player.line(target,'fire');
                const Tcards = target.getDiscardableCards(player, 'hej');
                if (Tcards && Tcards.length > 0) {
                    const result = await player.discardPlayerCard(target, 'hej', true, 1).forResult();
                    if(result.bool) {
                        const card = result.cards[0];
                        await target.draw(1);
                        const num = card?.number || 0;
                        const min = Math.min(...numbers);
                        const max = Math.max(...numbers);
                        if (num >= min && num <= max) {
                            game.log(player,'弃置的卡牌',card,'点数',num,'处于展示牌的点数之间，随机装备一张装备牌。');
                            const equipCards = await player.specifyCards("equip");
                            if (equipCards.length > 0) {
                                if (player.canEquip(equipCards[0], true)) await player.equip(equipCards[0]);
                            }
                        } else {
                            game.log(player,'弃置的卡牌',card,'点数',num,'处于展示牌的点数之外，随机获得一张与之点数相同的牌。');
                            const numberCards = await player.specifyCards(num);
                        }
                    }
                }
            }
        },
        "_priority": 0,
    },
    waterfuxiong: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #48D1CC>赴凶</font>",
        intro:{
            mark:function (dialog, storage, player) {
                const nowChars = player.waterfuxiong?.nowChars;
                const setButton = get.info('waterfuxiong').$createButton;
                if (nowChars && nowChars.length > 0) {
                    dialog.addText("正在协战：");
                    dialog.addSmall([nowChars, (item, type, position, noclick, node) => 
                        setButton(item, type, position, noclick, node)
                    ]);
                } else {
                    dialog.addText("暂无协战武将！");
                }
            },
            markcount:function (storage, player) {
                const nowChars = player.waterfuxiong?.nowChars;
                return nowChars? nowChars.length : 0;
            },
            onunmark: true,
            name: "<font color= #48D1CC>赴凶</font>",
        },
        enable: ["phaseUse"],
        usable: 1,
        locked: false,
        async init(player, skill) {
            if(!player.waterfuxiong) player.waterfuxiong = { usedChars: [], nowChars: [], usedSkills: [] };
            if(!player.waterfuxiong_playerEnabled) player.waterfuxiong_playerEnabled = [];
            player.markSkill('waterfuxiong');
            player.addSkill("waterfuxiong_clear");
        },
        async onremove(player, skill) {
            //player.removeSkill("waterfuxiong_clear");
        },
        filter(event, player) {
            if(!player.hasSkill('waterjiaoman')) return false;
            if(player.countMark('waterjiaoman') < 75) return false;
            const targets = game.filterPlayer(o => {
                return o.isIn() && player.canCompare(o) && o !== player;
            });
            return targets.length > 0;
        },
        filterTarget(card, player, target) {
            return player.canCompare(target) && player !== target;
        },
        selectTarget: 1,
        logTarget: "target",
        line: "fire",
        skillsTypes: ["锁定技","主公技","限定技","觉醒技","转换技","隐匿技","宗族技","势力技","使命技","蓄力技","阵法技","主将技","副将技","君主技","蓄能技","Charlotte","昂扬技","持恒技","连招技","威主技"],
        bannedTypes: ["主公技","限定技","觉醒技","隐匿技","势力技","使命技","阵法技","主将技","副将技","君主技","Charlotte","威主技"],
        filterSkills(skillxx) {
            const infos = get.info(skillxx);
            if(!infos) return [];
            const bannedTypes = get.info("waterfuxiong").bannedTypes;
            const categories = get.skillCategoriesOf(skillxx, get.player());
            if(categories.some(c => bannedTypes.includes(c))) return [];
            return [skillxx];
        },
        $createButton(item, type, position, noclick, node) {
            node = ui.create.buttonPresets.character(item, "character", position, noclick);
            const info = lib.character[item] || get.character(item);
            const getSkills = () => {
                const getSkills = [];
                if(info) {
                    const skills = info.skills;
                    if(skills && skills.length) {
                        const filterSkills = skills.filter((skill) => {
                            const filterSkills = get.info("waterfuxiong").filterSkills;
                            const usedSkills = get.player().waterfuxiong?.usedSkills || [];
                            return filterSkills(skill).includes(skill) && !usedSkills.includes(skill)
                        });
                        getSkills.push(...filterSkills);
                    }
                }
                return getSkills;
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
        setfuxiong() {
            let setWugroup = [];
            const seenPlayers = new Set();
            const setlist = [
                'standard', 'shenhua', 'yijiang', 'refresh',
                'sp', 'sp2', 'newjiang', 'onlyOL',
                'yingbian', 'clan', 'huicui', 'xianding',
                'mobile', 'shiji', 'sb', 'tw',
            ];
            const Packs = lib.characterPack;
            for (const packName of setlist) {
                if (!Packs[packName]) continue;
                for (let characterName in Packs[packName]) {
                    const fanyi = lib.translate[characterName];
                    if (fanyi && fanyi.includes('孙鲁班')) continue;
                    if (!fanyi) continue;
                    const info = Packs[packName][characterName];
                    if (info) {
                        const group = info.group;
                        if (group && group === 'wu' && info.skills && Array.isArray(info.skills) && info.skills.length > 0) {
                            const skills = info.skills.filter((skill) => {
                                const filterSkills = get.info("waterfuxiong").filterSkills;
                                const usedSkills = get.player().waterfuxiong?.usedSkills || [];
                                return filterSkills(skill).includes(skill) && !usedSkills.includes(skill)
                            });
                            if (skills.length > 0) {
                                const gamePlayersNmaes = game.players.map(o => o.name);
                                if (!seenPlayers.has(characterName) && !gamePlayersNmaes.includes(characterName)) {
                                    setWugroup.push(characterName);
                                    seenPlayers.add(characterName);
                                }
                            }
                        }
                    }
                }
            }
            return setWugroup;
        },
        fisherYatesShuffle: function (arr) {
            const array = [...arr];
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        },
        async content(event, trigger, player) {
            const fisherYatesShuffle = get.info('waterfuxiong').fisherYatesShuffle;
            const targets = event.targets;
            const randomCard = targets[0].getCards('h').randomGet();
            const gettype = get.type(randomCard);
            if(!player.waterfuxiong_playerEnabled.includes(targets[0])) player.waterfuxiong_playerEnabled.push(targets[0]);
            const result = await player.chooseToCompare(targets[0]).forResult();
            if(result.bool) {//赢
                const {usedChars, nowChars, usedSkills} = player.waterfuxiong;
                const setWugroup = get.info('waterfuxiong').setfuxiong().filter(c => !usedChars.includes(c));
                if(setWugroup.length > 0) {
                    const setButton = get.info('waterfuxiong').$createButton;
                    const lists = fisherYatesShuffle(setWugroup).slice(0, 3);
                    if(lists.length === 0) return;
                    const prompt = setColor("〖赴凶〗：请选择一个武将获得其全部技能直到你下个出牌阶段开始时。");
                    const chooseButton = await player.chooseButton([prompt,
                        [lists, (item, type, position, noclick, node) => setButton(item, type, position, noclick, node)],
                        [1, 1],
                    ]).set("selectButton", 1).set("forced", true).set("ai", function (button) {
                        function getValueLinks() {
                            const charactersWithSkills = lists.map(name => {
                                const info = lib.character[name] || get.character(name);
                                if (info) {
                                    const skills = info.skills;
                                    if(skills && skills.length) {
                                        const getSkills = skills.filter((skill) => {
                                            const filterSkills = get.info("waterfuxiong").filterSkills;
                                            const usedSkills = player.waterfuxiong?.usedSkills || [];
                                            return filterSkills(skill).includes(skill) && !usedSkills.includes(skill);
                                        });
                                        return { name, skillCount: getSkills.length };
                                    }
                                }
                                return { name, skillCount: 0 };
                            });
                            charactersWithSkills.sort((a, b) => b.skillCount - a.skillCount);
                            return charactersWithSkills.map(item => item.name);
                        }
                        return button.link === getValueLinks()[0];
                    }).forResult();
                    if (chooseButton.bool) {
                        const name = chooseButton.links[0];
                        player.waterfuxiong.nowChars = [name];
                        const info = lib.character[name] || get.character(name);
                        const skills = info.skills.filter((skill) => {
                            const filterSkills = get.info("waterfuxiong").filterSkills;
                            const usedSkills = get.player().waterfuxiong?.usedSkills || [];
                            return filterSkills(skill).includes(skill) && !usedSkills.includes(skill)
                        });
                        if(skills.length > 0) {
                            const namefanyi = get.translation(name);
                            const skillsfanyi = "「" + skills.map(i => get.translation(i)).join("丨") + "」";
                            for(const skill of skills) {
                                player.addSkill(skill);
                            }
                            const prompt = setColor("获得了吴势力武将〖" + namefanyi + "〗的暂时协战，协战技能为：" + skillsfanyi + "。");
                            game.log(player, prompt);
                        }
                        player.markSkill('waterfuxiong');
                    }
                }
                await player.specifyCards(gettype);
            } else if (result.tie) {
                return;
            } else {//输
                const [p1, p2] = [player, targets[0]];
                const [cardsP1H, cardsP2H] = [p1.getCards('h'), p2.getCards('h')];
                const [cardsP1E, cardsP2E] = [p1.getCards('e'), p2.getCards('e')];
                const allH = fisherYatesShuffle([...cardsP1H, ...cardsP2H]);
                const allE = fisherYatesShuffle([...cardsP1E, ...cardsP2E]);
                async function distributeCards(cards, receiver, equip = false) {
                    if (cards.length === 0) return;
                    await receiver.gain(cards, "giveAuto", "bySelf");
                    if (equip) {
                        for (const card of cards) {
                            if(receiver.canEquip(card, true)) await receiver.equip(card);
                        }
                    }
                }
                const splitIndexH = Math.ceil(allH.length / 2);
                const gainH1 = allH.slice(0, splitIndexH);
                const gainH2 = allH.slice(splitIndexH);

                const splitIndexE = Math.ceil(allE.length / 2);
                const gainE1 = allE.slice(0, splitIndexE);
                const gainE2 = allE.slice(splitIndexE);

                await distributeCards(gainH1, p1);
                await distributeCards(gainH2, p2);
                await distributeCards(gainE1, p1, true);
                await distributeCards(gainE2, p2, true);
                const getNowCards_gettype = player.getCards('he').filter(c => get.type(c) === gettype);
                if(getNowCards_gettype.length > 0) {
                    await player.chooseToDiscard(1, 'he', true, function(card) {
                        return get.type(card) === gettype;
                    });
                }
                player.addTempSkill('waterfuxiong_buff',{ player:'phaseUseEnd'});
            }
        },
        setUsefuxiong(player) {
            let getValueTargets = [];
            const cardsP = player.getCards('h').sort((a, b) => b.number - a.number);
            if(!cardsP || cardsP.length === 0) return getValueTargets;

            const targets = game.filterPlayer(o => o.isIn() && player.canCompare(o) && o !== player);
            if(!targets || targets.length === 0) return getValueTargets;

            const enemies = targets.filter(o => get.attitude(player, o) < 2).sort((a, b) =>{
                const cardsA = a.getCards('he'), cardsB = b.getCards('he');
                if(cardsA.length !== cardsB.length) return cardsB.length - cardsA.length;
                return a.hp - b.hp;
            });
            if(enemies.length > 0) {
                const filters = enemies.filter(o => o.getCards('he').length >= player.getCards('he').length + 2);
                if(filters.length > 0 && enemies.length > 1) {
                    getValueTargets = [filters[0]];
                } else {
                    for(const target of enemies) {
                        const cardsT = target.getCards('h').sort((a, b) => b.number - a.number);
                        if(cardsP[0].number > cardsT[0].number) {
                            getValueTargets = [target];
                            break;
                        }
                    }
                }
            }
            if(getValueTargets.length === 0) {
                const friends = targets.filter(o => get.attitude(player, o) >= 2).sort((a, b) =>{
                    const cardsA = a.getCards('he'), cardsB = b.getCards('he');
                    if(cardsA.length !== cardsB.length) return cardsB.length - cardsA.length;
                    return b.hp - a.hp;
                });
                if(friends.length > 0) {
                    getValueTargets = [friends[0]];
                }
            }
            return getValueTargets;
        },
        ai: {
            order: 15,
            threaten: 1.5,
            result: {
                target: function (player, target, card) {
                    const targets = get.info('waterfuxiong').setUsefuxiong(player);
                    if(targets && targets.length > 0 && targets.includes(target)) {
                        return get.attitude(player, target);
                    } else {
                        return 0;
                    }
                },
            },
        },
        subSkill:{
            buff:{
                mod: {
                    targetInRange: (card, player, target) => {
                        if(player.isPhaseUsing()) return true;
                    },
                    cardUsable: (card, player,num) => {
                        if(player.isPhaseUsing()) return Infinity;
                    },
                    playerEnabled: (card, player, target) => {
                        const targets = player.waterfuxiong_playerEnabled || [];
                        if (targets.length > 0) {
                            if (targets.includes(target) && player.isPhaseUsing()) return false;
                        }
                    },
                },
                async init(player, skill) {
                    if(!player.waterfuxiong_playerEnabled) player.waterfuxiong_playerEnabled = [];
                },
                onremove: function(player, skill) { 
                    if(!player.waterfuxiong_playerEnabled) player.waterfuxiong_playerEnabled = [];
                    player.waterfuxiong_playerEnabled = [];
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                sub: true,
                sourceSkill: "waterfuxiong",
                "_priority": Infinity,
            },
            clear: {
                trigger: {
                    player: ["phaseUseBegin","phaseUseEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                nopop: true,
                silent: true,
                forced:true,
                async init(player, skill) {
                    if(!player.waterfuxiong) player.waterfuxiong = { usedChars: [], nowChars: [], usedSkills: [] };
                    if(!player.waterfuxiong_playerEnabled) player.waterfuxiong_playerEnabled = [];
                },
                filter(event, player,name) {
                    if(name === "phaseUseBegin") {
                        return player.waterfuxiong?.nowChars.length > 0;
                    } else if(name === "phaseUseEnd") {
                        return player.waterfuxiong_playerEnabled.length > 0;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if(Time === "phaseUseBegin") {
                        const name = player.waterfuxiong.nowChars[0];
                        const info = lib.character[name] || get.character(name);
                        const skills = info.skills.filter((skill) => {
                            const filterSkills = get.info("waterfuxiong").filterSkills;
                            const usedSkills = player.waterfuxiong?.usedSkills || [];
                            return filterSkills(skill).includes(skill) && !usedSkills.includes(skill)
                        });
                        let getSkills = [];
                        if(skills.length > 0) {
                            for(const skill of skills) {
                                if(player.hasSkill(skill)) {
                                    getSkills.push(skill);
                                    player.removeSkill(skill);
                                }
                            }
                        }
                        const namefanyi = get.translation(name);
                        let skillsfanyi = "无";
                        if(getSkills.length > 0) {
                            skillsfanyi = "「" + getSkills.map(i => get.translation(i)).join("丨") + "」";
                        }
                        player.markSkill('waterfuxiong');
                        const prompt = setColor("失去了吴势力武将〖" + namefanyi + "〗的协战，失去技能为：" + skillsfanyi + "。");
                        game.log(player, prompt);
                    } else if(Time === "phaseUseEnd") {
                        player.waterfuxiong_playerEnabled = [];
                    }
                },
                sub: true,
                sourceSkill: "waterfuxiong",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    waterzhanqing: {
        audio: "ext:银竹离火/audio/character/skill:2",
        enable: ["phaseUse"],
        limited: true,
        skillAnimation: "epic",
        animationColor: "fire",
        locked: false,
        async init(player, skill) {
            if(!player.storage.waterzhanqing) player.storage.waterzhanqing = false;
            if(!player.waterzhanqing_guanghuan) player.waterzhanqing_guanghuan = false;
            if(!player.waterzhanqing_used) player.waterzhanqing_used = 0;
        },
        filter: function(event, player) {
            if(!player.hasSkill('waterjiaoman')) return false;
            if(player.countMark('waterjiaoman') < 99) return false;
            return !player.storage.waterzhanqing;
        },
        async contentBefore(event, trigger, player) {
            const targets = game.filterPlayer(() => true).sortBySeat(player);
            player.line(targets, "fire");
            for(const target of targets) {
                const num = target.hp - 1;
                if(num > 0) {
                    await target.changeHp(-num);
                    await target.changeHujia(num + (player == target ? 2 : 0), null, true);
                } else if (player == target) {
                    await target.changeHujia(2, null, true);
                }
            }
        },
        async content(event, trigger, player) {
            player.$fullscreenpop("向死存吴", "fire");
            player.storage.waterzhanqing = true;
            player.waterzhanqing_guanghuan = true;
            player.awakenSkill(event.name);
            player.addSkill('waterzhanqing_clear');
            game.addGlobalSkill('water_xiangsicunwu');
        },
        ai: {
            order: 15,
            threaten: 1.5,
            result: {
                player: function (player, target) {
                    return 1;
                },
            },
        },
        subSkill:{
            clear: {
                trigger: {
                    global: ["phaseAfter"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.waterzhanqing_used) player.waterzhanqing_used = 0;
                },
                async content(event, trigger, player) {
                    player.waterzhanqing_used = 0;
                },
                sub: true,
                sourceSkill: "waterzhanqing",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //文鲁迅
    icexueyi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        marktext: "<font color= #FF2400>学医</font>",
        intro: {
            content: "players",
            onunmark: true,
            name: "<font color= #FF2400>学医</font>",
        },
        trigger: {
            global: ["damageEnd"],
        },
        async init(player, skill) {
            if(!player.icexueyi_used) player.icexueyi_used = 0;
            if(!player.storage.icexueyi) player.storage.icexueyi = false;
            if(!player.hasSkill('icexueyi_clear')) player.addSkill('icexueyi_clear');
        },
        filter(event, player, name) {
            const key1 = event.card && event.source && event.num && event.num > 0;
            const key2 = player.getGainableCards(event.source, 'he').length > 0;
            const key3 = !player.getStorage('icexueyi').includes(event.player);
            return key1 && key2 && key3 && !player.storage.icejiuguo;
        },
        async cost(event, trigger, player) {
            const source = trigger.source;
            const cards = player.getGainableCards(source, 'he');
            if(cards && cards.length > 0) {
                const prompt = setColor("〖学医〗：是否交给" + get.translation(source) + "一张牌？");
                const result = await player.chooseCard("he", prompt, function(card) { 
                    return cards.includes(card);
                }).set('ai', function(card) {
                    return get.value(card, player) < compareValue(player,'tao') && get.attitude(player, trigger.player) > 0;
                }).set('forced', false).forResult();
                if(result.bool) {
                    player.icexueyi_used ++;
                    event.result = {
                        bool: true,
                        targets: source === trigger.player? [trigger.player] : [trigger.player, source],//log日志
                        cost_data: {
                            cards: result.cards,
                        },
                    };
                }
            }
        },
        async content(event, trigger, player) {
            const cards = event.cost_data?.cards;
            if(cards && cards.length > 0) {
                if (!player.getStorage(event.name).includes(trigger.player)) player.markAuto(event.name, [trigger.player]);
                await player.give(cards, trigger.source);
                const prompt = setColor("〖学医〗");
                await trigger.source.showCards(cards, get.translation(player) + "发动了" + prompt);
                if(trigger.source !== player && !cards[0].storage.icexueyi) cards[0].storage.icexueyi = true;
                if (get.color(cards[0]) == "black") {
                    trigger.player.draw(2);
                } else if (get.color(cards[0]) == "red") {
                    trigger.player.recover();
                }
            }
        },
        subSkill: {
            shezhanqunru: {
                audio: "icexueyi",
                mod: {
                    aiValue(player, card, num) {
                        const cards = player.getCards('hes', card => card.hasGaintag('icexueyi'));
                        if (!cards.includes(card)) return;
                        const Vcard = { name: "shezhanqunru", nature: "", isCard: true, icexueyi_shezhanqunru: true };
                        return Math.max(num, get.value(Vcard, player));
                    },
                    aiUseful() {
                        return lib.skill.icexueyi_shezhanqunru.mod.aiValue.apply(this, arguments);
                    },
                    ignoredHandcard: function(card, player) {
                        const bool = player.storage.icexueyi_shezhanqunru;
                        if (!bool && card.hasGaintag('icexueyi')) return true;
                    },
                    cardDiscardable: function(card, player, name) {
                        const bool = player.storage.icexueyi_shezhanqunru;
                        if (name == "phaseDiscard") {
                            if (!bool && card.hasGaintag('icexueyi')) {
                                return false;
                            }
                        }
                    },
                },
                enable: ["chooseToRespond","chooseToUse"],
                locked: false,
                limited: true,
                skillAnimation: "epic",
                animationColor: "thunder",
                async init(player, skill) {
                    if(!player.storage.icexueyi_shezhanqunru) player.storage.icexueyi_shezhanqunru = false;
                    if(!player.hasSkill('icexueyi_useCard')) player.addSkill('icexueyi_useCard');
                },
                filter(event, player) {
                    const cards = player.getCards('hes', card => card.hasGaintag('icexueyi'));
                    return cards.length > 0 && player.storage.icejiuguo;
                },
                filterCard(card, player) {
                    return card.hasGaintag('icexueyi');
                },
                selectCard: [1, Infinity],
                position: "hes",
                viewAs(cards, player) {
                    return { name: "shezhanqunru", nature: "", isCard: true, icexueyi_shezhanqunru: true };
                },
                prompt: "将任意张〖学医〗牌当〖舌战群儒〗使用或打出, 并摸等量张牌。",
                check(card) {
                    const player = get.owner(card);
                    const cards = player.getCards('hes', card => card.hasGaintag('icexueyi'));
                    const Vcard = { name: "shezhanqunru", nature: "", isCard: true, icexueyi_shezhanqunru: true };
                    const filterCards = cards.filter(card => {
                        return get.value(card, player) <= get.value(Vcard, player) && get.name(card) !== "tao";
                    });
                    if(filterCards.includes(card)) return 1;
                    else return 0;
                },
                precontent: async function (event, trigger, player) {
                    const result = event.result;
                    if(result.bool) {
                        player.storage.icexueyi_shezhanqunru = true;
                        player.awakenSkill('icexueyi_shezhanqunru', true);
                        const cards = result.cards;
                        if(cards && cards.length > 0) {
                            await player.draw(cards.length);
                        }
                    }
                },
                onrespond: async function (event,player) {

                },
                onuse: async function (result, player) {

                },
                hiddenCard: function (player, name) {
                    const cards = player.getCards('hes', card => card.hasGaintag('icexueyi'));
                    if (name == "shezhanqunru") return cards.length > 0 && player.storage.icejiuguo;
                    return false;
                },
                ai: {
                    order: function (item, player) {
                        if (player && _status.event.type == "phase") {
                            const Vcard = { name: "shezhanqunru", nature: "", isCard: true, icexueyi_shezhanqunru: true };
                            const cards = player.getCards('hes', card => card.hasGaintag('icexueyi'));
                            if (!cards || !cards.length || !player.storage.icejiuguo) return 0;
                            const order = get.order(Vcard, player);
                            if (order && order > 0) {
                                const filterCards = cards.filter(card => {
                                    return get.value(card, player) <= get.value(Vcard, player) && get.name(card) !== "tao";
                                });
                                if (player.hasUseTarget(Vcard) && player.hasValueTarget(Vcard) && player.getUseValue(Vcard) > 0 && filterCards.length > 0) {
                                    return order + 0.15;
                                } else {
                                    return 1.5;
                                }
                            } else {
                                return 1.5;
                            }
                        }
                        return 1.5;
                    },
                },
                sub: true,
                sourceSkill: "icexueyi",
                "_priority": 0,
            },
            useCard: {
                trigger: {
                    player:["useCardAfter"],
                },
                firstDo: true,
                charlotte: true,
                silent: true,
                forced: true,
                async init(player, skill) {

                },
                filter(event, player, name) {
                    const card = event.card;
                    const key1 = card && card.name == 'shezhanqunru';
                    const key2 = card.icexueyi_shezhanqunru && card.icexueyi_shezhanqunru == true;
                    const cards = player.getCards('he');
                    return key1 && key2 && cards.length > 0;
                },
                async content(event, trigger, player) {
                    const cards = player.getCards('he');
                    if(!cards || cards.length == 0) return;
                    const useedTargets = [];
                    player.addGaintag(cards, "icexueyi_give");
                    let setnum = cards.length;
                    while(setnum > 0) {
                        let Gtargets = game.filterPlayer(o => !useedTargets.includes(o) && o.isAlive() && o !== player);
                        if(!Gtargets || Gtargets.length === 0) break;
                        const result = await player.chooseCardTarget({
                            filterCard(card, player) {
                                return get.itemtype(card) == "card" && card.hasGaintag("icexueyi_give");
                            },
                            filterTarget(card, player, target) {
                                return !useedTargets.includes(target) && target.isAlive() && target !== player;
                            },
                            selectCard: [1, 2],
                            prompt: "请选择要分配的卡牌和目标",
                            ai1(card) {
                                if (!ui.selected.cards.length) {
                                    return 1;
                                }
                                return 0;
                            },
                            ai2(target) {
                                const player = _status.event.player, card = ui.selected.cards[0];
                                var val = target.getUseValue(card);
                                if (val > 0) {
                                    return val * get.attitude(player, target) * 2;
                                }
                                return get.value(card, target) * get.attitude(player, target);
                            },
                        }).forResult();
                        if(result.bool) {
                            const cards = result.cards;
                            const target = result.targets[0];
                            player.line(target, "fire");
                            await player.give(cards, target);
                            useedTargets.push(target);
                            setnum -= cards.length;
                        } else {
                            break;
                        }
                    }
                    player.removeGaintag("icexueyi_give");
                },
                sub: true,
                sourceSkill: "icexueyi",
                "_priority": Infinity,
            },
            clear: {
                trigger: {
                    global: "roundStart",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player) {
                    return player.hasSkill("icexueyi");
                },
                async content(event, trigger, player) {
                    player.removeStorage('icexueyi');
                    player.unmarkSkill('icexueyi');
                },
                sub: true,
                sourceSkill: "icexueyi",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icejiuguo: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player:['icexueyiAfter'],
        },
        juexingji: true,
        forced: true,
        skillAnimation: true,
        animationColor: "thunder",
        async init(player, skill) {
            if(!player.icexueyi_used) player.icexueyi_used = 0;
            if(!player.storage.icejiuguo) player.storage.icejiuguo = false;
        },
        filter(event, player) {
            return player.hasSkill('icexueyi') && player.icexueyi_used >= 5 && !player.storage.icejiuguo;
        },
        derivation: ["icecongwen","icexishi","icehengmei","icefushou"],
        async content(event, trigger, player) {
            player.storage.icejiuguo = true;
            player.awakenSkill("icejiuguo");
            player.awakenSkill("icexueyi");
            //player.addSkill("icexueyi_shezhanqunru");
            player.addSkill("icecongwen");
            const xueyiCards = player.getCardsform_new(['allPile','hesjx']).filter(c => c.storage.icexueyi);
            if(xueyiCards && xueyiCards.length > 0) {
                const targets = game.filterPlayer(() => true);
                targets.forEach(target => {
                    target.updateMark();
                    target.update();
                });
                ui.clear();
                await player.gain(xueyiCards, 'gain2');
                player.addGaintag(xueyiCards, "icexueyi");
            }
        },
        "_priority": 0,
    },
    icecongwen: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["dying"],
        },
        locked: true,
        forced: true,
        skillinfo:'从文：锁定技：获得此技能时，从〖夕拾〗〖横眉〗〖俯首〗衍生技中选择一个技能获得之；当一名角色进入濒死时，若有未获得的衍生技，则选择其中一个获得之。',
        async init(player, skill) {
            const skills = ['icexishi','icehengmei','icefushou'];
            if(!player.icecongwen) player.icecongwen = skills;
            player.logSkill(skill);
            await get.info('icecongwen').addSkill(player);
        },
        filter(event, player) {
            return player.icecongwen.length > 0;
        },
        async addSkill(player){
            let add = [];
            const skills = player.icecongwen || [];
            if(skills && skills.length > 0) {
                const prompt = setColor("〖从文〗：请选择一个技能获得之：");
                const Controlresult = await player.chooseControl(skills).set('prompt', prompt).set ("ai", () => {
                    if(skills.includes('icefushou')) return 'icefushou';
                    if(skills.includes('icexishi')) return 'icexishi';
                    if(skills.includes('icehengmei')) return 'icehengmei';  
                }).set("forced", true).forResult();
                const skill = Controlresult.control;
                await player.addSkill(skill);
                add.push(skill);
                game.log(player, "获得了技能", '#g【' +  get.translation(skill) + '】');
                player.icecongwen = player.icecongwen.filter(s => s !== skill);
            }
            return add;
        },
        derivation: ["icexishi","icehengmei","icefushou"],
        async content(event, trigger, player) {
            await get.info('icecongwen').addSkill(player);
        },
        "_priority": 0,
    },
    icexishi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["useCardAfter","respondAfter"],
            global: ["phaseEnd"],
        },
        locked: false,
        skillinfo:'每回合首次使用或打出的牌，回合结束后获得之，并摸一张非此类型的牌。',
        async init(player, skill) {
            if(!player.icexishiCard) player.icexishiCard = [];
            if(!player.hasSkill('icexishi_clear')) player.addSkill('icexishi_clear');
        },
        filter(event, player) {
            if(event.name === "useCard" || event.name === "respond") {
                if(player.icexishiCard.length > 0) return false;
                const card = event.card, cards = event.cards;
                const key1 = cards && cards.length > 0;
                const key2 = card.cards && card.cards.length > 0;
                return card && (key1 || key2);
            } else {
                return player.icexishiCard.length > 0;
            }
        },
        async cost(event, trigger, player) {
            const name = trigger.name;
            const map = { type: null, cards: null };
            if(name === "useCard" || name === "respond") {
                const cards = trigger.cards || [trigger.card?.cards];
                if(cards && cards.length > 0) {
                    const newCards = cards.filter(card => !player.icexishiCard.includes(card));
                    map.type = '使用或打出';
                    map.cards = newCards;
                }
            } else {
                const cards = player.icexishiCard;
                if(cards && cards.length > 0) {
                    const namefanyis = cards.map(card => get.translation(card)).join('、');
                    const cardstypes = cards.map(card => get.type(card));
                    const typefanyis = cardstypes.map(type => get.translation(type)).join('、');
                    const prompt = setColor("〖夕拾〗：是否要获得" + namefanyis + "并摸一张非" + typefanyis + "牌？");
                    const result = await player.chooseBool(prompt).set('ai', function() {
                        const getcards_hes = player.getCards('e').filter(card => player.icexishiCard.includes(card));
                        const enemies = game.players.filter(o => o !== player && o.isIn() && get.attitude(player, o) < 2);
                        const getcards_j = enemies.map(o => o.getCards('j')).flat().filter(card => player.icexishiCard.includes(card));
                        return !getcards_hes.length || !getcards_j.length;
                    }).forResult();
                    if (result.bool) {
                        map.type = '回合结束后';
                        map.cards = cards;
                    }
                }
            }
            if(map.type && map.cards && map.cards.length > 0) {
                event.result = {
                    bool: true,
                    targets: [player],//log日志
                    cost_data: map,
                };
            }
        },
        async content(event, trigger, player) {
            const { type, cards } = event.cost_data;
            if(type === '使用或打出') {
                player.icexishiCard.push(...cards);
            } else {
                await player.gain(cards, 'gain2');
                const types = ['basic','trick','equip','delay'];
                let gettypes = cards.map(c => get.type(c));
                const untypes = types.filter(t => !gettypes.includes(t));
                if(untypes && untypes.length > 0) {
                    const newtype = untypes[Math.floor(Math.random() * untypes.length)];
                    await player.specifyCards(newtype,1);
                }
            }
        },
        subSkill:{
            clear: {
                trigger: {
                    global: "phaseAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.icexishiCard) player.icexishiCard = [];
                },
                async content(event, trigger, player) {
                    player.icexishiCard = [];
                },
                sub: true,
                sourceSkill: "icexishi",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icehengmei: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: ["useCardToPlayered"],
        },
        locked: false,
        skillinfo:'每回合首次使用伤害牌指定唯一目标后，目标角色可以选择弃置一张牌令此牌对其无效，并重置你此伤害牌的使用次数。',
        async init(player, skill) {
            if(!player.icehengmei) player.icehengmei = false;
            if(!player.hasSkill('icehengmei_clear')) player.addSkill('icehengmei_clear');
        },
        filter(event, player) {
            if(player.icehengmei) return false;
            const key1 = event.card && get.tag(event.card, 'damage');
            const key2 = event.targets && event.targets.length === 1 && event.targets[0].getCards('he').length > 0;
            return key1 && key2;
        },
        async cost(event, trigger, player) {
            player.icehengmei = true;//首次使用
            const card = trigger.card;
            const target = trigger.targets[0];
            const cards_he = target.getCards('he');
            const prompt = setColor("〖横眉〗：是否要弃置一张牌令" + get.translation(card) + "对你无效，并重置" + get.translation(player) + "此伤害牌的使用次数？");
            const result = await target.chooseCard(prompt, 'he', 1, function(card) {
                return cards_he.includes(card);
            }).set('ai', function(card) {
                const sortedCards = cards_he.sort((a,b) => {
                    return get.value(a,target) - get.value(b,target);
                });
                const value = get.value(sortedCards[0], player) || 0;
                return get.value(card,target) <= value && value < compareValue(target, 'tao');
            }).forResult();
            if (result.bool) {
                event.result = {
                    bool: true,
                    targets: [player, target],//log日志
                    cost_data: {
                        cards: result.cards,
                        targets: [target],
                    }
                }
            }
        },
        async content(event, trigger, player) {
            const { cards, targets } = event.cost_data;
            if(cards && cards.length > 0) {
                const target = targets[0];
                await target.discard(cards);
                const evt = trigger.getParent();
                if (evt) {
                    const targets = evt.targets;
                    if (targets && targets.length > 0 && targets.includes(target)) {
                        targets.splice(targets.indexOf(target), 1);
                        game.log(cards,"对",target,"使用无效。");
                    }
                }
                if (trigger.addCount !== false) {
                    trigger.addCount = false;
                    player.getStat().card[trigger.card.name] = 0;
                    game.log(player, "重置了",trigger.card.name,"的使用次数！");
                }
            }
        },
        subSkill:{
            clear: {
                trigger: {
                    global: "phaseAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.icehengmei) player.icehengmei = false;
                },
                async content(event, trigger, player) {
                    player.icehengmei = false;
                },
                sub: true,
                sourceSkill: "icehengmei",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    icefushou: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["discardAfter"],
        },
        locked: false,
        skillinfo:'当一名角色弃牌后，每回合限一次，你可令其选择一项：①你将其所弃的牌给交予任意一名非目标角色；②其将一张牌交予你，你交予任意一名非目标角色。',
        async init(player, skill) {
            if(!player.icefushou) player.icefushou = false;
            if(!player.hasSkill('icefushou_clear')) player.addSkill('icefushou_clear');
        },
        filter(event, player) {
            if(player.icefushou) return false;
            const targets = game.filterPlayer(o => o !== event.player && o.isIn());
            const cards = event.cards;
            return cards && cards.length > 0 && targets && targets.length > 0;
        },
        async cost(event, trigger, player) {
            const map = { cards: [], targets: [], logTargets:[] };
            const target = trigger.player, cards = trigger.cards;
            const targets = game.filterPlayer(o => o !== trigger.player && o.isIn());
            let fanyi = get.translation(target);
            let cardsfanyi = cards.map(card => get.translation(card)).join('、');
            if(target === player) fanyi = "自己";
            const prompt = setColor("〖俯首〗：每回合限一次，是否令" + fanyi + "选择一项：①你将其所弃" + cardsfanyi + "给交予任意一名非目标角色；②其将一张牌交予你，你交予任意一名非目标角色？");
            const result = await player.chooseBool(prompt).set('ai', function() {
                const friends = targets.filter(o => get.attitude(player, o) >= 2);
                return friends.length > 0;
            }).forResult();
            if (result.bool) {
                player.icefushou = true;//限一次
                player.line(target, "fire");
                const lists = [
                    setColor("〖选项一〗：令" + get.translation(player) + "将" + cardsfanyi + "交给任意一名非你的角色。"),
                    setColor("〖选项二〗：将一张牌交予" + get.translation(player) + "，其交予任意一名非你的角色。"),
                ];
                const skillprompt = setColor("〖俯首〗：请选择一项执行之！");
                const chooseButton = await target.chooseButton([skillprompt,
                    [lists.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", function (button) {
                    if (button.link === 0) {
                        return true;
                    } else if (button.link === 1) {
                        const cards_he = target.getGainableCards(player, "he");
                        return cards_he.length > 0;
                    }
                }).set("selectButton", 1).set("ai", function (button) {
                    function getValueLinks() {
                        const att = get.attitude(trigger.player, player);
                        if (att >= 2) return 0;
                        if (cards.length > 2) {
                            const cards_he = target.getGainableCards(player, "he").sort((a,b) => {
                                return get.value(a,target) - get.value(b,target);
                            });
                            if (cards_he.length > 0) {
                                const value = get.value(cards_he[0], player) || 0;
                                return value <= compareValue(target, 'tao')/2 ? 1 : 0;
                            }
                        }
                        return 0;
                    }
                    if (getValueLinks() === -1) return false;
                    switch (button.link) {
                        case 0:
                            return getValueLinks() === 0;
                        case 1:
                            return getValueLinks() === 1;
                    }
                }).set("forced", true).forResult();
                if (chooseButton.bool) {
                    const choices = chooseButton.links;
                    let getcards = [];
                    if (choices.includes(0)) {
                        await player.gain(cards, 'gain2');
                        getcards = cards;
                    } else if (choices.includes(1)) {
                        const result = await target.chooseCard("he", true, `选择交给${get.translation(player)}一张牌`).forResult();
                        if (result.bool) {
                            await target.give(result.cards, player);
                            getcards = result.cards;
                        }
                    }
                    if (getcards && getcards.length > 0) {
                        target.line(player, "thunder");
                        const fanyis = getcards.map(card => get.translation(card)).join('、');
                        const prompt = setColor("〖俯首〗：请选择一名角色，将" + fanyis + "，这些卡牌全部交予其。");
                        const result = await player.chooseTarget(prompt, 1, function(card, player, target) {
                            return targets.includes(target);
                        }).set('ai', function(target) {
                            if (targets.includes(player)) return target === player;
                            const friends = targets.filter(o => get.attitude(player, o) >= 2);
                            if (friends.includes(target)) return 1;
                            return target === targets.randomGet();
                        }).set("forced", true).forResult();
                        if (result.bool) {
                            map.cards = getcards;
                            map.targets = [result.targets[0]];
                            const loglist = [player, target, result.targets[0]];
                            let getids = [];
                            for(const i of loglist) {
                                const id = i.playerid;
                                if(!getids.includes(id)) {
                                    getids.push(id);
                                    map.logTargets.push(i);
                                }
                            }
                        }
                    }
                }
            }
            if(map.cards && map.cards.length > 0 && map.targets && map.targets.length > 0) {
                event.result = {
                    bool: true,
                    targets: map.logTargets,//log日志
                    cost_data: map,
                }
            }
        },
        async content(event, trigger, player) {
            const { cards, targets } = event.cost_data;
            if(cards && cards.length > 0 && targets && targets.length > 0) {
                const target = targets[0];
                await player.give(cards, target);
            }
        },
        subSkill:{
            clear: {
                trigger: {
                    global: "phaseAfter",
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async init(player, skill) {
                    if(!player.icefushou) player.icefushou = false;
                },
                async content(event, trigger, player) {
                    player.icefushou = false;
                },
                sub: true,
                sourceSkill: "icefushou",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //SE贾诩
    thunderweimu: {
        audio: "ext:银竹离火/audio/character/skill:4",
        mark: true,
        marktext: "<font color= #EE9A00>帷幕</font>",
        intro: {
            content: function (storage, player) {
                let prompt = setColor("〖帷幕〗已声明：");
                const used = player.setMoushen?.weimu_usedTrick || [];
                if (used && used.length > 0) {
                    const namelist = used.map(name => get.translation(name));
                    prompt += namelist.join("、") + "。";
                } else {
                    prompt += "无。";
                }
                return prompt;
            },
            markcount: function (storage, player) {
                return player.setMoushen?.weimu_usedTrick.length || 0;
            },
            onunmark: true,
            name: "<font color= #EE9A00>帷幕</font>",
        },
        async init(player, skill) {
            player.initMoushen();
            player.addSkill("thunderweimu_clear");
        },
        async onremove(player, skill) {
            player.removeSkill("thunderweimu_clear");
        },
        mod:{
            targetEnabled:function (card, player, target) {
                const used = target.setMoushen?.weimu_usedTrick || [];
                if (used && used.length > 0) {
                    if (player !== target) {
                        if (card && card.name && used.includes(card.name)) {
                            return false;
                        }
                    }
                }
            },
            playerEnabled:function (card, player, target) {
                const used = player.setMoushen?.weimu_usedTrick || [];
                if (used && used.length > 0) {
                    if (player !== target) {
                        if (card && card.name && used.includes(card.name)) {
                            return false;
                        }
                    }
                }
            },
        },
        trigger: {
            global: ["phaseBegin"],
        },
        locked: false,
        direct:true,
        filter:function(event, player, name){
            return player.getWeimuTrick(event.player).length > 0;
        },
        async content(event, trigger, player) {
            await player.useWeimu(event, trigger);
        },
        ai:{
            threaten: 3,
        },
        group: ["thunderweimu_useCard"],
        subSkill: {
            clear:{
                trigger: { 
                    global: ["roundStart"], 
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                direct: true,
                async content(event, trigger, player) {
                    player.clearWeimu();
                },
                sub: true,
                sourceSkill: "thunderweimu",
                forced: true,
                "_priority": Infinity,
            },
            useCard:{
                trigger: { 
                    global: ["useCardAfter"], 
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                filter(event, player, name){
                    return event.card && event.card.thunderweimu;
                },
                async content(event, trigger, player) {
                    const name = trigger.card.name;
                    if (!player.setMoushen?.weimu_usedTrick.includes(name)) {
                        player.setMoushen?.weimu_usedTrick.push(name);
                    };//记录已使用锦囊牌
                    player.markSkill("thunderweimu");
                },
                sub: true,
                sourceSkill: "thunderweimu",
                "_priority": Infinity,
            },
        },
        "_priority": Infinity,
    },
    thunderwenhe: {
        audio: "ext:银竹离火/audio/character/skill:4",
        trigger: {
            global: ["chooseToRespondBegin","chooseToUseBegin", "useCardToTargeted"],
        },
        firstDo: true,
        locked: false,
        direct:true,
        async init(player, skill) {
            player.initMoushen();
        },
        filter:function(event, player, name){
            if(name=="chooseToRespondBegin" || name=="chooseToUseBegin"){
                if (event.responded) return false;
                if (!event.filterCard || !event.filterCard({ name: "shan" }, event.player, event)) return false;
                if (event.name == "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, event.player, event)) return false;
                return !player.setMoushen?.wenhe_shaned && event.player && event.player !== player;
            } else if(name=="useCardToTargeted"){
                const card = event.card;
                const cards = event.cards;
                const targets = event.targets;
                if (!card || !targets || get.type(card) !== "basic" || !cards || cards.length === 0) return false;
                return !player.setMoushen?.wenhe_basiced && event.player && event.player !== player;
            }
            return false;
        },
        async content(event, trigger, player) {
            await player.useWenhe(event, trigger);
        },
        ai:{
            unequip_ai: true,
            threaten: 3,
            skillTagFilter: function (player, tag, arg) {
                switch (tag) {
                    case "unequip_ai": return true;
                    default: return false;
                }
            },
        },
        group: ["thunderwenhe_clear"],
        subSkill: {
            clear:{
                trigger: { 
                    global: ["phaseAfter"], 
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async content(event, trigger, player) {
                    player.clearWenhe();
                },
                sub: true,
                sourceSkill: "thunderwenhe",
                "_priority": Infinity,
            },
        },
        "_priority": 5210,
    },
    thundermoushen: {
        audio: "ext:银竹离火/audio/character/skill:4",
        mod:{
            playerEnabled:function (card, player, target) {
                if (player !== target && player.isPhaseUsing()) {
                    if (card && get.type(card) && get.type(card) === "basic") {
                        return false;
                    }
                }
            },
        },
        trigger: {
            global: ["phaseEnd"],
        },
        locked: true,
        forced: true,
        async init(player, skill) {
            player.initMoushen();
        },
        filter:function(event, player, name){
            const key1 = player.setMoushen?.weimu_used;
            const key2 = player.setMoushen?.wenhe_basic;
            const key3 = player.setMoushen?.wenhe_loseHp;
            const key4 = player.setMoushen?.moushen_gainCards;
            if (![key1, key2, key3, key4].every(val => typeof val === 'boolean')) return false;
            if (!key1 || !key2 || !key3 || !key4) return true;
            return false;
        },
        async content(event, trigger, player) {
            const {one, two, three, four} = player.useMoushen;
            await one.content(event, trigger, player);
            await two.content(event, trigger, player);
            await three.content(event, trigger, player);
            await four.content(event, trigger, player);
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
        group: ["thundermoushen_clear","thundermoushen_gainCard"],
        subSkill: {
            gainCard:{
                trigger: { 
                    player: ["gainEnd"],
                    global: ["loseAsyncEnd"],
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                direct: true,
                filter(event, player, name){
                    const target = _status.currentPhase;
                    if (!target || player.setMoushen?.moushen_gainCards) return false;
                    if (!target.isPhaseUsing()) return false;
                    const cards = event.getg(player);
                    return cards && cards.length > 0;
                },
                async content(event, trigger, player) {
                    player.setMoushen.moushen_gainCards = true;
                },
                sub: true,
                sourceSkill: "thundermoushen",
                forced: true,
                "_priority": Infinity,
            },
            clear:{
                trigger: { 
                    global: ["phaseAfter"], 
                },
                firstDo: true,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                async content(event, trigger, player) {
                    player.clearMoushen();
                },
                sub: true,
                sourceSkill: "thundermoushen",
                "_priority": Infinity,
            },
        },
        "_priority": 13,
    },
    //诸葛亮
    //布衣
    icebuyi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            cardDiscardable: function(card, player) {
                if (get.position(card) == "h" || get.position(card) == "e") return false;
            },
            canBeDiscarded: function(card, player) {
                if (get.position(card) == "h" || get.position(card) == "e") return false;
            },
            playerEnabled: function(card, player, target) {
                if (card.name !== "tao") {
                    if (target === player) return true;
                    else return false;
                }
            },
            targetEnabled: function(card, player, target) {
                if (card.name !== "tao") return false;
            },
        },
        trigger: {
            player:["phaseJieshuBegin"],
        },
        locked: true,
        direct:true,
        filter: function(event, player) {
            const cards =  player.getCards("he");
            if(cards && cards.length >= 54) return true;
            return false;
        },
        async content(event, trigger, player) {
            player.chat("再见各位！恭喜发财！");
            await player.die();
        },
        "_priority": 1314,
    },
    //隆对
    icelongdui: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            player: "enterGame",
            global: ["phaseBefore","phaseUseBegin","chooseToUseBefore"],
        },
        direct:true,
        filter: function(event, player, name) {
            if(name === "phaseUseBegin") {
                const t = event.player;
                if(t === player) return false;
                return player.inRange(t);
            } else {
                const targets = game.players.filter(o => o !== player && o.isAlive() && !o.hasSkill("icelongdui_give"));
                if(!targets || targets.length === 0) return;
                if(targets && targets.length > 0) {
                    for(let target of targets) {
                        if(!target.hasSkill("icelongdui_give")) {
                            target.addSkill("icelongdui_give");
                        }
                    }
                }
                return;
            }
        },
        async icelongdui(player, target, cardslist){
            const cards = cardslist;
            if(!cards || cards.length == 0 || !Array.isArray(cards)) return;
            if(!player.hasSkill('icelongdui')) return
            let typelist = [];
            for(let card of cards) {
                const type = get.type(card);
                if(!typelist.includes(type)) {
                    typelist.push(type);
                }
            }
            if(typelist.length === 0) return;
            function canuse() {
                if(typelist.includes('basic') && !target.hasSkill('icelongdui_basic')) return true;
                if(typelist.includes('trick') || typelist.includes('delay')) {
                    if (!target.hasSkill('icelongdui_trick')) return true;
                }
                if(typelist.includes('equip') && !target.hasSkill('icelongdui_equip')) return true;
                return false;
            }
            if(!canuse()) return;
            let TXT = setColor("〖隆对〗：是否令") + get.translation(target) + setColor("获得对应〖隆对效果〗？");
            let result = await player.chooseBool(TXT).set('ai', function() {
                const att = get.attitude(player, target);
                const juexing = player.storage.icechushan;
                if(juexing && juexing === true) {
                    return att >= 2;
                } else {
                    if(att >= 2) {
                        return true;
                    } else {
                        if(player.hasSkill('icechushan')) {
                            const list = player.getStorage('icechushan');
                            if(list && list.length < 3) {
                                if(typelist.length === 1 && typelist[0] !== 'basic') {
                                    return true;
                                }
                            }
                        }
                        return false;
                    }
                }
            }).forResult();
            if (result.bool) {
                if(typelist.includes('basic')) {
                    if (!target.hasSkill('icelongdui_basic')) {
                        target.addSkill('icelongdui_basic');
                        target.markSkill('icelongdui_basic');
                        target.update();
                    }
                }
                if(typelist.includes('trick') || typelist.includes('delay')) {
                    if (!target.hasSkill('icelongdui_trick')) {
                        target.addSkill('icelongdui_trick');
                        target.markSkill('icelongdui_trick');
                        target.update();
                    }
                }
                if(typelist.includes('equip')) {
                    if (!target.hasSkill('icelongdui_equip')) {
                        target.addSkill('icelongdui_equip');
                        target.markSkill('icelongdui_equip');
                        target.update();
                    }
                }
                if(player.hasSkill('icechushan')) {
                    if(!player.storage.icechushan) player.storage.icechushan = false;
                    if (!player.getStorage('icechushan').includes(target)) {
                        player.markAuto('icechushan', [target]);
                    }
                }
            }
        },
        longduiAI(player){
            const types = {
                basic : function(){
                    return !player.hasSkill('icelongdui_basic') && player.getCardsValue("basic").length > 0;
                },
                trick : function(){
                    return !player.hasSkill('icelongdui_trick') && player.getCardsValue("trick").length > 0;
                },
                equip : function(){
                    //const equipcards = player.getCardsValue("equip");
                    const hcards = player.getCards("h");
                    const ecards = player.getCards("e");
                    const Handnum = player.getHandcardLimit();
                    if(!player.hasSkill('icelongdui_equip')) {
                        return hcards.length - 1 > Handnum + ecards.length
                    } else {
                        return false;
                    }
                },
            }
            return {
                basic : types.basic(),
                trick : types.trick(),
                equip : types.equip(),
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if(Time === "phaseUseBegin") {
                const juexing = player.storage.icechushan;
                let setnum = 3;
                if(juexing && juexing === true) setnum = 1;
                const target = trigger.player;
                await target.draw();
                const tcards = target.getCards("he");
                if(!tcards || tcards.length === 0 || target.countGainableCards(player, "he") === 0) return;
                const settext = setColor("〖隆对〗：");
                const num = target.countGainableCards(player, "he");
                let infonum = Math.min(num, setnum);
                let result = await target.chooseCard(settext + "请选择至多"+ get.cnNumber(infonum) + "张牌，展示并交给" + get.translation(player), 'he', [1, infonum], true, function(card) {
                    return target.countCards("he") > 0 && target.countGainableCards(player, "he") > 0;
                }).set('ai', function(card) {

                    const types = get.info('icelongdui').longduiAI(target);

                    const att = get.attitude(target, player);
                    const value = get.value(card,target);
                    const selectedCards = ui.selected.cards;
                    if (att >= 2) {
                        if (!types.basic && !types.trick && !types.equip) {
                            if (selectedCards.length <= 0) {
                                if (value < 7) return true
                                else return true;
                            } else {
                                return false;
                            }
                        } else {
                            if(juexing && juexing === true) {
                                if (types.basic) {
                                    return get.type(card) === "basic";
                                } else if (types.trick) {
                                    return get.type(card) === "trick";
                                } else if (types.equip) {
                                    return get.type(card) === "equip";
                                } else {
                                    if (value < 7) return true
                                    else return true;
                                }
                            } else {
                                if (selectedCards.length <= 0) {
                                    if (types.basic) {
                                        return get.type(card) === "basic";
                                    } else if (types.trick) {
                                        return get.type(card) === "trick";
                                    } else if (types.equip) {
                                        return get.type(card) === "equip";
                                    } else {
                                        if (value < 7) return true
                                        else return true;
                                    }
                                } else if (selectedCards.length === 1) {
                                    const selectedtype = get.type(selectedCards[0]);
                                    if (types.basic) {
                                        return get.type(card) === "basic" && selectedtype !== "basic";
                                    } else if (types.trick) {
                                        return get.type(card) === "trick" && selectedtype !== "trick";
                                    } else if (types.equip) {
                                        return get.type(card) === "equip" && selectedtype !== "equip";
                                    } else {
                                        return false;
                                    }
                                } else if (selectedCards.length === 2) {
                                    const selectedtype1 = get.type(selectedCards[0]);
                                    const selectedtype2 = get.type(selectedCards[1]);
                                    if (types.basic) {
                                        return get.type(card) === "basic" && (selectedtype1 !== "basic" && selectedtype2 !== "basic");
                                    } else if (types.trick) {
                                        return get.type(card) === "trick" && (selectedtype1 !== "trick" && selectedtype2 !== "trick");
                                    } else if (types.equip) {
                                        return get.type(card) === "equip" && (selectedtype1 !== "equip" && selectedtype2 !== "equip");
                                    } else {
                                        return false;
                                    }
                                }
                            }
                        }
                    } else {
                        if (selectedCards.length <= 0) {
                            const tcards = target.getCards("he").sort((a, b) => get.value(b, target) - get.value(a, target));
                            return tcards[0];
                        } else {
                            return false;
                        }
                    }
                }).forResult();
                if (result.bool) {
                    const cards = result.cards;
                    const text = setColor("〖隆对〗");
                    await target.showCards(cards, get.translation(target) + "对" + get.translation(player) + "发动了" + text);
                    await target.give(cards, player);
                    game.log(target, "将" + cards.length + "张牌交给了", player);
                    await get.info('icelongdui').icelongdui(player, target, cards);
                }
            }
        },
        subSkill: {
            give: {
                audio: "ext:银竹离火/audio/character/skill:2",
                name: "隆对",
                enable: "phaseUse",
                usable: 1,
                filter: function(event, player) {
                    const targets = game.players.filter(o => o !== player && o.isAlive() && o.hasSkill("icelongdui"));
                    if(!targets || targets.length === 0) return false;
                    return player.countCards("he") > 0;
                },
                filterTarget: function(card, player, target) {
                    return target !== player && target.hasSkill("icelongdui");
                },
                selectTarget: 1,
                filterCard: function (card) {
                    return true;
                },
                selectCard: [1, 3],
                discard: false,
                lose: false,
                delay: false,
                position: "he",
                check: function(card) {
                    const player = get.owner(card);
                    const selectedCards = ui.selected.cards;
                    const types = get.info('icelongdui').longduiAI(player);
                    let key = lib.skill.icelongdui_give.selectCard;
                    if (key === 1) {
                        if (types.basic) {
                            return get.type(card) === "basic";
                        } else if (types.trick) {
                            return get.type(card) === "trick";
                        } else if (types.equip) {
                            return get.type(card) === "equip";
                        } else {
                            return false;
                        }
                    } else if (Array.isArray(key) && key.length === 2 && key[0] === 1 && key[1] === 3) {
                        if (selectedCards.length <= 0) {
                            if (types.basic) {
                                return get.type(card) === "basic";
                            } else if (types.trick) {
                                return get.type(card) === "trick";
                            } else if (types.equip) {
                                return get.type(card) === "equip";
                            } else {
                                return false;
                            }
                        } else if (selectedCards.length === 1) {
                            const selectedtype = get.type(selectedCards[0]);
                            if (types.basic) {
                                return get.type(card) === "basic" && selectedtype !== "basic";
                            } else if (types.trick) {
                                return get.type(card) === "trick" && selectedtype !== "trick";
                            } else if (types.equip) {
                                return get.type(card) === "equip" && selectedtype !== "equip";
                            } else {
                                return false;
                            }
                        } else if (selectedCards.length === 2) {
                            const selectedtype1 = get.type(selectedCards[0]);
                            const selectedtype2 = get.type(selectedCards[1]);
                            if (types.basic) {
                                return get.type(card) === "basic" && (selectedtype1 !== "basic" && selectedtype2 !== "basic");
                            } else if (types.trick) {
                                return get.type(card) === "trick" && (selectedtype1 !== "trick" && selectedtype2 !== "trick");
                            } else if (types.equip) {
                                return get.type(card) === "equip" && (selectedtype1 !== "equip" && selectedtype2 !== "equip");
                            } else {
                                return false;
                            }
                        }
                    }
                },
                ai2: function(target) {
                    const player = _status.event.player;
                    const att = get.attitude(player, target);
                    return att > 2;
                },
                async content(event, trigger, player) {
                    const cards = event.cards;
                    const target = event.targets[0];
                    if (cards && cards.length && target) {
                        const text = setColor("〖隆对〗");
                        await player.showCards(cards, get.translation(player) + "对" + get.translation(target) + "发动了" + text);
                        await player.give(cards, target); 
                        game.log(player, "将" + cards.length + "张牌交给了", event.targets[0]);
                        await get.info('icelongdui').icelongdui(event.targets[0], player, cards);
                    }
                },
                ai: {
                    order: 13,
                    expose: 0.5,
                    result: {
                        target: function(player,target){
                            const att = get.attitude(player, target);
                            if (att >= 2) {
                                const types = get.info('icelongdui').longduiAI(player);
                                if (types.basic) {
                                    return true;
                                } else if (types.trick) {
                                    return true;
                                } else if (types.equip) {
                                    return true;
                                } else {
                                    return false;
                                }
                            } else {
                                return false;
                            }
                        },
                    },
                },
                sub: true,
                sourceSkill: "icelongdui",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    //出山
    icechushan: {
        audio: "ext:银竹离火/audio/character/skill:2",
        marktext: "<font color= #AFEEEE>出山</font>",
        intro: {
            content: "players",
            onunmark: true,
            name: "<font color= #AFEEEE>出山</font>",
        },
        trigger:{
            player:"phaseZhunbeiBegin",
        },
        persevereSkill: true,
        unique: true,
        forced: true,
        juexingji: true,
        skillAnimation: true,
        animationColor: "ice",
        async init(player, skill) {
            if(!player.storage.icechushan) player.storage.icechushan = false;
        },
        filter: function(event, player) {
            if(player.storage.icechushan === true) return false;
            const list = player.getStorage('icechushan');
            if(list && list.length >= 3) {
                return true;
            } else {
                const ts = game.players.filter(o => o !== player);
                if(!ts || ts.length === 0) return false;
                if(ts && ts.length < 3) {
                    return list.length === ts.length;
                }
            }
        },
        derivation: ['icejiejian','icewenxing','iceshezhan'],
        async content(event, trigger, player) {
            const list = player.getStorage('icechushan');
            if(list) {
                player.removeStorage('icechushan');
                player.unmarkSkill("icechushan");
            }
            player.storage.icechushan = true;
            player.removeSkill("icebuyi");
            player.loseMaxHp();
            let Grouplists = ["wei","shu","wu"];
            const result = await player.chooseControl(Grouplists).set ("ai", control => {
                const index = Math.floor(Math.random() * Grouplists.length);
                return Grouplists[index];
            }).set('forced', true).forResult();
            if (result.control === "wei") {
                player.changeGroup("wei");
                if(!player.hasSkill("icejiejian")) {
                    player.addSkill("icejiejian");
                }
            } else if (result.control === "shu") {
                player.changeGroup("shu");
                if(!player.hasSkill("icewenxing")) {
                    player.addSkill("icewenxing");
                }
            } else if (result.control === "wu") {
                player.changeGroup("wu");
                if(!player.hasSkill("iceshezhan")) {
                    player.addSkill("iceshezhan");
                }
            }
            lib.skill.icelongdui_give.selectCard = 1;
            player.awakenSkill("icechushan");
        },
        ai: {
            combo: ["icelongdui"],
        },
        "_priority": 0,
    },
    //借箭
    icejiejian: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mod: {
            cardUsable: function(card,player,num){
                if(player.group !== "wei") return;
                if (!card.cards) return;
                for (let ccc of card.cards) {
                    if (ccc.hasGaintag("icejiejian")) return Infinity;
                }
            },
            targetInRange: function(card,player){
                if(player.group !== "wei") return;
                if (!card.cards) return;
                for (let ccc of card.cards) {
                    if (ccc.hasGaintag("icejiejian")) return true;
                }
            },
        },
        enable: "phaseUse",
        usable: 1,
        unique: true,
        locked: false,
        groupSkill: "wei",
        filter: function(event, player) {
            if(player.group !== "wei") return false;
            const targets = game.players.filter(o => o !== player && o.isAlive());
            if(!targets || targets.length === 0) return false;
            return true;
        },
        filterTarget: function(card, player, target) {
            return target !== player && target.canUse("sha", player, false);
        },
        selectTarget: 1,
        ai2: function(target) {
            const player = _status.event.player;
            let enemys = game.players.filter(o => o !== player && o.isAlive() && get.attitude(player, o) < 2);
            if(!enemys || enemys.length === 0) return false;
            let livenum = player.hp + player.countCards('h', { name: ['tao', 'jiu'] }) - 1;
            const shan_num = player.countCards('h', { name: 'shan' });
            enemys.sort((a, b) => a.hp - b.hp);
            if (shan_num > 1) {
                return enemys[0];
            } else if (shan_num <= 1) {
                if (livenum >= 1) {
                    return enemys[0];
                } else {
                    return false;
                }
            }
        },
        async content(event, trigger, player) {
            const target = event.targets[0];
            let TXT = setColor("〖借箭〗：是否对") + get.translation(player) + setColor("视为使用一张无距离限制的〖杀〗？");
            let result = await target.chooseBool(TXT).set('ai', function() {
                return true;
            }).forResult();
            if (result.bool) {
                await target.useCard({ name: "sha" }, player, false).set('forced', true);
                let findevt = false;
                const globalHistory = _status.globalHistory;
                if (globalHistory.length > 0) {
                    const Evts = globalHistory[globalHistory.length - 1];
                    if (Evts.everything && Evts.everything.length > 0) {
                        for (let evt of Evts.everything) {
                            if (evt.name === 'damage') {
                                 const card = evt.card;
                                 const num = evt.num;
                                 if (card && card.name === "sha" && num && num > 0 && evt.source === target) {
                                     if (card.cards && card.cards.length === 0) {
                                        findevt = true;
                                        const firenum = num + 1;
                                        await target.damage(firenum, "fire", 'nocard', player);
                                     }
                                 }
                            }
                        }
                    }
                }
                if (!findevt) {
                    const shacards = await player.specifyCards('sha');
                    if (shacards && shacards.length > 0) {
                        player.addGaintag(shacards, "icejiejian");
                    }
                }
            } else {
                target.turnOver();
            }
        },
        ai: {
            fireAttack: true,
            order: 13,
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    return 3;
                } else {
                    return 0.5;
                }
            },
            result: {
                target: function(player,target){
                    const enemys = game.players.filter(o => o !== player && o.isAlive() && get.attitude(player, o) < 2);
                    if(!enemys || enemys.length === 0) return 0;
                    let livenum = player.hp + player.countCards('h', { name: ['tao', 'jiu'] }) - 1;
                    const shan_num = player.countCards('h', { name: 'shan' });
                    if (shan_num > 1) {
                        return -10;
                    } else if (shan_num <= 1) {
                        if (livenum >= 1) {
                            return -10;
                        } else {
                            return 0;
                        }
                    }
                },
            },
        },
        "_priority": 0,
    },
    //问星
    icewenxing: {
        audio:"ext:银竹离火/audio/character/skill:2",
        mark:true,
        marktext:"<font color= #AFEEEE>问星</font>",
        intro:{
            mark: function(dialog, storage, player) {
                const num = player.icewenxing_setnum;
                if (num && num > 0) {
                    const seenum = Math.min(5, Math.max(2, player.hp)) + 1;
                    dialog.addText(setColor("〖问星〗：可观看牌堆顶" + seenum + "张牌。"));
                } else {
                    dialog.addText(setColor("〖问星〗：次数已用完，待重置！"));
                }
            },
            markcount: function(storage, player) {
                const num = player.icewenxing_setnum;
                if (num && num > 0) {
                    return num;
                } else {
                    return 0;
                }
            },
            onunmark: true,
            name:"<font color= #AFEEEE>问星</font>",
        },
        trigger: {
            global: ["phaseZhunbeiBegin","roundStart"],
            player: ["changeHpAfter","damageAfter"],
        },
        groupSkill: "shu",
        unique: true,
        direct: true,
        async init(player, skill) {
            if(!player.icewenxing_setnum) player.icewenxing_setnum = 1;
            if(!player.icewenxing_damage) player.icewenxing_damage = 0;
            //用于AI判断，留一次问星为自己！
            if(!player.icewenxing_usedByme) player.icewenxing_usedByme = false;
            player.markSkill("icewenxing");
            player.update();
        },
        filter: function (event, player, name) {
            if(player.group !== "shu") return false;
            if(name === "roundStart") {
                player.icewenxing_usedByme = false;
                const num = player.icewenxing_damage;
                player.icewenxing_setnum = 1 + num;
                player.markSkill("icewenxing");
                player.update();
                return;
            } else if(name === "changeHpAfter") {
                player.markSkill("icewenxing");
                player.update();
                return;
            } else if(name === "damageAfter") {
                const source = event.source;
                if (!source) return false;
                const num = player.icewenxing_damage;
                return event.num > 0 && num < 3 && player.isAlive();
            } else {
                return player.icewenxing_setnum > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if(Time === "roundStart") return;
            if(Time === "changeHpAfter") return;
            if(Time === "damageAfter") {
                let count = trigger.num || 1;
                while (count > 0) {
                    count --;
                    player.icewenxing_damage ++;
                    player.icewenxing_setnum ++;
                    if(player.icewenxing_damage >= 3) {
                        break;
                    }
                }
                player.markSkill("icewenxing");
                player.update();
            } else if(Time === "phaseZhunbeiBegin") {
                const seenum = Math.min(5, Math.max(2, player.hp)) + 1;
                const Pile = ui.cardPile.childNodes.length;
                if (Pile < seenum) await game.washCard();
                const Pilewashed = ui.cardPile.childNodes.length;
                const disPile = ui.discardPile.childNodes.length;
                if (Pilewashed + disPile < seenum) return;
                let TXT = setColor("〖问星〗：是否要观看牌堆顶") + seenum + setColor("张牌？并可以任意顺序置于〖牌堆顶〗或〖牌堆底〗。");
                const chooseresult = await player.chooseBool(TXT).set('ai', function() {
                    const target = _status.currentPhase;
                    const num = player.icewenxing_setnum;
                    if (num <= 1) {
                        if (!player.icewenxing_usedByme) {
                            if (target === player) {
                                return true;
                            } else {
                                return false;
                            }
                        } else {
                            return true;
                        }
                    } else {
                        return true;
                    }
                }).forResult();
                if (chooseresult.bool) {
                    player.icewenxing_setnum --;
                    if(_status.currentPhase === player) {
                        /**
                         * 此设定仅为AI判断做的  辅助线！
                         */
                        player.icewenxing_usedByme = true;
                    }
                    player.markSkill("icewenxing");
                    const cardstop = get.cards(seenum);
                    game.cardsGotoOrdering(cardstop);
                    let TXT_one = setColor("〖问星〗：放置于〖牌堆顶〗！");
                    let TXT_middle = setColor("〖问星〗：请选择移动至〖牌堆顶↑〗或〖牌堆底↓〗。");
                    let TXT_two = setColor("〖问星〗：放置于〖牌堆底〗！");
                    const result = await player.chooseToMove("〖问星〗",true)
                    .set("list", [[TXT_one, []],[TXT_middle, cardstop],[TXT_two, []]])
                    .set("filterMove", (from, to, moved) => {
                        return true;
                    }).set('filterOk', (moved) => {
                        return moved[1].length === 0;
                    }).set("processAI", (list) => {
                        const cards = list[1][1];
                        let 排序后 = [[],[],[]];
                        const target = _status.currentPhase;//当前回合角色
                        const taoValue = compareValue(target, 'tao');
                        const shanValue = compareValue(target, 'shan');
                        const jiuValue = compareValue(target, 'jiu');
    
                        const judges = target.getCards("j");
                        const att = get.attitude(player, target);
                        if (att >= 2) {//若为友方
                            if (judges.length > 0) {//若队友判定区有牌
                                const cheats = setjudgesResult(judges, cards, player);
                                if (cheats && cheats.length > 0) {//如果有帮助对友改判的牌，则优先帮助
                                    const remainingCards = cards.filter(card => !cheats.includes(card));
                                    if (remainingCards.length === 0) {
                                        排序后 = [[...cheats],[],[]];
                                    } else {
                                        const 排序剩余卡片 = remainingCards.sort((a, b) => get.value(b, target) - get.value(a, target));
                                        let secondtop = [], low = [];
                                        for (let card of 排序剩余卡片) {
                                            const value = get.value(card, target);
                                            if (value >= taoValue - 0.5 || value >= shanValue - 0.5 || value >= jiuValue - 0.5) {
                                                if (secondtop.length < 2) {
                                                    secondtop.push(card);
                                                } else {
                                                    low.push(card);
                                                }
                                            } else {
                                                low.push(card);
                                            }
                                        }
                                        排序后 = [cheats.concat(secondtop), [], [...low]];
                                    }
                                } else {//若没有帮助对友改判的牌
                                    const 排序cards = cards.sort((a, b) => get.value(b, target) - get.value(a, target));
                                    let top = [], low = [];
                                    const wuxieCards = player.getCards('hs').filter(card => get.name(card,player) === 'wuxie');
                                    if (wuxieCards && wuxieCards.length > 0) {//若玩家有无懈可击
                                        for (let card of 排序cards) {
                                            const value = get.value(card, target);
                                            if (value >= taoValue - 0.5 || value >= shanValue - 0.5 || value >= jiuValue - 0.5) {
                                                if (top.length < 2) {
                                                    top.push(card);
                                                } else {
                                                    low.push(card);
                                                }
                                            } else {
                                                low.push(card);
                                            }
                                        }
                                        if (top.length === 0) {
                                            if (low.length > 0) {
                                                top.push(low[0]);
                                                low = low.slice(1);
                                            }
                                        }
                                        排序后 = [[...top], [], [...low]];
                                    } else {//若玩家没有无懈可击
                                        const livenum = player.hp + player.countCards('h', { name: ['tao', 'jiu'] }) - 1;
                                        if (livenum >= 2) {
                                            排序后 = [[], [], cards];
                                        } else {
                                            const lowestValueCard = [排序cards[排序cards.length - 1]];
                                            const remainingCards = 排序cards.filter(card => !lowestValueCard.includes(card));
                                            if (remainingCards.length === 0) {
                                                排序后 = [[...lowestValueCard], [], []];
                                            } else {
                                                const 排序剩余卡片 = remainingCards.sort((a, b) => get.value(b, target) - get.value(a, target));
                                                let secondtop = [], low = [];
                                                for (let card of 排序剩余卡片) {
                                                    const value = get.value(card, target);
                                                    if (value >= taoValue - 0.5 || value >= shanValue - 0.5 || value >= jiuValue - 0.5) {
                                                        if (secondtop.length < 2) {
                                                            secondtop.push(card);
                                                        } else {
                                                            low.push(card);
                                                        }
                                                    } else {
                                                        low.push(card);
                                                    }
                                                }
                                                排序后 = [lowestValueCard.concat(secondtop), [], [...low]];
                                            }
                                        }
                                    }
                                }
                            } else {//若队友判定区无牌
                                const 排序cards = cards.sort((a, b) => get.value(b, target) - get.value(a, target));
                                let top = [], low = [];
                                for (let card of 排序cards) {
                                    const value = get.value(card, target);
                                    if (value >= taoValue - 0.5 || value >= shanValue - 0.5 || value >= jiuValue - 0.5) {
                                        if (top.length < 2) {
                                            top.push(card);
                                        } else {
                                            low.push(card);
                                        }
                                    } else {
                                        low.push(card);
                                    }
                                }
                                if (top.length === 0) {
                                    if (low.length > 0) {
                                        top.push(low[0]);
                                        low = low.slice(1);
                                    }
                                }
                                排序后 = [[...top], [], [...low]];
                            }
                        } else {//若为敌方
                            if (judges.length > 0) {//若敌方判定区有牌
                                const cheats = setjudgesResult(cards, judges, player, true);
                                if (cheats && cheats.length > 0) {//若存在可以帮助对敌改判的牌
                                    const remainingCards = cards.filter(card => !cheats.includes(card));
                                    if (remainingCards.length === 0) {
                                        排序后 = [[],[],[...cheats]];
                                    } else {
                                        const 排序剩余卡片 = remainingCards.sort((a, b) => get.value(a, target) - get.value(b, target));
                                        let top = [], secondlow = [];
                                        for (let card of 排序剩余卡片) {
                                            const value = get.value(card, target);
                                            if (value < taoValue - 0.5 || value < shanValue - 0.5 || value < jiuValue - 0.5) {
                                                if (top.length < 2) {
                                                    top.push(card);
                                                } else {
                                                    secondlow.push(card);
                                                }
                                            } else {
                                                secondlow.push(card);
                                            }
                                        }
                                        if (top.length === 0) {
                                            if (secondlow.length > 0) {
                                                top.push(secondlow[0]);
                                                secondlow = secondlow.slice(1);
                                            }
                                        }
                                        排序后 = [[...top], [], cheats.concat(secondlow)];
                                    }
                                } else {//若没有帮助对敌改判的牌
                                    const 排序cards = cards.sort((a, b) => get.value(a, target) - get.value(b, target));
                                    let top = [], low = [];
                                    for (let card of 排序cards) {
                                        const value = get.value(card, target);
                                        if (value < taoValue - 0.5 || value < shanValue - 0.5 || value < jiuValue - 0.5) {
                                            if (top.length < 2) {
                                                top.push(card);
                                            } else {
                                                low.push(card);
                                            }
                                        } else {
                                            low.push(card);
                                        }
                                    }
                                    if (top.length === 0) {
                                        if (low.length > 0) {
                                            top.push(low[0]);
                                            low = low.slice(1);
                                        }
                                    }
                                    排序后 = [[...top], [], [...low]];
                                }
                            } else {
                                const 排序cards = cards.sort((a, b) => get.value(a, target) - get.value(b, target));
                                let top = [], low = [];
                                for (let card of 排序cards) {
                                    const value = get.value(card, target);
                                    if (value < taoValue - 0.5 || value < shanValue - 0.5 || value < jiuValue - 0.5) {
                                        if (top.length < 2) {
                                            top.push(card);
                                        } else {
                                            low.push(card);
                                        }
                                    } else {
                                        low.push(card);
                                    }
                                }
                                if (top.length === 0) {
                                    if (low.length > 0) {
                                        top.push(low[0]);
                                        low = low.slice(1);
                                    }
                                }
                                排序后 = [[...top], [], [...low]];
                            }
                        }
                        return 排序后;
                    }).set('forced', true).forResult();
                    if (result.bool) {
                        let topcards = result.moved[0];
                        let bottomcards = result.moved[2];
                        if (topcards.length > 0) {
                            const first = ui.cardPile.firstChild;
                            for (let card of topcards) {
                                ui.cardPile.insertBefore(card, first);
                            }
                            player.popup(get.cnNumber(topcards.length) + '上');
                            game.log(player, '将' + get.cnNumber(topcards.length) + '张牌置于牌堆顶！');
                            player.update();
                            game.updateRoundNumber();
                        }
                        if (bottomcards.length > 0) {
                            for (let card of bottomcards) {
                                ui.cardPile.appendChild(card);
                            }
                            player.popup(get.cnNumber(bottomcards.length) + '下');
                            game.log(player, '将' + get.cnNumber(bottomcards.length) + '张牌置于牌堆底！');
                            player.update();
                            game.updateRoundNumber();
                        }
                        if (topcards.length === 0) {
                            await player.loseHp();
                        }
                    }
                }
            }
        },
        "_priority": 0,
    },
    //舌战
    iceshezhan: {
        audio: "ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        prompt: "请选择拼点的角色！",
        groupSkill: "wu",
        async init(player, skill) {
            if(!player.iceshezhan_Compare) player.iceshezhan_Compare = 0;
            if(!player.hasSkill("iceshezhan_clear")) {
                player.addSkill("iceshezhan_clear");               
            }
            player.update();
        },
        filter: function(event, player) {
            if(player.group !== "wu") return false;
            if(player.hasSkill("iceshezhan_off")) return false;
            const targets = game.players.filter(o => o !== player && o.isAlive());
            if(!targets || targets.length === 0) return false;
            for(let target of targets) {
                if(!target.hasSkill("iceshezhan_used") && player.canCompare(target)) {
                    return true;
                }
            }
        },
        filterTarget: function(card, player, target) {
            return target !== player && player.canCompare(target) && !target.hasSkill("iceshezhan_used");
        },
        selectTarget: 1,
        ai2: function(target) {
            const player = _status.event.player;
            const att = get.attitude(player, target);
            const phs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
            const ths = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
            return att < 2 && (get.number(phs[0]) > get.number(ths[0]));
        },
        async content(event, trigger, player) {
            if(!player.iceshezhan_Compare) player.iceshezhan_Compare = 0;
            const target = event.targets[0];
            if(!target.hasSkill("iceshezhan_used")) target.addTempSkill("iceshezhan_used");
            let result= await player.chooseToCompare(target).forResult();
            if(result.bool) {
                player.iceshezhan_Compare ++;
                await player.draw();
                if(!target.hasSkill("iceshezhan_damage")) {
                    target.addTempSkill("iceshezhan_damage", {player:"phaseBegin"});
                    target.markSkill("iceshezhan_damage");
                }
            } else if (result.tie) {
                const winnum = player.iceshezhan_Compare;
                let numdraw = Math.max(1,Math.min(3,winnum));
                if(numdraw > 0) await player.draw(numdraw);
                if(!player.hasSkill("iceshezhan_off")) player.addTempSkill("iceshezhan_off");

                if(!player.hasSkill("iceshezhan_damage")) {
                    player.addTempSkill("iceshezhan_damage", {player:"phaseBegin"});
                    player.markSkill("iceshezhan_damage");
                }
                if(!target.hasSkill("iceshezhan_damage")) {
                    target.addTempSkill("iceshezhan_damage", {player:"phaseBegin"});
                    target.markSkill("iceshezhan_damage");
                }
            } else {
                const winnum = player.iceshezhan_Compare;
                let numdraw = Math.max(1,Math.min(3,winnum));
                if(numdraw > 0) await player.draw(numdraw);
                if(!player.hasSkill("iceshezhan_off")) player.addTempSkill("iceshezhan_off");

                if(!player.hasSkill("iceshezhan_damage")) {
                    player.addTempSkill("iceshezhan_damage", {player:"phaseBegin"});
                    player.markSkill("iceshezhan_damage");
                }
            }
        },
        ai: {
            order: 13,
            threaten: function(player, target) {
                const att = get.attitude(player, target);
                if (att < 2) {
                    return 3;
                } else {
                    return 0.5;
                }
            },
            result: {
                target: function(player,target){
                    const enemys = game.players.filter(o => o !== player && o.isAlive() && get.attitude(player, o) < 2 && !o.hasSkill("iceshezhan_used") && player.canCompare(o));
                    if(!enemys || enemys.length === 0) return 0;
                    for(let enemy of enemys) {
                        const phs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                        const ths = enemy.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                        if(get.number(phs[0]) > get.number(ths[0])) {
                            return -10;
                        }
                    }
                    return 0;
                },
            },
        },
        subSkill: {
            off: {
                charlotte:true,
                unique:true,
                sub: true,
                sourceSkill: "iceshezhan",
                "_priority": Infinity,
            },
            used: {
                charlotte:true,
                unique:true,
                sub: true,
                sourceSkill: "iceshezhan",
                "_priority": Infinity,
            },
            damage: {
                mark:true,
                marktext:"<font color= #AFEEEE>增伤</font>",
                intro:{
                    mark: function(dialog, storage, player) {
                        dialog.addText(setColor("〖舌战·增伤〗：受到的伤害 + 1！"));
                    },
                    markcount: function(storage, player) {
                        const num = player.iceshezhan_damage;
                        if (num && num > 0) {
                            return num;
                        } else {
                            return 0;
                        }
                    },
                    onunmark: true,
                    name:"<font color= #AFEEEE>舌战·增伤</font>",
                },
                trigger: {
                    player: "damageBegin",
                },
                charlotte:true,
                unique:true,
                direct:true,
                async init(player, skill) {
                    if(!player.iceshezhan_damage) player.iceshezhan_damage = 3;
                },
                filter: function (event, player) {
                    const source = event.source;
                    if (!source) return false;
                    return event.num > 0 && player.iceshezhan_damage > 0;
                },
                async content(event, trigger, player) {
                    trigger.num++;
                    player.iceshezhan_damage--;
                    player.markSkill("iceshezhan_damage");
                    const num = player.iceshezhan_damage;
                    if (num && num <= 0) {
                        player.unmarkSkill("iceshezhan_damage");
                        player.removeSkill("iceshezhan_damage");
                        player.update();
                    }
                },
                sub: true,
                sourceSkill: "iceshezhan",
                "_priority": Infinity,
            },
        },
        "_priority": 0,
    },
    iceshezhan_clear: {
        trigger: {
            global: "phaseAfter",
            player: "compare",
            target: "compare",
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        silent: true,
        forced: true,
        filter: function(event, player,name) {
            if(player.group !== "wu") return false;
            if(!player.hasSkill("iceshezhan")) return false;
            if(name === "phaseAfter") {
                if(!player.iceshezhan_Compare) player.iceshezhan_Compare = 0;
                player.iceshezhan_Compare = 0;
                return;
            } else {
                if (event.player == player) {
                    return !event.iwhile && get.number(event.card1) == 7;
                } else {
                    return get.number(event.card2) == 7;
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if(Time === "phaseAfter") return;
            game.log(player, "拼点牌点数视为", "#yK");
            if (player == trigger.player) {
                trigger.num1 = 13;
            } else {
                trigger.num2 = 13;
            }
        },
        "_priority": Infinity,
    },
    //隆对基本
    icelongdui_basic: {
        mark:true,
        marktext:"<font color= #AFEEEE>基本</font>",
        intro:{
            content: function (storage, player) {
                return setColor("使用基本牌的基础数值 + 1！");;
            },
            onunmark: true,
            name:"<font color= #AFEEEE>隆对·基本</font>",
        },
        trigger:{
            player:["useCard","phaseBegin"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        silent: true,
        forced: true,
        filter:function (event, player, name) {
            if (name === "useCard") {
                return get.type(event.card) == "basic";
            } else if (name === "phaseBegin") {
                player.unmarkSkill("icelongdui_basic");
                player.removeSkill("icelongdui_basic");
                player.update();
                return;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "phaseBegin") return;
            trigger.baseDamage++;
            game.log(player, "使用的", trigger.card, "基础数值+1");
        },
        "_priority":520,
    },
    //隆对锦囊
    icelongdui_trick: {
        mark:true,
        marktext:"<font color= #AFEEEE>锦囊</font>",
        intro:{
            content: function (storage, player) {
                return setColor("使用普通锦囊牌时可为之增加/减少一个目标！");;
            },
            onunmark: true,
            name:"<font color= #AFEEEE>隆对·锦囊</font>",
        },
        trigger:{
            player:["useCard","phaseBegin"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        silent: true,
        forced: true,
        filter:function (event, player, name) {
            if (name === "useCard") {
                const cardinfo = get.info(event.card, false);
                if (cardinfo.allowMultiple === false) return false;
                if (cardinfo.multitarget === false) return false;
                if (cardinfo.type === "trick") {
                    const targets = event.targets;
                    if (!targets || targets.length === 0) return false;
                    const hastargets = game.players.filter(o => o.isAlive() && !targets.includes(o) && lib.filter.targetEnabled2(event.card, player, o));
                    if (hastargets && hastargets.length > 0) {
                        return true;
                    }
                    if (targets && targets.length > 1) {
                        return true;
                    }
                    return false;
                }
                return false;
            } else if (name === "phaseBegin") {
                player.unmarkSkill("icelongdui_trick");
                player.removeSkill("icelongdui_trick");
                player.update();
                return;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if (Time === "phaseBegin") return;
            const targets = trigger.targets;
            let text1 = "为" + get.translation(trigger.card) + "增加一个目标";
            let text2 = "为" + get.translation(trigger.card) + "减少一个目标";
            let lists = [];
            let Control1 = false, Control2 = false;
            const hastargets = game.players.filter(o => o.isAlive() && !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o));
            if (hastargets && hastargets.length > 0) {
                lists.push(text1);
                Control1 = true;
            }
            if (targets && targets.length > 1) {
                lists.push(text2);
                Control2 = true;
            }
            if (lists.length === 0) return;
            if (!lists.includes('cancel2')) lists.push('cancel2');
            const result = await player.chooseControl(lists).set ("ai", control => {
                const effect = get.effect(player, trigger.card, player, player);
                if (effect > 0) {//如果此牌站在玩家自身角度为正收益
                    if (Control1) {
                        const hasFriends = game.players.filter(o => o.isAlive() && !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o) && get.attitude(player, o) >= 2);
                        if (hasFriends && hasFriends.length > 0) return text1;
                    }
                    if (Control2) {
                        const hasEmptys = game.players.filter(o => o.isAlive() && targets.includes(o) && get.attitude(player, o) < 2);
                        if (hasEmptys && hasEmptys.length > 0) return text2;
                    }
                    return 'cancel2';
                } else if (effect < 0) {//如果此牌站在玩家自身角度为负收益
                    if (Control1) {
                        const hasEmptys = game.players.filter(o => o.isAlive() && !targets.includes(o) && lib.filter.targetEnabled2(trigger.card, player, o) && get.attitude(player, o) < 2);
                        if (hasEmptys && hasEmptys.length > 0) {
                            for (let Empty of hasEmptys) {
                                if (get.effect(Empty, trigger.card, player, player) < 0) {
                                    return text1;//如果此牌站在玩家角度，对某个敌方释放时也是负收益，则增加目标
                                }
                            }
                        }
                    }
                    if (Control2) {//如果此牌站在玩家自身角度为负收益
                        const hasFriends = game.players.filter(o => o.isAlive() && targets.includes(o) && get.attitude(player, o) >= 2);
                        if (hasFriends && hasFriends.length > 0) {
                            for (let Friend of hasFriends) {
                                if (get.effect(Friend, trigger.card, player, player) < 0) {
                                    return text2;//如果此牌目标中有友方，且站在玩家角度看友方对此牌的收益也为负收益，则减少目标
                                }
                            }
                        }
                    }
                    return 'cancel2';
                }
                return 'cancel2';
            }).forResult();
            if (result.control === 'cancel2') return;
            let TXT = "";
            if (result.control === text1) {
                TXT = text1;
            } else if (result.control === text2) {
                TXT = text2;
            }
            const chooseresult = await player.chooseTarget(TXT, function (card, player, target) {
                if (result.control === text1) {
                    return !targets.includes(target) && lib.filter.targetEnabled2(trigger.card, player, target);
                } else if (result.control === text2) {
                    return targets.includes(target);
                }
            }).set("ai", function (target) {
                const player = _status.event.player;
                const card = _status.event.getTrigger().card;
                if (result.control === text1) {
                    return get.effect(target, card, player, player);
                } else if (result.control === text2) {
                     return -get.effect(target, card, player, player);
                }
            }).set('forced', true).forResult();
            if (chooseresult.bool) {
                const target = chooseresult.targets[0];
                if (result.control === text1) {
                    game.log(player, "为〖" + get.translation(trigger.card) + "〗增加了一个目标：" + get.translation(target));
                    if (!targets.includes(target)) {
                        targets.push(target);
                    }
                } else if (result.control === text2) {
                    game.log(player, "为〖" + get.translation(trigger.card) + "〗减少了一个目标：" + get.translation(target));
                    if (targets.includes(target)) {
                        targets.splice(targets.indexOf(target), 1);
                    }
                }
            }
        },
        "_priority":521,
    },
    //隆对装备
    icelongdui_equip: {
        mark:true,
        marktext:"<font color= #AFEEEE>上限</font>",
        intro:{
            content: function (storage, player) {
                const ecardsnum = player.getCards("e").length;
                return "手牌上限 + " + ecardsnum + "！";
            },
            onunmark: true,
            name:"<font color= #AFEEEE>隆对·上限</font>",
        },
        mod: {
            maxHandcard: function (player, num) {
                const ecardsnum = player.getCards("e").length;
                return num + ecardsnum;
            },
        },
        trigger:{
            player:["phaseBegin"],
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        silent: true,
        forced: true,
        filter:function (event, player) {
            player.unmarkSkill("icelongdui_equip");
            player.removeSkill("icelongdui_equip");
            player.update();
        },
        "_priority":522,
    },
    //喵林夕
    icexihuo: {
        audio: "ext:银竹离火/audio/character/skill:2",
        trigger: {
            global: ["phaseBegin"],
        },
        firstDo: true,
        unique: true,
        locked: false,
        direct:true,
        async init(player, skill) {
            player.icexihuocards = [];
        },
        filter: function (event, player, name) {
            return player.countCards('h') > 0;
        },
        async content(event, trigger, player) {
            async function icexihuo_guanxing(target, info = "top") {
                const cards = target.getCards('h');
                if (!cards || cards.length === 0) return;
                let TXT_one = '';
                let TXT_two = '';
                if (info === "top") {
                    TXT_one = setColor("〖牌堆顶〗");
                    TXT_two = setColor("请将所有手牌按任意顺序置于牌堆顶！");
                } else if (info === "bottom") {
                    TXT_one = setColor("〖牌堆底〗");
                    TXT_two = setColor("请将所有手牌按任意顺序置于牌堆底！");
                }
                game.cardsGotoOrdering(cards);
                const result = await target.chooseToMove("〖戏火〗",true)
                .set("list", [[TXT_one, cards]]).set("prompt", TXT_two)
                .set("filterMove", (from, to, moved) => {
                    return true;
                }).set('filterOk', (moved) => {
                    return true;
                }).set("processAI", (list) => {
                    let cards= list[0][1];
                    let 排序后 = [[]];
                    if (info === "top") {
                        const tttt = _status.currentPhase;
                        const judges = tttt.getCards("j");
                        const wuxie_one = target.getCards('hs').filter(card => get.name(card,target) === 'wuxie');
                        const wuxie_two = tttt.getCards('hs').filter(card => get.name(card,tttt) === 'wuxie');
                        const hasFriend = get.attitude(target, tttt) >= 2;
                        if (hasFriend) {
                            if (judges.length > 0 && !wuxie_one.length && !wuxie_two.length) {
                                let cheats = setjudgesResult(judges,cards,target,false);//令判定牌失效的卡牌
                                if (cheats.length > 0) {
                                    const 排序剩余卡片= cards.filter(card => !cheats.includes(card)).sort((a, b) => get.value(b, tttt) - get.value(a, tttt));
                                    cards = cheats.concat(排序剩余卡片);
                                } else {
                                    cards = cards.sort((a, b) => get.value(b, tttt) - get.value(a, tttt));
                                }
                            } else {
                                cards = cards.sort((a, b) => get.value(b, tttt) - get.value(a, tttt));
                            }
                        } else {
                            cards = cards.sort((a, b) => get.value(a, tttt) - get.value(b, tttt));
                        }
                    } else if (info === "bottom") {
                        cards = cards.sort((a, b) => get.value(a, target) - get.value(b, target));
                    }
                    return [cards];
                }).forResult();
                if (result.bool) {
                    const cards = result.moved[0];
                    await icexihuo_check(cards);
                    if (info === "top") {
                        target.chooseCardsToPile(cards,"top");
                    } else if (info === "bottom") {
                        target.chooseCardsToPile(cards,"bottom");

                    }
                }
            };
            async function icexihuo_useskill(target) {
                const cards = target.getCards('h');
                if (!cards || cards.length === 0) return;
                const TXT = setColor("〖戏火〗");
                let list = [];
                let numdraw = 0;
                if (target === player) {
                    numdraw = target.getDamagedHp() + (target.hasSkill('icelingxi') ? target.lingxi_draw : 0);
                } else {
                    numdraw = target.getDamagedHp();
                }
                list = [
                    setColor("〖选项一〗：是否要将所有手牌置于〖牌堆顶〗，并从〖牌堆底〗摸") + get.cnNumber(numdraw) + "张牌？",
                    setColor("〖选项二〗：是否要将所有手牌置于〖牌堆底〗，并从〖牌堆顶〗摸") + get.cnNumber(numdraw) + "张牌？",
                ];
                const chooseButton = await target.chooseButton([TXT ,
                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", function (button) {
                    if (button.link === 0) {
                        return target.countCards('h') > 0;
                    } else if (button.link === 1) {
                        return target.countCards('h') > 0;
                    }
                }).set("selectButton", 1).set("ai", function (button) {
                    function getLink() {
                        const tttt = _status.currentPhase;//当前回合角色
                        const judges = tttt.getCards("j");
                        const wuxie_one = target.getCards('hs').filter(card => get.name(card,target) === 'wuxie');
                        const wuxie_two = tttt.getCards('hs').filter(card => get.name(card,tttt) === 'wuxie');
                        const hasFriend = get.attitude(target, tttt) >= 2;
                        if (hasFriend && judges.length && !wuxie_one.length && !wuxie_two.length) {
                            let cheats = setjudgesResult(judges,cards,target,false);//令判定牌失效的卡牌
                            if (cheats.length > 0) return 0;
                        }
                        if (target.countCards('h') <= numdraw) {
                            return 1;
                        } else {
                            return 2;
                        }
                    }
                    if(getLink() === 2) return false;
                    return button.link === getLink();
                })/*.set('forced', target !== player)*/.forResult();
                if (chooseButton.bool) {
                    player.logSkill(event.name);
                    const choices = chooseButton.links;
                    if (choices.includes(0)) {
                        await icexihuo_guanxing(target, "top");
                        if (numdraw > 0) {
                            const gaincards =  get.bottomCards(numdraw);
                            await target.gain(gaincards);
                        }
                    } else if (choices.includes(1)) {
                        await icexihuo_guanxing(target, "bottom");
                        if (numdraw > 0) {
                            const gaincards =  get.cards(numdraw);
                            await target.gain(gaincards);
                        }
                    }
                    if (target === player && target.hasSkill('icelingxi')) {
                        target.lingxi_draw = 0;
                        player.updateMarks('icelingxi');
                    }
                    if (target !== player) return;
                    if (target.hasSkill("icedoumao_MOD")) return;
                    const otherPlayers = game.filterPlayer(current => current != player && current.getCards('he').length > 0);
                    if (!otherPlayers || otherPlayers.length === 0) return;
                    const result = await target.chooseTarget('是否令一名角色执行一次〖戏火〗前半部分？', (card, p, t) => {
                        return t.getCards('h').length > 0 &&  t !== player;
                    }).set('ai', t => {
                        const friends = game.filterPlayer(o => o !== player && get.attitude(player, o) >=2 && o.countCards('h') > 0 && o.countCards('h') <= o.getDamagedHp());
                        const enemies = game.filterPlayer(o => o !== player && get.attitude(player, o) < 2 && o.countCards('h') > 0 && o.countCards('h') > o.getDamagedHp());
                        if (friends.length > 0) {
                            let sortfriends = friends.sort((a, b) => {
                                const a_num = Math.abs(a.getDamagedHp() - a.countCards('h'));
                                const b_num = Math.abs(b.getDamagedHp() - b.countCards('h'));
                                if  (a_num !== b_num) return b_num - a_num;
                                return a.hp - b.hp;
                            });
                            return t === sortfriends[0];
                        } else if (enemies.length > 0) {
                            let sortenemies = enemies.sort((a, b) => {
                                const a_num = Math.abs(a.getDamagedHp() - a.countCards('h'));
                                const b_num = Math.abs(b.getDamagedHp() - b.countCards('h'));
                                if  (a_num !== b_num) return b_num - a_num;
                                return b.hp - a.hp;
                            });
                            return t === sortenemies[0];
                        }
                        return false;
                    }).forResult();
                    if (result.bool) {
                        player.logSkill(event.name);
                        const target2 = result.targets[0];
                        game.log(target, '使用了〖戏火〗技能，令', target2, '执行了一次〖戏火〗前半部分！');
                        await icexihuo_useskill(target2);
                    }
                }
            };
            async function icexihuo_check(cards) {
                const pilescards = ui.cardPile.childNodes;
                let checkcards = [];
                for(let card of pilescards) {
                    if (card.storage.icexihuo) {
                        if (!checkcards.includes(card)) checkcards.push(card);
                    }
                }
                let setcardslist = cards.concat(checkcards); 
                for (let card of setcardslist) {
                    if (!card.storage.icexihuo) {
                        card.storage.icexihuo = true;
                    }
                }
                if(setcardslist.length > 4) {
                    for (let i = 4; i < setcardslist.length; i++) {
                        setcardslist[i].storage.icexihuo = false;
                        delete setcardslist[i].storage.icexihuo;
                    }
                }
            };
            await icexihuo_useskill(player);
        },
        group: "icexihuo_gain",
        subSkill: {
            gain: {
                trigger: {
                    player: ["gainEnd","loseAfter"],
                    global: ["loseAsyncEnd","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
                },
                charlotte: true,
                unique: true,
                direct: true,
                silent: true,
                popup: false,
                filter: function(event, player, name) {
                    if (!player.hasSkill('icexihuo')) return;
                    if (name == 'gainEnd' || name == 'loseAsyncEnd' ) {
                        const cards = event.getg(player);
                        if (!cards.length) return false;
                        return cards.some(card => card.storage.icexihuo);
                    } else {
                        const evt = event.getl(player);
                        if (!evt) return false;
                        return evt.cards && evt.cards.length > 0;
                    }
                },
                async content(event, trigger, player) {
                    const Time = event.triggername;
                    if (Time == 'gainEnd' || Time == 'loseAsyncEnd') { 
                        const cards = trigger.getg(player);
                        if (cards && cards.length > 0) {
                            let totagCards = cards.filter(card => card.storage.icexihuo);
                            player.addGaintag(totagCards, "icexihuo_tag");
                        }
                    } else {
                        const evt = trigger.getl(player);
                        const cards = evt.cards;
                        for(let card  of cards) {
                            if (card.storage.icexihuo) {
                                card.storage.icexihuo = false;
                                delete card.storage.icexihuo;
                            }
                        }
                    }
                },
                sub: true,
                sourceSkill: "icexihuo",
                forced: true,
                "_priority": 1,
            },
        },
        "_priority": 521,
    },
    icelingxi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        marktext: "<font color= #0088CC>伶息</font>",
        intro: {
            content: function(storage, player) {
                let key = player.hasSkill("icedoumao_MOD");
                const setnum = player.lingxi_draw;
                if (setnum >= 0) {
                    return '〖戏火〗摸牌数增加：' + setnum;
                } else {
                    return '〖戏火〗摸牌数减少：' + setnum;
                }
            },
            name: "<font color= #0088CC>伶息</font>",
        },
        trigger: {
            player: ["gainEnd","loseAfter"],
            global: ["phaseEnd","loseAsyncEnd","equipAfter","addJudgeAfter","gainAfter","loseAsyncAfter","addToExpansionAfter"],
        },
        async init(player, skill) {
            player.lingxi_draw = 0;
        },
        locked: true,
        direct: true,
        filter: function (event, player, name) {
            if(name == "phaseEnd"){
                if(player.hasSkill("icedoumao_MOD")){
                    player.lingxi_draw = 0;
                    player.updateMarks('icelingxi');
                    return true;
                }
                return false;
            } else {
                if(player.hasSkill("icedoumao_MOD")) return false;
                if(name == 'gainEnd' || name == 'loseAsyncEnd'){
                    const cards = event.getg(player);
                    if (!cards.length) return false;
                    return true;
                } else {
                    const evt = event.getl(player);
                    if (!evt) return false;
                    return (evt.hs && evt.hs.length > 0) || (evt.es && evt.es.length > 0);
                }
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            if(Time == "phaseEnd") {
                const pilescards = ui.cardPile.childNodes;
                let gainlist = [];
                for(let card of pilescards) {
                    if (card.storage.icexihuo) {
                        if (!gainlist.includes(card)) gainlist.push(card);
                    }
                }
                if (gainlist.length) {
                    player.logSkill(event.name);
                    await player.gain(gainlist, "gain2");
                }
                return;
            } else {
                if(Time == "gainEnd" || Time == "loseAsyncEnd"){
                    const cards = trigger.getg(player);
                    player.lingxi_draw -= cards.length;
                    if (player.lingxi_draw < -4) player.lingxi_draw = -4;
                    player.updateMarks('icelingxi');
                } else {
                    const evt = trigger.getl(player);
                    if (evt.hs && evt.hs.length > 0) {
                        player.logSkill(event.name);
                        player.lingxi_draw += evt.hs.length;
                    }
                    if (evt.es && evt.es.length > 0) {
                        player.logSkill(event.name);
                        player.lingxi_draw += evt.es.length;
                    }
                    if (player.lingxi_draw > 4) player.lingxi_draw =  4;
                    player.updateMarks('icelingxi');
                }
            }
        },
        "_priority": 1314,
    },
    icedoumao: {
        audio: "ext:银竹离火/audio/character/skill:1",
        locked: true,
        direct: true,
        async init(player, skill) {
            if (!player.hasSkill("icedoumao_MOD")) player.addSkill("icedoumao_MOD");
            player.logSkill(skill);
        },
        "_priority": 1314,
    },
    icedoumao_MOD: {
        audio: "ext:银竹离火/audio/character/skill:1",
        mark:true,
        marktext:"<font color= #0088CC>逗猫</font>",
        intro:{
            content:function(){
                let TXT = setColor("回合开始时，你可以弃置一张牌并选择一名其他角色，转移「逗猫」，并使其摸一张牌，回合结束时，若你拥有「逗猫」，则需弃置一张牌。");
                return TXT;
            },
        },
        trigger: {
            player: ["phaseBegin","phaseEnd"],
        },
        superCharlotte:true,
        charlotte:true,
        unique:true,
        firstDo: true,
        direct: true,
        filter: function (event, player,name) {
            const targets = game.players.filter(o => o!== player && o.isAlive() && !o.hasSkill("icedoumao_MOD"));
            if(name == "phaseBegin"){
                //player.getDiscardableCards(player,'he').length > 0
                return targets.length > 0 && player.countCards('he') > 0;
            } else if(name == "phaseEnd"){
                return player.countCards('he') > 0;
            }
        },
        async content(event, trigger, player) {
            const Time = event.triggername;
            const enemys = game.filterPlayer(o => get.attitude(player, o) < 2 && !o.hasSkill("icedoumao_MOD"));
            if(Time=="phaseBegin"){
                let TXT = setColor("是否要弃置一张牌并选择一名其他角色，转移「逗猫」，并使其摸一张牌？");
                let result = await player.chooseCard("he",TXT ).set("ai", (card) => {
                    const cards = player.getCards('he').sort((a, b) => get.value(a, player) - get.value(b, player));
                    if (!enemys || !enemys.length) return false;
                    if (player.isDamaged() && cards.length == 1 && get.name(cards[0], player) == "tao" && player.canUse(cards[0],player)) return false;
                    return get.value(card, player) <= get.value(cards[0], player);
                }).forResult();
                if(result.bool){
                    const cards = result.cards;
                    await player.discard(cards[0]);
                    let Result = await player.chooseTarget("选择转移「逗猫」的目标", (card, player, target) => {
                        return target !== player && target.isAlive();
                    }).set('ai', target => {
                        if (enemys && enemys.length > 0){
                            let sortEnemys = enemys.sort((a, b) => {
                                if (a.countCards('he') !== b.countCards('he')) return a.countCards('he') - b.countCards('he');
                                return a.hp - b.hp;
                            });
                            return target == sortEnemys[0];
                        } else {
                            const targets = game.players.filter(o => o!== player && o.isAlive() && !o.hasSkill("icedoumao_MOD"));
                            let sortTargets = targets.sort((a, b) => {
                                if (a.countCards('he') !== b.countCards('he')) return a.countCards('he') - b.countCards('he');
                                return a.hp - b.hp;
                            });
                            return target == sortTargets[0]
                        }
                    }).set('forced', true).forResult();
                    if(Result.bool){
                        let target = Result.targets[0];
                        player.logSkill("icedoumao_MOD");
                        player.line(target,"ice");
                        if(!target.hasSkill("icedoumao_MOD")){
                            target.addSkill("icedoumao_MOD");
                        }
                        player.removeSkill("icedoumao_MOD");
                        await target.draw();
                    }
                }
            } else if(Time=="phaseEnd"){
                if (player.countCards('he') > 0) {
                    await player.chooseToDiscard(1, 'he', true);
                }
            }
        },
        "_priority": 5210,
    },
    //明徐阶
    mingxinxue: {
        audio: "ext:银竹离火/audio/character/skill:2",
        marktext: "知",
        onremove: function (player, skill) {
            var cards = player.getExpansions(skill);
            if (cards.length) player.loseToDiscardpile(cards);
        },
        intro: {
            content: "expansion",
            markcount: "expansion",
        },
        enable: "phaseUse",
        persevereSkill: true,
        filter: function (event, player) {
            //既然这样设定了必须选择不同的卡牌名字置于武将牌上！这叫技能逻辑的合理性
            var storedCards = player.getExpansions('mingxinxue');
            return player.getCards('he').some(card => !storedCards.includes(card.name)) && player.getExpansions('mingxinxue').length < 5;
        },
        usable: 3,
        selectCard: 1,
        position:"he",
        filterCard: function (card, player) {
            var storedCards = player.getExpansions('mingxinxue');
            return !storedCards.some(storedCard => storedCard.name === card.name);
        },
        discard: false,
        lose: false,
        delay: false,
        check: function(card) {
            //满足什么条件下，储存什么类型什么名字的牌？思考一下
            //分两种情况，拥有革弊前，拥有革弊后！但是回合外要考虑生存，那么必须满足手牌中有牌名相同的牌。
            //武将技能文案已经全部定案了，基本一套公式打出初具成型！别对我说你不会玩根据最新文案！
            //你也别想了，我这边帮你想吧，因为这只是AI的一部分。选牌！ 发动技能也需要写！与其技能联动也需要写！
            //为什么大家都不愿意为线下单机写主动技能的AI，可变因素很多！重复工作（但写法不同）很多，还有可联动性越多思考的越多！
            //尤其是可卡牌名字牵扯到一起。写法千变万化。就相当于现实生活中，垃圾老板的一句话，你需要把方案改了又改！
            //我这边这个武将包就这么多武将了，有趣的机制在添加新武将吧。单纯堆砌数值和无趣的机制就不写了！
                //因为这个武将的文案  限定技之后就立马获得最终形态，没有任何过度性！究极点杀！不管是100还是成千上万血的武诸葛，在你觉醒后如果他手牌点数均比你的手牌点数小，都是一张纸！除非有技能濒死回满血！
                //谁在你面前都是死路一条，这个设定我不是很认同，但是机制很有趣。我也懒得给你改数值了！我现在做的就是，让你看看了解三国杀游戏机制、又会写AI代码的，一看文案就基本知道你这个
                //自定义武将的如何使用的扩展作者，如何使用这个武将，然后把其中一套打法用AI的方式赋值给这个武将的！
            //AI代码如下↓↓↓↓↓↓↓
            var player = _status.event.player;
            if (ui.selected.cards.length && ui.selected.cards[0].name == "du") return 0;
            if (!ui.selected.cards.length && card.name == "du") return 20;
            if (ui.selected.cards.length > 1) return 0;
            var storedCards = player.getExpansions('mingxinxue');
            var HandCards = player.getCards('h');
            var cardName = get.name(card);
            if (HandCards.some(c => storedCards.includes(c.name)) || player.getExpansions('mingxinxue').length >= 5) return 0;
                //卡牌结构，心学技能机制;此阶段对于心学有用的牌，且卡牌结构有多张的卡牌有"杀44张、闪24张、桃12、酒5、决斗3、五谷2、顺手5、过拆6、乐不3、无中4 、借刀2、火攻3、兵粮2、铁索6、闪电2 、无懈7"
                //按照权重，以及对于心学机制再觉醒前有用的卡牌
            if (!player.hasSkill("minggebi") || player.hasSkill("minggebi_used")) {
                if (cardName === "sha") {
                    if (HandCards.some(c => get.name(c) === "sha")) return 10;
                } else if (cardName === "shan") {
                    if (HandCards.some(c => get.name(c) === "shan")) return 9;
                } else if (cardName === "tao") {
                    if (HandCards.filter(c => get.name(c) === "tao").length > 1) return 8;
                } else if (cardName === "wuxie") {
                    if (HandCards.filter(c => get.name(c) === "wuxie").length > 1) return 7;
                } else if (cardName === "tiesuo") {
                    if (HandCards.filter(c => get.name(c) === "tiesuo").length > 1) return 6;
                } else if (cardName === "guohe") {
                    if (HandCards.filter(c => get.name(c) === "guohe").length > 1) return 6;
                } else if (cardName === "shunshou") {
                    if (HandCards.filter(c => get.name(c) === "shunshou").length > 1) return 5;
                } else if (cardName === "jiu") {
                    if (HandCards.filter(c => get.name(c) === "jiu").length > 1) return 5;
                } else if (cardName === "wuzhong") {
                    if (HandCards.filter(c => get.name(c) === "wuzhong").length > 1) return 4;
                } else if (cardName === "lebu" || cardName === "juedou" || cardName === "jiu") {
                    if (HandCards.filter(c => get.name(c) === "lebu").length > 1 ||
                        HandCards.filter(c => get.name(c) === "juedou").length > 1 ||
                        HandCards.filter(c => get.name(c) === "jiu").length > 1) {
                        return 0.5;
                    }
                } else return 0;
            } else if (player.hasSkill("minggebi") && !player.hasSkill("minggebi_used") ) {
                if (cardName === "sha") {
                    if (HandCards.some(c => get.name(c) === "sha")) return 10;
                } else if (cardName === "shan") {
                    if (HandCards.some(c => get.name(c) === "shan")) return 9;
                } else if (cardName === "tao") {
                    if (HandCards.filter(c => get.name(c) === "tao").length > 1) return 8;
                } else if (cardName === "wuxie") {
                    if (HandCards.filter(c => get.name(c) === "wuxie").length > 1) return 7;
                } else if (cardName === "tiesuo") {
                    if (HandCards.filter(c => get.name(c) === "tiesuo").length > 1) return 6;
                } else if (cardName === "guohe") {
                    if (HandCards.filter(c => get.name(c) === "guohe").length > 1) return 6;
                } else if (cardName === "shunshou") {
                    if (HandCards.filter(c => get.name(c) === "shunshou").length > 1) return 5;
                } else if (cardName === "jiu") {
                    if (HandCards.filter(c => get.name(c) === "jiu").length > 1) return 5;
                } else if (cardName === "wuzhong") {
                    if (HandCards.filter(c => get.name(c) === "wuzhong").length > 1) return 4;
                } else if (cardName === "lebu" || cardName === "juedou" || cardName === "jiu") {
                    if (HandCards.filter(c => get.name(c) === "lebu").length > 1 ||
                        HandCards.filter(c => get.name(c) === "juedou").length > 1 ||
                        HandCards.filter(c => get.name(c) === "jiu").length > 1) {
                        return 3;
                    }
                } else return 2;
            }
            return 0;
        },
        group: ["mingxinxue_use"],
        content: function () {
            player.addToExpansion(cards, 'giveAuto', player).gaintag.add('mingxinxue');
            if (player.storage.mingxinxue) {
                player.draw();
            }
        },
        ai:{
            threaten:1.5,
            order:13,
            result:{
                player:1,
            },
        },
        subSkill: {
            use: {
                audio: "mingxinxue",
                trigger: {
                    player: ["respond", "useCard"],
                },
                persevereSkill: true,
                unique: true,
                forced: false,
                locked: false,
                direct: true,
                filter: function (event, player) {
                    var storedCards = player.getExpansions('mingxinxue');
                    return event.card && storedCards.some(card => card.name === event.card.name);
                },
                content: function () {
                    'step 0'
                    player.chooseCardButton(player.getExpansions('mingxinxue'), '是否要弃置1张与此牌名相同的「知」并摸两张牌？').set('filterButton', function(button) {
                        return button.link.name === trigger.card.name;
                    }).set('ai', function(button) {
                        return true;
                    });
                    'step 1'
                    if (result && result.bool && result.links && result.links.length) {
                        player.logSkill(event.name);
                        player.discard(result.links);
                        if (player.hasSkill("mingyinren")) {
                            player.addMark("mingyinren", 1);
                        } 
                        player.draw(2);
                    }
                },
                sub: true,
                sourceSkill: "mingxinxue",
                "_priority": 0,
            },
        },
        "_priority": 0,
    },
    mingyinren: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark: true,
        onremove: true,
        marktext: "<span style=\"color: #AFEEEE\">隐忍</span>",
        intro:{
            content:function (storage, player) {
                var nummark = player.countMark('mingyinren');
                return '你已因触发〖心学〗移去过' + nummark+'张「知」标记！';
            },
            name:"<span style=\"color: #AFEEEE\">隐忍</span>",
        },
        trigger: {
            player: ["phaseBegin", "phaseEnd"],
        },
        persevereSkill:true,
        unique:true,
        forced:true,
        locked:true,
        juexingji:true,
        skillAnimation:true,
        animationColor:"thunder",
        filter: function (event, player) {
            return player.countMark('mingyinren') >= 3;
        },
        derivation:["mingchuyan","minggebi"],
        content: function () {
            player.awakenSkill("mingyinren");
            player.storage.mingxinxue = true;
            player.removeMark('mingyinren', player.countMark('mingyinren'));
            player.addSkill("mingchuyan");
            player.insertPhase();
        },
        "_priority": 0,
    },
    mingchuyan: {
        audio: "ext:银竹离火/audio/character/skill:2",
        mark:true,
        limited:true,
        skillAnimation:"epic",
        animationColor:"thunder",
        async init(player) {
            player.storage.mingchuyan = false;
        },
        intro:{
            content:"limited",
        },
        enable: "phaseUse",
        persevereSkill:true,
        unique:true,
        forced:true,
        locked:true,
        direct: true,
        filter: function (event, player) {//这个是触发此技能，过滤器函数：也就是你这个技能满足什么条件下，才能发动！！！！！
            //你知道你这个技能描述的弊端吗？
            //………………
            //“出牌阶段你可以减少一点体力上限并移去一张「知」令一名手牌数不小于一号位的角色将体力值和手牌数调整至一，然后你获得〖革弊〗。”，
            //………………
            //就一个逗号，按照技能描述：
            //①如果我觉得前边一句话全部都是触发限定技能的条件，缺一不可；你怎么说？
            //②如果我觉得前边一句话全部都是  此技能获得〖革弊〗的前提条件，缺一不可；你怎么说？
            //………………
            //其他的，我也不多问了：我这边按照修改后的文案：”限定技：出牌阶段，你可以移去一张「知」,并执行以下所有项：①你减少一点体力上限；②选择一名手牌数不小于一号位的角色，令其体力值和手牌数调整至一；③获得技能〖革弊〗。
            //至于为什么这样改：我这边就说一点，按照你这边的技能描述，若场上都比一号位（不管你是几号位）的手牌少，那么技能执行代码，执行到一半就不执行了？
            //还有你如果是一号位，你的手牌最多。这个必选你！因为他是限定技，如果不选择按正常逻辑来讲。你是获得不了〖革弊〗的。所以这个技能欠考虑。不过整体思路不错
            return player.getExpansions('mingxinxue').length > 0 && !player.storage.mingchuyan;
        },
        content: function () {
            'step 0'
            player.chooseCardButton(player.getExpansions('mingxinxue'), '〖限定技·除严〗：是否要移去一张「知」,并执行以下所有项：①你减少一点体力上限；②选择一名手牌数不小于一号位的角色，令其体力值和手牌数调整至一；③获得技能〖革弊〗？').set('ai', function(button) {
                var players = game.players;
                var player = _status.event.player;
                for (var i = 0; i < players.length; i++) {
                    if (players[i].getSeatNum() == 1) {
                        var playerInSeat1 = players[i];
                        var numVs = playerInSeat1.countCards('h');
                    }
                }
                var targets = game.filterPlayer(function (current) {
                    return current != player && current.countCards('h')>=numVs && get.attitude(player, current) <= 0;
                });
                if (targets.length>0) return true;
            });
            'step 1'
            if (result && result.bool && result.links && result.links.length) {
                player.logSkill(event.name);
                player.storage.mingchuyan = true;
                player.awakenSkill("mingchuyan");
                player.discard(result.links);
                player.loseMaxHp();
                var players = game.players;
                for (var i = 0; i < players.length; i++) {
                    if (players[i].getSeatNum() == 1) {
                        var playerInSeat1 = players[i];
                        var numVs = playerInSeat1.countCards('h');
                    }
                }
                var targets = game.filterPlayer(function (current) {
                    return current.countCards('h')>=numVs;
                });
                if (targets.length>0) {
                    player.chooseTarget("请选择一名手牌数不小于一号位的角色，将其体力值和手牌数调整至一", function(card, player, target) {
                        return target.countCards('h')>=numVs;
                    }).set('ai', function(target) {
                        //AI没有设定！人为控制！
                        var player = _status.event.player;
                        var att = get.attitude(player, target);
                        return att <= 0;
                        //鉴于文案如此描述，必须发动！
                        return 1;
                    }).set('forced', true);//因为这是二级开关，必须选择了！！！根据技能文案！
                    event.goto(2);
                } else event.finish();
            } else event.finish();
            'step 2'
            if (result.bool) {
                var target = result.targets[0];
                player.line(target, 'fire');
                if (target.hp>1) {
                    var numlose = target.hp - 1;
                    target.loseHp(numlose);
                }
                if (target.countCards('h')>1) {
                    var numdis = target.countCards('h')-1;
                    target.chooseToDiscard(numdis,'h', true);
                } else if (target.countCards('h')<1) {
                    target.draw();
                }
            }
            'step 3'
            player.addSkill("minggebi");
        },
        ai:{
            threaten:1.5,
            order:12,
            result:{
                player:function (player, target) {
                    var players = game.players;
                    for (var i = 0; i < players.length; i++) {
                        if (players[i].getSeatNum() == 1) {
                            var playerInSeat1 = players[i];
                            var numVs = playerInSeat1.countCards('h');
                        }
                    }
                    var targets = game.filterPlayer(function (current) {
                        return current != player && current.countCards('h')>=numVs && get.attitude(player, current) <= 0;
                    });
                    if (targets.length>0) return 2;
                    return 0;
                },
            },
        },
        "_priority": 0,
    },
    minggebi: {
        audio: "ext:银竹离火/audio/character/skill:2",
        enable: "phaseUse",
        persevereSkill:true,
        unique:true,
        forced: false,
        locked: false,
        direct: true,
        filter: function (event, player) {
            //“出牌阶段限一次，你可以移去任意张「知」与一名体力值不大于你的其他角色进行拼点，赢的角色令没赢的角色选择一项：1令对方摸X张牌；2.弃置X张牌；3.失去X点体力(X为当次技能移去「知」的数量)。”，
            if (player.hasSkill("minggebi_used")) return false;
            var targets = game.filterPlayer(function (current) {
                return current != player && current.hp <= player.hp && current.countCards('h')>0 && !current.hasSkillTag("noCompareSource") && !current.hasSkillTag("noCompareTarget");
            });
            return player.getExpansions('mingxinxue').length > 0 && targets.length>0;
        },
        content: function () {
            'step 0'
             var numdis = player.getExpansions('mingxinxue').length;
            player.chooseCardButton(player.getExpansions('mingxinxue'),
                '请选择移去至多' + get.cnNumber(numdis) +
                '张「知」标记牌与一名其他体力值不大于你的角色进行拼点：赢的角色令没赢的角色选择一项：①令对方摸X张牌；②弃置X张牌；③失去X点体力<br>　　注：<span style="color: #0088CC; font-weight: bold;">X</span>为当次技能移去「知」的数量。',
                [1, numdis]
            ).set('filterButton', function (button) {
                return true;
            }).set('ai', function (button) {
                var card = button.link;
                // AI 更倾向于选择更多的「知」标记牌
                return true;
            });
            'step 1'
            if (result && result.bool && result.links && result.links.length) {
                var numToRemove = result.links.length;
                player.logSkill(event.name);
                player.addTempSkill("minggebi_used");
                player.discard(result.links);
                event.numX = result.links.length;
                var targets = game.filterPlayer(function (current) {
                    return current != player && current.hp <= player.hp && current.countCards('h')>0 && !current.hasSkillTag("noCompareSource") && !current.hasSkillTag("noCompareTarget");
                });
                if (targets.length>0) {
                    player.chooseTarget("请选择拼点的目标", function(card, player, target) {
                        return target != player && target.hp <= player.hp && target.countCards('h')>0 && !target.hasSkillTag("noCompareSource") && !target.hasSkillTag("noCompareTarget");
                    }).set('ai', function(target) {
                        //AI设定
                        var player = _status.event.player;
                        var ts = target.getCards("h").sort((a, b) => get.number(a) - get.number(b));
                        var att = get.attitude(player, target);
                        //思路
                        if (att<=0) {
                            var hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                            var ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                            if (get.number(hs[0]) > get.number(ts[0])) return 4;                    
                            return 1;
                        } else {
                            var hs = player.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                            var ts = target.getCards("h").sort((a, b) => get.number(b) - get.number(a));
                            if (get.number(hs[0]) < get.number(ts[0])) return 3;
                            return 2;
                        }
                        return 1;
                    }).set('forced', true);//因为这是二级开关，必须选择了！！！根据技能文案！
                    event.goto(2);
                } else event.finish();
            } else event.finish();
            'step 2'
            if (result.bool) {
                event.target = result.targets[0];
                var target = event.target;
                if (player.canCompare(target)) player.chooseToCompare(target);
                event.goto(3);
            }
            "step 3"
            var target = event.target;
            var numX = event.numX;
            var options = ['选项一', '选项二', '选项三'];
            if (result.bool) {
                //玩家赢
                target.chooseControl(options)
                    .set("choiceList", [
                        "令" + get.translation(player) + "摸" + get.cnNumber(numX) + "张牌",
                        "你弃置" + get.cnNumber(numX) + "张牌",
                        "你失去" + get.cnNumber(numX) + "点体力"
                    ])
                    .set("prompt", "请选择一项执行之！")
                    .set("ai", function () {
                        var targetA = _status.event.player;
                        var att = get.attitude(targetA, event.target);
                        var hasOption = {
                            one: options.includes("选项一"),
                            two: options.includes("选项二"),
                            three: options.includes("选项三")
                        };
                        if (att>0) {
                            if (hasOption.one) return "选项一";                
                        } else {//敌方如何选择
                            var live = target.countCards('he', { name: ['tao', 'jiu'] }) + target.hp - numX;
                            var taos = target.countCards('he', { name: ['tao'] });
                            var shs = target.countCards('he', { name: ['shan'] });
                            var hes = target.countCards('he') - numX;
                            if (live>0) {
                                if (shs>0 && hasOption.three) return "选项三";
                            } else {
                                if ((hes-taos>0 || hes- shs>0) && hasOption.two) return "选项二";
                                if (hasOption.one) return "选项一"; 
                            }
                        }
                    });
                event.goto(4);
            //平局
            } else if (result.tie) {
                event.finish();
            } else {
            //对方赢
                player.chooseControl(options)
                    .set("choiceList", [
                        "令" + get.translation(target) + "摸" + get.cnNumber(numX) + "张牌",
                        "你弃置" + get.cnNumber(numX) + "张牌",
                        "你失去" + get.cnNumber(numX) + "点体力"
                    ])
                    .set("prompt", "请选择一项执行之！")
                    .set("ai", function () {
                        var player = _status.event.player;
                        var att = get.attitude(player, event.target);
                        var hasOption = {
                            one: options.includes("选项一"),
                            two: options.includes("选项二"),
                            three: options.includes("选项三")
                        };
                        if (att>0) {
                            if (hasOption.one) return "选项一";                
                        } else {//敌方如何选择
                            var live = player.countCards('he', { name: ['tao', 'jiu'] }) + player.hp - numX;
                            var taos = player.countCards('he', { name: ['tao'] });
                            var shs = player.countCards('he', { name: ['shan'] });
                            var hes = player.countCards('he') - numX;
                            if (live>0) {
                                if (shs>0 && hasOption.three) return "选项三";
                            } else {
                                if ((hes-taos>0 || hes- shs>0) && hasOption.two) return "选项二";
                                if (hasOption.one) return "选项一"; 
                            }
                        }
                    });
                event.goto(5);                    
            }
            "step 4"
            //玩家赢
            var target = event.target;
            var numX = event.numX;
            if (result.control === "选项一") {
                player.draw(numX);
            } else if (result.control === "选项二") {
                //注意文案设计者这里变成了弃置X张牌！！
                if (target.countCards('he')>numX) {
                    target.chooseToDiscard(numX,'he', true);
                } else {
                    target.discard(target.getCards('he'), true);
                }
            } else if (result.control === "选项三") {
                target.loseHp(numX);
            } else event.finish();
            event.finish();
            "step 5"
            //对方赢
            var target = event.target;
            var numX = event.numX;
            if (result.control === "选项一") {
                target.draw(numX);
            } else if (result.control === "选项二") {
                //注意文案设计者这里变成了弃置X张牌！！
                if (player.countCards('he')>numX) {
                    player.chooseToDiscard(numX,'he', true);
                } else {
                    player.discard(player.getCards('he'), true);
                }
            } else if (result.control === "选项三") {
                player.loseHp(numX);
            } else event.finish();
            event.finish();
        },
        subSkill:{
            used:{
                charlotte:true,
                unique:true,
                sub:true,
                sourceSkill:"minggebi",
                "_priority":0,
            },
        },
        ai:{
            threaten:1.5,
            order:11,
            result:{
                player:1,
            },
        },
        "_priority": 0,
    },
};
/** @type {Object<string, extSkill>}*/
const TAF_ExcForGroupFriends_buff = {   
    water_xiangsicunwu:{//向死存吴
        trigger: {
            global: ["loseAfter","loseAsyncAfter","cardsDiscardAfter","equipAfter"],
        },
        ruleSkill: true,
        firstDo: true,
        superCharlotte: true,
        charlotte: true,
        forced: true,
        checkXiangsicunwu() {
            const targets = game.filterPlayer(o => {
                return o.waterzhanqing_guanghuan && o.waterzhanqing_used === 0 && o.isAlive() && o.getCards('he').length > 0;
            });
            return targets;
        },
        filter(event, player) {
            const cards = event.getd();
            if (!cards || !Array.isArray(cards) || cards.length === 0) return false;
            const targets = this.checkXiangsicunwu();
            const bool = cards.some(card => {
                return get.position(card) === "d" && get.type(card) === "equip";
            });
            return targets.length > 0 && bool;
        },
        async setxiangsicunwu(player) {
            if(!player.waterzhanqing_used) player.waterzhanqing_used = 0;
            if(player.waterzhanqing_used > 0) return [];
            player.waterzhanqing_used++;//不管你使用使用技能直接进行限制！
            const cards = player.getCards('he');
            if(!cards || cards.length === 0) return [];
            const prompt = setColor("〖向死存吴〗：本回合仅限本次，是否要弃置任意张牌并随机获得等量+1张牌，且获得牌中至少有一张牌面信息含有「杀」的牌(若有)？");
            const result = await player.chooseCard(prompt, 'he', [1, Infinity], function(card) {
                return cards.includes(card);
            }).set('ai', function(card) {
                if (get.value(card,player) < 6) return 1;
                else return 0;
            }).forResult();
            if (result.bool) {
                const cards = result.cards;
                const chatlists = [
                    "我的好妹妹，来世莫要生于帝王家。", "至尊有诏，不从长公主者，斩！", "本公主在此，岂容你们放肆。", "我可不是，任你们拿捏的。",
                    "公主之位，众口之谮。", "一船之人，你怎可独自上岸。", "尔等欺君罔上，还敢抵赖。", "哼，真以为我能饶过你。",
                ];
                const num = Math.floor(Math.random() * chatlists.length) + 1;
                player.$fullscreenpop("向死存吴", "fire");
                player.chat(chatlists[num - 1]);
                game.playAudio('..', 'extension', '银竹离火/audio/effect/xiangsicunwu', 'xiangsicunwu' + num);
                await player.discard(cards);
                const allPileCards = player.getCardsform_new();
                if (allPileCards.length === 0) return [];
                let hasKillCard = [];
                let gainCards = [];
                let seen = new Set();
                for (const card of allPileCards) {
                    if (seen.has(card)) continue;
                    if (gainCards.length >= cards.length + 1) break;
                    if(hasKillCard.length === 0){
                        const name = card.name;
                        if (name) {
                            const info = lib.translate[name + '_info'];
                            const fanyi = lib.translate[name];
                            if ((info && info.includes('杀')) || (fanyi && fanyi.includes('杀'))) {
                                hasKillCard.push(card);
                                gainCards.push(card);
                                seen.add(card);
                            }
                        }
                    } else {
                        gainCards.push(card);
                        seen.add(card);
                    }
                }
                if (gainCards.length > 0) await player.gain(gainCards,'gain2');
                return gainCards;
            }
            return [];
        },
        async content(event, trigger, player) {
            const targets = get.info('water_xiangsicunwu').checkXiangsicunwu();
            for(const target of targets) {
                const cards = await get.info('water_xiangsicunwu').setxiangsicunwu(target);
            }
        },
        "_priority":-25,
    },
    waterjiaoman_FAQ: {
        superCharlotte: true,
        charlotte: true,
        unique: true,
        "_priority": 0,
    },
};
export const TAF_ExcForGroupFriends = {
    ...TAF_ExcForGroupFriends_skill,
    ...TAF_ExcForGroupFriends_buff,
};