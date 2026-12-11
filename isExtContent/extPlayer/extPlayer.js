import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extSkin} from "../main.js";
const {
    sznJLGet, 
    sznJLWeaponsInfo, 
    sznJLArmorsInfo, 
    sznJLGiftsInfo, 
    sznJL武器牌, 
    sznJL防具牌, 
    sznJL宝物牌 
} = extLib.sznJLCardsBasic;
const { setColor } = extFunction;//银竹离火部分函数
class yzlhPlayer {
    /**
     * @type {typeof lib.element.Player.prototype}
     */
    player;
    constructor() {
        if (this.player) {
            Object.setPrototypeOf(this, this.player);
        }
    };
    extPlayerBasicPath() {
        return lib.init.getCurrentFileLocation(import.meta.url);
    };
    //-----------------------------分界线：以下是本扩展技能相关的设定--------------------//
    addTAFextArgs() {
        const player = this.player;
        if(get.itemtype(player) !== "player") return false;
        game.broadcastAll(function(player) {
            if(!player.disSkillsMap) player.disSkillsMap = {};
            if(!player._extSkillBlockers) player._extSkillBlockers = [];//此列表允许通过skillBlocker
        }, player);
        return true;
    };
    /**
     * 获取玩家武将牌上的技能列表
     * @param {string | null | undefined | boolean} type - 检查谋个技能是否含有特定标签或者是否属于特定分类
     * @returns {string[]} - 返回玩家武将牌上拥有该类型的技能列表；//必须是玩家的技能，必须有完整技能文本。
     * @description 获取玩家技能列表，必须是有翻译的、且不是将灵技
     * @example
     * //获取玩家当前武将牌上的技能
     * game.me.countSkills();
     * 
     * //获取玩家的锁定技
     * game.me.countSkills('锁定技');
     * game.me.countSkills('locked');
     * 
     * //获取玩家的非锁定技
     * game.me.countSkills('unlocked');
     * game.me.countSkills('非锁定技');
     * 
     * //获取玩家的转换技
     * game.me.countSkills('zhuanhuanji');
     * game.me.countSkills('转换技');
     * 
     * //获取玩家的非转换技
     * game.me.countSkills('unzhuanhuanji');
     * game.me.countSkills('非转换技');
     * 
     * //获取玩家的含有标签的技能
     * game.me.countSkills('type');
     * game.me.countSkills('标签');
     * 
     * //获取玩家技能中，技能描述含有数字的技能。
     * game.me.countSkills('number');
     * game.me.countSkills('数字');
     * 
     * //获取玩家技能中，转化类技能，视为技？比如可将一张谋些牌当作某张牌使用或打出
     * game.me.countSkills('viewAs');
     * game.me.countSkills('转化类');
     * 
     * //获取玩家技能中，含有ai收益函数的技能
     * game.me.countSkills('effect');
     * game.me.countSkills('收益');
     * 
     * game.me.countSkills('宗族技');
     * game.me.countSkills('clanSkill');
     * 
     * //获取玩家的领域技
     * game.me.countSkills('sznLingyuSkill');
     * game.me.countSkills('领域技');
     * 
     */
    countSkills(type = 'all', translation = false) {
        const player = this.player;
        let result = [];
        const bool = Boolean(player.addTAFextArgs());
        if(!bool) return result;
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null, false, false));
        const getExpandSkills = allSkills.filter(skill => {
            const skillInfo = get.info(skill);
            if(!skillInfo || skillInfo.nopop) return false;
            const sourceSkill = get.sourceSkillFor(skill);
            const name = get.translation(sourceSkill,"skill");
            const info = get.skillInfoTranslation(sourceSkill, player);//包含动态翻译。
            if(!name || typeof name !== 'string' || name.length === 0) return false;
            if(!info || typeof info !== 'string' || info.length === 0) return false;
            const categories = get.skillCategoriesOf(sourceSkill,player);
            return !categories.includes("将灵技");
        });
        if(!getExpandSkills.length) return result;
        const getTypeSkills = getExpandSkills.filter(skill => extGame.checkSkillHasType(skill, type, player));
        const toReturn = getTypeSkills.map(skill => get.sourceSkillFor(skill)).filter(i => typeof i === 'string' && i.length && allSkills.includes(i));
        result = [...new Set(toReturn)]
        return translation ? result.map(skill => get.translation(skill,"skill")) : result;
    };
    /**
     * 获取玩家拥有的封印类技能列表。
     * @returns {string[]} 返回玩家当前拥有的skillBlocker类型的技能列表。
     */
    getSkillBlockers(arg2 = null, arg3 = false, arg4 = false) {
        const player = this.player;
        const bool = Boolean(player.addTAFextArgs());
        if(!bool) return [];
        /**@type {string []} */
        const pSkills = player.getSkills(arg2, arg3, arg4);
        const SkillBlockers = pSkills.filter(item => {
            const info = get.info(item);
            if(info && info.skillBlocker) return typeof info.skillBlocker === 'function';
            return false;
        });
        return [...new Set(SkillBlockers)];
    };
    /**
     * 获取玩家当前因封印类失效的技能列表。
     * @returns {string[]} - 返回玩家当前失效的技能列表
     */
    getDisSkills(arg2 = null, arg3 = false, arg4 = false) {
        const player = this.player;
        const getDisSkills = [];
        const bool = Boolean(player.addTAFextArgs());
        if(!bool) return getDisSkills;
        /**@type {string[]}*/
        const SkillBlockers = player.getSkillBlockers(arg2,arg3,arg4);
        for (const item of SkillBlockers) {
            const skillBlocker = get.info(item).skillBlocker;
            const dislist = player.getSkills(arg2,arg3,arg4).filter(skill => {
                return skillBlocker(skill, player);
            });
            getDisSkills.push(...dislist);
        }
        return [...new Set(getDisSkills)];
    };
    /**
     * 移除所有封印类BUFF，并清空对SkillBlockers的监听。
     * @returns {{skills: string[], blockers: string[]}} - 返回一个对象，包含两个属性：
     *   - skills: 被封印的技能列表。
     *   - blockers: 被移除的封印BUFF列表。
     */
    removeSkillBlockers(arg2 = null, arg3 = false, arg4 = false) {
        const player = this.player;
        const result = { skills:[], blockers:[] };
        const bool = Boolean(player.addTAFextArgs());
        if(!bool) return result;
        result.skills = player.getDisSkills(arg2,arg3,arg4);
        result.blockers = player.getSkillBlockers(arg2,arg3,arg4);
        const end = player.playerid || 'disSkill_ThunderAndFire';
        const newskillname = "player_when_" + end;
        if(get.info(newskillname)) {
            player.removeSkill(newskillname);
        }
        if(result.blockers.length > 0) {
            player._extSkillBlockers = [];//此列表允许通过skillBlocker
            player.removeSkill(result.blockers);
        }
        if(result.skills.length > 0) {
            const fanyis = result.skills.map(skill => get.translation(skill)).join('丨');
            const prompt = setColor('「' + fanyis + '」');
            game.log(player, '的技能', prompt, '已解除禁用。');
        }
        return result;
    };
    /** @returns {string[]}*/
    changeExtSkillBlockers(arg2 = null, arg3 = false, arg4 = false){
        const player = this.player;
        const bool = Boolean(player.addTAFextArgs());
        if(!bool) return [];
        /**@type {string[]} */
        const extSkillBlockers = player._extSkillBlockers;//此列表允许通过skillBlocker
        if(extSkillBlockers.length === 0) return [];
        /**@type {string[]} */
        const SkillBlockers = player.getSkillBlockers(arg2,arg3,arg4);
        if(SkillBlockers.length === 0) {
            player._extSkillBlockers = [];
        } else {
            for (const item of SkillBlockers) {
                const skillBlocker = get.info(item).skillBlocker;
                const dislist = player.getSkills(arg2,arg3,arg4).filter(skill => {
                    return skillBlocker(skill, player);
                });
                if(dislist.length === 0) {
                    if(item === "_disSkill_ThunderAndFire") {
                        const end = player.playerid || 'disSkill_ThunderAndFire';
                        const newskillname = "player_when_" + end;
                        if(get.info(newskillname)) {
                            player.removeSkill(newskillname);
                        }
                    }
                    player.removeSkill(item);
                }
            }
            if(player.getSkillBlockers(arg2,arg3,arg4).length === 0) {
                player._extSkillBlockers = [];
            }
        }
        return player._extSkillBlockers;
    };
    /**
     * 本扩展禁用某位玩家的技能至什么时候结束，以本体skillBlocker的形式实现，因为这样也方便，省的过AI了哈哈
     * @param {string|string[]} skills - 要禁用的技能id
     * @param {} when
     * @example
     * game.me.tempDisSkills('clanhuanjia')
     */
    tempDisSkills(skills, when = { global: 'phaseAfter' }, arg2 = null, arg3 = false, arg4 = false){
        const player = this.player;
        const result = [];
        const bool = Boolean(player.addTAFextArgs());
        if(!bool || !skills) return result;
        /**@type {string []} */
        const pSkills = player.getSkills(arg2, arg3, arg4);
        const getDisSkills = (skills) => {
            /**@type {string []} */
            const newSkills = [];
            if(!skills) return newSkills;
            if(typeof skills == 'string' && pSkills.includes(skills)) {
                newSkills.push(skills);
            } else if(Array.isArray(skills)) {
                const getskills = skills.filter(s => typeof s == 'string' && pSkills.includes(s));
                newSkills.push(...getskills);
            }
            return [...new Set(newSkills)];
        };
        const disSkills = getDisSkills(skills);
        if(disSkills.length === 0) return result;
        const getWhen = (when) => {
            const newWhen = { global: [], player: [], target: [], source: [] };
            const getArgs = (args) => {
                const result = [];
                if(!args) return result;
                if(typeof args == 'string') {
                    result.push(args);
                } else if(Array.isArray(args)) {
                    const getargs = args.filter(s => typeof s == 'string');
                    result.push(...getargs);
                }
                return [...new Set(result)];
            };
            if(!when) {
                newWhen.global.push('phaseAfter');
            } else if(typeof when == 'string') {
                newWhen.global.push(when);
            } else if(Array.isArray(when)) {
                const getwhen = when.filter(s => typeof s == 'string');
                newWhen.global.push(...new Set(getwhen));
            } else if(typeof when == 'object') {
                for(const key in when) {
                    if(!when.hasOwnProperty(key)) continue;
                    if(!newWhen[key]) continue;
                    const args = when[key];
                    const result = getArgs(args);
                    newWhen[key].push(...result);
                }
            }
            return newWhen;
        };
        const newWhen = getWhen(when);
        const disSkillsMap = player.disSkillsMap;
        const isSameWhenConfig = (obj1, obj2) => {
            if (!obj1 && !obj2) return true;
            if (!obj1 || !obj2) return false;
            const keys = ['global', 'player', 'target', 'source'];
            for (const key of keys) {
                const arr1 = obj1[key] || [];
                const arr2 = obj2[key] || [];
                if (arr1.length !== arr2.length) return false;
                const sortedArr1 = [...arr1].sort();
                const sortedArr2 = [...arr2].sort();
                for (let i = 0; i < sortedArr1.length; i++) {
                    if (sortedArr1[i] !== sortedArr2[i]) return false;
                }
            }
            return true;
        };
        for(const skill of disSkills) {
            if(!disSkillsMap[skill]) {
                player.disSkillsMap[skill] = newWhen;
                result.push(skill);
            } else {
                const oldWhen = disSkillsMap[skill];
                if(isSameWhenConfig(oldWhen, newWhen)) continue;
                disSkillsMap[skill] = newWhen;
                result.push(skill);
            }
        }
        if(!result.length) return result;
        game.broadcastAll(async (player2, result2, newWhen2, argx2, argx3, argx4) => {
            const end = player2.playerid || 'disSkill_ThunderAndFire';
            const newskillname = "player_when_" + end;
            if (!lib.skill[newskillname]) lib.skill[newskillname] = {};
            lib.skill[newskillname] = {
                trigger: newWhen2,
                charlotte: true,
                popup: false,
                silent: true,
                forced: true,
                /**@param {GameEvent} event @param {Player} player @param {string} name */
                filter(event, player, name){ 
                    const disSkillsMap = player.disSkillsMap;
                    if(!disSkillsMap || typeof disSkillsMap !== 'object') return false;
                    return Object.keys(disSkillsMap).length > 0;
                },
                /**@param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
                async content(event, trigger, player) {
                    const name = event.triggername;
                    const getNames = (extTrigger) => {
                        const names = [];
                        for(const key in extTrigger) {
                            const value = extTrigger[key];
                            if(value && Array.isArray(value)) {
                                names.push(...value);
                            }
                        }
                        return [... new Set(names) ];
                    };
                    const clearSkills = [];
                    const disSkillsMap = player.disSkillsMap;
                    for(const skill in disSkillsMap) {
                        if(!disSkillsMap.hasOwnProperty(skill)) continue;
                        const extTrigger = disSkillsMap[skill];
                        if(!extTrigger || typeof extTrigger !== 'object') continue;
                        const names = getNames(extTrigger);
                        if(!names.length) continue;
                        if(names.includes(name)) {
                            delete player.disSkillsMap[skill];
                            if(player.hasSkill(skill, argx2, argx3, argx4)) {
                                clearSkills.push(skill);
                            }
                        }
                    };
                    const clearSkills_log = clearSkills.filter(skill => {
                        return !player._extSkillBlockers.includes(skill) && !player.getDisSkills(argx2, argx3, argx4).includes(skill);
                    });
                    if (clearSkills_log.length > 0) {
                        const fanyis = clearSkills_log.map(skill => get.translation(skill)).join('丨');
                        const prompt = setColor('「' + fanyis + '」');
                        game.log(player, '的技能', prompt, '已解除禁用。');
                    }
                    if(Object.keys(player.disSkillsMap).length == 0) {
                        await player.removeSkill('_disSkill_ThunderAndFire');
                        await player.removeSkill(newskillname);
                    }
                },
                "_priority": -1314,
            };
            await player2.removeSkill(newskillname);
            await player2.addSkill(newskillname);
            await player2.addSkill("_disSkill_ThunderAndFire");
            const fanyis = result2.map(skill => get.translation(skill)).join('丨');
            const prompt = setColor('「' + fanyis + '」');
            game.log(player2, '的技能', prompt, '暂时已被禁用。');
        }, player, result, newWhen, arg2, arg3, arg4);
        return result;
    };
    /**
     * 玩家手动解除【因 skillBlocker 类型的技能】而被失效的技能中的某些技能。
     * 
     * @param {string|string[]} skills - 要解除禁用的技能 id，可以是单个技能名或技能名数组。
     * @returns {string[]} 返回被成功解除禁用的技能列表。
     * @example
     * game.me.next.tempDisSkills(['TAFjuejing'])
     */
    removeDisSkills(skills, arg2 = null, arg3 = false, arg4 = false){
        const player = this.player;
        const result = [];
        const bool = Boolean(player.addTAFextArgs());
        if(!bool || !skills) return result;
        /** @type {string[]} */
        const getDisSkills = player.getDisSkills(arg2,arg3,arg4);
        if(!getDisSkills.length) return result;
        const getOpenSkills = (skills) => {
            /**@type {string []} */
            const newSkills = [];
            if(!skills) return newSkills;
            if(typeof skills == 'string' && getDisSkills.includes(skills)) {
                newSkills.push(skills);
            } else if(Array.isArray(skills)) {
                const getskills = skills.filter(s => typeof s == 'string' && getDisSkills.includes(s));
                newSkills.push(...getskills);
            }
            return [...new Set(newSkills)];
        };
        const openSkills = getOpenSkills(skills);
        if(!openSkills.length) return result;
        /**@type {string[]} */
        const extSkillBlockers = player._extSkillBlockers;//此列表允许通过skillBlocker
        const newlist = [...new Set([...openSkills, ...extSkillBlockers])];
        player._extSkillBlockers = newlist;
        const fanyis = openSkills.map(skill => get.translation(skill)).join('丨');
        const prompt = setColor('「' + fanyis + '」');
        game.log(player, '的技能', prompt, '已解除禁用。');
        player.changeExtSkillBlockers(arg2,arg3,arg4);
        return openSkills;
    };
    /**
     * 本扩展技能台词播报设置
     * @param { string } str
     */
    chatVoices_taf(str) {
        const player = this.player;
        if(get.itemtype(player) !== "player") return;
        player.say(str);
        game.broadcast(function(id, str2) {
            if (lib.playerOL[id]) {
                lib.playerOL[id].say(str2);
            } else if (game.connectPlayers) {
                for (var i = 0; i < game.connectPlayers.length; i++) {
                    if (game.connectPlayers[i].playerid == id) {
                        game.connectPlayers[i].say(str2);
                        return;
                    }
                }
            }
        },player.playerid, str);
    };
    /**
     * 给一些牌加上Gaintag，并令这些牌对拥有特定技能且未失效的玩家可见。
     * //旧函数已废除 请勿删除有套壳使用的地方
     * @param { Card | Card[] } cards
     * @param { string } skill - 触发的技能，也是tag的id
     * @param { boolean } storage - 是否存储到卡牌的storage属性中，默认为false
     */
    addGainShownTag(cards, skill, storage = false) {
        const player = this.player;
        if(get.itemtype(player) !== "player") return;
        if(get.itemtype(cards) == "card") cards = [cards];
        const skillInfo = get.info(skill);
        if(!skillInfo || typeof skillInfo !== 'object' || Object.keys(skillInfo).length === 0) return;
        game.broadcastAll(function(player2, cards2, skill2, storage2, _status2) {
            if(!_status2._ThunderAndFire_shownCard) _status2._ThunderAndFire_shownCard = { tag: {}, storage: {} };
            if(!storage2) {
                const newTag = skill + "_tag";
                const fanyi = lib.translate[newTag];
                const addTag = (fanyi && typeof fanyi ==='string') ? newTag : skill;
                if(!_status2._ThunderAndFire_shownCard.tag[skill]) _status2._ThunderAndFire_shownCard.tag[skill] = [];
                if(!_status2._ThunderAndFire_shownCard.tag[skill].includes(addTag)) {
                    _status2._ThunderAndFire_shownCard.tag[skill].push(addTag);
                }
                player2.addGaintag(cards2, addTag);
            } else {
                const newStorage = skill + "_tag";
                const fanyi = lib.translate[newStorage];
                const addStorage = (fanyi && typeof fanyi ==='string') ? newStorage : skill;
                if(!_status2._ThunderAndFire_shownCard.storage[skill]) _status2._ThunderAndFire_shownCard.storage[skill] = [];
                if(!_status2._ThunderAndFire_shownCard.storage[skill].includes(addStorage)) {
                    _status2._ThunderAndFire_shownCard.storage[skill].push(addStorage);
                }
                for(const card of cards2) {
                    if(!card.storage[addStorage]) card.storage[addStorage] = true;
                    card.storage[addStorage] = true;
                }
            }
        },player, cards, skill, storage, _status);
    };
    //-----------------------------分界线：以下是本扩展获得卡牌的集合--------------------//
    /**
     * 获取指定区域（牌堆或玩家区域）的卡牌列表；本体拷贝卡牌除外(仅限玩家区域内)。
     * 正序：先牌堆、后场上
     *   - 若为牌堆：先牌堆(自上而下)，后弃牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'顺序，按照玩家座次为基准，正序依次获取 h e j s x 的卡牌。
     * 
     * 逆序：先场上、后牌堆
     *   - 若为牌堆：先弃牌堆(自上而下)，后牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'逆序，按照玩家座次为基准，逆序依次获取 x s j e h 的卡牌。
     * @param {...(string|string[]|Object|boolean|number|Player|((card: Card, player?: Player) => boolean))} args - 可变参数，混合传入以下类型的值：
     * @returns {Card[]} 返回符合条件的卡牌数组。
     * @example
     * //正序：获取所有牌堆的卡牌 - 默认 - 先牌堆(自上而下)，后弃牌堆(自下而上)；
     * game.me.getCardsform();
     * //逆序：获取所有牌堆的卡牌 - 先弃牌堆(自上而下)，后牌堆(自下而上)；
     * game.me.getCardsform(false, true);// 显式传入 isRandom=false, isReverse=true
     * //随机：获取所有牌堆的卡牌
     * game.me.getCardsform(true);
     * 
     * //正序：获取所有在场玩家(座次正序)： [...装备区的卡牌, ...判定区的卡牌]
     * game.me.getCardsform('ej');  
     * //逆序：获取所有在场玩家(座次逆序)： [...判定区的卡牌(逆序), ...判定区的卡牌(逆序)]
     * game.me.getCardsform('ej', false, true);// 显式传入 isRandom=false, isReverse=true
     * //随机：获取所有在场玩家所以装备区或判定区的卡牌。
     * game.me.getCardsform('ej', true);  
     * 
     * //正序：获取所有在场玩家(座次正序)：手牌中的所有卡牌杀 - 需要显示传入 一名玩家，否则过滤函数中的第二个传参player为false
     * game.me.getCardsform('h', (card,player) => { return get.name(card,player) === 'sha'});
     */
    getCardsform(){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const args = Array.from(arguments);
        const remainArgs = args.filter(arg => !((typeof arg === 'object' && arg !== null && get.itemtype(arg) === 'player')));
        if(!remainArgs.includes(player)) remainArgs.push(player);
        return extGet.cardsForm(...remainArgs);
    };
    /**
     * 保留
     * @example
     * game.me.getCardsform_new('h', (card,player) => { return get.name(card,player) === 'sha'});
     */
    getCardsform_new(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        return player.getCardsform(...args);
    };
    /**
     * 根据指定条件获取卡牌 - 不以任何玩家视角过滤卡牌
     * @param {...(string|string[]|Object|boolean|number|Player|((card: Card, player: false) => boolean))} args
     * @example
     *  - 1.原分支指定条件获取卡牌方式如下
     * 
     * //正序：从所有牌堆，获取至多七张，符合指定条件的卡牌(如果有！！！！) - 默认 - 先牌堆(自上而下)，后弃牌堆(自下而上)；
     * await game.me.specifyCards('♠︎', ...[7,'draw2']); - 获取黑桃牌
     * await game.me.specifyCards(['club', '酒'], ...[7]); - 获取梅花酒
     * await game.me.specifyCards({ tag:'fireDamage', color:'red' }, ...[7]); - 获取红色的火属性伤害牌
     * await game.me.specifyCards({ any1:[8,'basic','black'], any2: 'sha' }, ...[7]); - 获取黑色、点数8、基本牌、牌名杀
     * await game.me.specifyCards(['damage','最大'], ...[7]); - 获取伤害牌中点数最大的牌。
     * 
     * //逆序：从牌堆，随机获取至多七张，符合指定条件的卡牌(如果有！！！！) - 先弃牌堆(自上而下)，后牌堆(自下而上)；
     * //需要：显示传入 isRandom=false, isReverse=true 第二个布尔值代表是否要逆序获取
     * await game.me.specifyCards(8, ...[7, false, true,'cardPile']); - 获取点数为8的牌
     * await game.me.specifyCards('Q', ...[7, false, true,'cardPile']); - 获取点数为12的牌
     * await game.me.specifyCards('二', ...[7, false, true,'cardPile']); - 获取点数为2的牌
     * await game.me.specifyCards('火杀', ...[7, false, true,'cardPile']); - 获取牌名为火杀的牌
     * //从场上随机获得一张点数最大的牌
     * await game.me.specifyCards('max', ...[true,'ej']); - 默认至多一张
     * 
     *  - 1.新增分支指定条件获取卡牌方式如下
     * 正序：从所有牌堆，获取至多八张，**不同且**不同的牌。
     * await game.me.specifyCards('name||subtype', ...[8]);  - 牌名不同且副类别不同：先找后者，再找前者，直到满足需求数量，十周年文鸯清剿的逻辑！
     * await game.me.specifyCards('name&&subtype', ...[8]); - 牌名不同且副类别不同：均不同均不同！！！！凸(艹皿艹 )
     * await game.me.specifyCards('number||suit', ...[8]);  - 点数不同且花色不同
     * await game.me.specifyCards('suit||number', ...[8]);  - 花色不同且点数不同 - 十周年文鸯的逻辑这样换个位置就能获得8张牌
     * await game.me.specifyCards('number&&suit', ...[8]);  - 点数不同且花色不同 - 最多获得四张！
     * 
     * 随机：从所有牌堆，获取至多八张，**不同且**不同的牌。
     * await game.me.specifyCards('nameNum&&tag', ...[8,true]); - 牌名字数不同且卡牌tag标签不同
     * await game.me.specifyCards('nature', ...[8,true]); - 卡牌具有属性！属性不同
     * await game.me.specifyCards('name', ...[8,true]); - 卡牌名字不同
     * await game.me.specifyCards('color', ...[8,true]); - 卡牌颜色不同
     */
    async specifyCards(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        let remainArgs = args.filter(arg => !((typeof arg === 'object' && arg !== null && get.itemtype(arg) === 'player')));
        let isGain2 = true;
        if(remainArgs.some(arg => typeof arg === 'string' && arg === 'draw2')) {
            isGain2 = false;
            remainArgs = args.filter(arg => arg !== 'draw2');
        }
        const cards = extGet.specifyCards(...remainArgs);
        if(cards && cards.length) {
            const beforeCards = player.getCards('h');
            const type = isGain2 ? 'gain2' : 'draw2'
            await player.gain(cards,type);//竟然没有事件结果 - 2026年6月20日
            const AfterCards = player.getCards('h');
            return AfterCards.filter(card => !beforeCards.includes(card));
        }
        return cards;
    };
    /**
     * 根据指定条件获取卡牌 - 以玩家视角过滤卡牌
     * @param {...(string|string[]|Object|boolean|number|Player|((card: Card, player?: Player) => boolean))} args
     * await game.me.specifyCards2('heart', ...[7]); - 获取红桃牌
     */
    async specifyCards2(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        let remainArgs = args.filter(arg => !((typeof arg === 'object' && arg !== null && get.itemtype(arg) === 'player')));
        let isGain2 = true;
        if(remainArgs.some(arg => typeof arg === 'string' && arg === 'draw2')) {
            isGain2 = false;
            remainArgs = args.filter(arg => arg !== 'draw2');
        }
        if(!remainArgs.includes(player)) remainArgs.push(player);
        const cards =  extGet.specifyCards(...remainArgs);
        if(cards && cards.length) {
            const beforeCards = player.getCards('h');
            const type = isGain2 ? 'gain2' : 'draw2'
            await player.gain(cards,type);//竟然没有事件结果 - 2026年6月20日
            const AfterCards = player.getCards('h');
            return AfterCards.filter(card => !beforeCards.includes(card));
        }
        return cards;
    };
    /**
     * 仅仅获取的是卡牌列表，并没有下文 - 保留
     * @example
     */
    specifyCards_new(){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const args = Array.from(arguments);
        const remainArgs = args.filter(arg => !((typeof arg === 'object' && arg !== null && get.itemtype(arg) === 'player')));
        return extGet.specifyCards(...remainArgs);
    };
    // -------以下函数是技能里面用到的，但我准备弃用的函数。懒得一个个改技能了。
    // -------因为specifyCards函数可以代替所有！
    /**
     * 随机获取X张牌(弃用)
     * @example
     * await game.me.gainCardsRandom(2);
     */
    async gainCardsRandom(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        let drawNum = 0;
        const numbers = args.filter(arg => typeof arg === 'number');
        if(!numbers.length) return [];
        drawNum = Math.max(0,numbers[0]);
        if(drawNum === 0) return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        const cards = extGet.cardsForm(...args);
        if(cards && cards.length) {
            const beforeCards = player.getCards('h');
            await player.gain(cards,'gain2');
            const AfterCards = player.getCards('h');
            return AfterCards.filter(card => !beforeCards.includes(card));
        }
        return cards;
    };
    /**
     * 随机获取X张不同花色的牌(弃用)
     * @example
     * await game.me.gainCardsSuits(4);
     */
    async gainCardsSuits(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        return await player.specifyCards('suit', ...args);
    };
    /**
     * 随机获取X张点数不同的牌的牌(弃用)
     * @example
     * await game.me.gainCardsNumbers(4);
     */
    async gainCardsNumbers(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        return await player.specifyCards('number', ...args);
    };
    /**
     * 随机获取X张花色不同且点数不同的牌(弃用)
     * @example
     * await game.me.gainCardsSuitsAndNumbers(8);
     */
    async gainCardsSuitsAndNumbers(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        return await player.specifyCards('suit&&number', ...args);
    };
    /**
     * 随机获取X张点数不同且牌名不同的牌(弃用)
     * @example
     * await game.me.gainCardsNumbersAndNames(8);
     */
    async gainCardsNumbersAndNames(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        return await player.specifyCards('number&&name', ...args);
    };
    /**
     * 随机获取X张牌名不同且副类别不同的牌(弃用)
     * @example
     * await game.me.gainNames_Subtypes(8);
     */
    async gainNames_Subtypes(...args){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        const bools = args.filter(arg => typeof arg === 'boolean');
        if(!bools.length) args.push(true);
        return await player.specifyCards('name||subtype', ...args);
    };
    //---分界线
    /**
     * 将卡牌添加到当前玩家的手牌区域 - 不触发卡牌移动事件
     * 仅用于特殊情况，中途修改卡牌效果的情况下使用
     * @param {Card[] | Card} cards 
     * @param {Player} player 
     * @example 
     * game.me.appendChildCards(game.me.next.getCards('h'));
     */
    async appendChildCards(cards){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [];
        return extGame.appendChildCards(cards, player);
    };
    /**
     * 调整玩家指定区域的卡牌数量至目标数量
     * @param {...(string | number | boolean)} args 
     * @example
     * await game.me.changeCardsTo(4); - 默认手牌区 'h'
     * await game.me.changeCardsTo(8,'he');
     * await game.me.changeCardsTo(8,'he').set('ai', (card, player,cards) => {});
     * //AI默认按照价值从升序排序，如果是弃置类型，则弃置价值最低的牌
     * //1.若设置ai，历遍所有可弃置卡牌，当返回ture时，该卡牌加入弃置列表，若达到弃置数量直接跳出循环，
     * //2.若设置ai，1筛选后，弃置列表仍不满足弃置的数量，则从剩下的卡牌中按照默认逻辑，添加至弃置列表，直到满足弃置数量。；
     */
    changeCardsTo(...args){
        const player = this.player;
        let next = game.createEvent("changeCardsTo");
        next.player = player;
        next.position = 'h';
        next.num = 0;
        next.cards = [];
        next.FieldMap = {
            'h': '手牌区',
            'e': '装备区',
            'j': '判定区',
            's': '特殊区',
            'x': '扩展区',
        };
        let hasFake = false;
        const Fields = Object.keys(next.FieldMap);
        for(const arg of args) {
            if(typeof arg === 'number') {
                next.num = arg;
            } else if (typeof arg ==='string') {
                const newStr = new Set();
                for(const field of Fields) {
                    if(newStr.has(field)) continue;
                    if(arg.includes(field)) newStr.add(field);
                }
                if(newStr.size) {
                    next.position = [...newStr].join('');
                }
            } else if (typeof arg ==='boolean') {
                hasFake = arg;
            }
        }
        next.cards = player.getCards(next.position, (card) => {
            if(hasFake) return true;
            return !card.isFake && !card._cardid;
        });
        next.setContent('changeCardsTo');
        next._args = [next.position, next.num];
        return next;
    };
    /**
     * 调整玩家指定区域的卡牌数量至目标数量(孙悟空) - 调整方式为随机调整
     * @param {...(number|number|string)} args 
     * @example
     * await game.me.changeCardsToQT();
     */
    async changeCardsToQT(){
        const setResult = {bool: false, gainCards: [], disCards: []};
        const player = this.player;
        if(get.itemtype(player) !== "player") return setResult;
        const args = Array.from(arguments);
        const result = extGet.yzlhQTCards(player, ...args);
        if(result.bool) {
            setResult.bool = true;
            setResult.gainCards = result.gainCards;
            setResult.disCards = result.disCards;
            if(result.disCards.length) await player.discard(result.disCards);
            if(result.gainCards.length) await player.gain(result.gainCards,'draw2');
        }
        return setResult;
    };
    /**
     * 检查指定卡牌中是否有顺子
     * @param  {...(string|Card[]|number|Player|boolean)} args  - 如果传入某位玩家，将会以该玩家的视角进行卡牌点数的检查；默认玩家自身！
     * @example
     * 检查手牌是否有二连普通顺子
     * game.me.checkCardsHasSequential();
     * 检查手牌、装备牌是否有三连普通顺子
     * game.me.checkCardsHasSequential('he',3);
     * 检查牌堆是否有二连循环顺子
     * game.me.checkCardsHasSequential(game.me.getCardsform('cardPile'),true) || game.me.checkCardsHasSequential(Array.from(ui.cardPile.childNodes),true);
     * @returns {boolean} - 是否有顺子
     */
    checkCardsHasSequential(...args) {
        const player = this.player;
        if(get.itemtype(player) !== "player") return false;
        let cards = player.getCards('h');
        let num = 2;
        let isCS = false;
        let ofPlayer = player;
        for (const arg of args) {
            if(typeof arg === 'string') {
                cards = player.getCards(arg);
            } else if (get.itemtype(arg) === 'card') {
                cards = [arg];
            } else if (get.itemtype(arg) === 'cards') {
                cards = arg;
            } else if (get.itemtype(arg) === 'player') {
                ofPlayer = arg;
            } else if (typeof arg === 'boolean') {
                isCS = arg;
            } else if(typeof arg ==='number') {
                if(arg < 2) continue;
                num = arg;
            }
        }
        if(cards.length <= num) return false;
        let getNumbers = new Set();
        for(const card of cards) {
            const number = get.number(card, ofPlayer);
            if(!number || typeof number !== 'number') continue;
            if(number < 1 || number > 13) continue;//必须标准的！不然谁知道从哪里循环啊！凸(艹皿艹 )。
            getNumbers.add(number);
        }
        if(getNumbers.size < num) return false;
        const standard = [...getNumbers].sort((a, b) => a - b);
        /**
         * 是否有普通顺子
         * @param {number[]} uniqueNumbers - 包含1-13的数组
         * @param {number} num - 点数相连的的张数
         * @returns {boolean} - 是否有普通顺子
         */
        const hasConsecutiveSequence = (uniqueNumbers, num) => {
            if (uniqueNumbers.length < num) return false;
            for (let i = 0; i <= uniqueNumbers.length - num; i++) {
                let isConsecutive = true;
                for (let j = 1; j < num; j++) {
                    if (uniqueNumbers[i + j] !== uniqueNumbers[i] + j) {
                        isConsecutive = false;
                        break;
                    }
                }
                if (isConsecutive) return true;
            }
            return false;
        };
        /**
         * 是否有循环顺子
         * @param {number[]} uniqueNumbers - 包含1-13的数组
         * @param {number} num - 点数相连的的张数
         * @returns {boolean} - 是否有循环顺子
         * @example 
         * 例如：二连顺子[13，1]  二连顺子[1，13]；三连顺子[ 12 ,13, 1]；三连顺子[ 1, 2, 13]；
         * 例如：四连顺子[13，1, 2, 3] ；四连顺子[11，12, 13, 1]；
         * 例如：六连顺子[11, 12 ,13, 1, 2 ,3]； 七连顺子[9，10, 11, 12，13, 1, 2]；
         */
        const hasCSConsecutiveSequence = (uniqueNumbers, num) => {
            if (uniqueNumbers.length < num) return false;
            if (!uniqueNumbers.includes(1) || !uniqueNumbers.includes(13)) return false;
            const sorted = [...uniqueNumbers].sort((a, b) => a - b);
            let rightLen = 0;
            for (let i = 0; i < sorted.length; i++) {
                if (sorted[i] === 1 + rightLen) {
                    rightLen++;
                } else {
                    break;
                }
            }
            let leftLen = 0;
            for (let i = sorted.length - 1; i >= 0; i--) {
                if (sorted[i] === 13 - leftLen) {
                    leftLen++;
                } else {
                    break;
                }
            }
            return (rightLen + leftLen) >= num;
        };
        if(hasConsecutiveSequence(standard, num)) return true;
        if(isCS && hasCSConsecutiveSequence(standard, num)) return true;
        return false;
    };
    /**
     * 获取指定卡牌中的顺子映射表
     * @param  {...(string|Card[]|number|Player|boolean)} args  - 如果传入某位玩家，将会以该玩家的视角进行卡牌点数的检查；默认玩家自身！
     * @returns {Object.<string, number[]>} - 顺子的映射表，键为顺子的唯一Key，值为顺子的点数数组
     * @example 
     * 获取手牌中的二连普通顺子的映射表
     * game.me.getCardsSequentialMap();
     * 获取手牌、装备牌中的三连普通顺子的映射表
     * game.me.getCardsSequentialMap('he',3);
     * 获取牌堆中的二连循环顺子的映射表
     * game.me.getCardsSequentialMap(game.me.getCardsform('cardPile'),true) || game.me.getCardsSequentialMap(Array.from(ui.cardPile.childNodes),true);
     */
    getCardsSequentialMap(...args) {
        const result = {};
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        let cards = player.getCards('h');
        let num = 2;
        let isCS = false;
        let ofPlayer = player;
        for (const arg of args) {
            if(typeof arg === 'string') {
                cards = player.getCards(arg);
            } else if (get.itemtype(arg) === 'card') {
                cards = [arg];
            } else if (get.itemtype(arg) === 'cards') {
                cards = arg;
            } else if (get.itemtype(arg) === 'player') {
                ofPlayer = arg;
            } else if (typeof arg === 'boolean') {
                isCS = arg;
            } else if(typeof arg ==='number') {
                if(arg < 2) continue;
                num = arg;
            }
        }
        if(cards.length <= num) return result;
        let getNumbers = new Set();
        for(const card of cards) {
            const number = get.number(card, ofPlayer);
            if(!number || typeof number !== 'number') continue;
            if(number < 1 || number > 13) continue;//必须标准的！不然谁知道从哪里循环啊！凸(艹皿艹 )。
            getNumbers.add(number);
        }
        if(getNumbers.size < num) return result;
        if(!player.checkCardsHasSequential(...[cards, num, isCS, ofPlayer])) return result;
        const standard = [...getNumbers].sort((a, b) => a - b);
        /**
         * 找出不同的顺子
         * @param {number[]} uniqueNumbers - 包含1-13的数组
         * @param {number} num - 点数相连的的张数
         * @param {boolean} isCS = 是否可循环
         * @returns {Object.<string, number[]>} - 顺子的映射表，键为顺子的唯一Key，值为顺子的点数数组
         */
        const getSequential = (uniqueNumbers, num, isCS) => {
            const result = {};
            if (uniqueNumbers.length < num) return result;
            let checkList = [...uniqueNumbers];
            if (isCS && uniqueNumbers.includes(1) && uniqueNumbers.includes(13)) {
                const extended = uniqueNumbers.map(n => n + 13);
                checkList = [...uniqueNumbers, ...extended];
                checkList.sort((a, b) => a - b);
            }
            const getKey = (arr) => arr.map(n => n.toString()).join('|');
            const foundKeys = new Set();
            for (let i = 0; i <= checkList.length - num; i++) {
                let isConsecutive = true;
                const currentSequence = [checkList[i]];
                for (let j = 1; j < num; j++) {
                    if (checkList[i + j] !== checkList[i + j - 1] + 1) {
                        isConsecutive = false;
                        break;
                    }
                    currentSequence.push(checkList[i + j]);
                }
                if (isConsecutive) {
                    const normalizedSequence = currentSequence.map(n => {
                        let val = n % 13;
                        return val === 0 ? 13 : val;
                    });
                     const key = getKey(normalizedSequence);
                     if (!foundKeys.has(key)) {
                        foundKeys.add(key);
                        result[key] = normalizedSequence;
                     }
                }
            }
            return result;
        };
        return getSequential(standard, num, isCS);
    };
    /**
     * 
     * @param  {...(string|Card[]|number|Player|boolean|(cards:Card[],player:Player)=>boolean)} args  - 如果传入某位玩家，将会以该玩家的视角进行卡牌点数的检查；默认玩家自身！
     * @returns {Object.<string, Card[]>} - 顺子的映射表，键为顺子的唯一Key，值为顺子的卡牌数组
     * @description  key = '4|5'、'12|13|1' 等 如果针对全部卡牌堆进行获取的话，最好最多获取5连顺子，因为组合太多了会爆炸！
     * @example 
     * 获取手牌中的二连普通顺子的映射表
     * game.me.getSequentialCards();
     * 获取手牌、装备牌中的三连普通顺子的映射表
     * game.me.getSequentialCards('he',3);
     * 获取牌堆中的二连循环顺子的映射表
     * game.me.getSequentialCards(game.me.getCardsform('cardPile'),true) || game.me.getSequentialCards(Array.from(ui.cardPile.childNodes),true);
     * 获取牌堆中的所有红色二连循环顺子的映射表
     * game.me.getSequentialCards(game.me.getCardsform('cardPile'),true,(cards,player) =>{return cards.every(card => get.color(card,player) === 'red')});
     * 获取牌堆中的所有红色4连循环顺子的映射表
     * game.me.getSequentialCards(game.me.getCardsform('cardPile'),4,true,(cards,player) =>{return cards.every(card => get.color(card,player) === 'red')});
     */
    getSequentialCards(...args) {
        const result = {};
        const player = this.player;
        if(get.itemtype(player) !== "player") return result;
        let cards = player.getCards('h');
        let num = 2;
        let isCS = false;
        let ofPlayer = player;
        let filterComboCards = (comboCards, player) => true;
        for (const arg of args) {
            if(typeof arg === 'string') {
                cards = player.getCards(arg);
            } else if (get.itemtype(arg) === 'card') {
                cards = [arg];
            } else if (get.itemtype(arg) === 'cards') {
                cards = arg;
            } else if (get.itemtype(arg) === 'player') {
                ofPlayer = arg;
            } else if (typeof arg === 'boolean') {
                isCS = arg;
            } else if(typeof arg ==='number') {
                if(arg < 2) continue;
                num = arg;
            } else if(typeof arg ==='function') {
                filterComboCards = arg;
            }
        }
        if(cards.length <= num) return result;
        let getNumbers = new Set();
        for(const card of cards) {
            const number = get.number(card, ofPlayer);
            if(!number || typeof number !== 'number') continue;
            if(number < 1 || number > 13) continue;//必须标准的！不然谁知道从哪里循环啊！凸(艹皿艹 )。
            getNumbers.add(number);
        }
        if(getNumbers.size < num) return result;
        /**@type {Object.<string, number[]>} */
        const SequentialMap = player.getCardsSequentialMap(...[cards, num, isCS, ofPlayer]);
        if(!SequentialMap || typeof SequentialMap !== 'object' || Object.keys(SequentialMap).length === 0) return result;
        const getCards = cards.filter(card => {
            const num = get.number(card,ofPlayer);
            if(!num) return false;
            return typeof num === 'number' && num >= 1 && num <= 13;
        }).sort((a,b) => get.number(a,ofPlayer) - get.number(b,ofPlayer));
        /** @param {number[]} numbers */
        const checkNumbers = (numbers) =>{
            if(numbers.length !== num) return false;
            return numbers.every(num => getCards.some(card => get.number(card,ofPlayer) === num));
        };
        /**
         * @param {Card[][]} cardGroups - 按点数分组的卡牌数组
         * @param {function} filter - 过滤函数
         * @param {Player} player - 玩家对象
         * @returns {Card[][]}
         */
        const findCombinations = (cardGroups, filter, player) => {
            const result = [];
            const usedCardIds = new Set();
            const backtrack = (currentCombo, groupIdx) => {
                if(groupIdx === cardGroups.length) {
                    if(filter(currentCombo, player)) {
                        result.push([...currentCombo]);
                    }
                    return;
                }
                for(const card of cardGroups[groupIdx]) {
                    if(usedCardIds.has(card.cardid)) continue;
                    currentCombo.push(card);
                    usedCardIds.add(card.cardid);
                    backtrack(currentCombo, groupIdx + 1);
                    currentCombo.pop();
                    usedCardIds.delete(card.cardid);
                }
            };
            backtrack([], 0);
            return result;
        };
        for(const key in SequentialMap) {
            const numbers = SequentialMap[key];
            if(!checkNumbers(numbers)) continue;
            const cardGroups = numbers.map(num => 
                getCards.filter(card => get.number(card, ofPlayer) === num)
            );
            const combinations = findCombinations(cardGroups, filterComboCards, ofPlayer);
            if(combinations.length > 0) {
                result[key] = combinations;
            }
        }
        return result;
    };
    /**
     * 将指定卡牌列表转换为不重复的虚拟卡牌（VCard）对象数组。
     * @param  {...(string|string[][]|Card|Card[]|VCard|VCard[]|function(VCard,Player):boolean)} args 
     * @returns {VCard[]}
     * @example
     * //印自己的手牌！
     * const viewAs = game.me.getViewAsCards('h','longhun');
     * //印牌堆的 普通锦囊牌或基本牌
     * const viewAs = game.me.getViewAsCards('牌堆','longhun',(card,player) => get.type(card) === "basic" || get.type(card) === "trick");
     */
    getViewAsCards(...args) {
        const player = this.player;
        const viewAs = [];
        if(get.itemtype(player) !== "player") return viewAs;
        const setlist = ['inpile','inPile', 'InPile','牌堆','all'];
        let storagekey = undefined;
        let filterCard = (card, player) => true;
        let toChange = [];
        let isInpile = false;
        for(let i = 0; i < args.length; i++) {
            const arg = args[i];
            if(i === 0) {
                if(typeof arg === 'string') {
                    if(setlist.includes(arg)) {
                        toChange = lib.card.list;
                        isInpile = true;
                    } else {
                        toChange = player.getCards(arg);
                    }
                } else if(Array.isArray(arg)) {
                    if(arg.every(item => Array.isArray(item))) {
                        toChange = arg;
                        isInpile = true;
                    } else if(get.itemtype(arg) === 'cards') {
                        toChange = arg;
                    } else if(arg.every(item => typeof item === 'object')) {
                        toChange = arg.filter(item => {
                            const name = item.name;
                            if(!name || typeof name !== 'string') return false;
                            const info = get.info({name:name}, false);
                            if(!info) return false;
                            return typeof info === 'object' && Object.keys(info).length > 0;
                        });
                    }
                } else if(typeof arg === 'object' && arg.name && typeof arg.name === 'string') {
                    if(get.itemtype(arg) === 'card') {
                        toChange = [arg];
                    } else {
                        const name = arg.name;
                        const info = get.info({name:name}, false);
                        if(info && typeof info === 'object' && Object.keys(info).length > 0) {
                            toChange = [arg];
                        }
                    }
                }
            } else {
                if(typeof arg === 'string') {
                    storagekey = arg;
                } else if(typeof arg === 'function') {
                    filterCard = arg;
                }
            }
        }
        if(!toChange || !Array.isArray(toChange) || toChange.length === 0) return viewAs;
        if(isInpile) {
            const list = toChange || [];
            for(const item of list) {
                if(!Array.isArray(item)) continue;
                const name = item[2];
                if(!name || typeof name !== 'string') continue;
                const getnature = item[3];
                const nature = (getnature && typeof getnature === 'string') ? getnature : undefined;
                if(viewAs.some(cardx => cardx.name === name && cardx.nature === nature)) continue;
                const Vcard = { name: name, nature: nature, isCard: true};
                const card = get.autoViewAs(Vcard, "unsure");
                if(typeof storagekey === 'string') {
                    card[storagekey] = true;
                    card.storage[storagekey] = true;
                }
                if(!filterCard(card, player)) continue;
                viewAs.push(card);
            }
        } else {
            const list = toChange || [];
            for(const thiCard of list) {
                const name = get.name(thiCard, player);
                const nature = get.nature(thiCard, player);
                if(viewAs.some(cardx => cardx.name === name && cardx.nature === nature)) continue;
                const Vcard = { name: name, nature: nature, isCard: true};
                const card = get.autoViewAs(Vcard, "unsure");
                if(typeof storagekey === 'string') {
                    card[storagekey] = true;
                    card.storage[storagekey] = true;
                }
                if(!filterCard(card, player)) continue;
                viewAs.push(card);
            }
        }
        return viewAs;
    };
    /**
     * 检查事件中的卡牌或卡牌对象，是否是转化牌
     * @param {Card | VCard | GameEvent | Object} evt 
     * @example
     * game.me.checkIsViewAs(game.me.getViewAsCards('牌堆',...['diy',true])[0]);
     * game.me.checkIsViewAs(get.event());
     */
    checkisVcard(event){
        return extGame.checkIsViewAs(event);
    };
    //-----------------------------分界线：以下是SE贾诩设定--------------------//
    initMoushen() {
        const player = this.player;
        if(!player.setMoushen) {
            player.setMoushen = {
                weimu_used: false,//是否发动过【帷幕】
                /** @type {VCard[]} */
                weimu_usedTrick: [],//【帷幕】已使用的锦囊牌
                wenhe_shaned: false,//【文和】首次使用或打出闪
                wenhe_basiced: false,//【文和】首次使用或打出基本牌指定目标后
                wenhe_basic: false,//【文和】是否打出过基本牌
                wenhe_loseHp: false,//【文和】是否失去过体力
                moushen_gainCards: false,//【谋身】出牌阶段是否获得过牌
            };
        };
        return player.setMoushen;
    };
    clearWeimu() {
        const player = this.player;
        if(!player.setMoushen) return [];
        this.player.setMoushen.weimu_usedTrick = [];
    };
    clearWenhe() {
        const player = this.player;
        if(!player.setMoushen) return [];
        this.player.setMoushen.wenhe_shaned = false;
        this.player.setMoushen.wenhe_basiced = false;
        this.player.setMoushen.wenhe_basic = false;
        this.player.setMoushen.wenhe_loseHp = false;
    };
    clearMoushen() {
        const player = this.player;
        if(!player.setMoushen) return [];
        this.player.setMoushen.moushen_gainCards = false;
    };
    /**
     * @param {Player} target 
     * @returns {VCard[]}
     */
    getWeimuTrick(target) {
        const player = this.player;
        if(!player.setMoushen) return [];
        const usedTrick = player.setMoushen.weimu_usedTrick;
        let canUselist = [];
        const cardnames = lib.inpile.filter(name => !usedTrick.includes(name) && get.type(name) === "trick");
        if (!cardnames || cardnames.length == 0) return canUselist;
        const cards = player.getCards('h');
        if (!cards || cards.length == 0) return canUselist;
        for (const name of cardnames) {
            const Vcard = { name: name, nature: '', isCard: true, thunderweimu: true };
            if(target.hasUseTarget(Vcard) && player.hasUseTarget(Vcard)) {
                canUselist.push(Vcard);
            }
        }
        return canUselist;
    };
    /**
     * @param {GameEvent} event 
     * @param {GameEvent} trigger 
     */
    async useWeimu(event, trigger) {
        const player = this.player, time = event.triggername;
        if(!player.setMoushen) return [];
        let target = trigger.player;
        if (time === "phaseEnd") target = player;
        const ViewAs = this.getWeimuTrick(target);
        if (!ViewAs || ViewAs.length == 0) return;
        let lists = [];
        for (let card of ViewAs) {
            const type = get.type(card);
            lists.push([type, '', card.name, card.nature]);
        }
        const getValueCardsAI = () => {
            if (time === "phaseEnd") {
                const sortlist = ViewAs.sort((a, b) => target.getUseValue(b) - target.getUseValue(a));
                return sortlist.slice(0, 1);
            } else {
                const sortlist = ViewAs.sort((a, b) => target.getUseValue(b) - target.getUseValue(a));
                const attitude = get.attitude(player, target);
                if (attitude > 0) {
                    return sortlist.slice(0, 1);
                } else {
                    const getTValuelist = ViewAs.filter(card => target.hasValueTarget(card) && target.getUseValue(card) > 0);
                    const uninTValuelist = ViewAs.filter(card => !getTValuelist.includes(card));
                    if (uninTValuelist.length > 0) {
                        const sortlist = uninTValuelist.sort((a, b) => target.getUseValue(a) - target.getUseValue(b));
                        return sortlist.slice(0, 1);
                    }
                    const compareNum = Math.min(4, Math.ceil(target.maxHp / 2));
                    if (target.getAliveNum(1) < compareNum && target.isDamaged()) {
                        const sortlist = getTValuelist.sort((a, b) => target.getUseValue(a) - target.getUseValue(b));
                        return sortlist.slice(0, 1);
                    }
                    return [];
                }
            }
        };//是否触发技能AI，因为两次联动封装一下！
        const cards_h = player.getCards("h");
        const prompt = setColor("〖帷幕〗: 是否展示一张手牌，然后声明一张本轮未声明的普通锦囊牌名并摸一张牌，然后令" + get.translation(target) + "选择一项：1.失去一点体力视为使用你声明的牌；2.你将你展示的牌当作声明的牌使用？");
        const chooseResult = await player.chooseCard('h',prompt,(card) => {
            return cards_h.includes(card);
        }).set("ai", (card) => {
            const sorted = cards_h.sort((a, b) => get.value(a, player) - get.value(b, player));
            if (time === "phaseEnd") {//强制执行
                return card === sorted[0];
            } else {
                const getValueCards = getValueCardsAI();//第一次调用
                if (getValueCards.length === 0) return false;
                const key1 = get.value(card,player) < extFunction.compareValue(player,'tao');
                const key2 = get.value(card,player) <= get.value(sorted[0],player) * 1.05;
                return key1 && key2;
            }
        }).set('forced', time === "phaseEnd" ? true : false).forResult();//如果是回合结束后执行，则改为强制执行！因为【谋身的设定】
        if (chooseResult.bool) {
            const chooseCards = chooseResult.cards;
            if (time === "phaseEnd") {
                player.setMoushen.weimu_used = false;//回合结束时发动解除键
                player.line(target, 'fire');
            } else {
                player.setMoushen.weimu_used = true;//其他阶段发动记录之
                player.logSkill(event.name, target, 'fire');
            }
            const prompt_show = setColor("〖帷幕〗：展示牌为：");
            await player.showCards(chooseCards,prompt_show);
            const prompt_Button = setColor("〖帷幕〗：请选择声明一个普通锦囊牌名：");
            const chooseButton = await player.chooseButton([
                prompt_Button, [lists, "vcard"]
            ]).set("ai", function (button) {
                const getValueCards = getValueCardsAI();//第二次调用
                if (getValueCards.length === 0) return false;
                return button.link[2] === getValueCards[0].name && button.link[3] === getValueCards[0].nature;
            }).set('forced', true).forResult();
            if (chooseButton.bool) {
                const Vcard = { name: chooseButton.links[0][2], nature: chooseButton.links[0][3], isCard: true, thunderweimu: true };
                const cardtext = get.translation(Vcard.name);
                player.popup(cardtext);//声明的牌名
                game.log(player,"声明的锦囊牌名为：" + cardtext + "，并令" ,target, "执行","#g【帷幕】","选项。");
                await player.draw();
                const list = [
                    setColor("〖选项一〗：失去一点体力视为使用" + get.translation(player) + "声明的" + cardtext + "。"),
                    setColor("〖选项二〗：" + get.translation(player) + "将其展示的" + get.translation(chooseCards[0]) + "当作声明的" + cardtext + "使用。"),
                ];
                const txt = setColor("〖帷幕〗：请选择一项执行之！");
                const targetchooseButton = await target.chooseButton([txt,
                    [list.map((item, i) => {return [i, item];}),"textbutton",],
                ]).set("filterButton", function (button) {
                    if (button.link === 0) { //帷幕①
                        return target.hp > 0;
                    } else if (button.link === 1) { //帷幕②
                        const cards = player.getCards("h");
                        return cards.includes(chooseCards[0]);
                    }
                }).set("selectButton", 1).set("ai", function (button) {
                    function getButtonLink() {//获取可选项
                        let linklist = [];
                        if (target.hp > 0) linklist.push(0);
                        const cards = player.getCards("h");
                        if (cards.includes(chooseCards[0])) linklist.push(1);
                        return linklist;
                    };
                    function getValueNum() {//公平站在目标角度获取最优选项
                        const linklist = getButtonLink();
                        if (linklist.includes(1) && target === player) return 1;
                        const compareNum = Math.min(4, Math.ceil(target.maxHp / 2));
                        const usekey = target.hasValueTarget(Vcard) && target.getUseValue(Vcard) > 0;
                        if (linklist.includes(0) && usekey && target.getAliveNum(1) >= compareNum) return 0;
                        if (linklist.includes(1)) return 1;
                        return -1;
                    };
                    const Num = getValueNum();
                    if(Num === -1) return;//不执行！
                    switch (button.link) {
                        case 0:
                            return getValueNum() === 0;
                        case 1:
                            return getValueNum() === 1;
                    }
                }).set("forced", true).forResult();
                if (targetchooseButton.bool) {
                    const choices = targetchooseButton.links;
                    if (choices.includes(0)) {
                        target.chat("我选择了〖帷幕①〗。");
                        game.log(target,'选择了〖帷幕①〗。');
                        await target.loseHp();
                        await target.viewAsToUse(Vcard,true);
                    } else if (choices.includes(1)) {
                        target.chat("我选择了〖帷幕②〗。");
                        game.log(target,'选择了〖帷幕②〗。');
                        await player.viewAsToUse(Vcard,chooseCards,-1,true);
                    }
                }
            }
        }
    };
    /**
     * @param {GameEvent} event 
     * @param {GameEvent} trigger 
     */
    async useWenhe(event, trigger) {
        const player = this.player, time = event.triggername;
        if(!player.setMoushen) return [];
        const times1 = ["chooseToRespondBegin","chooseToUseBegin"];
        const times2 = ["useCardToTargeted"];
        const checkTime = (time) => {
            return times1.includes(time) || times2.includes(time);
        };
        if (!checkTime(time)) return;
        const skillprompt = setColor("〖文和〗：是否摸一张牌：");
        const prompt1 = setColor("〖选项一〗：选择〖使用一张基本牌〗");
        const prompt2 = setColor("〖选项二〗：选择〖失去一点体力〗");
        let lists = [];
        if(times1.includes(time)) {
            /**
             * @param {GameEvent} trigger 
             */
            const checkTrigger = (trigger) => {
                if (trigger.responded) return false;
                if (!trigger.filterCard || !trigger.filterCard({ name: "shan" }, trigger.player, trigger)) return false;
                if (trigger.name == "chooseToRespond" && !lib.filter.cardRespondable({ name: "shan" }, trigger.player, trigger)) return false;
                return !player.setMoushen.wenhe_shaned && trigger.player && trigger.player !== player;
            };
            if(!checkTrigger(trigger)) return;
            const target = trigger.player;
            player.setMoushen.wenhe_shaned = true;
            const prompt = setColor("跳过" + get.translation(target) + "〖闪〗的询问，令其视为使用之。");
            lists.push(prompt1 + prompt, prompt2 + prompt);
        } else {
            /**
             * @param {GameEvent} trigger 
             */
            const checkTrigger = (trigger) => {
                const card = trigger.card;
                const cards = trigger.cards;
                const targets = trigger.targets;
                if (!card || !targets || get.type(card) !== "basic" || !cards || cards.length === 0) return false;
                return !player.setMoushen.wenhe_basiced && trigger.player && trigger.player !== player;
            };
            if(!checkTrigger(trigger)) return;
            const target = trigger.player;
            const card = trigger.card;
            player.setMoushen.wenhe_basiced = true;
            const prompt = "取消" + get.translation(target) + "此次使用的" + get.translation(card) + "，令其视为使用之。";
            lists.push(prompt1 + prompt, prompt2 + prompt);
        }
        const chooseButton = await player.chooseButton([skillprompt,
            [lists.map((item, i) => {return [i, item];}),"textbutton",],
        ]).set("filterButton", function (button) {
            if (button.link === 0) {
                let cards = player.getCards("hs").filter(c => {
                    return get.type(c) === "basic" && player.hasUseTarget(c);
                });
                return cards.length > 0;
            } else if (button.link === 1) {
                return player.hp > 0;
            }
        }).set("selectButton", 1).set("ai", function (button) {
            function getButtonLink() {//获取可选项
                let linklist = [];
                const cards = player.getCards("hs").filter(c => {
                    return get.type(c) === "basic" && player.hasUseTarget(c);
                });
                if (cards && cards.length > 0) linklist.push(0);
                if (player.hp > 0) linklist.push(1);
                return linklist;
            };
            function getValueNum() {//获取最优选项
                const linklist = getButtonLink();
                const target = trigger.player;
                if(times1.includes(time)) {
                    if (get.attitude(player, target) < 2) {
                        const shas = player.getCards("hes").filter(c => {
                            return get.type(c) === "basic" && get.tag(c, "damage") && player.canUse(c, target);
                        });
                        const useBool = shas && shas.length > 0 && get.damageEffect(target, player, player, "damage") > 0;
                        if(!useBool) return -1;
                        if (linklist.includes(0)) return 0;
                        return -1;
                    } else {
                        if (linklist.includes(0)) {
                            const cards = player.getCards("hs").filter(c => {
                                return get.type(c) === "basic" && player.hasUseTarget(c) && player.hasValueTarget(c) && player.getUseValue(c) > 0;
                            });
                            if (cards && cards.length > 0) return 0;
                        }
                        if (linklist.includes(1)) {
                            const shans = target.getCards("hes").filter(c => get.name(c) === "shan" || get.name(c) === "TAF_leishan");
                            if (shans && shans.length > 0) return -1;
                            if (target.getAliveNum(1) <= 0 && player.getAliveNum(1) > 1) return 1;
                        }
                        return -1;
                    }
                } else {
                    if (get.attitude(player, target) < 2) {
                        const shas = player.getCards("hes").filter(c => {
                            return get.type(c) === "basic" && get.tag(c, "damage") && player.canUse(c, target);
                        });
                        const useBool = shas && shas.length > 0 && get.damageEffect(target, player, player, "damage") > 0;
                        if(!useBool) return -1;
                        if(linklist.includes(0) && useBool && get.tag(trigger.card, "damage")) {
                            const cards_hes = target.getCards("hes");
                            const zhuges = cards_hes.filter(c => {
                                return get.name(c) === "zhuge";
                            });
                            if (zhuges && zhuges.length > 0) return - 1;
                            const usable = player.getCardUsable("sha");
                            if(usable > 0) return - 1;
                            return 0;
                        }
                        return -1;
                    } else {
                        if (linklist.includes(0)) {
                            const cards = player.getCards("hs").filter(c => {
                                return get.type(c) === "basic" && player.hasUseTarget(c) && player.hasValueTarget(c) && player.getUseValue(c) > 0;
                            });
                            if (cards && cards.length > 0) return 0;
                        }
                        if (linklist.includes(1)) {
                            if(get.name(trigger.card) === 'tao') return 1;
                            if (player.getAliveNum(1) > 1) return 1;
                        }
                        return -1;
                    }
                }
            };
            if(getValueNum() === -1) return false;//不执行！
            switch (button.link) {
                case 0:
                    return getValueNum() === 0;
                case 1:
                    return getValueNum() === 1;
            }
        }).forResult();
        if (chooseButton.bool) {
            const choices = chooseButton.links;
            player.logSkill(event.name, trigger.player, 'fire');
            await player.draw();
            if (choices.includes(0)) {
                const cards = player.getCards("hes").filter(c => {
                    return get.type(c) === "basic" && player.hasUseTarget(c);
                });
                if (!cards || cards.length === 0) return;
                const next = player.chooseToUse(true);
                next.set("prompt", "请选择使用一张基本牌");
                next.set("filterCard", function (card, player) {
                    return cards.includes(card);
                });
                next.set("addCount", true);
                next.set("ai1", function (card) {
                    return 1;
                });
                await next;
                player.setMoushen.wenhe_basic = true;
                if(times1.includes(time)) {
                    trigger.untrigger();
                    trigger.set("responded", true);
                    trigger.result = { bool: true, card: { name: "shan", nature: "", isCard: true, thunderwenhe: true } };
                } else {
                    const Parent = trigger.getParent();
                    if (Parent) {
                        const targets = Parent.targets;
                        if (targets && targets.length > 0) Parent.targets = [];
                        if (trigger.cards && trigger.cards.length > 0) {
                            await trigger.player.appendChildCards(trigger.cards);
                        }
                        const Vcard = { 
                            name: trigger.card.name, 
                            nature: trigger.card?.nature || "", 
                            isCard: true, 
                            thunderwenhe: true 
                        };
                        await trigger.player.viewAsToUse(Vcard,targets, true, "nocount", "nodistance");
                    }
                }
            } else if (choices.includes(1)) {
                await player.loseHp();
                player.setMoushen.wenhe_loseHp = true;
                if(times1.includes(time)) {
                    trigger.untrigger();
                    trigger.set("responded", true);
                    trigger.result = { bool: true, card: { name: "shan", nature: "", isCard: true, thunderwenhe: true } };
                } else {
                    const Parent = trigger.getParent();
                    if (Parent) {
                        const targets = Parent.targets;
                        if (targets && targets.length > 0) Parent.targets = [];
                        if (trigger.cards && trigger.cards.length > 0) {
                            await trigger.player.appendChildCards(trigger.cards);
                        }
                        const Vcard = { 
                            name: trigger.card.name, 
                            nature: trigger.card?.nature || "", 
                            isCard: true, 
                            thunderwenhe: true 
                        };
                        await trigger.player.viewAsToUse(Vcard, targets, true, "nocount", "nodistance");
                    }
                }
            }
        }
    };
    useMoushen = {
        one: {
            name: "项一",
            number: 1,
            info() {
                return "未执行〖帷幕〗执行" + this.number + "次〖帷幕〗；";
            },
            merge: false,
            /**
             * @param {GameEvent} event 
             * @param {GameEvent} trigger 
             * @param {Player} player 
             */
            async content(event, trigger, player) {
                if(!player.setMoushen) return [];
                const func1 = async function(num){
                    if (player.setMoushen.weimu_used === true) return;
                    while (num > 0) {
                        num--;
                        await player.useWeimu(event, trigger);
                    }
                };
                const setnum = player.useMoushen.one.number;
                await func1(setnum);
            }
        },
        two: {
            name: "项二",
            number: 2,
            info() {
                return "未执行〖文和〗使用一张基本牌，打出" + this.number + "张〖基本牌〗；";
            },
            merge: false,
            /**
             * @param {GameEvent} event 
             * @param {GameEvent} trigger 
             * @param {Player} player 
             */
            async content(event, trigger, player) {
                if(!player.setMoushen) return [];
                const func2 = async function(num){
                    if (player.setMoushen.wenhe_basic === true) return;
                    let cards = player.getCards("hs").filter(c => {
                        return get.type(c) === "basic" && player.hasUseTarget(c) && lib.filter.cardEnabled(c, player, "forceEnable");
                    });
                    if (!cards || cards.length === 0) return;
                    let useNum = Math.min(num, cards.length);
                    while (useNum > 0 ) {
                        let checkcards = player.getCards("hs").filter(c => {
                            return get.type(c) === "basic" && player.hasUseTarget(c) && lib.filter.cardEnabled(c, player, "forceEnable");
                        });
                        if (!checkcards || checkcards.length === 0) {
                            useNum = 0;
                            return;
                        }
                        const next = player.chooseToUse();
                        next.set("forced", useNum > 0);
                        next.set("prompt", "请选择使用一张基本牌");
                        next.set("filterCard", function (card, player) {
                            return checkcards.includes(card);
                        });
                        next.set("selectCard", 1);
                        next.position = "hs";
                        next.set("addCount", false);
                        next.set("ai1", function (card) {
                            return useNum > 0;
                        });
                        await next;
                        useNum--;
                    }
                };
                const setnum = player.useMoushen.two.number;
                await func2(setnum);
            }
        },
        three: {
            name: "项三",
            number: 3,
            info() {
                return "未执行〖文和〗失去一点体力，失去一点体力随机获得" + this.number + "张〖基本牌〗，然后将此项并入邻项；";
            },
            merge: true,//初始化，此项设定为合并项
            /**
             * @param {GameEvent} event 
             * @param {GameEvent} trigger 
             * @param {Player} player 
             */
            async content(event, trigger, player) {
                if(!player.setMoushen) return [];
                const funcButton = async function(num){
                    if (player.setMoushen.wenhe_loseHp === true) return;
                    await player.loseHp();
                    await player.specifyCards("basic",num);
                    /**  @type {Array} */
                    const getMergeitems = player.getMergeitems();
                    if (getMergeitems.length === 0) return;
                    const skillprompt = setColor("〖谋身〗：请选择一项合并之：");
                    const lists = [];
                    const getButtonLink = () => {
                        let mergePrompt = setColor("〖合并项〗：");
                        const setkeys = ['one', 'two', 'three', 'four'];
                        for(let i = 0; i < setkeys.length; i++) {
                            const skill = setkeys[i];
                            if(player.useMoushen[skill].merge) {
                                const info = setColor(player.useMoushen[skill].info());
                                mergePrompt += info;
                            }
                        }
                        lists.push(mergePrompt);
                        for (let i = 0; i < getMergeitems.length; i++) {
                            const skill = getMergeitems[i];
                            const name = player.useMoushen[skill].name;
                            const info = player.useMoushen[skill].info();
                            const prompt = setColor("〖"+name+"〗："+ info);
                            lists.push(prompt);
                        }
                    };
                    getButtonLink();
                    const AIchooseIndex = Math.floor(Math.random() * getMergeitems.length) + 1;
                    const chooseButton = await player.chooseButton([skillprompt,
                        [lists.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", (button) => {
                        if (button.link === 0) {
                            return false;
                        } else {
                            return true;
                        }
                    }).set("selectButton", 1).set("forced", true).set("ai", (button) => {
                        return button.link === AIchooseIndex;
                    }).forResult();
                    if (chooseButton.bool) {
                        const choices = chooseButton.links;
                        const index = choices[0];
                        const skill = getMergeitems[index - 1];
                        player.upDateMergeitems(skill);
                    }
                };
                const setnum = player.useMoushen.three.number;
                await funcButton(setnum);
            }
        },
        four: {
            name: "项四",
            number: 4,
            info() {
                return "本回合出牌阶段内〖未获得过牌〗，则回复一点体力弃置" + this.number + "张牌并重置此技能。";
            },
            merge: false,
            /**
             * @param {GameEvent} event 
             * @param {GameEvent} trigger 
             * @param {Player} player 
             */
            async content(event, trigger, player) {
                if(!player.setMoushen) return [];
                const func4 = async function(num){
                    if (player.setMoushen.moushen_gainCards === true) return;
                    await player.recover();
                    await player.chooseToDiscard(num, 'he', true);
                    player.useMoushen.one.name = "项一";
                    player.useMoushen.one.number = 1;
                    player.useMoushen.one.merge = false;
                    player.useMoushen.two.name = "项二";
                    player.useMoushen.two.number = 2;
                    player.useMoushen.two.merge = false;
                    player.useMoushen.three.name = "项三";
                    player.useMoushen.three.number = 3;
                    player.useMoushen.three.merge = true;
                    player.useMoushen.four.name = "项四";
                    player.useMoushen.four.number = 4;
                    player.useMoushen.four.merge = false;
                    game.log(player,'重置了技能：','#g【谋身】');
                };
                const setnum = player.useMoushen.four.number;
                await func4(setnum);
            }
        },
    };
    /**
     * @returns {Array} 合并项相邻的非合并项
     */
    getMergeitems() {
        const player = this.player;
        if(!player.setMoushen) return [];
        let result = [];
        const setkeys = ['one', 'two', 'three', 'four'];
        const mergekeys = [];
        for(let i = 0; i < setkeys.length; i++) {
            const key = setkeys[i];
            if(player.useMoushen[key].merge) {
                mergekeys.push(key);
            }
        }
        const 合并项相邻的非合并项 = [];
        for(let i = 0; i < mergekeys.length; i++) {
            const key = mergekeys[i];
            const index = setkeys.indexOf(key);
            if(index > 0 && !player.useMoushen[setkeys[index-1]].merge) {
                合并项相邻的非合并项.push(setkeys[index-1]);
            }
            if(index < setkeys.length-1 && !player.useMoushen[setkeys[index+1]].merge) {
                合并项相邻的非合并项.push(setkeys[index+1]);
            }
        }
        for(let i = 0; i < 合并项相邻的非合并项.length; i++) {
            const item = 合并项相邻的非合并项[i];
            result.push(item);
        }
        return result;
    };
    /**
     * 
     * @param {String} skill 
     * @returns {Object}  useMoushen
     */
    upDateMergeitems(skill) {
        const player = this.player;
        if(!player.setMoushen) return [];
        const setkeys = ['one', 'two', 'three', 'four'];
        const hanzi = ["项一", "项二", "项三", "项四"];
        if(!setkeys.includes(skill)) return;
        const currentIndex = setkeys.indexOf(skill);
        const old_mergekeys = setkeys.filter(skill => player.useMoushen[skill].merge);
        if (old_mergekeys.length === 0) return;
        const first_oldIndex = setkeys.indexOf(old_mergekeys[0]);
        const last_oldIndex = setkeys.indexOf(old_mergekeys[old_mergekeys.length-1]);
        if (currentIndex < first_oldIndex) {//在合并项的前边
            const name = player.useMoushen[skill].name;
            const number = player.useMoushen[skill].number;
            player.useMoushen[skill].merge = true;
            const newMmergekeys = setkeys.filter(skill => player.useMoushen[skill].merge);
            for (const skill of newMmergekeys) {
                player.useMoushen[skill].name = name;
                player.useMoushen[skill].number = number;
            }
        } else if (currentIndex > last_oldIndex) {//在合并项的后边
            const name = player.useMoushen[old_mergekeys[old_mergekeys.length - 1]].name;
            const number = player.useMoushen[old_mergekeys[old_mergekeys.length - 1]].number;
            player.useMoushen[skill].merge = true;
            const newMmergekeys = setkeys.filter(skill => player.useMoushen[skill].merge);
            for (const skill of newMmergekeys) {
                player.useMoushen[skill].name = name;
                player.useMoushen[skill].number = number;
            }
        }
        const adjacentOnly = [];
        for (let i = currentIndex + 1; i < setkeys.length; i++) {
            const key = setkeys[i];
            if (!player.useMoushen[key].merge) {
                adjacentOnly.push(key);
            }
        }
        if (adjacentOnly.length > 0) {
            for (const key of adjacentOnly) {
                const name = player.useMoushen[key].name;
                const number = player.useMoushen[key].number;
                const index = hanzi.indexOf(name);
                player.useMoushen[key].name = hanzi[index - 1];
                player.useMoushen[key].number = number - 1;
            }
        }
        return player.useMoushen;
    };

    //-----------------------------分界线：以下是皓月诸葛亮设定--------------------//
    getSuitSymbol(suit) {
        const suitMap = {
            spade: '♠',
            heart: '♥',
            club: '♣',
            diamond: '♦'
        };
        return suitMap[suit] || suit;
    };
    getNumberSymbol(number) {
        const numberMap = {
            1: 'A',
            10: 'X',
            11: 'J',
            12: 'Q',
            13: 'K'
        };
        return numberMap[number] || number;
    };
    initStarsZhuanzhen() {
        const player = this.player;
        if(!player.setStarsZhuanzhen) {
            player.setStarsZhuanzhen = {
                liangyi:[],
                sixiang:[],
                bazhen:[],
                bazhen_usedNum:[],//八阵已记录的点数
                bazhen_useCardNum:0,//八阵使用牌的点数和
                bazhen_map: {
                    '坎': 'wuxie',
                    '艮': 'guohe',
                    '震': 'tiesuo',
                    '巽':'shunshou',
                    '离': 'huogong',
                    '坤': 'nanman',
                    '兑': 'wuzhong',
                    '乾': 'wanjian',
                },//八阵的八字映射表
            }
        };
        return player.setStarsZhuanzhen;
    };
    updateStarsZhuanzhen() {
        const player = this.player;
        if(!player.setStarsZhuanzhen) player.initStarsZhuanzhen();
        const suitsBlack = ['spade', 'club'];
        const suitsWhite = ['heart', 'diamond'];
        const suits = ['spade', 'heart', 'diamond','club'];
        const words = ['坎', '艮', '震', '巽', '离', '坤', '兑', '乾'];
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
        player.setStarsZhuanzhen.liangyi = [];
        player.setStarsZhuanzhen.sixiang = [];
        player.setStarsZhuanzhen.bazhen = [];
        const markSkill = () => {
            const skills =['starsliangyi','starssixiang','starsbazhen'];
            for(const skill of skills) {
                if(player.hasSkill(skill)) player.markSkill(skill);
            }
        };
        markSkill();
        let liangyiNum = [], sixiangNum = [], bazhenNum = [];
        const updateMark = () => {
            player.setStarsZhuanzhen.bazhen_useCardNum = 0;//归零八阵使用牌的点数和
            // 开始分配13点数
            const shuffledNumbers = extFunction.fyShuffle(numbers);
            liangyiNum = [shuffledNumbers[0]];
            sixiangNum = shuffledNumbers.slice(1, 5);
            bazhenNum = shuffledNumbers.slice(5);
            // 生成两仪组合
            const Black = extFunction.fyShuffle(suitsBlack);
            const White = extFunction.fyShuffle(suitsWhite);
            const LYBlack =[Black[0], liangyiNum[0]], LYWhite = [White[0], liangyiNum[0]];
            player.setStarsZhuanzhen.liangyi = [LYBlack, LYWhite];
            // 生成四象组合
            const SXspade = [suits[0], sixiangNum[0]];
            const SXheart = [suits[1], sixiangNum[1]];
            const SXdiamond = [suits[2], sixiangNum[2]];
            const SXclub = [suits[3], sixiangNum[3]];
            player.setStarsZhuanzhen.sixiang = [SXspade, SXheart, SXdiamond, SXclub];
            // 生成八阵组合
            player.setStarsZhuanzhen.bazhen = [
                [words[0], bazhenNum[0]],
                [words[1], bazhenNum[1]],
                [words[2], bazhenNum[2]],
                [words[3], bazhenNum[3]],
                [words[4], bazhenNum[4]],
                [words[5], bazhenNum[5]],
                [words[6], bazhenNum[6]],
                [words[7], bazhenNum[7]],
            ];
        };
        updateMark();
        markSkill();
        const formattedLY = liangyiNum.map(num => this.getNumberSymbol(num)).join('、');
        const formattedSX = sixiangNum.map(num => this.getNumberSymbol(num)).join('、');
        const formattedBZ = bazhenNum.map(num => this.getNumberSymbol(num)).join('、');
        game.log(player, '发动了技能', '#g【转阵】', '并重新分配1-13点数：<br>',
            '#g【两仪】：', formattedLY, '；<br>',
            '#g【四象】：', formattedSX, '；<br>',
            '#g【八阵】：', formattedBZ, '。',
        );
        return player.setStarsZhuanzhen;
    };
    getStarsZhuanzhen(key = 'bazhen_map') {
        const player = this.player;
        if(!player.setStarsZhuanzhen) player.initStarsZhuanzhen();
        /**@param {String} key*/
        const checkkey = (key) => {
            if(typeof key !== 'string') return null;
             const keys = Object.keys(this.player.setStarsZhuanzhen);
             if(keys.includes(key)) return key;
             const skills =['starsliangyi','starssixiang','starsbazhen'];
             if (skills.includes(key)) {
                 const prefix = 'stars';
                 const newkey = key.replace(prefix, '');
                 if(keys.includes(newkey)) return newkey;
             }
             return null;
        };
        const newkey = checkkey(key);
        if(newkey === null) return [];
        return this.player.setStarsZhuanzhen[newkey];
    };
    removeStarsMark(skill = 'liangyi', key = 'spade') {
        const player = this.player;
        if(!player.setStarsZhuanzhen) player.initStarsZhuanzhen();
        /**@param {String} skill*/
        const checkSkill = (skill) => {
            if(typeof skill !== 'string') return null;
            const skills =['starsliangyi','starssixiang','starsbazhen'];
            if(skills.includes(skill)) return skill;
            const setskill = 'stars' + skill;
            if(skills.includes(setskill)) return setskill;
            for(const str of skills) {
                if(skill.startsWith(str)) return str;
            }
            return null;
        };
        const newSkill = checkSkill(skill);
        if(newSkill === null) return player.setStarsZhuanzhen;
        /**@param {String} key*/
        const checkkey = (key) => {
            const suits = ['spade', 'heart', 'diamond','club'];
            const words = ['坎', '艮', '震', '巽', '离', '坤', '兑', '乾'];
            switch(newSkill) {
                case 'starsliangyi':
                    if(suits.includes(key)) {
                        for(const [suit, number] of player.setStarsZhuanzhen.liangyi) {
                            const suitsBlack = ['spade', 'club'];
                            const suitsWhite = ['heart', 'diamond'];
                            if(suitsBlack.includes(key) && suitsBlack.includes(suit)) return [suit, number];
                            if(suitsWhite.includes(key) && suitsWhite.includes(suit)) return [suit, number];
                        }
                        return [];
                    }
                    return [];
                case 'starssixiang':
                    if(suits.includes(key)) {
                        for(const [suit, number] of player.setStarsZhuanzhen.sixiang) {
                            if(suit === key) return [suit, number]
                        }
                        return [];
                    }
                    return [];
                case 'starsbazhen':
                    if(words.includes(key)) {
                        for(const [word, number] of player.setStarsZhuanzhen.bazhen) {
                            if(word === key) return [word, number]
                        }
                        return [];
                    }
                    return [];
                default:
                    return [];

            };
        };
        const newkey = checkkey(key);
        if(newkey.length < 2) return player.setStarsZhuanzhen;
        /**
         * @param {String} newSkill 
         * @param {Array} newkey
         * @returns {Array}
         */
        const resultToReturn = (newSkill, newkey) => {
            switch(newSkill) {
                case 'starsliangyi':
                    const suitsBlack = ['spade', 'club'];
                    const suitsWhite = ['heart', 'diamond'];
                    const liangyisuit = newkey[0], liangyiNum = newkey[1];
                    if(suitsBlack.includes(liangyisuit)) {
                        player.setStarsZhuanzhen.liangyi = player.setStarsZhuanzhen.liangyi.filter(item => item[0] !== 'spade' && item[0] !== 'club');
                    } else {
                        player.setStarsZhuanzhen.liangyi = player.setStarsZhuanzhen.liangyi.filter(item => item[0] !== 'heart' && item[0] !== 'diamond');
                    }
                    const liangyiprompt = setColor("「" + this.getSuitSymbol(liangyisuit) + liangyiNum + "」");
                    if(player.hasSkill(newSkill)) player.markSkill(newSkill);
                    game.log(player, '的', '#g【两仪】',  '移除了', liangyiprompt,  '。');
                    return player.setStarsZhuanzhen.liangyi;
                case 'starssixiang':
                    const sixiangsuit = newkey[0], sixiangNum = newkey[1];
                    const sixiangprompt = setColor("「" + this.getSuitSymbol(sixiangsuit) + sixiangNum + "」");
                    player.setStarsZhuanzhen.sixiang = player.setStarsZhuanzhen.sixiang.filter(item => item[0] !== sixiangsuit);
                    if(player.hasSkill(newSkill)) player.markSkill(newSkill);
                    game.log(player, '的', '#g【四象】',  '移除了', sixiangprompt,  '。');
                    return player.setStarsZhuanzhen.sixiang;
                case 'starsbazhen':
                    const bazhenword = newkey[0], bazhenNum = newkey[1];
                    const bazhenprompt = setColor("「" + bazhenword + bazhenNum + "」");
                    player.setStarsZhuanzhen.bazhen = player.setStarsZhuanzhen.bazhen.filter(item => item[0] !== bazhenword);
                    if(player.hasSkill(newSkill)) player.markSkill(newSkill);
                    game.log(player, '的', '#g【八阵】',  '移除了', bazhenprompt,  '。');
                    return player.setStarsZhuanzhen.bazhen;
                default:
                    return player.setStarsZhuanzhen;
            };
        };
        return resultToReturn(newSkill, newkey);
    };
    /**
     * 转阵技能的触发函数
     * @param {string} [skill='liangyi'] - 要触发的转阵技能类型，默认为'liangyi'(两仪)
     * @returns {Promise<Object>} 返回一个包含bool和skill属性的对象
     *   - bool: boolean类型，表示是否成功触发转阵
     *   - skill: string类型，表示触发的转阵技能名称
     * 
     * 函数功能说明：
     * 1. 根据传入的技能参数确定要触发的转阵类型（两仪/四象/八阵）
     * 2. 检查是否满足触发条件（如八阵需要使用牌点数为7的倍数等）
     * 3. 询问玩家是否要进行转阵操作
     * 4. 若玩家同意，则执行相应的转阵效果（失去体力/回复体力等）
     * 5. 返回操作结果供调用者判断是否需要更新转阵标记：player.updateStarsZhuanzhen();
     */
    async changeStarsZhuanzhen(skill ='liangyi'){
        const player = this.player;
        const map = {bool:false, skill:""};
        if(!player.setStarsZhuanzhen) return map;
        /**@param {String} skill*/
        const checkSkill = (skill) => {
            if(typeof skill !== 'string') return null;
            const skills =['starsliangyi','starssixiang','starsbazhen'];
            if(skills.includes(skill)) return skill;
            const setskill = 'stars' + skill;
            if(skills.includes(setskill)) return setskill;
            for(const str of skills) {
                if(skill.startsWith(str)) return str;
            }
            return null;
        };
        const newSkill = checkSkill(skill);
        if(newSkill === null) return map;
        let prompt = "";
        switch(newSkill) {
            case 'starsliangyi':
                prompt = setColor("〖转阵〗：是否要失去一点体力进行转阵？");
                break;
            case 'starssixiang':
                prompt = setColor("〖转阵〗：是否要回复一点体力进行转阵？");
                break;
            case 'starsbazhen':
                const bazhen_usedNum = player.setStarsZhuanzhen.bazhen_usedNum;//八阵已记录的点数
                const bazhen_useCardNum = player.setStarsZhuanzhen.bazhen_useCardNum;//八阵使用牌的点数和
                if (bazhen_useCardNum % 7 !== 0 || bazhen_usedNum.includes(bazhen_useCardNum) || bazhen_useCardNum === 0) return map;
                prompt = setColor("〖转阵〗：是否要失去一点体力进行转阵,并不可再以") + get.cnNumber(bazhen_useCardNum) + setColor("点，进行转阵？");
                break;
            default:
                return map;
        };
        const result = await player.chooseBool(prompt).set('ai', function() {
            if(newSkill ==='starssixiang') return true;
            return player.getAliveNum(1,'allFriends') > 0;
        }).forResult();
        if (result.bool) {
            map.bool = true;
            map.skill = newSkill;
            switch(newSkill) {
                case 'starsliangyi':
                    game.log(player, '选择了', '#g【两仪·转阵】', '。');
                    await player.loseHp(1);
                    break;
                case 'starssixiang':
                    game.log(player, '选择了', '#g【四象·转阵】', '。');
                    await player.recover(1);
                    break;
                case 'starsbazhen':
                    const bazhen_useCardNum = player.setStarsZhuanzhen.bazhen_useCardNum;//八阵使用牌的点数和
                    player.setStarsZhuanzhen.bazhen_usedNum.push(bazhen_useCardNum);//记录八阵选择的七的整倍数
                    game.log(player, '选择了', '#g【八阵·转阵】', '并记录了点数', bazhen_useCardNum, '。');
                    await player.loseHp(1);
                    break;
                default:
                    map.bool = false;
                    map.skill = "";
                    break;
            };
        }
        return map;
    };
    /** @param {GameEvent} event */
    liangyiFilter(event) {//调试成功
        const player = this.player;
        if(!player.setStarsZhuanzhen) return false;
        const cards = event.getd();
        if (!cards || cards.length === 0) return false;
        const bazhen = player.getStarsZhuanzhen("bazhen");
        const liangyi = player.getStarsZhuanzhen("liangyi");
        if(!Array.isArray(bazhen) || bazhen.length === 0) return false;
        if(!Array.isArray(liangyi) || liangyi.length === 0) return false;
        for(const card of cards) {
            if(card.suit && card.number) {
                for(const [suit, number] of liangyi) {
                    if(card.suit === suit && card.number === number) return true;
                }
            }
        }
        return false;
    };
    /**
     * @param {GameEvent} trigger
     * @returns {Promise<Object>} 
     */
    async costLiangyi(trigger) {//调试成功
        const map = {bool:false, count:{ red:0, black:0 }};
        const player = this.player;
        const liangyiFilter = player.liangyiFilter(trigger);
        if (!liangyiFilter) return map;
        const cards = trigger.getd();
        const liangyi = player.getStarsZhuanzhen("liangyi");
        let getCards = [];
        let Blackcount = 0, Redcount = 0;
        for (const card of cards) {
            if(card.suit && card.number) {
                for(const [suit, number] of liangyi) {
                    if(card.suit === suit && card.number === number) {
                        const color = get.color(card);
                        getCards.push(card);
                        if(color === 'black') Blackcount++;
                        if(color ==='red') Redcount++;
                    }
                }
            }
        }
        if(Blackcount > 0 || Redcount > 0) {
            const cardsfanyi = setColor("「" + getCards.map(card => get.translation(card)).join("丨") + "」");
            let useNum = Blackcount > 0 && Redcount > 0? 2 : Blackcount > 0 || Redcount > 0? 1 : 0;
            const prompt = setColor("〖两仪〗：现已有" + cardsfanyi + "进入弃牌堆，是否要发动"+ get.cnNumber(useNum) + "次〖两仪〗？");
            const result = await player.chooseBool(prompt).set('ai', function() {
                return true;
            }).forResult();
            if (result.bool) {
                map.bool = true;
                map.count.red = Redcount;
                map.count.black = Blackcount;
            }
        }
        return map;
    };
    /**
     * @param {GameEvent} trigger - 触发事件
     * @param {String} from - 牌堆来源，可选值为'top'(牌堆顶)或'bottom'(牌堆底)
     * @returns {Promise<Object>} 返回一个包含bool和cards属性的对象
     *   - bool: boolean类型，表示是否成功触发两仪技能
     *   - cards: Card[]类型，表示选择的卡牌数组
     * 函数功能说明：
     * 1. 检查是否满足两仪技能触发条件
     * 2. 根据from参数确定从牌堆顶还是牌堆底取牌
     * 3. 当from为'top'时，选择与八阵记录点数相同的牌
     * 4. 当from为'bottom'时，选择与八阵记录点数不同的牌
     * 5. 玩家最多可选择两张符合条件的牌
     * 6. 根据选择结果移除相应的两仪标记
     */
    async useLiangyi(trigger,from) {//调试成功
        const map = {bool:false, cards:[]};
        const player = this.player;
        const fromlist = ['top','bottom'];
        const liangyiFilter = player.liangyiFilter(trigger);
        if (!liangyiFilter || typeof from !== 'string' || !fromlist.includes(from)) return map;
        const bazhen = player.getStarsZhuanzhen("bazhen").length;
        const pileNum = ui.cardPile.childNodes.length;
        const chooseNum = from === 'top'? Math.min(pileNum, bazhen) : Math.min(pileNum, bazhen);
        if (chooseNum === 0) return map;
        const cards = from === 'top'? get.cards(chooseNum) : get.bottomCards(chooseNum);
        const prompt = from === 'top'? setColor("〖两仪·牌堆顶〗：选择至多两张与〖八阵〗记录点数相同的牌。") : setColor("〖两仪·牌堆底〗：选择至多两张与〖八阵〗记录点数不同的牌。");
        const result = await player.chooseCardButton(
            prompt, cards, [0, 2]
        ).set("filterButton", (button) => {
            const bazhen = player.getStarsZhuanzhen("bazhen");
            const numberlist = bazhen.map(item => item[1]);
            const num = get.number(button.link);
            if (from === 'top') {
                return numberlist.includes(num);
            } else {
                return !numberlist.includes(num);
            }
        }).set("ai", (button) => {
            return get.value(button.link);
        }).set('forced', true).forResult();
        if (result.bool) {
            const suit = from === 'top'? 'heart' :'spade';
            await player.removeStarsMark('liangyi', suit);
            map.bool = true;
            map.cards = result.links;
        }
        return map;
    };
    /** @param {Player} target */
    getSixiangSkill(target) {//调试成功
        const player = this.player;
        if(!player.setStarsZhuanzhen) player.initStarsZhuanzhen();
        const skills = ['starsxuanwu','starsqinglong','starszhuque','starsbaihu'];
        let result = [];
        for(const skill of skills) {
            if(target.hasSkill(skill)) {
                result.push(skill);
            }
        }
        return result;
    };
    /** @param {Player} target */
    canAddSixiangSkill(target) {//调试成功
        const player = this.player;
        if(!player.setStarsZhuanzhen) player.initStarsZhuanzhen();
        const skillsMap = {
            spade: 'starsxuanwu',
            heart: 'starsqinglong',
            diamond: 'starszhuque',
            club: 'starsbaihu'
        };
        const sixiang = player.getStarsZhuanzhen("sixiang");
        const result = [];
        for(const [suit, number] of sixiang) {
            if(suit && number) {
                if(!target.hasSkill(skillsMap[suit])) {
                    result.push(skillsMap[suit]);
                }
            }
        }
        return result;
    };
    /** @param {GameEvent} event */
    sixiangFilter(event,compareNum = 2) {//调试成功
        const player = this.player;
        if(typeof compareNum !== 'number' || compareNum <= 0) compareNum = 2;
        if(!player.setStarsZhuanzhen) return false;
        if (!event.source || !event.player) return false;
        if (!event.num || event.num <= 0) return false;
        const sixiang = player.getStarsZhuanzhen("sixiang");
        if(!Array.isArray(sixiang) || sixiang.length === 0) return false;
        const getSixiangSkill = player.getSixiangSkill(event.player);
        const canAddSixiangSkill = player.canAddSixiangSkill(event.player);
        return getSixiangSkill.length < compareNum && canAddSixiangSkill.length > 0;
    };
    /**
     * @param {GameEvent} trigger
     * @returns {Promise<Object>} 
     */
    async costSixiang(trigger,compareNum = 2) {//调试成功
        const map = {bool:false, skill:"", sixiang:[]};
        const player = this.player;
        if(!player.setStarsZhuanzhen) return map;
        const sixiangFilter = player.sixiangFilter(trigger,compareNum);
        if (!sixiangFilter) return map;
        const canAddSixiangSkill = player.canAddSixiangSkill(trigger.player);
        if(canAddSixiangSkill.length === 0) return map;
        const fanyi = "「" + canAddSixiangSkill.map(skill => get.translation(skill)).join("丨") + "」";
        const prompt = setColor("〖四象〗：是否令"+ get.translation(trigger.player) +"随机获得以下一个技能：" + fanyi + "？");
        const skillsMap = {
            starsxuanwu: 'spade',
            starsqinglong: 'heart',
            starszhuque: 'diamond',
            starsbaihu: 'club'
        };
        const result = await player.chooseBool(prompt).set('ai', () => {
            return get.attitude(player, trigger.player) >= 2;
        }).forResult();
        if (result.bool) {
            const skill = canAddSixiangSkill.randomGet();
            const suit = skillsMap[skill];
            let sixianglist = [];
            if(suit) {
                const sixiang = player.getStarsZhuanzhen("sixiang");
                for(const [s, n] of sixiang) {
                    if(s && n && s === suit) {
                        sixianglist = [s, n];
                        break;
                    }
                }
            }
            if(sixianglist.length) {
                await player.removeStarsMark('sixiang', sixianglist[0]);
            }
            map.bool = true;
            map.skill = skill;
            map.sixiang = sixianglist;
        }
        return map;
    };
    /** @param {GameEvent} event */
    bazhenFilter(event) {//调试成功
        const player = this.player;
        if(!player.setStarsZhuanzhen) return false;
        if(!event.filterCard || typeof event.filterCard !== "function") return false;
        const bazhen = player.getStarsZhuanzhen("bazhen");
        if(!Array.isArray(bazhen) || bazhen.length === 0) return false;
        const cards = player.getCards("hes");
        const hes_numlist = [...new Set(cards.map(card => get.number(card)))];
        const bazhen_map = player.getStarsZhuanzhen("bazhen_map");
        for(const [word, number] of bazhen) {
            const Vcard = {name: bazhen_map[word], nature: '', isCard: true, starsbazhen: true};
            if (hes_numlist.includes(number)) {
                if(event.filterCard(get.autoViewAs(Vcard, "unsure"), player, event)) return true;
            }
        }
        return false;
    };

    //-----------------------------分界线：以下是虚拟卡牌和杨戬的设定--------------------//
    /**
     * DIY卡牌 - 《随机应变》技能属性 - 卡牌来源：天弓司马昭
     * @param {boolean} bool - 为真刷新虚拟牌；否清除所有相关虚拟牌
     */
    updateZhaoXinCards(bool = true) {
        const player = this.player;
        if (get.itemtype(player) != "player") return;
        game.broadcastAll(function(player, bool) {
            const cleanUpVirtualCards = () => {
                const vCards = player.getCards("s", card => 
                    card.gaintag && card.gaintag.includes("sunzhaoxin_tag"));
                game.deleteFakeCards(vCards);
            };
            if (bool !== true) {
                cleanUpVirtualCards();
                return;
            }
            if (!player.storage.sunzhaoxinViewAs) {
                cleanUpVirtualCards();
                return;
            }
            const checksuijiyingbian = [];
            const setsuits = ['spade', 'heart', 'club', 'diamond'];
            const simazhaos = game.players.filter(o => o.hasSkill('sunzhaoxin') && player.inRange(o) && player !== o);
            for (const simazhao of simazhaos) {
                const handcards = simazhao.getCards('h');
                for (const card of handcards) {
                    const suit = get.suit(card, simazhao);
                    // 排除红桃和其他非法花色
                    if (suit !== 'heart' && setsuits.includes(suit)) {
                        checksuijiyingbian.push(card);
                    }
                }
            }
            if (checksuijiyingbian.length === 0) {
                cleanUpVirtualCards();
                return;
            }
            // 获取当前虚拟牌
            const vCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunzhaoxin_tag"));
            // 检查是否需要更新虚拟牌
            const needUpdate = vCards.length !== checksuijiyingbian.length || vCards.some(card => !checksuijiyingbian.some(cardx => cardx.cardid == card._cardid));
            if (needUpdate) {
                game.deleteFakeCards(vCards);
                player.directgains(game.createFakeCards(checksuijiyingbian), null, "sunzhaoxin_tag");
            }
            const nowVCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunzhaoxin_tag"));
            for (const card of nowVCards) {
                card.style.border = '3px solid red';
                card.style.boxShadow = '0 0 10px 5px red';
                const id = card._cardid;
                if (id) {
                    const cardx = checksuijiyingbian.find(cardx => cardx.cardid == id);
                    const owner = get.owner(cardx);
                    if (owner && get.itemtype(owner) == "player") {
                        const name = owner.name;
                        player.addGaintag(card, name);
                    }
                }
            }
        },player, bool);
    };
    /**
     * 神孙权技能《筹汐》更新虚拟牌
     * @param {boolean} bool - 为真刷新虚拟牌；否清除所有相关虚拟牌
     */
    updateChouXiCards(bool = true){
        const player = this.player;
        if (get.itemtype(player) != "player") return;
        game.broadcastAll(function(player, bool) {
            const cleanUpVirtualCards = () => {
                const vCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
                game.deleteFakeCards(vCards);
            };
            if (bool !== true) {
                cleanUpVirtualCards();
                return;
            }
            /** @type {Card[]} */
            const sCards = get.info("waterchouxi").getChouXiCards(player, "sCards");
            if (!sCards || sCards.length == 0) {
                cleanUpVirtualCards();
                return;
            }
            const vCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
            const needUpdate = vCards.length !== sCards.length || vCards.some(card => !sCards.some(cardx => cardx.cardid == card._cardid));
            if (needUpdate) {
                game.deleteFakeCards(vCards);
                player.directgains(game.createFakeCards(sCards), null, "watercangming_mark");
            }
            const nowVCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("watercangming_mark"));
            for (const card of nowVCards) {
                card.style.border = '3px solid red';
                card.style.boxShadow = '0 0 10px 5px red';
                const id = card._cardid;
                
                if (id) {
                    const cardx = sCards.find(cardx => cardx.cardid == id);
                    const owner = get.owner(cardx);
                    
                    if (owner && get.itemtype(owner) == "player") {
                        const name = owner.name;
                        player.addGaintag(card, name);
                    }
                }
            }
        },player, bool);
    };
    /**
     * 天弓司马师 - 更新"死士"属性标签卡牌。
     * @param {boolean} bool - 为真刷新虚拟牌；否清除所有相关虚拟牌
     */
    updateSanShiCards(bool = true) {
        const player = this.player;
        if (get.itemtype(player) != "player") return;
        game.broadcastAll(function(player, bool) {
            const cleanUpVirtualCards = () => {
                const vCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunsanshi_tag"));
                game.deleteFakeCards(vCards);
            };
            if (bool !== true) {
                cleanUpVirtualCards();
                return;
            }
            const cards = get.info("sunsanshi").getSanShiCards(player);
            if (!cards || cards.length == 0) {
                cleanUpVirtualCards();
                return;
            }
            const vCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunsanshi_tag"));
            const needUpdate = vCards.length !== cards.length || vCards.some(card => !cards.some(cardx => cardx.cardid == card._cardid));
            if (needUpdate) {
                game.deleteFakeCards(vCards);
                player.directgains(game.createFakeCards(cards), null, "sunsanshi_tag");
            }
            const nowVCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("sunsanshi_tag"));
            for (const card of nowVCards) {
                card.style.border = '3px solid red';
                card.style.boxShadow = '0 0 10px 5px red';
                const id = card._cardid;
                if (id) {
                    const cardx = cards.find(cardx => cardx.cardid == id);
                    const owner = get.owner(cardx);
                    
                    if (owner && get.itemtype(owner) == "player") {
                        const name = owner.name;
                        player.addGaintag(card, name);
                    }
                }
            }
        },player, bool);
    };
    /**
     * 召唤哮天犬并令其咬定一名你指定的角色。
     * @param {Player} target - 目标角色
     * @param {boolean} [isNext=true] 是否在目标角色的下家添加哮天犬，否则在目标角色的上家添加哮天犬
     */
    async addXiaoTian(target, isNext = true){
        const player = this.player;
        if (get.itemtype(player) !== "player" || get.itemtype(target) !== "player") return null;
        if (extGet.checkTargetHas(target,'杨戬')) return null;
        const xiaotian = 'TAF_boss_xiaotianquan';
        const info = lib.character[xiaotian] || get.character(xiaotian);
        if (!info) return null;
        const skills = info.skills || [];
        if (!skills || !Array.isArray(skills) || skills.length === 0 || !skills.includes('TAF_boss_shenzhi')) {
            return null;
        }
        /** @param {string} name @param {Player} target @param {boolean} isNext */
        const addPlayer = async (name, target, isNext) => {
            /**@type {Player[]} */
            const players = game.players.concat(game.dead);
            ui.arena.setNumber(parseInt(ui.arena.dataset.number) + 1);
            let position = !isNext ? parseInt(target.dataset.position) : parseInt(target.dataset.position) + 1;
            if (position == 0) position = players.length;
            players.forEach((value) => {
                if (parseInt(value.dataset.position) >= position) {
                    value.dataset.position = parseInt(value.dataset.position) + 1;
                }
            });
            /**@type {Player} */
            const player = ui.create.player(ui.arena).addTempClass('start');
            const id = get.id();
            player.playerid = id;
            if (_status.connectMode) {
                lib.playerOL[id] = player;
            } else {
                game.playerMap[id] = player;
            }
            if(!('TAF_boss_shenzhi' in player.storage)) player.storage['TAF_boss_shenzhi'] = [];
            if(!('TAF_boss_shenzhi_yaoding' in player.storage)) player.storage['TAF_boss_shenzhi_yaoding'] = 2;
            player.storage['TAF_boss_shenzhi'].push(target);
            if (name) player.init(name);
            game.players.push(player);
            player.dataset.position = position;
            game.arrangePlayers();
            return player;
        };
        /**@type {Player[]} */
        const players = game.players.concat(game.dead);
        game.broadcast(addPlayer, xiaotian, target, isNext);
        const xiaotianPlayer = await addPlayer(xiaotian, target, isNext);
        const firstSeat = players.find((value) => value.getSeatNum() == 1);
        if (firstSeat) {
            const targetSeat = target.getSeatNum();
            let seatNum = !isNext ? targetSeat == 1 ? players.length + 1 : targetSeat : targetSeat + 1;
            xiaotianPlayer.setSeatNum(seatNum);
            players.forEach((value) => {
                if (seatNum && value.getSeatNum() >= seatNum) {
                    value.setSeatNum(value.getSeatNum() + 1);
                }
            });
        }
        game.players.sort((a, b) => parseInt(a.dataset.position) - parseInt(b.dataset.position));
        const totalPlayers = game.players.length;
        if (totalPlayers === 1) {
            const singlePlayer = game.players[0];
            singlePlayer.previous = singlePlayer;
            singlePlayer.next = singlePlayer;
            singlePlayer.update();
        } else {
            for (let i = 0; i < totalPlayers; i++) {
                const currentPlayer = game.players[i];
                const previousPlayer = game.players[(i - 1 + totalPlayers) % totalPlayers];
                const nextPlayer = game.players[(i + 1) % totalPlayers];
                currentPlayer.previous = previousPlayer;
                currentPlayer.next = nextPlayer;
                currentPlayer.update();
            }
        }
        xiaotianPlayer.actionHistory = new Array(players[0].actionHistory.length).fill({
            useCard: [],
            respond: [],
            skipped: [],
            lose: [],
            gain: [],
            sourceDamage: [],
            damage: [],
            custom: [],
            useSkill: []
        });
        xiaotianPlayer.stat = new Array(players[0].stat.length).fill({
            card: {},
            skill: {},
            triggerSkill: {}
        });
        xiaotianPlayer.update();
        const firstChange = async () => {
            const bool = player.changeAttitude(xiaotianPlayer);
            xiaotianPlayer.node.identity.classList.remove('guessing');
            xiaotianPlayer.group = player.group;
            xiaotianPlayer.identityShown = true;
            xiaotianPlayer.ai.shown = 1;
            xiaotianPlayer.hp = 9;
            xiaotianPlayer.maxhp = 9;
            xiaotianPlayer.update();
        };
        await firstChange();
        game.log(player, "召唤了", xiaotianPlayer, "，并令其暂时咬定了", target, "。");
        if(xiaotianPlayer.getCards('h').length < 9) {
            await xiaotianPlayer.draw(9 - xiaotianPlayer.getCards('h').length);
        }
        return xiaotianPlayer;
    };
    /**
     * 播放卡牌相关音频并执行相应效果
     * 该方法用于播放指定卡牌的音频文件，支持随机播放多个音频变体，并可显示聊天信息和连线效果
     * 
     * @param {string|Card|Object} cardName - 卡牌名称或卡牌对象，用于确定音频文件名
     * @param {Player|Player[]} [targets] - 可选，目标玩家或玩家数组，用于显示连线效果
     * @param {string[]} [chatlist] - 可选，聊天语句数组，随机选择一条显示
     * @param {number} [maxNumber] - 可选，音频文件后缀的最大数字，用于生成随机音频路径
     * @returns {boolean} 成功执行返回true，否则返回false
     * 
     * 使用说明：
     * - 如果传入卡牌对象，会使用其name属性作为音频文件名
     * - 如果提供了聊天语句数组，会随机选择一条进行显示
     * - 如果提供了目标玩家，会绘制闪电连线效果
     * - 音频文件路径固定为 'extension/银竹离火/audio/cards/yangjianCards/'
     */
    async tryYJCardAudio(){
        const player = this.player;
        /**@type {string} */
        let audioName = undefined;
        /**@type {Player[]} */
        let newTargets = [];
        /**@type {string[]} */
        let newChatlist = [];
        /**@type {number} - 改文件路径下音频后缀数字最大值*/
        let newNumber = undefined;
        const updateArgs = () => {
            const args = Array.from(arguments);
            const players = args.filter(o => get.itemtype(o) === "player");
            if(players && players.length > 0) {
                newTargets = players;
            }
            const otherArgs = args.filter(o => !players.includes(o));
            for(let i = 0; i < otherArgs.length; i++) {
                const arg = otherArgs[i];
                if(i === 0) {
                    if(typeof arg === "string") {
                        audioName = arg;
                    } else if(get.itemtype(arg) === "card" || typeof arg === "object") {
                        audioName = arg.name;
                    }
                } else {
                    if(Array.isArray(arg) && arg.every(o => get.itemtype(o) === "player")) {
                        newTargets = arg;
                    } else if(Array.isArray(arg) && arg.every(o => typeof o === "string")) {
                        newChatlist = arg;
                    } else if(typeof arg === "string") {
                        newChatlist.push(arg);
                    } else if(typeof arg === "number") {
                        newNumber = arg;
                    }
                }
            }
            if(!audioName || typeof audioName !== "string") return false;
            return true;
        };
        let audioPath = '';
        if(!updateArgs(...arguments)) {
            return {
                args: Array.from(arguments),
                audioPath: '银竹离火/audio/cards/yangjianCards/null.mp3',
                result : [],
            }
        }
        const playAudio = async() => {
            if(newChatlist.length > 1) {
                let index = Math.floor(Math.random() * newChatlist.length);
                audioPath = audioName.replace(/\d+$/, '') + (index + 1);
                if(player && get.itemtype(player) === "player") {
                    player.chat(newChatlist[index]);
                }
            } else {
                if(newChatlist.length === 1) {
                    if(player && get.itemtype(player) === "player") {
                        player.chat(newChatlist[0]);
                    }
                }
                if(newNumber && typeof newNumber === "number") {
                    const audioSuffixArray = Array.from({length: newNumber}, (_, i) => i + 1);
                    audioPath = audioName.replace(/\d+$/, '') + audioSuffixArray[Math.floor(Math.random() * audioSuffixArray.length)];
                } else {
                    audioPath = audioName;
                }
            }
            const includes = `audio/cards/yangjianCards/${audioPath}`;
            const existingAudio = Array.from(ui.window.childNodes).filter((node) => {
                if (node.tagName === 'AUDIO' && node.src && node.src.includes(includes)) {
                    return true;
                } else {
                    return false;
                }
            });
            if(existingAudio.length > 0) {
                return ['已存在相同音频：', existingAudio, audioPath, false];
            } else {
                const result = await game.playAudio('..', 'extension', '银竹离火/audio/cards/yangjianCards', audioPath);
                return ['已成功添加音频：', result, audioPath, true];
            }
        };
        const line = () => {
            if(player && get.itemtype(player) === "player") {
                if(newTargets && newTargets.length > 0 && newTargets.every(o => get.itemtype(o) === "player")) {
                    player.line(newTargets, "thunder");
                }
            }
        };
        const result = await playAudio();
        line();
        return {
            args: Array.from(arguments),
            audioPath: '银竹离火/audio/cards/yangjianCards/' + audioPath + '.mp3',
            result : result,
        }
    };
    /**
     * 恢复玩家自身[装备区、判定区、势力、性别]
     * @example
     * game.me.sex = "female";
     * await game.me.changeGroup('wei');
     * await game.me.disableEquip(['equip1','equip2','equip3','equip4','equip5']);
     * await game.me.disableJudge();
     * await game.me.restoreSelf(['equip1','equip2','equip3','equip4','equip5']);
     */
    async restoreSelf(...args){
        const player = this.player;
        const info = get.character(player.name) || lib.character[player.name];
        const equips = ['equip1','equip2','equip3','equip4','equip5'];
        const setEquip = new Set();
        let setJudge = false;
        let setGroup = false;
        let setSex = false;
        const getGroup = () => {
            let group = player.group;
            if(info && info.group && typeof info.group === 'string') {
                const doubleGroup = info.doubleGroup || [];
                if(!doubleGroup.length) group = info.group;
            }
            return group;
        };
        const getSex = () => {
            let sex = player.sex;
            if(info && info.sex && typeof info.sex === 'string') sex = info.sex;
            return sex;
        };
        if(args.some(arg => typeof arg === 'boolean' && arg === true)){
            const hasDisabledSlot = [];
            for(const item of equips) {
                if(player.hasDisabledSlot(item)) hasDisabledSlot.push(item);
            }
            await player.enableEquip(hasDisabledSlot);
            if (player.isDisabledJudge()) await player.enableJudge();
            if (player.group !== getGroup()) await player.changeGroup(getGroup());
            if (player.sex !== getSex()) {
                player.sex = getSex();
                game.log(player, '将性别转换为', get.translation(player.sex), '性。');
            }
        } else {
            const checkArg  = (arg) =>{
                if(typeof arg === 'string') {
                    if(equips.includes(arg) && player.hasDisabledSlot(arg)) {
                        setEquip.add(arg);
                    } else if(arg === 'judge' && player.isDisabledJudge()) {
                        setJudge = true;
                    } else if(arg === 'group' && player.group !== getGroup()) {
                        setGroup = true;
                    } else if(arg === 'sex' && player.sex !== getSex()) {
                        setSex = true;
                    }
                } else if(typeof arg === 'number' && [1,2,3,4,5].includes(arg)) {
                    const slot = 'equip' + arg.toString();
                    if(player.hasDisabledSlot(slot)) setEquip.add(slot);
                }
            };
            for(const arg of args) {
                if(typeof arg === 'string') {
                    checkArg(arg);
                } else if(typeof arg === 'number') {
                    checkArg(arg);
                } else if(Array.isArray(arg)) {
                    arg.forEach(checkArg);
                }
            }
            if (setEquip.size > 0) await player.enableEquip([...setEquip]);
            if (setJudge) await player.enableJudge();
            if (setGroup) await player.changeGroup(getGroup());
            if (setSex) {
                player.sex = getSex();
                game.log(player, '将性别转换为', get.translation(player.sex), '性。');
            }
        }
        player.update();
        return player;
    };
    //-----------------------------分界线：以下是濒死临界值、自定义无某个阶段、势力转换技的设定--------------------//
    /**
     * 自定义濒死临界值的核心调用内容：历遍自身所有正在生效的设定有濒死临界值的技能，返回一个临界值数组。
     * @param {boolean} [global=false] - 设置为false 时 排除全局技能。
     * @returns {number []}
     * @example
     * game.me.getPlayerDyingNumList();
     */
    getPlayerDyingNumList(global = false){
        const player = this.player;
        if (get.itemtype(player) !== "player") return [];
        const globalSkills = global ? lib.skill.global : [];
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null).concat(globalSkills));
        const dyingNumlist = new Set();
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai.dyingNum) continue;
            const dyingNum = info.ai.dyingNum;
            if(typeof dyingNum === 'number') {
                dyingNumlist.add(dyingNum);
            } else if(typeof dyingNum === 'function') {
                const result = dyingNum(skill, player);
                if(typeof result === 'number') {
                    dyingNumlist.add(result);
                }
            }
        }
        return [...dyingNumlist].sort((a, b) => a - b);
    };
    /**
     * 获取玩家所有设置了濒死临界值的技能，并返回一个技能数组。
     * @param {boolean} [global=false] - 设置为false 时 排除全局技能。
     * @returns {string []}
     * @example
     * game.me.getSetDyingNumSkills();
     */
    getSetDyingNumSkills(global = true){
        const player = this.player;
        if (get.itemtype(player) !== "player") return [];
        const globalSkills = global ? lib.skill.global : [];
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null).concat(globalSkills));
        const getSkills = new Set();
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai.dyingNum) continue;
            const dyingNum = info.ai.dyingNum;
            if(typeof dyingNum === 'number') {
                getSkills.add(skill);
            } else if(typeof dyingNum === 'function') {
                const result = dyingNum(skill, player);
                if(typeof result === 'number') {
                    getSkills.add(skill);
                }
            }
        }
        return [...getSkills];
    };
    /**
     * 获取玩家的濒死临界值
     * @returns {number}
     * @example
     * game.me.getDyingNum();
     */
    getDyingNum() {
        const player = this.player;
        if (get.itemtype(player) !== "player") return 0;
        let dyingNum = 0;
        const original = () => {
            const dyingNumlist = player.getPlayerDyingNumList();
            if(dyingNumlist && Array.isArray(dyingNumlist) && dyingNumlist.length > 0) {
                const numlist = dyingNumlist.filter(o => typeof o === 'number');
                if(!numlist.length) return 0;
                return Math.round(Math.min(...numlist));
            }
            return 0;
        }
        const storage = () => {
            const item = '_yzlhDyingNum';
            if(!(item in player.storage)) return 0;
            const newnNum = player.storage[item];
            if(typeof newnNum === 'number') {
                return Math.round(newnNum);
            }
            return 0;
        };
        dyingNum = original();
        const result1 = game.checkMod(player, dyingNum, "yzlhDyingNumber", player);
        if(typeof result1 === 'number') {
            dyingNum = Math.round(result1);
        }
        dyingNum = dyingNum + storage();
        const result2 = game.checkMod(player, dyingNum, "yzlhDyingNumberResult", player);
        if(typeof result2 === 'number') {
            dyingNum = Math.round(result2);
        }
        return dyingNum;
    };
    /**
     * 获取玩家真实的勾玉沟槽总数 - 真实的体力值上限
     * @returns {number}
     * @example
     * game.me.getSmaxHp();
     */
    getSmaxHp() {
        const player = this.player;
        if (get.itemtype(player) !== "player") return 0;
        const maxHp = isNaN(player.maxHp) ? 0 : player.maxHp;
        let dyingNum = 0;
        const result = player.getDyingNum();
        if(result && typeof result === 'number') {
            dyingNum = result;
        }
        return Math.max(0, maxHp - dyingNum);
    };
    /**
     * 根据玩家自身拥有的总勾玉沟槽总数(真实体力值上限)，获取特定占比的勾玉数(用于AI策略调用)。
     * @param {number} [lx=2] - 系数或除数。
     * @param {boolean} [isCeil=true] - 是否向上取整。
     * @returns {number} 返回游戏内对应player.hp的数值
     * @description 用于AI策略调用
     * @example
     * // 获取玩家真实体力值上限的一半，对应的游戏内的player.hp
     * const num1 = game.me.getSmaxHpFraction(2);
     * if(game.me.hp < num1) {
     *     // 玩家体力值低于真实体力值上限的一半
     *     // 可以考虑用特定卡牌抵消伤害牌，防止受到伤害
     * }
     */
    getSmaxHpFraction(lx = 2, isCeil = true) {
        const player = this.player;
        let maxHp = 0, dyingNum = 0;
        const smaxHp = player.getSmaxHp();
        if(smaxHp && typeof smaxHp === 'number') {
            maxHp = smaxHp;
        } else {
            maxHp = isNaN(player.maxHp) ? 0 : player.maxHp;
        }
        const resultNum = player.getDyingNum();
        if(resultNum && typeof resultNum === 'number'){
            dyingNum = resultNum;
        }
        maxHp = Math.max(0, maxHp);
        if(maxHp <= 0) return 0;
        let newLx = 2;
        if(!lx || typeof lx != 'number') newLx = 2;
        if(lx <= 0) {
            newLx = 2;
        } else {
            newLx = lx;
        }
        if(newLx > 0 && newLx < 1) {
            const fraction = isCeil ? Math.ceil(maxHp * lx) : Math.floor(maxHp * lx);
            return fraction + dyingNum;
        } else if(newLx >= 1) {
            const fraction = isCeil ? Math.ceil(maxHp / lx) : Math.floor(maxHp / lx);
            return fraction + dyingNum;
        }
    };
    /**
     * 玩家更改濒死临界值。
     * @param {...(number | Player| boolean)} args 
     * @returns {GameEvent} 
     * @example 
     * game.me.changeDyingNum(-1);
     */
    changeDyingNum(...args){
        const player = this.player;
        let target = player, num = 1, global = false;
        for(const arg of args) {
            if(typeof arg === 'number') {
                num = Math.round(arg);
            } else if(get.itemtype(arg) === 'player') {
                target = arg;
            } else if(typeof arg === 'boolean') {
                global = arg;
            }
        }
        let next = game.createEvent("changeDyingNum");
        next.player = player;
        next.target = target;
        next.num = num;
        next.fromNum = undefined;
        next.toNum = undefined;
        next.setContent(async (event, trigger, player)=> {
            const { target } = event;
            const item = '_yzlhDyingNum';
            if(!(item in target.storage)) target.storage[item] = 0;
            event.result = {
                bool: false,
                target: target,
                targets: [target],
                fromNum: event.fromNum,
                toNum: event.toNum,
                num: event.num,
            };
            const maxHp = isNaN(target.maxHp) ? 0 : target.maxHp;
            let dyingNum = 0;
            const oldDyingNum = target.getDyingNum();
            if(oldDyingNum && typeof oldDyingNum === 'number') {
                dyingNum = oldDyingNum;
            }
            event.fromNum = dyingNum;
            event.result.fromNum = dyingNum;
            event.toNum = dyingNum;
            event.result.toNum = dyingNum;
            const goon = () => {
                if(event.num === 0) return false;
                if(dyingNum + event.num >= maxHp - 1) {
                    console.warn(`调整玩家${get.translation(target)}的濒死临界时，超过其体力值上限减一：${maxHp-1}，正在进行修正调整数值...`);
                    event.num = maxHp - 1 - dyingNum;
                    event.result.num = event.num;
                    if(event.num === 0) {
                        console.warn(`调整后参数为${event.num}，事件result.bool直接返回false`);
                        return false;
                    } else {
                        console.warn(`正确修正为${event.num}。`);
                        return true;
                    }
                }
                return true;
            };
            const bool = goon();
            if(bool) {
                event.trigger('changeDyingNuming');
                if(!event.num || typeof event.num !== 'number') {
                    event.num = 0;
                    event.result.num = event.num;
                }
                event.num = Math.round(event.num);
                if(event.num !== 0) {
                    if(dyingNum + event.num >= maxHp - 1) {
                        event.num = maxHp - 1 - dyingNum;
                        event.result.num = event.num;
                    }
                    if(event.num != 0) {
                        target.storage[item] += event.num;
                        const newNum = target.getDyingNum();
                        if(newNum !== 0) {
                            target.markSkill('_ThunderAndFire_updateDyingNumMark');
                        } else {
                            target.unmarkSkill('_ThunderAndFire_updateDyingNumMark');
                        }
                        event.toNum = newNum;
                        event.result.toNum = newNum;
                        const changeNum = event.fromNum - event.toNum;
                        if(changeNum == 0) {
                            const prompt = setColor(`的〖濒死临界值〗没有发生变化；当前〖濒死临界值〗为${event.toNum}。`);
                            game.log(target, prompt);
                        } else {
                            event.result.bool = true;
                            const numText = Math.abs(changeNum);
                            const prompt = changeNum > 0 ? `下调了${numText}点` : `上调了${numText}点`;
                            const prompt2 = setColor(`的〖濒死临界值〗${prompt}；当前〖濒死临界值〗为${event.toNum}。`);
                            if(target === player) {
                                game.log(player, prompt2);
                            } else {
                                game.log(player, `令`, target,  prompt2);
                            }


                        }
                        const checkGoDying = () => {
                            if (target.nodying || target.hp > newNum || target.isDying()) return false;
                            return true;
                        };
                        if(checkGoDying()) await target.dying(event);
                    }
                }
            }
            event.trigger('changeDyingNum');
        });
        return next;
    };
    /**
     * 自定义玩家的无某些阶段的核心调用内容：
     * @param {boolean} [global=false] - 设置为false 时 排除全局技能。
     * @returns {string []} 一个需要移除的阶段数组。
     * @example
     * game.me.getPlayerDisPhaseList();
     */
    getPlayerDisPhaseList(global = false){
        const player = this.player;
        const globalSkills = global ? lib.skill.global : [];
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null).concat(globalSkills));
        const disphaseList = [];
        const phaseList = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai.disPhase) continue;
            const disPhase = info.ai.disPhase;
            let newdisPhase = [];
            if(Array.isArray(disPhase)) {
                newdisPhase = disPhase.filter(i => typeof i === 'string' && phaseList.includes(i));
            } else if(typeof disPhase === 'string' && phaseList.includes(disPhase)) {
                newdisPhase = [disPhase];
            } else if (typeof disPhase === 'function') {
                const result = disPhase(skill, player);
                if(Array.isArray(result)) {
                    newdisPhase = result.filter(i => typeof i === 'string' && phaseList.includes(i));
                } else if(typeof result === 'string' && phaseList.includes(result)) {
                    newdisPhase = [result];
                }
            }
            if(newdisPhase.length) {
                disphaseList.push(...newdisPhase)
            }
        }
        return [...new Set(disphaseList)];
    };
    /**
     * 简化固定最大生命值设定
     * @example
     * game.me.getPlayerSetMaxHpResult();
     */
    getPlayerSetMaxHpResult(){
        const player = this.player;
        const result = { bool: false, skill: undefined, num: 0 };
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null));
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai.setMaxHp) continue;
            const item = info.ai.setMaxHp;
            let maxHp = item;
            if(typeof maxHp === 'function') {
                maxHp = item(skill, player);
            }
            if(typeof maxHp !== 'number' || Math.round(maxHp) <= 0) continue;
            if(Math.round(maxHp) > result.num) {
                result.bool = true;
                result.skill = skill;
                result.num = Math.round(maxHp);
            }
        }
        return result;
    };
    /**
     * 是否设置了谋些功能性的的技能标签
     * @param {'noTurnover'|'noLink'} tag 标签名
     * @example
     * game.me.getPlayerSetTagResult('noTurnover');
     * game.me.getPlayerSetTagResult('noLink');
     */
    getPlayerSetTagResult(tag){
        const player = this.player;
        const result = { bool: false, skill: undefined};
        if(!tag || typeof tag !== 'string') return result;
        const skills = [];
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null));
        let getTrue = 0, getFalse = 0;
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai[tag]) continue;
            const item = info.ai[tag];
            if(typeof item === 'boolean') {
                skills.push(skill);
                const tagResult = player.hasSkillTag(tag, null, { skill, player });
                if(tagResult !== void 0 && typeof tagResult === 'boolean') {
                    if(tagResult) getTrue++;
                    else getFalse++;
                } else {
                    if(item) getTrue++;
                    else getFalse++;
                }
            }
        }
        if(getTrue > getFalse && getTrue > 0) {
            result.bool = true;
            const sorted = skills.sort((a,b) => {
                if(get.priority(a) !== get.priority(b)) return get.priority(b) - get.priority(a);
                return allSkills.indexOf(a) - allSkills.indexOf(b);
            });
            result.skill = sorted[0];
        }
        return result;
    };
    /**
     * 获取不可被跳过的阶段列表
     * @example
     * game.me.getPlayerSetSkipList();
     */
    getPlayerSetSkipList(){
        const player = this.player;
        const phaseList = ['phaseZhunbei', 'phaseJudge', 'phaseDraw', 'phaseUse', 'phaseDiscard', 'phaseJieshu'];
        /**@type {Map<string, string[]>} */
        const skipList = new Map();
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null));
        const addSkill = (phase, skill) => {
            if(!skipList.has(phase)) skipList.set(phase, []);
            const list = skipList.get(phase);
            if(!list.includes(skill)) list.push(skill);
        };
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai.skipList) continue;
            const item = info.ai.skipList;
            if(typeof item === 'boolean' && item) {
                for(const phase of phaseList) addSkill(phase, skill);
            } else if(typeof item === 'string' && phaseList.includes(item)) {
                addSkill(item, skill);
            } else if(Array.isArray(item)) {
                const list = [...new Set(item)].filter(i => typeof i === 'string' && phaseList.includes(i));
                list.forEach(i => addSkill(i, skill));
            } else if(typeof item === 'function') {
                const getResult = item(skill, player);
                if(typeof getResult === 'boolean' && getResult) {
                    for(const phase of phaseList) addSkill(phase, skill);
                } else if(typeof getResult === 'string' && phaseList.includes(getResult)) {
                    addSkill(getResult, skill);
                } else if(Array.isArray(getResult)) {
                    const list = [...new Set(getResult)].filter(i => typeof i === 'string' && phaseList.includes(i));
                    list.forEach(i => addSkill(i, skill));
                }
            }
        }
        for(const [phase, list] of skipList) {
            list.sort((a,b) => {
                if(get.priority(a) !== get.priority(b)) return get.priority(b) - get.priority(a);
                return allSkills.indexOf(a) - allSkills.indexOf(b);
            });
        }
        return skipList;
    };
    /**
     * 获取玩家所有设定了神隐标签的技能
     * @param { string | boolean | null } [arg2=false] - 设置为false 时 不包括hidden技能(暗将)，包括不可见技能等。
     * @param { boolean | null} [arg3=false] - 设置为false 时 排除装备技能。
     * @param {boolean} [arg4=true] - 设置为false 时 将包含失效或被封印的技能。
     * @description 神隐技：规则：
     *  - 状态技：你/其他角色无法使用手牌指定其他角色/你为目标；直到达成以下任意一个条件解除此状态(回复一点体力并摸一张牌)：
     *  - ①游戏开始后：不足三名角色，或全部玩家均为处于「神隐」状态；②至少有三名角色体力值发生变化后；③存活的玩家每人至少弃置过四张牌后。
     */
    getShenYinSkills(arg2 = false, arg3 = false, arg4 = true){
        const player = this.player;
        const getRresult = [];
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(arg2, arg3, arg4));
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.shenyinSkill) continue;
            const bool = info.shenyinSkill;
            if(typeof bool === 'boolean' && bool) {
                getRresult.push(skill);
            } else if(typeof bool === 'function') {
                const result = bool(skill,player);
                if(typeof result === 'boolean' && result) {
                    getRresult.push(skill);
                }
            }
        }
        return getRresult;
    };
    /**
     * 获取玩家所有正在生效的技能中：羁绊技映射Map
     * @param { string | boolean | null } [arg2=false] - 设置为false 时 不包括hidden技能(暗将)，包括不可见技能等。
     * @param { boolean | null} [arg3=false] - 设置为false 时 排除装备技能。
     * @param {boolean} [arg4=true] - 设置为false 时 将包含失效或被封印的技能。
     * @returns {Object.<string, Player[]>} 返回一个对象，键为羁绊技能名称(string)，值为该技能对应的羁绊角色列表(Player[])。
     * @description 羁绊技：规则
     *  - 玩家释放此技能时，场上对应的羁绊角色均执行本技能增益效果。
     */
    getFettersSkillMap(arg2 = false, arg3 = false, arg4 = true){
        const player = this.player;
        return extGet.fettersSkillMap(player, arg2, arg3, arg4);
    };
    /**
     * 获取指定羁绊技能对应的场上现有的羁绊角色列表。
     * @param {string | boolean} skill - 指定的羁绊技能名称。若传入 true，则获取所有羁绊技能对应的全部羁绊角色。
     * @param { string | boolean | null } [arg2=false] - 设置为false 时 不包括hidden技能(暗将)，包括不可见技能等。
     * @param { boolean | null} [arg3=false] - 设置为false 时 排除装备技能。
     * @param {boolean} [arg4=true] - 设置为false 时 将包含失效或被封印的技能。
     * @returns {Player[]} 返回一个包含羁绊角色的玩家数组。
     * @description 基于 fettersSkillMap 的结果，筛选出指定技能关联的场上现有的羁绊角色列表。
     */
    getFettersCharacters(skill, arg2 = false, arg3 = false, arg4 = true){
        const player = this.player;
        return extGet.fettersSkillCharacters(skill, player, arg2, arg3, arg4);
    };
    /**
     * 势力转换技切换
     * @param {string} skill 
     */
    async changeGroupSkill(skill){
        const player = this.player;
        if(!extGame.checkisChangeGroupSkill(skill, player)) return;
        game.broadcastAll(async function(player, skill, extLib, extGame, extGet, extPlayer, extSkin) {
            const info = get.info(skill);
            /**@type {string[]} */
            const changeGroup = [... new Set(info.changeGroup)];
            const nowGroup = player.group;
            if(changeGroup.includes(nowGroup)) {
                const index = changeGroup.indexOf(nowGroup);
                const nextGroup = changeGroup[index < changeGroup.length - 1 ? index + 1 : 0];
                await player.changeGroup(nextGroup);
            } else {
                await player.changeGroup(changeGroup[0]);
                const nowGroup2 = player.group;
                const index2 = changeGroup.indexOf(nowGroup2);
                const nextGroup2 = changeGroup[index2 < changeGroup.length - 1 ? index2 + 1 : 0];
                await player.changeGroup(nextGroup2);
            }
            const changeSkinFunc = async () => {
                const changeSkins = info.changeSkins;
                if(changeSkins) {
                    if(Array.isArray(changeSkins) && changeSkins.length > 0 && changeSkins.every(item => typeof item === 'string')) {
                        const list = [... new Set(changeSkins)];
                        if(list.length === changeGroup.length) {
                            const SkinID = player.getSkinID();
                            if(list.includes(SkinID)) {
                                const nowGroup = player.group;
                                const index = changeGroup.indexOf(nowGroup);
                                const skin = list[index];
                                if(skin.includes(name)) {
                                    await player.changeSkins(skin);
                                }
                            }
                        }
                    } else if(typeof changeSkins === 'function') {
                        await info.changeSkins(skill, player);
                    }
                }
            };
            await changeSkinFunc();
        }, player, skill, extLib, extGame, extGet, extPlayer, extSkin);
    };

    //-----------------------------分界线：以下是本扩展十周年将灵装备的设定--------------------//
    /**
     * 根据附加技能ID获取拥有本技能的将灵装备ID
     * @param { GameEvent | string } event
     * @param { boolean } isHanzi 是否返回汉字
     */
    async getSznJLCardsName(event, isHanzi = false) {
        let str = undefined;
        let skillName;
        if(get.itemtype(event) === "event") {
            skillName = event.name;
        } else if(typeof event === "string") {
            skillName = event;
        }
        if(typeof skillName === "string") {
            const info = get.info(skillName);
            if(info && lib.skill[skillName]) {
                const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
                if(config) {
                    /**@type {Record<string, sznJLCards>} */
                    const getSznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
                    if(getSznJLCards) {
                        for (const cardName in getSznJLCards) {
                            const otherSkills = getSznJLCards[cardName].otherSkills;
                            if(otherSkills && otherSkills.includes(skillName)) {
                                if(!isHanzi) {
                                    str = cardName;
                                } else {
                                    const jlCardname = getSznJLCards[cardName].jlCardname;
                                    str = (jlCardname && typeof jlCardname === "string") ? jlCardname : undefined;
                                }
                            }
                        }
                    }
                }
            }
        }
        return str;
    };
    /**
     * 玩家将灵装备附加技能播报
     * @param {GameEvent | string} event
     */
    async popupSznJLCardsSkills(event) {
        const player = this.player;
        /**@type {string | undefined} */
        const name = await player.getSznJLCardsName(event, true);
        if(name && typeof name === "string") {
            player.$fullscreenpop(name, "fire");
        }
    };
    /**
     * 获取指定将灵装备的技能ID列表 或获取全部将灵装备的所有技能列表
     * @param {string | string[]} card 
     * @param {boolean} isOtherSkills - 是否仅获取附加技能列表。
     *   - `true`：仅返回 `otherSkills` 中的技能ID。
     *   - `false`（默认）：返回 `basicSkills` 和 `otherSkills` 中的技能ID。
     */
    async getSznJLCardsSkills(card = 'all', isOtherSkills = false) {
        /**@type {string[]} */
        const result = [];
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if (!config) return result;
        /**@type {Record<string, sznJLCards>} */
        const sznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
        if(!sznJLCards) return result;
        const cardsNames = Object.keys(sznJLCards);
        const hanziNames = Object.values(sznJLCards).map(card => card.jlCardname);
        /**@type {string[]} */
        let names = [];
        if(typeof card === "string") {
            if(card === 'all') {
                names = cardsNames;
            } else {
                if(cardsNames.includes(card) || hanziNames.includes(card)) {
                    names = [card];
                }
            }
        } else if(Array.isArray(card) && card.every(c => typeof c === "string")) {
            if(card.includes('all')) {
                names = cardsNames;
            } else {
                names = card.filter(c => cardsNames.includes(c) || hanziNames.includes(c));
            }
        }
        if(names.length === 0) return result;
        for(const cardName1 of names) {
            for(const cardName2 in sznJLCards) {
                if(cardName1 === cardName2 || cardName1 === sznJLCards[cardName2].jlCardname) {
                    const basicSkills = [...new Set(sznJLCards[cardName2].basicSkills)];
                    const otherSkills = [...new Set(sznJLCards[cardName2].otherSkills)];
                    if(isOtherSkills) {
                        for(const skill of otherSkills) {
                            if(!result.includes(skill)) result.push(skill);
                        }
                    } else {
                        for(const skill of basicSkills) {
                            if(!result.includes(skill)) result.push(skill);
                        }
                        for(const skill of otherSkills) {
                            if(!result.includes(skill)) result.push(skill);
                        }
                    }
                }
            }
        }
        return result;
    };
    /**
     * 玩家为指定的某一个将灵装备添加一个词条技能
     * @typedef {Object} sznJLCards - 将灵装备卡牌对象
     * @property {string} jlCardname - 装备汉字名称
     * @property {string} type - 装备类型（szn_equip）
     * @property {string} subtype - 装备子类型（szn_equip1、szn_equip2、szn_equip3）
     * @property {string[]} basicSkills - 基础技能ID列表
     * @property {string[]} otherSkills - 额外技能ID列表（经过去重和全局互斥处理后，最多保留2个）
     * @property {string} skillInfo - 将灵装备翻译
     * @property {Record<string, number>} probabilitySkills - 附加技能ID及对应触发概率数字number
     * @typedef {Object} JLotherTranslates - 将灵装备附加技能翻译文本对象
     * @property {string} [key] - 技能ID对应的翻译文本
     * @param {string} cardName - 将灵装备英文名称或汉字名称
     * @param {string} skill 
     * @param {number} setIndex -令此添加的一个技能替换原词条的位置 1 或 2
     */
    async addSznJLCardsSkill(cardName, skill, setIndex) {
        const player = this.player;
        const allSkills = sznJLGet.weaponSkills().concat(
            sznJLGet.armorSkills(),
            sznJLGet.giftSkills()
        );
        const result = [];
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if (!config) return result;
        /**@type {Record<string, sznJLCards>} */
        const sznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
        if(!sznJLCards) return result;
        const cardsNames = Object.keys(sznJLCards);
        const hanziNames = Object.values(sznJLCards).map(card => card.jlCardname);
        if(!cardsNames.includes(cardName) && !hanziNames.includes(cardName)) return result;
        /**@type {string[]} */
        let toAddskills = [];
        if(typeof skill === "string") {
            toAddskills = [skill];
        } else if(Array.isArray(skill) && skill.every(s => typeof s === "string")) {
            toAddskills = skill;
        }
        /**@type {string[]} */
        const getSznJLCardsSkills = await player.getSznJLCardsSkills('all',true);
        toAddskills = toAddskills.filter(skill => {
            const skillInfo = get.info(skill) || lib.skill[skill];
            if(!skillInfo) return false;
            return allSkills.includes(skill) && !getSznJLCardsSkills.includes(skill);
        });
        if(toAddskills.length !== 1) return result;
        const originalsznJLCards = {...sznJL武器牌, ...sznJL防具牌, ...sznJL宝物牌};
        const originalotherTranslates = { ...sznJLWeaponsInfo, ...sznJLArmorsInfo, ...sznJLGiftsInfo };
        for(const name in sznJLCards) {
            if(name === cardName || sznJLCards[name].jlCardname === cardName) {
                /**获取可添加的技能 */
                const getcanAddSkills = () => {
                    const result = toAddskills.filter(skill => {
                        const subtype = sznJLCards[name].subtype;
                        switch(subtype) {
                            case "szn_equip1":
                                return sznJLGet.weaponSkills().includes(skill);
                            case "szn_equip2":
                                return sznJLGet.armorSkills().includes(skill);
                            case "szn_equip3":
                                return sznJLGet.giftSkills().includes(skill);
                            default: 
                                return false;
                        }
                    });
                    return result;
                };
                const canAddSkills = getcanAddSkills();
                if(canAddSkills.length !== 1) continue;
                const oldOtherSkills = sznJLCards[name].otherSkills;
                /**
                 * 还原词条技能相关的所有信息
                 * @param {string[]} skills 
                 */
                const restoreSkills = async (skills) => {
                    const step1 = async () => {
                        sznJLCards[name].probabilitySkills = {};
                        sznJLCards[name].skillInfo = originalsznJLCards[name].skillInfo;
                        sznJLCards[name].otherSkills = originalsznJLCards[name].otherSkills;
                        const cardsInfo = get.info({name:name},false) || lib.card[name];
                        if(cardsInfo) {
                            lib.card[name]["probabilitySkills"] = {};
                            lib.card[name]["skillInfo"] = originalsznJLCards[name].skillInfo;//卡牌翻译还原
                            lib.card[name]["otherSkills"] = originalsznJLCards[name].otherSkills;//卡牌附加技能还原
                        }
                    };
                    await step1();
                    for(const skill of skills) {
                        lib.translate[skill + "_info"] = originalotherTranslates[skill + "_info"];//局内翻译还原
                        /**@type {JLotherTranslates} */
                        const otherTranslates = lib.config.mode_config["ThunderAndFire_sznJLCards"].otherTranslates;
                        if(otherTranslates && otherTranslates[skill + "_info"]) {
                            otherTranslates[skill + "_info"] = originalotherTranslates[skill + "_info"];//全局翻译储存还原
                            game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
                        }
                        const skillInfo = get.info(skill) || lib.skill[skill];
                        if(skillInfo) {//技能还原
                            if (!lib.skill[skill]["probability"]) lib.skill[skill]["probability"] = 0;
                            lib.skill[skill]["probability"] = 0;
                            const originalFilter = extLib.storage['_SznJLCards'][skill];
                            if(originalFilter && typeof originalFilter === "function") {
                                lib.skill[skill]["filter"] = new Proxy(originalFilter, {
                                    apply(target, thisArg, argumentsList) {
                                        const probability = get.info(skill).probability;
                                        const result = Reflect.apply(target, thisArg, argumentsList);
                                        if(probability <= 0) return false;
                                        if (Math.random() <= probability / 100) {
                                            return result;
                                        } else {
                                            return false;
                                        }
                                    },
                                });
                            }
                        }
                    }
                };
                await restoreSkills(oldOtherSkills);
                let endOtherSkills = [];
                if(oldOtherSkills.length < 1) {
                    endOtherSkills = canAddSkills;
                } else {
                    if(oldOtherSkills.length === 1) {
                        const oldskill = oldOtherSkills[0];
                        if(setIndex && typeof setIndex === "number") {
                            if(setIndex === 1) {
                                endOtherSkills = [canAddSkills[0], oldskill];
                            } else if(setIndex === 2) {
                                endOtherSkills = [oldskill, canAddSkills[0]];
                            } else {
                                endOtherSkills = [oldskill, canAddSkills[0]];
                            }
                        } else {
                            endOtherSkills = [oldskill, canAddSkills[0]];
                        }
                    } else {
                        const oldskill1 = oldOtherSkills[0];
                        const oldskill2 = oldOtherSkills[1];
                        if(setIndex && typeof setIndex === "number") {
                            if(setIndex === 1) {
                                endOtherSkills = [canAddSkills[0], oldskill2];
                            } else if(setIndex === 2) {
                                endOtherSkills = [oldskill1, canAddSkills[0]];
                            } else {
                                endOtherSkills = [oldskill2, canAddSkills[0]];
                            }
                        } else {
                            endOtherSkills = [oldskill2, canAddSkills[0]];
                        }
                    }
                }
                if(endOtherSkills.length > 0) {
                    sznJLCards[name].otherSkills = endOtherSkills;
                    const cardsInfox = get.info({name:name},false) || lib.card[name];
                    if(cardsInfox) {
                        lib.card[name]["otherSkills"] = endOtherSkills;
                    }
                    /**
                     * 更新词条技能相关的所有信息
                     * @param {string[]} endOtherSkills 
                     */
                    const updateSkills = async (endOtherSkills) => {
                        const addstrList = [];
                        for(let i = 0; i < endOtherSkills.length; i++) {
                            const index = i + 1;
                            const indexstr = index.toString();
                            const num = index * 30;
                            const numstr = num.toString();
                            const skillName = endOtherSkills[i];

                            const originalskillInfo = originalotherTranslates[skillName + "_info"];
                            const newInfo = originalskillInfo.replace("X", numstr);
                            lib.translate[skillName + "_info"] = newInfo;//局内翻译更新
                            /**@type {JLotherTranslates} */
                            const otherTranslates = lib.config.mode_config["ThunderAndFire_sznJLCards"].otherTranslates;
                            if(otherTranslates && otherTranslates[skillName + "_info"]) {//全局翻译储存更新
                                otherTranslates[skillName + "_info"] = newInfo;
                                game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
                            }
                            const cleanInfo = newInfo.replace(/[\s。\.]+$/, '');
                            const addstr = indexstr + "." + cleanInfo;
                            addstrList.push(addstr);

                            const probabilitySkills = sznJLCards[name].probabilitySkills;
                            if(!probabilitySkills[skillName]) sznJLCards[name].probabilitySkills[skillName] = 0;
                            sznJLCards[name].probabilitySkills[skillName] = num;//新设触发概率
                            const cardsInfo = get.info({name:name},false) || lib.card[name];
                            if(cardsInfo) {
                                const cardProbabilitySkills = cardsInfo.probabilitySkills;
                                if(!cardProbabilitySkills) {
                                    lib.card[name]["probabilitySkills"] = {};
                                    lib.card[name]["probabilitySkills"][skillName] = num;
                                } else {
                                    lib.card[name]["probabilitySkills"][skillName] = num;
                                }
                            }

                            const skillInfo = get.info(skillName) || lib.skill[skillName];
                            if(skillInfo) {//技能更新
                                if (!lib.skill[skillName]["probability"]) lib.skill[skillName]["probability"] = 0;
                                lib.skill[skillName]["probability"] = num;
                                const originalFilter = extLib.storage['_SznJLCards'][skillName];
                                if(originalFilter && typeof originalFilter === "function") {
                                    lib.skill[skillName]["filter"] = new Proxy(originalFilter, {
                                        apply(target, thisArg, argumentsList) {
                                            const probability = get.info(skillName).probability;
                                            const result = Reflect.apply(target, thisArg, argumentsList);
                                            if(probability <= 0) return false;
                                            if (Math.random() <= probability / 100) {
                                                return result;
                                            } else {
                                                return false;
                                            }
                                        },
                                    });
                                }
                            }
                        }
                        if(addstrList.length > 0) {
                            const marker = "附加属性：";
                            const equipInfo = sznJLCards[name].skillInfo;
                            const bool = equipInfo.includes(marker);
                            let baseInfo;
                            if(bool) {
                                const index = equipInfo.indexOf(marker);
                                baseInfo = equipInfo.substring(0, index + marker.length);
                            } else {
                                baseInfo = equipInfo + "附加属性：";
                            }
                            const addstr = addstrList.join("；");
                            const end = "。";
                            const endInfo = baseInfo + addstr + end;
                            sznJLCards[name].skillInfo = endInfo;
                            lib.translate[name + + "_info"] = endInfo;
                            const cardsInfo = get.info({name:name},false) || lib.card[name];
                            if(cardsInfo) {
                                const getCardInfo = lib.card[name]["skillInfo"];
                                if(getCardInfo) {
                                    lib.card[name]["skillInfo"] = endInfo;
                                } else {
                                    lib.card[name]["skillInfo"] = endInfo;
                                }
                            }
                        }
                    };
                    await updateSkills(endOtherSkills);
                };
                for(const skill of endOtherSkills) {
                    if(!result.includes(skill)) result.push(skill);
                }
                /**检索场上是否有装备着该将灵装备的玩家，更新并替换所有将灵装备 */
                const checkFieldJLCards = async () => {
                    const players = game.players.filter(Boolean).sortBySeat(player);
                    if(players && players.length) {
                        for(const player of players) {
                            const cards = player.getSznJLCards(name);
                            if(cards.length) {
                                const suit = get.suit(cards[0]), number = get.number(cards[0]);
                                const newCard = game.createCard(name, suit, number);
                                if(newCard) {
                                    await player.$gain2(newCard);
                                    await player.equipSznJLCard(newCard,true);
                                }
                            }
                        }
                    }
                };
                await checkFieldJLCards();
            }
        }
        game.saveConfig("sznJLCards", sznJLCards, "ThunderAndFire_sznJLCards");
        return result;
    };
    /**
     * 玩家装备将灵装备卡牌
     * @param {Card | VCard} card 
     * @param {boolean} [todelete] -是否删除原有装备，默认不删除，并替换将原装备牌，将原装备置入弃牌堆。
     */
    async equipSznJLCard(card, todelete = false) {
        const player = this.player;
        let newCard = undefined;
        if(get.itemtype(card) == "card") {
            newCard = card;
        } else if (card.cards && card.cards.length > 0) {
            const cards = card.cards;
            if(get.itemtype(cards[0]) == "card") {
                newCard = cards[0];
            }
        }
        if(!newCard || newCard === undefined || get.itemtype(newCard) !== "card") return;
        const subtype = get.subtype(newCard);
        if(!subtype || !["szn_equip1", "szn_equip2", "szn_equip3"].includes(subtype)) {
            await player.discard(newCard);
        } else {
            const step1 = async () => {
                let jlNode = player.node.JLequips;
                if (!jlNode) {
                    //jlNode = player.node.JLequips = ui.create.div(".JLequips", player);
                    player.node.JLequips = document.createElement('div')
                }
            };
            await step1();
            const step2 = async () => {
                const container = player.node.JLequips;
                const getJLCards = Array.from(container.childNodes);
                const getsubtypeNum = (card) => {
                    switch(get.subtype(card)){
                        case "szn_equip1":return 1;
                        case "szn_equip2":return 2;
                        case "szn_equip3":return 3;
                        default: return 0;
                    }
                }
                const canEquipNum = 3;
                const oldCards = getJLCards.filter(card => get.subtype(card) === subtype);
                if(oldCards.length) {
                    const disfragment = document.createDocumentFragment();
                    for(const oldCard of oldCards) {
                        const info = get.info(oldCard);
                        if(info) {
                            const basicSkills = info.basicSkills;
                            const otherSkills = info.otherSkills;
                            if(basicSkills && basicSkills.length > 0) {
                                const name = get.name(newCard), name2 = get.name(oldCard);
                                if(name !== "szn_tongtianfalu") {
                                    await player.removeSkill(basicSkills);
                                }
                            }
                            if(otherSkills && otherSkills.length > 0) {
                                await player.removeSkill(otherSkills);
                            }
                        }
                        disfragment.appendChild(oldCard);
                    }
                    player.node.handcards1.appendChild(disfragment);
                    player.directgains(player.getCards("hs"), null);
                    if (!todelete) {
                        await player.discard(oldCards);//待定
                    } else {
                        const findCards = player.getCards("hs").filter(card => oldCards.includes(card));
                        for(const card of findCards) {
                            card.fix();
                            card.remove();
                            card.destroyed = true;
                        }
                    }
                    game.updateRoundNumber();
                    game.delayx();
                    player.update();
                    ui.clear();
                }
                const otherCards = getJLCards.filter(card => !oldCards.includes(card));
                const allCards = [newCard, ...otherCards].sort((a, b) => getsubtypeNum(a) - getsubtypeNum(b));
                const fragment = document.createDocumentFragment();
                for(const card of allCards) {
                    fragment.appendChild(card);
                }
                player.node.JLequips.appendChild(fragment);
                await player.addSkill("sznJLCardsMark");
                await player.markSkill("sznJLCardsMark");
            };
            await step2();
            /** 添加技能*/
            const step3 = async () => {
                const allCards = Array.from(player.node.JLequips.childNodes);
                for(const card of allCards) {
                    const info = get.info(card);
                    if(info) {
                        const basicSkills = info.basicSkills;
                        const otherSkills = info.otherSkills;
                        if(basicSkills && basicSkills.length > 0) {
                            await player.addSkill(basicSkills);
                        }
                        if(otherSkills && otherSkills.length > 0) {
                            await player.addSkill(otherSkills);
                        }
                    }
                }
            };
            await step3();
        }
    };
    /**
     * 获取玩家装备着的将灵装备卡牌
     * @param {string | number} [arg] -如果是数字则返回对应副类型的将灵装备卡牌
     */
    getSznJLCards(arg){
        const player = this.player;
        let jlNode = player.node.JLequips;
        /**@type {Card[]} */
        const getJLcards = [];
        if (!jlNode) {
            return getJLcards;
        } else {
            const getsubtypeNum = (card) => {
                switch(get.subtype(card)){
                    case "szn_equip1":return 1;
                    case "szn_equip2":return 2;
                    case "szn_equip3":return 3;
                    default: return 0;
                }
            }
            /**@type {Card[]} */
            const jlCards = Array.from(player.node.JLequips.childNodes).filter(card => {
                const name = get.name(card);
                const name2 = lib.translate[name];
                const subtypex = get.subtype(card);
                const subtypexNum = getsubtypeNum(card);
                const bool = ["szn_equip1", "szn_equip2", "szn_equip3"].includes(subtypex);
                if(arg) {
                    if(typeof arg === "string") {
                        if(bool) {
                            return subtypex === arg || name === arg || name2 === arg;
                        } else {
                            return false;
                        }
                    } else if(typeof arg === "number") {
                        if(bool) {
                            return subtypexNum === arg;
                        } else {
                            return false;
                        }
                    } else {
                        return bool;
                    }
                } else {
                    return bool;
                }
            });
            return jlCards;
        }
    };
    /**
     * 判定玩家是否装备着将灵卡牌
     * @param {string | number} [arg] -如果是数字则返回对应副类型的将灵装备卡牌
     */
    hasSznJLCard(arg){
        const player = this.player;
        const getJLcards = player.getSznJLCards(arg);
        return getJLcards.length > 0;
    };
    async chooseSznJLCard() {
        const player = this.player;
        const originalsznJLCards = {...sznJL武器牌, ...sznJL防具牌,...sznJL宝物牌};
        const cardsNames = Object.keys(originalsznJLCards);
        const jlcards = cardsNames.map(name => {
            switch(name) {
                case "szn_bawangjingleigong":
                    return game.createCard(name, 'spade', 12);//霸王惊雷弓
                case "szn_bowenlengyandao":
                    return game.createCard(name, 'diamond', 2);//波纹冷焰刀
                case "szn_yupeinichang":
                    return game.createCard(name, 'diamond', 2);//羽帔霓裳
                case "szn_jinyinshikui":
                    return game.createCard(name, 'club', 12);//锦银狮盔
                case "szn_tongtianfalu":
                    return game.createCard(name, 'spade', 13);//通天法纂
                case "szn_danxinhanqing":
                    return game.createCard(name, 'heart', 1);//丹心汗青
            }
        });
        game.cardsGotoOrdering(jlcards);
        const prompt = setColor("〖将灵装备〗：请选择要装备的将灵装备：");
        const list = [prompt];
        const szn_equip1Cards = jlcards.filter(card => get.subtype(card) === "szn_equip1");
        const szn_equip2Cards = jlcards.filter(card => get.subtype(card) === "szn_equip2");
        const szn_equip3Cards = jlcards.filter(card => get.subtype(card) === "szn_equip3");
        let chooseNum = 0;
        if(szn_equip1Cards.length > 0) {
            list.push('武器牌'); 
            list.push(szn_equip1Cards);
            chooseNum++;
        }
        if(szn_equip2Cards.length > 0) {
            list.push('防具牌'); 
            list.push(szn_equip2Cards);
            chooseNum++;
        }
        if(szn_equip3Cards.length > 0) {
            list.push('宝物牌');
            list.push(szn_equip3Cards);
            chooseNum++;
        }
        let AIchooseCards = [];
        if(szn_equip1Cards.length > 0) {
            const cardx = szn_equip1Cards.randomGet();
            AIchooseCards.push(cardx);
        }
        if(szn_equip2Cards.length > 0) {
            const cardx = szn_equip2Cards.randomGet();
            AIchooseCards.push(cardx);
        }
        if(szn_equip3Cards.length > 0) {
            const cardx = szn_equip3Cards.randomGet();
            AIchooseCards.push(cardx);
        }
        const result = await player.chooseButton(list, [1, chooseNum]).set('filterButton', (button, player) => {
            const card = button.link;
            const selected = ui.selected.buttons;
            if (selected.length === 0) return true;
            const selectedCards = selected.map(button => button.link);
            for (const c of selectedCards) {
                if(szn_equip1Cards.includes(c) && szn_equip1Cards.includes(card)) return false;
                if(szn_equip2Cards.includes(c) && szn_equip2Cards.includes(card)) return false;
                if(szn_equip3Cards.includes(c) && szn_equip3Cards.includes(card)) return false;
            }
            return true;
        }).set('ai', (button) => {
            const card = button.link;
            return AIchooseCards.includes(card);
        }).forResult();
        if (result.bool) {
            const cards = result.links;
            if(cards.length){
                for(const card of cards) {
                    await player.$gain2(card);
                    await player.equipSznJLCard(card,true);
                }
            }
            const otherCards = jlcards.filter(card => !cards.includes(card));
            for(const card of otherCards) {
                card.fix();
                card.remove();
                card.destroyed = true;
            }
        } else {
            for(const card of jlcards) {
                card.fix();
                card.remove();
                card.destroyed = true;
            }
        }
        return result;
    };
    /**
     * 为指定的已装备的将灵装备(一个或多个)添加词条技能，随机从未拥有的词条的技能选出三个
     * @param {string | number} [arg] -如果是数字则返回对应副类型的将灵装备卡牌
     * @returns 
     */
    async addSznJLCardsSkills(arg) {
        const player = this.player;
        const hasSznJLCard = player.hasSznJLCard(arg);
        if(!hasSznJLCard) return;
        /**@type {Card[]} */
        const jlcards = player.getSznJLCards(arg);
        if(jlcards.length > 0) {
            const getsubtypeNum = (card) => {
                switch(get.subtype(card)){
                    case "szn_equip1":return 1;
                    case "szn_equip2":return 2;
                    case "szn_equip3":return 3;
                    default: return 0;
                }
            };
            const getCanToAddSkills = async (card) => {
                const subtypex = get.subtype(card);
                /**@type {string[]} */
                const getSznJLCardsSkills = await player.getSznJLCardsSkills('all',true);
                switch(subtypex) {
                    case "szn_equip1":
                        return sznJLGet.weaponSkills().filter(skill => !getSznJLCardsSkills.includes(skill));
                    case "szn_equip2":
                        return sznJLGet.armorSkills().filter(skill => !getSznJLCardsSkills.includes(skill));
                    case "szn_equip3":
                        return sznJLGet.giftSkills().filter(skill => !getSznJLCardsSkills.includes(skill));
                    default: 
                        return [];
                }
            };
            let availableCards = jlcards.slice().sort((a, b) => getsubtypeNum(a) - getsubtypeNum(b));
            while(availableCards.length > 0) {
                const prompt = setColor('〖将灵装备〗：请为一个将灵装备为其添加词条：');
                const result = await player.chooseCardButton( prompt, availableCards, [1, 1]).set("filterButton", (button) => {
                    return true;
                }).set("ai", (button) => {
                    return 1;
                }).forResult();
                if (result.bool) {
                    const card = result.links[0];
                    const skilllists = [];
                    const getskills = await getCanToAddSkills(card);
                    let selectedSkills = [];
                    if (getskills && getskills.length > 0) {
                        const tempSkills = [...getskills];
                        for (let i = tempSkills.length - 1; i > 0; i--) {
                            const j = Math.floor(Math.random() * (i + 1));
                            [tempSkills[i], tempSkills[j]] = [tempSkills[j], tempSkills[i]];
                        }
                        selectedSkills = tempSkills.slice(0, 3);
                    }
                    if (selectedSkills.length > 0) {
                        for (const skill of selectedSkills) {
                            const name = lib.translate[skill] || '无';
                            const info = lib.translate[skill + '_info'] || '无';
                            const str = setColor("〖"+name+"〗：" + info);
                            skilllists.push(str);
                        }
                    }
                    if (skilllists.length > 0) {
                        const toRemove = async () => {
                            const result = {bool: false, choice: null, }
                            const oldOtherSkills = get.info(card).otherSkills;
                            if(oldOtherSkills && oldOtherSkills.length >=2) {
                                result.bool = true;
                                const skilllists = [];
                                for(const skill of oldOtherSkills) {
                                    const name = lib.translate[skill] || '无';
                                    const info = lib.translate[skill + '_info'] || '无';
                                    const str = setColor("〖"+name+"〗：" + info);
                                    skilllists.push(str);
                                }
                                const cardName = get.translation(card);
                                const randomIndex = Math.floor(Math.random() * skilllists.length);
                                const prompt2 = setColor('〖将灵装备〗：请为〖'+cardName+'〗选择要替换的词条：');
                                const result_choice = await player.chooseButton([prompt2,
                                    [skilllists.map((item, i) => {return [i, item];}),"textbutton",],
                                ]).set("filterButton", function (button) {
                                    return true;
                                }).set("selectButton", 1).set("ai",  (button) => {
                                    return button.link === randomIndex;
                                }).forResult();
                                if (result_choice.bool) {
                                    result.choice = result_choice.links[0] + 1;
                                }
                            }
                            return result;
                        };
                        const toRemoveResult = await toRemove();
                        const toadd = async (setIndex) =>{
                            const randomIndex = Math.floor(Math.random() * skilllists.length);
                            const cardName = get.translation(card);
                            const prompt2 = setColor('〖将灵装备〗：请为〖'+cardName+'〗添加词条：');
                            const result_choice = await player.chooseButton([prompt2,
                                [skilllists.map((item, i) => {return [i, item];}),"textbutton",],
                            ]).set("filterButton", function (button) {
                                return true;
                            }).set("selectButton", 1).set("ai",  (button) => {
                                return button.link === randomIndex;
                            }).forResult();
                            if (result_choice.bool) {
                                const index = availableCards.indexOf(card);
                                if (index > -1) {
                                    availableCards.splice(index, 1);
                                }
                                const skill = selectedSkills[result_choice.links[0]];
                                await player.addSznJLCardsSkill(get.name(card), skill, setIndex);
                            }
                        };
                        if (toRemoveResult.bool) {
                            const choice = toRemoveResult.choice;
                            if(choice === null) {
                                const index = availableCards.indexOf(card);
                                if (index > -1) {
                                    availableCards.splice(index, 1);
                                }
                            } else {
                                await toadd(choice);
                            }
                        } else {
                            await toadd(2);
                        }
                    } else {
                        const index = availableCards.indexOf(card);
                        if (index > -1) {
                            availableCards.splice(index, 1);
                        }
                    }
                } else {
                    break;
                }
            }
        }
    };

    //-----------------------------分界线：以下是本扩展自定义事件等设定--------------------//
    /**
     * 任意牌，或任意牌其中X张牌/无牌，当作某某卡牌合法的使用或打出！
     * @param  {...string|Card|Card[]|VCard|VCard[]|boolean|number[]|number} args 
     * @returns {GameEvent}
     * @example
     * await game.me.viewAsToUse('sha', 'hs', 'nodistance', 'nocount', 'noaddCount');
     */
    viewAsToUse(...args) {
        const player = this.player;
        let next = game.createEvent("viewAsToUse");
        next.type = "viewAsToUse";
        next.player = player;
        next.forced = false;
        next.viewAs = undefined;
        next.card = undefined;
        next.cards = [];
        next.targets = [];
        next.selectCard = [1,1];
        next.position = "h";
        next.distance = true;//是否考虑卡牌使用距离限制
        next.count = true;//是否考虑卡牌使用次数限制
        next.addCount = true;;//是否计入使用次数
        next.directHit = [];//不可被谁响应
        next.directHitFunc = (card, player, targets) => [];
        next.skill = undefined;
        next.backupSkill = "viewAsToUse";
        next.prompt = undefined;
        next.precontent = async function (event, trigger, player) {};
        next.prerespond = async function (result, player) {};
        next.onuse = async function (result, player) {};
        next.onrespond = async function (event,player) {};
        next.ai = undefined;
        next.getCopyCards = [];
        if(args.length) {
            const firstArg = args[0];
            const remainingArgs = args.slice(1);
            if(remainingArgs.length) {
                const strs = remainingArgs.filter(arg => typeof arg === 'string');
                if (strs.length > 0) {
                    const positionlist = ["h", "e", "s"];
                    function getCombinationStrings(arr) {
                        const result = [""];
                        for (let i = 0; i < arr.length; i++) {
                            const current = arr[i];
                            const len = result.length;
                            for (let j = 0; j < len; j++) {
                                result.push(result[j] + current);
                            }
                        }
                        return result.filter(s => s.length > 0);
                    }
                    const combinations = getCombinationStrings(positionlist);
                    for(const arg of strs) {
                        if (arg == "nodistance") {
                            next.distance = false;
                        } else if (arg == "nocount") {
                            next.count = false;
                        } else if (arg == "noaddCount") {
                            next.addCount = false;
                        } else if (combinations.includes(arg)) {
                            next.position = arg;
                            next.cards = player.getCards(arg);
                        } else {
                            next.prompt = arg;
                        }
                    }
                }
                const funcs = remainingArgs.filter(arg => typeof arg === 'function');
                if (funcs.length > 0) {
                    for(let i = 0; i < funcs.length; i++) { 
                        if(i === 0) next.precontent = funcs[i];
                        if(i === 1) next.onuse = funcs[i];
                        if(i === 2) next.onrespond = funcs[i];
                    }
                }
                const otherArgs = remainingArgs.filter(arg => typeof arg !== 'function' && typeof arg !== 'string');
                if (otherArgs.length > 0) {
                    for(const arg of otherArgs) {
                        if(Array.isArray(arg) && arg.length > 0) {
                            if(arg.every(i => get.itemtype(i) == "card")) {
                                next.cards = arg;
                            } else if(arg.every(i => get.itemtype(i) == "player")) {
                                next.targets = arg;
                            } else if(arg.every(i => typeof i == 'number')) {
                                const min = Math.max(-1, Math.min(...arg));
                                const max = Math.max(-1, Math.max(...arg));
                                next.selectCard = [min, max];
                            }
                        } else if(typeof arg === 'object') {
                            if(get.itemtype(arg) == "card") {
                                next.cards = [arg];
                            } else if(get.itemtype(arg) == "player") {
                                next.targets = [arg];
                            }
                        } else if(typeof arg == "number") {
                            const max = Math.max(-1, arg);
                            next.selectCard = [max, max];
                        } else if(typeof arg == "boolean") {
                            next.forced = arg;
                        }
                    }
                }
            }
            const getViewAs = (arg) => {
                let viewAs;
                const vCard = { name: undefined, nature: undefined, isCard: true, _viewAsToUse: true };
                if (typeof arg == "string") {
                    vCard.name = arg;
                    viewAs = get.autoViewAs(vCard, "unsure");
                } else if (Array.isArray(arg) && arg.every(str => typeof str == "string")) {
                    /**@type {string[]} */
                    const natures = lib.inpile_nature || ["thunder", "fire", "kami", "ice"];
                    const nature = natures.find(nature => arg.includes(nature)) || undefined;
                    const name = arg.filter(str => !natures.includes(str))[0] || undefined;
                    if(typeof name === "string") {
                        vCard.name = name;
                        vCard.nature = nature;
                        viewAs = get.autoViewAs(vCard, "unsure");
                    }
                } else if (typeof arg == "object" && ('name' in arg)) {
                    const name = arg.name;
                    if(typeof name === "string") {
                        if(!arg._viewAsToUse) arg._viewAsToUse = true;
                        viewAs = get.autoViewAs(arg, "unsure");
                    }
                }
                if(!viewAs) return null;
                const info = get.info(viewAs, player);
                if (!info) return null;
                if (info.multicheck && !info.multicheck(viewAs, player)) return null;
                const filterArgs = [next.distance, next.count];
                const bool = player.hasUseTarget(viewAs, ...filterArgs);
                if (!bool) return null;
                return viewAs;
            };
            next.viewAs = getViewAs(firstArg);
            next.card = getViewAs(firstArg);
        }
        if(!next.cards.length) next.selectCard = [0, 0];
        const updateSkillName = () => {
            let getskill = undefined, backupSkill = "viewAsToUse";
            const trigger = next.getParent('trigger');
            if(trigger && get.itemtype(trigger) === "event") {
                const skill = trigger.skill;
                if(skill && typeof skill === 'string') {
                    const sourceSkill = get.sourceSkillFor(skill);
                    if(sourceSkill && typeof sourceSkill === 'string') {
                        getskill = sourceSkill;
                        backupSkill = sourceSkill + "viewAsToUse";
                        lib.translate[backupSkill] = lib.translate[sourceSkill];
                        lib.translate[backupSkill + "_info"] = lib.translate[sourceSkill + "_info"];
                    }
                }
            }
            const enable = next.getParent('useSkill');
            if(enable && get.itemtype(enable) === "event") {
                const skill = enable.skill;
                if(skill && typeof skill === 'string') {
                    const sourceSkill = get.sourceSkillFor(skill);
                    if(sourceSkill && typeof sourceSkill === 'string') {
                        getskill = sourceSkill;
                        backupSkill = sourceSkill + "viewAsToUse";
                        lib.translate[backupSkill] = lib.translate[sourceSkill];
                        lib.translate[backupSkill + "_info"] = lib.translate[sourceSkill + "_info"];
                    }
                }
            }
            if(getskill && typeof getskill === 'string') {
                next.skill = getskill;
            }
            if(backupSkill && typeof backupSkill === 'string') {
                next.backupSkill = backupSkill;
            }
        };
        updateSkillName();
        /**@param {GameEvent} event @param {Player} player */
        next.needCopyCards = async function (event, player) {
            game.broadcastAll(async function(next, player) {
                const getCopyCards = [];
                const cards = player.getCards("hes");
                /**@type {Card[]} */
                if(next.cards.length) {
                    /**@type {Card[]} */
                    const unhasCards = next.cards.filter(card => !cards.includes(card));
                    /**@type {Card[]} */
                    const hasCards = next.cards.filter(card => cards.includes(card));
                    if(unhasCards.length > 0) {
                        const ownerCards = unhasCards.filter(card => get.owner(card) && get.itemtype(get.owner(card)) === "player");
                        if(ownerCards.length > 0) {
                            const copyCards = game.createFakeCards(ownerCards);
                            getCopyCards.push(...copyCards);
                            await player.directgains(copyCards, null, next.backupSkill + "_tag");
                            const nowVCards = player.getCards("s", card => card.gaintag && card.gaintag.includes(next.backupSkill + "_tag"));
                            if(nowVCards.length > 0) {
                                for (const card of nowVCards) {
                                    card.style.border = '3px solid red';
                                    card.style.boxShadow = '0 0 10px 5px red';
                                    const scardx = ownerCards.find(cardx => cardx.cardid == card._cardid);
                                    if(scardx && get.owner(scardx)) {
                                        const name = get.owner(scardx).name;
                                        player.addGaintag(card, name);
                                    }
                                }
                            }
                        }
                        const otherCards = unhasCards.filter(card => !ownerCards.includes(card));
                        if(otherCards.length > 0) {
                            const pileCards = Array.from(ui.cardPile.childNodes);
                            const disCards = Array.from(ui.discardPile.childNodes);
                            const fromcar = otherCards.filter(card => pileCards.includes(card));
                            const fromdis = otherCards.filter(card => disCards.includes(card));
                            const others = otherCards.filter(card => !fromcar.includes(card) && !fromdis.includes(card));
                            if(fromcar.length > 0) {
                                const copyCarCards = game.createFakeCards(fromcar);
                                getCopyCards.push(...copyCarCards);
                                await player.directgains(copyCarCards, null, "cardPile_tag");
                                const nowCarCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("cardPile_tag"));
                                nowCarCards.forEach(card => {
                                    card.style.border = '3px solid red';
                                    card.style.boxShadow = '0 0 10px 5px red';
                                });
                            }
                            if(fromdis.length > 0) {
                                const copyDisCards = game.createFakeCards(fromdis);
                                getCopyCards.push(...copyDisCards);
                                await player.directgains(copyDisCards, null, "discardPile_tag");
                                const nowDisCards = player.getCards("s", card => card.gaintag && card.gaintag.includes("discardPile_tag"));
                                nowDisCards.forEach(card => {
                                    card.style.border = '3px solid red';
                                    card.style.boxShadow = '0 0 10px 5px red';
                                });
                            }
                            if(others.length > 0) {
                                const copyotherCards = game.createFakeCards(others);
                                getCopyCards.push(...copyotherCards);
                                await player.directgains(copyotherCards, null, "viewAsToUse_tag");
                                const nowOthers = player.getCards("s", card => card.gaintag && card.gaintag.includes("viewAsToUse_tag"));
                                nowOthers.forEach(card => {
                                    card.style.border = '3px solid red';
                                    card.style.boxShadow = '0 0 10px 5px red';
                                });
                            }
                        }
                        next.getCopyCards = getCopyCards;
                        next.cards = hasCards.concat(next.getCopyCards);
                        game.updateRoundNumber();
                        game.delayx();
                    }
                }
            }, event, player);
        };
        next.getCardSelect = () => {
            const canUseTargets = next.targets || [];
            let range = [0, 0];
            const info = get.info(next.viewAs,false);
            const select = get.copy(info.selectTarget);
            if (!select || select == null) {
                range = [1, 1];
            } else if (typeof select === "number") {
                if(select <= -1) {
                    range = [canUseTargets.length, canUseTargets.length];
                } else if(select >= 0) {
                    const min = Math.min(canUseTargets.length, select);
                    range = [min, min];
                }
            } else if (get.itemtype(select) === "select") {
                const min = Math.min(...select);
                const max = Math.max(...select);
                const list = [min, max];
                if(list.some(i => i <= -1)) {
                    range = [canUseTargets.length, canUseTargets.length];
                } else {
                    const newMin = Math.min(canUseTargets.length, min);
                    const newMax = Math.min(canUseTargets.length, max);
                    range = [newMin, newMax];
                }
            } else if (typeof select === "function") {
                const result = select(next.viewAs, player);
                if (typeof result === "number") {
                    if(result <= -1) {
                        range = [canUseTargets.length, canUseTargets.length];
                    } else if(result >= 0) {
                        const min = Math.min(canUseTargets.length, result);
                        range = [min, min];
                    }
                } else if (Array.isArray(result) && result.length && result.every(i => typeof i === "number")) {
                    const min = Math.min(...result);
                    const max = Math.max(...result);
                    const list = [min, max];
                    if(list.some(i => i <= -1)) {
                        range = [canUseTargets.length, canUseTargets.length];
                    } else {
                        const newMin = Math.min(canUseTargets.length, min);
                        const newMax = Math.min(canUseTargets.length, max);
                        range = [newMin, newMax];
                    }
                }
            }
            game.checkMod(next.viewAs, player, range, "selectTarget", player);
            return range;
        };
        /**@param {GameEvent} event @param {Player} player */
        next.getVauleTargets = (event, player) => {
            /**@type {Player[]} */
            const targets = event.targets;
            /**@type {number[]} */
            const cardSelect = event.getCardSelect();
            const min = Math.min(...cardSelect);
            const max = Math.max(...cardSelect);
            const values = [];
            const sorted = targets.sort((a,b) => get.effect(b, event.viewAs, player, player) - get.effect(a, event.viewAs, player, player));
            if(event.forced) {//若是强制选择
                for(let i = 0; i < sorted.length; i++) {
                    if(values.length >= max) break;
                    const target = sorted[i];
                    if(values.length < min) {
                        values.push(target);
                    } else {
                        const effect = get.effect(target, event.viewAs, player, player);
                        if(effect > 0) {
                            values.push(target);
                        } else {
                            break;
                        }
                    }
                }
            } else {
                let effsum = 0;
                for(let i = 0; i < sorted.length; i++) {
                    if(values.length >= max) break;
                    const target = sorted[i];
                    const effect = get.effect(target, event.viewAs, player, player);
                    effsum += effect;
                    if(effsum <= 0) break;
                    if(values.length < min) {
                        values.push(target);
                    } else {
                        if(effect > 0) {
                            values.push(target);
                        } else {
                            break;
                        }
                    }
                }
                if(values.length < min) return [];
            }
            return values;
        };
        /**@param {GameEvent} event @param {Player} player */
        next.getSoredCards = (event, player) => {
            /**@type {Card[]} */
            const cards = event.cards;
            const enemiesCards = [], friendCards = [], otherCards = [];
            const enemiesJCards = [], friendJCards = [];
            const allcards = extGet.cardsForm(["allPile","hesjx"]);
            for(const card of cards) {
                const scardx = allcards.find(cardx => cardx.cardid == card._cardid);
                if(scardx) {
                    /**@type {Player} */
                    const owner = get.owner(scardx);
                    if(owner && get.itemtype(owner) == "player") {
                        const Jcards = owner.getCards("j");
                        const att = get.attitude(player, owner);
                        if(att >= 2) {
                            if(Jcards.includes(scardx) && get.effect(owner,scardx,player,player) <= 0) {
                                friendJCards.push(card);
                            } else {
                                friendCards.push(card);
                            }
                        } else {
                            if(Jcards.includes(scardx) && get.effect(owner,scardx,player,player) > 0) {
                                enemiesJCards.push(card);
                            } else {
                                enemiesCards.push(card);
                            }
                        }
                    } else {
                        otherCards.push(card);
                    }
                } else {
                    friendCards.push(card);//不是虚拟牌的牌一定是自己的hes区域的实体牌。
                }
            }
            const sortedenemiesCards = enemiesCards.sort((a, b) => get.value(b, player) - get.value(a, player));
            const sortedfriendCards = friendCards.sort((a, b) => get.value(a, player) - get.value(b, player));
            const sortedotherCards = otherCards.sort((a, b) => get.value(b, player) - get.value(a, player));
            const soredCards = friendJCards.concat(enemiesCards,otherCards,friendCards,enemiesJCards);
            return soredCards;
        };
        /**@param {GameEvent} event @param {Player} player */
        next.getVauleCards = (event, player) => {
            /**@type {Card[]} */
            const sortedCards = event.getSoredCards(event, player);
            /**@type {number[]} */
            const select = event.selectCard;
            if(select.some(i => i === -1)) {
                return sortedCards;
            } else {
                let values = [];
                const min = Math.min(...select);
                const max = Math.max(...select);
                const allcards = extGet.cardsForm(["allPile","hesjx"]);
                for(let i = 0; i < sortedCards.length; i++) {
                    if(values.length >= max) break;
                    const card = sortedCards[i];
                    if(values.length < min) {
                        values.push(card);
                    } else {
                        const scardx = allcards.find(cardx => cardx.cardid == card._cardid);
                        if(scardx) {
                            /**@type {Player} */
                            const owner = get.owner(scardx);
                            if(owner && get.itemtype(owner) == "player") {
                                const Jcards = owner.getCards("j");
                                const att = get.attitude(player, owner);
                                if(att >= 2) {
                                    if(Jcards.includes(scardx) && get.effect(owner,scardx,player,player) <= 0) {
                                        values.push(card);
                                    } else {
                                        break;
                                    }
                                } else {
                                    if(Jcards.includes(scardx) && get.effect(owner,scardx,player,player) > 0) {
                                        break;
                                    } else {
                                        values.push(card);
                                    }
                                }
                            } else {
                                values.push(card);
                            }
                        } else {
                            break;
                        }
                    }
                }
                return values;
            }
        };
        /**@param {GameEvent} event @param {Player} player */
        next.createBackupSkill = async function (event, player) {
            game.broadcastAll(async function(next, player) {
                /**@type {Player[]} */
                const valueTargets = next.getVauleTargets(next, player);
                /**@type {Card[]} */
                const valueCards = next.getVauleCards(next, player);
                if(!lib.skill[next.backupSkill]) lib.skill[next.backupSkill] = {};
                lib.skill[next.backupSkill] = {
                    charlotte: true,
                    forced: true,
                    filterCard: function (card, player) {
                        if (next.cards && Array.isArray(next.cards) && next.cards.length > 0) return next.cards.includes(card);
                        return false;
                    },
                    selectCard: function () {
                        /**@type {number[]} */
                        const select = next.selectCard;
                        if(select.some(i => i === -1)) {
                            return next.cards.length;
                        } else {
                            return select;
                        }
                    },
                    position: "hes",
                    allowChooseAll:true,
                    viewAs: next.viewAs,
                    filterTarget: function(card, player, target) {
                        if (next.targets && Array.isArray(next.targets) && next.targets.length) {
                            return next.targets.includes(target);
                        } else {
                            const filterArgs = [next.distance, next.count];
                            const info = get.info(next.viewAs,false);
                            const filterTarget = info.filterTarget;
                            if(filterTarget && typeof filterTarget === 'function') {
                                const bool = filterTarget(next.viewAs, player, target);
                                if(typeof bool == 'boolean' && bool == true) {
                                    return player.canUse(next.viewAs, target, ...filterArgs);
                                } else {
                                    return false;
                                }
                            } else {
                                return player.canUse(next.viewAs, target, ...filterArgs);
                            }
                        }
                    },
                    selectTarget: function () {
                        const cardSelect = next.getCardSelect();
                        const min = Math.min(...cardSelect);
                        if(min >= next.targets.length) return -1;
                        return cardSelect;
                    },
                    /**@param {GameEvent} event @param {GameEvent} trigger @param {Player} player */
                    precontent: async function (event, trigger, player) {
                        const result = event.result;
                        if(result.bool) {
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
                                    if(trigger2.name === "useCard") {
                                        const evt = event.getParent();
                                        if(evt && get.itemtype(evt) === 'event' && evt === trigger2.getParent()) {
                                            const parent = evt.getParent();
                                            if(parent && get.itemtype(parent) === 'event' && parent === next) {
                                                if(name === "useCard") {
                                                    if(parent.directHitFunc && typeof parent.directHitFunc === 'function') {
                                                        const directTargets = parent.directHitFunc(trigger2.card, player2, parent.targets);
                                                        const originalTargets = parent.directHit;
                                                        const allTargets = originalTargets.concat(directTargets).filter(target => get.itemtype(target) === "player");
                                                        const list = [...new Set(allTargets)];
                                                        trigger2.directHit.addArray(list);
                                                    } else {
                                                        const originalTargets = parent.directHit;
                                                        const allTargets = originalTargets.filter(target => get.itemtype(target) === "player");
                                                        const list = [...new Set(allTargets)];
                                                        trigger2.directHit.addArray(list);
                                                    }
                                                }
                                                if(parent[name] && typeof parent[name] === 'function') {
                                                    await parent[name](parent, trigger2, player2, name);
                                                }
                                            }
                                        }
                                    } else {
                                        const time = event2.triggername;
                                        const useCardEvt = trigger2.getParent("useCard");
                                        if(allCheckLists.includes(time) && useCardEvt && get.itemtype(useCardEvt) === 'event') {
                                            const evt = event.getParent();
                                            if(evt && get.itemtype(evt) === 'event' && evt === useCardEvt.getParent()) {
                                                const parent = evt.getParent();
                                                if(parent && get.itemtype(parent) === 'event' && parent === next) {
                                                    if(parent[name] && typeof parent[name] === 'function') {
                                                        await parent[name](parent, trigger2, player2, name);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                    await player2.removeSkill(event2.name);
                                });
                            }));
                            const card = result.card, cards = result.cards;
                            const cardsx = card.cards;
                            const tags = [next.backupSkill + "_tag", "discardPile_tag", "cardPile_tag", "viewAsToUse_tag"];
                            /** @param {Card[]} cards */
                            const changeCards = (cards) => {
                                const allcards = extGet.cardsForm(["allPile","hesjx"]);
                                for (let i = 0; i < cards.length; i++) {
                                    const card = cards[i];
                                    const taglist = card.gaintag;
                                    if(taglist && taglist.some(tag => tags.includes(tag))) {
                                        const cardx = allcards.find(cardx => cardx.cardid == card._cardid);
                                        if(cardx) {
                                            /**@type {Player} */
                                            const owner = get.owner(cardx);
                                            if(owner && get.itemtype(owner) == "player") {
                                                owner.$throw(cardx);
                                            }
                                            cards[i] = cardx;
                                        }
                                    }
                                }
                            };
                            game.broadcastAll(function(changeCards, cards, cardsx, player, tags) {
                                if(cards && cards.length > 0) changeCards(cards);
                                if(cardsx && cardsx.length > 0) changeCards(cardsx);
                                /**@type {Card[]} */
                                const tagCards = player.getCards("s", card => tags.some(tag => card.gaintag && card.gaintag.includes(tag)));
                                game.deleteFakeCards(tagCards);
                                game.updateRoundNumber();
                                game.delayx();
                            }, changeCards, cards, cardsx, player, tags);
                            await next.precontent(event, trigger, player);
                        }
                    },
                    onuse: async function (result, player) {
                        await next.onuse(result, player);
                    },
                    prerespond: async function (result, player) {
                        await next.prerespond(result, player);
                    },
                    onrespond: async function (event, player) {
                        await next.onrespond(event, player);
                    },
                    ai1: function (card) {
                        if(next.forced) {
                            if(next.cards && next.cards.length) {
                                if(valueCards.includes(card)) return 1;
                                else return 0;
                            } else {
                                return 1;
                            }
                        } else {
                            if(valueTargets.length) {
                                if(next.cards && next.cards.length) {
                                    if(valueCards.includes(card)) return 1;
                                    else return 0;
                                } else {
                                    return 1;
                                }
                            } else {
                                return 0;
                            }
                        }
                    },
                    ai2: function (target) {
                        if(valueTargets.includes(target)) return 1;
                        else return 0;
                    },
                    log: false,
                    sub: true,
                    sourceSkill: next.skill,
                    "_priority": -25,
                };
            }, event, player);
        };
        next.setContent("viewAsToUse");
        return next;
    };
    /**
     * 玩家合法的使用某些牌中的N张牌，直接传牌就行。
     * @param  {...(string|Card|Card[]|VCard|VCard[]|boolean|number)} args 
     * @returns {GameEvent}
     * @example
     * await game.me.chooseCardsToUse([...game.me.getCards('h'),{name:'huoshaolianying'}, 'fulei']);
     * await game.me.chooseCardsToUse('huoshaolianying', 'nodistance', 'nocount', 'noaddCount', () => game.players);
     */
    chooseCardsToUse(...args) {
        const player = this.player;
        let next = game.createEvent("chooseCardsToUse");
        next.player = player;
        next.forced = false;
        next.cards = [];
        next.targets = [];
        next.num = 1;
        next.chooseCardsToUseList = [];
        next.distance = true;//是否考虑卡牌使用距离限制
        next.count = true;//是否考虑卡牌使用次数限制
        next.addCount = true;;//是否计入使用次数
        next.directHit = [];//不可被谁响应
        next.directHitFunc = (card, player, targets) => [];
        next.noai = false;
        next.nowuxie = false;//是否能被无懈
        next.prompt = undefined;
        next.ai = undefined;
        next.guanxing = false;
        const getCardBool = (card, player) => {
            if(!card) return false;
            const Vcard = { name: undefined };
            if(typeof card == "string") {
                Vcard.name = card;
            } else if(typeof card === 'object' && ('name' in card)) {
                const name = card.name;
                if(name && typeof name === 'string') Vcard.name = name;
            }
            if(Vcard.name === undefined) return false;
            const ViewAsCard = get.autoViewAs(Vcard, "unsure");
            const info = get.info(ViewAsCard, player);
            if (!info) return false;
            if (info.multicheck && !info.multicheck(ViewAsCard, player)) return false;
            return true;
        };
        for(let i = 0; i < args.length; i++) {
            const arg = args[i];
            if(i === 0) {
                if(typeof arg === 'string' && getCardBool(arg, player)) {
                    const Vcard = get.autoViewAs({name: arg, isCard: true}, "unsure");
                    next.cards = [Vcard];
                } else if( Array.isArray(arg) ) {
                    if(get.itemtype(arg) == "cards") {
                        next.cards = arg;
                    } else {
                        const cards = arg.filter(card => getCardBool(card, player));
                        next.cards = cards.map(card => {
                            if(get.itemtype(card) == 'card') return card;
                            if(typeof card === 'string') {
                                return get.autoViewAs({name: card, isCard: true}, "unsure");
                            } else {
                               return get.autoViewAs(card, "unsure"); 
                            }
                        });
                    }
                } else if( typeof arg === 'object' ) {
                    if(get.itemtype(arg) == "card") {
                        next.cards = [arg];
                    } else if(getCardBool(arg, player)) {
                        next.cards = [get.autoViewAs(arg, "unsure")];
                    }
                }
            } else {
                if (get.itemtype(arg) == "players") {
                    next.targets = arg;
                } else if (get.itemtype(arg) == "player") {
                    next.targets = [arg];
                } else if (typeof arg == "string") {
                    if (arg == "nodistance") {
                        next.distance = false;
                    } else if (arg == "nocount") {
                        next.count = false;
                    } else if (arg == "noai") {
                        next.noai = true;
                    } else if (arg == "nowuxie") {
                        next.nowuxie = true;
                    } else if (arg == "noaddCount") {
                        next.addCount = false;
                    } else {
                        next.prompt = arg;
                    }
                } else if (typeof arg == "number") {
                    next.num = arg;
                } else if(typeof arg == 'boolean') {
                    next.forced = arg;
                } else if(typeof arg === 'function') {
                    next.directHitFunc = arg;
                }
            }
        }
        if(!next.targets.length) next.targets = game.players.concat(game.dead);;
        /** @param {Card} card @param {Player} player @param {Player[]} targets */
        next.filterCard = (card, player, targets) => {
            if(!card) return false;
            if(!player || get.itemtype(player) !== 'player') return false;
            if(!targets || !Array.isArray(targets) || !targets.length) return false;
            if(targets.some(o => get.itemtype(o) !=='player')) return false;
            const info = get.info(card,false);
            const filterTarget = info.filterTarget;
            const filterArgs = [next.distance, next.count];
            return targets.some(o => {
                if(filterTarget && typeof filterTarget === 'function') {
                    const bool = filterTarget(card, player, o);
                    if(typeof bool == 'boolean' && bool == true) {
                        return player.canUse(card, o, ...filterArgs);
                    } else {
                        return false;
                    }
                }
                return player.canUse(card, o, ...filterArgs);
            });
        };
        next.cards = next.cards.filter(card => next.filterCard(card, player, next.targets));
        /** @param {Card} card @param {Player} player @param {Player[]} targets */
        next.getCanUseTargets = (card, player, targets) => {
            if(!card) return [];
            if(!player || get.itemtype(player) !== 'player') return [];
            if(!targets || !Array.isArray(targets) || !targets.length) return [];
            if(targets.some(o => get.itemtype(o) !=='player')) return [];
            const info = get.info(card,false);
            const filterTarget = info.filterTarget;
            const filterArgs = [next.distance, next.count];
            return targets.filter(o => {
                if(filterTarget && typeof filterTarget === 'function') {
                    const bool = filterTarget(card, player, o);
                    if(typeof bool == 'boolean' && bool == true) {
                        return player.canUse(card, o, ...filterArgs);
                    } else {
                        return false;
                    }
                }
                return player.canUse(card, o, ...filterArgs);
            });
        };
        for(let i = 0; i < next.cards.length; i++) {
            const card = next.cards[i];
            const canUseTargets = next.getCanUseTargets(card, player, next.targets);
            if(!canUseTargets.length) continue;
            const list = [card, canUseTargets];
            next.chooseCardsToUseList.push(list);
        }
        next.num = Math.min(next.num, next.chooseCardsToUseList.length);
        next.chooseCardsToUseNum = Math.min(next.num, next.chooseCardsToUseList.length);
        /** @param {Card} card */
        next.getCardSelect = (card) => {
            let range = [0, 0];
            const canUseTargets = next.getCanUseTargets(card, player, next.targets);
            if(!canUseTargets.length) return range;
            const info = get.info(card);
            const select = get.copy(info.selectTarget);
            if (!select || select == null) {
                range = [1, 1];
            } else if (typeof select === "number") {
                if(select <= -1) {
                    range = [canUseTargets.length, canUseTargets.length];
                } else if(select >= 0) {
                    const min = Math.min(canUseTargets.length, select);
                    range = [min, min];
                }
            } else if (get.itemtype(select) === "select") {
                const min = Math.min(...select);
                const max = Math.max(...select);
                const list = [min, max];
                if(list.some(i => i <= -1)) {
                    range = [canUseTargets.length, canUseTargets.length];
                } else {
                    const newMin = Math.min(canUseTargets.length, min);
                    const newMax = Math.min(canUseTargets.length, max);
                    range = [newMin, newMax];
                }
            } else if (typeof select === "function") {
                const result = select(card, player);
                if (typeof result === "number") {
                    if(result <= -1) {
                        range = [canUseTargets.length, canUseTargets.length];
                    } else if(result >= 0) {
                        const min = Math.min(canUseTargets.length, result);
                        range = [min, min];
                    }
                } else if (Array.isArray(result) && result.length && result.every(i => typeof i === "number")) {
                    const min = Math.min(...result);
                    const max = Math.max(...result);
                    const list = [min, max];
                    if(list.some(i => i <= -1)) {
                        range = [canUseTargets.length, canUseTargets.length];
                    } else {
                        const newMin = Math.min(canUseTargets.length, min);
                        const newMax = Math.min(canUseTargets.length, max);
                        range = [newMin, newMax];
                    }
                }
            }
            game.checkMod(card, player, range, "selectTarget", player);
            return range;
        };
        /**
         * @param {Card|VCard} card 
         * @param {string} type 
         * @param {*} position 
         * @param {*} noclick 
         * @param {HTMLDivElement} node 
         */
        next.$createButton = (card, type, position, noclick, node) => {
            const bool = get.itemtype(card) == 'card';
            if(bool) {
                node = ui.create.buttonPresets.card(card, type, position, noclick);
            } else {
                const name = get.name(card), nature = get.nature(card);
                const item = [get.type(name), "", name, nature];
                node = ui.create.card(position, "noclick", noclick);
                node.classList.add("button");
                node.init(item);
                node.link = card;
            }
            return node;
        };
        next.setContent("chooseCardsToUse");
        next._args = args;
        return next;
    };
    /**
     * 获取玩家当前拥有的、符合指定 DIY 标签条件且正在生效或失效的技能列表。
     * 比如本扩展新增的 绝恒技标签 ‘smallfruitSkill’
     * @param {string} skilltag - DIY 技能标签名（例如 'smallfruitSkill'）。
     * @param {boolean} [isenable=true] - 是否查找处于“生效”状态的技能。
     * @returns {string[]} - 返回符合条件的技能名称数组。
     */
    getDiyTagSkills(skilltag, isenable = true){
        const player = this.player;
        let getDiyTagSkills = [];
        if (get.itemtype(player) == "player") {
            game.broadcastAll(function(player, skilltag, isenable) {
                /** @param {string} skill @param {string} targetTag @param {Player} player */
                const checkSkilltag = (skill, targetTag, player, isenable) => {
                    const info = get.info(skill);
                    if(!info) return false;
                    const skilltype = info[targetTag];
                    /**@type {string[]} */
                    const charlottelist = info[targetTag + '_charlotte'];
                    if(!skilltype || !charlottelist) return false;
                    /**适配多将的情况 */
                    let names = [];
                    for(let i = 0; i < 6; i++) {
                        const name = i === 0 ? player.name : player[`name${i}`];
                        if(name && typeof name === 'string') {
                            if(names.includes(name)) continue;
                            names.push(name);
                        }
                    }
                    const Bool1 = () => {
                        if(typeof skilltype === 'boolean' && skilltype === isenable) return true;
                        if(typeof skilltype === 'function') {
                            const result = skilltype(skill, player);
                            if(typeof result === 'boolean' && result === isenable) return true;
                        }
                        return false;
                    };
                    const Bool2 = Array.isArray(charlottelist) && (isenable ? charlottelist.some(name => names.includes(name)) : !charlottelist.some(name => names.includes(name)));
                    return isenable ? Bool1() && Bool2 : Bool1() || Bool2;
                };
                getDiyTagSkills = player.getSkills(null,null,false).filter(skill => checkSkilltag(skill, skilltag, player, isenable));
            },player, skilltag, isenable);
        };
        return getDiyTagSkills;
    };
    /**
     * 控制指定技能的 DIY 标签（如 'smallfruitSkill'）在特定武将身上的生效/失效状态。
     * 
     * **核心逻辑：**
     * 1. **筛选目标技能**：根据第一个参数（技能名、技能数组或玩家对象）和 `type` 参数，筛选出需要操作的目标技能。
     *    - 若 `type === false`：筛选当前**已生效**该标签的技能。
     *    - 若 `type === true`：筛选当前**未生效**（即之前被禁用且记录在案）该标签的技能。
     * 2. **执行操作**：
     *    - **禁用 (type === false)**：
     *      - 将当前玩家名称从技能的 `${skilltag}_charlotte` 列表中移除。
     *      - 如果技能包含子技能（subSkill），同样处理子技能的 charlotte 列表。
     *      - 将被移除的武将名称备份到 `_status[skilltag + '_DiyTag']` 中，以便后续恢复。
     *    - **启用 (type === true)**：
     *      - 从 `_status[skilltag + '_DiyTag']` 中读取备份的武将名称。
     *      - 将这些名称重新添加回技能和子技能的 `${skilltag}_charlotte` 列表中。
     *      - 清理对应的备份数据。
     * 
     * @param {string | string[] | Player} skills - 目标技能标识。
     *   - 若为 `string`：单个技能名。
     *   - 若为 `string[]`：技能名数组。
     *   - 若为 `Player`：获取该玩家所有符合标签条件的技能（内部调用 `getDiyTagSkills`）。
     * @param {boolean} [type=false] - 操作类型：
     *   - `false`：**禁用**标签。使指定技能对当前玩家失效（从 charlotte 列表中移除当前玩家）。
     *   - `true`：**启用**标签。恢复指定技能对当前玩家的生效状态（从备份中恢复 charlotte 列表）。
     * @param {string} [skilltag='smallfruitSkill'] - DIY 技能标签名称。
     *   - 对应技能定义中的属性键名（如 `lib.skill.xxx.smallfruitSkill`）。
     *   - 对应的武将列表属性键名为 `${skilltag}_charlotte`。
     * 
     * @returns {Object} 返回当前标签下的状态备份对象 `_status[skilltag + '_DiyTag']`。
     *   - 结构示例：
     *     ```json
     *     {
     *       "skillName": {
     *         "names": ["playerName1", "playerName2"],
     *         "subSkill": {
     *           "skillName_subKey": ["playerName1"]
     *         }
     *       }
     *     }
     *     ```
     * 
     * @example
     * // 禁用当前玩家拥有的标记为 'smallfruitSkill' 的技能
     * await player.changeDiyTagSkills('mySkill', false, 'smallfruitSkill');
     * // 恢复之前禁用的 'mySkill' 技能标签
     * await player.changeDiyTagSkills('mySkill', true, 'smallfruitSkill');
     */
    async changeDiyTagSkills(skills, type = false, skilltag = 'smallfruitSkill') {
        const player = this.player;
        /**适配多将的情况 */
        const getPlayerNames = [];
        for(let i = 0; i < 6; i++) {
            const name = i === 0 ? player.name : player[`name${i}`];
            if(name && typeof name === 'string') {
                if(getPlayerNames.includes(name)) continue;
                getPlayerNames.push(name);
            }
        }
        const Args = Array.from(arguments);
        let targetSkills = [], targetType = false,  targetTag = 'smallfruitSkill';
        const firstArg = Args[0];
        const otherArgs = Args.filter((arg, index) => index > 0);
        for(let i = 0; i < otherArgs.length; i++) {
            const arg = otherArgs[i];
            if(typeof arg === "boolean") {
                targetType = arg;
            } else if(typeof arg === "string") {
                targetTag = arg;
            }
        }
        /** @param {string} skill @param {string} targetTag  @param {Player} player @param {boolean} isenable*/
        const checkSkilltag = (skill, targetTag, player, isenable = true) => {
            const info = get.info(skill);
            if(!info) return false;
            const skilltype = info[targetTag];
            /**@type {string[]} */
            const charlottelist = info[targetTag + '_charlotte'];
            if(!skilltype || !charlottelist) return false;
            /**适配多将的情况 */
            let names = [];
            for(let i = 0; i < 6; i++) {
                const name = i === 0 ? player.name : player[`name${i}`];
                if(name && typeof name === 'string') {
                    if(names.includes(name)) continue;
                    names.push(name);
                }
            }
            const Bool1 = () => {
                if(typeof skilltype === 'boolean' && skilltype === isenable) return true;
                if(typeof skilltype === 'function') {
                    const result = skilltype(skill, player);
                    if(typeof result === 'boolean' && result === isenable) return true;
                }
                return false;
            };
            const Bool2 = Array.isArray(charlottelist) && (isenable ? charlottelist.some(name => names.includes(name)) : !charlottelist.some(name => names.includes(name)));
            return isenable ? Bool1() && Bool2 : Bool1() || Bool2;
        };
        if(targetType === false) {
            if(typeof firstArg === "string") {
                if(checkSkilltag(firstArg, targetTag, player)) {
                    targetSkills.push(firstArg);
                }
            } else if(Array.isArray(firstArg)) {
                targetSkills = firstArg.filter(skill => checkSkilltag(skill, targetTag, player));
            } else if(get.itemtype(firstArg) === "player"){
                targetSkills = firstArg.getDiyTagSkills(targetTag);
            }
        } else {
            if(typeof firstArg === "string") {
                if(checkSkilltag(firstArg, targetTag, player, false)) {
                    targetSkills.push(firstArg);
                }
            } else if(Array.isArray(firstArg)) {
                targetSkills = firstArg.filter(skill => checkSkilltag(skill, targetTag, player, false));
            } else if(get.itemtype(firstArg) === "player"){
                targetSkills = firstArg.getDiyTagSkills(targetTag, false);
            }
        }
        let changeResult = {};
        if(!targetSkills.length) return changeResult;
        if(targetType === true) {
            const newname = targetTag + '_DiyTag';
            if(!_status[newname]) return changeResult;
        }
        game.broadcastAll(function(player, targetSkills, targetType, targetTag, checkSkilltag, getPlayerNames) {
            if(targetType === false) {
                const newname = targetTag + '_DiyTag';
                /**
                {
                    skill: {
                        names: [name1, name2, ...]
                        subSkill: {
                            subSkillName: [name1, name2, ...]
                        }
                    }
                }
                */
                if(!_status[newname]) _status[newname] = {};
                for(const skill of targetSkills) {
                    if(!_status[newname][skill]) _status[newname][skill] = { names: [], subSkill: {} };
                    const info = get.info(skill);
                    /**@type {string[]} */
                    const charlottelist = info[targetTag + '_charlotte'];
                    const removeNames = [];
                    for(const name of charlottelist) {
                        if(!getPlayerNames.includes(name)) continue;
                        if(!_status[newname][skill]['names'].includes(name)) {
                            _status[newname][skill]['names'].push(name);
                            removeNames.push(name);
                        }
                    }
                    lib.skill[skill][targetTag + '_charlotte'] = charlottelist.filter(name => !removeNames.includes(name));
                    const getGroupSkills = [];
                    const group = info.group;
                    if(group) {
                        if(typeof group === 'string') {
                            getGroupSkills.push(group);
                        } else if(Array.isArray(group)) {
                            getGroupSkills.push(...group);
                        }
                    }
                    const subSkill = info.subSkill;
                    if(subSkill && typeof subSkill === 'object') {
                        for(const key in subSkill) {
                            const subSkillName = skill + '_' + key;
                            if(getGroupSkills.includes(subSkillName)) {
                                const subInfo = subSkill[key];
                                /**@type {string[]} */
                                const subcharlottelist = subInfo[targetTag + '_charlotte'];
                                if(subcharlottelist && Array.isArray(subcharlottelist)) {
                                    const removeList = [];
                                    for(const name of subcharlottelist) {
                                        if(!getPlayerNames.includes(name)) continue;
                                        if(!_status[newname][skill]['subSkill'][subSkillName]) _status[newname][skill]['subSkill'][subSkillName] = [];
                                        if(!_status[newname][skill]['subSkill'][subSkillName].includes(name)) {
                                            _status[newname][skill]['subSkill'][subSkillName].push(name);
                                            removeList.push(name);
                                        }
                                    }
                                    lib.skill[skill].subSkill[key][targetTag + '_charlotte'] = subcharlottelist.filter(name => !removeList.includes(name));
                                }
                            }
                        }
                    }
                }
            } else {
                const newname = targetTag + '_DiyTag';
                for(const skill in _status[newname]) {
                    if(!targetSkills.includes(skill)) continue;
                    const {names, subSkill} = _status[newname][skill];
                    if(names && names.length > 0) {
                        const info = get.info(skill);
                        if(info) {
                            /**@type {string[]} */
                            const charlottelist = info[targetTag + '_charlotte'];
                            if(charlottelist && Array.isArray(charlottelist)) {
                                for(const name of names) {
                                    if(!getPlayerNames.includes(name)) continue;
                                    if(!charlottelist.includes(name)) {
                                        lib.skill[skill][targetTag + '_charlotte'].push(name);
                                    }
                                }
                            }
                        }
                    }
                    if(subSkill && typeof subSkill === 'object') {
                        for(const subSkillName in subSkill) {
                            /**@type {string[]} */
                            const names = subSkill[subSkillName];
                            if(names && names.length > 0) {
                                const info = get.info(skill);
                                const getGroupSkills = [];
                                const group = info.group;
                                if(group) {
                                    if(typeof group === 'string') {
                                        getGroupSkills.push(group);
                                    } else if(Array.isArray(group)) {
                                        getGroupSkills.push(...group);
                                    }
                                }
                                const subSkillxx = info.subSkill;
                                if(subSkillxx && typeof subSkillxx === 'object') {
                                    for(const key in subSkillxx) {
                                        const getName = skill + '_' + key;
                                        if(getGroupSkills.includes(getName) && subSkillName === getName) {
                                            const subInfo = subSkillxx[key];
                                            /**@type {string[]} */
                                            const subcharlottelist = subInfo[targetTag + '_charlotte'];
                                            if(subcharlottelist && Array.isArray(subcharlottelist)) {
                                                for(const name of names) {
                                                    if(!getPlayerNames.includes(name)) continue;
                                                    if(!subcharlottelist.includes(name)) {
                                                        lib.skill[skill].subSkill[key][targetTag + '_charlotte'].push(name);
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },player, targetSkills, targetType, targetTag, checkSkilltag, getPlayerNames);
        return _status[targetTag + '_DiyTag'];
    };
    /**
     * 《银竹离火》 - 玩家切换另外一个角色
     * @param {string|string[]|Player} target 
     * @param {number | string | Function | boolean} maxHp 
     * @param {boolean} clearAllSkills 
     * @example
     * game.me.asyncReinitx(['guojia','liubei'])
     * game.me.asyncReinitx(['guojia','liubei'], 13)
     * game.me.asyncReinitx(['liubei'])
     * game.me.asyncReinitx(['liubei'],'3/4/2')
     * game.me.asyncReinit(['db_wenyang'])
     */
    async asyncReinit(target, maxHp = true, clearAllSkills = true){
        const player = this.player;
        if(get.itemtype(player) !== "player") return [player];
        const name = player.name, name2 = player.name2;
        if(!name || typeof name !== 'string' || !lib.character[name]) return [player];
        let from = [name], to = [];
        if(name2 && typeof name2 === 'string' && name2 !== name && lib.character[name2]) {
            from.push(name2);
        }
        if(Array.isArray(target) && target.length) {
            to = target.filter(i => typeof i === 'string' && i.length && lib.character[i]).slice(0,2);
        } else if(get.itemtype(target) == "player") {
            const toname = target.name, toname2 = target.name2;
            if(toname && typeof toname === 'string' && lib.character[toname]) {
                to.push(toname);
            }
            if(toname2 && typeof toname2 === 'string' && lib.character[toname2] && !to.includes(toname2)) {
                to.push(toname2);
            };
        } else if(typeof target === "string" && lib.character[target]) {
            to = [target];
        }
        to = to.filter(item => !from.includes(item));
        if(!to.length) return [player];
        game.broadcastAll(async function(from, to, player, target, maxHp, clearAllSkills, extLib, extFunction, extGame, extGet) {
            const name_ol = player.name;//玩家主将名字
            const group_ol = player.group;//玩家主将势力。
            const sex_ol = player.sex;//玩家主将性别。
            /**@param {string} from * @param {string} to */
            const reinit_ol = (from, to) => {
                const info1 = lib.character[from] || get.character(from);
                const info2 = lib.character[to] || get.character(to);
                if (player.name2 == from) {
                    player.name2 = to;
                    player.skin.name2 = to;
                    player.smoothAvatar(true);
                    player.node.avatar2.setBackground(to, "character");
                    player.node.name2.innerHTML = get.slimName(to);
                } else if (player.name1 == from) {
                    player.name1 = to;
                    player.skin.name = to;
                    player.smoothAvatar(false);
                    player.node.avatar.setBackground(to, "character");
                    player.node.name.innerHTML = get.slimName(to);
                }
            };
            if(from.length === to.length) {
                for (let i = 0; i < Math.min(2, from.length); i++) {
                    let rawName = from[i], newName = to[i];
                    reinit_ol(rawName, newName);
                }
            } else if (from.length == 1 && to.length == 2) {
                const list = [];
                const fromList = [ 
                    from, 
                    function (item, type, position, noclick, node) { 
                        return ui.create.buttonPresets.character(item, "character", position, noclick, node); 
                    }
                ];
                list.push(...['你的武将：',fromList]);
                const toList = [ 
                    to, 
                    function (item, type, position, noclick, node) { 
                        return ui.create.buttonPresets.character(item, "character", position, noclick, node); 
                    }
                ];
                list.push(...['请选择一个武将切换之(取消则改为双将)：', toList]);
                const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                    const link = button.link;
                    if(from.includes(link)) return false
                    return true;
                }).set('selectButton', 1).set('ai', (button) => {
                    const link = button.link;
                    const name = extFunction.randomGet(to);
                    return link === name;
                }).forResult();
                if(chooseButton.bool) {
                    const newName = chooseButton.links[0];
                    reinit_ol(from[0], newName);
                } else {
                    player.name1 = to[0];
                    player.name2 = to[1];
                    player.smoothAvatar(true);
                    player.node.avatar.setBackground(to[0], "character");
                    player.node.name.innerHTML = get.slimName(to[0]);
                    player.classList.add("fullskin2");
                    player.node.avatar2.classList.remove("hidden");
                    player.node.avatar2.setBackground(to[1], "character");
                    player.node.name2.innerHTML = get.slimName(to[1]);
                }
            } else if (from.length == 2 && to.length == 1) {
                const list = [];
                const fromList = [ 
                    from, 
                    function (item, type, position, noclick, node) { 
                        return ui.create.buttonPresets.character(item, "character", position, noclick, node); 
                    }
                ];
                list.push(...['请选择一个武将切换之(取消则改为单将)：',fromList]);
                const toList = [ 
                    to, 
                    function (item, type, position, noclick, node) { 
                        return ui.create.buttonPresets.character(item, "character", position, noclick, node); 
                    }
                ];
                list.push(...['目标武将：', toList]);
                const chooseButton = await player.chooseButton(list).set('filterButton', (button) => {
                    const link = button.link;
                    if(to.includes(link)) return false
                    return true;
                }).set('selectButton', 1).set('ai', (button) => {
                    const link = button.link;
                    const name = extFunction.randomGet(from);
                    return link === name;
                }).forResult();
                if(chooseButton.bool) {
                    const rawName = chooseButton.links[0];
                    reinit_ol(rawName, to[0]);
                } else {
                    player.name1 = to[0];
                    player.skin.name = to[0];
                    delete player.name2;
                    player.smoothAvatar(false);
                    player.node.avatar.setBackground(to[0], "character");
                    player.node.name.innerHTML = get.slimName(to[0]);
                    player.classList.remove("fullskin2");
                    player.node.avatar2.classList.add("hidden");
                    player.node.name2.innerHTML = "";
                }
            }
            if (player == game.me && ui.fakeme) {
                ui.fakeme.style.backgroundImage = player.node.avatar.style.backgroundImage;
            }
            const end = [player.name1, player.name2];
            let newGroups = [];
            if (!player.isUnseen(1)) {
                player.name = end[0];
                const info1 = lib.character[end[0]] || get.character(end[0]);
                const changeSex = info1.sex;
                if (changeSex && changeSex !== sex_ol) {
                    player.sex = changeSex;
                }
                if(get.is.double(end[0])) {
                    newGroups = get.is.double(end[0], true) || [get.character(end[0], 1)];
                } else {
                    newGroups = [info1.group];
                }
            } else if (end[1] && !player.isUnseen(2)) {
                player.name = end[1];
                const info2 = lib.character[end[1]] || get.character(end[1]);
                const changeSex = info2.sex;
                if (changeSex && changeSex !== sex_ol) {
                    player.sex = changeSex;
                }
                if(get.is.double(end[1])) {
                    newGroups = get.is.double(end[1], true) || [get.character(end[1], 1)];
                } else {
                    newGroups = [info2.group];
                }
            }
            const changeGroup = async (group_new) => {
                player.group = group_new;
                player.node.name.dataset.nature = get.groupnature(group_new);
                game.log(player, "将势力变为了", `#y${get.translation(group_new + 2)}`);
            };
            if (newGroups.length > 1) {
                const result = await player.chooseControl(newGroups).set('prompt', "请选择一个新的势力").set ("ai", control => {
                    return newGroups.randomGet();
                }).forResult();
                if(result.control && result.control !== group_ol && result.control !== "shen") {
                    await changeGroup(result.control)
                }
            } else if (newGroups.length == 1 && newGroups[0] != player.group && newGroups[0] !== "shen") {
                await changeGroup(newGroups[0])
            }
            /**@param {string[]} names */
            const getSkills_ol = (names) => {
                const skills = new Set();
                for(const name of names) {
                    if(!name || typeof name !== 'string' || !lib.character[name]) continue;
                    const info = lib.character[name] || get.character(name);
                    if(info.skills && Array.isArray(info.skills)) {
                        const getSkills = info.skills.filter(i => typeof i === 'string' && get.info(i));
                        getSkills.forEach(i => skills.add(i));
                    }
                }
                return [...skills];
            };
            const skills_ol = getSkills_ol(from);
            const getDiyTags = extGet.diyTagSkillTag(skills_ol);
            if(getDiyTags.length) {
                for(const tag of getDiyTags) {
                    for(const skill of skills_ol) {
                        const skillInfo = get.info(skill);
                        if(skillInfo && tag in skillInfo) {
                            await player.changeDiyTagSkills(skill, false, tag);
                        }
                    }
                }
            }
            await player.removeSkill(skills_ol);
            if(getDiyTags.length) {
                for(const tag of getDiyTags) {
                    for(const skill of skills_ol) {
                        const skillInfo = get.info(skill);
                        if(skillInfo && tag in skillInfo) {
                            await player.changeDiyTagSkills(skill, true, tag);
                        }
                    }
                }
            }
            if(clearAllSkills) {
                const allSkills = player.getSkills(true,false,false);
                if(allSkills.length) {
                    const getDiyTags2 = extGet.diyTagSkillTag(allSkills);
                    if(getDiyTags2.length) {
                        for(const tag of getDiyTags2) {
                            for(const skill of skills_ol) {
                                const skillInfo = get.info(skill);
                                if(skillInfo && tag in skillInfo) {
                                    await player.changeDiyTagSkills(skill, false, tag);
                                }
                            }
                        }
                    }
                    await player.removeSkill(allSkills);
                    if(getDiyTags2.length) {
                        for(const tag of getDiyTags2) {
                            for(const skill of skills_ol) {
                                const skillInfo = get.info(skill);
                                if(skillInfo && tag in skillInfo) {
                                    await player.changeDiyTagSkills(skill, true, tag);
                                }
                            }
                        }
                    }
                }
            }
            const newSkills = getSkills_ol(end);
            for(let i = 0; i < newSkills.length; i++) {
                const skill = newSkills[i];
                const skillInfo = get.info(skill);
                if(!skillInfo) continue;
                if(skillInfo.zhuSkill && !player.isZhu2()) continue;
                await player.addSkill(skill);
            }
            const changeEnd  = () => {
                const isZhu = player.isZhu2();
                const isdouble_character = end.filter(name => typeof name === "string").length === 2;
                const maxHp_ol = player.maxHp;
                const hp_ol = player.hp;
                const hujia_ol = player.hujia;
                let newMaxHp = maxHp_ol, newHp = hp_ol, newHujia = hujia_ol;
                if(!isdouble_character) {
                    const info = lib.character[end[0]] || get.character(end[0]);
                    newMaxHp = get.infoMaxHp(info.maxHp || info[2]);
                    newHp = get.infoHp(info.hp || info[2]);
                    newHujia = get.infoHujia(info.hujia || info[2]);
                    if(isZhu) {
                        newMaxHp = newMaxHp + 1;
                        newHp = Math.min(newMaxHp, newHp + 1);
                    }
                } else {
                    const info1 = lib.character[end[0]] || get.character(end[0]);
                    const info2 = lib.character[end[1]] || get.character(end[1]);
                    const maxHp1 = get.infoMaxHp(info1.maxHp || info1[2]);
                    const maxHp2 = get.infoMaxHp(info2.maxHp || info2[2]);
                    newMaxHp = Math.floor((maxHp1 + maxHp2) / 2);
                    const newHp1 = get.infoHp(info1.hp || info1[2]);
                    const newHp2 = get.infoHp(info2.hp || info2[2]);
                    newHp = Math.floor((newHp1 + newHp2) / 2);
                    const newHujia1 = get.infoHujia(info1.hujia || info1[2]);
                    const newHujia2 = get.infoHujia(info2.hujia || info2[2]);
                    newHujia = Math.floor((newHujia1 + newHujia2) / 2);
                }
                if(typeof maxHp === "boolean") {
                    player.maxHp = newMaxHp;
                    if(!maxHp) {
                        player.hp = Math.min(newMaxHp, newHp, hp_ol);
                        player.hujia = Math.min(newHujia, hujia_ol);
                    } else {
                        player.hp = newHp;
                        player.hujia = newHujia;
                    }
                } else if(typeof maxHp == "string") {//'3/4/2'
                    const getmaxHp = get.infoMaxHp(maxHp);
                    if(getmaxHp && typeof getmaxHp === 'number' && getmaxHp > 0) newMaxHp = getmaxHp;
                    const getHp = get.infoHp(maxHp);
                    if(getHp && typeof getHp === 'number' && getHp > 0) newHp = Math.min(newMaxHp, getHp);
                    const gethujia = get.infoHujia(maxHp);
                    if(gethujia && typeof gethujia === 'number' && gethujia > 0) newHujia = gethujia;
                    player.maxHp = newMaxHp;
                    player.hp = newHp;
                    player.hujia = newHujia;
                } else if(typeof maxHp === "number") {
                    player.maxHp = maxHp;
                    player.hp = maxHp;
                } else if(typeof maxHp === "function") {
                    maxHp(player, newMaxHp, newHp, newHujia);
                }
            };
            changeEnd();
            player.update();
            ui.update();
            ui.clear();
        }, from, to, player, target, maxHp, clearAllSkills, extLib, extFunction, extGame, extGet);
        return [player];
    };
    /**
     * 《银竹离火》AI换将
     * @param {number | string | Function | boolean} maxHp 
     * @param {boolean} clearAllSkills 
     */
    AIchangeCharacter(...args){
        const player = this.player;
        let next = game.createEvent("AIchangeCharacter");
        next.player = player;
        next.targets = game.players.filter(Boolean).sortBySeat(player);
        next.asyncReinit = [true, true];
        for(let i = 0; i < args.length; i++) {
            const arg = args[i];
            if(i === 0) {
                if(typeof arg === "boolean") {
                next.asyncReinit[0] = arg;
                } else if(typeof arg === "number") {
                next.asyncReinit[0] = arg;
                } else if(typeof arg === "string") {
                    next.asyncReinit[0] = arg;
                } else if(typeof arg === "function") {
                    next.asyncReinit[0] = arg;
                }
            } else {
                if(typeof arg === "boolean") {
                    next.asyncReinit[1] = arg;
                }
            }
        }
        let evt = get.event();
        const gettrigger = evt.getParent("trigger");
        if(gettrigger && get.itemtype(gettrigger) === "event") {
            evt = gettrigger;
        }
        const bool = evt === _status.event && evt.type === "phase";
        if(!bool) {
            _status.event.next.remove(next);
            evt.after.unshift(next);
            next.setContent("AIchangeCharacter");
        } else {
            _status.event.goto(0);
            game.resume();
            next.setContent("AIchangeCharacter");
        }
        next._args = next.asyncReinit;
        return next;
    };
    /**  《银竹离火》AI卡牌  */
    gainEveryCards(){
        const player = this.player;
        let next = game.createEvent("gainEveryCards");
        next.player = player;
        next.target = player;
        next.cards = [];
        const args = Array.from(arguments);
        for(let i = 0; i < args.length; i++) {
            const arg = args[i];
            if(get.itemtype(arg) === "cards") {
                next.cards = arg;
            } else if(get.itemtype(arg) === "card") {
                next.cards = [arg];
            } else if(get.itemtype(arg) === "player") {
                next.target = arg;
            }
        }
        if (player.isUnderControl(true)) {
            const checkEvent = () => {
                const evt = _status.event;
                const gettrigger = evt.getParent("trigger");
                if (get.itemtype(gettrigger) === "event") return gettrigger;
                return evt;
            };
            const evt = checkEvent();
            if (!evt || !game.getExtensionConfig("银竹离火", "TAFset_gainEveryCards")) return next;
            const bool = evt === _status.event;
            if(!bool) {
                _status.event.next.remove(next);
                evt.after.unshift(next);
                next.setContent("gainEveryCards");
            } else {
                _status.event.goto(0);
                game.resume();
                next.setContent("gainEveryCards");
            }
        }
        next._args = Array.from(arguments);
        return next;
    };
    /**  《银竹离火》添加将灵  */
    addsznJiangLing(){
        const player = this.player;
        let next = game.createEvent("addsznJiangLing");
        next.player = player;
        if (player.isUnderControl(true)) {
            const checkEvent = () => {
                const evt = _status.event;
                const gettrigger = evt.getParent("trigger");
                if (get.itemtype(gettrigger) === "event") return gettrigger;
                return evt;
            };
            const evt = checkEvent();
            if (!evt || game.getExtensionConfig("银竹离火", "TAFset_addjianglingSkills") === '0') return next;
            const bool = evt === _status.event;
            if(!bool) {
                _status.event.next.remove(next);
                evt.after.unshift(next);
                next.setContent("addsznJiangLing");
            } else {
                _status.event.goto(0);
                game.resume();
                next.setContent("addsznJiangLing");
            }
        }
        return next;
    };
    /**
     * 目前仅支持选角色！
     * @param  {...any} args 
     * @returns 
     * @example game.me.chooseButtonTargetControl(game.players,4,true);
     * @example game.me.chooseButtonTargetControl(game.players,[1,2],[['回复','摸牌','喝水'],"tdnodes"]);
     */
    chooseButtonTargetControl(...args) {
        const player = this.player;
        const next = game.createEvent("chooseButtonTargetControl");
        next.player = player;
        next.type = "chooseButtonTargetControl";
        next.targets = [];
        next.control = [];
        next.chooseNum = [1, 1];
        next.forced = false;
        next.prompt = undefined;
        for(const arg of args) {
            if(Array.isArray(arg)) {
                if(arg.every(i => get.itemtype(i) === "player")) {
                    next.targets = arg;
                } else if(arg.every(i => typeof i === 'number')) {
                    const sorted = arg.sort((a, b) => a - b);
                    next.chooseNum = [sorted[0], sorted[sorted.length - 1]];
                } else {
                    next.control = arg;
                }
            } else if(get.itemtype(arg) == "player") {
                next.targets.push(arg);
            } else if(typeof arg === 'boolean') {
                next.forced = arg;
            } else if(typeof arg === 'string') {
                next.prompt = arg;
            } else if(typeof arg === 'number') {
                next.chooseNum = [arg, arg];
            }
        }
        /**
         * @param {Player} player 
         * @param {string} type 
         * @param {*} position 
         * @param {*} noclick 
         * @param {HTMLDivElement} node 
         */
        next.$createButton = (player, type = "character", position, noclick, node) => {
            const thisID = player.playerid;
            const item = player.name;
            node = ui.create.buttonPresets.character(item, type, position, noclick);
            node.playerid = thisID;
            node.link = player;
            const info = lib.character[item] || get.character(item);
            const skills = info.skills || [];
            if (skills.length) {
                const skillstr = skills.map(i => `[${get.translation(i)}]`).join("<br>");
                const skillnode = ui.create.caption(`<div class="text" data-nature=${get.groupnature(info[1], "raw")}m style="font-family: ${lib.config.name_font || "xinwei"},xinwei">${skillstr}</div>`, node);
                skillnode.style.left = "2px";
                skillnode.style.bottom = "2px";
            }
            node._customintro = function (uiintro, evt) {
                const characterInfo = get.character(item);
                let capt = get.translation(item);
                if (characterInfo) {
                    capt += `&nbsp;&nbsp;${get.translation(characterInfo.sex)}`;
                    let charactergroup;
                    const charactergroups = get.is.double(item, true);
                    if (charactergroups) {
                        charactergroup = charactergroups.map(i => get.translation(i)).join("/");
                    } else {
                        charactergroup = get.translation(characterInfo.group);
                    }
                    capt += `&nbsp;&nbsp;${charactergroup}`;
                }
                uiintro.add(capt);
                if (lib.characterTitle[item]) {
                    uiintro.addText(get.colorspan(lib.characterTitle[item]));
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
        };
        next._args = Array.from(args);
        next.setContent("chooseButtonTargetControl");
        return next;
    };
    /**
     * 将卡牌放置到指定牌堆的顶部或底部。 - 默认 'cardPile' 'toTop'
     * @param {...(Card[]|Card|'cardPile'|'discardPile'|'top'|'bottom'|((card:Card,player:Player) =>{}))} args
     * @example
     * await game.me.chooseCardsGotoPile(game.me.getCards('h')) - 默认放到牌堆顶部
     * await game.me.chooseCardsGotoPile(game.me.getCards('h'), 'bottom') - 放到牌堆的底部
     * await game.me.chooseCardsGotoPile(game.me.getCards('h'), 'discardPile') - 放到弃牌堆的顶部
     * await game.me.chooseCardsGotoPile(game.me.getCards('h'), 'discardPile', 'bottom') - 放到弃牌堆的底部
     */
    chooseCardsGotoPile(...args) { 
        const player = this.player;
        const next = game.createEvent("chooseCardsGotoPile");
        next.player = player;
        next.pileName = 'cardPile';
        next.type = 'toTop';
        next.cards = [];
        next.appendChildCard = (card,player) => {};//回调监听每张卡牌，不阻止。
        for(let i = 0; i < args.length; i++) {
            let arg = args[i], itemtype = get.itemtype(arg);
            if(itemtype === 'cards') {
                next.cards = arg;
            } else if(itemtype === 'card') {
                next.cards = [arg];
            } else if(typeof arg === 'function') {
                next.appendChildCard = arg;
            } else if(typeof arg === 'string') {
                const piles = ['cardPile','discardPile'];
                const toTop = ['top','toTop'];
                const toBottom = ['bottom','toBottom'];
                if(toTop.includes(arg)) {
                    next.type = 'toTop';
                } else if(toBottom.includes(arg)) {
                    next.type = 'toBottom';
                } else if(piles.includes(arg)) {
                    next.pileName = arg;
                }
            }
        }
        next.setContent("chooseCardsGotoPile");
        next._args = Array.from(args);
        return next;
    }; 
    /**
     * 将指定卡牌放置到牌堆顶部或底部
     * @param {...(Card[]|Card||'top'|'bottom'|((card:Card,player:Player) =>{}))} args
     * @example
     * await game.me.chooseCardsToPile(game.me.getCards('h')) - 默认放到牌堆顶部
     * await game.me.chooseCardsToPile(game.me.getCards('h'), 'bottom') - 放到牌堆的底部
     */
    async chooseCardsToPile(...args) {
        const player = this.player;
        args = args.filter(arg => arg != 'discardPile');
        return await player.chooseCardsGotoPile(...args);
    };
    /**
     * 将指定卡牌放置到弃牌堆顶部或底部
     * @param {...(Card[]|Card||'top'|'bottom'|((card:Card,player:Player) =>{}))} args
     * @example
     * await game.me.chooseCardsTodisPile(game.me.getCards('h')) - 默认放到弃牌堆顶部
     * await game.me.chooseCardsTodisPile(game.me.getCards('h'), 'bottom') - 放到弃牌堆的底部
     */
    async chooseCardsTodisPile(...args) { 
        const player = this.player;
        args = args.filter(arg => arg != 'cardPile');
        if(!args.includes('discardPile')) args.push('discardPile');
        return await player.chooseCardsGotoPile(...args);
    };
    /**
     * 玩家添加或移除英雄联盟buff。
     * @param {string} skill 
     * @param {Player} [target] - 谁令你进入此状态的。
     * @param {boolean} toAdd 
     * @returns {GameEvent}
     */
    playLOLbuff(skill, toAdd = true, target){
        const player = this.player;
        const Args = Array.from(arguments);
        for(let i = 0; i < Args.length; i++) {
            const arg = Args[i];
            if(typeof arg === 'string') {
                skill = arg;
            } else if(typeof arg === 'boolean') {
                toAdd = arg;
            } else if(get.itemtype(arg) === 'player') {
                target = arg;
            }
        }
        const filter = (skill,toAdd = true) => {
            if(typeof skill !=='string') return false;
            const info = get.info(skill);
            if(!info || !info.lolBuff) return false;
            const getLOLbuff = () =>{//自己封装
                const allSkills = lib.skill;
                const lolBuffs = [];
                for(const key in allSkills){
                    const info = get.info(key);
                    if(info && info.lolBuff){
                        lolBuffs.push(key);
                    }
                }
                return lolBuffs;
            }
            if(!getLOLbuff().includes(skill)) return false;
            return toAdd ? !player.hasSkill(skill, null, false, false) : player.hasSkill(skill, null, false, false);
        };
        if(!filter(skill,toAdd)) return;
        const hastarget = target && get.itemtype(target) === 'player';
        let next = game.createEvent('playLOLbuff');
        next.player = player;
        if(target && get.itemtype(target) === 'player') {
            next.source = target;//谁令你进入此状态的。
        } else {
            next.source = player;//默认自身
        }
        next.toAdd = toAdd ? [skill] : [];
        next.toRemove = toAdd ? [] : [skill];
        next.filterLOLbuffs = filter;
        next.setContent('playLOLbuff');
        next._args = Array.from(arguments);
        return next;
    };
    /**
     * 英雄联盟交换座位，用事件包装本体原函数game.swapSeat
     * @param { Player } target
     * @param { boolean } [prompt]
     * @param { boolean } [behind]
     * @param { boolean } [noanimate]
     */
    lolswapSeat(target, prompt, behind, noanimate) {
        const player = this.player;
        let next = game.createEvent("lolswapSeat");
        next.player = player;
        next.target = target;
        next.targets = [player, target];
        next.swapSeatArgs = [player, target, prompt, behind, noanimate];
        next.setContent('lolswapSeat');
        next._args = [player, target, prompt, behind, noanimate];
        return next;
    };
    /**
     * 获取领域技的领域范围
     * @param {string} skill 
     * @returns {number} -1：不是领域技或你没有该技能；0及正整数：领域范围
     * @example game.me.getSznLingyuNum('TAFliemo')
     */
    getSznLingyuNum(skill){
        const player = this.player;
        return extGet.sznLingyuNum(skill, player);
    };
    /**
     * 获取玩家领域技能的领域范围内的玩家列表
     *  - 规则1：若领域额定列表不包含你，或你没有该领域技，则返回空。
     *  - 规则2：领域范围为0，则返回领域额定列表中的自己 -定义延伸。
     * @param {string} skill 
     * @param {boolean} hasDead 是否包含已死亡的玩家
     * @example game.me.getSznLingyuTargets('TAFliemo')
     */
    getSznLingyuTargets(skill, hasDead = false){
        const player = this.player;
        return extGet.sznLingyuTargets(skill, player, hasDead);
    };
    /**
     * 获取玩家正在处于谁的领域范围
     * @example game.me.getSznLingyuPlayers()
     */
    getSznLingyuPlayers(){
        const player = this.player;
        return extGet.sznLingyuPlayers(player);
    };
    /**
     * 玩家更改领域技的领域范围
     * @param  {...(string | number | Player)} args 
     * @returns { GameEvent }
     * @example await game.me.changeSznLingyuSkill('TAFliemo', -1).forResult();
     */
    changeSznLingyuSkill(...args){
        const player = this.player;
        let skill = undefined, changeNum = 1 , target = player;
        for(const arg of args) {
            if(typeof arg === 'string') {
                skill = arg;;
            } else if(typeof arg === 'number') {
                changeNum = Math.round(arg);
            } else if(get.itemtype(arg) === 'player') {
                target = arg;
            }
        }
        let next = game.createEvent("changeSznLingyuSkill");
        next.player = player;
        next.target = target;
        next.skill = skill;
        next.fromNum = undefined;
        next.toNum = undefined;
        next.num = changeNum;
        next.setContent(async (event, trigger, player)=> {
            const { skill, target } = event;
            const item = skill + '_sznLingyuSkill';
            if(!(item in target.storage)) target.storage[item] = 0;
            event.result = {
                bool: false,
                target: target,
                targets: [target],
                fromNum: event.fromNum,
                toNum: event.toNum,
                num: event.num,
                skill: skill,
            };
            const goon = () => {
                if(skill == undefined || event.num == 0) return false;
                if(!extGame.checkIsSznLingyuSkill(skill, target)) return false;
                if(!target.hasSkill(skill, null, false, false)) return false;
                return true;
            };
            const bool = goon();
            if(bool) {
                const oldNum = target.getSznLingyuNum(skill);
                event.fromNum = oldNum;
                event.result.fromNum = oldNum;
                event.toNum = oldNum;
                event.result.toNum = oldNum;
                if(event.fromNum + event.num < 0) {//修正
                    event.num = 0 - event.fromNum;
                    event.result.num = event.num;
                }
                if(event.num != 0) {
                    event.trigger('changeSznLingyuSkilling');
                    if(!event.num || typeof event.num !== 'number') {
                        event.num = 0;
                        event.result.num = event.num;
                    }
                    event.num = Math.round(event.num);
                    if(event.fromNum + event.num < 0) {//再次修正
                        event.num = 0 - event.fromNum;
                        event.result.num = event.num;
                    }
                    if(event.num != 0) {
                        target.storage[item] += event.num;
                        const newNum = target.getSznLingyuNum(skill);
                        event.toNum = newNum;
                        event.result.toNum = newNum;
                        const changeNum = event.fromNum - event.toNum;
                        if(changeNum == 0) {
                            const prompt = setColor(`的领域技：〖${get.translation(skill, "skill")}〗的领域范围没有发生变化；当前为领域(${event.toNum})。`);
                            game.log(target, prompt);
                        } else {
                            event.result.bool = true;
                            const numText = Math.abs(changeNum);
                            const prompt = changeNum > 0 ? `减少了${numText}` : `增加了${numText}`;
                            const prompt2 = setColor(`的领域技：〖${get.translation(skill, "skill")}〗的领域范围${prompt}；当前为领域(${event.toNum})。`);
                            if((skill in lib.dynamicTranslate)) {
                                const originalFunc = lib.dynamicTranslate[skill];
                                if(typeof originalFunc === 'function') {
                                    lib.dynamicTranslate[skill] = new Proxy(originalFunc, {
                                        apply(target, thisArg, argumentsList) {
                                            const result = Reflect.apply(target, thisArg, argumentsList);
                                            if(typeof result === 'string') {
                                                const lingyuNum = argumentsList[0].getSznLingyuNum(skill);
                                                return result.replace(/领域\((\d+)\)/, `领域(${lingyuNum})`);
                                            } else {
                                                return result;
                                            }
                                        }
                                    });
                                }
                            } else {
                                lib.dynamicTranslate[skill] = (playerx) => {
                                    const originalInfo = get.translation(skill + "_info");
                                    const lingyuNum = playerx.getSznLingyuNum(skill);
                                    return originalInfo.replace(/领域\((\d+)\)/, `领域(${lingyuNum})`);
                                };
                            }
                            const nature = changeNum > 0 ? "thunder" : "fire";
                            if(target === player) {
                                player.$fullscreenpop(get.translation(skill, "skill"), nature);
                                player.popup(get.translation(skill, "skill"));
                                game.log(player, prompt2);
                            } else {
                                target.$fullscreenpop(get.translation(skill, "skill"), nature);
                                target.popup(get.translation(skill, "skill"));
                                game.log(player, `令`, target,  prompt2);
                            }

                        }
                    }
                }
            }
            event.trigger('changeSznLingyuSkill');
        });
        return next;
    };
};
extFunction.bindClassToPrototype(yzlhPlayer, lib.element.Player.prototype, 'player');
let extPlayer = new yzlhPlayer();
export {
    yzlhPlayer,
    extPlayer,
};