import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { CacheContext } from "../../../../noname/library/cache/cacheContext.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extSkin} from "../main.js";
class yzlhAI {
    /**
     * @type {typeof lib.element.Player.prototype}
     */
    player;
    constructor() {
        if (this.player) {
            Object.setPrototypeOf(this, this.player);
        }
    };
    extAIBasicPath() {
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
     * 获取玩家区域内所有可用卡牌；重载方法
     * @param  {...(string | Player | boolean | (card:Card, player:Player) => boolean)} args 
     * @returns {Card[] | VCard[]}
     */
    #getHasAllCards(...args) {
        const player = this.player;
        let target = player, position = `h`, hasViewAs = false, filter = null;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'boolean') {
                hasViewAs = arg;
            } else if(typeof arg === 'function') {
                filter = arg;
            }
        }
        if(!target || get.itemtype(target) !== "player") return [];
        const filterEnabled = (card) => {
            const mod2 = game.checkMod(card, target, "unchanged", "cardEnabled2", target);
            if (mod2 !== "unchanged") {
                return Boolean(mod2);
            }
            if(filter && typeof filter === 'function') {
                const bool = filter(card, target);
                if(typeof bool === `boolean` && bool) return true;
                return false;
            }
            return true;
        };
        const cards = target.getCards(position);
        if(!hasViewAs) {
            return cards.filter(filterEnabled);
        } else {
            const viewAs = extGet.viewAsCards().concat(extGet.yzlhViewAs());
            const getViewAs = [], hasNames = new Set(cards.map(card => get.name(card, target)));
            for(const Vcard of viewAs) {
                const name = get.name(Vcard, target);
                if(hasNames.has(name)) continue;
                hasNames.add(name);
                if(!extGame.checkPlayerHasUsableyzlhCard(target, name)) continue;
                getViewAs.push(Vcard);
            }
            return cards.concat(getViewAs).filter(filterEnabled);
        }
    };
    /**
     * 获取玩家区域内所有可用卡牌；重载方法
     * @param  {...(string | Player | boolean | (card:Card, player:Player) => boolean)} args 
     * @returns {Card[] | VCard[]}
     * @example
     * game.me.getHasAllCards(true)
     * extAI.getHasAllCards(game.me, true)
     */
    getHasAllCards(...args) {
        return this.#getHasAllCards(...args);
    };
    /**
     * 获得玩家自身区域内可用于自救的卡牌。
     * @param  {...(string | Player | boolean)} args 
     * @example
     * game.me.getCanSaveCards(true)
     * extAI.getCanSaveCards(game.me, true)
     */
    getCanSaveCards(...args) {
        const player = this.player;
        let target = player, position = `h`, hasViewAs = false;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'boolean') {
                hasViewAs = arg;
            }
        }
        if(!target || get.itemtype(target) !== "player") return [];
        return this.#getHasAllCards(target, position, hasViewAs, (card, player) => {
            return player.canSaveCard(card, player);
        }).slice();
    };
    /**
     * 获得玩家自身区域内可大概率自保的卡牌
     * @param  {...(string | Player | boolean)} args 
     * @example
     * game.me.getCanAliveCards(true)
     * extAI.getCanAliveCards(game.me, true)
     */
    getCanAliveCards(...args) {
        const player = this.player;
        let target = player, position = `h`, hasViewAs = false;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'boolean') {
                hasViewAs = arg;
            }
        }
        if(!target || get.itemtype(target) !== "player") return [];
        return this.#getHasAllCards(target, position, hasViewAs, (card, player) => {
            if(player.canSaveCard(card, player)) return true;
            return ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"].includes(get.name(card, player));
        }).slice();
    };
    /**
     * 获取玩家自身判定区的含有判定函数的卡牌(一般指的是延时锦囊牌)
     * @param {Player} target - 目标玩家，默认为当前玩家
     * @returns {Card[]} 
     * @example
     * game.me.getJudgeCards()
     * extAI.getJudgeCards(game.me)
     */
    getJudgeCards(target) {
        let player = this.player;
        if(target && get.itemtype(target) === "player") player = target;
        if(get.itemtype(player) !== "player") return [];
        const cards = player.getCards('j');
        if(!cards || cards.length === 0) return [];
        const JudgeCards = [];
        for(const card of cards) {
            if(extGame.checkCardHasJudgeFunc(card)) {
                JudgeCards.push(card);
            }
        }
        return JudgeCards.slice();
    };
    /**
     * 获取玩家自身判定区的含有判定函数的卡牌中，对于自身角度来讲收益为负的卡牌。
     * @param {Player} target - 目标玩家，默认为当前玩家
     * @returns {Card[]} 
     * @example
     * game.me.getbadJudgeCards(game.me.next)
     * extAI.getbadJudgeCards(game.me)
     */
    getbadJudgeCards(target) {
        let player = this.player;
        if(target && get.itemtype(target) === "player") player = target;
        if(get.itemtype(player) !== "player") return [];
        const cards = player.getJudgeCards();
        if(!cards || cards.length === 0) return [];
        return cards.filter(card => get.effect(player, card, player, player) <= 0).slice();
    };
    /**
     * 粗略判断卡牌价值
     * @param {Card |VCard} card 
     * @param {Player} target 
     * @returns {boolean}
     */
    #yzlhIsValueCard(card, target){
        let player = this.player;
        if(target && get.itemtype(target) === 'player') player = target;
        if(!player || get.itemtype(player) !== 'player') return false;
        const inPhase = player.isPhaseUsing();
        switch(get.name(card, player)) {
            case "TAF_leishan":
            case "TAF_huoshan":
            case "TAF_bingshan":
            case "caochuan":
            case "shan":
                return extGet.yzlhCardIndex(card, `hs`, player) <= 0;
            case "sha":
                return inPhase && game.hasPlayer2( t => !player.getTargetIsFriend(t) && player.canSaveCard(card, t)) && extGet.yzlhCardIndex(card, `hs`, player) <= 0;
            default:
                if(!inPhase) {
                    return game.hasPlayer2( t => player.getTargetIsFriend(t) && player.canSaveCard(card, t));
                } else {
                    return game.hasPlayer2( t => {
                        const isFriend = player.getTargetIsFriend(t);
                        if(isFriend) {
                            if(player.canSaveCard(card, t)) return true;
                            if(get.tag(card, `draw`) && extGame.yzlhcanUseCard(card, player, t)) return true;
                            return extAI.getJudgeCards(t).length && [`gain`,`discard`].some(tag => get.tag(card, tag) && extGame.yzlhcanUseCard(card, player, t));
                        } else {
                            return [`gain`,`discard`].some(tag => get.tag(card, tag) && extGame.yzlhcanUseCard(card, player, t));
                        }
                    });
                }
        }
    };
    /**
     * 粗略判断卡牌价值
     * @param {Card |VCard} card 
     * @param {Player} target 
     * @returns {boolean}
     * @example 
     * game.me.yzlhIsValueCard({name: `TAF_leishan`});
     * game.me.yzlhIsValueCard({name: `shan`});
     * game.me.yzlhIsValueCard(game.me.getCards(`h`)[0]);
     * extAI.yzlhIsValueCard({name: `sha`}, game.me);
     */
    yzlhIsValueCard(card, target){
        return this.#yzlhIsValueCard(card, target);
    };
    /**
     * 对目标玩家区域内所有可用卡牌进行排序(收益或价值从高到低) - 加入布尔值反向排序
     * @param  {...(string | Player | boolean | Card[] | VCard[])} args 
     * @returns {Card[] | VCard[]}
     * @example 
     * game.me.yzlhSortCards(`hs`)
     * extAI.yzlhSortCards(game.me, `hs`)
     */
    yzlhSortCards(...args){
        const player = this.player;
        let target = player, position = `h`, cards = [], isReverse = false;
        let hasCards = false;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'boolean') {
                isReverse = arg;
            } else if(Array.isArray(arg)) {
                hasCards = true;
                const getCards = arg.filter(card => {
                    if(typeof card !== 'object' || card === null) return false;
                    if(get.itemtype(card) === 'card') return true;
                    return 'name' in card && typeof card.name === 'string' && lib.card[card.name];  
                });
                if(getCards.length) cards = getCards;
            }
        }
        if(!target || get.itemtype(target) !== 'player') return [];
        if(hasCards && !cards.length) return [];
        if(!cards.length) cards = target.getCards(position);
        if(!cards.length) return [];
        return cards.slice().sort((a,b)=> {
            return !isReverse ? get.value(a,target) - get.value(b,target) : get.value(b,target) - get.value(a,target);
        });
    };
    /**
     * 银竹离火AI选择卡牌的辅助函数
     * @param {number|number[]} num - 选择的卡牌数量，默认1
     * @param {boolean} forced - 是否强制选择卡牌，默认false
     * @param  {...(string | Player | boolean | (card:Card, player:Player) => boolean)} args 
     * @returns {Card[]}
     * @example 
     * game.me.yzlhAIchooseCards(3, true, `hs`);
     * extAI.yzlhAIchooseCards(3, true, game.me, `hs`);
     */
    yzlhAIchooseCards(num = 1, forced = false, ...args){
        let chooseCards = [];
        let chooseNum = 1;
        if(typeof num === 'number') chooseNum = Math.max(0, Math.round(num));
        if(chooseNum <= 0) return chooseCards;
        const player = this.player;
        let target = player, position = `h`, cards = [], isReverse = false;
        let hasCards = false;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'boolean') {
                isReverse = arg;
            } else if(Array.isArray(arg)) {
                hasCards = true;
                const getCards = arg.filter(card => {
                    if(typeof card !== 'object' || card === null) return false;
                    if(get.itemtype(card) === 'card') return true;
                    return 'name' in card && typeof card.name === 'string' && lib.card[card.name];  
                });
                if(getCards.length) cards = getCards;
            }
        }
        if(!target || get.itemtype(target) !== "player") return chooseCards;
        if(hasCards && !cards.length) return chooseCards;
        if(!cards.length) cards = target.getCards(position);
        if(!cards.length) return chooseCards;
        const sortedCards = this.yzlhSortCards(target, position, isReverse, cards);
        if(!sortedCards.length || chooseNum > sortedCards.length) return chooseCards;
        for(const card of sortedCards) {
            if(extAI.yzlhIsValueCard(card, target)) continue;
            chooseCards.push(card);
            if(chooseCards.length >= chooseNum) break;
        }
        if(!forced) {
            return chooseCards.length >= chooseNum ? chooseCards : [];
        } else {
            if(chooseCards.length >= chooseNum) {
                return chooseCards;
            } else {
                const addNum = chooseNum - chooseCards.length;
                const otherCards = sortedCards.filter(card => !chooseCards.includes(card));
                const addCards = otherCards.slice(0, addNum)
                return chooseCards.concat(addCards);
            }
        }
    };
    /**
     * 获取目标是否为队友
     * @param {Player} target 
     * @returns {boolean}
     * @example 
     * const isFriend = game.me.getTargetIsFriend(game.me.next);
     */
    getTargetIsFriend(target){
        const player = this.player;
        if(get.itemtype(player) !== "player") return false;
        if(get.itemtype(target) !== "player") return false;
        return get.attitude(player, target) >= 2 && get.attitude(target, player) >= 2;
    };
    /**
     * 获取目标是否为敌人
     * @param {Player} target 
     * @returns {boolean}
     * @example 
     * const isEnemy = game.me.getTargetIsEnemy(game.me.next);
     */
    getTargetIsEnemy(target){
        const player = this.player;
        if(get.itemtype(player) !== "player") return false;
        if(get.itemtype(target) !== "player") return false;
        return !player.getTargetIsFriend(target);
    };
    /**
     * 对玩家进行排序
     * 1. 收益技能较少的优先
     * 2. 手牌较少的优先
     * 3. 装备较少的优先
     * 4. 血量较少的优先
     * @param {Player} a 
     * @param {Player} b 
     * @returns {number}
     */
    #yzlhSortPlayers(a,b){
        const a_effSkills = a.countSkills('effect').length, b_effSkills = b.countSkills('effect').length;
        if(a_effSkills !== b_effSkills) return a_effSkills - b_effSkills;
        const a_hs = a.countCards('hs'), b_hs = b.countCards('hs');
        if(a_hs !== b_hs) return a_hs - b_hs;
        const a_es = a.countCards('e'), b_es = b.countCards('e');
        if(a_es !== b_es) return a_es - b_es;
        return a.hp - b.hp;
    };
    /**
     * 对玩家进行排序(按威胁程度从低到高排序) - 加入布尔值反向排序
     * @param  {...(Player|Player[]|boolean)} args 
     * @returns {{bool: boolean, friends: Player[], enemies: Player[]}}
     * @description 如果输入单个玩家代表 - 站在此玩家角度排序 给定的玩家列表
     * @example
     * game.me.sortPlayers(game.me.next, game.players, true);
     * extAI.sortPlayers(game.me, game.players, true);
     */
    sortPlayers(...args) {
        const player = this.player;
        const result = { bool: false, friends: [], enemies: []};
        let target = player, targets = game.filterPlayer(()=> true), isReverse = false;
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                target = arg;
            } else if(get.itemtype(arg) === "players") {
                targets = arg;
            } else if(typeof arg === 'boolean') {
                isReverse = arg;
            }
        }
        if(!target || get.itemtype(target) !== "player") return result;
        if(!targets || targets.length === 0) return result;
        result.bool = true;
        const friends = [], enemies = [];
        for(const o of targets) {
            if(target.getTargetIsFriend(o)) friends.push(o);
            else enemies.push(o);
        }
        result.friends = (!isReverse ? friends.sort(this.#yzlhSortPlayers) : friends.sort(this.#yzlhSortPlayers).reverse()).slice();
        result.enemies = (!isReverse ? enemies.sort(this.#yzlhSortPlayers) : enemies.sort(this.#yzlhSortPlayers).reverse()).slice();
        return result;
    };
    /**
     * 获取按威胁程度排序的敌人列表
     * @param  {...(Player|Player[]|boolean)} args 
     * @example
     * game.me.getEnemies_sorted();
     */
    getEnemies_sorted(...args) {
        return this.sortPlayers(...args).enemies;
    };
    /**
     * 获取按威胁程度排序的队友列表
     * @param  {...(Player|Player[]|boolean)} args 
     * @example
     * game.me.getFriends_sorted();
     */
    getFriends_sorted(...args) {
        return this.sortPlayers(...args).friends;
    };
    /**-----------------以上是重载函数---------------- */
    /**
     * 获取指定玩家判定区中的负面判定牌列表
     * //想要废弃！！！！
     * @param {...(Player|Player[]|players)} [args] - 可选参数，指定要检查的目标玩家
     * @returns {Card[]} - 返回对队友有负面效果的判定牌数组
     * 
     * 功能说明：
     * 1. 无参数时：默认检查所有队友（态度值 >= 2）的判定区
     * 2. 有参数时：仅检查指定玩家的判定区
     * 
     * 参数类型支持：
     * - Player: 单个玩家对象
     * - Player[]: 玩家对象数组
     * - players: players 类型的玩家集合
     * 
     * 负面判定判断标准：
     * - 使用 get.effect() 计算判定牌对目标玩家的效果值
     * - 效果值 <= 0 视为负面判定（如乐不思蜀、兵临城下等延时锦囊）
     * 
     * 使用示例：
     * @example
     * // 获取所有队友的负面判定牌
     * const badJudges = player.getbadJudges();
     * 
     * @example
     * // 获取指定玩家的负面判定牌
     * const badJudges = player.getbadJudges(targetPlayer);
     * 
     * @example
     * // 获取多个玩家的负面判定牌
     * const badJudges = player.getbadJudges([player1, player2]);
     * 
     * 注意事项：
     * 1. 只检查队友的判定区，敌人的判定牌不会返回
     * 2. 返回的判定牌按目标玩家遍历顺序排列
     * 3. 判定牌效果值计算基于当前游戏状态
     */
    getbadJudges() {
        const player = this.player;
        const args = Array.from(arguments);
        let badJudges = [];
        /**@type {Player[]}} */
        let targets = game.players.filter(Boolean);
        if(args.length !== 0) {
            for(let i = 0; i < args.length; i++) {
                const arg = args[i];
                if(Array.isArray(arg) && arg.every(o => get.itemtype(o) === 'player')) {
                    targets = arg;
                } else if(get.itemtype(arg) === 'player') {
                    targets = [arg];
                } else if(get.itemtype(arg) === 'players') {
                    targets = arg;
                }
            }
        }
        for(const target of targets) {
            /**@type {Card[]} */
            const cardsJ = target.getCards("j");
            if(cardsJ.length === 0 || get.attitude(player, target) < 2) continue;
            const judges = cardsJ.filter(card => {
                const name = get.name(card,target) , nature = get.nature(card,target);
                const Vcard = {name: name, nature: nature, isCard: true};
                return get.effect(target, Vcard, player, target) <= 0;
            });
            badJudges = badJudges.concat(judges);
        }
        return badJudges.slice();
    };
    /**
     * 用于观星类AI改判函数
     * @param {string | Card | Card[] | VCard | VCard[]} judges - 判定牌或判定牌数组
     * @param {Card | Card[] | VCard | VCard[]} cards - 用于改判定牌判定结果的牌或牌数组
     * @param {boolean} result - 令判定结果生效或失效的键值
     * @param {boolean} fanzhuan - 是否反转判定函数的正负收益含义，默认为false
     * @returns {Card[]} - 返回最合适改判当前事件的实体的牌数组
     * 针对延时锦囊卡牌，判定函数返回负数是生效需要执行卡牌效果内容，返回正数是失效，略过卡牌执行效果。
     * 以上是本体延时类锦囊卡的书写“习惯”(只因大部分延时类锦囊卡为负收益)。
     * @example 
     * game.me.changeJudgesResult(['lebu','wuzhong','shan','bingliang','fulei','caomu','sha'], game.me.getCards('hs').concat(Array.from(ui.cardPile.childNodes)));
     */
    changeJudgesResult(judges, cards, result = false, fanzhuan = false) {
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const newjudges = [], newcards = [];
        if (Array.isArray(judges)) {
            for (const judge of judges) {
                if (typeof judge === 'string') {
                    const VCard = {name: judge, nature: "", isCard: true};
                    if (get.info(VCard, false)) newjudges.push(VCard);
                } else if (typeof judge === 'object' && get.info(judge, false)) {
                    const VCard = {name: judge.name, nature: "", isCard: true};
                    newjudges.push(VCard);
                }
            }
            if (newjudges.length !== judges.length) return [];
        } else if (typeof judges === 'string') {
            const VCard = {name: judges, nature: "", isCard: true};
            if (get.info(VCard, false)) newjudges.push(VCard);
        } else if (typeof judges === 'object' && get.info(judges, false)) {
            newjudges.push(judges);
        }
        if (newjudges.length === 0) return [];
        if (Array.isArray(cards)) {
            newcards.push(...cards);
        } else if (typeof cards === 'object' && get.info(cards, false)) {
            newcards.push(cards);
        }
        if (newcards.length === 0) return [];
        const ownerCards = newcards.filter(card => {
            const owner = get.owner(card);
            if(owner && get.itemtype(owner) === 'player') {
                return get.attitude(player, owner) >= 2;
            } else {
                return false;
            }
        }).sort((a, b) => get.value(a, player) - get.value(b, player));
        const otherCards = newcards.filter(card => {
            return !ownerCards.includes(card)
        }).sort((a, b) => get.value(b, player) - get.value(a, player));
        const sortedCards = otherCards.concat(ownerCards);
        const newResult = fanzhuan === false ? result : !result;
        /**
         * @param {Card[] | VCard[]} judges - 需要处理的判定区卡牌数组
         * @param {Card[]} cards - 用于改判的所有实体牌
         * @param {Boolean} result - 尽量寻找能让判定牌失效或生效的布尔值设定
         * @returns {Card[]} - 返回可以处理的判定牌的初始数组，有可能包含null的元素
         */
        const startChangeResult = (judges,cards,result) => {
            const map = {};
            const usedCards = [];
            for (let i = 0; i < judges.length; i++) {
                const judgeCard = judges[i];
                for (let j = 0; j < cards.length; j++) {
                    const card = cards[j];
                    if (!map[i]) map[i] = [];
                    if (map[i].length > 0) continue;//确保一张判定牌只可被改判一次
                    if (usedCards.includes(card)) continue;//已被使用的牌不能再次使用
                    const cardInfo = judgeCard.viewAs ? lib.card[judgeCard.viewAs] : get.info(judgeCard,false);
                    if (!cardInfo || !cardInfo?.judge || typeof cardInfo.judge !== 'function') continue;//没有卡牌信息或者没有判定函数的牌不能改判
                    const judgeResult = cardInfo.judge(card);
                    if(typeof judgeResult !== 'number') continue;
                    if ((result === false && judgeResult > 0) || (result === true && judgeResult <= 0)) {
                        map[i].push(card);
                        usedCards.push(card);
                    }
                }
            }
            return Object.values(map).map(arr => arr[0] || null);
        };
        const firstChangeResult = startChangeResult(newjudges, sortedCards, newResult);
        /**
         * @param {Card[]} ResultCards
         * @param {Card[]} cards - 用于改判的所有实体牌
         * @returns {Card[]} - 返回可以处理的判定牌的二次过滤数组，并过滤移除null元素
         */
        const checkNullToReplace = (ResultCards,cards) => {
            if (!ResultCards || ResultCards.length === 0) return [];
            let endIndex = ResultCards.length - 1;
            while (endIndex >= 0 && ResultCards[endIndex] === null) {
                endIndex--;
            }
            if (endIndex < 0) return []; // 如果全是 null
            const getResultCards = ResultCards.slice(0, endIndex + 1);
            const usedCards = getResultCards.filter(card => card !== null);
            if (usedCards.length === 0) return [];
            const restCards = cards.filter(card => !usedCards.includes(card));
            for (let i = 0; i < getResultCards.length; i++) {
                if (getResultCards[i] === null && restCards.length > 0) {
                    getResultCards[i] = restCards.shift();
                }
            }
            const nullIndex = getResultCards.indexOf(null);
            return nullIndex === -1 ? getResultCards : getResultCards.slice(0, nullIndex);
        };
        return checkNullToReplace(firstChangeResult, sortedCards);
    };
    /**
     * 用于player.judge() 或trigger:{judge类}的辅助函数
     * @param {function} func - 判定函数 - 无牌改判：正数为正收益，负数为负收益
     * @param {Card | Card[] | VCard | VCard[]} cards - 用于改判定牌判定结果的牌或牌数组
     * @param {boolean} result - 令判定结果生效或失效的键值
     * @param {boolean} fanzhuan - 是否反转判定函数的正负收益含义，默认为false
     * @returns {Card[]} - 返回最合适改判当前事件的实体的牌数组
     * 针对非卡牌的技能等即时判定，判定函数返回正数是正收益，负数是负收益。
     * 以上是本体非卡牌的书写“习惯”(比如八卦、枪舞、铁骑等)。再此理解基础上封装此函数。
     */
    $changeJudgesResult_byfunc(func, cards, result = false, fanzhuan = false){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const resultCards = [], newcards = [];
        if (Array.isArray(cards)) {
            newcards.push(...cards);
        } else if (typeof cards === 'object' && get.info(cards, false)) {
            newcards.push(cards);
        }
        if (newcards.length === 0) return [];
        const ownerCards = newcards.filter(card => {
            const owner = get.owner(card);
            if(owner && get.itemtype(owner) === 'player') {
                return get.attitude(player, owner) >= 2;
            } else {
                return false;
            }
        }).sort((a, b) => get.value(a, player) - get.value(b, player));
        const otherCards = newcards.filter(card => {
            return !ownerCards.includes(card)
        }).sort((a, b) => get.value(b, player) - get.value(a, player));
        const sortedCards = otherCards.concat(ownerCards);
        const newResult = fanzhuan === false ? result : !result;
        for (let i = 0; i < sortedCards.length; i++) {
            const judgeResult = func(sortedCards[i]);
            if(typeof judgeResult !== 'number') continue;
            if (newResult === false && judgeResult <= 0) {
                resultCards.push(sortedCards[i]);
                break;
            } else if (newResult === true && judgeResult > 0) {
                resultCards.push(sortedCards[i]);
                break;
            }
        }
        return resultCards;
    };
    /**
     * 用于player.judge() 或trigger:{judge类}的改判函数；
     * @param {GameEvent} trigger 
     * @param {Card | Card[] | VCard | VCard[]} cards 
     * @param {boolean} fanzhuan - 是否反转判定函数的正负收益含义，默认为false
     * @returns {Card[]} - 返回最合适改判当前事件的实体的牌数组
     */
    getChangeJudge(trigger, cards, fanzhuan = false) {
        const player = this.player;
        if(get.itemtype(trigger) !== 'event') return [];
        const getjudgefunc = trigger.judge;
        if (!getjudgefunc || typeof getjudgefunc !== "function") return [];
        const target = trigger.player;
        if(!target || get.itemtype(target) !== 'player') return [];
        const attitude = get.attitude(player, target);
        const orderingCards = trigger.orderingCards;
        if(orderingCards.length === 0) return [];
        const targetCard = orderingCards[0];
        /**
         * @type {number} - 判定函数返回值。
         *  1.针对延时锦囊卡牌，判定函数返回负数是生效需要执行卡牌效果内容，返回正数是失效，略过卡牌执行效果。
         *  2.针对非卡牌的技能等即时判定，判定函数返回正数是正收益，负数是负收益。
         *  3.再此理解基础上封装此函数。
         */
        const nowResultNum = getjudgefunc(targetCard);
        if(typeof nowResultNum !== "number") return [];
        if(!trigger.card) {//非卡牌改判，例如八卦。
            if(nowResultNum > 0 && attitude < 2) {
                //判定收益为正，尝试改判敌方的判定结果
                return player.$changeJudgesResult_byfunc(getjudgefunc, cards, false, fanzhuan);
            } else if(nowResultNum <= 0 && attitude >= 2) {
                //判定收益为负，尝试改判友方的判定结果
                return player.$changeJudgesResult_byfunc(getjudgefunc, cards, true, fanzhuan);
            } else {
                return [];
            }
        } else {//卡牌改判,例如延时锦囊牌
            const checkCardDamage = (card) => {
                let damageValue = "notdamage";
                if(get.tag(card, "damage")) damageValue = 'damage';
                if(get.tag(card, "thunderDamage")) damageValue = "thunder";
                if(get.tag(card, "fireDamage")) damageValue = "fire";
                if(get.tag(card, "iceDamage")) damageValue = "ice";
                return damageValue;
            };
            const damageValue = checkCardDamage(trigger.card);
            /**@type {number} */
            const effect1 = damageValue === "notdamage" ? get.effect(target, trigger.card, player, player) : get.damageEffect(target, player, player, damageValue);
             /**@type {number} */
            const effect2 = damageValue === "notdamage" ? get.effect(target, trigger.card, target, target) : get.damageEffect(target, target, target, damageValue);
            if(nowResultNum > 0) {//判定结果失效，目标玩家不执行此牌效果
                if(attitude >= 2) {
                    if(effect1 > 0 && effect2 > 0) {
                        return player.changeJudgesResult(trigger.card, cards, true, fanzhuan);
                    }
                } else {
                    if(effect1 > 0 && effect2 <= 0) {
                        return player.changeJudgesResult(trigger.card, cards, true, fanzhuan);
                    }
                }
            } else if(nowResultNum <= 0) {//判定结果生效，目标玩家执行此牌效果
                if(attitude >= 2) {
                    if(effect1 <= 0 || effect1 <= 0) {
                        return player.changeJudgesResult(trigger.card, cards, false, fanzhuan);
                    }
                } else {
                    if(effect1 <= 0 && effect2 > 0) {
                        return player.changeJudgesResult(trigger.card, cards, false, fanzhuan);
                    }
                }
            }
            return [];
        }
    };
    /**
     * 获取玩家自身的生存值
     * @param  {...(number|string|boolean|Player)} args
     * @example
     * game.me.getAliveNum();        - 站在自身角度，自身受到1点伤害后的生存值。
     * game.me.getAliveNum(2, true);          - 站在友方角度，自身受到2点伤害后的生存值。
     * game.me.getAliveNum(1, 'allFriends'); - 站在友方角度，字符串参数；未传布尔值时由字符串决定视角。
     * @returns {number} - 判断标准：若返回值 > player.getDyingNum()，则预示玩家可以存活；否则可能阵亡。
     */
    getAliveNum(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return 0;
        let damageNum = 1, from = 'byself', bool = false, hasBool = false, target;
        for(const arg of args){
            const type = typeof arg;
            if(type === 'number') damageNum = arg;
            else if(type === 'string') from = arg;
            else if(type === 'boolean'){ bool = arg; hasBool = true; }
            else if(get.itemtype(arg) === "player") target = arg;
        }
        damageNum = Math.max(damageNum, 0);
        if(hasBool) from = bool ? 'allFriends' : 'byself';
        let hujia = player.hujia || 0;
        if(target && (target.hasSkillTag("jueqing", false, player) || target.hasSkill("gangzhi"))){
            hujia = 0;
        }
        if(from === 'allFriends'){
            let aliveCount = 0;
            for(const o of game.players){
                if(!o.isIn()) continue;
                if(get.attitude(o, player) < 2 || get.attitude(player, o) < 2) continue;
                for(const card of o.getHasAllCards(true)){
                    if(o.canSaveCard(card, player)) aliveCount++;
                }
            }
            return player.hp + aliveCount + hujia - damageNum;
        }
        return player.hp + player.getCanSaveCards(true).length + hujia - damageNum;
    };
    /**
     * 判断玩家当前的生存状态是否安全。
     * @param  {...(number|string|boolean|Player)} args 
     * @example
     * game.me.getAliveBool(); - 参数为空时是综合判断！
     * game.me.getAliveBool(2,true); - 基于game.me.getAliveNum(2,true) > game.me.getDyingNum()的判断
     */
    getAliveBool(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return false;
        if(args.length === 0) {
            const enemies = game.players.filter(o => {
                if(!o.isIn()) return false;
                if(get.attitude(o, player) >= 2) return false;
                if(!o.inRange(player)) return false;
                return o.getHasAllCards(true).some(card => {
                    return get.tag(card, 'damage') && get.tag(card, 'damage') >= 1 && o.canUse(card, player);
                });
            });
            const setDamageNum = Math.max(enemies.length, 1);
            const canSaveCards = player.getCanSaveCards(true);
            let maxHp = 0;;
            const smaxHp = player.getSmaxHp();
            if(smaxHp && typeof smaxHp === 'number') {
                maxHp = smaxHp;
            } else {
                maxHp = player.maxHp;
            }
            const compareNum = maxHp > 8 ? player.getSmaxHpFraction(1/3,false) : player.getSmaxHpFraction(1/2,false);
            const gethujia = () => {
                let hujia = player.hujia || 0;
                if(enemies.length && enemies.some(o => o.hasSkillTag("jueqing", false, player) || o.hasSkill("gangzhi"))) {
                    hujia = 0;
                }
                return hujia;
            };
            if(player.hp + canSaveCards.length + gethujia() - setDamageNum >= compareNum) return true;
            let inPhase = false;//是否在自身的回合阶段内
            const result = extGet.phaseInfo();
            if(result.bool && result.player === player) inPhase = true;
            if(!inPhase) {
                let actAlive = player.getCanAliveCards(true).length;
                return player.hp + actAlive + gethujia() - setDamageNum >= compareNum;
            }
            return false;
        } else {
            let dyingNum = 0;
            const resultNum = player.getDyingNum();
            if(resultNum && typeof resultNum === 'number'){
                dyingNum = resultNum;
            }
            return player.getAliveNum(...args) > dyingNum;
        }
    };
    /**
     * 获取指定条件下可使用的，且有正收益的卡牌列表, 返回至多可使用次数张牌！
     * @param {...(string|boolean|Card[])} args - 布尔值是考虑使用距离限制的；false不考虑距离！
     * @returns {Card[]}
     * @description 
     * 1.默认玩家自身hes区域的实体卡牌！可自行传卡牌进行替换！
     * 
     * 2.诸葛连弩特殊处理（杀可以无限使用），不然至多返回可使用次数张杀。如果用完了，就算有杀也是返回空数组；
     * @example
     * game.me.getUseValueCards('sha')
     * game.me.getUseValueCards('雷杀')
     * game.me.getUseValueCards('damage',Array.from(ui.cardPile.childNodes))
     * game.me.getUseValueCards('fireDamage')
     * game.me.getUseValueCards('delay')
     * game.me.getUseValueCards(['damage','trick'],false) - 不考虑距离限制
     */
    getUseValueCards(...args) {
        const player = this.player;
        const getCards = [];
        if(get.itemtype(player) !== "player") return getCards;
        const target = new Set();
        let targetCards = player.getHasAllCards();
        let distance = true;
        for(const arg of args) {
            if(typeof arg === 'boolean') {
                distance = arg;
            } else if(typeof arg === 'string' || typeof arg === 'number') {
                    target.add(arg);
            } else if(Array.isArray(arg) && arg.length > 0) {
                const cards = [];
                for(const item of arg) {
                    if(typeof item === 'string' || typeof item === 'number') {
                        target.add(item)
                    } else if(get.itemtype(item) === 'card') {
                        if(!cards.includes(item)) cards.push(item);
                    }
                }
                if(cards.length) targetCards = cards;
            } else if(get.itemtype(arg) === 'card') {
                targetCards = [arg];
            }
        }
        const targetlist = [...target];
        if(!targetlist.length) return getCards;
        if(!targetCards || !Array.isArray(targetCards) || targetCards.length === 0) return getCards;
        const useBool = (card) => {
            const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
            if (mod2 !== "unchanged") return mod2;
            return true;
        };
        const hasZhugeCard = () => {
            const equipcard = player.getEquip(1);
            if (equipcard && get.name(equipcard, player) === "zhuge") return true;
            const zhugeCards = player.getHasAllCards().filter(card => {
                const key1 = get.name(card, player) && get.name(card, player) === "zhuge";
                const key2 = player.canUse(card, player) && player.canEquip(card,true);
                return key1 && key2;
            });
            return zhugeCards.length > 0;
        };//判断是否装备诸葛连弩，或有诸葛连弩且可以对自己使用
        const zhugeBool = hasZhugeCard();
        for(const card of targetCards) {
            if(!useBool(card)) continue;
            if(player.getUseValue(card, distance, false) <= 0) continue;
            const cardInfos = extGet.$yzlhCardoriginalInfo(card,player);
            if(!cardInfos || !Array.isArray(cardInfos) || !cardInfos.length) continue;
            if(targetlist.every(item => cardInfos.includes(item))) {
                let usable = player.getCardUsable(card);
                const isSha = get.name(card, player) === "sha" && zhugeBool;
                if (isSha) usable = Infinity;
                const inResult = getCards.filter(cardx => get.name(cardx, player) === get.name(card, player));
                if(inResult.length >= usable) continue;
                getCards.push(card);
            }
        }
        return getCards;
    };
    /**
     * 旧的函数，弃用但保留
     * @param {...(string|boolean|Card[])} args - 布尔值是考虑使用距离限制的；false不考虑距离！
     * @returns {Card[]}
     */
    getCardsValue(...args) {
        const player = this.player;
        const getCards = [];
        if(get.itemtype(player) !== "player") return getCards;
        return player.getUseValueCards(...args)
    };
    /**
     * 获取所有自保、所有生存、有使用价值(至多使用次数张)的卡牌。
     * 如果有卡牌闪，仅放进一张
     * @param  {...(Card|Card[]|boolean)} args  - 布尔值是考虑使用距离限制的；false不考虑距离！
     * @returns {Card[]}
     * @example
     * game.me.getPlayerUseValueCards()
     * game.me.getPlayerUseValueCards(Array.from(ui.cardPile.childNodes))
     */
    getPlayerUseValueCards(...args) {
        const player = this.player;
        const getCards = [];
        if(get.itemtype(player) !== "player") return getCards;
        let targetCards = player.getHasAllCards();
        let distance = true;
        for(const arg of args) {
            if(typeof arg === 'boolean') {
                distance = arg;
            } else if(get.itemtype(arg) === 'cards') {
                targetCards = arg;
            } else if(get.itemtype(arg) === 'card') {
                targetCards = [arg];
            }
        }
        if(!targetCards || !Array.isArray(targetCards) || targetCards.length === 0) return getCards;
        const useBool = (card) => {
            const mod2 = game.checkMod(card, player, "unchanged", "cardEnabled2", player);
            if (mod2 !== "unchanged") return mod2;
            return true;
        };
        const hasZhugeCard = () => {
            const equipcard = player.getEquip(1);
            if (equipcard && get.name(equipcard, player) === "zhuge") return true;
            const zhugeCards = player.getHasAllCards().filter(card => {
                const key1 = get.name(card, player) && get.name(card, player) === "zhuge";
                const key2 = player.canUse(card, player) && player.canEquip(card,true);
                return key1 && key2;
            });
            return zhugeCards.length > 0;
        };//判断是否装备诸葛连弩，或有诸葛连弩且可以对自己使用
        const zhugeBool = hasZhugeCard();
        let addshan = false;
        const addUseValue = [];
        const CanAliveNames = ["TAF_leishan", "TAF_huoshan", "TAF_bingshan", "caochuan"];
        for(const card of targetCards) {
            const bool = useBool(card);
            if(!bool) continue;
            const name = get.name(card, player);
            if(name === 'shan' && addshan) continue;
            if(name === 'shan') {
                getCards.push(card);
                addshan = true;
            } else if(player.canSaveCard(card, player)) {
                getCards.push(card);
            } else if(CanAliveNames.includes(name)) {
                getCards.push(card);
            } else if(player.getUseValue(card, distance, false) > 0) {
                let usable = player.getCardUsable(card);
                const isSha = get.name(card, player) === "sha" && zhugeBool;
                if (isSha) usable = Infinity;
                const inResult = addUseValue.filter(cardx => get.name(cardx, player) === get.name(card, player));
                if(inResult.length >= usable) continue;
                getCards.push(card);
                addUseValue.push(card);
            }
        }
        return getCards;
    };
    /**
     * 令一名角色变成你的队友或对手
     * @param {Player} target - 目标玩家
     */
    changeAttitude(target, attToFriend = true) {
        const player = this.player;
        if(!target || get.itemtype(target) !== "player") return false;
        if(player === target) return false;
        const checkGoon = () => {
            /**@type {Player[]} */
            const allplayers = game.players.filter(Boolean);
            const allIdentity = allplayers.filter((o) => o !== target).map(o => o.identity);
            if(allIdentity.length <= 1) return false;//除目标角色外，剩余身份类型不足两类，无法更改
            const mode = get.mode();
            if(mode === "guozhan") return false;//国战模式不支持
            if(mode === "identity") {//身份场的逻辑
                if(target.identity === "zhu") return false;//不能更改主公的态度值。
            }
            return true;
        };
        if(!checkGoon()) return false;
        let toReturn = false;
        game.broadcastAll(function(player, target, attToFriend) {
            if(attToFriend) {
                const identity = player.identity === "zhu" ? "zhong" : player.identity;
                target.side = player.side;
                target.identity = identity;
                target.boss = player;
                target.ai.modAttitudeFrom = function (from, to, att) {
                    //这里from是本人
                    if (to == from.boss) return 99;
                    if(to.side && from.boss.side) {
                        if(to.side == from.boss.side) return 3.5;
                        return att;
                    };
                    return att;
                };
                target.ai.modAttitudeTo = function (from, to, att) {
                    //这里to是本人
                    if (to.boss == from) return 99;
                    if(to.boss.side && from.side) {
                        if(to.boss.side == from.side) return 3.5;
                        return att;
                    }
                    return att;
                };
                toReturn = true;
            } else {
                let identity = undefined, side = undefined;
                const mode = get.mode();
                /**@type {Player[]} */
                const allPlayers = game.players.concat(game.dead);
                if(mode === "identity") {
                    if(player.identity === "zhu" || player.identity === "zhong" || player.identity === "mingzhong") {
                        const enemie = allPlayers.find(o => o.identity !== player.identity && o.identity !== 'nei');
                        if(enemie) {
                            identity = enemie.identity;
                            side = enemie.side;
                        }
                    } else {
                        const enemie = allPlayers.find(o => o.identity !== player.identity && o.identity !== 'nei' && o.identity !== 'zhu');
                        if(enemie) {
                            identity = enemie.identity;
                            side = enemie.side;
                        }
                    }
                } else {
                    const otherIdentity = allPlayers.filter((o) => o.identity !== player.identity);
                    let identityMap = {};
                    for(const p of otherIdentity) {
                        const id = p.identity;
                        if(!identityMap[id]) identityMap[id] = 0;
                        identityMap[id]++;
                    }
                    let maxCount = Math.max(...Object.values(identityMap));
                    let mostPopulousIdentities = [];
                    for(const [identity, count] of Object.entries(identityMap)) {
                        if(count === maxCount) {
                            mostPopulousIdentities.push(identity);
                        }
                    }
                    if(mostPopulousIdentities.length > 0) {
                        identity = mostPopulousIdentities.randomGet();
                        const enemie = allPlayers.find(o => o.identity === identity);
                        if(enemie) {
                            side = enemie.side;
                        }
                    }
                }
                if(identity !== undefined) {
                    target.side = side;
                    target.identity = identity;
                    target.setIdentity(identity, 'red');
                    target.setEnemie = player;
                    target.ai.modAttitudeFrom = function (from, to, att) {
                        //这里from是本人
                        if (to == from.setEnemie) return -99;
                        if(to.side && from.setEnemie.side) {
                            if(to.side == from.setEnemie.side) return -3.5;
                            return att;
                        }
                        return att;
                    };
                    target.ai.modAttitudeTo = function (from, to, att) {
                        //这里to是本人
                        if (to.setEnemie == from) return -99;
                        if(to.setEnemie.side && from.side) {
                            if(to.setEnemie.side == from.side) return -3.5;
                            return att;
                        }
                        return att;
                    };
                    toReturn = true;
                }
            }
        },player, target, attToFriend);
        return toReturn;
    };
    /**
     * 弃用但保留：获取玩家的所有收益技能列表
     * @returns {string[]}
     */
    getEffectSkills(){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        return player.countSkills('effect');
    };
    /**
     * 获取当前游戏阶段的信息
     * @param {GameEvent | undefined} event - 可选的GameEvent对象，如果不提供则使用_status.event
     * @returns {{
     *  bool: boolean;
     *  event: GameEvent;
     *  name: string;
     *  currentPhase: string;
     *  index: number;
     *  phaseIndex: number;
     *  phaseList: string[];
     *  newPhaseList: string[];
     *  phaseList_ol: string[];
     *  player: Player;
     * }} - 游戏阶段信息对象
     * @example
     * const phaseInfo = game.me.getPhaseInfo();
     */
    getPhaseInfo(event){
        return extGet.phaseInfo(event);
    };
    /**
     * 获取当前游戏阶段的各项属性信息：当前阶段的玩家、事件、阶段列表、当前阶段在阶段列表的索引位置
     * @param {'bool' | 'event' | 'name' | 'currentPhase' | 'index' | 'phaseIndex' | 'phaseList' | 'list' | 'phaseList_ol' | 'list_ol' | 'player' | undefined} arg 
     * @example
     * const info = game.me.getNowPhaseInfo();
     * const bool = game.me.getNowPhaseInfo('bool');
     * const event = game.me.getNowPhaseInfo('event');
     * const name = game.me.getNowPhaseInfo('name') || game.me.getNowPhaseInfo('currentPhase');
     * const index = game.me.getNowPhaseInfo('index') || game.me.getNowPhaseInfo('phaseIndex');
     * const phaseList = game.me.getNowPhaseInfo('phaseList') || game.me.getNowPhaseInfo('list');
     * const phaseList_ol = game.me.getNowPhaseInfo('phaseList_ol') || game.me.getNowPhaseInfo('list_ol');
     * const player = game.me.getNowPhaseInfo('player');
     */
    getNowPhaseInfo(arg){
        return extGet.nowPhaseInfo(arg);
    };
    /**
     * 获取除当前阶段外，剩余的其他所有还未执行的阶段
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example 
     * const RemainingList = game.me.getRemainingPhase();
     */
    getRemainingPhase(isStandard = true){
        return extGet.remainingPhase(isStandard);
    };
    /**
     * 获取除当前阶段外，已经执行完的所有阶段
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example
     * const passedList = game.me.getPassedPhase();
     */
    getPassedPhase(isStandard = true){
        return extGet.passedPhase(isStandard);
    };
    /**
     * 获取当前阶段的名称，如果有
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example
     * const phaseName = game.me.getNowPhase();
     */
    getNowPhase(isStandard = true){
        return extGet.nowPhase(isStandard);
    };
    /**
     * 检查除当前阶段外，剩余阶段中是否包含某个还未执行的阶段
     * @param {string} findPhase 
     * @returns {boolean}
     * @example
     * const hasPhase = game.me.checkHasPhase('phaseDiscard') || game.me.checkHasPhase('弃牌阶段') || game.me.checkHasPhase('弃牌');
     * const hasPhase = game.me.checkHasPhase('phaseJudge') || game.me.checkHasPhase('判定阶段') || game.me.checkHasPhase('判定');
     */
    checkHasPhase(findPhase){
        return extGet.hasPhase(findPhase);
    };
};
CacheContext.inject(yzlhAI.prototype, [
    "getCanSaveCards", "getCanAliveCards",
    "getJudgeCards", "getbadJudgeCards", "getbadJudges",
    "yzlhIsValueCard","yzlhSortCards", "yzlhAIchooseCards",
    "getTargetIsFriend", "getTargetIsEnemy",
    "sortPlayers",
    "getAliveNum", "getAliveBool",

]);
let extAI = new yzlhAI();
extFunction.bindClassToPrototype(yzlhAI, lib.element.Player.prototype, 'player');
export {
    yzlhAI,
    extAI,
};