import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../noname/library/element/index.js';
import { extLib } from '../main.js';
class yzlhFunction {
    static name = "银竹离火";
    static version = "1.314";
    static author = "一两只小果子";
    static description = "《银竹离火》扩展自定义辅助函数合集";
    static help = "扩展自定义辅助函数合集";
    static date = "2025年8月31日";
    extFunctionBasicPath() { 
        return lib.init.getCurrentFileLocation(import.meta.url);
    };
    /**
     * @description 将函数转换为标准化的字符串表示。
     * @description 该函数会移除函数体中的所有单行注释、多行注释以及多余的空白字符（包括换行符和空格），
     *              通常用于比较两个函数的逻辑结构是否一致，忽略格式和注释差异。
     * @param {Function} func - 需要转换的函数对象
     * @returns {string} 标准化后的函数字符串。如果输入无效，返回空字符串 ""
     */
    expandFunction(func){
        if(!func || typeof func !== 'function') return "";
        /** @param {string} str */
        const normalize = (str) => {
            return str.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');
        };
        return normalize(func.toString());
    };
    /**
     * @description 检查当前无名杀版本是否满足最低版本要求。
     */
    async checkVersion( min = [11, 5]){
        const noname = lib.version.split('.') .slice(1).map((i) => Number(i));
        console.log('当前版本号：', lib.version);
        const BasicPath = extFunction.extFunctionBasicPath();
        let newPath = BasicPath.slice(0, BasicPath.lastIndexOf("isExtContent/extFunction/extFunction.js"));
        const extensionInfo = await lib.init.promises.json(`${newPath}info.json`);
        const myExtname = extensionInfo.name;
        console.log('版本检查ing：本扩展名：', myExtname);
        let bool = false;
        while (noname.length < min.length) {
            noname.push(0);
        }
        for (let i = 0; i < min.length; i++) {
            if (noname[i] < min[i]) {
                bool = true;
                break;
            }
            if (noname[i] > min[i]) {
                break;
            }
        }

        if (bool) {
            alert('您的无名杀版本太低，为避免版本不兼容产生不必要的问题，已为您关闭《' + myExtname + '》，稍后重启游戏');
            game.saveExtensionConfig(myExtname, 'enable', false);
            setTimeout(() => game.reload(), 1000);
        }
        return bool;
    };
    /**
     * 检查覆写的函数是否需要更新
     * @param {Function | Function[]} originalFunc - 原始函数
     * @param {Function | Function[]} myCopyFunc - 自定义覆写的函数
     * @param {string} [funcName=''] - 函数名
     * @returns {{
     *   name: string, 
     *   isSame: boolean, 
     *   original: Function | Function[], 
     *   myCopy: Function | Function[], 
     *   dataMap: Object.<number, {
     *     isSame: boolean,
     *     original: Function,
     *     myCopy: Function,
     *     firstDiff: {
     *       index: number,
     *       myCopy: string,
     *       original: string
     *     }
     *   }>
     * }} 检查结果对象
     */
    checkFuncIsUpdated(originalFunc, myCopyFunc, funcName = '') {
        /** @param {Function} original @param {Function} myCopy */
        const checkIsUpdated = (original, myCopy) => {
            const result = {
                isSame: true, 
                original: original,
                myCopy: myCopy,
                firstDiff: {
                    index: 0,
                    myCopy: '',
                    original: '', 
                },
            };
            /** @param {string} str */
            const normalize = (str) => {
                return str.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');
            };
            const normOrig = extFunction.expandFunction(original);
            const normMy = extFunction.expandFunction(myCopy);
            if (normOrig.length !== normMy.length) {
                let i = 0;
                const minLen = Math.min(normOrig.length, normMy.length);
                while (i < minLen && normOrig[i] === normMy[i]) {
                    i++;
                }
                result.isSame = false;
                result.firstDiff = {
                    index: i,
                    myCopy: normMy.substring(i, i + 500),
                    original: normOrig.substring(i, i + 500),
                };
            }
            if (normOrig !== normMy) {
                let i = 0;
                while (i < normOrig.length && normOrig[i] === normMy[i]) {
                    i++;
                }
                result.isSame = false;
                result.firstDiff = {
                    index: i,
                    myCopy: normMy.substring(i, i + 500),
                    original: normOrig.substring(i, i + 500),
                };
            }
            return result;
        };
        const isValidType = (obj) => {
            if (typeof obj === 'function') return true;
            if (Array.isArray(obj)) {
                return obj.every(item => isValidType(item)); 
            }
            return false;
        };
        const result = {
            name: funcName, 
            isSame: true,
            original: originalFunc,
            myCopy: myCopyFunc,
            dataMap: {}, // 存储所有函数的检查结果
        };
        if (!isValidType(originalFunc) || !isValidType(myCopyFunc)) {
            console.warn('checkFuncIsUpdated: 传入的参数必须是函数或函数数组', originalFunc, myCopyFunc);
            return result;
        }
        const originals = [], myCopys = [];
        if (Array.isArray(originalFunc) && Array.isArray(myCopyFunc)) {
            originals.push(...originalFunc);
            myCopys.push(...myCopyFunc);
        } else {
            originals.push(originalFunc);
            myCopys.push(myCopyFunc);
        }
        if (originals.length !== myCopys.length) {
            result.isSame = false;
            return result;
        }
        for (let i = 0; i < originals.length; i++) {
            const original = originals[i];
            const myCopy = myCopys[i];
            const checkResult = checkIsUpdated(original, myCopy);
            if(!checkResult.isSame) result.isSame = false;
            result.dataMap[i] = checkResult;
        }
        return result;
    };
    /**
     * @description 绑定 ES6 类构造函数到目标原型上，支持单个函数或函数数组
     * @param {Function|Function[]} classFunc - 要绑定的 ES6 类构造函数，支持单个函数或函数数组
     * @param {Object} targetPrototype - 目标原型
     * @param {string} contextPropName - 在扩展类实例中，将当前调用上下文(this)挂载到的属性名。默认为 'player'，对于 Game 扩展可设为 'game'
     * @param {string} prefix - 方法名前缀，用于避免覆盖现有方法
     */
    bindClassToPrototype(classFunc, targetPrototype, contextPropName = 'player', prefix = '') {
        game.broadcastAll(function(classFunc, targetPrototype, contextPropName, prefix) {
            const isES6Class = (func) => {
                if (typeof func !== 'function') return false;
                return Function.prototype.toString.call(func).startsWith('class ');
            };

            if (typeof classFunc === 'function') {
                classFunc = [classFunc];
            } else if (Array.isArray(classFunc)) {
                classFunc = classFunc;
            } else {
                return;
            }

            classFunc = classFunc.filter(item => isES6Class(item));
            if (classFunc.length === 0) return;

            const bindClass = (func, target, contextPropName, prefix = '') => {
                if (!isES6Class(func)) return;
                const instance = new func();
                const createBoundMethod = (methodName) => {
                    return function(...args) {
                        const instanceName = `_${func.name}Instance`;
                        if (!this[instanceName]) {
                            this[instanceName] = new func();
                            if (contextPropName) {
                                this[instanceName][contextPropName] = this;
                            }
                        }
                        return this[instanceName][methodName].apply(this[instanceName], args);
                    };
                };

                for (const key in instance) {
                    if (!instance.hasOwnProperty(key)) continue; 
                    const propertyName = prefix + key;
                    if (!target[propertyName]) {
                        if (typeof instance[key] === 'function') {
                            target[propertyName] = createBoundMethod(key);
                        } else {
                            target[propertyName] = instance[key];
                        }
                    }
                }

                const prototypeMethods = Object.getOwnPropertyNames(func.prototype);
                prototypeMethods.forEach(methodName => {
                    if (methodName !== 'constructor') {
                        const methodNameWithPrefix = prefix + methodName;
                        if (!target[methodNameWithPrefix]) {
                            target[methodNameWithPrefix] = createBoundMethod(methodName);
                        }
                    }
                });

                const getInstanceMethodName = prefix + 'getInstance';
                if (!target[getInstanceMethodName]) {
                    target[getInstanceMethodName] = function() {
                        const instanceName = `_${func.name}Instance`;
                        if (!this[instanceName]) {
                            this[instanceName] = new func();
                            if (contextPropName) {
                                this[instanceName][contextPropName] = this;
                            }
                        }
                        return this[instanceName];
                    };
                }
            };

            classFunc.forEach(func => bindClass(func, targetPrototype, contextPropName, prefix));
        }, classFunc, targetPrototype, contextPropName, prefix);
    };
    /**
     * @description 将普通对象的属性绑定到目标原型对象上
     * @param {Object|Object[]} source - 源对象或源对象数组，其属性将被复制到目标原型
     * @param {Object} targetPrototype - 目标原型对象
     * @param {string} prefix - 属性名前缀，用于避免命名冲突
     */
    bindObjectToPrototype(source, targetPrototype, prefix = '') {
        game.broadcastAll(function(source, targetPrototype, prefix) {
            if (typeof source === 'object' && source !== null && !Array.isArray(source)) {
                source = [source];
            }
            if (Array.isArray(source)) {
                source = source.filter(item => typeof item === 'object' && item !== null);
            }
            if (!source || source.length === 0) return;
            for (const obj of source) {
                Object.entries(obj).forEach(([key, value]) => {
                    const propertyName = prefix + key;
                    if (!targetPrototype[propertyName]) {
                        targetPrototype[propertyName] = value;
                    }
                });
            }
        },source, targetPrototype, prefix);
    };
    /**
     * Fisher-Yates 洗牌
     * @param {Array} arr - 需要进行洗牌操作的数组
     * @throws {Error} 参数必须是数组
     */
    fyShuffle(arr) {
        if (!Array.isArray(arr)) {
            throw new Error('参数必须是数组');
        }
        const array = [...arr];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    };
    /**
     * 从数组或单个元素中随机获取一个元素
     * @description 如果传入的是数组，则随机返回其中一个元素；如果传入的是非数组值，则将其视为单元素数组并返回该值。
     *             内部使用 Fisher-Yates 洗牌算法确保随机性。
     * @param {*} arr - 源数组或任意类型的单个值
     * @returns {*} 随机选中的元素
     * @throws {Error} 当参数未提供时抛出错误
     */
    randomGet(arr) {
        if(!arr) throw new Error('无参数，请传参！');
        let arry;
        if (Array.isArray(arr)) {
            arry = arr.slice();
        } else {
            arry = [arr];
        }
        return extFunction.fyShuffle(arry)[0];
    };
    /**
     * 从数组或单个元素中随机获取指定数量的元素
     * @description 如果传入的是数组，则随机返回其中指定数量的元素；如果传入的是非数组值，则将其视为单元素数组。
     *             内部使用 Fisher-Yates 洗牌算法确保随机性，并自动处理请求数量超过数组长度的情况。
     * @param {*} arr - 源数组或任意类型的单个值
     * @param {number} [count=1] - 需要获取的元素数量，默认为 1
     * @returns {*[]} 随机选中的元素数组
     * @throws {Error} 当参数未提供时抛出错误
     */
    randomGets(arr, count = 1) {
        if(!arr) throw new Error('无参数，请传参！');
        let arry;
        if (Array.isArray(arr)) {
            arry = arr.slice();
        } else {
            arry = [arr];
        }
        count = Math.min(count, arry.length);
        return extFunction.fyShuffle(arry).slice(0, count);
    };
    setColor(string) {
        return extLib.yzlhSetColor(string);
    };
    /**
     * 获取无名杀本体文本信息描述中的提示信息id数组
     * @param {string} str 
     * @returns {string[]}
     */
    getPoptips(str) {
        if(!str || typeof str !== "string") return [];
        const poptips = [];
        const regex = /<noname-poptip\s+poptip\s*=\s*([^>\s]+)><\/noname-poptip>/g;
        let match;
        while ((match = regex.exec(str)) !== null) {
            poptips.push(match[1]);
        }
        return poptips;
    };
    /**
     * 获取本扩展储存配置项的信息
     * @param {string} key - 本扩展配置项
     * @param {boolean} isOriginal - 若结果为数字字符串，布尔值为false时返回数字，否则返回字符串
     * @returns 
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
     * 统一修改武将名前缀
     * @param {Object.<string, string>} translateMap 
     * @param {string[]} allNames 
     * @param {string} prefix - 前缀字符
     * @returns {Object.<string, string>} 
     */
    setCharacterPrefix(translateMap, allNames, prefix = ""){
        const prefixConfig =  game.getExtensionConfig("银竹离火", "TAFset_prefix");
        if(!prefixConfig || prefixConfig !== '1') return translateMap;
        for(const id in translateMap) {
            if(!allNames.includes(id)) continue;
            const name = translateMap[id];
            const prefixID = id + "_prefix";
            if (!translateMap[prefixID]) translateMap[prefixID] = "";
            if(prefix === "爆料") {
                switch(name){
                    case '贾诩':
                    case '黄忠':
                        translateMap[prefixID] = "神";
                        break;
                    case '吕布':
                    case '神鬼高达':
                    case '杨戬':
                    case '孙悟空':
                        translateMap[prefixID] = "EX";
                        break;
                    case '吕蒙':
                    case '皇甫嵩':
                        translateMap[prefixID] = "武";
                        break;
                    case '南华老仙':
                    case '曹金玉':
                        translateMap[prefixID] = "OL";
                        break;
                    case '铁木真':
                        translateMap[prefixID] = "";
                        break;
                    default:
                        translateMap[prefixID] = prefix;
                }
            } else if(prefix === "五行") {
                if (id.startsWith("TAF_wx_xuanyuan")) {
                    translateMap[prefixID] = "轩辕";
                } else if (id.startsWith("TAF_wx_rongcheng")) {
                    translateMap[prefixID] = "容成";
                } else if (id.startsWith("TAF_wx_shentu")) {
                    translateMap[prefixID] = "申屠";
                } else if (id.startsWith("TAF_wx_wenren")) {
                    translateMap[prefixID] = "闻人";
                } else if (id.startsWith("TAF_wx_gongyi")) {
                    translateMap[prefixID] = "公仪";
                } else {
                    translateMap[prefixID] = prefix;
                }
            } else {
                translateMap[prefixID] = prefix;
            }
            translateMap[id] = translateMap[prefixID] + name;
        }
        return translateMap;
    };
    /**
     * 统一修改本扩展翻译的样式
     * @param {Object.<string, string>} translateMap 
     * @returns {Object.<string, string>} 
     */
    setTranslateStyle(translateMap) {
        if(!translateMap || typeof translateMap !== 'object') return translateMap;
        for(const key in translateMap) {
            if(!translateMap.hasOwnProperty(key)) continue;
            if(typeof translateMap[key] !== 'string') continue;
            if (key.endsWith("_info")) {
                translateMap[key] = extFunction.setColor(translateMap[key]);
            }
        }
        return translateMap;
    };
    /**
     * 统一处理武将经典形象阵亡语音台词
     * @param {Object.<string,Character>} characterMap 
     * @returns {Object.<string,Character>} 
     */
    setCharacterImageAndDeadaudio(characterMap) {
        if(!characterMap || typeof characterMap !== 'object') return characterMap;
        const islutou = extFunction.yzlhConfig("TAFset_lutou", false);
        const bool = islutou === 2;
        for (const name in characterMap) {
            if(!characterMap.hasOwnProperty(name)) continue;
            const dieAudioPath = "ext:银竹离火/audio/character/die/"+name+".mp3";
            const imagesPath_png = !bool ? "extension/银竹离火/image/character/standard/"+name+".png" : "extension/银竹离火/image/character/loutou/"+name+".png";
            characterMap[name].img = imagesPath_png;
            characterMap[name].dieAudios = [dieAudioPath];
        }
        return characterMap;
    };
    /**
     * 统一修改本扩展武将称号的样式
     * @param {Object.<string, string>} characterTitleMap
     * @returns {Object.<string, string>} 
     */
    setCharacterTitleStyle(characterTitleMap){
        if(!characterTitleMap || typeof characterTitleMap !== 'object') return characterTitleMap;
        for(const key in characterTitleMap) {
            if(!characterTitleMap.hasOwnProperty(key)) continue;
            if(typeof characterTitleMap[key] !== 'string') continue;
            characterTitleMap[key] = `<small><font color="#EE9A00">${characterTitleMap[key]}</font></small>`;
        }
        return characterTitleMap;
    };
    /**
     * @param {Object.<string,Skill>} skillMap 
     */
    setChangeSkinKey(skillMap) {
        if(!skillMap || typeof skillMap !== 'object') return skillMap;
        for(const key in skillMap) {
            if(!skillMap.hasOwnProperty(key)) continue;
            if(typeof skillMap[key] !== 'object') continue;
            const skill = skillMap[key];
            if(!skill["changeSkin"]) {
                skill["changeSkin"] = () => game.getExtensionConfig("银竹离火", 'TAFset_skinschange');;
            }
        }
        return skillMap;
    };
    //--------------------分界线以下是旧的函数 --------------//
    /**
     * 卡牌技能效果音效播放。
     * @param {GameEvent} trigger - 事件
     * @param {Player} player - 玩家
     * @param {String} info - 默认播放卡牌语音。'effect'表示后续是否增设效果音效
     * @returns 
     */
    diyCardsAudio(trigger, player, info = 'card') {
        let name;
        if(typeof trigger === 'string') name = trigger;
        else if(get.itemtype(trigger) === "event") name = trigger.card.name;
        else if(get.itemtype(trigger) === "card") name = trigger.name;
        else return;
        if (!name) return;
        game.broadcastAll(function(name, player, info) {
            if(info === 'card') {
                const fanyi = get.translation(name);
                if (player.hasSex("male")) {
                    if (fanyi) {
                        player.$fullscreenpop(fanyi, 'fire');
                    }
                    if(name === 'TAF_daozhuanqiankun') {
                        player.chat('行路难，行路难，多歧路今安在。')
                    } else if(name === 'TAF_leishan' || name === 'TAF_huoshan' || name === 'TAF_bingshan') {
                        player.chat('必当竭力，开辟一条生路！')
                    } else if(name === 'TAF_lunhuizhiyao') {
                        player.chat('人生得意须尽欢，莫使金樽空对月！')
                    } else if(name === 'TAF_bamenjinsuo') {
                        player.chat('十步杀一人，千里不留行！')
                    } else if(name === 'TAF_suijiyingbian') {
                        player.chat('凤笙龙管，重奏人间曲！')
                    }
                    game.playAudio('..', 'extension', '银竹离火/audio/cards/diyCards/male', name);
                } else {
                    if (fanyi) {
                        player.$fullscreenpop(fanyi, 'thunder');
                    }
                    if(name === 'TAF_daozhuanqiankun') {
                        player.chat('一个小小的惊喜！╰(*°▽°*)╯')
                    } else if(name === 'TAF_leishan' || name === 'TAF_huoshan' || name === 'TAF_bingshan') {
                        player.chat('你打不着，略略略！(～￣▽￣)～')
                    } else if(name === 'TAF_lunhuizhiyao') {
                        player.chat('女孩儿的心思，别猜(#^.^#)')
                    } else if(name === 'TAF_bamenjinsuo') {
                        player.chat('人见人爱，花见花开，哼！')
                    } else if(name === 'TAF_suijiyingbian') {
                        player.chat('哼！兵书上刚学到的计策，正好实践一下。')
                    }
                    game.playAudio('..', 'extension', '银竹离火/audio/cards/diyCards/female', name);
                }
                return;
            } else if (info === 'effect') {
                game.playAudio('..', 'extension', '银竹离火/audio/effect', name + '_effect');
            }
        },name, player, info);
    };
    /**
     *《银竹离火》部分角色特殊卡牌语音
     * @param {GameEvent} trigger - 触发事件对象，包含卡牌信息。
     * @param {Player} player - 玩家对象，包含玩家名称等信息。
     * @returns {void}
     */
    async excCardsAudio(trigger, player) {
        const standardcards = new Set([//军争标准的基本和锦囊
            'sha', 'shan', 'tao', 'jiu',
            'taoyuan', 'wanjian', 'wugu', 'jiedao',
            'juedou', 'nanman', 'huogong', 'wuzhong',
            'shunshou', 'guohe', 'tiesuo', 'wuxie',
            'lebu', 'bingliang', 'shandian',
        ]);
        const playerCards = {//额外配音
            'moon_zhugeliang': new Set([
                ...standardcards,
                'binglinchengxia', 'caomu', 'diaohulishan', 'huoshaolianying',
                'shengdong', 'shuiyanqijun', 'tiaojiyanmei', 'wy_meirenji',
                'yiyi', 'yuanjiao', 'tiaojiyanmei', 'zengbin',
                'zhibi', 'dz_mantianguohai',
            ]),
            'thunder_zhonghui': new Set([
                ...standardcards,
                'chiling', 'diaohulishan', 'gz_guguoanbang', 'gz_haolingtianxia',
                'gz_kefuzhongyuan', 'huoshaolianying', 'lianjunshengyan', 'lulitongxin',
                'shuiyanqijun', 'gz_wenheluanwu', 'yiyi', 'yuanjiao',
                'zhibi'
            ]),
            'moon_guojia': new Set([
                ...standardcards,
                'diaohulishan', 'lianjunshengyan', 'lulitongxin', 'shuiyanqijun',
                'yuanjiao', 'zhibi', 
            ]),
            'thunder_wenyang': new Set([
                ...standardcards,
            ]),
            'water_sunce': new Set([
                ...standardcards,
                'diaohulishan', 'huoshaolianying', 'lianjunshengyan', 'lulitongxin',
                'shuiyanqijun', 'yiyi', 'yuanjiao', 'zhibi',
            ]),
        };
        const card = trigger.card;
        if (!card) return;
        const pn = player.name;
        const cn = get.name(card, player);
        const basePath = ['..', 'extension', '银竹离火/audio/cards/characters', pn];
        game.broadcastAll(function(trigger, player) {
            function playAudio(cards, cn) {
                if (cards.has(cn)) {
                    trigger.audio = false;
                    if (cn === 'sha') {
                        let audioType = 'sha';
                        const natures = ["fire", "thunder", "kami", "ice", "stab"];
                        for (let nature of natures) { 
                            if (game.hasNature(card, nature)) {
                                audioType = 'sha' + '_' + nature;
                                break;
                            }
                        }
                        try {
                            game.playAudio(...basePath, audioType);
                        } catch (error) {
                            console.error(`Failed to play audio for ${audioType}:`, error);
                        }
                    } else {
                        try {
                            game.playAudio(...basePath, cn);
                        } catch (error) {
                            console.error(`Failed to play audio for ${cn}:`, error);
                        }
                    }
                }
            }
            if (playerCards[pn]) {
                playAudio(playerCards[pn], cn);
            }
        },trigger, player);
    };
    /**
     * 《银竹离火》卡牌语音播报 - 最新
     * @param {VCard} card 
     * @param {Player} player 
     * @param {GameEvent} event 
     */
    async extPlayCardAudio(card, player, event) {
        let newCard;
        if (typeof card === "string") {
            newCard = { name: card };
        } else if(get.itemtype(card) === "card") {
            newCard = card;
        }
        if(event && get.itemtype(event) === "event") {
            const evtCard = event.card;
            if(evtCard) newCard = evtCard;
        }
        const info = get.info(newCard,false);
        if(!info) return;
        const standardcards = new Set([//军争标准的基本和锦囊
            'sha', 'shan', 'tao', 'jiu',
            'taoyuan', 'wanjian', 'wugu', 'jiedao',
            'juedou', 'nanman', 'huogong', 'wuzhong',
            'shunshou', 'guohe', 'tiesuo', 'wuxie',
            'lebu', 'bingliang', 'shandian',
        ]);
        const playerCards = {//额外配音
            'moon_zhugeliang': new Set([
                ...standardcards,
                'binglinchengxia', 'caomu', 'diaohulishan', 'huoshaolianying',
                'shengdong', 'shuiyanqijun', 'tiaojiyanmei', 'wy_meirenji',
                'yiyi', 'yuanjiao', 'tiaojiyanmei', 'zengbin',
                'zhibi', 'dz_mantianguohai',
            ]),
            'thunder_zhonghui': new Set([
                ...standardcards,
                'chiling', 'diaohulishan', 'gz_guguoanbang', 'gz_haolingtianxia',
                'gz_kefuzhongyuan', 'huoshaolianying', 'lianjunshengyan', 'lulitongxin',
                'shuiyanqijun', 'gz_wenheluanwu', 'yiyi', 'yuanjiao',
                'zhibi'
            ]),
            'moon_guojia': new Set([
                ...standardcards,
                'diaohulishan', 'lianjunshengyan', 'lulitongxin', 'shuiyanqijun',
                'yuanjiao', 'zhibi', 
            ]),
            'thunder_wenyang': new Set([
                ...standardcards,
            ]),
            'water_sunce': new Set([
                ...standardcards,
                'diaohulishan', 'huoshaolianying', 'lianjunshengyan', 'lulitongxin',
                'shuiyanqijun', 'yiyi', 'yuanjiao', 'zhibi',
            ]),
        };
        const pn = player.name;
        const cn = get.name(newCard, player);
        let isTryCharacterCardAudio = false;
        for (const pnx in playerCards) {
            if (pnx === pn) {
                const cardNmaes = playerCards[pnx];
                if (cardNmaes.has(cn)) {
                    isTryCharacterCardAudio = true;
                    break;
                }
            }
        }
        let isTrydiyCardAudio = false;
        if(info.diyCardAudio && info.diyCardAudio === true) {
            isTrydiyCardAudio = true;
        }
        if(!isTryCharacterCardAudio && !isTrydiyCardAudio) return;
        const trycharacterCardAudio = (newCard2, player2, event2) => {
            const pn2 = player2.name;
            const cn2 = get.name(newCard2, player2);
            const basePath = ['..', 'extension', '银竹离火/audio/cards/characters', pn2];
            if(event2 && get.itemtype(event2) === "event") event2.audio = false;
            if(cn2 === 'sha') {
                let audioType = 'sha';
                const nature = get.nature(newCard2, player2);
                if(typeof nature === 'string') {
                    audioType = 'sha' + '_' + nature;
                }
                try {
                    game.playAudio(...basePath, audioType);
                } catch (error) {
                    console.error(`Failed to play audio for ${audioType}:`, error);
                }
            } else {
                try {
                    game.playAudio(...basePath, cn2);
                } catch (error) {
                    console.error(`Failed to play audio for ${cn2}:`, error);
                }
            }
        };
        const trydiyCardAudio = (newCard2, player2, event2) => {
            const ismale = player2.hasSex("male");
            if(event2 && get.itemtype(event2) === "event") event2.audio = false;
            const basePath2 = ismale ? '银竹离火/audio/cards/diyCards/male' : '银竹离火/audio/cards/diyCards/female';
            const basePath = ['..', 'extension', basePath2];
            const cn2 = get.name(newCard2, player2);
            const fanyi = get.translation(cn2);
            if (fanyi) {
                player2.$fullscreenpop(fanyi, 'fire');
            }
            const voiceMap = {
                TAF_daozhuanqiankun: {
                    male: ['行路难，行路难，多歧路今安在。'],
                    female: ['一个小小的惊喜！╰(*°▽°*)╯'],
                },
                TAF_leishan: {
                    male: ['必当竭力，开辟一条生路！'],
                    female: ['你打不着，略略略！(～￣▽￣)～']
                },
                TAF_lunhuizhiyao: {
                    male: ['光阴荏苒，须臾而回！'],
                    female: ['女孩儿的心思，别猜(#^.^#)'],
                },
                TAF_suijiyingbian: {
                    male: ['凤笙龙管，重奏人间曲！'],
                    female: ['哼！兵书上刚学到的计策，正好实践一下。'],
                },
                TAF_bamenjinsuo: {
                    male: ['十步杀一人，千里不留行！'],
                    female: ['人见人爱，花见花开，哼！'],
                },
                TAF_jinghuashuiyue: {
                    male: ['幻身千变，所见皆妄！'],
                    female: ['刀剑亦为镜，敌血作胭脂！'],
                },
                TAF_pofuchenzhou: {
                    male: ['且看我匹马踏连营！'],
                    female: ['虎符鸳鸯袖中握，将军何必是丈夫。'],
                },
                TAF_wanjianjue: {
                    male: ['天发杀机，移星易宿，剑横九野，疾过天星！', '度雾穿云，飞洒天星，长空万里，荡剑山河！'],
                    female: ['天发杀机，移星易宿，剑横九野，疾过天星！', '度雾穿云，飞洒天星，长空万里，荡剑山河！'],
                },
                TAF_wuleijue: {
                    male: ['藏巧于拙，用晦而明，寓清于浊，以屈为伸！','威震山岳，胸怀星斗，剑锁青霄，怒起雷霆！'],
                    female: ['藏巧于拙，用晦而明，寓清于浊，以屈为伸！','威震山岳，胸怀星斗，剑锁青霄，怒起雷霆！'],
                },

            };
            voiceMap['TAF_huoshan'] = voiceMap.TAF_leishan;
            voiceMap['TAF_bingshan'] = voiceMap.TAF_leishan;
            let audioName = cn2;
            for(const name in voiceMap) {
                if(name === cn2) {
                    const voices = voiceMap[name];
                    if(voices && typeof voices === 'object') {
                        const list = ismale ? voices.male : voices.female;
                        if(list && Array.isArray(list) && list.length > 0) {
                            if(list.length === 1) {
                                audioName = name;
                                player.chatVoices_taf(list[0]);
                            } else {
                                const str = extFunction.randomGet(list);
                                const index = list.indexOf(str) + 1;
                                audioName = name + index.toString();
                                player.chatVoices_taf(str);
                            }
                        }
                    }
                }
            }
            try {
                game.playAudio(...basePath, audioName);
            } catch (error) {
                console.error(`Failed to play audio for ${audioName}:`, error);
            }
        };
        game.broadcastAll(function(newCard2, player2, event2, func1, func2, bool1 , bool2) {
            if (bool1) func1(newCard2, player2, event2);
            if (bool2) func2(newCard2, player2, event2);
        }, newCard, player, event, trycharacterCardAudio, trydiyCardAudio, isTryCharacterCardAudio, isTrydiyCardAudio);
    };
    /**
     * 延迟指定毫秒数后解析的 Promise。
     * @param {number} ms - 延迟的时间（毫秒）。
     * @returns {Promise} - 在指定毫秒数后解析的 Promise。
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    };
    /**
     * 卡牌的花色序号数，黑红梅方 = 1234
     * @param {Card | VCard} card - 牌对象。
     * @param {Player} player - 玩家对象。
     * @returns {number} - 花色对应的数字。
     */
    getCardSuitNum(card, player) {
        const list = ['spade', 'heart', 'club', 'diamond'];
        const suit = get.suit(card, player);
        if(list.includes(suit)) {
            return list.indexOf(suit) + 1;
        } else {
            return 0;
        }
    };
    /**
     * 卡牌的汉字名称长度
     * @param {String | Card | VCard} card - 牌对象或牌的名称字符串。
     * @param {Player} player 
     * @returns {number} - 牌名称的长度。
     */
    getCardNameNum(card, player) {
        const name = get.name(card, player), nature = get.nature(card, player);
        if(name == 'sha') {
            const shaName = get.translation(nature) + "杀";
            return shaName.length;
        } else {
            const actualCardName = lib.actualCardName, cardname = get.translation(name);
            return (actualCardName.has(cardname) ? actualCardName.get(cardname) : cardname).length;
        }
    };
    /**
     * 获取某个卡牌的价值。
     * @param {Player} player 
     * @param {String | Card | VCard} infos 
     * @returns {number} 
     */
    compareValue(player,infos) {
        let value = 0;
        let card;
        if (typeof infos === "string") {
            card = { name: infos, nature: '', isCard: true };
        } else if (typeof infos === "object") {
            card = infos;
        }
        const info = get.info(card,false);
        if (!info) return value;
        if (info.multicheck && !info.multicheck(card, player)) return value;
        const type = info.type;
        if (!type && typeof type !== "string") return value;
        const fanyi = lib.translate[card.name];
        const fanyi_info = lib.translate[card.name + "_info"];
        if (!fanyi || !fanyi_info) return value;
        const Vvalue = get.value(card,player);
        if (Vvalue && typeof Vvalue === "number") {
            value = Vvalue;
        }
        return value;
    };
    /**
     * 获取某个卡牌的优先级。
     * @param {Player} player 
     * @param {String | Card | VCard} infos 
     * @returns {number} 
     */
    compareOrder(player,infos) {
        let order = 0;
        let card;
        if (typeof infos === "string") {
            card = { name: infos, nature: '', isCard: true };
        } else if (typeof infos === "object") {
            card = infos;
        }
        const info = get.info(card, player);
        if (!info) return order;
        if (info.multicheck && !info.multicheck(card, player)) return order;
        const type = info.type;
        if (!type && typeof type !== "string") return order;
        const fanyi = lib.translate[card.name];
        const fanyi_info = lib.translate[card.name + "_info"];
        if (!fanyi || !fanyi_info) return order;
        const Vorder = get.order(card,player);
        if (Vorder && typeof Vorder === "number") {
            order = Vorder;
        }
        return order;
    };
    /**
     * 获取某个卡牌的保留价值。
     * @param {Player} player 
     * @param {String | Card | VCard} infos 
     * @returns {number} 
     */
    compareUseful(player,infos) {
        let useful = 0;
        let card;
        if (typeof infos === "string") {
            card = { name: infos, nature: '', isCard: true };
        } else if (typeof infos === "object") {
            card = infos;
        }
        const info = get.info(card,false);
        if (!info) return useful;
        if (info.multicheck && !info.multicheck(card, player)) return useful;
        const type = info.type;
        if (!type && typeof type !== "string") return useful;
        const fanyi = lib.translate[card.name];
        const fanyi_info = lib.translate[card.name + "_info"];
        if (!fanyi || !fanyi_info) return useful;
        const Vuseful = get.useful(card,player);
        if (Vuseful && typeof Vuseful === "number") {
            useful = Vuseful;
        }
        return useful;
    };
    /**
     * 用于观星类AI改判函数
     * @param {string | Card | Card[] | VCard | VCard[]} judges - 判定牌或判定牌数组
     * @param {Card | Card[] | VCard | VCard[]} cards - 用于改判定牌判定结果的牌或牌数组
     * @param {Player} player - 玩家对象
     * @param {boolean} result - 令判定结果生效或失效的键值
     * @param {boolean} fanzhuan - 是否反转判定函数的正负收益含义，默认为false
     * @returns {Card[]} - 返回最合适改判当前事件的实体的牌数组
     * 针对延时锦囊卡牌，判定函数返回负数是生效需要执行卡牌效果内容，返回正数是失效，略过卡牌执行效果。
     * 以上是本体延时类锦囊卡的书写“习惯”(只因大部分延时类锦囊卡为负收益)。
     */
    setjudgesResult(judges, cards, player, result = false, fanzhuan = false){
        if(!player || get.itemtype(player) !== 'player') return [];
        return player.changeJudgesResult(judges, cards, result, fanzhuan);
    };
    /**
     * 获取玩家自身的生存值
     * @param {Player} player 
     * @param  {...(number|string|boolean|Player)} args 
     * @returns {number} - 判断标准：若返回值 > player.getDyingNum()，则预示玩家可以存活；否则可能阵亡。
     */
    getAliveNum(player, ...args){
        return player.getAliveNum(...args);
    };
    /**
     * 判断玩家当前的生存状态是否安全。
     * @param {Player} player 
     * @param  {...(number|string|boolean|Player)} args 
     * @example
     * getAliveBool(player); - args参数为空时是综合判断！
     * getAliveBool(player, ...[2, true, target]);  - 基于player.getAliveNum(2, true, target) > player.getDyingNum()的判断
     */
    getAliveBool(player, ...args){
        return player.getAliveBool(...args);
    };
    /**
     * 获取按威胁程度排序的队友列表
     * @param {Player} player 
     * @param  {...(Player|Player[]|boolean|undefined)} args 
     * @returns {Player[]}
     */
    getFriends(player,...args){
        return player.sortPlayers(...args).friends;
    };
    /**
     * 获取按威胁程度排序的敌人列表
     * @param {Player} player 
     * @param  {...(Player|Player[]|boolean|undefined)} args 
     * @returns {Player[]}
     */
    getEnemies(player,...args){
        return player.sortPlayers(...args).enemies;
    };
};
let extFunction = new yzlhFunction();
export {
    yzlhFunction,
    extFunction,
};