import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Button,  Client, Content, Control, Dialog,  NodeWS} from '../../../../../noname/library/element/index.js';
/** @typedef {import('../settings/extConfig.js').yzlhTips} yzlhTips */
/**@param {string} string */
function yzlhSetColor_info(string) {
    if(!string || typeof string !=='string') return '';

    // ========== 第零步：提取并保护已有的 HTML 样式 ==========
    const preservedContent = [];
    const htmlTagRegex = /<font[^\u003e]*>[^\u003c]*<\/font>/gi;

    string = string.replace(htmlTagRegex, (match) => {
        const index = preservedContent.length;
        preservedContent.push(match);
        return `{{PRESERVED_${index}}}`;
    });

    const escapeRegex = (str) => {
        const specialChars = ['.', '*', '+', '?', '^', '$', '{', '}', '(', ')', '|', '[', ']', '\\\\'];
        let result = str;
        for (const char of specialChars) {
            result = result.split(char).join('\\\\' + char);
        }
        return result;
    };

    // 存储所有已处理的区域 {start, end}
    const processedRanges = [];

    // ========== 第一步：处理特殊格式标签 ==========
    let result = string;

    // 1. 处理 〖...〗 格式 - #0088CC
    const bracketsRegex = /〖([\u4e00-\u9fa5a-zA-Z0-9]+)〗/g;
    result = result.replace(bracketsRegex, (match, content, offset) => {
        processedRanges.push({ start: offset, end: offset + match.length });
        return `〖<font color= #0088CC><b>${content}</b></font>〗`;
    });

    // 2. 处理 「.../...」 格式（含斜杠） - #EE9A00
    const slashRegex = /「([\u4e00-\u9fa50-9]+(?:\/[\u4e00-\u9fa50-9]+)+)」/g;
    result = result.replace(slashRegex, (match, content, offset) => {
        // 检查是否已被处理
        const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
        if (isProcessed) return match;

        processedRanges.push({ start: offset, end: offset + match.length });
        const parts = content.split('/');
        const formattedParts = parts.map(part => `<font color= #EE9A00><b>${part}</b></font>`);
        return `「${formattedParts.join('/')}」`;
    });

    // 3. 处理 「...丨...」 格式（含竖线） - #0088CC
    const pipeRegex = /「([\u4e00-\u9fa50-9]+(?:丨[\u4e00-\u9fa50-9]+)+)」/g;
    result = result.replace(pipeRegex, (match, content, offset) => {
        const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
        if (isProcessed) return match;

        processedRanges.push({ start: offset, end: offset + match.length });
        const parts = content.split('丨');
        const formattedParts = parts.map(part => `<font color= #0088CC><b>${part}</b></font>`);
        return `「${formattedParts.join('丨')}」`;
    });

    // 4. 处理单独的 「...」 格式 - #0088CC
    const singleBracketRegex = /「([\u4e00-\u9fa50-9]+)」/g;
    result = result.replace(singleBracketRegex, (match, content, offset) => {
        const isProcessed = processedRanges.some(r => offset >= r.start && offset < r.end);
        if (isProcessed) return match;

        processedRanges.push({ start: offset, end: offset + match.length });
        return `「<font color= #0088CC><b>${content}</b></font>」`;
    });

    // ========== 第二步：处理完整语句（排除第一步已处理的内容） ==========
    let plainText = result;
    processedRanges.sort((a, b) => b.end - a.end);
    processedRanges.forEach(range => {
        plainText = plainText.substring(0, range.start) + plainText.substring(range.end);
    });

    // 在纯文本中匹配完整语句
    const getredRegExp = () => {
        const list1 = [
            '每轮游戏限一次完整转换', '回合内下个阶段开始前','则新的一轮开始前',
            '延时类锦囊牌','Min','min','Max','max','琴音','书笔','注解',
        ];
        const list2 = () => {
            const getlist = ['本回合限','该回合限','每回合限','本阶段限','该阶段限','每轮限','每轮游戏限','出牌阶段限','每名其他角色限','每名角色限'];
            const start = ['本回合','本阶段','每回合','每轮','每轮游戏','出牌阶段'];
            const end = ['每项限','每名角色限','每名其他角色限','每名角色每项限','每名角色此项限','每名其他角色每项限','每名其他角色此项限'];
            let list = [];
            for (const s of start) {
                for (const e of end) {
                    list.push(s + e);
                }
            }
            return getlist.concat(list);
        };
        const result = [];
        for (const str of list1) {
            result.push(new RegExp(escapeRegex(str), 'g'));
        }
        for(const str of list2()) {
            const pattern = `${escapeRegex(str)}\\s*(\\d+|[一二两三四五六七八九十百千万亿壹贰叁伍陆柒捌玖拾]+)次`;
            result.push(new RegExp(pattern, 'g'));
        }
        return result;
    };

    const getblueRegExp = () => {
        const list = [
            '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至四翻面横置并受到一点⚡伤害，然后本技能失效至该回合结束。',
            '整体四项为循环列表，每被选择一项移除一项；且目标角色在其下个回合结束前无法选择已选项',
            '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至三翻面横置并受到一点无来源的⚡伤害，然后本技能失效至该回合结束。',
            '当获取标记数等于三时，选择一名其他角色与其均横置并弃置一张牌，然后本技能失效至该回合结束。',
            '若该回合本技能使用次数不小于七时，本技能失效至该回合结束。',
            '若该回合当前本技能使用次数大于其已损失体力值数，则你将区域内牌数调整至三翻面横置并受到一点无来源的🔥伤害，然后本技能失效至该回合结束。',
            '若该回合当前本技能使用次数大于你已损失体力值数，则你将区域内牌数调整至体力值上限数且暂时横置无法解除，然后本技能失效至该回合结束。',
            '弃X张牌并选择一名手牌数与体力值上限不同且可使用“雷杀”的角色',
            '摸X张牌',
            '然后本技能失效至该回合结束',
            '棋势','画意','力烽','地机','中枢','气海','天冲',
            '回合开始前/阶段开始前/回合结束前',
            '阶段信息/回合信息',
            '每回合限一次，你可以摸一张牌。',
        ];
        const result = [];
        for(const str of list) {
            result.push(new RegExp(escapeRegex(str), 'g'));
        }
        return result;
    };

    // 获取所有在纯文本中匹配到的完整语句
    const matchedFullSentences = new Set();

    getredRegExp().forEach(reg => {
        let match;
        while ((match = reg.exec(plainText)) !== null) {
            matchedFullSentences.add({ text: match[0], color: '#FF2400' });
        }
    });

    getblueRegExp().forEach(reg => {
        let match;
        while ((match = reg.exec(plainText)) !== null) {
            matchedFullSentences.add({ text: match[0], color: '#0088CC' });
        }
    });

    // 应用完整语句的格式（只在未处理区域）
    matchedFullSentences.forEach(item => {
        result = result.replace(new RegExp(escapeRegex(item.text), 'g'), `<font color= ${item.color}><b>${item.text}</b></font>`);
    });
    matchedFullSentences.forEach(item => {
        const regex = new RegExp(escapeRegex(item.text), 'g');
        let match;
        while ((match = regex.exec(result)) !== null) {
            processedRanges.push({ start: match.index, end: match.index + match[0].length });
        }
    });

    // ========== 第三步：处理关键词（排除前两步已处理的内容） ==========
    plainText = result;
    processedRanges.sort((a, b) => b.end - a.end);
    processedRanges.forEach(range => {
        plainText = plainText.substring(0, range.start) + plainText.substring(range.end);
    });

    const skillsTypes = ["势力转换技","非锁定技","锁定技","主公技","限定技","觉醒技","转换技","隐匿技","宗族技","势力技","使命技","蓄力技","阵法技","主将技","副将技","君主技","蓄能技","Charlotte","昂扬技","持恒技","连招技","威主技","战场技","衍生技","羁绊技","神隐技","状态技","光环技","绝恒技"];
    const blackSymbols = ["♠", "♣"];  // #0088CC
    const redSymbols = ["♥", "♦"];    // #FF2400
    const letters = ["X", "Y", "Z"];   // #0088CC
    const lingyu_in = ["领域内"];   // <span class=firetext>${'领域内'}</span>
    const lingyu_out = ["领域外"];   // <span class=bluetext>${'领域外'}</span>
    const matchedKeywords = new Set();
    skillsTypes.forEach(keyword => {
        if (plainText.includes(keyword)) {
            matchedKeywords.add({ text: keyword, color: '#FF2400' });
        }
    });
    blackSymbols.forEach(symbol => {
        if (plainText.includes(symbol)) {
            matchedKeywords.add({ text: symbol, color: '#0088CC' });
        }
    });
    redSymbols.forEach(symbol => {
        if (plainText.includes(symbol)) {
            matchedKeywords.add({ text: symbol, color: '#FF2400' });
        }
    });
    letters.forEach(symbol => {
        if (plainText.includes(symbol)) {
            matchedKeywords.add({ text: symbol, color: '#0088CC' });
        }
    });
    lingyu_in.forEach(keyword => {
        if (plainText.includes(keyword)) {
            matchedKeywords.add({ text: keyword, html: `<span class=firetext>${keyword}</span>` });
        }
    });
    lingyu_out.forEach(keyword => {
        if (plainText.includes(keyword)) {
            matchedKeywords.add({ text: keyword, html: `<span class=bluetext>${keyword}</span>` });
        }
    });
    matchedKeywords.forEach(item => {
        result = result.replace(new RegExp(escapeRegex(item.text), 'g'), item.html || `<font color= ${item.color}><b>${item.text}</b></font>`);
    });

    // ========== 最后一步：还原已保护的 HTML 内容 ==========
    preservedContent.forEach((content, index) => {
        result = result.replace(`{{PRESERVED_${index}}}`, content);
    });

    return result;
};
function yzlhSetColor_name(string) {
  if(!string || typeof string !=='string') return '';
  return `<span style='color:#0088CC;font-weight:bold;position:relative;display:inline-block;'>${string}<span style='position:absolute;left:0;bottom:-1px;width:100%;height:1px;background-color:#FF2400;'></span></span>`;
};
const _skilltipMap = /* @__PURE__ */ new Map([
    ["TAF_dyingNum", { name: "濒死临界值", info: "通常濒死临界值默认为0，当「体力值/体力值上限」变化后，若小于等于濒死临界值时，一般「进入濒死状态/直接死亡」。<li>　本扩展「扩展此设定并遵循规则」如下：<li>　1.设定有濒死临界值的技能，受到「封印丨失效丨移除」的直接影响，不受「使用次数限制丨禁用」的影响；<li>　2.若玩家存在多个有濒死临界值设定的技能，濒死临界值取「所有设定值的下限」。<li>　3.当设定有濒死临界值的技能被「封印丨失效丨移除」后，会立即合法判断玩家是否满足进入濒死状态的条件，若满足，则玩家立即进入濒死求桃状态。<li>　4.本扩展设定有更改玩家濒死临界值的事件：player.changeDyingNum(num)，传参num的上限至多maxHp - 1。" }],

    ["fettersSkill", { name: "羁绊技", info: "玩家释放此技能时，场上对应的羁绊角色均执行本技能增益效果。<li>目前本扩展仅限，钟会与姜维。" }],
    ["changeGroupSkill", { name: "势力转换技", info: "游戏登场后，切换至初始势力并摸一张牌；角色阵亡前切换至初始势力，然后可选择是否令场上相同势力的角色各摸一张牌。" }],
    ["shenyinSkill", { name: "神隐技", info: "状态技，你/其他角色无法使用手牌指定其他角色/你为目标；直到达成以下任意一个条件解除此状态(回复一点体力并摸一张牌)：①游戏开始后：不足三名角色，或全部玩家均为处于「神隐」状态；②至少有三名角色体力值发生变化后；③存活的玩家每人至少弃置过四张牌后。<li>目前仅本扩展武将〖王玄甫〗的〖道尊〗技能带有此标签。" }],

    ["TAFshenwangjingtu", { name: "神王净土", info: "状态技，一名其他角色使用基本或任意普通锦囊牌指定单一目标时，可消耗两点士气值并弃置一张〖净土〗牌，将此牌效果改为「你本回合未使用过且本轮未以此法选择过」的牌，若如此做，你可成为此牌目标；若士气值为0，或有人因此而进入濒死状态(清空所有士气值)，退出此状态。" }],
    ["yj_tianxuanxinglinGH", { name: "天璇星临", info: "光环技，体力值为场上唯一最大或最小的角色的回合结束时，其进行一次「天劫」，并增加一点体力上限(至多四点)，然后场上所有〖王玄甫〗各摸两张牌。「天劫」：展示手牌中所有〖闪〗并受到等量点雷电伤害；直到你失去〖道尊〗，本光环效果失效。" }],
    ["water_xscw", { name: "向死存吴", info: "光环技，每回合当有装备牌首次进入弃牌堆后，你可弃置任意张牌并随机获得等量+1张牌，且获得牌中至少有一张牌面信息含有「杀」的牌(若有)。<li>目前本扩展武将〖SE孙鲁班〗的〖骄曼〗技能的衍生技〖斩情〗技能专属。" }],

    ["icefaluTricks", { name: "法箓锦囊", info: "「标准丨军争丨国战丨应变丨用间丨忠胆丨逐鹿」卡牌库中普通锦囊牌，整体为循环列表，每四种牌名为一循环小组，不足则重置并进入下一整体循环。" }],
    ["gainSkill_rule", { name: "筛选规则", info: "1.排除的技能标签有：主公技,限定技,觉醒技,隐匿技,势力技,使命技,阵法技,主将技,副将技,君主技,Charlotte,变身技，将灵技，势力转换技。<br>　　2.排除技能描述包含：你死亡、跳过、领域、摸至、切换或变更武将牌等字符。<br>　　3.排除含有noh、nogain等tag标签的技能。<li>本扩展武将有将灵赵襄、神庞统、boss孙悟空、杨戬等。" }],
    ["xuanyu_rule", { name: "玄羽将池", info: "从游戏外将四张势力各不相同的武将牌置于你的武将牌旁，称为「玄羽」牌，为避免不必要的BUG，将池为：仅限无名杀本体的所有武将包，但排除〖标准〗〖神话〗〖联动卡〗〖怀旧〗〖四象封印〗〖Diy〗〖Key〗等七个分包。" }],
    ["fuhan_rule", { name: "扶汉将池", info: "将池为无名杀本体中的〖界限突破〗〖璀璨星河〗〖系列专属〗〖新一将成名〗〖OL专属〗〖群英荟萃〗〖限定专属〗七个分包中的所有蜀国武将。" }],
]);
for(let [id, obj] of _skilltipMap) {
    if(obj.info && typeof obj.info === 'string') {
        let name = obj.name;
        if(!name || typeof name !=='string') name = get.translation(id);
        if(!name.length) {
          obj.info = `　　${yzlhSetColor_info(obj.info)}`;
        } else {
          obj.info = `${yzlhSetColor_name(name)}：<br>　　${yzlhSetColor_info(obj.info)}`;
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
            idList: []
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
      return yzlhSetColor_info(string);
    }
    /**
     * 为弹窗添加拖动功能
     * @param {Dialog | HTMLElement} dialog 
     */
    makePoptipDraggable(dialog) {
      if (!dialog || dialog._yzlhDraggable) return;
      dialog._yzlhDraggable = true;
      let dragging = false;
      let moved = false;
      let startX = 0;
      let startY = 0;
      let startLeft = 0;
      let startTop = 0;
      const getPos = (e) => {
          const t = e.touches ? e.touches[0] : e;
          return { x: t.clientX, y: t.clientY };
      };
      const onMove = (e) => {
          if (!dragging) return;
          const pos = getPos(e);
          const dx = pos.x - startX;
          const dy = pos.y - startY;
          if (Math.abs(dx) + Math.abs(dy) > 3) {
              moved = true;
          }
          dialog.style.left = (startLeft + dx) + "px";
          dialog.style.top = (startTop + dy) + "px";
          if (e.cancelable) {
              e.preventDefault();
          }
      };
      const onUp = () => {
          dragging = false;
          window.removeEventListener("mousemove", onMove);
          window.removeEventListener("mouseup", onUp);
          window.removeEventListener("touchmove", onMove);
          window.removeEventListener("touchend", onUp);
      };
      const onDown = (e) => {
          const target = e.target;
          if (target && target.closest && target.closest("button, a, input, textarea, select, [contenteditable]")) {
              return;
          }
          const pos = getPos(e);
          dragging = true;
          moved = false;
          startX = pos.x;
          startY = pos.y;
          startLeft = dialog.offsetLeft;
          startTop = dialog.offsetTop;
          if (dialog.style.transform) {
              dialog._yzlhOriginalTransform = dialog.style.transform;
              dialog.style.transform = "";
          }
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
          window.addEventListener("touchmove", onMove, { passive: false });
          window.addEventListener("touchend", onUp);
          if (e.cancelable) {
              e.preventDefault();
          }
      };
      dialog.addEventListener("mouseleave", (e) => {
          if (dragging) {
              e.stopPropagation();
              e.stopImmediatePropagation();
          }
      }, true);
      dialog.addEventListener("click", (e) => {
          if (moved) {
              e.stopPropagation();
              e.stopImmediatePropagation();
              moved = false;
          }
      }, true);
      dialog.addEventListener("mousedown", onDown);
      dialog.addEventListener("touchstart", onDown, { passive: false });
    }
    /**
     * 获取技能描述文本中的提示信息id数组
     * @param {string | Card | VCard | Player} item 
     * @param {Player} [player] 
     * @returns {string[]}
     * @example
     * lib.extSkillTips.getPoptipIds(get.translation('TAF_hulao_xiuluo_info'));
     * lib.extSkillTips.getPoptipIds('TAF_hulao_xiuluo');
     * lib.extSkillTips.getPoptipIds('water_sunhanhua');
     * lib.extSkillTips.getPoptipIds('TAF_yousijian');
     * lib.extSkillTips.getPoptipIds('TAF_zijinyi', game.me);
     * lib.extSkillTips.getPoptipIds(game.me.getCards('e')[0], game.me);
     */
    getPoptipIds(item, player = false) {
        let target = item, translate = get.translation(item);
        const update = (arg, card) =>{
            if(!arg || typeof arg !== "string") {
                target = undefined;
                translate = ``
            } else {
                if(arg in lib.card) {
                    target = get.autoViewAs({ name: arg , isCard: true }, "unsure");
                    translate = get.translation(arg + "_info");
                    const func = lib.card[arg].cardPrompt;
                    if(typeof func === 'function') {
                        if(card && typeof card === "object" && card !== null) target = card;
                        const prompt = func(target, player);
                        if(typeof prompt === "string") {
                            translate = prompt;
                        }
                    } else if(typeof func === 'string') {
                        translate = func;
                    }
                } else if(arg in lib.skill) {
                    target = get.info(arg);
                    translate = get.skillInfoTranslation(arg, player , false);
                } else if(arg in lib.character) {
                    target = get.character(arg) || lib.character[arg];
                    const skills = target.skills || [];
                    let newStr = "";
                    if(skills.length) {
                        for(const skill of skills) {
                            newStr += get.skillInfoTranslation(skill, player , false);
                        }
                    }
                    translate = newStr;
                }
            }
        };
        if(typeof item === "string") {
            update(item);
        } else if(typeof item === "object") {
            if(get.itemtype(item) === "card" || get.itemtype(item) === "vcard") {
                target = item;
                const name = get.name(item, player);
                translate = get.translation(name + "_info");
                const func = lib.card[name].cardPrompt;
                if(typeof func === 'function') {
                    const prompt = func(target, player);
                    if(typeof prompt === "string") {
                        translate = prompt;
                    }
                } else if(typeof func === 'string') {
                    translate = func;
                }
            } else if(get.itemtype(item) === "player") {
                const skills = game.expandSkills(item.getSkills(null, null, false));
                let newStr = "";
                if(skills.length) {
                    for(const skill of skills) {
                        newStr += get.skillInfoTranslation(skill, item , false);
                    }
                }
                translate = newStr;
            } else {
                if(`name` in item && typeof item.name === "string") {
                    if(item.name in lib.card) {
                        let getCard = { name: item.name , isCard: true }
                        for(const key in item) {
                            getCard[key] = item[key];
                        }
                        const card = get.autoViewAs(getCard, "unsure");
                        update(item.name, card);
                    } else {
                        update(item.name);
                    }
                }
            }
        }
        const poptips = [];
        const regex = /<(noname-poptip|yzlh-skilltips)\s+poptip\s*=\s*([^>\s]+)><\/\1>/g;
        let match;
        while ((match = regex.exec(translate)) !== null) {
            poptips.push(match[2]);
        }
        return [...new Set(poptips)];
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
        return yzlhSetColor_name(text);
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