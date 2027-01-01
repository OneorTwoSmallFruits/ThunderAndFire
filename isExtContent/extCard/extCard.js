import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extSkin} from "../main.js";
class yzlhCard {
    /**@type {typeof lib.element.Card.prototype}*/
    card;
    constructor() {
        if (this.card) {
            Object.setPrototypeOf(this, this.card);
        }
    };
    extCardBasicPath() {
        return lib.init.getCurrentFileLocation(import.meta.url);
    };
    #getPosition(arg){
        let position = `h`;
        if(arg && typeof arg === 'string' && arg.length) {
            let form = ``;
            const positions = ['h', 'e', 's', 'j', 'x'];
            for(const item of positions){
                if(arg.includes(item)) form += item;
            }
            if(form.length) position = form;
        }
        return position;
    };
    /**
     * 返回一张牌的是否是翻面状态
     */
    isTurnedOver() {
        const card = this.card;
        if(get.itemtype(card) !== 'card') return false;
        if(card.hasTag(`yzlh_turnedover`) && card.classList.contains("yzlh_turnedover")) return true;
        if(card.hasGaintag(`yzlh_turnedover2`) && card.classList.contains("yzlh_turnedover2")) return true;
        return false;
    };
    /**
     * 判断一张卡牌是否可被翻面
     */
    hasNoTurnover() {
        const card = this.card;
        if(get.itemtype(card) !== 'card') return false;
        const item = `noTurnover`;
        if(!(item in card.storage)) return false;
        if(typeof card.storage[item] !== 'boolean') return false;
        return card.storage[item] === true;
    };
    /**
     * 给一张卡牌添加不可被翻面的属性
     */
    addNoTurnover() {
        const card = this.card;
        if(get.itemtype(card) !== 'card') return false;
        const item = `noTurnover`;
        game.broadcastAll((card2, item2, extCard2, lib2, game2, ui2, get2, ai2, _status2) => {
            if(!('storage' in card2)) card2.storage = {};
            card2.storage[item2] = true;
        }, card, item, extCard, lib, game, ui, get, ai, _status);
        if(!('storage' in card)) return false;
        if(!(item in card.storage)) return false;
        return card.storage[item] === true;
    };
    /**
     * 删除一张卡牌的不可被翻面的属性
     */
    deleteNoTurnover() {
        const card = this.card;
        if(get.itemtype(card) !== 'card') return false;
        if(!('storage' in card)) return false;
        const item = `noTurnover`;
        if(!(item in card.storage)) return false;
        game.broadcastAll((card2, item2, extCard2, lib2, game2, ui2, get2, ai2, _status2) => {
            delete card2.storage[item2];
        }, card, item, extCard, lib, game, ui, get, ai, _status);
        return !(item in card.storage) || card.storage[item] !== true;
    };
    yzlhCardInit() {
        game.broadcastAll((extCard2, lib2, game2, ui2, get2, ai2, _status2) => {
            const originalCard = ui2.create.buttonPresets.card;
            const originalBlank = ui2.create.buttonPresets.blank;
            ui2.create.buttonPresets.card = (item, ...args) => {
                if (get.itemtype(item) ==='card' && item.isTurnedOver()) {
                    return originalBlank(item, ...args);
                }
                return originalCard(item, ...args);
            };
            /** 
             * 只需关注originalCard函数此函数不符合逻辑
            ui2.create.buttonPresets.blank = (item, ...args) => {
                if (get.itemtype(item) ==='card' && !item.isTurnedOver()) {
                    return originalCard(item, ...args);
                }
                return originalBlank(item, ...args);
            };
            */
            const originalCopy = lib2.element.Card.prototype.copy;
            lib2.element.Card.prototype.copy = function(...args) {
                const node = originalCopy.apply(this, args);
                try {
                    if (typeof this.isTurnedOver === "function" && this.isTurnedOver()) {
                        if(this.hasTag(`yzlh_turnedover`)) {
                            node.classList.add("yzlh_turnedover");
                            if(this.clone) {//动画抛出
                                this.clone.classList.add("yzlh_turnedover");
                                this.clone.name = "yzlh_turnedover";
                                this.clone.suit = "none";
                                this.clone.number = "unsure";
                                this.clone.nature = undefined;
                            }
                        }
                    }
                } catch (e) {}
                return node;
            };
            const originalTranslation = get2.translation;
            get2.translation = function(str, arg) {
                const result = originalTranslation(str, arg);
                if (get2.itemtype(str) == "card" && str.isTurnedOver()) {
                    return "背置牌【◈】";
                }
                return result;
            };
            const allFuncs = ["addCardtag", "addGaintag", "removeCardtag", "removeGaintag"];
            for(const name of allFuncs) {
                const originalFunc = lib2.element.Card.prototype[name];
                if(typeof originalFunc === "function") {
                    lib2.element.Card.prototype[name] = new Proxy(originalFunc, {
                        apply(target, thisArg, argumentsList) {
                            const result = Reflect.apply(target, thisArg, argumentsList);
                            if(get.itemtype(thisArg) !== "card") return result;
                            const addyzlhCardMod = (player) => {
                                if (!player || !player.node || !player.node.handcards1) return;
                                const yzlhCardMod = (card) => {
                                    if(get.itemtype(card) === 'card' && card.isTurnedOver()) {
                                        let owner = get.owner(card);
                                        if(card.isFake && card._cardid && typeof card._cardid === "string") {
                                            const hesjx = extGet.cardsForm('hesjx');
                                            if(hesjx.length) {
                                                const cardx = hesjx.find((cardx) => cardx.cardid === card._cardid);
                                                if(cardx) {
                                                    owner = get.owner(cardx);
                                                }
                                            }
                                        }
                                        if(owner && get.itemtype(owner) === 'player') {
                                            const text = extFunction.setColor(`来源：「${get.translation(owner)}」`)
                                            return ["背置", `此牌已翻面，不可查看；<br><small>${text}。</small>`];
                                        }
                                        return ["背置", "此牌已翻面，不可查看。"];
                                    }
                                };
                                player.node.handcards1.cardMod ??= {};
                                player.node.handcards2.cardMod ??= {};
                                player.node.handcards1.cardMod.yzlh_turnedover = yzlhCardMod;
                                player.node.handcards2.cardMod.yzlh_turnedover = yzlhCardMod;
                            };
                            game2.broadcastAll((card, addyzlhCardMod2, lib3, game3, ui3, get3, ai3, _status3) => {
                                const targets = game3.players.concat(game3.dead);
                                if(targets.length) {
                                    targets.map((player) => {
                                        if(!player.yzlhCardMod) {
                                            addyzlhCardMod2(player);
                                            player.yzlhCardMod = true;
                                            player.update();
                                        }
                                    });
                                }
                                ui3.update();
                                const noTurnover = card.hasNoTurnover();
                                const tagConfigs = [
                                    { name: `yzlh_turnedover`, has: () => card.hasTag(`yzlh_turnedover`), add: () => card.addCardtag(`yzlh_turnedover`), remove: () => card.removeCardtag(`yzlh_turnedover`) },
                                    { name: `yzlh_turnedover2`, has: () => card.hasGaintag(`yzlh_turnedover2`), add: () => card.addGaintag(`yzlh_turnedover2`), remove: () => card.removeGaintag(`yzlh_turnedover2`) },
                                ];
                                for (const { name, has, add, remove } of tagConfigs) {
                                    const hasTag = has();
                                    const hasClass = card.classList.contains(name);
                                    if (hasTag === hasClass) continue;
                                    if (!noTurnover) {
                                        if (hasTag) {
                                            card.classList.toggle(name);
                                            const infos = ['name', 'suit', 'number', 'nature'];
                                            card.storage[`yzlh_turnedover`] ??= {};
                                            for (const info of infos) {
                                                if(card[info]) {
                                                    card.storage[`yzlh_turnedover`][info] = card[info];
                                                }
                                            }
                                            card.name = "yzlh_turnedover";
                                            card.suit = "none";
                                            card.number = "unsure";
                                            card.nature = undefined;
                                        } else {
                                            if(card?.storage?.[`yzlh_turnedover`]) {
                                                for(const item in card.storage[`yzlh_turnedover`]) {
                                                    card[item] = card.storage[`yzlh_turnedover`][item];
                                                }
                                                delete card.storage[`yzlh_turnedover`];
                                            }
                                            card.classList.remove(name);
                                        }
                                    } else {
                                        if (hasClass) add();
                                        else remove();
                                    }
                                }
                            }, thisArg, addyzlhCardMod, lib2, game2, ui2, get2, ai2, _status2);
                            return result;
                        }
                    });
                }
            }
        }, extCard, lib, game, ui, get, ai, _status);
    };
    /**
     * 令一张牌翻面(背面翻至正面，正面翻至背面)
     * @param {Boolean|Player} args - 布尔值 - 是否为特殊翻面(半永久)，false为普通翻面；source - 令此牌翻面的玩家
     * @example
     * get.cardsForm()[0].storage[`noTurnover`] = true
     * await get.cardsForm()[0].turnOver().forResult();
     * game.me.getCards()[0].storage[`noTurnover`] = true
     * await game.me.getCards()[0].turnOver(true).forResult()
     * game.me.getCards('e')[0].storage[`noTurnover`] = true
     * await game.me.getCards('e')[0].turnOver(game.me.next).forResult()
     * @description
     * 规则一：翻面的卡牌不可见，已代理手牌明置相关函数有：get.is.shownCard，但是懒得思考本体那个tag:"viewHandcard"相关内容
     * 规则二：若被翻至背面的卡牌为 玩家的'ej'区域，的牌，则在翻面后，令该玩家将这些牌弃置。
     * 规则三：被翻至背面的卡牌，不可被玩家使用或打出。
     */
    turnOver(...args){
        const card = this.card;
        let next = game.createEvent("cardTurnOver");
        next.card = card;
        next.cards = [card];
        next.owner = get.owner(card);
        next.forever = false;
        next.source = undefined;
        for(const arg of args) {
            if(typeof arg === 'boolean') {
                next.forever = arg;
            } else if(get.itemtype(arg) === 'player') {
                next.source = arg;
            }
        }
        next.log = true;
        next.setContent(async (event, trigger2, player2 ) => {
            /**@type {{card: Card, forever: Boolean, owner: Player, source: Player}} */
            const { card, forever, owner, source } = event;
            event.result = {
                bool: false,
                forever: forever,
                from: undefined,
                to: undefined,
                cards: [],
                targets: [],
            };
            if(!card || get.itemtype(card) !== 'card') {
                event.finish();
                return;
            } else {
                event.result.cards = [card];
                const posMap = {
                    h:'手牌区',
                    e:'装备区',
                    j:'判定区',
                    s:'特殊区',
                    x:'扩展区',
                    o:'处理区',
                    c:'牌堆',
                    d:'弃牌堆',
                };
                const pos = get.position(card);
                const getShown = () => {
                    if(get.is.shownCard(card)) return true;
                    if(posMap[pos]) {
                        if(posMap[pos] === '装备区' || posMap[pos] === '判定区') return true;
                    }
                    if(owner && get.itemtype(owner) === 'player') return owner.getCards('ej').includes(card);
                    return false;
                };
                const isShown = getShown();
                const tag = !forever ? "yzlh_turnedover2" : "yzlh_turnedover";
                const addFunc = !forever ? "addGaintag" : "addCardtag";
                const removeFunc = !forever ? "removeGaintag" : "removeCardtag";
                const beforeBool = card.isTurnedOver();
                if(beforeBool) {
                    event.result.from = '背面';
                    await card[removeFunc](tag);
                } else {
                    event.result.from = '正面';
                    await card[addFunc](tag);
                }
                const afterBool = card.isTurnedOver();
                if(afterBool) {
                    event.result.to = '背面';
                    if(owner && get.itemtype(owner) === 'player') {
                        event.result.targets = [owner];
                        const ejs = owner.getCards('ej');
                        if(ejs.includes(card)) {
                            await owner.loseToDiscardpile({ cards: [card] });
                        }
                    }
                } else {
                    event.result.to = '正面';
                }
                const changeBool = afterBool !== beforeBool;
                if(event.log) {
                    const hasSource = source && get.itemtype(source) === 'player';
                    const hasOwner = owner && get.itemtype(owner) === 'player';
                    const cardName = isShown ? card : '一张牌';
                    const posName = posMap[pos];
                    const to = event.result.to;
                    const args = [];

                    if(hasSource && hasOwner && source !== owner) {
                        args.push(owner, `${posName}的`, cardName, changeBool ? `被` : `无法被`, source, changeBool ? `翻至${to}。` : `翻面。`);
                    } else if(hasSource) {
                        args.push(source, changeBool ? `将${posName}的` : `无法将${posName}的`, cardName, changeBool ? `翻至${to}。` : `翻面。`);
                    } else if(hasOwner) {
                        args.push(owner, `${posName}的`, cardName, changeBool ? `被翻至${to}。` : `无法被翻面。`);
                    } else {
                        args.push(`${posName}的`, cardName, changeBool ? `被翻至${to}。` : `无法被翻面。`);
                    }
                    game.log(...args);
                }
                if(changeBool) event.result.bool = changeBool;
            }
        });
        return next;
    };
};
extFunction.bindClassToPrototype(yzlhCard, lib.element.Card.prototype, 'card');
let extCard = new yzlhCard();
extCard.yzlhCardInit();
export {
    yzlhCard,
    extCard,
};
