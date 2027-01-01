import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { CacheContext } from "../../../../noname/library/cache/cacheContext.js";
import { Get } from "../../../../noname/get/index.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame } from "../main.js";
/** @typedef {import('../extLib/settings/extConfig.js').extPackInfo} extPackInfo */
//------银竹离火 武将包
import { yzlhExtOneInfo } from'../extPacks/characterPack/yzlhExt1/index.js';
import character_one from'../extPacks/characterPack/yzlhExt1/character.js';
import skill_one from'../extPacks/characterPack/yzlhExt1/skill.js';
import {
    隐忍天弓, 鼎足三分, 星河皓月, 惊世银竹, 
    期期离火, 欲雨临泽, 惊鸿玉蝶, 神话再临, 魔渊现世,
} from'../extPacks/characterPack/yzlhExt1/character.js';
//------六合归元 武将包
import { yzlhExtTwoInfo } from'../extPacks/characterPack/yzlhExt2/index.js';
import character_two from'../extPacks/characterPack/yzlhExt2/character.js';
import skill_two from'../extPacks/characterPack/yzlhExt2/skill.js';
import { jlSkills } from'../extPacks/characterPack/yzlhExt2/skills/TAF_jianglingSkills.js';
import {
    群友专属, 六合归元, 镜花水月, 爆料体验, 
    雾山五行, 异构Boss, 将灵专属, 测试专属,
} from'../extPacks/characterPack/yzlhExt2/character.js';
//------银竹离火 卡牌包
import { yzlhCardOneInfo } from'../extPacks/cardPack/yzlhCard1/index.js';
import sCards from'../extPacks/cardPack/yzlhCard1/cards.js';
import sCardsSkills from'../extPacks/cardPack/yzlhCard1/skills.js';
//------将灵装备 卡牌包
import { yzlhCardTwoInfo } from'../extPacks/cardPack/yzlhCard2/index.js';
import sznJLCards from'../extPacks/cardPack/yzlhCard2/cards.js';
import sznJLCardsSkills from'../extPacks/cardPack/yzlhCard2/skills.js';
//------银竹离火 模式包
import { yzlhModeInfo } from'../extPacks/modePack/yzlhmode/index.js';
import { modeSkills } from'../extPacks/modePack/yzlhmode/skills.js';
const yzlhGetBefore = async () => {
    game.broadcastAll(async function(extLib, yzlhExtOneInfo, yzlhExtTwoInfo, yzlhCardOneInfo, yzlhCardTwoInfo, yzlhModeInfo) {
        extLib.myExtPacks.yzlhExtOne = yzlhExtOneInfo;
        extLib.myExtPacks.yzlhExtTwo = yzlhExtTwoInfo;
        extLib.myExtPacks.yzlhCardOne = yzlhCardOneInfo;
        extLib.myExtPacks.yzlhCardTwo = yzlhCardTwoInfo;
        extLib.myExtPacks.yzlhMode = yzlhModeInfo;
        extLib.countMap.extCharacter.characters = { ...character_one, ...character_two };
        extLib.countMap.extCharacter.skills = { ...skill_one, ...skill_two };
        extLib.countMap.extCard.cards = { ...sCards, ...sznJLCards };
        extLib.countMap.extCard.skills = { ...sCardsSkills, ...sznJLCardsSkills };
    },extLib, yzlhExtOneInfo, yzlhExtTwoInfo, yzlhCardOneInfo, yzlhCardTwoInfo, yzlhModeInfo);
};
await yzlhGetBefore();
/**本扩展的武将包在这里，没想到吧*/
class yzlhGet {
    constructor() {
        if (this.get) {
            Object.setPrototypeOf(this, this.get);
        }
    };
    extGetBasicPath() {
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
     * 
     * @param {string} name 
     * @param {string} type 
     * @returns  {{ bool: boolean, info: extPackInfo }}
     */
    yzlhPackInfo(name = '银竹离火', type = 'character') {
        const result = { bool: false, info: {} };
        for(const packname in extLib.myExtPacks) {
            const info = extLib.myExtPacks[packname];
            if(info.type !== type) continue;
            const extname = info.name;
            const fanyis = Object.values(info.translate);
            if(extname === name || fanyis.includes(name)) {
                result.bool = true;
                result.info = info;
            }
        }
        return result;
    };
    /**
     * 获取本扩展武将列表
     * @param  {...(
     *     '隐忍天弓'|'鼎足三分'|'星河皓月'|'惊世银竹'|
     *     '期期离火'|'欲雨临泽'|'惊鸿玉蝶'|'神话再临'| '魔渊现世'
     *     '群友专属'|'六合归元'|'镜花水月'|'爆料体验'|
     *     '雾山五行'|'异构Boss'|'将灵专属'|'测试专属'|
     *     '银竹离火包'|'六合归元包'| string[] |boolean
     * )} args 
     * @example
     * get.yzlhCharacters(false);//获取本扩展全部武将
     * get.yzlhCharacters('银竹离火包');
     * get.yzlhCharacters('六合归元包');
     * get.yzlhCharacters('神话再临');
     */
    yzlhCharacters(...args) {
        const 银竹子包 = {
            '隐忍天弓': 隐忍天弓,
            '鼎足三分': 鼎足三分,
            '星河皓月': 星河皓月,
            '惊世银竹': 惊世银竹,
            '期期离火': 期期离火,
            '欲雨临泽': 欲雨临泽,
            '惊鸿玉蝶': 惊鸿玉蝶,
            '神话再临': 神话再临,
            '魔渊现世': 魔渊现世,
        };
        const 六合子包 = {
            '群友专属': 群友专属,
            '六合归元': 六合归元,
            '镜花水月': 镜花水月,
            '爆料体验': 爆料体验,
            '雾山五行': 雾山五行,
            '异构Boss': 异构Boss,
            '将灵专属': 将灵专属,
            '测试专属': 测试专属,
        };
        const atlist = ['银竹离火包', '六合归元包'].concat(Object.keys(银竹子包),Object.keys(六合子包));
        let from = new Set(), bool = true;
        for(const arg of args) {
            if(typeof arg === 'string' && atlist.includes(arg)) {
                from.add(arg);
            } else if(Array.isArray(arg)) {
                arg.forEach(itme => {
                    if(typeof itme === 'string' && atlist.includes(itme)) {
                        from.add(itme);
                    }
                });
            } else if(typeof arg === 'boolean') {
                bool = arg;
            }
        }
        const result = [];
        let newList = [...from];;
        if(newList.includes('银竹离火包')) {
            for(const item of Object.keys(银竹子包)) {
                if(!newList.includes(item)) newList.push(item);
            }
            newList = newList.filter(item => item !== '银竹离火包');
        }
        if(newList.includes('六合归元包')) {
            for(const item of Object.keys(六合子包)) {
                if(!newList.includes(item)) newList.push(item);
            }
            newList = newList.filter(item => item !== '六合归元包');
        }
        if(!newList.length) {
            result.push(
                ...Object.keys(character_one),
                ...Object.keys(character_two),
            );
        } else {
            for(const item of newList) {
                const value1 = 银竹子包[item];
                if(value1) {
                    const names = Object.keys(value1);
                    result.push(...names);
                }
                const value2 = 六合子包[item];
                if(value2) {
                    const names = Object.keys(value2);
                    result.push(...names);
                }
            }
        }
        const endList = [... new Set(result)];
        return bool ? endList.filter(name => !extGet.yzlhfilterCharacters.includes(name)) : endList;
    };
    /**重复武将不做统计 */
    yzlhfilterCharacters = [
        "TAF_qt_shenguigaoda","TAF_qt_sunwukong",
        "TAF_qt_yangjian","TAF_shen_tongyu_shadow",
    ];
    /**
     * 获取本扩展卡牌列表
     * @param  {...(string|Array|boolean)} args 
     * @returns 
     * @example
     * get.yzlhCards(true) || get.yzlhCards();//获取本扩展全部卡牌
     * get.yzlhCards('基本牌');
     * get.yzlhCards('锦囊牌');
     * get.yzlhCards('trick2');
     * get.yzlhCards('普通锦囊牌');
     * get.yzlhCards('延时锦囊牌');
     * 
     * get.yzlhCards('装备牌');
     * get.yzlhCards('武器');
     * get.yzlhCards('宝物');
     * get.yzlhCards('将灵装备牌');
     * get.yzlhCards('将灵宝物');
     * 
     * get.yzlhCards('derivation');
     * get.yzlhCards('setAudio');
     */
    yzlhCards(...args) {
        const extCards = {...sCards,...sznJLCards};
        const allCards = Object.keys(extCards).filter(name => !extCards[name]?.notCards);
        let from = new Set(), isAll = false;
        for(const arg of args) {
            if(typeof arg === 'string') {
                if(arg === 'all') {
                    isAll = true;
                    break;
                } else {
                    from.add(arg);
                }
            } else if(typeof arg === 'boolean') {
                isAll = arg;
                if(isAll) break;
            } else if(Array.isArray(arg) && arg.length > 0) {
                for(const item of arg) {
                    if(typeof item === 'string') {
                        if(item === 'all') {
                            isAll = true;
                            break;
                        } else {
                            from.add(arg);
                        }
                    } else if(typeof item === 'boolean') {
                        isAll = item;
                        if(isAll) break;
                    }
                }
                if(isAll) break;
            }
        }
        if(isAll) {
            return allCards;
        } else {
            const newArgs = [...from];
            if(!newArgs.length) return allCards;
            const typeMap = {
                basic: '基本牌',
                trick2: '锦囊牌',
                trick: '普通锦囊牌',
                delay: '延时锦囊牌',
                TAF_Card_gongfa: '功法牌',
                TAF_Card_zhenfa: '阵法牌',
                equip: '装备牌',
                szn_equip: '将灵装备牌',
                equip1: '武器',
                equip2: '防具',
                equip3: '防御马',
                equip4: '进攻马',
                equip5: '宝物',
                equip6: '特殊',
                szn_equip1: '将灵武器',
                szn_equip2: '将灵防具',
                szn_equip3: '将灵宝物',
            };
            const findNames = new Set();
            const list = Object.keys(typeMap).concat(Object.values(typeMap));
            for(const item of newArgs) {
                let key = item;
                if(list.includes(key)) {
                    if(!typeMap[key]) {
                        key = Object.keys(typeMap).find(i => typeMap[i] === item);
                    }
                    switch(key) {
                        case 'basic':
                        case 'trick':
                        case 'delay':
                        case 'TAF_Card_gongfa':
                        case 'TAF_Card_zhenfa':
                        case 'equip':
                        case 'szn_equip':
                            const typeCards = allCards.filter(name => {
                                const info = extCards[name]?.type;
                                return info && info === key;
                            });
                            typeCards.forEach(s => findNames.add(s));
                            break;
                        case 'trick2':
                            const trickCards = allCards.filter(name => {
                                const info = extCards[name]?.type;
                                return info && (info === 'trick' || info === 'delay');
                            });
                            trickCards.forEach(s => findNames.add(s));
                            break;
                        case 'equip1':
                        case 'equip2':
                        case 'equip3':
                        case 'equip4':
                        case 'equip5':
                        case 'equip6':
                        case 'szn_equip1':
                        case 'szn_equip2':
                        case 'szn_equip3':
                            const subtypeCards = allCards.filter(name => {
                                const info = extCards[name]?.subtype;
                                return info && info === key;
                            });
                            subtypeCards.forEach(s => findNames.add(s));
                        default:
                            break;
                    }
                } else {
                    const names = allCards.filter(name => {
                        return key in extCards[name];
                    });
                    names.forEach(s => findNames.add(s));
                }
            }
            return [...findNames];
        }
    };
    /**
     * 
     * @param  {...('武将'|'卡牌'|'将灵'|undefined)} args 
     * @returns 
     * @example
     * get.yzlhSkills()
     * get.yzlhSkills('将灵')
     */
    yzlhSkills(...args) {
        const types = new Set();
        const list = ['武将', '卡牌', '将灵']
        for(const arg of args) {
            if(typeof arg === 'string' && list.includes(arg)) types.add(arg);
        }
        if(![...types].length) {
            /**本扩展的技能对象*/
            const MyextLibSkills = {
                ...skill_one, ...skill_two, 
                ...sCardsSkills, ...sznJLCardsSkills,
                ...modeSkills,
                ...extLib.skill, ...extLib.ruleSkill
            };
            return extGame.expandMyextLibSkills(MyextLibSkills,true);
        } else {
            const result = [];
            for(const item of [...types]) {
                if(item === '武将') {
                    const one = extGame.expandMyextLibCharacterOrCardSkills(yzlhExtOneInfo.pack.character);
                    const two = extGame.expandMyextLibCharacterOrCardSkills(yzlhExtTwoInfo.pack.character);
                    result.push(...one, ...two);
                } else if(item === '卡牌') {
                    const one = extGame.expandMyextLibCharacterOrCardSkills(yzlhCardOneInfo.pack.card);
                    const two = extGame.expandMyextLibCharacterOrCardSkills(yzlhCardTwoInfo.pack.card);
                    result.push(...one, ...two);
                } else if(item === '将灵') {
                    result.push(...Object.keys(jlSkills));
                }
            }
            return [... new Set(result)];
        }
    };
    /**
     * 获取武将包名字ID列表
     * @param {...('default'|undefined)} args
     * @example
     * get.characterPackNames();
     * get.characterPackNames('default'); - 本体默认武将包
     */
    characterPackNames(...args){
        const { defaultPackNames, allPackNames } = extLib.countCharacterPackMap;
        if(args.includes('default')) return defaultPackNames;
        return allPackNames;
    };
    /**
     * 获取武将包ID及对应翻译名称
     * @param {...('default'|undefined)} args
     * @example
     * get.characterPackTranslate();
     * get.characterPackTranslate('default'); - 本体默认武将包
     */
    characterPackTranslate(...args){
        const { defaultPackTranslate, allPackTranslate } = extLib.countCharacterPackMap;
        if(args.includes('default')) return defaultPackTranslate;
        return allPackTranslate;
    };
    /**
     * 获取指定武将包内的所有武将ID列表
     * @param  {...(string|boolean|string[]|(packName:string, name:string, info:Character) => boolean)} args 
     * @returns {string []}
     * @example
     * get.packsCharacter(); - 默认本体武将包
     * get.packsCharacter(false);
     * get.packsCharacter('标准', '神话再临', '无语');
     * get.packsCharacter(['标准', '神话再临', '无语']);
     */
    packsCharacter(...args){
        let findpacks = new Set(), isNoName = true, filterPack = () => true;
        for(const arg of args){
            if(typeof arg === 'boolean') {
                isNoName = arg;
            } else if (typeof arg === 'function') {
                filterPack = arg;
            } else if (typeof arg === 'string') {
                findpacks.add(arg)
            } else if (Array.isArray(arg)) {
                const values = arg.filter(item => typeof item ==='string');
                values.forEach(item => findpacks.add(item));
            }
        }
        const packsMap = isNoName ? extGet.characterPackTranslate('default') : extGet.characterPackTranslate();
        const packNames = Object.keys(packsMap);
        const fanyis = Object.values(packsMap);
        const result = new Set();
        const list = [...findpacks];
        if(!list.length || list.includes('all')) {
            for(const packName in lib.characterPack) {
                if(!lib.characterPack.hasOwnProperty(packName)) continue;
                if(!packNames.includes(packName)) continue;
                const map = lib.characterPack[packName];
                if(typeof map !== 'object') continue;
                for(const name in map) {
                    if(!map.hasOwnProperty(name)) continue;
                    const bool = filterPack(packName, name, get.character(name));
                    if(!bool) continue;
                    result.add(name);
                }
            }
        } else {
            const newNames = new Set();;
            for(const item of list) {
                let name;
                if(packNames.includes(item)) {
                    name = item;
                } else if(fanyis.includes(item)) {
                    name = packNames.find(i => packsMap[i] === item);
                }
                if(name) newNames.add(name);
            }
            const newlist = [...newNames];
            if(!newlist.length) return [...result];
            for(const packName in lib.characterPack) {
                if(!lib.characterPack.hasOwnProperty(packName)) continue;
                if(!newlist.includes(packName)) continue;
                const map = lib.characterPack[packName];
                if(typeof map !== 'object') continue;
                for(const name in map) {
                    if(!map.hasOwnProperty(name)) continue;
                    const bool = filterPack(packName, name, get.character(name));
                    if(!bool) continue;
                    result.add(name);
                }
            }
        }
        return [...result];
    };
    /**
     * 获取所有武将牌的技能。
     * @returns {string[]}
     * @example
     * get.characterSkills();
     */
    characterSkills(){
        const setSkills = new Set();
        /**@param {string} skill */
        const filter = (skill) => {
            const skillInfo = get.info(skill);
            if(!skillInfo || typeof skillInfo !== 'object' || Object.keys(skillInfo).length === 0) return false;
            if(skillInfo.jianglingSkill) return false;
            if(skillInfo.nopop) return false;
            const name = get.translation(skill,"skill");
            const info = lib.translate[skill + "_info"];
            if(!name || typeof name !== 'string' || name.length === 0) return false;
            if(!info || typeof info !== 'string' || info.length === 0) return false;
            return true;
        };
        for(const name in lib.character) {
            const info = lib.character[name] || get.character(name);
            if(!info) continue;
            const skills = info.skills;
            if(skills && Array.isArray(skills) && skills.length) {
                for(const skill of skills) {
                    if(typeof skill === 'string' && filter(skill)) {
                        setSkills.add(skill);
                    }
                }
            }
        }
        return [...setSkills];
    };
    /**
     * 获取卡牌包名字ID列表
     * @param {...('default'|undefined)} args
     * @example
     * get.cardPackNames();
     * get.cardPackNames('default'); - 本体默认卡牌包
     */
    cardPackNames(...args){
        const { defaultPackNames, allPackNames } = extLib.countCardPackMap;
        if(args.includes('default')) return defaultPackNames;
        return allPackNames;
    };
    /**
     * 获取卡牌包ID及对应翻译名称
     * @param {...('default'|undefined)} args
     * @example
     * get.cardPackTranslate();
     * get.cardPackTranslate('default'); - 本体默认卡牌包
     */
    cardPackTranslate(...args){
        const { defaultPackTranslate, allPackTranslate } = extLib.countCardPackMap;
        if(args.includes('default')) return defaultPackTranslate;
        return allPackTranslate;
    };
    /**
     * 获取指定卡牌包内的所有卡牌ID列表
     * @param  {...(string|boolean|string[]|(packName:string, name:string, info:Card) => boolean)} args 
     * @returns {string []}
     * @example
     * get.packsCard(); - 默认本体武将包
     * get.packsCard(false);
     * get.packsCard('标准', '神话再临', '无语');
     * get.packsCard(['标准', '神话再临', '无语']);
     */
    packsCard(...args){
        //?暂时搁置！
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
     * const phaseInfo = get.phaseInfo();
     */
    phaseInfo(event){
        const result = {
            bool: false,
            event: undefined,
            name: undefined,
            currentPhase: undefined,
            index: -1,//当前阶段的索引
            phaseIndex: -1,//当前阶段的索引
            phaseList: [],//标准阶段列表，去除前缀/后缀后的阶段名称
            newPhaseList: [],//标准阶段列表，去除前缀/后缀后的阶段名称
            phaseList_ol: [],//原始阶段列表
            player: undefined,
        };
        let newEvt = _status.event;
        if(event && get.itemtype(event) == "event") newEvt = event;
        if(!newEvt || get.itemtype(newEvt) !== 'event') return result;
        /**@type {GameEvent} */
        const phase = newEvt.getParent("phase", true, true);
        if(!phase || get.itemtype(phase) !== 'event') return result;
        if(phase.phaseList && Array.isArray(phase.phaseList)) {
            result.event = phase;
            result.name = phase.currentPhase;
            result.currentPhase = phase.currentPhase;
            result.index = phase.num;
            result.phaseIndex = phase.num;
            result.phaseList_ol = phase.phaseList;
            const standardPhase = (phaseStr) => {
                const originalPhaseList = [
                    'phaseZhunbei', 'phaseJudge', 'phaseDraw', 
                    'phaseUse', 'phaseDiscard', 'phaseJieshu'
                ];
                if (typeof phaseStr !== 'string') return '';
                for (const stdPhase of originalPhaseList) {
                    if (phaseStr.includes(stdPhase)) {
                        return stdPhase;
                    }
                }
                return '';
            };
            const standardList = phase.phaseList.map(phase => standardPhase(phase)).filter(i => typeof i === 'string' && i.length > 0);
            result.phaseList = standardList;
            result.newPhaseList = standardList;
            result.player = phase.player;
        }
        if(get.itemtype(result.event) !== "event") return result;
        if(typeof result.name !== 'string') return result;
        if(typeof result.index !== 'number' || result.index < 0) return result;
        if(!Array.isArray(result.phaseList_ol) || result.phaseList_ol.length === 0) return result;
        if(result.phaseList_ol.some(i => typeof i !== 'string')) return result;
        if(get.itemtype(result.player) !== "player") return result;
        result.bool = true;
        return result;
    };
    /**
     * 获取当前游戏阶段的各项属性信息：当前阶段的玩家、事件、阶段列表、当前阶段在阶段列表的索引位置
     * @param {'bool' | 'event' | 'name' | 'currentPhase' | 'index' | 'phaseIndex' | 'phaseList' | 'list' | 'phaseList_ol' | 'list_ol' | 'player' | undefined} arg 
     * @example
     * const info = get.nowPhaseInfo();
     * const bool = get.nowPhaseInfo('bool');
     * const event = get.nowPhaseInfo('event');
     * const name = get.nowPhaseInfo('name') || get.nowPhaseInfo('currentPhase');
     * const index = get.nowPhaseInfo('index') || get.nowPhaseInfo('phaseIndex');
     * const phaseList = get.nowPhaseInfo('phaseList') || get.nowPhaseInfo('list');
     * const phaseList_ol = get.nowPhaseInfo('phaseList_ol') || get.nowPhaseInfo('list_ol');
     * const player = get.nowPhaseInfo('player');
     */
    nowPhaseInfo(arg){
        const result = extGet.phaseInfo();
        if(!arg || typeof arg !== 'string') return result;
        if(arg === 'bool') return result.bool;
        if(arg === 'event') return result.event;
        if(arg === 'name' || arg === 'currentPhase') return result.name;
        if(arg === 'index' || arg === 'phaseIndex') return result.index;
        if(arg === 'phaseList' || arg === 'list') return result.phaseList;
        if(arg === 'phaseList_ol' || arg === 'list_ol') return result.phaseList_ol;
        if(arg === 'player') return result.player;
        return result;
    };
    /**
     * 获取除当前阶段外，剩余的其他所有还未执行的阶段
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example
     * const RemainingList = get.remainingPhase();
     */
    remainingPhase(isStandard = true){
        let RemainingList = [];
        const result = extGet.phaseInfo();
        if(result.bool) {
            const phaseList = isStandard ? result.phaseList : result.phaseList_ol;
            const phaseIndex = result.index;
            const getNum = phaseIndex + 1;
            if(getNum >= phaseList.length) return RemainingList;
            if(getNum < 0) return RemainingList;
            return phaseList.slice(getNum);
        } else {
            return RemainingList;
        }
    };
    /**
     * 获取除当前阶段外，已经执行完的所有阶段
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example
     * const passedList = get.passedPhase();
     */
    passedPhase(isStandard = true){
        let PassedList = [];
        const result = extGet.phaseInfo();
        if(result.bool) {
            const phaseList = isStandard ? result.phaseList : result.phaseList_ol;
            const phaseIndex = result.index;
            if (phaseIndex <= 0) return PassedList; 
            return phaseList.slice(0, phaseIndex);
        } else {
            return PassedList;
        }
    };
    /**
     * 获取当前阶段的名称，如果有
     * @param {boolean} isStandard - 是否返回标准化阶段列表
     * @returns {string[]}
     * @example
     * const phaseName = get.nowPhase();
     */
    nowPhase(isStandard = true){
        let NowPhase = [];
        const result = extGet.phaseInfo();
        if(result.bool) {
            const phaseList = isStandard ? result.phaseList : result.phaseList_ol;
            const phaseIndex = result.index;
            if(phaseIndex >= 0 && phaseIndex < phaseList.length) {
                NowPhase = [phaseList[phaseIndex]];
            }
            return NowPhase;
        } else {
            return NowPhase;
        }
    };
    /**
     * 检查除当前阶段外，剩余阶段中是否包含某个还未执行的阶段
     * @param {string} findPhase 
     * @returns {boolean}
     * @example
     * const hasPhase = get.hasPhase('phaseDiscard') || get.hasPhase('弃牌阶段') || get.hasPhase('弃牌');
     * const hasPhase = get.hasPhase('phaseJudge') || get.hasPhase('判定阶段') || get.hasPhase('判定');
     */
    hasPhase(findPhase){
        const phaseMap = {
            'phaseZhunbei': get.translation('phaseZhunbei'),
            'phaseJudge': get.translation('phaseJudge'),
            'phaseDraw': get.translation('phaseDraw'),
            'phaseUse': get.translation('phaseUse'),
            'phaseDiscard': get.translation('phaseDiscard'),
            'phaseJieshu': get.translation('phaseJieshu')
        };
        const RemainingList = extGet.remainingPhase(true);
        return RemainingList.some(phase => phase === findPhase || phaseMap[phase] === findPhase || phaseMap[phase].replace('阶段', '') === findPhase);
    };

    /**
     * 获取玩家的皮肤地址。
     * @param {Player} player - 代表玩家的对象。
     * @returns {string | undefined} - 返回玩家皮肤的URL地址，如果玩家对象无效或未找到皮肤地址，则返回undefined。
     */
    playerSkinPath(player){
        if(!player || get.itemtype(player) !== "player") return undefined;
        const currentImagePath = player.node.avatar.style.backgroundImage;
        const matches = currentImagePath.match(/url\(["']?([^"']*)["']?\)/);
        if (matches && matches[1]) {
            return matches[1];
        } else {
            return undefined;
        }
    };
    /**
     * 获得玩家的皮肤ID或路径。
     * 
     * @param {Player} player - 代表玩家的对象。
     * @param {boolean} [isPath=false] - 如果为true，则返回皮肤的完整路径；如果为false，则返回皮肤的名称。
     * @example
     * get.playerSkinID(game.me);
     * get.playerSkinID(game.me, true); // 返回完整路径
     * @returns {string | undefined} - 返回玩家皮肤的名称或路径，如果玩家对象无效或未找到皮肤，则返回undefined。
     */
    playerSkinID(player, isPath = false){
        if(!player || get.itemtype(player) !== "player") return undefined;
        const ImagePath = extGet.playerSkinPath(player);
        if(!ImagePath) return undefined;
        if (isPath) {
            return ImagePath;
        } else {
            const pathParts = ImagePath.split('/');
            const fileName = pathParts[pathParts.length - 1];
            const skinName = fileName.replace(/\.[^/.]+$/, "");
            return skinName;
        }
    };
    /**
     * 获取武将的真实名称
     * @description 
     * 1. 去除名称末尾可能的 '_ab' 后缀。
     * 2. 通过 lib.translate 获取武将翻译名称。
     * 3. 根据 lib.translate[原名_prefix] 配置，去除名称开头的势力/称号前缀。
     * @param {string} name - 武将原始名称标识符
     * @param {boolean} [noab=true] - 是否先去除 '_ab' 后缀再进行处理
     * @returns {string|undefined} 处理后的真实名称，若无法获取则返回 undefined
     */
    playerRealName_first(name, noab = true){
        if(!name || typeof name !== 'string') return undefined;
        const ends = '_ab';
        let get_setPrefix = name;
        if(name.endsWith(ends)) get_setPrefix = name.slice(0, -ends.length);
        let checkName = name;
        if(noab) checkName = get_setPrefix;
        let getName = lib.translate[checkName];
        if(!getName || typeof getName !== 'string') return undefined;
        const prefix = lib.translate[get_setPrefix + '_prefix'];
        if(prefix) {
            let prefixList = prefix.split("|");
            while(prefixList.length) {
                const px = prefixList.shift();
                if(getName.startsWith(px)) {
                    getName = getName.slice(px.length);
                    continue;
                }
                break;
            }
        }
        return getName;
    };
    /**
     * 获取玩家当前操控的武将牌中，所有武将的真实名称列表
     * @description 
     * 1. 支持传入 Player 对象或字符串名称。
     * 2. 若为 Player 对象，会自动遍历 player.name 及 player.name1 ~ player.name5（适配多将模式）。
     * 3. 对每个武将名称调用 playerRealName_first 获取去前缀/后缀后的真实名称。
     * 4. 结果自动去重。
     * @param {Player | string} player - 玩家对象或武将名称字符串
     * @returns {string[]} 真实名称数组（已去重）
     * @example
     * get.playerRealNames(game.me);
     */
    playerRealNames(player){
        let checkNames = [];
        if(typeof player === 'string') {
            checkNames = [player];
        } else if(get.itemtype(player) === 'player') {
            /**适配多将的情况 */
            for(let i = 0; i < 6; i++) {
                const name = i === 0 ? player.name : player[`name${i}`];
                if(name && typeof name === 'string') {
                    checkNames.push(name);
                }
            }
        }
        checkNames = [...new Set(checkNames)];
        const RealNames = [];
        if(!checkNames.length) return RealNames;
        for(const name of checkNames) {
            const RealName1 = extGet.playerRealName_first(name);
            if(RealName1 && typeof RealName1 === 'string') {
                RealNames.push(RealName1);
            }
            const RealName2 = extGet.playerRealName_first(name, false);
            if(RealName2 && typeof RealName2 === 'string') {
                RealNames.push(RealName2);
            }
        }
        return [...new Set(RealNames)];
    };
    /**
     * @description 展开玩家信息
     * @example
     * get.expandCharacterInfo(game.me);
     */
    expandCharacterInfo(player){
        let name;
        if(get.itemtype(player) === "player") {
            name = player.name;
        } else {
            name = player;
        }
        const list = [];
        if(!name || typeof name !== 'string' || !get.character(name)) return list;
        list.push(name);
        const parts = name.split(/[_\-]/);
        for(const part of parts) {
            if(/^[a-zA-Z]+$/.test(part)) {
                for(let i = 1; i <= part.length; i++) {
                    list.push(part.substring(0, i));
                }
            }
        }
        const fanyi = get.translation(name);
        if(fanyi && typeof fanyi === 'string' && fanyi !== name && fanyi.length) {
            list.push(fanyi);
        }
        const info = get.character(name);
        const sex = info.sex;
        if(sex && typeof sex === 'string') {
            list.push(sex);
            list.push(get.translation(sex));
        }
        const group = info.group;
        if(group && typeof group === 'string') {
            list.push(group);
            list.push(get.translation(group));
        }
        const skills = info.skills;
        if(skills && Array.isArray(skills) && skills.length > 0) {
            skills.forEach(item => {
                list.push(item);
                list.push(get.translation(item));
            });
        }
        const hp = info.hp;
        if(hp && typeof hp === 'number') {
            list.push(hp.toString());
        }
        const maxHp = info.maxHp;
        if(maxHp && typeof maxHp === 'number') {
            list.push(maxHp.toString());
        }
        const names = extGet.playerRealNames(name);
        if(names && Array.isArray(names) && names.length > 0) {
            list.push(...names);
            for(const char of names) {
                const parts = char.split(/[_\-]/);
                for(const part of parts) {
                    if(/[\u4e00-\u9fa5]/.test(part)) {
                        for(let i = 1; i <= part.length; i++) {
                            list.push(part.substring(0, i));
                        }
                    }
                }
            }
        }
        const prefix = lib.translate[name + '_prefix'];
        if(prefix && typeof prefix === 'string' && prefix.length) {
            list.push(prefix);
        }
        for(const packName in lib.characterPack) {
            if(!lib.characterPack.hasOwnProperty(packName)) continue;
            const map = lib.characterPack[packName];
            if(typeof map !== 'object') continue;
            if(map[name]) {
                list.push(packName);
                const packName2 = get.translation(name+'_character_config');
                if(packName2 && typeof packName2 === 'string' && packName2 !== name && packName2.length) {
                    const cleanName = packName
                        .replace(/<[^>]*>/g, '')
                        .replace(/[\p{P}\p{S}\s]/gu, '');
                    if(cleanName.length) {
                        list.push(cleanName);
                    }
                }
            }
        }
        return [...new Set(list)];
    };
    /**
     * @description 获取所有符合指定条件的武将
     * @param  {...any} args 
     * @returns 
     * @example
     * get.yzlhMode_Characters('thunderyujun');
     * get.yzlhMode_Characters();
     */
    yzlhMode_Characters(...args) {
        const names = extGet.packsCharacter(false,(pack, name, character) => {
            const bool = lib.filter.characterDisabled(name);
            if(bool) return false;
            const bool2 = lib.filter.characterDisabled2(name);
            if (bool2) return false;
            if(args.length > 0) {
                const list = extGet.expandCharacterInfo(name);
                return args.every(item => list.includes(item));
            }
            return true;
        });
        return extFunction.fyShuffle([...new Set(names)]);
    };
    /**
     * 获取目标玩家操控的武将牌角色中是否含有指定武将
     * @param {Player} target 
     */
    checkTargetHas(target = game.me, name = '杨戬') {
        if(!target) return false;
        if(!name || typeof name !== 'string') return false;
        if(get.itemtype(target) === "player") {
            let checkNames = [];
            /**适配多将的情况 */
            for(let i = 0; i < 6; i++) {
                const name = i === 0 ? target.name : target[`name${i}`];
                if(name && typeof name === 'string') {
                    checkNames.push(name);
                }
            }
            checkNames = [...new Set(checkNames)];
            if(checkNames.includes(name)) return true;
            const fanyis = checkNames.map(namex => get.translation(namex));
            if(fanyis.includes(name)) return true;
            if(fanyis.some(namex => namex.includes(name))) return true;
            const RealNames = extGet.playerRealNames(target);
            return RealNames.includes(name);
        }
        return false;
    };
    /**
     * 判断技能是否技羁绊技
     * @param {string} skill 
     * @param {Player} player 
     * @example
     * get.checkFettersSkill('thunderyujun', game.me);
     */
    checkFettersSkill(skill, player){
        if(!skill || typeof skill !== 'string') return false;
        const info = get.info(skill);
        if(!info || !info.fettersSkill) return false;
        const getfunc = (any) => {
            if(!any) return [];
            if(typeof any === 'string') {
                return [any];
            } else if(Array.isArray(any)) {
                return any.filter(i => typeof i === 'string');
            }
            return [];
        };
        let fetterNames = [];
        const fetter = info.fettersSkill;
        if(typeof fetter === 'function') {
            const result = fetter(skill, player);
            fetterNames = getfunc(result);
        } else {
            fetterNames = getfunc(fetter);
        }
        if(!fetterNames.length) return false;
        /**
         * @param {string []} fetterNames 
         * @param {string} namex 
         */
        const checkHasCharacter = (fetterNames, namex) => {
            if(!fetterNames || !fetterNames.length) return false;
            const checkRealNames = extGet.playerRealNames(namex);
            if(!checkRealNames || !checkRealNames.length) return false;
            return checkRealNames.some(n =>fetterNames.includes(n));
        };
        const chars = lib.character;
        for(const namex in chars) {
            if(checkHasCharacter(fetterNames, namex)) return true;
        }
        return false;
    };
    /**
     * 获取玩家所有正在生效的技能中：羁绊技映射Map
     * @param {Player} player 
     * @param { string | boolean | null } [arg2=false] - 设置为false 时 不包括hidden技能(暗将)，包括不可见技能等。
     * @param { boolean | null} [arg3=false] - 设置为false 时 排除装备技能。
     * @param {boolean} [arg4=true] - 设置为false 时 将包含失效或被封印的技能。
     * @returns {Object.<string, Player[]>} 返回一个对象，键为羁绊技能名称(string)，值为该技能对应的羁绊角色列表(Player[])。
     * @description 羁绊技：规则
     *  - 玩家释放此技能时，场上对应的羁绊角色均执行本技能增益效果。
     */
    fettersSkillMap(player, arg2 = false, arg3 = false, arg4 = true){
        const fetterMap = {};
        if(!player || get.itemtype(player) !== 'player') return fetterMap;
        const getfunc = (any) => {
            if(!any) return [];
            if(typeof any === 'string') {
                return [any];
            } else if(Array.isArray(any)) {
                return any.filter(i => typeof i === 'string');
            }
            return [];
        };
        /** @param {string[]} fetterNames */
        const getCharacters = (fetterNames) => {
            /**@type {Player[]} */
            const targets = [];
            if(!fetterNames || !Array.isArray(fetterNames)) return targets;
            if(fetterNames.length == 0) return targets;
            /**@type {Player[]} */
            const allPlayers = game.players.filter(o => o.isIn());
            if(!allPlayers || !allPlayers.length) return targets;
            for(const p of allPlayers) {
                if(p == player) continue;
                const RealNames = extGet.playerRealNames(p);
                if(!RealNames || !RealNames.length) continue;
                const bool = fetterNames.some(n => {
                    return RealNames.includes(n);
                });
                if(bool) targets.push(p);
            }
            return targets;
        };
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(arg2, arg3, arg4));
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.fettersSkill) continue;
            if(extGet.checkFettersSkill(skill, player)) {
                let fetterNames = [];
                const fetter = info.fettersSkill;
                if(typeof fetter === 'function') {
                    const result = fetter(skill, player);
                    fetterNames = getfunc(result);
                } else {
                    fetterNames = getfunc(fetter);
                }
                const fetterPlayers = getCharacters(fetterNames);
                if(!fetterMap[skill]) fetterMap[skill] = [];
                fetterMap[skill].push(...fetterPlayers);
            }
        }
        return fetterMap;
    };
    /**
     * 获取指定羁绊技能对应的场上现有的羁绊角色列表。
     * @param {string | boolean} skill - 指定的羁绊技能名称。若传入 true，则获取所有羁绊技能对应的全部羁绊角色。
     * @param {Player} player - 玩家对象
     * @param { string | boolean | null } [arg2=false] - 设置为false 时 不包括hidden技能(暗将)，包括不可见技能等。
     * @param { boolean | null} [arg3=false] - 设置为false 时 排除装备技能。
     * @param {boolean} [arg4=true] - 设置为false 时 将包含失效或被封印的技能。
     * @returns {Player[]} 返回一个包含羁绊角色的玩家数组。
     * @description 基于 fettersSkillMap 的结果，筛选出指定技能关联的场上现有的羁绊角色列表。
     */
    fettersSkillCharacters(skill, player, arg2 = false, arg3 = false, arg4 = true){
        const fetterTargets = new Set();
        const fettersSkillMap = extGet.fettersSkillMap(player, arg2, arg3, arg4);
        if(!fettersSkillMap || typeof fettersSkillMap !== 'object') return [...fetterTargets];
        const allSkills = Object.keys(fettersSkillMap);
        if(allSkills.length == 0) return [...fetterTargets];
        let skills;
        if(typeof skill === 'string') {
            skills = [skill];
        } else if(Array.isArray(skill)) {
            skills = skill.filter(i => typeof i === 'string');
        } else if(typeof skill === 'boolean' && skill == true) {
            skills = allSkills;
        }
        if(!skills || !Array.isArray(skills) || skills.length == 0) return [...fetterTargets];
        for(const thisSkill of skills) {
            if(!fettersSkillMap[thisSkill]) continue;
            const fetterPlayers = fettersSkillMap[thisSkill];
            if (Array.isArray(fetterPlayers)) {
                for (const p of fetterPlayers) {
                    if (p && get.itemtype(p) === 'player') {
                        fetterTargets.add(p);
                    }
                }
            }
        }
        return [...fetterTargets];
    };
    /**
     * 获取本扩展储存配置项的信息 - 局内调用
     * @param {string} key - 本扩展配置项
     * @param {boolean} isOriginal - 若结果为数字字符串，布尔值为false时返回数字，否则返回字符串
     * @example
     * get.yzlhConfig('TAFset_lutou', false);
     */
    yzlhConfig(key, isOriginal = true) {
        if(!key || typeof key !== 'string') return undefined;
        const result = game.getExtensionConfig("银竹离火", key);
        if(!result) return false;
        if(typeof result === 'boolean') {
            return result;
        } 
        else if(typeof result === 'string') {
            const isNumeric = !isNaN(result) && !isNaN(parseFloat(result));
            if(!isNumeric) return result;
            return isOriginal ? result : parseFloat(result);
        } 
        else if(typeof result === 'number') {
            return result;
        } 
        else {
            return result;
        }
    };
    /**
     * 获取一张卡牌的judge函数
     * @param {Card | VCard | object | string} card 
     * @return {Function | undefined} 返回卡牌的judge函数，若卡牌不存在或没有judge函数，则返回undefined。
     */
    cardJudgeFunc(card){
        if(!card) return undefined;
        if (typeof card == "string") card = { name: card, isCard: true };
        const cardInfo = card.viewAs ? lib.card[card.viewAs] : get.info(card,false);
        if (!cardInfo || !cardInfo?.judge || typeof cardInfo.judge !== 'function') return undefined;
        return cardInfo.judge;
    };
    /**
     * 获取指定牌堆的卡牌
     * @returns {Card[]}
     * @example
     * get.yzlhPileCards('cardPile');
     * get.yzlhPileCards('discardPile');
     * get.yzlhPileCards();
     */
    yzlhPileCards(){
        const getCards = [];
        const pileMap = {
            'cardPile': '牌堆',
            'discardPile': '弃牌堆',
        };
        const piles = Object.keys(pileMap);
        const pilesNames = Object.values(pileMap);
        const list = piles.concat(pilesNames);
        let pileName = 'allPile';
        const args = Array.from(arguments);
        for(const arg of args) {
            if(typeof arg === 'string' && list.includes(arg)) {
                if(piles.includes(arg)) {
                    pileName = arg;
                } else {
                    for(const name in pileMap) {
                        if(pileMap[name] === arg) {
                            pileName = name;
                            break;
                        }
                    }
                }
            }
        }
        const endPiles = pileName === 'allPile' ? piles : [pileName];
        for(const pile of endPiles) {
            const pileElement = ui[pile];
            if (!pileElement || !pileElement.childNodes) continue;
            const cards = Array.from(pileElement.childNodes);
            if(cards.length) {
                getCards.push(...cards);
            }
        }
        return getCards;
    };
    /**
     * @param {...(Player|number|number|string)} args 
     * @example
     * get.yzlhQTCards(game.me);
     */
    yzlhQTCards(){
        const setResult = { bool: false, gainCards: [], disCards: [], type: 'normal' };
        let player, toNum = 7, targetNum = 36, from = 'h';
        const args = Array.from(arguments);
        for(let i = 0; i < args.length; i++) {
            const arg = args[i];
            if(i === 0 && get.itemtype(arg) === 'player') {
                player = arg;
            } else if(i === 1 && typeof arg === 'number') {
                toNum = arg;
            } else if(i === 2 && typeof arg === 'number') {
                targetNum = arg;
            } else if(i === 3 && typeof arg === 'string') {
                from = arg;
            }
        }
        if(!player || get.itemtype(player) !== 'player') return setResult;
        if(toNum > targetNum) return setResult; 
        /**@type {Card[]}*/
        const cards = player.getCards(from);
        const nowNumSum = cards.reduce((total, card) => {
            let num = get.number(card,player);
            if(typeof num !== 'number') num = 0;
            return total + num;
        }, 0);
        if(cards.length === toNum && nowNumSum === targetNum) return setResult;
        const goFindCards = () => {
            const result = {bool: false, cards: []};
            const baseCount = Math.max(1, Math.ceil(toNum / 2));
            const needCount = toNum - baseCount;
            if(needCount <= 0) return result;
            const basicCards = extFunction.randomGets(cards, baseCount);
            const otherCards = cards.filter(card => !basicCards.includes(card));
            const originalCards = basicCards.concat(extGet.yzlhPileCards(),otherCards);
            if(originalCards.length <= toNum) return result;
            for(let i = 0; i < originalCards.length;  i++ ) {
                const baseCards = [];
                let baseSum = 0;
                for(let j = 0; j < baseCount; j++) {
                    const indx = i + j;
                    if(indx >= originalCards.length) break;
                    const card = originalCards[indx];
                    baseCards.push(card);
                    let num = get.number(card, player);
                    if(typeof num !== 'number') num = 0;
                    baseSum += num;
                }
                if(baseCards.length < baseCount) break;
                const needSum = targetNum - baseSum;
                if(needSum <= 0) continue;
                const otherCards = originalCards.filter(card => !baseCards.includes(card));
                const foundCombo = findComboWithSum(otherCards, needCount, needSum, player);
                if(foundCombo && Array.isArray(foundCombo)) {
                    result.bool = true;
                    result.cards = baseCards.concat(foundCombo);
                    break;
                }
            }
            return result;
        };
        /**
         * 从卡牌数组中找出指定数量的卡牌，使其点数之和为目标值
         * @param {Card[]} cards 
         * @param {number} count - 需要选取的卡牌数量
         * @param {number} targetSum - 目标点数之和
         * @param {Player} player - 玩家对象
         * @returns {Card[] | null} - 找到的卡牌数组，未找到返回 null
         */
        const findComboWithSum = (cards, count, targetSum, player) => {
            const dfs = (index, selected, currentSum) => {
                if (selected.length === count) {
                    return currentSum === targetSum ? selected : null;
                }
                if (index >= cards.length) return null;
                for (let i = index; i < cards.length; i++) {
                    let num = get.number(cards[i], player);
                    if(typeof num !== 'number') num = 0;
                    if (num > targetSum - currentSum) continue;
                    const result = dfs(i + 1, [...selected, cards[i]], currentSum + num);
                    if (result) return result;
                }
                return null;
            };
            return dfs(0, [], 0);
        };
        const findResult = goFindCards();
        if(findResult.bool) {
            setResult.bool = true;
            const changedCards = findResult.cards;
            const toGain = changedCards.filter(card => !cards.includes(card));
            const toDis = cards.filter(card => !changedCards.includes(card));
            setResult.gainCards = toGain;
            setResult.disCards = toDis;
            setResult.type = 'QT';
        } else {
            if(cards.length > toNum || (cards.length < toNum && extGet.yzlhPileCards().length > 0)) {
                setResult.bool = true;
                setResult.type = 'normal';
                const numChange = Math.abs(toNum - cards.length);
                if(cards.length > toNum) {
                    setResult.disCards = extFunction.randomGets(cards, numChange);
                } else {
                    setResult.gainCards = extGet.yzlhPileCards().slice(0, numChange);
                }

            }
        }
        return setResult;
    };
    /**
     * Boss悟空的齐天技能触发的前置条件！
     * @param {...(Player|number|number|string)} args 
     * get.yzlhQTfilter(game.me);
     */
    yzlhQTfilter(...args){
        return extGet.yzlhQTCards(...args).bool;
    };
    get cardsFormSort_pile() {
        return { cardPile: 0, discardPile: 1 };
    };
    get cardsFormSort_field() {
        return { h: 0, e: 1, j: 2, s: 3, x: 4 };
    };
    #cardsFormKeys_pile = new Set(['cardPile', 'discardPile', 'allPile', 'all']);
    #cardsFormKeys_field = new Set(['h', 'e', 'j', 's', 'x']);
    /**
     * 获取指定区域（牌堆或玩家区域）的卡牌列表；本体拷贝卡牌除外(仅限玩家区域内)。
     * 正序：先牌堆、后场上
     *   - 若为牌堆：先牌堆(自上而下)，后弃牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'顺序，按照玩家座次为基准，正序依次获取 h e j s x 的卡牌。
     * 
     * 逆序：先场上、后牌堆
     *   - 若为牌堆：先弃牌堆(自上而下)，后牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'逆序，按照玩家座次为基准，逆序依次获取 x s j e h 的卡牌。
     * @param  @param {...(string|string[]|Object|boolean|number|Player|((card: Card, player?: Player) => boolean))} args - 可变参数，混合传入以下类型的值： 
     * @returns {Card[]} 返回符合要求的卡牌数组
     * @example
     * get.cardsForm('hesjx',`all`) 或 get.cardsForm('hesjx',`allPile`)
     * //正序：获取所有牌堆的卡牌 - 默认 - 先牌堆(自上而下)，后弃牌堆(自下而上)；
     * get.cardsForm();
     * //随机：获取所有牌堆的卡牌 - 随机排序；
     * get.cardsForm(true);
     * //逆序：获取所有牌堆的卡牌 - 先弃牌堆(自上而下)，后牌堆(自下而上)；
     * get.cardsForm(false, true);// 显式传入 isRandom=false, isReverse=true
     * //正序：获取所有在场玩家区域内的卡牌(座次正序)： [...手牌(正序), ...装备牌(正序), ...特殊牌(正序), ...判定牌(正序)，...扩展牌(正序)]
     * get.cardsForm('hesjx');  
     * //逆序：获取所有在场玩家区域内的卡牌(座次逆序)： [...扩展牌(逆序), ...判定牌(逆序), ...特殊牌(逆序), ...装备牌(逆序), ...手牌(逆序)]
     * get.cardsForm('hesjx', false, true);// 显式传入 isRandom=false, isReverse=true
     * //随机：获取所有在场玩家区域内的卡牌
     * get.cardsForm('hesjx', true);  
     * //正序：获取所有在场玩家(座次正序)：手牌中的所有卡牌杀 - 需要显示传入 一名玩家，否则过滤函数中的第二个传参player为false
     * get.cardsForm('h', (card,player) => {return get.name(card,player) === 'sha'});
     * get.cardsForm('h', game.me, (card,player) => {return get.name(card,player) === 'sha'});
     */
    cardsForm(...args){
        const argc = args.length;
        let isRandom = false;
        let isReverse = false;
        let ofPlayer = false;
        let select = Infinity;
        let filterCard = null;
        const rawSources = [];
        let boolIndex = 0;
        for (let i = 0; i < argc; i++) {
            const arg = args[i];
            const type = typeof arg;
            if (type === 'boolean') {
                if (boolIndex === 0) isRandom = arg;
                else if (boolIndex === 1) isReverse = arg;
                boolIndex++;
            } else if (type === 'function') {
                if (filterCard === null) filterCard = arg;
            } else if (type === 'number') {
                select = arg;
            } else if (type === 'string') {
                rawSources.push(arg);
            } else if (Array.isArray(arg)) {
                for (let j = 0; j < arg.length; j++) {
                    if (typeof arg[j] === 'string') rawSources.push(arg[j]);
                }
            } else if (arg !== null && type === 'object') {
                if (get.itemtype(arg) === 'player') {
                    ofPlayer = arg;
                } else {
                    for (const key in arg) {
                        if (!arg.hasOwnProperty(key)) continue;
                        const val = arg[key];
                        if (typeof val === 'string') {
                            rawSources.push(val);
                        } else if (Array.isArray(val)) {
                            for (let j = 0; j < val.length; j++) {
                                if (typeof val[j] === 'string') rawSources.push(val[j]);
                            }
                        }
                    }
                }
            }
        }
        const pileKeys = this.#cardsFormKeys_pile;
        const fieldKeys = this.#cardsFormKeys_field;
        const pilesSet = new Set();
        const fieldsSet = new Set();
        for (let i = 0; i < rawSources.length; i++) {
            const source = rawSources[i];
            if (!source) continue;
            if (pileKeys.has(source)) {
                if (source === 'allPile' || source === 'all') {
                    pilesSet.add('cardPile');
                    pilesSet.add('discardPile');
                } else {
                    pilesSet.add(source);
                }
            } else {
                for (let j = 0; j < source.length; j++) {
                    const ch = source[j];
                    if (fieldKeys.has(ch)) fieldsSet.add(ch);
                }
            }
        }
        if (pilesSet.size === 0 && fieldsSet.size === 0) {
            pilesSet.add('cardPile');
            pilesSet.add('discardPile');
        }
        const desc = isReverse;
        const pilePriority = this.cardsFormSort_pile;
        const fieldPriority = this.cardsFormSort_field;
        const piles = Array.from(pilesSet).sort((a, b) => {
            const pa = pilePriority[a] ?? 99;
            const pb = pilePriority[b] ?? 99;
            return desc ? pb - pa : pa - pb;
        });
        const fields = Array.from(fieldsSet).sort((a, b) => {
            const pa = fieldPriority[a] ?? 99;
            const pb = fieldPriority[b] ?? 99;
            return desc ? pb - pa : pa - pb;
        });
        const result = [];
        const hasFilter = filterCard !== null;
        const limited = !isRandom && select !== Infinity;
        if (limited && select <= 0) return result;
        const collect = (cards) => {
            if (!cards) return false;
            const len = cards.length;
            if (desc) {
                for (let i = len - 1; i >= 0; i--) {
                    const card = cards[i];
                    if (get.itemtype(card) !== 'card' || card.isFake) continue;
                    if (hasFilter && !filterCard(card, ofPlayer)) continue;
                    result.push(card);
                    if (limited && result.length >= select) return true;
                }
            } else {
                for (let i = 0; i < len; i++) {
                    const card = cards[i];
                    if (get.itemtype(card) !== 'card' || card.isFake) continue;
                    if (hasFilter && !filterCard(card, ofPlayer)) continue;
                    result.push(card);
                    if (limited && result.length >= select) return true;
                }
            }
            return false;
        };
        let done = false;
        const collectPiles = () => {
            for (let i = 0; i < piles.length; i++) {
                const el = ui[piles[i]];
                if (el && el.childNodes && collect(el.childNodes)) { done = true; return; }
            }
        };
        const collectFields = () => {
            if (!fields.length) return;
            const hasPlayer = get.itemtype(ofPlayer) === 'player';
            let targets = game.players.concat(game.dead);
            targets = hasPlayer ? targets.sortBySeat(ofPlayer) : targets.sortBySeat();
            if (desc) targets.reverse();
            for (let i = 0; i < fields.length; i++) {
                const field = fields[i];
                for (let j = 0; j < targets.length; j++) {
                    if (collect(targets[j].getCards(field))) { done = true; return; }
                }
            }
        };
        if (desc) {
            collectFields();
            if (!done) collectPiles();
        } else {
            collectPiles();
            if (!done) collectFields();
        }
        if (!result.length) return result;
        if (isRandom) {
            const shuffled = extFunction.fyShuffle(result);
            if (select === Infinity) return shuffled;
            return shuffled.slice(0, Math.min(select, shuffled.length));
        }
        return result;
    };
    /**
     * 获取卡牌拥有的tag标签列表 或判断卡牌是否具有指定tag标签
     * @param {Card | Vcard} card 
     * @param {string} targetTag 
     * @param {Player | undefined} player 
     */
    yzlhCardTag(card, targetTag, player) {
        const tags = new Set();
        const info = get.info(card, player);
        if(info && info.ai && info.ai.tag) {
            const tagMap = info.ai.tag;
            if(typeof tagMap === 'object') {
                for(const tag in tagMap) {
                    if(!tagMap.hasOwnProperty(tag)) continue;
                    let value = tagMap[tag];
                    if(typeof value === 'number') {
                        tags.add(tag);
                    } else if(typeof value === 'function') {
                        const result = value(card, player);
                        if (result !== undefined) {
                            tags.add(tag);
                        }
                    }
                }
            }
        }
        const hasTags = [...tags];
        if(targetTag && typeof targetTag === 'string') {
            return hasTags.includes(targetTag);
        }
        return [...tags]
    };
    yzlhSetGet = {
        name: (card, player) => get.name(card, player),
        color: (card, player) => get.color(card, player),
        suit: (card, player) => get.suit(card, player),
        number: (card, player) => {
            const number = get.number(card, player);
            if(number && typeof number === 'number') {
                return number;
            } else {
                return 0;
            }
        },
        nature: (card, player) => get.nature(card, player),
        type: (card, player) => get.type(card, null, player),
        subtype: (card, player) => get.subtype(card, player),
        tag: (card, player) => {
            const tags = new Set();
            const info = get.info(card, player);
            if(info && info.ai && info.ai.tag) {
                const tagMap = info.ai.tag;
                if(typeof tagMap === 'object') {
                    for(const tag in tagMap) {
                        if(!tagMap.hasOwnProperty(tag)) continue;
                        let value = tagMap[tag];
                        if(typeof value === 'number') {
                            tags.add(tag);
                        } else if(typeof value === 'function') {
                            const result = value(card, player);
                            if (result !== undefined) {
                                tags.add(tag);
                            }
                        }
                    }
                }
            }
            return [...tags];
        },
        /**卡牌的花色序号数，黑红梅方 = 1234*/
        suitNum: (card, player) => { 
            const list = ['spade', 'heart', 'club', 'diamond'];
            const suit = get.suit(card, player);
            if(list.includes(suit)) {
                return list.indexOf(suit) + 1;
            } else {
                return 0;
            }
        },
        /**卡牌的汉字牌名字数*/
        nameNum: (card, player) => { 
            const name = get.name(card, player), nature = get.nature(card, player);
            if(name == 'sha') {
                const shaName = get.translation(nature) + "杀";
                return shaName.length;
            } else {
                const actualCardName = lib.actualCardName, cardname = get.translation(name);
                return (actualCardName.has(cardname) ? actualCardName.get(cardname) : cardname).length;
            }
        },
    };
    yzlhConditionFuncNames() {
        const setGet = extGet.yzlhSetGet;
        const names = [...Object.keys(setGet)];
        const keys = names.slice();
        for (let i = 0; i < keys.length; i++) {
            for (let j = 0; j < keys.length; j++) {
                if (i !== j) {
                    const combinedName1 = `${keys[i]}||${keys[j]}`;
                    const combinedName2 = `${keys[i]}&&${keys[j]}`;
                    names.push(combinedName1,combinedName2);
                }
            }
        }
        return [...new Set(names)];
    };
    /**
     * 根据指定条件筛选卡牌
     * @param {Card[]} cards 
     * @param {Function[]} funcs 
     * @param {false | Player} player - 卡牌参照视角
     * @param {number} num 
     * @param {string} type - 条件组合类型：type = '||' 先找后者，再找前者。十周年文案清剿的逻辑。 
     * @returns {Card[]} 返回符合条件的卡牌数组。
     */
    $filterCardsByCondition(cards, funcs, player, num = 1, type = '&&') {
        const selectedCards = [];
        if(!cards || !Array.isArray(cards) || cards.length === 0) return selectedCards;
        if(!funcs || !Array.isArray(funcs) || funcs.length === 0) return selectedCards;
        if(!player || get.itemtype(player) !== 'player') player = false;
        const selectednum = Math.max(1, Math.min(Number(num) || 1, cards.length));
        const getResult = (result) => {
            const list = [];
            if(!result) return list;
            if(typeof result === 'string' || typeof result === 'number') {
                list.push(result);
            } else if(Array.isArray(result)) {
                const value = result.filter(item => typeof item === 'string' || typeof item === 'number');
                list.push(...value);
            }
            return [...new Set(list)];
        };
        const usedInfos = new Set();
        const getCardInfos = (card) => {
            const list = [];
            for(let i = funcs.length - 1; i >= 0; i--) {
                const func = funcs[i];
                const result = getResult(func(card, player));
                if(!result.length) continue;
                list.push(...result);
                if(type === '||') break;
            }
            return [...new Set(list)];
        };
        for (const card of cards) {
            if (selectedCards.length >= selectednum) break;
            const infos = getCardInfos(card);
            if (!infos.length) continue; 
            const hasConflict = infos.some(info => usedInfos.has(info));
            if (!hasConflict && !selectedCards.includes(card)) {
                selectedCards.push(card);
                infos.forEach(info => usedInfos.add(info));
            }
        }
        return selectedCards;
    };
    /**
     * 展开一张卡牌的所有信息
     * @param {Card | VCard | object | string} card 
     * @param {Player | undefined} player 
     */
    $yzlhCardoriginalInfo(card,player) {
        const cardInfos = [];
        if (typeof card == "string") {
            card = { name: card, isCard: true };
        }
        const info = get.info(card,false);
        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) return cardInfos;
        const getNumberSymbol = (number) => {
            const numberMap = {
                1: 'A',
                10: 'X',
                11: 'J',
                12: 'Q',
                13: 'K'
            };
            return numberMap[number] || number;
        };
        const name = get.name(card,player), nature = get.nature(card, player), color = get.color(card,player), suit = get.suit(card,player);
        const number = get.number(card,player), type = get.type(card, null, player), subtype = get.subtype(card, player), tags = extGet.yzlhCardTag(card, null, player);
        const namelist = [name, get.translation(name), get.translation(nature) + get.translation(name)];
        const naturelist = [nature, get.translation(nature)];
        const colorlist = [color, get.translation(color)];
        const suitlist = [suit, get.translation(suit)];
        const numberlist = [number, get.translation(number), get.cnNumber(number, false), get.cnNumber(number, true), getNumberSymbol(number)];
        const typelist = [type, get.translation(type)];
        const subtypelist = [subtype, get.translation(subtype)];
        const allList = namelist.concat(naturelist, colorlist, suitlist, numberlist, typelist, subtypelist, tags);
        return [...new Set(allList)].filter(item => {
            return (typeof item === 'string' && item.length > 0) || typeof item === 'number';
        });
    };
    /**
     * 根据指定条件获取卡牌
     * @param {string|string[]|Object} specify - 【筛选条件】
     *    - 可以是字符串（如 `'sha'`, `'heart'`, `'name||suit'`, `'name&&suit'`）。
     *    - 可以是数组（如 `['基本', '闪']`，表示同时满足多个条件）。
     *    - 可以是对象（提取其中的 string/number 值作为条件）。
     * @param {...(number|boolean|string|Player|((card: Card, player: Player) => boolean))} args - 【同 cardsForm 的传参】
     * @returns {Card[]} 返回符合条件的卡牌数组。
     * @description
     * 正序：先牌堆、后场上
     *   - 若为牌堆：先牌堆(自上而下)，后弃牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'顺序，按照玩家座次为基准，正序依次获取 h e j s x 的卡牌。
     *
     * 逆序：先场上、后牌堆
     *   - 若为牌堆：先弃牌堆(自上而下)，后牌堆(自下而上)；
     *   - 若为场上：按照传参'hejsx'逆序，按照玩家座次为基准，逆序依次获取 x s j e h 的卡牌。
     * @example
     *  - 1.原分支指定条件获取卡牌方式如下
     *
     * //正序：从所有牌堆，获取至多七张，符合指定条件的卡牌(如果有！！！！) - 默认 - 先牌堆(自上而下)，后弃牌堆(自下而上)；
     * get.specifyCards('♠︎', ...[7]); - 获取黑桃牌
     * get.specifyCards(['club', '酒'], ...[7]); - 获取梅花酒
     * get.specifyCards({ tag:'fireDamage', color:'red' }, ...[7]); - 获取红色的火属性伤害牌
     * get.specifyCards({ any1:[8,'basic','black'], any2: 'sha' }, ...[7]); - 获取黑色、点数8、基本牌、牌名杀
     * get.specifyCards(['damage','最大'], ...[7]); - 获取伤害牌中点数最大的牌。
     *
     * //逆序：从牌堆，随机获取至多七张，符合指定条件的卡牌(如果有！！！！) - 先弃牌堆(自上而下)，后牌堆(自下而上)；
     * //需要：显示传入 isRandom=false, isReverse=true 第二个布尔值代表是否要逆序获取
     * get.specifyCards(8, ...[7, false, true,'cardPile']); - 获取点数为8的牌
     * get.specifyCards('Q', ...[7, false, true,'cardPile']); - 获取点数为12的牌
     * get.specifyCards('二', ...[7, false, true,'cardPile']); - 获取点数为2的牌
     * get.specifyCards('火杀', ...[7, false, true,'cardPile']); - 获取牌名为火杀的牌
     * //从场上随机获得一张点数最大的牌
     * get.specifyCards('max', ...[true,'ej']); - 默认至多一张
     *
     *  - 1.新增分支指定条件获取卡牌方式如下
     * 正序：从所有牌堆，获取至多八张，**不同且**不同的牌。
     * get.specifyCards('name||subtype', ...[8]);  - 牌名不同且副类别不同：先找后者，再找前者，直到满足需求数量，十周年文鸯清剿的逻辑！
     * get.specifyCards('name&&subtype', ...[8]); - 牌名不同且副类别不同：均不同均不同！！！！凸(艹皿艹 )
     * get.specifyCards('number||suit', ...[8]);  - 点数不同且花色不同
     * get.specifyCards('suit||number', ...[8]);  - 点数不同且花色不同 - 十周年文鸯的逻辑这样换个位置就能获得8张牌
     * get.specifyCards('number&&suit', ...[8]);  - 点数不同且花色不同 - 最多获得四张！
     *
     * 随机：从所有牌堆，获取至多八张，**不同且**不同的牌。
     * get.specifyCards('nameNum&&tag', ...[8,true]); - 牌名字数不同且卡牌tag标签不同
     * get.specifyCards('nature', ...[8,true]); - 卡牌具有属性！属性不同
     * get.specifyCards('name', ...[8,true]); - 卡牌名字不同
     * get.specifyCards('color', ...[8,true]); - 卡牌颜色不同
     */
    specifyCards(specify, ...args){
        const condSet = new Set();
        const addCond = (v) => {
            if (typeof v === 'string' || typeof v === 'number') condSet.add(v);
        };
        if (typeof specify === 'string' || typeof specify === 'number') {
            condSet.add(specify);
        } else if (Array.isArray(specify) && specify.length > 0) {
            for (let i = 0; i < specify.length; i++) addCond(specify[i]);
        } else if (specify !== null && typeof specify === 'object') {
            for (const key in specify) {
                if (!specify.hasOwnProperty(key)) continue;
                const val = specify[key];
                if (typeof val === 'string' || typeof val === 'number') {
                    condSet.add(val);
                } else if (Array.isArray(val) && val.length > 0) {
                    for (let i = 0; i < val.length; i++) addCond(val[i]);
                }
            }
        }
        if (condSet.size === 0) return [];
        const newConditions = Array.from(condSet);

        let filterCard = null;
        let select = 1;
        let gotSelect = false;
        let ofPlayer = false;
        const remainArgs = [];
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            const t = typeof arg;
            if (t === 'function') {
                if (filterCard === null) filterCard = arg;
            } else if (t === 'number') {
                if (!gotSelect) { select = arg; gotSelect = true; }
            } else if (t === 'object' && arg !== null && get.itemtype(arg) === 'player') {
                if (ofPlayer === false) ofPlayer = arg;
            } else {
                remainArgs.push(arg);
            }
        }

        const allCards = this.cardsForm(...remainArgs);
        if (allCards.length === 0) return [];

        const setGet = this.yzlhSetGet;
        let chosen = null;
        for (let i = 0; i < newConditions.length; i++) {
            const name = newConditions[i];
            if (typeof name !== 'string') continue;
            if (setGet[name] && typeof setGet[name] === 'function') {
                chosen = { funcs: [setGet[name]], type: '&&' };
                break;
            }
            let sep = name.indexOf('||');
            let type = '||';
            if (sep === -1) { sep = name.indexOf('&&'); type = '&&'; }
            if (sep === -1) continue;
            const name1 = name.slice(0, sep);
            const name2 = name.slice(sep + 2);
            const f1 = name1 !== name2 ? setGet[name1] : null;
            const f2 = setGet[name2];
            if (f1 && typeof f1 === 'function' && f2 && typeof f2 === 'function') {
                chosen = { funcs: [f1, f2], type };
                break;
            }
        }

        if (chosen) {
            const getCards = this.$filterCardsByCondition(allCards, chosen.funcs, ofPlayer, select, chosen.type);
            if (filterCard === null) return getCards;
            const out = [];
            for (let i = 0; i < getCards.length; i++) {
                if (filterCard(getCards[i], ofPlayer)) out.push(getCards[i]);
            }
            return out;
        }

        const minSet = new Set(['min', 'Min', '最小']);
        const maxSet = new Set(['max', 'Max', '最大']);
        let hasMin = false;
        let hasMax = false;
        const specifyConditions = [];
        for (let i = 0; i < newConditions.length; i++) {
            const c = newConditions[i];
            if (minSet.has(c)) hasMin = true;
            else if (maxSet.has(c)) hasMax = true;
            else specifyConditions.push(c);
        }
        const applyMinMax = (hasMin || hasMax) && !(hasMin && hasMax);

        const getCards = [];
        const numbers = applyMinMax ? [] : null;
        for (let i = 0; i < allCards.length; i++) {
            const card = allCards[i];
            if (get.itemtype(card) !== 'card') continue;
            const cardInfos = this.$yzlhCardoriginalInfo(card, ofPlayer);
            const infoSet = new Set(cardInfos);
            let ok = true;
            for (let j = 0; j < specifyConditions.length; j++) {
                if (!infoSet.has(specifyConditions[j])) { ok = false; break; }
            }
            if (!ok) continue;
            getCards.push(card);
            if (numbers) {
                const n = get.number(card, ofPlayer);
                numbers.push((n && typeof n === 'number') ? n : 0);
            }
        }
        if (getCards.length === 0) return [];

        let resultCards;
        if (applyMinMax) {
            const target = hasMin ? Math.min(...numbers) : Math.max(...numbers);
            resultCards = [];
            for (let i = 0; i < getCards.length; i++) {
                if (numbers[i] === target) resultCards.push(getCards[i]);
            }
        } else {
            resultCards = getCards;
        }

        const lim = select < resultCards.length ? select : resultCards.length;
        if (filterCard === null) return resultCards.slice(0, lim);
        const out = [];
        for (let i = 0; i < resultCards.length && out.length < lim; i++) {
            const card = resultCards[i];
            if (filterCard(card, ofPlayer)) out.push(card);
        }
        return out;
    };
    /**@type {Set<string>} */
    #inpile_Names = new Set();//缓存卡牌名称
    /**@type {Set<string>} */
    #inpile_Natures = new Set();//缓存卡牌属性
    /** @type {Set<VCard>}*/
    #viewAsCards = new Set();//用于缓存当前牌堆所有牌的ViewAs列表
    get inpileList(){
        return lib?.card?.list || [];
    };
    /**
     * 获取当前牌堆所有符合条件的ViewAs列表
     * @param  {...(string|(card:VCard,player:Player)=>boolean)}  args 
     * @returns {VCard[]}
     * get.viewAsCards('longhun');
     */
    viewAsCards(...args){
        const viewAs = [];
        let storage = undefined, player = false, filterCard = (card, player) => true;
        for(const arg of args){
            if(typeof arg === 'string') {
                storage = arg;
            } else if(typeof arg === 'function') {
                filterCard = arg;
            } else if(get.itemtype(arg) === 'player') {
                player = arg;
            }
        }
        const needUpdate = (()=> {
            if(!this.#viewAsCards.size) return true;
            if(lib.inpile.length !== this.#inpile_Names.size) return true;
            if(lib.inpile.some(name => !this.#inpile_Names.has(name))) return true;
            if(lib.inpile_nature.length !== this.#inpile_Natures.size) return true;
            return lib.inpile_nature.some(nature => !this.#inpile_Natures.has(nature));
        })();
        if(needUpdate) {
            const allCards = [];
            this.#inpile_Names = new Set(lib.inpile);
            this.#inpile_Natures = new Set(lib.inpile_nature);
            const keys = new Set();
            const list = this.inpileList;
            for(const item of list) {
                if(!Array.isArray(item) || !item.length) continue;
                const name = item[2] || undefined;
                if(!name || typeof name !== 'string' || !lib.inpile.includes(name)) continue;
                const nature = (()=>{
                    if(item[3] && typeof item[3] === 'string' && lib.inpile_nature.includes(item[3])) return item[3];
                    return undefined;
                })();
                const key = `${name}|${nature ?? ''}`;
                if(keys.has(key)) continue;
                keys.add(key);
                const Vcard = { name: name, nature: nature, isCard: true};
                const card = get.autoViewAs(Vcard, "unsure");
                allCards.push(card);
            }
            const typeOrder = { basic: 0, trick: 1, delay: 2, equip: 3 };
            allCards.sort((a, b) => {
                const typeA = typeOrder[get.type(a)] ?? 99;
                const typeB = typeOrder[get.type(b)] ?? 99;
                if(typeA !== typeB) return typeA - typeB;
                return extGet.yzlhSetGet.nameNum(a, false) - extGet.yzlhSetGet.nameNum(b, false);
            });
            this.#viewAsCards = new Set(allCards);
            return this.viewAsCards(...args);
        } else {
            const viewAsCards = this.#viewAsCards;
            for(const card of viewAsCards) {
                const keys = [`cards`,`isCard`,`storage`,`name`,`nature`];
                for(const item in card) {
                    if(keys.includes(item)) continue;
                    delete card[item];
                }
                card.storage = {};
                if(typeof storage === 'string') {
                    card[storage] = true;
                    card.storage[storage] = true;
                }
                if(!filterCard(card, player)) continue;
                viewAs.push(card);
            }
        }
        return viewAs;
    };
    #yzlhViewAs = new Set();//用于缓存银竹离火衍生卡牌的ViewAs列表
    /**
     * 获取银竹离火衍生卡牌的ViewAs列表
     * @returns {VCard[]}
     * @example
     * get.yzlhViewAs();
     */
    yzlhViewAs(){
        if(this.#yzlhViewAs.size) return [...this.#yzlhViewAs];
        const viewAs = [];
        const list = extGet.yzlhCards(true);
        const getNatures = (info) => {
            const getNs = (nature) => {
                const natures = new Set();
                if (typeof nature === 'string') {
                    natures.add(nature);
                } else if (Array.isArray(nature)) {
                    const values = nature.filter(n => typeof n === 'string');
                    values.forEach(n => natures.add(n));
                }
                return [...natures];
            };
            const natureArgs = [], natures = new Set();
            const nature = info.nature;
            if(nature) natureArgs.push(nature);
            const cardNature = info.cardnature;
            if(cardNature) natureArgs.push(cardNature);
            if(!natureArgs.length) return [];
            for(const natureArg of natureArgs) {
                const ns = getNs(natureArg);
                ns.forEach(n => natures.add(n));
            }
            return [...natures];
        };
        for(const name of list) {
            const info = lib.card[name];
            if(!info || typeof info !== 'object' || info === null) continue;
            const natures = getNatures(info);
            if(natures.length) {
                for(const nature of natures) {
                    const Vcard = { name: name, nature: nature, isCard: true };
                    const card = get.autoViewAs(Vcard, "unsure");
                    viewAs.push(card);
                }
            } else {
                const Vcard = { name: name, nature: undefined, isCard: true };
                const card = get.autoViewAs(Vcard, "unsure");
                viewAs.push(card);
            }
        }
        const typeOrder = { basic: 0, trick: 1, delay: 2, equip: 3 };
        viewAs.sort((a, b) => {
            const typeA = typeOrder[get.type(a)] ?? 99;
            const typeB = typeOrder[get.type(b)] ?? 99;
            if(typeA !== typeB) return typeA - typeB;
            return extGet.yzlhSetGet.nameNum(a, false) - extGet.yzlhSetGet.nameNum(b, false);
        });
        for(const card of viewAs) this.#yzlhViewAs.add(card);
        return viewAs;
    };
    /**
     * 获取卡牌索引或判断是否有对应牌名
     * @param {Card|VCard|string} card 
     * @param {...(Player|string|number)} args 
     */
    #yzlhCardIndex(card, ...args) {
        let count = 0;
        let player, position = `h`, max = 1;
        for(const arg of args) {
            if(get.itemtype(arg) === `player`) {
                player = arg;
            } else if(get.itemtype(arg) === `string`) {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'number') {
                max = arg;
            }
        }
        if(!player || get.itemtype(player) !== `player`) return -1;
        card = extGame.creatAutoViewAs(card, player);
        if(!card) return -1;
        const name2 = card.name;
        const cards = card.cards || [];
        const list = game.callFuncUseStepCache(
            "extGet.yzlhCardList",
            (p, pos, nm) => Array.from(p.iterableGetCards(pos)).filter(it => get.name(it, p) === nm),
            [player, position, name2]
        );
        for (let item of list) {
            const name = get.name(item, player);
            if (name === name2) {
                if (cards.length) {
                    if (cards.includes(item)) return count;
                    count++;
                    continue;
                }
                count++;
                if (count >= max) {
                    return count - 1;
                }
            }
        }
        return -1;
    };
    /**
     * 获取卡牌索引
     * @param {Card|VCard|string} card 
     * @param {...(Player|string|number)} args 
     * @example
     * get.yzlhCardIndex(`sha`, game.me, 1);
     * get.yzlhCardIndex(game.me.getCards(`h`)[1], game.me, 5);
     * get.yzlhCardIndex('sha', player, N) !== -1//玩家至少有N张杀
     */
    yzlhCardIndex(card, ...args) {
        return this.#yzlhCardIndex(card, ...args);
    };
    /**
     * @param {string|Card|VCard} item 
     * @param {Player} player 
     * @returns {string | VCard | undefined} 
     * 如果返回字符串代表的是技能；如果返回的是对象代表的是虚拟牌；如果返回undefined则表示无效。
     */
    #originalItem(item, player = get.player() || game.me){
        if (typeof item === "string") {
            if(lib.card[item]) {
                return extGame.creatAutoViewAs(item, player);
            } else if(lib.skill[item]) {
                return item;
            }
        }
        return extGame.creatAutoViewAs(item, player);
    };
    /**
     * 获取卡牌的原始优先级
     * @param {string|Card|VCard} item 
     * @param {Player} player 
     * @example
     * extGet.olOrder('TAF_suijiyingbian_viewAs',game.me)
     * get.olOrder('sha',game.me)
     * get.order({name:'TAF_wuleijue'},game.me)
     */
    olOrder(item, player = get.player() || game.me){
        let order = -1;
        const card = this.#originalItem(item, player);
        if(!card) return order;
        const info = get.info(card);
        if(!info || typeof info !== 'object' || info === null) return order;
        const ai = info.ai;
        if(!ai || typeof ai !== 'object' || ai === null) return order;
        if (ai.order) order = ai.order;
        else if (ai.basic && ai.basic.order) order = ai.basic.order;
        if (order == void 0) return -1;
        let num = order;
        if (typeof order == "function") {
            num = order(card, player);
        }
        return typeof num === 'number' ? num : -1;
    };
    #olValue(item, player = get.player() || game.me, method){
        let result = 0;
        let value;
        const card = this.#originalItem(item, player);
        if(!card) return result;
        const isCard = typeof card === 'object' && card !== null;
        if (isCard && card[`_modValue`] && typeof card[`_modValue`] === 'function') {
            return card[`_modValue`](player, method);
        }
        const info = get.info(card);
        if(!info || typeof info !== 'object' || info === null) return result;
        const ai = info.ai;
        if(!ai || typeof ai !== 'object' || ai === null) return result;
        if (ai.value) value = ai.value;
        else if (ai.basic && ai.basic.value) value = ai.basic.value;
        if (value == void 0) return result;
        if (typeof value == `number`) return value;
        const sCard = isCard ? (card.cards || []).length ? card.cards[0] : card : card;
        const index = extGet.yzlhCardIndex(item, player, `hs`, 5);
        if (typeof value == "function") {
            result = value(sCard, player, index, method);
        } else if (Array.isArray(value)) {
            if (method == "raw") {
                result = value[0];
            } else {
                if (index < value.length) {
                    result = value[Math.max(0, index)];
                } else {
                    result = value[value.length - 1];
                }
            }
        }
        return typeof result === 'number' ? result : 0;
    };
    #olUseful(item, player = get.player() || game.me){
        let result = -1;
        let useful;
        const card = this.#originalItem(item, player);
        if(!card) return result;
        const isCard = typeof card === 'object' && card !== null;
        const sCard = isCard ? (card.cards || []).length ? card.cards[0] : card : card;
        if (isCard) {
            if (get.position(sCard) == "j") return result;
            if (get.position(sCard) == "e") return get.equipValue(sCard);
            if (card[`_modUseful`] && typeof card[`_modUseful`] === 'function') {
                return card[`_modUseful`]();
            }
        }
        const index = extGet.yzlhCardIndex(item, player, `h`, player.countCards(`h`));
        const info = get.info(card);
        if(!info || typeof info !== 'object' || info === null) return result;
        const ai = info.ai;
        if(!ai || typeof ai !== 'object' || ai === null) return result;
        if (ai.useful) useful = ai.useful;
        else if (ai.basic && ai.basic.useful) useful = ai.basic.useful;
        if (useful == void 0) {
            result = -1;
        } else if (typeof useful == "function") {
            result = useful(card, Math.max(0, index));
        } else if (typeof useful == "number") {
            result = useful;
        } else if (Array.isArray(useful)) {
            const i = Math.max(0, index);
            if (i < useful.length) {
                result = useful[i];
            } else {
                result = useful[useful.length - 1];
            }
        }
        return typeof result === 'number' ? result : -1;
    };
    /**
     * 获取卡牌的原始价值
     * @param {string|Card|VCard} item 
     * @param {Player} player 
     * @param {"raw"|"raw2"} method - 获取原始价值
     * @returns {number}
     * @example
     * extGet.olValue('sha',game.me)
     * get.olValue('sha',game.me)
     * get.value({name:'TAF_wuleijue'},game.me)
     * get.value({name:'TAF_wanjianjue'},game.me)
     * 
     * get.olValue(game.me.getCards('hs')[1],game.me)
     * game.me.getCards('hs')[1]._modValue = function(player, method) {return 1314;}
     * get.olValue(game.me.getCards('hs')[1],game.me)
     * 
     */
    olValue(item, player = get.player() || game.me, method){
        const event = get.event() || {};
        if(get.itemtype(event) === 'event' && event.useCache) {
            return game.callFuncUseStepCache("extGet.olValue", this.#olValue.bind(this), [item, player, method]);
        }
        return this.#olValue(item, player, method);
    };
    /**
     * 获取卡牌的原始保留价值
     * @param {string|Card|VCard} item 
     * @param {Player|undefined} player 
     * @returns {number}
     * @example
     * extGet.olUseful('sha',game.me)
     * get.olUseful('sha',game.me)
     * get.olUseful(game.me.getCards('hs')[1],game.me)
     * game.me.getCards('hs')[1]._modUseful = function(player, method) {return 1314;}
     * get.useful(game.me.getCards('hs')[1],game.me)
     * get.useful({name:'TAF_daozhuanqiankun'},game.me)
     */
    olUseful(item, player = get.player() || game.me){
        const event = get.event() || {};
        if(get.itemtype(event) === 'event' && event.useCache) {
            return game.callFuncUseStepCache("extGet.olUseful", this.#olUseful.bind(this), [item, player]);
        }
        return this.#olUseful(item, player);
    };
    /**
     * 获取游戏开始后最初的场上所有玩家的顺位列表 - 领域额定列表。
     * @returns {Player[]}
     * @example
     * get.sznLingyuCharacter();
     */
    sznLingyuCharacter(){
        game.broadcastAll((_status) => {
            const item = 'sznLingyu_character';
            if(!(item in _status)) _status[item] = [];
        }, _status);
        return _status['sznLingyu_character'];
    };
    /**
     * 获取领域技的领域范围
     *  - 领域(1) ：领域额定列表中的自己、上家、下家
     *  - 领域(0) ：领域额定列表中的自己 -定义延伸
     * @param { string } skill 
     * @param {Player} player 
     * @returns {number} -1：不是领域技或你没有该技能；0及正整数：领域范围
     * @example
     * get.sznLingyuNum('TAFliemo', game.me);
     */
    sznLingyuNum(skill, player) {
        let num = -1;
        if(!extGame.checkIsSznLingyuSkill(skill, player)) return num;
        if(!player.hasSkill(skill, null, false, false)) return num;
        const original = () => {
            let num = 0;
            const { sznLingyuSkill } = get.info(skill);
            if(typeof sznLingyuSkill === 'function') {
                const funcResult = sznLingyuSkill(skill, player);
                if(typeof funcResult === 'number' && Math.round(funcResult) >= 0) {
                    num = Math.round(funcResult);
                } else if(typeof funcResult === 'boolean' && funcResult) {
                    num = 1;
                }
            } else if(typeof sznLingyuSkill === 'number' && Math.round(sznLingyuSkill) >= 0) {
                num = Math.round(sznLingyuSkill);
            } else if(typeof sznLingyuSkill === 'boolean' && sznLingyuSkill) {
                num = 1;
            }
            return num;
        };
        const storage = () => {
            const item = skill + '_sznLingyuSkill';
            if(!(item in player.storage)) return 0;
            const newnNum = player.storage[item];
            if(typeof newnNum === 'number') {
                return Math.round(newnNum);
            }
            return 0;
        };
        num = Math.max(0, original());
        const result1 = game.checkMod(skill, player, num, "sznLingyuNumber", player);
        if(typeof result1 === 'number') {
            num = Math.max(0, Math.round(result1));
        }
        num = Math.max(0, num + storage());
        const result2 = game.checkMod(skill, player, num, "sznLingyuNumberResult", player);
        if(typeof result2 === 'number') {
            num = Math.max(0, Math.round(result2));
        }
        return num;
    };
    /**
     * 获取目标玩家领域技能的领域范围内的玩家列表
     *  - 规则1：若领域额定列表不包含你，或你没有该领域技，则返回空。
     *  - 规则2：领域范围为0，则返回领域额定列表中的自己 -定义延伸。
     * @param { string } skill 
     * @param {Player} player 
     * @param {boolean} hasDead 是否包含已死亡的玩家
     * @returns {Player[]}
     * @example
     * get.sznLingyuTargets('TAFliemo', game.me);
     */
    sznLingyuTargets(skill, player, hasDead = false) {
        const characters = extGet.sznLingyuCharacter();
        if(!characters || !characters.length) return [];
        const index = characters.indexOf(player);
        if(index < 0) return [];
        const lingyuNum = extGet.sznLingyuNum(skill, player);
        if(lingyuNum < 0) return [];
        if(lingyuNum == 0) return [player];
        const length = characters.length;
        const seen = new Set();
        for(let i = -lingyuNum; i <= lingyuNum; i++) {
            const target = characters[(index + i + length) % length];
            if(target && !seen.has(target)) {
                seen.add(target);
            }
        }
        const result = [...seen];
        const exclude = [], add = [];
        const allPlayers = game.players.concat(game.dead);
        for(const target of allPlayers) {
            const bool = result.includes(target);
            const getMod = game.checkMod(skill, target, player, result, bool, "playerInSznLingyu", target);
            if(typeof getMod === 'boolean') {
                if(getMod && !bool) {
                    add.push(target);
                } else if(!getMod && bool) {
                    exclude.push(target);
                }
            }
        }
        const endResult = [...result, ...add].filter(o => !exclude.includes(o));
        
        return hasDead ?  endResult : endResult.filter(o => !game.dead.includes(o));
    };
    /**
     * 获取目标玩家正在处于谁的领域范围
     * @param {Player} player 
     * @returns {Player[]}
     * @example
     * get.sznLingyuPlayers(game.me);
     */
    sznLingyuPlayers(player){
        if(get.itemtype(player) !== 'player') return [];
        const characters = extGet.sznLingyuCharacter();
        if(!characters || !characters.length) return [];
        const index = characters.indexOf(player);
        if(index < 0) return [];
        const seen = new Set();
        for(const target of characters) {
            if(target.isDead()) continue;
            const skills = target.getSkills(null,false,true);
            if(skills.some(skill => extGet.sznLingyuTargets(skill, target).includes(player))) {
                seen.add(target);
            }
        }
        return [...seen];
    };
    /**
     * 获取一张卡牌的可选择目标数量的范围。
     * @param {string | Card} card 
     * @param {Player | false} player - 是否带入玩家视角
     * @returns {number[]}
     * @example 
     * get.cardSelect('sha',game.me);
     */
    cardSelect(card, player){
        let range = [0, 0];
        let checkCard = undefined;
        if(typeof card === 'string' && lib.card[card]) {
            const obj = { name: card , isCard: true};
            checkCard = get.autoViewAs(obj, "unsure");
        } else if(typeof card === 'object' && card.name && lib.card[card.name]) {
            if(get.itemtype(card) == 'card') {
                checkCard = card;
            } else {
                checkCard = get.autoViewAs(card, "unsure");
            }
        }
        if(!checkCard) return range;
        const info = get.info(checkCard, player);
        const select = get.copy(info.selectTarget);
        if (select === void 0 || select === null) {
            if (info.filterTarget === void 0 || info.filterTarget === null) {
                return [0, 0];
            }
            range = [1, 1];
        } else if (typeof select === "number") {
            range = [select, select];
        } else if (get.itemtype(select) === "select") {
            range = select;
        } else if (typeof select === "function") {
            range = select(checkCard, player);
            if (typeof range === "number") {
                range = [range, range];
            }
        }
        game.checkMod(checkCard, player, range, "selectTarget", player);
        if (info.singleCard && info.filterAddedTarget) {
            return [range[0] * 2, range[1] * 2];
        }
        return range;
    };
    /**
     * 获取某个技能信息中，本扩展自定义的标签列表: ['smallfruitSkill']
     * @param {string|string[]} skill 
     * @returns {string[]}
     */
    diyTagSkillTag(skill){
        const getTags = (skill) =>{
            const tags = [];
            if(!skill || typeof skill !== 'string' || !skill.length) return tags;
            const info = get.info(skill);
            if(!info) return tags;
            for(const item in info) {
                if(!item.endsWith("_charlotte")) continue;
                const vaule = info[item];
                if(Array.isArray(vaule)) {
                    const suffix = "_charlotte";
                    const start = item.slice(0, -suffix.length);
                    if(start.length && start in info) {
                        tags.push(start);
                    }
                }
            }
            return tags;
        };
        if(typeof skill == 'string') {
            return [...new Set(getTags(skill))];
        } else if(Array.isArray(skill) && skill.length) {
            skill = skill.filter(s => typeof s === 'string' && s.length);
            const tags = skill.map(s => getTags(s)).flat();
            return [...new Set(tags)];
        } else {
            return [];
        }
    };
    /**
     * 获取目标玩家卡牌中，所有含'杀'的卡牌
     * @param  {...(Player | Player[] | string)} args 
     * @example 
     * get.shaInfoCards(game.me,'hsdaffaa');
     */
    shaInfoCards(...args){
        /**@type {Player[]} */
        let players = [], from = 'h';
        for(const arg of args) {
            if(get.itemtype(arg) === "player") {
                players.push(arg);
            } else if(get.itemtype(arg) === "players") {
                players.push(...arg);
            } else if(typeof arg === 'string') {
                from = this.#getPosition(arg);
            }
        }
        return [...new Set(players)].map(player => {
            return player.getCards(from, card => extGame.checkCardHasSha(card, player));
        }).flat();
    };
    /**
     * 获取目标角色的武将牌面上的勾玉总数
     * @param {Player} player 
     * @example
     * get.maxMagatama‌s(game.me);
     */
    maxMagatama‌s(player){
        let max = 0;
        if(!player || get.itemtype(player) !== 'player') return max;
        const maxHp = isNaN(player.maxHp) ? 0 : player.maxHp;
        max = Math.max(Math.round(maxHp), 0);
        return max;
    };
    /**
     * 获取目标角色的武将牌面上的勾玉数
     * @param {Player} player 
     * @example
     * get.magatamas‌(game.me);
     */
    magatamas‌(player){
        let hp = 0;
        if(!player || get.itemtype(player) !== 'player') return hp;
        const getHp = isNaN(player.hp) ? 0 : player.hp;
        hp = Math.max(Math.round(getHp), 0);
        return hp;
    };
    /**
     * 获取目标角色的武将牌面上的已损失勾玉数
     * @param {Player} player 
     * @example
     * get.damagedMagatama‌s(game.me);
     */
    damagedMagatama‌s(player){
        let num = 0;
        if(!player || get.itemtype(player) !== 'player') return num;
        const maxMagatama‌s = extGet.maxMagatama‌s(player);
        if(maxMagatama‌s === 0 || maxMagatama‌s === Infinity) return num;
        const magatamas‌ = extGet.magatamas‌(player);
        num = Math.max(maxMagatama‌s - magatamas‌, 0);
        return num;
    };
    /**
     * 获取以目标角色的视角下，场上其攻击范围所有司马昭角色的非红桃手牌的实体卡牌列表
     * @param {Player} target 
     * @returns {Card[]}
     * @example 
     * get.zxYingBianCards(game.me);
     */
    zxYingBianCards(target){
        const result = [];
        if(!target || get.itemtype(target) !== 'player') return result;
        const item = `sunzhaoxinViewAs`;
        const card = target.storage[item];
        if(!card || typeof card !== 'object' || card === null) return result;
        if(!(`name` in card) || !lib.card[card.name]) return result;
        /** @type {Player[]} */
        const smzs = game.filterPlayer(o => extGet.checkTargetHas(o,'司马昭') && target.inRange(o));
        if(extGet.checkTargetHas(target,'司马昭') && !smzs.includes(target)) smzs.unshift(target);
        return smzs.map(o => o.getCards('h', card => get.suit(card, o) !== 'heart')).flat();
    };
    /**
     * 获取以目标角色的视角下，可以供【随机应变】使用或打出的所有实体卡牌列表。
     * @param {Player} target 
     * @returns {Card[]}
     * @example 
     * get.allYingBianCards(game.me);
     */
    allYingBianCards(target){
        const result = [];
        if(!target || get.itemtype(target) !== 'player') return result;
        const item = `sunzhaoxinViewAs`;
        const card = target.storage[item];
        if(!card || typeof card !== 'object' || card === null) return result;
        if(!(`name` in card) || !lib.card[card.name]) return result;
        const zxCards = extGet.zxYingBianCards(target);
        const thisCards = target.getCards('h', card => !zxCards.includes(card) && get.name(card,target) === "TAF_suijiyingbian");
        return thisCards.concat(zxCards);
    };
    /**
     * 获取本局游戏中，已使用或打出的过的应变卡牌列表
     * @returns {VCard[]}
     * @example 
     * get.yingbianUsedCards();
     */
    yingbianUsedCards(){
        const item = 'yzlh_YingBianViewAs';
        game.broadcastAll((_status2, item2) => {
            if(!(item2 in _status2) || !Array.isArray(_status2[item2])) {
                _status2[item2] = [];
            }
        }, _status, item);
        const typeOrder = { basic: 0, trick: 1, delay: 2, equip: 3 };
        return _status[item].sort((a, b) => {
            const typeA = typeOrder[get.type(a)] ?? 99;
            const typeB = typeOrder[get.type(b)] ?? 99;
            if(typeA !== typeB) return typeA - typeB;
            return extGet.yzlhSetGet.nameNum(a, false) - extGet.yzlhSetGet.nameNum(b, false);
        });
    };
};
CacheContext.inject(yzlhGet.prototype, [
    "yzlhCardIndex",
    "olValue", "olUseful", "olOrder",
    "nowPhase", "hasPhase",
    "yzlhCardTag", "cardSelect",
    "sznLingyuNum", "sznLingyuTargets", "sznLingyuPlayers",
    "shaInfoCards", "diyTagSkillTag",
    "maxMagatama‌s", "magatamas‌", "damagedMagatama‌s"
]);
extFunction.bindClassToPrototype(yzlhGet, Get.prototype, 'get');
let extGet = new yzlhGet();
lib.arenaReady.push(() => {//缓存
    game.broadcastAll((extGet) => {
        extGet.yzlhViewAs();
    }, extGet);
});
export {
    yzlhGet,
    extGet,
};