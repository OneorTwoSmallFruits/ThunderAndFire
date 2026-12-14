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
            ui2.create.buttonPresets.blank = (item, ...args) => {
                if (get.itemtype(item) ==='card' && !item.isTurnedOver()) {
                    return originalCard(item, ...args);
                }
                return originalBlank(item, ...args);
            };
            const addFuncs = ["addCardtag", "addGaintag"];
            const removeFuncs = ["removeCardtag", "removeGaintag"];
            const allFuncs = addFuncs.concat(removeFuncs);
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
                                        return ["背置", "此牌已翻面，不可查看"];
                                    }
                                };
                                player.node.handcards1.cardMod ??= {};
                                player.node.handcards2.cardMod ??= {};
                                player.node.handcards1.cardMod.yzlh_turnedover = yzlhCardMod;
                                player.node.handcards2.cardMod.yzlh_turnedover = yzlhCardMod;
                            };
                            const isAddTag = addFuncs.includes(name);
                            game.broadcastAll((card, isAddTag2, addyzlhCardMod2, lib3, game3, ui3, get3, ai3, _status3) => {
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
                                if(isAddTag2) {
                                    if(card.hasTag(`yzlh_turnedover`) && !card.classList.contains("yzlh_turnedover")) {
                                        card.classList.toggle(`yzlh_turnedover`);
                                    }
                                    if(card.hasGaintag(`yzlh_turnedover2`) && !card.classList.contains("yzlh_turnedover2")) {
                                        card.classList.toggle(`yzlh_turnedover2`);
                                    }
                                } else {
                                    if(!card.hasTag(`yzlh_turnedover`) && card.classList.contains("yzlh_turnedover")) {
                                        card.classList.remove("yzlh_turnedover");
                                    }
                                    if(!card.hasGaintag(`yzlh_turnedover2`) && card.classList.contains("yzlh_turnedover2")) {
                                        card.classList.remove("yzlh_turnedover2");
                                    }
                                }
                            }, thisArg, isAddTag, addyzlhCardMod, lib2, game2, ui2, get2, ai2, _status2);
                            return result;
                        }
                    });
                }
            }
        }, extCard, lib, game, ui, get, ai, _status);
    };
    /**
     * 令一张牌翻面(背面翻至正面，正面翻至背面)
     * @param {Boolean} bool - 是否为特殊翻面(半永久,可以是任意牌)，false为普通翻面
     * @example
     * [game.me.getCards()[0].$turnOver()]
     * [game.me.node.handcards1]
     */
    $turnOver(bool = false){
        const card = this.card;
        if(get.itemtype(card) !== 'card') return card;
        game.broadcastAll((card2, bool2, extCard2, lib2, game2, ui2, get2, ai2, _status2) => {
            const tag = !bool2 ? "yzlh_turnedover2" : "yzlh_turnedover";
            if(card2.isTurnedOver()) {
                const removeFunc = !bool2 ? "removeGaintag" : "removeCardtag";
                card2[removeFunc](tag);
            } else {
                const addFunc = !bool2 ? "addGaintag" : "addCardtag";
                card2[addFunc](tag);
            }
        }, card, bool, extCard, lib, game, ui, get, ai, _status);
        return card;
    };
};
extFunction.bindClassToPrototype(yzlhCard, lib.element.Card.prototype, 'card');
let extCard = new yzlhCard();
extCard.yzlhCardInit();
export {
    yzlhCard,
    extCard,
};
