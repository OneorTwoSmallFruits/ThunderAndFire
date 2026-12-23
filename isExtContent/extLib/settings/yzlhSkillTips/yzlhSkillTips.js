import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Button,  Client, Content, Control, Dialog,  NodeWS} from '../../../../../../noname/library/element/index.js';
import { yzlhSkillTipFunc } from "./yzlhSkillTipFunc.js";
const { nameColor, infoColor, makePoptipDraggable} = yzlhSkillTipFunc;
/** @typedef {import('../../settings/extConfig.js').yzlhTips} yzlhTips */
const _skilltipMap = /* @__PURE__ */ new Map([
    ["rule_dyingNum", { name: "濒死临界值", info: "通常濒死临界值默认为0，当「体力值/体力值上限」变化后，若小于等于濒死临界值时，一般「进入濒死状态/直接死亡」。<li>　本扩展「扩展此设定并遵循规则」如下：<li>　1.设定有濒死临界值的技能，受到「封印丨失效丨移除」的直接影响，不受「使用次数限制丨禁用」的影响；<li>　2.若玩家存在多个有濒死临界值设定的技能，濒死临界值取「所有设定值的下限」。<li>　3.当设定有濒死临界值的技能被「封印丨失效丨移除」后，会立即合法判断玩家是否满足进入濒死状态的条件，若满足，则玩家立即进入濒死求桃状态。" }],
    ["rule_gainSkill", { name: "技能筛选规则", info: "1.排除的技能标签有：主公技,限定技,觉醒技,隐匿技,势力技,使命技,阵法技,主将技,副将技,君主技,Charlotte,变身技，将灵技，势力转换技。<br>　　2.排除技能描述包含：你死亡、跳过、领域、摸至、切换或变更武将牌等字符。<br>　　3.排除含有noh、nogain等tag标签的技能。<li>本扩展武将有将灵赵襄、神庞统、boss孙悟空、杨戬等。" }],
    ["rule_xuanyu", { name: "玄羽将池", info: "从游戏外将四张势力各不相同的武将牌置于你的武将牌旁，称为「玄羽」牌，为避免不必要的BUG，将池为：仅限无名杀本体的所有武将包，但排除〖标准〗〖神话〗〖联动卡〗〖怀旧〗〖四象封印〗〖Diy〗〖Key〗等七个分包。" }],
    ["rule_fuhan", { name: "扶汉将池", info: "将池为无名杀本体中的〖界限突破〗〖璀璨星河〗〖系列专属〗〖新一将成名〗〖OL专属〗〖群英荟萃〗〖限定专属〗七个分包中的所有蜀国武将。" }],
    ["rule_CardTurnedOver", { name: "背置牌", info: `一张实体卡牌被翻面后，失去原有牌面效果，仅仅只是一张卡牌；比如可以用转化的方式使用或打出背置牌，比如${get.poptip("zhangba")}。` }],
    ["rule_smallfruitSkill", { name: "绝恒技", info: `通常情况下，自身不会被失去；亦不会被他人移除、获取、禁用、Disable、封印。本扩展小零食，仅限boss武将。` }],

    ["fettersSkill", { name: "羁绊技", info: "玩家释放此技能时，场上对应的羁绊角色均执行本技能增益效果。<li>目前本扩展仅限，钟会与姜维。" }],
    ["changeGroupSkill", { name: "势力转换技", info: "游戏登场后，切换至初始势力并摸一张牌；角色阵亡前切换至初始势力，然后可选择是否令场上相同势力的角色各摸一张牌。" }],
    ["shenyinSkill", { name: "神隐技", info: "你/其他角色无法使用手牌指定其他角色/你为目标；直到达成以下任意一个条件解除此状态(回复一点体力并摸一张牌)：①游戏开始后：不足三名角色，或全部玩家均为处于「神隐」状态；②至少有三名角色体力值发生变化后；③存活的玩家每人至少弃置过四张牌后。<li>目前仅本扩展武将〖王玄甫〗的〖道尊〗技能带有此标签。" }],

    ["TAFshenwangjingtu", { name: "神王净土", info: "战场技，一名其他角色使用基本或任意普通锦囊牌指定单一目标时，可消耗两点士气值并弃置一张〖净土〗牌，将此牌效果改为「你本回合未使用过且本轮未以此法选择过」的牌，若如此做，你可成为此牌目标；若士气值为0，或有人因此而进入濒死状态(清空所有士气值)，退出此状态。" }],
    ["yj_tianxuanxinglinGH", { name: "天璇星临", info: "光环技，体力值为场上唯一最大或最小的角色的回合结束时，其进行一次「天劫」，并增加一点体力上限(至多四点)，然后场上所有〖王玄甫〗各摸两张牌。「天劫」：展示手牌中所有〖闪〗并受到等量点雷电伤害；直到你失去〖道尊〗，本光环效果失效。" }],
    ["water_xscw", { name: "向死存吴", info: "光环技，每回合当有装备牌首次进入弃牌堆后，你可弃置任意张牌并随机获得等量+1张牌，且获得牌中至少有一张牌面信息含有「杀」的牌(若有)。<li>目前本扩展武将〖SE孙鲁班〗的〖骄曼〗技能的衍生技〖斩情〗技能专属。" }],

    ["icefaluTricks", { name: "法箓锦囊", info: "「标准丨军争丨国战丨应变丨用间丨忠胆丨逐鹿」卡牌库中普通锦囊牌，整体为循环列表，每四种牌名为一循环小组，不足则重置并进入下一整体循环。" }],
]);
for(let [id, obj] of _skilltipMap) {
    if(obj.info && typeof obj.info === 'string') {
        let name = obj.name;
        if(!name || typeof name !=='string') name = get.translation(id);
        if(!name.length) {
          obj.info = `　　${infoColor(obj.info)}`;
        } else {
          obj.info = `${nameColor(name)}：<br>　　${infoColor(obj.info)}`;
        }
    }
}
class yzlhSkillTips {
    #inited = false;
    /**
     * @type {Record<string, {
     * 	idList: string[],
     *  [p: string]: any
     * }>}
     */
    #poptip = {};
    /**
     * id => {name, info}
     * @type {Map<string, {
     * 	name: string,
     * 	info: string,
     * 	type: string
     * }>}
     */
    #customPoptip = /* @__PURE__ */ new Map();
    constructor() {
        this.#poptip["rule"] = {
            idList: Array.from(_skilltipMap.keys())
        };
        this.#poptip["card"] = {
            get idList() {
                return Object.keys(lib.card);
            }
        };
        this.#poptip["skill"] = {
            get idList() {
                return Object.keys(lib.skill);
            }
        };
        this.#poptip["character"] = {
            get idList() {
                return Object.keys(lib.character);
            }
        };
    }
    /**
     * @type {Map<string, string | ((dialog: Dialog, poptip: string) => Dialog)>}
     */
    createDialog = /* @__PURE__ */ new Map([
        [
            "cardDialog",
            (dialog, poptip) => {
                dialog.addSmall([[poptip], "vcard"]);
                const node = dialog.buttons[0];
                get.nodeintro(node, null, null, dialog);
                return dialog;
            }
        ],
        [
            "characterDialog",
            (dialog, poptip) => {
                const name = poptip.startsWith("character_") ? poptip.slice(10) : poptip;
                if (name.startsWith("characterx_")) {
                    dialog.addSmall([[name.slice(11)], "character"]);
                } else {
                    dialog.addSmall([[name], "character"]);
                    const node = dialog.buttons[0];
                    get.nodeintro(node, null, null, dialog);
                }
                return dialog;
            }
        ]
    ]);
    init() {
        if (this.#inited) {
            return;
        }
        this.#inited = true;
        window.customElements.define("yzlh-skilltips", HTMLyzlhTipsElement);
        _skilltipMap.forEach((value, key) => {
            lib.translate[key] = value.name;
            lib.translate[key + "_info"] = value.info;
        });
        game.broadcastAll(async function(extSkillTips, lib, game, ui, get, ai, _status) {
            //get.skillInfoTranslation('TAF_hulao_xiuluo')
            //get.translation('TAF_hulao_xiuluo')
            const originalPlainText = get.plainText;
            get.plainText = function(htmlContent) {
                if (typeof htmlContent !== "string" || !(htmlContent.includes("<") || htmlContent.includes(">"))) {
                    return htmlContent;
                }
                if (htmlContent.includes("yzlh-skilltips")) {
                    const TipsCtor = typeof customElements !== "undefined" ? customElements.get("yzlh-skilltips") : null;
                    const doc = new DOMParser().parseFromString(htmlContent, "text/html");
                    doc.querySelectorAll("yzlh-skilltips").forEach((el) => {
                        if (TipsCtor) {
                            Object.setPrototypeOf(el, TipsCtor.prototype);
                            try { el.createdCallback(); } catch (e) {}
                        }
                        if (!el.textContent) {
                            const id = el.getAttribute("poptip") || "";
                            let text;
                            if (extSkillTips && typeof extSkillTips.getName === "function") {
                                const name = extSkillTips.getName(id);
                                const type = (typeof extSkillTips.getType === "function" && extSkillTips.getType(id)) || "rule";
                                text = type === "skill" ? "〖" + name + "〗" : (type === "card" ? "【" + name + "】" : name);
                            } else {
                                text = (typeof get.translation === "function" && get.translation(id)) || id;
                            }
                            el.textContent = text;
                        }
                    });
                    htmlContent = doc.body.innerHTML;
                }
                return originalPlainText.call(get, htmlContent);
            };

        }, extSkillTips, lib, game, ui, get, ai, _status);
    }
    /**
     * 获取指定类别所有具有id的poptip id
     * 目前的类别有：rule
     * @param {string} type
     * @returns {string[]}
     */
    getIdList(type) {
        if (!this.#poptip[type]) {
            return [];
        }
        return this.#poptip[type].idList.filter((i) => !this.#customPoptip.has(i));
    }
    /**
     * 生成一个超链接格式用于dialog中点击查看解释
     * @param {string | yzlhTips} poptip
     * @returns {string}
     */
    getElement(poptip) {
        let id;
        if (typeof poptip === "object") {
            id = extSkillTips.add(poptip);
        } else {
            id = poptip;
        }
        return `<yzlh-skilltips poptip = ${id}></yzlh-skilltips>`;
    }
    /**
     * 获取id对应的类型
     * @param {string} id
     * @returns {string | undefined}
     */
    getType(id) {
        if (this.#customPoptip.has(id)) {
            return this.#customPoptip.get(id)?.type;
        }
        for (const type in this.#poptip) {
            if (type === "skill") {
                if (id in lib.skill) {
                    return type;
                }
                continue;
            }
            if (type === "card") {
                if (id in lib.card) {
                    return type;
                }
                continue;
            }
            if (type === "character") {
                if (id in lib.character) {
                    return type;
                }
                continue;
            }
            if (this.#poptip[type].idList.includes(id)) {
                return type;
            }
        }
        return void 0;
    }
    /**
     * 获取一个特殊名词的名字
     * @param {string} id
     */
    getName(id) {
        return this.#customPoptip.get(id)?.name || get.translation(id);
    }
    /**
     * 获取一个特殊名词的解释
     * @param {string} id
     */
    getInfo(id) {
        return this.#customPoptip.get(id)?.info || get.translation(id + "_info");
    }
    /**
     * 添加名词解释
     * @param {object} poptip
     * @param {string} [poptip.type] 名词类型
     * @param {string} [poptip.id]
     * @param {string} poptip.name 名字，最终显示在translate上的文字
     * @param {string} [poptip.info] 解释，最终显示在弹窗里的文字
     * @param {(dialog: Dialog, poptip: string) => Dialog} [poptip.dialog] 自定义显示框
     * @returns {string} 生成的id
     */
    add(poptip) {
        let { type = "rule", id, name, info = "", dialog } = poptip;
        if (!this.#poptip[type]) {
            throw new Error(`未注册的poptip类型: ${type}`);
        } else if (id && (type === "skill" || type === "card")) {
            console.warn("请于lib.skill/lib.card中显式注册技能/卡牌。");
        }
        if (id) {
            lib.translate[id] = name;
            lib.translate[id + "_info"] = info;
            if (dialog) {
                this.createDialog.set(id, dialog);
            }
            this.#poptip[type].idList.add(id);
        } else {
            do {
                id = Math.random().toString(36).slice(-8);
            } while (this.#customPoptip.has(id));
            if (dialog) {
                this.createDialog.set(id, dialog);
            }
            this.#customPoptip.set(id, { name, info, type });
        }
        return id;
    }
    /**
     * 注册poptip类型
     * @param {string} type 名词类型
     */
    addType(type) {
        this.#poptip[type] ??= {
            idList: []
        };
        return type;
    }
    /**
     * 为技能描述文本添加 HTML 颜色格式化标签
     * @description 通过正则表达式匹配特定文本模式，为技能描述中的关键词、限制条件、花色符号等
     *              添加对应的 HTML 颜色标签，用于在游戏界面中高亮显示重要信息
     * @param {string} string - 需要格式化的原始技能描述文本
     */
    yzlhSetColor(string) {
      return infoColor(string);
    }
    /**
     * 为弹窗添加拖动功能
     * @param {Dialog | HTMLElement} dialog 
     */
    makePoptipDraggable(dialog) {
        makePoptipDraggable(dialog);
    }
    /**
     * 获取提示信息id数组
     * @param {string | Card | VCard | Player} item 
     * @param {Player} [player] - 目标视角
     * @returns {string[]}
     * @example
     * //技能类或者整段描述文本
     * lib.extSkillTips.getPoptipIds('TAF_hulao_xiuluo');
     * lib.extSkillTips.getPoptipIds('TAF_hulao_xiuluo_info');
     * lib.extSkillTips.getPoptipIds(get.translation('TAF_hulao_xiuluo_info'));
     * //卡牌类
     * lib.extSkillTips.getPoptipIds(game.me.getCards('e')[0], game.me);
     * lib.extSkillTips.getPoptipIds(game.me.getCards('h')[0], game.me);
     * lib.extSkillTips.getPoptipIds('TAF_yousijian', game.me);
     * //角色类
     * lib.extSkillTips.getPoptipIds(game.me);
     * lib.extSkillTips.getPoptipIds('TAF_boss_shenlvbu2', game.me);
     * lib.extSkillTips.getPoptipIds('TAF_boss_yangjian');
     * lib.extSkillTips.getPoptipIds('water_sunhanhua', game.me);
     * lib.extSkillTips.getPoptipIds('TAF_qt_SEsunluban', game.me);
     */
    getPoptipIds(item, player) {
        if(!item) return [];
        let name;
        if(typeof item === "string") {
            name = item;
        } else if(typeof item === "object" && `name` in item && typeof item.name === "string") {
            name = item.name;
        } else {
            return [];
        }
        switch(this.getType(name)) {
            case "card":
                return this.#getCardTipIds(item, player);
            case "character":
                return this.#getCharacterTipIds(item, player);
            default:
                return this.#getSkillTipIds(name, player);
        }
    }
    /**
     * 获取技能描述文本中的提示信息id数组
     * @param {string} item - 技能名称或技能ID或者是谋段描述文本
     * @param {Player} [player] - 玩家视角
     * @example
     * lib.extSkillTips.#getSkillTipIds('TAF_hulao_xiuluo');
     * lib.extSkillTips.#getSkillTipIds('TAF_hulao_xiuluo_info');
     */
    #getSkillTipIds(item, player) {
        if(!item || typeof item !== "string") return [];
        let translate = item;
        if(item in lib.skill) {
            translate = get.skillInfoTranslation(item, player, false);
        } else {
            translate = get.translation(item + "_info");
            if(!translate.length || translate === item + "_info") {
               translate = get.translation(item); 
            }
        }
        return this.#extractPoptipIds(translate);
    }
    /**
     * 获取卡牌描述文本中的提示信息id数组
     * @param {string|Card|VCard} item - 卡牌名字或卡牌id或卡牌对象
     * @param {Player} [player] - 玩家视角
     * @example
     * lib.extSkillTips.getCardTipIds('TAF_zijinyi', game.me);
     * lib.extSkillTips.getCardTipIds(game.me.getCards('e')[0], game.me);
     */
    #getCardTipIds(item, player) {
        if(!item) return [];
        let card;
        if(typeof item === "string" && item in lib.card) {
            const getCard = { name: item, isCard: true };
            card = get.autoViewAs(getCard, "unsure");
        } else if(typeof item === "object" && `name` in item && typeof item.name === "string" && item.name in lib.card) {
            const type = get.itemtype(item);
            if(type === "card" || type === "vcard") {
                card = item;
            } else {
                const getCard = { name: item.name, isCard: true };
                for(const key in item) {
                    getCard[key] = item[key];
                }
                card = get.autoViewAs(getCard, "unsure");
            }
        }
        if(!card) return [];
        let translate = "";
        const name = get.name(card, player);
        const func = lib.card[name].cardPrompt;
        if(typeof func === "function") {
            const prompt = func(card, player);
            if(typeof prompt === "string") translate = prompt;
        } else if(typeof func === "string") {
            translate = func;
        }
        if(!translate.length) {
            translate = get.skillInfoTranslation(name, player, false);
        }
        return this.#extractPoptipIds(translate);
    }
    /**
     * 获取角色技能描述文本中的提示信息id数组(不包含角色本身拥有的技能)
     * @param {string|Player} item 
     * @param {Player} [player] - 玩家视角
     * @returns {string[]} - 非自身的技能提示信息id数组
     * @example
     * lib.extSkillTips.#getCharacterTipIds('water_sunhanhua', game.me);
     * lib.extSkillTips.#getCharacterTipIds('TAF_boss_shenlvbu2', game.me);
     * lib.extSkillTips.#getCharacterTipIds('TAF_qt_SEsunluban', game.me);
     * lib.extSkillTips.#getCharacterTipIds('TAF_boss_yangjian', game.me);
     */
    #getCharacterTipIds(item, player, hasDerivation = true) {
        if(!item) return [];
        let skills = [];
        if(typeof item === "string" && item in lib.character) {
            const info = get.character(item) || {};
            const getSkills = info.skills || [];
            skills = [...getSkills];
        } else if(typeof item === "object" && `name` in item && typeof item.name === "string" && item.name in lib.character) {
            if(get.itemtype(item) === "player") {
                skills = game.expandSkills(item.getSkills(null,null,false)).filter(skill => {
                    const translate = get.skillInfoTranslation(skill, item, false);
                    return typeof translate === "string" && translate.length > 0;
                });
            } else {
                const info = get.character(item.name) || {};
                const getSkills = info.skills || [];
                skills = [...getSkills];
            }
        }
        if(!skills.length) return [];
        if(get.itemtype(item) === "player") player = item;
        const getTipIds = new Set();
        const addTipId = (skill) => {
            if(!skills.includes(skill) && !getTipIds.has(skill)) getTipIds.add(skill);
            const poptips = extSkillTips.getPoptipIds(skill, player);
            for(const id of poptips) {
                if(getTipIds.has(id) || skills.includes(id)) continue;
                getTipIds.add(id);
                if(hasDerivation && id in lib.skill && lib.skill[id].derivation) {
                    const derivation = lib.skill[id].derivation;
                    if(typeof derivation === 'string' && derivation in lib.skill && !getTipIds.has(derivation)) {
                        getTipIds.add(derivation);
                    } else if(Array.isArray(derivation) && derivation.length) {
                        for(const id of derivation) {
                            if(id in lib.skill && !getTipIds.has(id)) getTipIds.add(id);    
                        }
                    }
                }
                const poptips2 = extSkillTips.getPoptipIds(id, player);
                if(id === 'TAF_Character_xiaotianquan') {
                    console.log(poptips2);
                    debugger
                }
                for(const id2 of poptips2) {
                    addTipId(id2);
                }
            }
        };
        for(const skill of skills) {
            if(hasDerivation) {
                if(skill in lib.skill && lib.skill[skill].derivation) {
                    const derivation = lib.skill[skill].derivation;
                    if(typeof derivation === 'string' && derivation in lib.skill && !getTipIds.has(derivation)) {
                        getTipIds.add(derivation);
                    } else if(Array.isArray(derivation) && derivation.length) {
                        for(const id of derivation) {
                            if(id in lib.skill && !getTipIds.has(id)) getTipIds.add(id);
                        }
                    }
                }
            }
            addTipId(skill);
        }
        return [...getTipIds];
    }
    /**
     * 从描述文本中正则提取 poptip id 并去重
     * @param {string} translate
     * @returns {string[]}
     */
    #extractPoptipIds(translate) {
        const poptips = new Set();
        if(!translate || typeof translate !== "string" || !translate.length) return [...poptips];
        const regex = /<(noname-poptip|yzlh-skilltips)\s+poptip\s*=\s*([^>\s]+)><\/\1>/g;
        let match;
        while((match = regex.exec(translate)) !== null) {
            poptips.add(match[2]);
        }
        return [...poptips];
    }
};
let extSkillTips = new yzlhSkillTips();
lib.extSkillTips = extSkillTips;
class HTMLyzlhTipsElement extends HTMLElement {
    #inited = false;
    connectedCallback() {
        if (this.#inited) {
            return;
        }
        this.#inited = true;
        this.createdCallback();
        this.addEventListener(lib.config.touchscreen ? "touchstart" : "click", (e) => {
            game.closePoptipDialog();
            const dialog = get.poptipIntro(this.dialog, this.getAttribute("poptip") || "", e);
            extSkillTips.makePoptipDraggable(dialog);
            dialog.style.zIndex = "99";//机智如我
            return dialog;
        });
    }
    createdCallback() {
        this.innerHTML = this.name;
    }
    /**
     * @todo
     * 根据类型接口显示名称（技能〖name〗，卡牌【name】）
     */
    get name() {
        const name = extSkillTips.getName(this.getAttribute("poptip") || "");
        let text;
        switch (this.type) {
            case "skill":
                text = "〖" + name + "〗";
                break;
            case "card":
                text = "【" + name + "】";
                break;
            default:
                text = name;
        }
        return nameColor(text);
    }
    get info() {
        return extSkillTips.getInfo(this.getAttribute("poptip") || "");
    }
    get type() {
        return extSkillTips.getType(this.getAttribute("poptip") || "") || "rule";
    }
    /**
     * @return {string | ((dialog: Dialog, poptip: string) => Dialog)}
     */
    get dialog() {
        const poptip = this.getAttribute("poptip");
        let dialog;
        if (this.type == "card") {
            dialog = extSkillTips.createDialog.get("cardDialog");
        }
        if (this.type == "character") {
            dialog = extSkillTips.createDialog.get("characterDialog");
        }
        if (poptip && extSkillTips.createDialog.has(poptip)) {
            dialog = extSkillTips.createDialog.get(poptip);
            if (typeof dialog == "string" && extSkillTips.createDialog.has(dialog)) {
                dialog = extSkillTips.createDialog.get(dialog);
            }
        }
        return dialog || this.info;
    }
};
export {
    HTMLyzlhTipsElement,
    yzlhSkillTips,
    extSkillTips
};