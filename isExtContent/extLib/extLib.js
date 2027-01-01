import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
/** @typedef {import('./settings/extConfig.js').extPackInfo} extPackInfo */
/** @typedef {import('./settings/extConfig.js').Skill} extSkill */
/** @typedef {import('./settings/extConfig.js').sznJLCards} sznJLCards */
/** @typedef {import('./settings/extConfig.js').sznJLCardsTranslates} sznJLCardsTranslates */
/** @typedef {import('./settings/extConfig.js').yzlhTips} yzlhTips */
import createMenu from "./settings/createMenu.js";
import skills from "./settings/skill.js";
import ruleSkills from "./settings/ruleSkill.js";
import { createSkillTag, extSkillTag } from "./settings/createSkillTag/createSkillTag.js";
import { translate, dynamicTranslate } from "./settings/translate.js";
import NewProxy from "./settings/NewProxy.js";
import { yzlhSkillTips, extSkillTips } from "./settings/yzlhSkillTips/yzlhSkillTips.js";
import { sznJLGet, sznJLWeaponsInfo, sznJLArmorsInfo, sznJLGiftsInfo, sznJL武器牌, sznJL防具牌, sznJL宝物牌 } from './settings/sznJLCardsBasic.js';
import skinsMap from "../extSkin/yzlhSkins/index.js";
class yzlhLib {
    static originalName = "银竹离火";
    name = yzlhLib.originalName;
    static originalVersion = "1.314";
    version = yzlhLib.originalVersion;
    static originalAuthor = "一两只小果子";
    author = yzlhLib.originalAuthor;
    static date = "2025年8月31日";
    date = yzlhLib.date;
    extLibBasicPath() {
        return lib.init.getCurrentFileLocation(import.meta.url);
    };
    async getMyLibInfo() {
        let basicPath = extLib.extLibBasicPath();
        let newPath = basicPath.slice(0, basicPath.lastIndexOf("isExtContent/extLib/extLib.js"));
        const extensionInfo = await lib.init.promises.json(`${newPath}info.json`);
        return extensionInfo;
    };
    async init() {
        game.broadcastAll(async function(extLib,lib,game) {
            lib.init.css(lib.assetURL + 'extension/银竹离火/isExtContent/css', 'mod-银竹离火');
            lib.init.css(lib.assetURL + 'extension/银竹离火/isExtContent/css', 'ThunderAndFire_SkillTips');
            lib.init.css(lib.assetURL + 'extension/银竹离火/isExtContent/css', 'ThunderAndFire_JLequips');
            lib.init.css(lib.assetURL + 'extension/银竹离火/isExtContent/css', 'ThunderAndFire_Skins');
            if(!get.yzlhSkillTips) get.yzlhSkillTips = (...args) => extLib.yzlhSkillTips(...args);
            lib.translate[`TAF_Xian`] = '仙';
            game.addGroup('TAF_Xian', `<img src="extension/银竹离火/image/group/xian.png"width="30"height="30">`, '仙', {
                color: '#28e3ce',
                image: 'ext:银竹离火/image/group/xian.png',
            });
            const sznJLCardsConfig = await extLib.sznJLCardsConfig(false);
            console.log('将灵装备配置，加载完成。');
        },extLib,lib,game);
    };
    /**
     * 扩展包信息映射表
     * @type {Object.<string, extPackInfo>}
     */
    myExtPacks = {
        yzlhExtOne:{},
        yzlhExtTwo:{},
        yzlhCardOne:{},
        yzlhCardTwo:{},
        yzlhMode:{},
    };
    #yzlhSkinsMap = skinsMap;
    get yzlhSkinsMap() {
        return this.#yzlhSkinsMap;
    };
    /** 本扩展所有皮肤ID集合*/
    get yzlhAllSkinIDs() {
        const ids = new Set();
        for(const [name, skins] of this.#yzlhSkinsMap) {
            const list = skins.map(skin => skin.skinid);
            for(const id of list) ids.add(id);  
        }
        return ids;
    };
    /** 本扩展所有皮肤台词翻译映射*/
    get yzlhAllSkinVoices() {
        /**@type {Record<string, string>} */
        const voices = {};
        for(const [name, skins] of this.#yzlhSkinsMap) {
            for(const skin of skins) {
                const audio = skin.audio;
                if(!audio || typeof audio !== "object") continue;
                const { skill , die } = audio;
                if(skill && typeof skill === "object") {
                    for(const s in skill) {
                        if(!skill.hasOwnProperty(s)) continue;
                        const extAudio = skill[s];
                        if(!extAudio) continue;
                        const { audioList, textList } = extAudio;
                        if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                            for(let i = 0; i < audioList.length; i++) {
                                const str = audioList[i];
                                if(typeof str !== "string") continue;
                                const key = `#${str.slice(0, str.lastIndexOf('.'))}`;
                                if(textList[i]) {
                                    voices[key] = textList[i];
                                }
                            }
                        }
                    }
                }
                if(die && typeof die === "object") {
                    const { audioList, textList } = die;
                    if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                        for(let i = 0; i < audioList.length; i++) {
                            const str = audioList[i];
                            if(typeof str !== "string") continue;
                            const key = `#${str.slice(0, str.lastIndexOf('.'))}:die`;
                            if(textList[i]) {
                                voices[key] = textList[i];
                            }
                        }
                    }
                }
            }
        }
        return voices;
    };
    /**将本扩展皮肤格式转换为本体默认格式 */
    async yzlhCharacterSubstitute() {
        for (const [rawName, skins] of this.#yzlhSkinsMap) {
            const subs = [];
            for (let i = 1; i < skins.length; i++) {
                const skin = skins[i];
                const tags = [];
                tags.push(`img:${skin.skinpath}`);
                if (skin.audio?.die?.audioList?.length) {
                    for (const f of skin.audio.die.audioList) tags.push(`die:${f}`);
                }
                tags.push(`tempname:${skin.skinid}`);
                subs.push([skin.skinid, tags]);
                if (skin.audio?.skill) {
                    for (const skillName in skin.audio.skill) {
                        const list = skin.audio.skill[skillName]?.audioList;
                        if (!list?.length) continue;
                        const info = lib.skill[skillName] || (lib.skill[skillName] = {});
                        if (!info.audioname2) info.audioname2 = {};
                        info.audioname2[skin.skinid] = list.slice();
                    }
                }
            }
            if (subs.length) {
                lib.characterSubstitute[rawName] = (lib.characterSubstitute[rawName] || []).concat(subs);
            }
        }
    };
    /**扩展监听菜单栏武将分栏或卡牌包分栏*/
    createMenu = {...createMenu};
    /**
     * 扩展代理拦截函数集合
     * @type {Object.<string, Function>}
     */
    storage = {};
    countMap = {
        /**
         * 无名杀全部卡牌tag标签
         * @type {string[]}
         */
        cardTags:[],
        /**
         * 无名杀全部卡牌ID
         * @type {string[]}
         */
        cardNames:[],
        /**
         * 无名杀全部卡牌的虚拟卡牌列表
         * @type {VCard[]}
         */
        allViewAs:[],
        extCharacter:{
            /**
             * 本扩展所有武将对象
             * @type {Object.<string, Character>}
             */
            characters:{},
            /**
             * 本扩展所有武将的技能对象
             * @type {Object<string, extSkill>}}
             */
            skills:{},
            /**
             * 本扩展所以武将相关的翻译。
             * @type {Object.<string,string>}
             */
            translate:{},
        },
        extCard:{
            /**
             * 本扩展所有卡牌对象
             * @type {Object.<string, Card>}
             */
            cards:{},
            /**
             * 本扩展所有卡牌的相关技能对象
             * @type {Object<string, extSkill>}}
             */
            skills:{},
            /**
             * 本扩展所以卡牌相关的翻译。
             * @type {Object.<string,string>}
             */
            translate:{},
        },
    };
    countCharacterPackMap = {
        /**
         * 无名杀本体默认武将包ID
         * @type {string[]}
         */
        defaultPackNames: [],
        /**
         * 无名杀本体默认武将包ID及对应翻译名称
         * @type {Object.<string, string>}
         */
        defaultPackTranslate: {},
        /**
         * 所有武将包ID
         * @type {string[]}
         */
        allPackNames: [],
        /**
         * 所有武将包ID及对应翻译名称
         * @type {Object.<string, string>}
         */
        allPackTranslate: {},
    };
    countCardPackMap = {
        /**
         * 无名杀本体默认卡牌包ID
         * @type {string[]}
         */
        defaultPackNames: [],
        /**
         * 无名杀本体默认卡牌包ID及对应翻译名称
         * @type {Object.<string, string>}
         */
        defaultPackTranslate: {},
        /**
         * 所有卡牌包ID
         * @type {string[]}
         */
        allPackNames: [],
        /**
         * 所有卡牌包ID及对应翻译名称
         * @type {Object.<string, string>}
         */
        allPackTranslate: {},
    };
    skill = {...skills};
    ruleSkill = {...ruleSkills};
    translate = {...translate};
    dynamicTranslate = {...dynamicTranslate};
    sznJLCardsBasic = {sznJLGet,sznJLWeaponsInfo,sznJLArmorsInfo,sznJLGiftsInfo,sznJL武器牌,sznJL防具牌,sznJL宝物牌};
    /**本扩展相关规则技能设定集合*/
    async yzlhAddRuleSkils() {
        game.broadcastAll(function(extLib, lib, game, ui, get, ai, _status) {
            Object.assign(lib.skill, extLib.skill);
            Object.assign(lib.skill, extLib.ruleSkill);
            lib.skill.global.push(...Object.keys(extLib.ruleSkill));
            for(const name in extLib.translate) {
                lib.translate[name] = extLib.translate[name];
            }
            for(const name in extLib.dynamicTranslate) {
                lib.dynamicTranslate[name] = extLib.dynamicTranslate[name];
            }
        }, extLib, lib, game, ui, get, ai, _status);
    };
    /** 本扩展代理函数或配置项设定集合*/
    async yzlhNewProxy() {
        game.broadcastAll(async function(NewProxy, extLib, lib, game, ui, get, ai, _status) {
            for(const func in NewProxy) {
                if(typeof NewProxy[func] === "function") await NewProxy[func]();
            }
        }, NewProxy, extLib, lib, game, ui, get, ai, _status);
    };
    /**创建配置项按钮。*/
    async createControls() {
        lib.announce.subscribe("Noname.Game.Event.GameStart", function () {
            const sortcardBool = game.getExtensionConfig("银竹离火", "TAFset_sortcards");
            if(sortcardBool) {
                const control0 = ui.create.system( "智能手牌", async function () {
                    const sortcardBool = game.getExtensionConfig("银竹离火", "TAFset_sortcards");
                    if(sortcardBool) {
                        game.saveConfig("extension_银竹离火_TAFset_sortcards", false);
                        game.log("智能整理手牌，已关闭");
                    } else {
                        game.saveConfig("extension_银竹离火_TAFset_sortcards", true);
                        game.log("智能整理手牌，已开启");
                    }
                }, true, true);
            }
            const autoSwapBool = game.getExtensionConfig("银竹离火", "TAFset_autoSwap");
            if(autoSwapBool) {
                const control1 = ui.create.system( "自娱自乐", async function () {
                    const autoSwapBool = game.getExtensionConfig("银竹离火", 'TAFset_autoSwap');
                    if(autoSwapBool) {
                        game.saveConfig("extension_银竹离火_TAFset_autoSwap", false);
                        game.log("自娱自乐，已关闭");
                    } else {
                        game.saveConfig("extension_银竹离火_TAFset_autoSwap", true);
                        game.log("自娱自乐，已开启");
                    }
                }, true, true);
            }
            const gainCardsBool =  game.getExtensionConfig("银竹离火", "TAFset_gainEveryCards");
            if(gainCardsBool) {
                const contro2 = ui.create.system( "AI卡牌", async function () {
                    const player = game.me;
                    if (player && player.isUnderControl(true)) {
                        const result = await game.me.gainEveryCards().forResult();
                    }
                }, true, true);
            }
            const AIchangeBool =  game.getExtensionConfig("银竹离火", "TAFset_AIchangeCharacter");
            if(AIchangeBool) {
                const contro3 = ui.create.system( "AI换将", async function () {
                    const player = game.me;
                    if (player && player.isUnderControl(true)) {
                        const result = await game.me.AIchangeCharacter().forResult();
                    }
                }, true, true);
            }
            const addjianglingConfig =  game.getExtensionConfig("银竹离火", "TAFset_addjianglingSkills");
            if(addjianglingConfig !== '0') {
                const contro4 = ui.create.system( "将灵", async function () {
                    const player = game.me;
                    if (player && player.isUnderControl(true)) {
                        const result = await game.me.addsznJiangLing().forResult();
                    }
                }, true, true);
            }
        });
    };
    #extSkillTag = new createSkillTag();
    #yzlhSkillTips = new yzlhSkillTips();
    get getYzlhSkillTips() {
        return this.#yzlhSkillTips;
    };
    /**
     * 生成一个超链接格式用于dialog中点击查看解释
     * @param {string | yzlhTips} poptip
     * @returns {string}
     */
    yzlhSkillTips(poptip){
        return extLib.getYzlhSkillTips.getElement(poptip);
    };
    /** 为技能描述文本添加 HTML 颜色格式化标签*/
    yzlhSetColor(string) {
        return extLib.getYzlhSkillTips.yzlhSetColor(string);
    };
    /**
     * 初始化或获取全局存储中的“将灵装备”的配置数据。
     * @param {boolean} [isClear=false] - 是否强制重置配置。
     * @returns {Promise<{
     *   sznJLCards: Record<string, sznJLCards>, 
     *   otherTranslates: sznJLCardsTranslates,
     * }>} 返回卡牌、附加技能翻译文本对象...
     */
    async sznJLCardsConfig(isClear = false){
        const {
            sznJLGet, sznJLWeaponsInfo, sznJLArmorsInfo, sznJLGiftsInfo, 
            sznJL武器牌, sznJL防具牌, sznJL宝物牌 } = extLib.sznJLCardsBasic;
        const sznJLCards = { ...sznJL武器牌, ...sznJL防具牌,...sznJL宝物牌 }
        const otherTranslates = { ...sznJLWeaponsInfo, ...sznJLArmorsInfo, ...sznJLGiftsInfo };
        if(isClear) {
            if(!lib.config.mode_config["ThunderAndFire_sznJLCards"]) lib.config.mode_config["ThunderAndFire_sznJLCards"] = {};
            lib.config.mode_config["ThunderAndFire_sznJLCards"] = {};
            game.saveConfig("sznJLCards", sznJLCards, "ThunderAndFire_sznJLCards");
            game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
        } else {
            if(!lib.config.mode_config["ThunderAndFire_sznJLCards"]) {
                lib.config.mode_config["ThunderAndFire_sznJLCards"] = {};
                game.saveConfig("sznJLCards", sznJLCards, "ThunderAndFire_sznJLCards");
                game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
            } else {
                const update = async () => {
                    const originalsznJLCards = {...sznJL武器牌, ...sznJL防具牌,...sznJL宝物牌};
                    const originalotherTranslates = { ...sznJLWeaponsInfo, ...sznJLArmorsInfo, ...sznJLGiftsInfo };
                    const usedSkills = [];
                    /**@type {Record<string, sznJLCards>} */
                    const sznJLCards = lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards;
                    if(sznJLCards) {
                        for(const name in sznJLCards) {
                            const subtype = sznJLCards[name].subtype;
                            const newOtherSkills = [...new Set(sznJLCards[name].otherSkills)].filter((skill) => {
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
                            if(newOtherSkills.length) {
                                /**获取可添加的技能 */
                                const getcanAddSkills = () => {
                                    /**@type {string[]} */
                                    let canAddSkills = [];
                                    for(const skill of newOtherSkills){
                                        if(usedSkills.includes(skill)) continue;
                                        usedSkills.push(skill);
                                        canAddSkills.push(skill);
                                    }
                                    return canAddSkills;
                                };
                                const canAddSkills = getcanAddSkills();
                                if(canAddSkills.length) {
                                    const endOtherSkills = canAddSkills.slice(-2);
                                    const disSkills = sznJLCards[name].otherSkills.filter(skill => !endOtherSkills.includes(skill));
                                    if(disSkills.length) {
                                        for(const skill of disSkills) {
                                            /**@type {JLotherTranslates} */
                                            const otherTranslates = lib.config.mode_config["ThunderAndFire_sznJLCards"].otherTranslates;
                                            if(otherTranslates && otherTranslates[skill + "_info"]) {
                                                otherTranslates[skill + "_info"] = originalotherTranslates[skill + "_info"];
                                                game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
                                            }
                                            const probabilitySkills = sznJLCards[name].probabilitySkills;
                                            if(probabilitySkills && probabilitySkills[skill]) delete sznJLCards[name].probabilitySkills[skill];
                                        }
                                    }
                                    if(endOtherSkills.length) {
                                        const addstrList = [];
                                        sznJLCards[name].probabilitySkills = {};
                                        for(let i = 0; i < endOtherSkills.length; i++) {
                                            const index = i + 1;
                                            const indexstr = index.toString();
                                            const num = index * 30;
                                            const numstr = num.toString();
                                            const skillName = endOtherSkills[i];
                                            const originalskillInfo = originalotherTranslates[skillName + "_info"];
                                            const probabilitySkills = sznJLCards[name].probabilitySkills;
                                            if(!probabilitySkills[skillName]) sznJLCards[name].probabilitySkills[skillName] = 0;
                                            sznJLCards[name].probabilitySkills[skillName] = num;
                                            const newInfo = originalskillInfo.replace("X", numstr);
                                            /**@type {JLotherTranslates} */
                                            const otherTranslates = lib.config.mode_config["ThunderAndFire_sznJLCards"].otherTranslates;
                                            if(otherTranslates && otherTranslates[skillName + "_info"]) {
                                                otherTranslates[skillName + "_info"] = newInfo;
                                                game.saveConfig("otherTranslates", otherTranslates, "ThunderAndFire_sznJLCards");
                                            }
                                            const cleanInfo = newInfo.replace(/[\s。\.]+$/, '');
                                            const addstr = indexstr + "." + cleanInfo;
                                            addstrList.push(addstr);
                                        }
                                        if (addstrList.length > 0) {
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
                                        }
                                        sznJLCards[name].otherSkills = endOtherSkills;
                                    }
                                } else {
                                    sznJLCards[name].otherSkills = [];
                                    sznJLCards[name].probabilitySkills = {};
                                    sznJLCards[name].skillInfo = originalsznJLCards[name].skillInfo;
                                }
                            } else {
                                sznJLCards[name].otherSkills = [];
                                sznJLCards[name].probabilitySkills = {};
                                sznJLCards[name].skillInfo = originalsznJLCards[name].skillInfo;
                            }
                        }
                        game.saveConfig("sznJLCards", sznJLCards, "ThunderAndFire_sznJLCards");
                    }
                };
                await update();
            }
        }
        return {
            sznJLCards: lib.config.mode_config["ThunderAndFire_sznJLCards"].sznJLCards,
            otherTranslates: lib.config.mode_config["ThunderAndFire_sznJLCards"].otherTranslates,
        };
    };
    async clearSznJLCards() {
        return await extLib.sznJLCardsConfig(true);
    };
    /**获取“将灵装备”的储存数据。*/
    async getSznJLCards() {
        /**@type {{sznJLCards: Record<string, sznJLCards>, otherTranslates: sznJLCardsTranslates}} */
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if(!config) return {};
        if(!config.sznJLCards) return {};
        return config.sznJLCards;
    };
    /**获取“将灵装备”的核心描述。*/
    async getSznJLCardsInfo() {
        /**@type {Record<string, string>} */
        const translates = {};
        const sznJLCards = await extLib.getSznJLCards();
        if(sznJLCards && typeof sznJLCards === "object" && Object.keys(sznJLCards).length > 0) {
            for(const cardName in sznJLCards) {
                const cardInfo = sznJLCards[cardName].skillInfo;
                if(cardInfo && typeof cardInfo === "string") {
                    translates[cardName] = cardInfo;
                }
            }
        }
        return translates;
    };
    /**获取“将灵装备”的附加技能描述 */
    async getSznJLCardsOtherTranslates() {
        /**@type {{sznJLCards: Record<string, sznJLCards>, otherTranslates: sznJLCardsTranslates}} */
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if(!config) return {};
        if(!config.otherTranslates) return {};
        return config.otherTranslates;
    };
};
let extLib = new yzlhLib();
lib.ThunderAndFire = extLib;
await extLib.init();
lib.arenaReady.push(async () => {
    extSkillTips.init();
    extSkillTag.init();
    await extLib.yzlhCharacterSubstitute();
});
console.log("Hello, this is My 《银竹离火扩展》- yzlhLib", lib.ThunderAndFire);
export {
    yzlhLib,
    extLib,
}