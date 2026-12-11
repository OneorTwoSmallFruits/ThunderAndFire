import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
/** @typedef {import('./settings/extConfig.js').extPackInfo} extPackInfo */
/** @typedef {import('./settings/extConfig.js').Skill} extSkill */
/** @typedef {import('./settings/extConfig.js').sznJLCards} sznJLCards */
/** @typedef {import('./settings/extConfig.js').sznJLCardsTranslates} sznJLCardsTranslates */
/** @typedef {import('./settings/extConfig.js').extSkin} extSkin */
/** @typedef {import('./settings/extConfig.js').qhlySkin} qhlySkin */
/** @typedef {import('./settings/extConfig.js').qhlySkill} qhlySkill */
import createMenu from "./settings/createMenu.js";
import skills from "./settings/skill.js";
import ruleSkills from "./settings/ruleSkill.js";
import { translate, dynamicTranslate } from "./settings/translate.js";
import NewProxy from "./settings/NewProxy.js";
import { 
    sznJLGet, 
    sznJLWeaponsInfo, 
    sznJLArmorsInfo, 
    sznJLGiftsInfo, 
    sznJL武器牌, 
    sznJL防具牌, 
    sznJL宝物牌,
} from './settings/sznJLCardsBasic.js';
import { originalSkins, yzlhSkins } from "../extSkin/yzlhSkins.js";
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
            game.addGroup('TAF_Xian', `<img src="extension/银竹离火/image/group/xian.png"width="30"height="30">`, '仙', {
                color: '#28e3ce',
                image: 'ext:银竹离火/image/group/xian.png',
            });
            const sznJLCardsConfig = await extLib.sznJLCardsConfig(false);
            console.log('将灵装备配置，加载完成。');
            const voices = await extLib.getMyExtSkinsVoices();
            extLib.myExtVoices = voices;
            const qhlySkinInfo = await extLib.getMySkinsChangeToqhly();
            extLib.qhlySkins = qhlySkinInfo;
            const  qhlyTaici = await extLib.getqhlyOriginalTaci();
            extLib.qhlyOriginalTaci = qhlyTaici;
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
    /**
     * 本扩展武将原画、皮肤。
     * @type {Object.<string,extSkin>}
     */
    myExtSkins = {...originalSkins, ...yzlhSkins};
    /**
     * 本扩展武将技能、及阵亡台词 - 临存位置！
     * @type {Object.<string,string>}
     */
    myExtVoices = {};
    /**
     * 本扩展武将皮肤信息 - 千幻聆音格式。
     * @type {Object.<string,qhlySkin>}
     */
    qhlySkins = {};
    /**
     * 本扩展武将原画台词 - 千幻聆音格式。
     * @type {Object.<string,Object.<string,qhlySkill>}
     */
    qhlyOriginalTaci = {};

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
    sznJLCardsBasic = {
        sznJLGet,
        sznJLWeaponsInfo,
        sznJLArmorsInfo,
        sznJLGiftsInfo,
        sznJL武器牌,
        sznJL防具牌,
        sznJL宝物牌,
    };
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
    /**
     * 为技能描述文本添加 HTML 颜色格式化标签
     * @description 通过正则表达式匹配特定文本模式，为技能描述中的关键词、限制条件、花色符号等
     *              添加对应的 HTML 颜色标签，用于在游戏界面中高亮显示重要信息
     * @param {string} string - 需要格式化的原始技能描述文本
     */
    yzlhSetColor(string) {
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

        const skillsTypes_old = ["势力转换技","非锁定技","锁定技","主公技","限定技","觉醒技","转换技","隐匿技","宗族技","势力技","使命技","蓄力技","阵法技","主将技","副将技","君主技","蓄能技","Charlotte","昂扬技","持恒技","连招技","威主技","战场技","衍生技","羁绊技","神隐技","状态技","光环技","绝恒技"];
        const skillsTypes = [];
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
    yzlhSetColor2(...args) {
        let str = '', changeStyle = false;
        for(const arg of args) {
            if(typeof arg ==='string') {
                str = arg
            } else if(typeof arg === 'boolean') {
                changeStyle = arg;
            }
        }
        const result = extLib.yzlhSetColor(str);
        return !changeStyle ? result : '<span style="font-family: yuanli; font-size: smaller">' + result + '</span>'
    };
    yzlhSkillTips(...args) {
        let str1, str2, isBlue = true;
        const getStrs = args.filter(arg => typeof arg === 'string');
        if(getStrs.length === 0) {
            str1 = '无效参数';
            str2 = '无效参数';
        } else if(getStrs.length === 1) {
            str1 = get.translation(getStrs[0]);
            str2 = get.translation(getStrs[0] + '_info');
        } else {
            str1 = getStrs[0];
            str2 = getStrs[1];
        }
        const otherArgs = args.filter(arg => typeof arg !== 'string');
        for(const arg of otherArgs) {
            if(typeof arg === 'boolean') {
                isBlue = arg;
            }
        }
        const colorMap = {
            red: { color: '#FF2400', underline: '#0088CC' },
            blue: { color: '#0088CC', underline: '#FF2400' }
        };
        const { color, underline } = colorMap[isBlue ? 'blue' : 'red'];
        const tempId = Math.random().toString(36).slice(-8);
        const tipContent = extLib.yzlhSetColor(str2).replace(/"/g, '&quot;');
        return `<a id='${tempId}' style='color:${color};text-decoration:none;font-weight:bold;position:relative;cursor:pointer;' 
            data-tip="${tipContent}" data-id="${tempId}"
            onclick="(function(el){
                const tipname = el.getAttribute('data-tip');
                const id = el.getAttribute('data-id');
                const dibeijing = document.createElement('div');
                dibeijing.className = 'ThunderAndFireBackground';
                document.body.appendChild(dibeijing);
                dibeijing.style.zIndex = '9999';
                const skilltip = document.createElement('div');
                skilltip.className = 'ThunderAndFireSkillsTips';
                dibeijing.appendChild(skilltip);
                skilltip.innerHTML = tipname;
                skilltip.style.position = 'absolute';
                skilltip.style.cursor = 'move';
                skilltip.draggable = false;
                const herf = document.getElementById(id);
                if (herf) {
                    let left = herf.getBoundingClientRect().left;
                    if (/mobile|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|OperaMini/i.test(navigator.userAgent)) left += herf.offsetParent.offsetLeft;
                    left += document.body.offsetWidth * 0.15;
                    skilltip.style.left = left + 'px';
                    skilltip.style.top = (herf.getBoundingClientRect().top + 30) + 'px';
                }
                let offsetX = 0, offsetY = 0, isDragging = false;
                const getEventPos = (e) => { const touch = e.touches ? e.touches[0] : e; return { x: touch.clientX, y: touch.clientY }; };
                const onDown = (e) => { isDragging = true; const pos = getEventPos(e); offsetX = pos.x - parseFloat(skilltip.style.left || 0); offsetY = pos.y - parseFloat(skilltip.style.top || 0); e.preventDefault(); };
                const onMove = (e) => { if (!isDragging) return; const pos = getEventPos(e); skilltip.style.left = (pos.x - offsetX) + 'px'; skilltip.style.top = (pos.y - offsetY) + 'px'; e.preventDefault(); };
                const onUp = () => { isDragging = false; };
                skilltip.addEventListener('mousedown', onDown); skilltip.addEventListener('mousemove', onMove); skilltip.addEventListener('mouseup', onUp);
                skilltip.addEventListener('touchstart', onDown); skilltip.addEventListener('touchmove', onMove); skilltip.addEventListener('touchend', onUp);
                const removeTip = (e) => { if (!dibeijing.contains(e.target)) { dibeijing.remove(); document.removeEventListener('click', removeTip); document.removeEventListener('touchstart', removeTip); } };
                setTimeout(() => { document.addEventListener('click', removeTip); document.addEventListener('touchstart', removeTip); }, 100);
                dibeijing.addEventListener('click', function(e) { e.stopPropagation(); this.remove(); document.removeEventListener('click', removeTip); document.removeEventListener('touchstart', removeTip); });
            })(this);return false;"><span style='position:relative;display:inline-block;'>${str1}<span style='position:absolute;left:0;bottom:-1px;width:100%;height:1px;background-color:${underline};'></span></span></a>`;
    };
    /**
     * 初始化或获取全局存储中的“将灵装备”的配置数据。
     * 逻辑说明：
     * 1. 定义默认的装备配置对象 storage，包含霸王惊雷弓、波纹冷焰刀等6件装备的基础信息。
     * 2. 检查全局配置 lib.config.mode_config["ThunderAndFire_sznJLCards"] 是否存在。
     *    - 若不存在：初始化该配置项，并将默认 storage 保存至游戏配置中。
     *    - 若存在：读取已保存的数据，执行以下清理逻辑：
     *      a. **全局技能去重**：维护一个全局已使用技能列表，确保同一技能ID不被多个装备重复占用（先遍历到的优先）。
     *      b. **数量限制**：对每件装备的 otherSkills 进行筛选，仅保留**最后2个**有效且未全局重复的技能。
     *      c. 重新保存清理后的配置。
     * 3. 返回最终处理后的装备配置对象。
     * @async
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
        await extLib.sznJLCardsConfig(true);
    };
    /**
     * 获取“将灵装备”的储存数据。
     * @returns {Record<string, sznJLCards>}
     */
    async getSznJLCards() {
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if(!config) return {};
        if(!config.sznJLCards) return {};
        return config.sznJLCards;
    };
    /**
     * 获取“将灵装备”的核心描述。
     * @returns {Record<string, string>}
     */
    async getSznJLCardsInfo() {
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
    /**
     * 获取“将灵装备”的附加技能描述。
     * @returns {Record<string, string>}
     */
    async getSznJLCardsOtherTranslates() {
        const config = lib.config.mode_config["ThunderAndFire_sznJLCards"];
        if(!config) return {};
        if(!config.otherTranslates) return {};
        return config.otherTranslates;
    };
    /**
     * 获取本扩展武将技能和阵亡语音的台词源 翻译映射列表
     * @returns {Object.<string,string>}
     */
    async getMyExtSkinsVoices() {
        const voices = {};
        const skinMap = extLib.myExtSkins;
        for(const item in skinMap) {
            if(!skinMap.hasOwnProperty(item)) continue;
            const skin = skinMap[item];
            const audio = skin.audio;
            if(!audio || typeof audio !== "object" || Object.keys(audio).length === 0) continue;
            const audioSkillMap = audio.skill;
            if(audioSkillMap) {
                for(const skill in audioSkillMap) {
                    if(!audioSkillMap.hasOwnProperty(skill)) continue;
                    const extAudio = audioSkillMap[skill];
                    if(extAudio) {
                        const { audioList, textList } = extAudio;
                        if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                            for(let i = 0; i < audioList.length; i++) {
                                const pathID = `#${audioList[i]}`;
                                voices[pathID] = textList[i];
                            }
                        }
                    }
                }
            }
            const audioDie = audio.die;
            if(audioDie) {
                const { audioList, textList } = audioDie;
                if(audioList && Array.isArray(audioList) && textList && Array.isArray(textList)) {
                    for(let i = 0; i < audioList.length; i++) {
                        const pathID = `#${audioList[i]}:die`;
                        voices[pathID] = textList[i];
                    }
                }
            }
        }
        return voices;
    };
    /**
     * 将本扩展皮肤信息转换成千幻聆音格式。
     * @returns {Object.<string, qhlySkin>}
     */
    async getMySkinsChangeToqhly() {
        const skinInfo = {};
        /** @type {Object.<string, extSkin>}*/
        const yzlhSkinMap = {...yzlhSkins};
        if(!yzlhSkinMap || typeof yzlhSkinMap !== "object" || Object.keys(yzlhSkinMap).length === 0) return skinInfo;
        const yzlhSkillTipsConfig = game.getExtensionConfig("银竹离火", "TAFset_SkillsTips");
        for(const name in yzlhSkinMap) {
            if(!yzlhSkinMap.hasOwnProperty(name)) continue;
            skinInfo[name] = {};
            const level = yzlhSkinMap[name].level;
            if(level && typeof level === 'string') skinInfo[name].level = level;
            const translation = yzlhSkinMap[name].translation;
            if(translation && typeof translation === 'string') skinInfo[name].translation = translation;
            const info = yzlhSkinMap[name].info;
            if(info && typeof info === 'string') skinInfo[name].info = info;
            const order = yzlhSkinMap[name].order;
            if(order && typeof order === 'number') skinInfo[name].order = order;
            skinInfo[name].skill = {};
            const voice = yzlhSkinMap[name].voice;
            if(voice && typeof voice === 'object') {
                const derivation = yzlhSkinMap[name].derivation || [];
                const allSkills = !yzlhSkillTipsConfig ? yzlhSkinMap[name].skills.concat(derivation) : yzlhSkinMap[name].skills;
                const skill = voice.skill || {};
                if(skill && typeof skill === 'object' && Object.keys(skill).length > 0) {
                    for(const skillName in skill) {
                        if(!allSkills.includes(skillName)) continue;
                        const index = allSkills.indexOf(skillName);
                        const order = index + 1;
                        skinInfo[name].skill[skillName] = {};
                        skinInfo[name].skill[skillName].order = order;
                        //skinInfo[name].skill[skillName].content = '';
                        const taici = skill[skillName];
                        if(taici && Array.isArray(taici) && taici.every(item => typeof item === 'string')) {
                            skinInfo[name].skill[skillName].content = taici.join('<br>');
                        }
                    }
                }
                const die = voice.die || [];
                if(die && Array.isArray(die) && die.every(item => typeof item === 'string')) {
                    skinInfo[name].skill.die = {};
                    skinInfo[name].skill.die.content = die.join('<br>');
                }
            }
        }
        return skinInfo;
    };
    /**
     * 将本扩展的台词转换千幻聆音格式
     */
    async getqhlyOriginalTaci() {
        const qhlyTaici = {};
        /** @type {Object.<string, extSkin>}*/
        const originalSkinMap = {...originalSkins};
        if(!originalSkinMap || typeof originalSkinMap !== "object" || Object.keys(originalSkinMap).length === 0) return result;
        const yzlhSkillTipsConfig = game.getExtensionConfig("银竹离火", "TAFset_SkillsTips");
        for(const name in originalSkinMap){
            if(!originalSkinMap.hasOwnProperty(name)) continue;
            qhlyTaici[name] = {};
            const voice = originalSkinMap[name].voice;
            if(!voice || typeof voice !== "object" || Object.keys(voice).length === 0) continue;
            for(const item in voice) {
                if(!voice.hasOwnProperty(item)) continue;
                if(item === 'skill') {
                    const skillVoice = voice[item];
                    if(!skillVoice || typeof skillVoice !== "object" || Object.keys(skillVoice).length === 0) continue;
                    const derivation = originalSkinMap[name].derivation || [];
                    const allSkills = !yzlhSkillTipsConfig ? originalSkinMap[name].skills.concat(derivation) : originalSkinMap[name].skills;

                    for(const skill in skillVoice) {
                        if(!skillVoice.hasOwnProperty(skill)) continue;
                        const list = skillVoice[skill];
                        if(!list || !Array.isArray(list)) continue;
                        //---千幻原画台词
                        if(allSkills.includes(skill)) {
                            qhlyTaici[name][skill] = {};
                            const index = allSkills.indexOf(skill);
                            const order = index + 1;
                            qhlyTaici[name][skill].order = order;
                            qhlyTaici[name][skill].content = list.join('<br>');
                        }
                    }
                } else if(item === 'die') {
                    const dielist = voice[item];
                    if(!dielist || !Array.isArray(dielist)) continue;
                    qhlyTaici[name]['die'] = {};
                    if(dielist.length === 1) {
                        qhlyTaici[name]['die'].content = dielist[0];
                    } else {
                        qhlyTaici[name]['die'].content = dielist.join('<br>');
                    }
                }
            }
        };
        return qhlyTaici;
    };
};
let extLib = new yzlhLib();
lib.ThunderAndFire = extLib;
await extLib.init();
console.log("Hello, this is My 《银竹离火扩展》- yzlhLib", lib.ThunderAndFire);
export {
    yzlhLib,
    extLib,
}