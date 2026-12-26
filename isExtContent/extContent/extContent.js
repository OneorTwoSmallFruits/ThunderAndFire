import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extAI, extSkin} from "../main.js";
const { setColor } = extFunction;//银竹离火部分函数
const yzlhContent =  {
    extContentBasicPath() { 
        return lib.init.getCurrentFileLocation(import.meta.url);
    },
    chooseCardsToUse:[
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            /**@param {Card|VCard} card @param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
            const useCardFunc = async (card, event, trigger, player) => {
                let result = {bool: false};
                /**
                 * @type {{
                 *  forced: boolean,
                 *  cards: Card[],
                 *  targets: Player[],
                 *  num: number,
                 *  chooseCardsToUseList: [Card, Player[]][],
                 *  distance: boolean,
                 *  count: boolean,
                 *  prompt: string | undefined,
                 *  getCardSelect: (card) => number[],
                 *  ai: (card: Card, player: Player) => boolean,
                 * }}
                 */
                const { 
                    forced, cards, targets, num, chooseCardsToUseList, distance, count, prompt, 
                    getCanUseTargets, getCardSelect, ai 
                } = event;
                if(chooseCardsToUseList.length === 0 || num <= 0) {
                    return result;
                } else {
                    /**@param {Card|VCard} card @param {Player[]} targets */
                    const useCard = async (card,targets) => {
                        const all = ["Before","Begin","End","After"];
                        const checkUseList0 = all.map(str=> "useCard" + str);
                        const checkUseList1 = all.map(str=> "useCardTo" + str);
                        const checkUseList2 = ["useCard0","useCard1","yingbian","useCard2","useCard"];
                        const checkUseList3 = ["useCardToPlayer","useCardToTarget"];
                        const checkUseList4 = ["useCardToPlayered","useCardToTargeted"];
                        const allCheckLists = checkUseList0.concat(checkUseList1,checkUseList2,checkUseList3,checkUseList4);
                        await Promise.all(allCheckLists.map(async (name) => {
                            player.when(name).filter((event2, player2, name2) => {
                                return true;
                            }).step(async (event2, trigger2, player2) => {
                                if(trigger2.name === "useCard" && trigger2.type === "chooseCardsToUse") {
                                    const parent = trigger2.getParent();
                                    if(parent && get.itemtype(parent) === 'event' && parent === event) {
                                        if(name === "useCard") {
                                            let logPromptList = [];
                                            if(parent.distance === false) logPromptList.push("无距离限制");
                                            if(parent.count === false) logPromptList.push("无次数限制");
                                            if(trigger2.addCount === false) logPromptList.push("不计入使用次数");
                                            if(trigger2.directHit && trigger2.directHit.length > 0) {
                                                if(trigger2.directHit.length >= game.players.length) {
                                                    logPromptList.push("不可被响应");
                                                } else {
                                                    const fanyi = trigger2.directHit.map(target => get.translation(target)).join("丨");
                                                    logPromptList.push("不可被「" + fanyi +"」响应。");
                                                }
                                            }
                                            if(logPromptList.length) {
                                                const logP = setColor(logPromptList.join("、"));
                                                game.log(player2, "使用的", trigger2.card, "：", logP, "。");
                                            }
                                        }
                                        if(parent[name] && typeof parent[name] === 'function') {
                                            await parent[name](event, trigger2, player2, name);
                                        }
                                    }
                                } else {
                                    const time = event2.triggername;
                                    const parent = trigger2.getParent("useCard");
                                    if(allCheckLists.includes(time) && parent && get.itemtype(parent) === 'event' && parent.type === "chooseCardsToUse") {
                                        const parent2 = parent.getParent();
                                        if(parent2 && get.itemtype(parent2) === 'event' && parent2 === event) {
                                            if(parent2[name] && typeof parent2[name] === 'function') {
                                                await parent2[name](event, trigger2, player2, name);
                                            }
                                        }
                                    }
                                }
                                await player2.removeSkill(event2.name);
                            });
                        }));
                        let next = player.useCard(card,targets);
                        next.type = "chooseCardsToUse";
                        next.addCount = true;
                        if(typeof event.addCount === 'boolean') {
                            next.addCount = event.addCount;
                        }
                        next.directHit = [];
                        if(event.directHitFunc && typeof event.directHitFunc === 'function') {
                            /**@type {Player[]} */
                            const directTargets = event.directHitFunc(card, player, targets);
                            /**@type {Player[]} */
                            const originalTargets = event.directHit;
                            const allTargets = originalTargets.concat(directTargets).filter(target => get.itemtype(target) === "player");
                            const list = [...new Set(allTargets)];
                            next.directHit = list;
                        } else {
                            /**@type {Player[]} */
                            const originalTargets = event.directHit;
                            const allTargets = originalTargets.filter(target => get.itemtype(target) === "player");
                            const list = [...new Set(allTargets)];
                            next.directHit = list;
                        }
                        next.noai = event.noai;
                        next.nowuxie = event.nowuxie;
                        await next;
                        result.bool = true;
                        result.card = card;
                        result.cards = [card];
                        result.targets = targets;
                        result.event = next;
                    };
                    const chooseNum = getCardSelect(card);
                    const minNum = Math.min(...chooseNum);
                    const maxNum = Math.max(...chooseNum);
                    if(maxNum <= 0) return result;
                    const canUseTargets = getCanUseTargets(card, player, targets);
                    if(!canUseTargets || canUseTargets.length === 0) return result;
                    if(maxNum === minNum && maxNum === canUseTargets.length) {
                        await useCard(card, canUseTargets);
                    } else {
                        const prompt = setColor(`请选择${get.translation(card)}的目标。`);
                        const funcAi = () => {
                            const sorted = canUseTargets.sort((a, b) => get.effect(b, card, player, player) - get.effect(a, card, player, player));
                            const effectTargets = sorted.filter(o => get.effect(o, card, player, player) > 0);
                            const valueTargets = effectTargets.slice(0, maxNum);
                            if(valueTargets.length >= minNum) {
                                return valueTargets;
                            } else {
                                return sorted.slice(0, minNum);
                            }
                        };
                        const valueTargets = funcAi();
                        const Targetresult = await player.chooseTarget(prompt, chooseNum, (card, player, target) => {
                            return canUseTargets.includes(target);
                        }).set('ai',(target) => {
                            return valueTargets.includes(target);
                        }).set('forced', true).forResult();
                        if (Targetresult.bool) {
                            const targets = Targetresult.targets;
                            await useCard(card, targets);
                        }
                    }
                    return result;
                }
            };
            event.set("useCardFunc", useCardFunc);
        },
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                cards:[],
                targets: [],
                useCardCount:0,
                useCardEvents:[],
                useCardResult:{},
                chooseCardsToUseList:[],
            };
            /**
             * @type {{
             *  forced: boolean,
             *  cards: Card[],
             *  targets: Player[],
             *  num: number,
             *  chooseCardsToUseList: [Card, Player[]][],
             *  distance: boolean,
             *  count: boolean,
             *  prompt: string | undefined,
             *  getCardSelect: (card) => number[],
             *  ai: (card: Card, player: Player, targets: Player[]) => boolean,
             * }}
             */
            const { forced, cards, targets, num, chooseCardsToUseList, distance, count, prompt, getCardSelect, ai } = event;
            if(chooseCardsToUseList.length === 0 || num <= 0) {
                event.result = setResult;
            } else {
                let list = [];
                for(const [index, [card, players]] of chooseCardsToUseList.entries()) {
                    card.chooseCardsToUseIndex = index;
                    list.push(card);
                }
                let copyList = list.slice();
                while(event.chooseCardsToUseNum > 0) {
                    const evtPrompt = (prompt && typeof prompt === "string") ?  setColor(prompt) : setColor("请选择要使用的牌：");
                    const cardlist = [evtPrompt];
                    const buttonList = [ 
                        copyList, 
                        function (card, type, position, noclick, node) { 
                            return event.$createButton(card, type, position, noclick, node); 
                        }
                    ];
                    cardlist.push(buttonList);
                    const funcAi = () => {
                        const filterArgs = [distance, count];
                        const sortCards = copyList.slice().sort((a,b) => {
                            const eff_a = player.getUseValue(a, ...filterArgs);
                            const eff_b = player.getUseValue(b, ...filterArgs);
                            if(eff_a !== eff_b) return eff_b - eff_a;
                            return get.order(b,player) - get.order(a,player)
                        });
                        const hasAi = Boolean(ai && typeof ai === 'function');
                        const aiChoose = () =>{
                            let valueCards = [];
                            let hasAiBool = false;
                            for(const card of sortCards) {
                                if(!hasAi) break;
                                const bool = ai(card, player, chooseCardsToUseList[card.chooseCardsToUseIndex][1], copyList);
                                if(typeof bool == 'boolean') {
                                    hasAiBool = true;
                                    if(bool === true) {
                                        valueCards.push(card);
                                        break;
                                    }
                                }
                            }
                            if(hasAiBool) return valueCards;
                            if(valueCards.length) return valueCards;
                            for(const card of sortCards) {
                                const chooseNum = getCardSelect(card);
                                const minNum = Math.min(...chooseNum);
                                const maxNum = Math.max(...chooseNum);
                                const targets = chooseCardsToUseList[card.chooseCardsToUseIndex][1];
                                if(maxNum === minNum && maxNum === targets.length) {
                                    let effSum = 0;
                                    for(const target of targets) {
                                        const eff = get.effect(target, card, player, player);
                                        effSum += eff;
                                    }
                                    if(effSum > 0) {
                                        valueCards.push(card);
                                        break;
                                    }
                                } else {
                                    const sorted = targets.sort((a, b) => get.effect(b, card, player, player) - get.effect(a, card, player, player));
                                    const effectTargets = sorted.filter(o => get.effect(o, card, player, player) > 0);
                                    const valueTargets = effectTargets.slice(0, maxNum);
                                    if(valueTargets.length >= minNum) {
                                        valueCards.push(card);
                                        break;
                                    } else {
                                        const all = sorted.slice(0, maxNum);
                                        const compare = Math.ceil(all.length / 2);
                                        if(valueTargets.length >= compare) {
                                            valueCards.push(card);
                                            break;
                                        }
                                    }
                                }
                            }
                            if(valueCards.length) return valueCards;
                            return [];
                        };
                        if(forced) {
                            const aiCards = aiChoose();
                            if(aiCards.length) return aiCards;
                            return [sortCards[0]];
                        } else {
                            return aiChoose();
                        }
                    };
                    const valueCards = funcAi();
                    const chooseButton = await player.chooseButton(cardlist).set('filterButton', (button) => {
                        return true;
                    }).set('selectButton', 1).set('ai', (button) => {
                        const card = button.link;
                        return valueCards.includes(card);
                    }).set('forced', forced).forResult();
                    if(chooseButton.bool) {
                        const card = chooseButton.links[0];
                        const result = await event.useCardFunc(card, event, trigger, player);
                        if(result.bool) {
                            setResult.bool = true;
                            setResult.confirm = "ok";
                            setResult.cards.push(result.card);
                            for(const target of result.targets) {
                                if(!setResult.targets.includes(target)) {
                                    setResult.targets.push(target);
                                }
                            }
                            setResult.useCardCount ++;
                            setResult.useCardEvents.push(result.event);
                            const index = setResult.useCardCount - 1;
                            if(!setResult.useCardResult[index]) setResult.useCardResult[index] = result;
                            const chooseCardsToUseList = [result.card, result.targets];
                            setResult.chooseCardsToUseList.push(chooseCardsToUseList);
                        }
                        copyList = copyList.filter(item => {
                            if(!event.filterCard(item, player, targets)) return false;
                            if(item.chooseCardsToUseIndex === card.chooseCardsToUseIndex) return false;
                            return true;
                        });
                        if(!copyList.length) break;
                        event.chooseCardsToUseNum --;
                    } else {
                        event.chooseCardsToUseNum --;
                    }
                }
                event.result = setResult;
            }
        },
    ],
    viewAsToUse: [
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            let result = { bool: false };
            /** @type {{viewAs:VCard|null}}*/
            const { viewAs } = event;
            const checkGoon = () => {
                if (!viewAs || viewAs === null) return false;//核心参数。
                if(!event.targets || event.targets.length === 0) {
                    event.targets = game.players.concat(game.dead);
                }
                const filterArgs = [event.distance, event.count];
                const info = get.info(viewAs,false);
                const filterTarget = info.filterTarget;
                event.targets = event.targets.filter(target => {
                    if(filterTarget && typeof filterTarget === 'function') {
                        const bool = filterTarget(viewAs, player, target);
                        if(typeof bool == 'boolean' && bool == true) {
                            return player.canUse(viewAs, target, ...filterArgs);
                        } else {
                            return false;
                        }
                    }
                    return player.canUse(viewAs, target, ...filterArgs);
                });
                if(!event.targets.length) return false;
                const cards = event.cards;
                if(cards.length) {
                    /**@type {number[]} */
                    const select = event.selectCard;
                    if(select.some(i => i === -1)) {
                        return true;
                    } else {
                        const min = Math.min(...select);
                        if(cards.length < min) return false;
                    }
                }
                return true;
            };
            const filterBool = checkGoon();
            if(!filterBool) {
                event.result = result;
            } else {
                await event.needCopyCards(event, player);
                await event.createBackupSkill(event, player);
                const getPrompt = () => {
                    if (typeof event.prompt === 'string') return setColor(event.prompt);
                    const namex = get.name(event.viewAs), naturex = get.nature(event.viewAs) || "";
                    const name = get.translation(namex), nature = get.translation(naturex) || "";
                    let cardName = name;
                    if(namex === 'sha') cardName = nature + name;;
                    cardName = "「" + cardName + "」";
                    const start = event.forced ? "请" : "是否", end = event.forced ? "。" : "？";
                    let prompt = "";
                    const cards = event.cards;
                    if(cards.length) {
                        /**@type {number[]} */
                        const select = event.selectCard;
                        if(select.some(i => i === -1)) {
                            prompt = `将${get.cnNumber(cards.length)}张牌当作${cardName}使用`;
                        } else {
                            const min = Math.min(...select);
                            const max = Math.max(...select);
                            if(min === max) {
                                prompt = `将其中${get.cnNumber(min)}张牌，当作${cardName}使用`;
                            } else {
                                if(max === Infinity) {
                                    prompt = `将其中至少${get.cnNumber(min)}张牌，当作${cardName}使用`;
                                } else {
                                    prompt = `将其中至少${get.cnNumber(min)}张牌(至多${get.cnNumber(max)}张)，当作${cardName}使用`;
                                }
                            }
                        }
                    } else {
                        prompt = "视为使用一张" + cardName;
                    }
                    return setColor(start + prompt + end);
                };
                const prompt = getPrompt();
                const exnext = player.chooseToUse();
                exnext.set('forced', event.forced);
                exnext.set('openskilldialog', prompt);
                exnext.set('norestore', true);
                exnext.set('_backupevent', event.backupSkill);
                exnext.set('addCount', event.addCount);
                exnext.set('custom', {
                    add: {},
                    replace: { window() {} }
                });
                exnext.backup(event.backupSkill);
                const result = await exnext.forResult();
                const getCopyCards = event.getCopyCards;
                if(getCopyCards && getCopyCards.length) game.deleteFakeCards(getCopyCards);
                event.result = result;
            }
        },
    ],
    chooseButtonTargetControl:[
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                cards:[],
                targets:[],
                links:[],
                buttons:[],
                controlMap:{},
            };
            /**@type {{targets:Player[], control:any[], chooseNum:number[], forced:boolean, prompt:string, $createButton:function}} */
            const { targets, control, chooseNum, forced, prompt, $createButton } = event;
            if(!targets || !targets.length) {
                event.set("chooseButtonTargetControlResult", setResult);
                event.result = setResult;
            } else {
                if(!control.length) {//改为正常选人事件
                    const getchooseNum = () => {
                        const numa = Math.min(chooseNum[0], targets.length);
                        const numb = Math.min(chooseNum[1], targets.length);
                        return [numa, numb];
                    };
                    const newchooseNum = getchooseNum();
                    const list = [];
                    if(prompt && typeof prompt === 'string') {
                        list.push(setColor(prompt));
                    } else {
                        let prompt = "";
                        const numa = newchooseNum[0];
                        const numb = newchooseNum[1];
                        if(numa == numb) {
                            prompt = `请选择${get.cnNumber(numa)}名角色：`;
                        } else {
                            prompt = `请选择${get.cnNumber(numa)}至${get.cnNumber(numb)}名角色：`;
                        }
                        list.push(prompt);
                    }
                    /**@type {Player[]} */
                    let copyTargets = targets.sortBySeat().slice();
                    const targetsList = [ 
                        copyTargets, 
                        function (player, type, position, noclick, node) { 
                            return $createButton(player, "character", position, noclick, node); 
                        }
                    ];
                    list.push(targetsList);
                    const funcAi = () => {
                        const numa = newchooseNum[0];
                        const numb = newchooseNum[1];
                        let chooseTargets = [];
                        const hasAi = Boolean(event.ai && typeof event.ai === 'function');
                        const aichoose = () => {
                            const chooseTargets = [];
                            if(!hasAi) return chooseTargets;
                            for(const target of copyTargets) {
                                const bool = event.ai(target, player);
                                if(typeof bool === 'boolean' && bool === true) {
                                    chooseTargets.push(target);
                                    if(chooseTargets.length >= numb) break;
                                }
                            }
                            return chooseTargets;
                        };
                        if(forced) {
                            if(hasAi) {
                                const values = aichoose();
                                if(values.length >= numa) {
                                    chooseTargets = values;
                                } else {
                                    const remain = numa - values.length;
                                    const others = copyTargets.filter(o=> !values.includes(o));
                                    const otherChoose = extFunction.randomGets(others, remain);
                                    chooseTargets = values.concat(otherChoose);
                                }
                            } else {
                                chooseTargets = extFunction.randomGets(copyTargets, numa);
                            }
                        } else {
                            if(hasAi) {
                                const values = aichoose();
                                if(values.length >= numa) {
                                    chooseTargets = values;
                                }
                            }
                        }
                        return chooseTargets;
                    };
                    const chooseTargets = funcAi();
                    const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                        return true;
                    }).set('selectButton', newchooseNum).set('ai', (button) => {
                        const target = button.link;
                        return chooseTargets.includes(target);
                    }).set('forced', forced).forResult();
                    if(chooseButton?.bool) {
                        for(const item in chooseButton) {
                            setResult[item] = chooseButton[item];
                        };
                        const links = chooseButton.links;
                        const targers = links.filter(item => get.itemtype(item) === 'player');
                        setResult.targets = targers;
                    }
                    event.set("chooseButtonTargetControlResult", setResult);
                    event.result = setResult;
                } else {//选人及选选项或选牌事件
                    /**@type {Player[]} */
                    let copyTargets = targets.sortBySeat().slice();
                    let mapIndex = 1;
                    while(copyTargets.length > 0) {
                        const getControlNum = () => {
                            const numa = Math.min(chooseNum[0], control[0].length);
                            const numb = Math.min(chooseNum[1], control[0].length);
                            return [numa, numb];
                        };
                        const newControlNum = getControlNum();
                        const list = [];
                        if(prompt && typeof prompt === 'string') {
                            list.push(setColor(prompt));
                        } else {
                            let prompt = "";
                            const numa = newControlNum[0];
                            const numb = newControlNum[1];
                            if(numa == numb) {
                                prompt = `请选择角色及其需要执行的${get.cnNumber(numa)}项：`;
                            } else {
                                prompt = `请选择角色及其需要执行的${get.cnNumber(numa)}至${get.cnNumber(numb)}项：`;
                            }
                            list.push(prompt);
                        }
                        const targetsList = [ 
                            copyTargets, 
                            function (player, type, position, noclick, node) { 
                                return $createButton(player, "character", position, noclick, node); 
                            }
                        ];
                        list.push(targetsList);
                        list.push(control);
                        const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                            const link = button.link;
                            const selected = ui.selected.buttons;
                            const selectedLinks = selected.map(button => button.link);
                            const selectedPlayers = selectedLinks.filter(link => get.itemtype(link) === 'player');
                            const selectedControls = selectedLinks.filter(link => get.itemtype(link) !== 'player');
                            if (selected.length === 0) return true;
                            if(selectedPlayers.includes(link)) return false;
                            const setControls = control[0];
                            if(setControls.includes(link) && selectedControls.length >= newControlNum[1]) return false;
                            return true;
                        }).set('selectButton', [newControlNum[0] + 1, newControlNum[1] + copyTargets.length]).set('ai', (button) => {
                            const link = button.link;
                            //待定不写了！
                        }).set('filterOk', () => {
                            const selected = ui.selected.buttons;
                            const selectedLinks = selected.map(button => button.link);
                            const selectedPlayers = selectedLinks.filter(link => get.itemtype(link) === 'player');
                            const selectedControls = selectedLinks.filter(link => get.itemtype(link) !== 'player');
                            return selectedPlayers.length > 0 && selectedControls.length >= newControlNum[0];
                        }).set('forced', forced).forResult();
                        if(chooseButton?.bool) {
                            const links = chooseButton.links;
                            const targers = links.filter(item => get.itemtype(item) === 'player');
                            const controls = links.filter(item => !targers.includes(item)).sort((a,b) => {
                                /**@type {Array} */
                                const setControls = control[0];
                                const indexa = setControls.indexOf(a);
                                const indexb = setControls.indexOf(b);
                                return indexa - indexb;
                            });
                            setResult.bool = true;
                            setResult.confirm = 'ok';
                            const controlList = [controls,targers];
                            let hasSameControls = false;
                            /**@type {Object} */
                            const map = setResult.controlMap;
                            for(const index in map) {
                                if(!map.hasOwnProperty(index)) continue;
                                const list = map[index];
                                if(Array.isArray(list) && list.length === 2) {
                                    const getControls = list[0], getTargets = list[1];
                                    if(Array.isArray(getControls) && JSON.stringify(getControls) === JSON.stringify(controlList[0])) {
                                        hasSameControls = true;
                                        const newTargets = list[1].concat(controlList[1]);
                                        setResult.controlMap[index][1] = [... new Set(newTargets)];
                                        break;
                                    }
                                }
                            }
                            if(!hasSameControls) {
                                if(!setResult.controlMap[mapIndex]) setResult.controlMap[mapIndex] = controlList;
                                mapIndex ++;
                            }
                            copyTargets = copyTargets.filter(item => !targers.includes(item));
                        } else {
                            mapIndex = 1;
                            setResult.bool = false;
                            setResult.confirm = "cancel";
                            setResult.cards = [];
                            setResult.targets = [];
                            setResult.links = [];
                            setResult.buttons = [];
                            setResult.controlMap = {};
                            break;
                        }
                    }
                    event.set("chooseButtonTargetControlResult", setResult);
                    event.result = setResult;
                }
            }
        },
    ],
    changeCardsTo: [
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                type: undefined,
                cards: [],
                gainCards: [], 
                disCards: [],
            };
            /** @type {{cards: Card[], num: number, position: string}}*/
            const { cards, num, position, FieldMap } = event;
            if(!cards || !Array.isArray(cards) || cards.length === num) {
                event.set("changeCardsToResult", setResult);
                event.result = setResult;
            } else {
                const change = Math.abs(num - cards.length);
                if(cards.length < num) {
                    const drawResult = await player.draw(change).forResult();
                    if(drawResult.bool && drawResult.cards && drawResult.cards.length) {
                        setResult.bool = true;
                        setResult.confirm = "ok";
                        setResult.type = "Gain";
                        setResult.cards = drawResult.cards;
                        setResult.gainCards = drawResult.cards;
                    }
                } else if(cards.length > num) {
                    const canDisCards = player.getDiscardableCards(player, position);
                    if(canDisCards.length) {
                        const getPosition = ['j','x'];
                        const disNum = Math.min(change, canDisCards.length);
                        const prompt = setColor("请弃置"+get.cnNumber(disNum) +"张牌！");
                        const funcAI = () => {
                            let valueCards = [];
                            const sortedCards = canDisCards.sort((a, b) => get.value(a,player) - get.value(b,player));
                            if(event.ai && typeof event.ai === 'function') {
                                let findCards = [];
                                for(const card of sortedCards) {
                                    if(findCards.length >= disNum) break;
                                    const bool = event.ai(card, player, sortedCards);
                                    if(!bool || typeof bool !== 'boolean') continue;
                                    if(bool) findCards.push(card);
                                }
                                if(findCards.length >= disNum) {
                                    valueCards = findCards;
                                } else {
                                    const remain = disNum - findCards.length;
                                    const remainCards = sortedCards.filter(card => !findCards.includes(card)).slice(0, remain);
                                    valueCards = findCards.concat(remainCards);
                                }
                            } else {
                                valueCards = sortedCards.slice(0, disNum);
                            }
                            return valueCards;
                        };
                        const valueCards = funcAI();
                        if(getPosition.some(str => position.includes(str))) {
                            const list = [prompt];
                            const Fields = Object.keys(FieldMap);
                            for(const field of Fields) {
                                if(position.includes(field)) {
                                    const cards = player.getDiscardableCards(player,field);
                                    if(cards.length) {
                                        list.push(FieldMap[field]); 
                                        list.push(cards);
                                    }
                                }
                            }
                            const disResult = await player.chooseButton(list, disNum).set('filterButton', (button) => {
                                return true; 
                            }).set('ai', (button) => {
                                const card = button.link;
                                return valueCards.includes(card);
                            }).set("forced", true).forResult();
                            if (disResult.bool) {
                                await player.discard(disResult.links);
                                setResult.bool = true;
                                setResult.confirm = "ok";
                                setResult.type = "Dis";
                                setResult.cards = disResult.links;
                                setResult.disCards = disResult.links;
                            }
                        } else {
                            const disResult = await player.chooseToDiscard(position, true, disNum, (card)=>{
                                return canDisCards.includes(card);
                            }).set('ai', (card) => {
                                return valueCards.includes(card);
                            }).forResult();
                            if (disResult.bool) {
                                setResult.bool = true;
                                setResult.confirm = "ok";
                                setResult.type = "Dis";
                                setResult.cards = disResult.cards;
                                setResult.disCards = disResult.cards;
                            }
                        }
                    }
                }
                event.set("changeCardsToResult", setResult);
                event.result = setResult;
            }
        },
    ],
    chooseCardsGotoPile:[
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                cards: [],
                pileName: undefined,
                type: undefined,
                topCards: [],
                bottomCards: [],
                pileCards:[],
            };
            const { pileName, type, cards, appendChildCard } = event;
            const piles = ['cardPile','discardPile'];
            const types = ['toTop','toBottom'];
            const goon = () => {
                if(!pileName || typeof pileName !== 'string' || !piles.includes(pileName)) return false;
                if(!type || typeof type !== 'string' || !types.includes(type)) return false;
                return cards && Array.isArray(cards) && cards.length > 0; 
            };
            if(!goon()) {
                event.set("chooseCardsGotoPileResult", setResult);
                event.result = setResult;
            } else {
                game.broadcastAll(function(setResult, pileName, type, cards, appendChildCard, event, player, ui) {
                    setResult.bool = true;
                    setResult.confirm = "ok";
                    setResult.cards = cards;
                    setResult.pileName = pileName;
                    const pile = ui[pileName];
                    setResult.type = type;
                    if(pileName === 'cardPile') {
                        if(type === 'toTop') {
                            for (let i = cards.length - 1; i >= 0; i--) {
                                //即，玩家视角中cards的第一张牌，在牌堆的最顶部！
                                const card = cards[i];
                                if(appendChildCard && typeof appendChildCard === 'function') appendChildCard(card,player);
                                if (card.willBeDestroyed("cardPile", null, event)) {
                                    card.selfDestroy(event);
                                    continue;
                                }
                                card.fix();
                                pile.insertBefore(card, pile.firstChild);
                                setResult.topCards.unshift(card);
                            }
                            if(setResult.topCards.length){
                                player.popup(get.cnNumber(setResult.topCards.length) + '上');
                                game.log(player, '将' + get.cnNumber(setResult.topCards.length) + '张牌，置于牌堆顶。');
                                game.addCardKnower(setResult.topCards, [player]);
                            }
                        } else {
                            for(let i = 0; i < cards.length; i++) {
                                //即，玩家视角中cards的最后一张牌，在牌堆的最底部！
                                const card = cards[i];
                                if(appendChildCard && typeof appendChildCard === 'function') appendChildCard(card,player);
                                if (card.willBeDestroyed("cardPile", null, event)) {
                                    card.selfDestroy(event);
                                    continue;
                                }
                                card.fix();
                                pile.appendChild(card);
                                setResult.bottomCards.push(card);
                            }
                            if(setResult.bottomCards.length){
                                player.popup(get.cnNumber(setResult.bottomCards.length) + '下');
                                game.log(player, '将' + get.cnNumber(setResult.bottomCards.length) + '张牌，置于牌堆底。');
                                game.addCardKnower(setResult.bottomCards, [player]);
                            }
                        }
                    } else if(pileName === 'discardPile') {
                        //* 本体ui.discardPile.childNodes最后一张牌，是最新进入弃牌堆的的卡牌！逻辑上的弃牌堆顶部
                        //* 本体ui.discardPile.childNodes第一张牌，是最先进入弃牌堆的的卡牌！逻辑上的弃牌堆的底部
                        if(type === 'toTop') {
                            for (let i = cards.length - 1; i >= 0; i--) {
                                //即，玩家视角中cards的第一张，在弃牌堆的最顶部。
                                const card = cards[i];
                                if(appendChildCard && typeof appendChildCard === 'function') appendChildCard(card,player);
                                if (card.willBeDestroyed("discardPile", null, event)) {
                                    card.selfDestroy(event);
                                    continue;
                                }
                                card.fix();
                                pile.appendChild(card);
                                setResult.topCards.unshift(card);
                            }
                            if(setResult.topCards.length){
                                player.popup(get.cnNumber(setResult.topCards.length) + '上');
                                game.log(player, '将' + get.cnNumber(setResult.topCards.length) + '张牌，置于弃牌堆顶。');
                                game.addCardKnower(setResult.topCards, [player]);
                            }
                        } else {
                            for(let i = 0; i < cards.length; i++) {
                                //即，玩家视角中cards的最后一张，在弃牌堆的最底部。
                                const card = cards[i];
                                if(appendChildCard && typeof appendChildCard === 'function') appendChildCard(card,player);
                                if (card.willBeDestroyed("discardPile", null, event)) {
                                    card.selfDestroy(event);
                                    continue;
                                }
                                card.fix();
                                pile.insertBefore(card, pile.firstChild);
                                setResult.bottomCards.push(card);
                            }
                            if(setResult.bottomCards.length){
                                player.popup(get.cnNumber(setResult.bottomCards.length) + '下');
                                game.log(player, '将' + get.cnNumber(setResult.bottomCards.length) + '张牌，置于弃牌堆底。');
                                game.addCardKnower(setResult.bottomCards, [player]);
                            }
                        }
                    }
                    game.updateRoundNumber();
                    game.delayx();
                    setResult.pileCards = Array.from(ui[pileName].childNodes);
                },setResult, pileName, type, cards, appendChildCard, event, player, ui);
                event.set("chooseCardsGotoPileResult", setResult);
                event.result = setResult;
            }
        },
    ],
    AIchangeCharacter:[
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                from: [],
                to: [],
                targets: [],
            };
            const { targets, asyncReinit } = event;
            if(targets && targets.length > 0) {
                const Targetprompt = setColor('〖AI换将〗：请选择要替换的角色？');
                const Targetresult = await player.chooseTarget(Targetprompt, 1, (card, player, target) => {
                    return targets.includes(target);
                }).forResult();
                if (Targetresult.bool) {
                    const target = Targetresult.targets[0];
                    const name = target.name, name2 = target.name2;
                    let from = [name];
                    if(name2 && typeof name2 == "string" && name2 != name && lib.character[name2]) {
                        from.push(name2);
                    }
                    const fanyis = "「" + from.map(name => get.translation(name)).join("丨") + "」";
                    const prompt = setColor('〖AI换将〗：是否将' + fanyis + '替换为另外一位武将？');
                    const chooseButton = await player.chooseButton(ui.create.characterDialog(prompt), true).set('filterButton', (button) => {
                        const link = button.link;
                        if(from.includes(link)) return false
                        return true;
                    }).set('selectButton', [1,2]).set('ai', (button) => {
                        const link = button.link;
                        return true;
                    }).forResult();
                    if(chooseButton.bool) {
                        const links = chooseButton.links;
                        setResult.bool = true;
                        setResult.confirm = "ok";
                        setResult.from = from;
                        setResult.to = links;
                        setResult.targets = [target];
                        await target.asyncReinit(links,...asyncReinit);
                    }
                }
            }
            event.set("AIchangeCharacterResult", setResult);
            event.result = setResult;
            extGame.yzlhKeepUIControls();
        },
    ],
    gainEveryCards: [
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                cards: [],
                targets: [],
            };
            const cards = event.cards;
            if (cards.length) {
                setResult.bool = true;
                setResult.confirm = "ok";
                setResult.cards = event.cards;
                setResult.targets = [event.target];
            } else {
                const prompt = setColor("〖AI卡牌〗：请选择要获取的某些卡牌。");
                const list = [prompt];
                const dis = Array.from(ui.discardPile.childNodes);
                const car = Array.from(ui.cardPile.childNodes);
                const hs = [], es = [], js = [], sx = [];
                const players = game.players.filter(Boolean).concat(game.dead.filter(Boolean));
                for (const i of players) {
                    hs.push(...i.getCards('h').filter((card) => !card.isFake && !card._cardid));
                    es.push(...i.getCards('e').filter((card) => !card.isFake && !card._cardid));
                    js.push(...i.getCards('j').filter((card) => !card.isFake && !card._cardid));
                    sx.push(...i.getCards('sx').filter((card) => !card.isFake && !card._cardid));
                }//适配本体的复刻的虚拟的实体牌属性！
                if (dis[0]) { 
                    list.push('弃牌堆'); 
                    list.push(dis); 
                };
                if (hs.length) { 
                    list.push('手牌区'); 
                    list.push(hs); 
                };
                if (es.length) { 
                    list.push('装备区'); 
                    list.push(es); 
                };
                if (js.length) { 
                    list.push('判定区'); 
                    list.push(js); 
                };
                if (sx.length) { 
                    list.push('其他区'); 
                    list.push(sx); 
                };
                if (car[0]) { 
                    list.push('牌堆'); 
                    list.push(car); 
                };
                const result = await event.target.chooseButton(list, [1,Infinity]).set('filterButton', (button) => {
                    return true;
                }).set('ai', (button) => get.value(button.link)).forResult();
                if (result.bool) {
                    event.cards = result.links;
                    setResult.bool = true;
                    setResult.confirm = "ok";
                    setResult.cards = event.cards;
                    setResult.targets = [event.target];
                }
            }
            event.set("gainEveryCardsResult", setResult);
        },
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = event.gainEveryCardsResult;
            if (setResult && setResult.bool) {
                await event.gainEveryCardsResult.targets[0].gain(event.gainEveryCardsResult.cards,'gain2');
            }
            event.result = setResult;
            extGame.yzlhKeepUIControls();
        },
    ],
    addsznJiangLing: [
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                targets: [],
                addsznJiangLing: {},
            };
            const getJlCharacterList = extGet.yzlhCharacters('将灵专属');
            /** @type {Function} */
            const 将灵专属Button = get.info("sznjl_jianglingMark").button;
            const choiceNum = Number(game.getExtensionConfig("银竹离火", "TAFset_addjianglingSkills")) || 1;
            const get协战jianglings = () => {
                let jianglings = [];
                const targets = game.players.filter(o => {
                    const haslists = o._hasJLCharacters || [];
                    return haslists.length > 0;
                });
                if (targets.length === 0) return jianglings;
                for (const target of targets) {
                    const haslists = target._hasJLCharacters || [];
                    for (const name of haslists) {
                        if (!jianglings.includes(name)) jianglings.push(name);
                    }
                }
                return jianglings;
            };//正在协战的将灵
            const unhaslists = getJlCharacterList.filter(name =>!get协战jianglings().includes(name));
            if (unhaslists.length === 0) return;//已无可选将灵！
            const hasJLtargets = game.players.filter(o => {
                const haslists = o._hasJLCharacters || [];
                return haslists.length > 0;
            });
            const unhasJLtargets = game.players.filter(o => !hasJLtargets.includes(o));
            let setnum =  Math.min(unhaslists.length, choiceNum - hasJLtargets.length, unhasJLtargets.length);//获取配置项的设置数量与场上拥有将灵的情况获取正确的配置数量。
            /**  @param {Player} target */
            async function check将灵专属(target) {
                const toresult = [];
                if (!target._hasJLCharacters) target._hasJLCharacters = [];
                if(target._hasJLCharacters.length > 0) {
                    const haslists = target._hasJLCharacters || [];
                    const prompt = setColor("〖将灵协战〗：请先移除一位协战将灵！");
                    const chooseButton = await player.chooseButton([prompt,
                        [haslists, (item, type, position, noclick, node) => 将灵专属Button(item, type, position, noclick, node)],
                        [1, 1],
                    ]).set("selectButton", 1).set("forced", true).set("ai", function (button) {
                        const name = haslists.randomGet();
                        return button.link === name;
                    }).forResult();
                    if (chooseButton.bool) {
                        const choices = chooseButton.links;
                        target._hasJLCharacters = haslists.filter(item => !choices.includes(item));
                        await target.removeSkill("sznjl_jianglingMark");
                        toresult.push(choices[0]);
                    }
                }
                return toresult;
            };
            /**  @param {Player} target */
            async function add将灵专属(target) {
                const toresult = [];
                if (!target._hasJLCharacters) target._hasJLCharacters = [];
                const jianglings = getJlCharacterList;
                const haslists = target._hasJLCharacters || [];
                if (!jianglings || jianglings.length === 0) return toresult;
                const unhaslists = jianglings.filter(item => !haslists.includes(item) && !get协战jianglings().includes(item));
                if (unhaslists.length === 0) return toresult;
                const prompt = setColor("〖将灵协战〗：请选择一位将灵，为"+ get.translation(target) +"进行协战！");
                const chooseButton = await player.chooseButton([prompt,
                    [unhaslists, (item, type, position, noclick, node) => 将灵专属Button(item, type, position, noclick, node)],
                    [1, 1],
                ]).set("selectButton", 1).set("forced", false).forResult();
                if (chooseButton.bool) {
                    const choices = chooseButton.links;
                    target._hasJLCharacters.push(choices[0]);
                    await target.addSkill("sznjl_jianglingMark");
                    toresult.push(choices[0]);
                }
                return toresult;
            };
            if (setnum <= 0 && hasJLtargets.length > 0) {//还有可选将灵，但超过配置项设定；玩家可自行选择已拥有将灵的角色对其进行自由替换将灵。
                const Targetprompt = setColor('〖将灵协战〗：已超过配置项设定，是否选择一名已拥有将灵协战的角色，替换并调整其的协战将灵？');
                const Targetresult = await player.chooseTarget(Targetprompt, 1, (card, player, target) => {
                    return hasJLtargets.includes(target);
                }).set('ai', (target) => get.attitude(player, target)).forResult();
                if (Targetresult.bool) {
                    const target = Targetresult.targets[0];
                    player.line(target, "fire");
                    player.$fullscreenpop('将灵协战', 'fire');
                    const choices1 = await check将灵专属(target);
                    const choices2 = await add将灵专属(target);
                    const id = target.playerid;
                    if(choices2.length > 0) { 
                        setResult.bool = true;
                        setResult.confirm = "ok";
                        setResult.targets = [target];
                        setResult.addsznJiangLing[id] = {
                            from: choices1,
                            to: choices2,
                        }
                    }
                }
            } else if (setnum > 0 && unhasJLtargets.length > 0) {//还有可选将灵，且未超过配置项设定；玩家可自行选择未拥有将灵的角色对其进行协战。
                const Targetprompt = setColor('〖将灵协战〗：请选择至多'+ get.cnNumber(setnum) +'名角色，令其获得一位将灵的协战？');
                const Targetresult = await player.chooseTarget(Targetprompt, [1, setnum], (card, player, target) => {
                    return unhasJLtargets.includes(target);
                }).set('ai', (target) => get.attitude(player, target)).forResult();
                if (Targetresult.bool) {
                    const targets = Targetresult.targets.sortBySeat(player);
                    player.line(targets, "fire");
                    player.$fullscreenpop('将灵协战', 'fire');
                    for (const target of targets) {
                        const choices1 = await check将灵专属(target);
                        const choices2 = await add将灵专属(target);
                        const id = target.playerid;
                        if(choices2.length > 0) { 
                            setResult.bool = true;
                            setResult.confirm = "ok";
                            setResult.targets.push(target);
                            setResult.addsznJiangLing[id] = {
                                from: choices1,
                                to: choices2,
                            }
                        }
                    }
                }
            }
            event.set("addsznJiangLingResult", setResult);
        },
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = event.addsznJiangLingResult;
            if (setResult && setResult.bool) {
                for(const id in event.addsznJiangLingResult.addsznJiangLing) {
                    /**@type {Player}*/
                    const target = game.players.find(o => o.playerid === id);
                    if(target) {
                        const choices1 = event.addsznJiangLingResult.addsznJiangLing[id].from;
                        const choices2 = event.addsznJiangLingResult.addsznJiangLing[id].to;
                        if(choices1.length > 0) {
                            const info = lib.character[choices1[0]] || get.character(choices1[0]);
                            const prefix = lib.translate[choices1[0] + '_prefix'] || '';
                            const name = get.translation(choices1[0]).replace(prefix, '');
                            let fanyi = "";
                            if(info.skills && info.skills.length > 0) {
                                fanyi = "「" + info.skills.map(i => get.translation(i)).join("丨") + "」";
                                await target.removeSkill(info.skills);
                            } else {
                                fanyi = "无";
                            }
                            const prompt = setColor("替换掉了将灵〖" + name + "〗的协战，失去的协战技能为：" + fanyi + "。");
                            game.log(target, prompt);
                            target.update();
                        }
                        if(choices2.length > 0) {
                            const info = lib.character[choices2[0]] || get.character(choices2[0]);
                            const prefix = lib.translate[choices2[0] + '_prefix'] || '';
                            const name = get.translation(choices2[0]).replace(prefix, '');
                            let fanyi = "";
                            if(info.skills && info.skills.length > 0) {
                                fanyi = "「" + info.skills.map(i => get.translation(i)).join("丨") + "」";
                                for(const skill of info.skills) {
                                    const info = get.info(skill);
                                    if(!info["nopop"]) lib.skill[skill]["nopop"] = true;
                                }
                                await target.addSkill(info.skills);
                                const Path = '银竹离火/audio/character/skill';
                                target.$fullscreenpop(name, 'fire');
                                game.playAudio('..', 'extension', Path, info.skills[0] + '1');
                            } else {
                                fanyi = "无";
                            }
                            const prompt = setColor("获得了将灵〖" + name + "〗的协战，本局游戏协战技能为：" + fanyi + "。");
                            game.log(target, prompt);
                            target.update();
                        }
                    }
                }
                event.result = event.addsznJiangLingResult;
            } else {
                event.result = setResult;
            }
            extGame.yzlhKeepUIControls();
        },
    ],
    /**英雄联盟的进入buff和退出buff状态执行内容 */
    playLOLbuff:[
        /**@param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                toAdd: [],
                toRemove: [],
            };
            const { filterLOLbuffs, toAdd, toRemove, source } = event;
            if (toAdd && Array.isArray(toAdd) && toAdd.length) {
                const skill = toAdd[0];
                const eventName1 = skill + "_BuffBefore";
                const eventName2 = skill + "_BuffBegin";
                await event.trigger(eventName1);
                await player.addSkill(skill);
                await event.trigger(eventName2);
                const addPlay_lol_knockUp = async () => {//添加角色的击飞动作效果
                    game.broadcastAll(function (player, source) {
                        player.style.border = '3px solid red';
                        player.style.boxShadow = '0 0 10px 5px red';
                        player.style.transform += 'rotate(6400deg)';
                        setTimeout(function () {
                            player.style.transform += 'rotate(-6400deg)';
                        }, 500);
                        if(source && get.itemtype(source) == "player" && source.isAlive() && source !== player) {
                            game.log(player, "被", source, "击飞了。")
                        } else {
                            game.log(player, "被击飞了。")
                        }
                    }, player, source);
                };
                const addPlay_lol_stun = async () => {//添加角色的眩晕动作效果
                    game.broadcastAll(function (player, source) {
                        //此处添加进入效果
                        if(source && get.itemtype(source) == "player" && source.isAlive() && source !== player) {
                            game.log(player, "被", source, "眩晕了。")
                        } else {
                            game.log(player, "被眩晕了。")
                        }
                    }, player, source);
                };
                switch (skill) {
                    case "lol_knockUp":
                        await addPlay_lol_knockUp();
                        break;
                    case "lol_stun":
                        await addPlay_lol_stun();
                        break;
                    default:
                        break;
                }
                setResult.bool = true;
                setResult.confirm = "ok";
                setResult.toAdd = [skill];
            } else if (toRemove && Array.isArray(toRemove) && toRemove.length) {
                const skill = toRemove[0];
                const eventName1 = skill + "_BuffEnd";
                const eventName2 = skill + "_BuffAfter";
                await player.removeSkill(skill);
                await event.trigger(eventName1);
                await event.trigger(eventName2);
                const removePlay_lol_knockUp = async () => {//复原角色的击飞状态
                    game.broadcastAll(function (player) {
                        player.style.transform += 'rotate(6400deg)';
                        setTimeout(function () {
                            player.style.transform += 'rotate(-6400deg)';
                            player.style.border = '';
                            player.style.boxShadow = '';
                        }, 500);
                        game.log(player, "退出了击飞状态。")
                    }, player);
                };
                const removePlay_lol_stun = async () => {//复原角色的眩晕状态
                    game.broadcastAll(function (player) {
                        //此处添加退出效果
                        game.log(player, "退出了眩晕状态。")
                    }, player);
                };
                switch (skill) {
                    case "lol_knockUp":
                        await removePlay_lol_knockUp();
                        break;
                    case "lol_stun":
                        await removePlay_lol_stun();
                        break;
                    default:
                        break;
                }
                setResult.bool = true;
                setResult.confirm = "ok";
                setResult.toRemove = [skill];
            }
            event.set("playLOLbuffResult", setResult);
            event.result = setResult;
        },
    ],
    /**换座位执行函数内容 其中涉及到美化扩展相关的座位号，详见十周UI的 p.node.seat */
    lolswapSeat: [
        /**  @param {GameEvent} event  @param {GameEvent} trigger   @param {Player} player */
        async (event, trigger, player) => {
            const setResult = {
                bool: false,
                confirm: "cancel",
                target: undefined,
                targets: [],
                swapSeatArgs: [],
            };
            const { target, targets, swapSeatArgs } = event;
            const player1 = event.player;
            const player2 = target;
            if(get.itemtype(player1) === 'player' && get.itemtype(player2) === 'player' && player1 !== player2) {
                setResult.bool = true;
                setResult.confirm = "ok",
                setResult.target = player2;
                setResult.targets = [player1, player2];
                const otherArgs = swapSeatArgs.filter(arg => arg !== player1 && arg !== player2);
                const newArgs = [player1, player2].concat(otherArgs);
                event.swapSeatArgs = newArgs;
                setResult.swapSeatArgs = newArgs;
                game.broadcastAll(function (newArgs) {
                    /*
                    const newSwapSeat = (player1, player2, prompt, behind, noanimate) => {
                        if (noanimate) {
                            player1.style.transition = "all 0s";
                            player2.style.transition = "all 0s";
                            ui.refresh(player1);
                            ui.refresh(player2);
                        }
                        if (behind) {
                            let totalPopulation = game.players.length + game.dead.length + 1;
                            for (let iwhile = 0; iwhile < totalPopulation; iwhile++) {
                                if (player1.next != player2) {
                                    newSwapSeat(player1, player1.next, false, false);
                                } else {
                                    break;
                                }
                            }
                            if (prompt != false) {
                                game.log(player1, "将座位移至", player2, "前");
                            }
                        } else {
                            game.addVideo("swapSeat", null, [player1.dataset.position, player2.dataset.position]);
                            let seat1 = player1.seatNum;
                            let seat2 = player2.seatNum;
                            player2.seatNum = seat1;
                            player1.seatNum = seat2;
                            const changeNodeSeat = (player, toSeatNum) => {
                                if(player.seat && typeof player.seat === 'number') {
                                    player.seat = toSeatNum;
                                }
                                const nodeseat = player.node.seat;
                                if (nodeseat) {
                                    const numstr = get.cnNumber(toSeatNum,true);
                                    nodeseat.innerHTML = numstr;
                                }
                            };
                            changeNodeSeat(player2, seat1);
                            changeNodeSeat(player1, seat2);
                            let temp1, pos, i, num;
                            temp1 = player1.dataset.position;
                            player1.dataset.position = player2.dataset.position;
                            player2.dataset.position = temp1;
                            game.arrangePlayers();
                            if (!game.chess) {
                                if (player1.dataset.position == "0" || player2.dataset.position == "0") {
                                    pos = parseInt(player1.dataset.position);
                                    if (pos == 0) {
                                        pos = parseInt(player2.dataset.position);
                                    }
                                    num = game.players.length + game.dead.length;
                                    for (i = 0; i < game.players.length; i++) {
                                        temp1 = parseInt(game.players[i].dataset.position) - pos;
                                        if (temp1 < 0) {
                                            temp1 += num;
                                        }
                                        game.players[i].dataset.position = temp1;
                                    }
                                    for (i = 0; i < game.dead.length; i++) {
                                        temp1 = parseInt(game.dead[i].dataset.position) - pos;
                                        if (temp1 < 0) {
                                            temp1 += num;
                                        }
                                        game.dead[i].dataset.position = temp1;
                                    }
                                }
                            }
                            if (prompt != false) {
                                game.log(player1, "和", player2, "交换了座位");
                            }
                        }
                        if (noanimate) {
                            setTimeout(() => {
                                player1.style.transition = "";
                                player2.style.transition = "";
                            }, 200);
                        }
                    };
                    newSwapSeat(...newArgs);
                    */
                    game.swapSeat(...newArgs)
                },newArgs);
            }
            event.set("swapSeatResult", setResult);
            event.result = setResult;
        },
    ],
};
const extContent = yzlhContent;
extFunction.bindObjectToPrototype(yzlhContent, Content);
export {
    yzlhContent,
    extContent,
};
