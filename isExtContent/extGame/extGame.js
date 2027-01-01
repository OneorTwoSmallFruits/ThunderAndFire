import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { CacheContext } from "../../../../noname/library/cache/cacheContext.js";
import { Game } from "../../../../noname/game/index.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extSkillTips, extFunction } from "../main.js";
/*
    想修改背景音乐和背景图的话：yzlhGame 往下大概第七八个函数的样子
    1.修改背景音乐的函数名：yzlhbackgroundMusic
    2.修改背景图片的函数名：yzlhbackgroundPicture
*/
/** @typedef {import('../extLib/settings/extConfig.js').Skill} extSkill */
/** @typedef {import('../extLib/settings/extConfig.js').extPackInfo} extPackInfo */
/** @typedef {import('../extLib/settings/extConfig.js').extPack} extPack */
/**
 * @memberof 银竹离火扩展game类
 * @classdesc 扩展设置相关
 */
class yzlhGame {
    constructor() {
        if (this.game) {
            Object.setPrototypeOf(this, this.game);
        }
    };
    extGameBasicPath() {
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
     * 添加扩展包
     * @param {extPackInfo} packInfo 
     * @returns {Promise<{ bool: boolean, pack: extPack }}}
     */
    async yzlhAddPack(packInfo){
        const result = { bool: false, pack: {} };
        if(!packInfo || typeof packInfo !== 'object' || Object.keys(packInfo).length === 0) return result;
        if(!('name' in packInfo)) return result;
        if(!('type' in packInfo)) return result;
        if(!('pack' in packInfo)) return result;
        if(!('translate' in packInfo)) return result;
        const pack = packInfo.pack;
        if(!pack || typeof pack !== 'object' || Object.keys(pack).length === 0) return result;
        const type = packInfo.type;
        if(!type || typeof type !== 'string' || !["character","mode","card"].includes(type)) return result;
        for(const key in packInfo.translate) {
            const value = packInfo.translate[key];
            lib.translate[key] = value;
        }
        if(type === "mode") {
            await game.addMode(packInfo.name, packInfo.pack, packInfo.config);
        } else {
            await game.import(type, () => {
                if(type === "character") {
                    const createMenuBool = game.getExtensionConfig("银竹离火", "TAFset_createMenu");
                    if(createMenuBool) {
                        const characterSortInfo = packInfo.characterSortInfo;
                        if(characterSortInfo) {
                            extLib.createMenu.setpackageCharacter(lib.translate[pack.name + "_character_config"], characterSortInfo);
                        }
                    }
                    if(!lib.config.characters.includes(pack.name)) lib.config.characters.push(pack.name);
                    if(!lib.config.all.characters.includes(pack.name)) lib.config.all.characters.push(pack.name);
                } else if(type === "card") {
                    if(!lib.config.all.cards.includes(pack.name)) lib.config.all.cards.push(pack.name);
                    const cardPackInfo = packInfo.cardPackInfo;
                    if(cardPackInfo) {
                        extLib.createMenu.setpackageCard(lib.translate[pack.name + "_card_config"], cardPackInfo);
                    }
                }
                return pack;
            });
        }
        result.bool = true;
        result.pack = pack;
        return result;
    };
    /**添加本扩展的技能语音及阵亡台词*/
    async yzlhAddOriginalVoices(){
        const voices = extLib.yzlhAllSkinVoices;
        if(!voices || typeof voices !== 'object' || Object.keys(voices).length === 0) return;
        for(const key in voices) {
            if(!lib.translate.hasOwnProperty(key)) {
                lib.translate[key] = voices[key];
            }
        }
        return voices;
    };
    /**
     * @description 将函数转换为标准化的字符串表示。
     * @description 该函数会移除函数体中的所有单行注释、多行注释以及多余的空白字符（包括换行符和空格），
     *              通常用于比较两个函数的逻辑结构是否一致，忽略格式和注释差异。
     * @param {Function} func - 需要转换的函数对象
     * @returns {string} 标准化后的函数字符串。如果输入无效，返回空字符串 ""
     */
    expandFunction(func){
        return extFunction.expandFunction(func);
    };
    /**
     * 未加载技能之前，展开本扩展的技能对象，获得技能列表！
     * @param {Object.<string, extSkill>} obj 
     * @param {boolean} hasSubSkill
     */
    expandMyextLibSkills(obj, hasSubSkill = false){
        const skillnames = new Set();
        if(typeof obj !=='object') return [...skillnames];
        for(const skill in obj) {
            if(!obj.hasOwnProperty(skill)) continue;
            skillnames.add(skill);
            const groupSkills = [];
            const group = obj[skill].group;
            if(group) {
                if(typeof group === 'string') {
                    groupSkills.push(group);
                } else if(Array.isArray(group) && group.length > 0) {
                    const strs = group.filter(item => typeof item === 'string');
                    groupSkills.push(...strs);
                }
            }
            groupSkills.forEach(item => skillnames.add(item));
            if(hasSubSkill) {
                const subSkill = obj[skill].subSkill;
                if(!subSkill || typeof subSkill !== 'object') continue;
                for(const sub in subSkill) {
                    if(!subSkill.hasOwnProperty(sub)) continue;
                    const thisSubSkill = subSkill[sub];
                    if(!thisSubSkill || typeof thisSubSkill !== 'object') continue;
                    const subSubName = skill + "_" + sub;
                    skillnames.add(subSubName);
                }
            }
        }
        return [...skillnames];
    };
    /**
     * 未加载武将及卡牌之前，展开本扩展的武将或卡牌 技能列表
     * @param {Object} CharacterOrCard  -卡牌或武将对象！
     * @returns {string[]}
     */
    expandMyextLibCharacterOrCardSkills(CharacterOrCard){
        const getSkills = new Set();
        if(!CharacterOrCard || typeof CharacterOrCard !== 'object') return [...getSkills];
        for(const name in CharacterOrCard) {
            if(!CharacterOrCard.hasOwnProperty(name)) continue;
            const info = CharacterOrCard[name];
            if(!info || typeof info !== 'object') continue;
            const skills = info.skills;
            if(skills && Array.isArray(skills)) {
                skills.forEach(item => {
                    if(typeof item === 'string') {
                        getSkills.add(item);
                    }
                });
            }
            const basicSkills = info.basicSkills;
            if(basicSkills && Array.isArray(basicSkills)) {
                basicSkills.forEach(item => {
                    if(typeof item === 'string') {
                        getSkills.add(item);
                    }
                });
            }
            const otherSkills = info.otherSkills;
            if(otherSkills && Array.isArray(otherSkills)) {
                otherSkills.forEach(item => {
                    if(typeof item === 'string') {
                        getSkills.add(item);
                    }
                });
            }
        }
        return [...getSkills];
    };
    /**
     * 你添加音乐直接在end添加就行
     * 放在扩展根目录extension\银竹离火\audio\backgroundMusic
     * @returns {Object.<string,string>}
     */
    yzlhbackgroundMusic(){
        const start = ["随机播放","默认音乐"];
        const end = ["不凡", "凡人不凡", "归潮", "归期", "旅人","三国杀","九张机","暮色回响","雨后天晴"];
        const musicSet = start.concat(end);
        const item = {};
        for (let i = 0; i < musicSet.length; i++) {
            const str = i.toString();
            item[str] = musicSet[i];
        }
        return item;
    };
    /**背景音乐设置 */
    TAFset_Background_Musics(){
        const item = extGame.yzlhbackgroundMusic();
        if(!item || Object.keys(item).length <= 2) return;
        const itemNames = Object.values(item);
        const musics = itemNames.slice(2);
        let temp = game.getExtensionConfig("银竹离火", "TAFset_Background_Musics");
        const getMusic = () => {
            let music;
            if (temp == '0') {
                if (_status.TAFBackground_music) musics.remove(_status.TAFBackground_music);
                music = extFunction.randomGet(musics);
                _status.TAFBackground_music = music;
            } else if (temp != '1') {
                music = item[temp];
            }
            return music;
        };
        const music = getMusic();
        if(music && typeof music == 'string') {
            ui.backgroundMusic.src = lib.assetURL + 'extension/银竹离火/audio/backgroundMusic/' + music + '.mp3';
            ui.backgroundMusic.addEventListener('ended', game.TAFset_Background_Musics);
        } else {
            game.playBackgroundMusic();
            ui.backgroundMusic.addEventListener('ended', game.playBackgroundMusic);
        }
    };
    /**
     * 你添加背景图直接在end添加就行
     * 放在扩展根目录extension\银竹离火\image\background
     * @returns {Object.<string,string>}
     */
    yzlhbackgroundPicture(){
        const start = ["自动切换","默认背景"];
        const end = [
            "隐忍天弓", "鼎足三分", "星河皓月", "惊世银竹", "期期离火",
            "欲雨临泽", "惊鸿玉蝶", "神话再临", "群友专属", "六合归元", 
            "爆料武将", "异构Boss", "测试专属",
        ];
        const musicSet = start.concat(end);
        const item = {};
        for (let i = 0; i < musicSet.length; i++) {
            const str = i.toString();
            item[str] = musicSet[i];
        }
        return item;
    };
    /**背景图片设置 */
    TAFset_Background_Pictures(){
        const item = extGame.yzlhbackgroundPicture();
        if(!item || Object.keys(item).length <= 2) return;
        const itemNames = Object.values(item);
        const pictures = itemNames.slice(2);
        let temp = game.getExtensionConfig("银竹离火", "TAFset_Background_Pictures");
        let picture = item[temp];
        if (temp == '0') {
            if (_status.TAFBackground_img) pictures.remove(_status.TAFBackground_img);
            picture = extFunction.randomGet(pictures);
            game.broadcastAll(function(picture) {
                ui.background.setBackgroundImage("extension/银竹离火/image/background/" + picture + ".png");
            },picture);
            _status.TAFBackground_img = picture;
        } else if (temp == '1') {
            let original = lib.config.image_background;
            if(!original || typeof original !== 'string') original  = 'ol_bg';
            game.broadcastAll(function(original) {
                ui.background.setBackgroundImage("image/background/" + original + ".jpg");
            },original);
        } else {
            game.broadcastAll(function(picture) {
                ui.background.setBackgroundImage("extension/银竹离火/image/background/" + picture + ".png");
            },picture);
        }
        if (temp !== '0') {
            if (_status.TAFset_Background_Pictures_timeout) {
                clearTimeout(_status.TAFset_Background_Pictures_timeout);
            };
        } else if (temp === '0') {
            const autotime = game.getExtensionConfig("银竹离火", "TAFset_Background_Pictures_auto");
            const Timeout = autotime ? parseInt(autotime) : 30000;
            const Timeout2 = _status.TAFset_Background_Pictures_timeout2;
            if (_status.TAFset_Background_Pictures_timeout && Timeout2 && Timeout2 != Timeout) {
                clearTimeout(_status.TAFset_Background_Pictures_timeout);
            };
            _status.TAFset_Background_Pictures_timeout = setTimeout(function () {
                game.TAFset_Background_Pictures();
            }, Timeout);
            _status.TAFset_Background_Pictures_timeout2 = Timeout;
        }
    };
    /**
     * 扩展配置项折叠
     */
    yzlhConfig_onclick(target){
        const innerHTML = get.plainText(target.innerHTML);
        const goon = innerHTML.endsWith('(点击折叠)'), config = `ThunderAndFire_config_${innerHTML.slice(0, -6)}}`;
        target.innerHTML = `<font color='#EE9A00'>${target.textContent.slice(0, -6)}${goon ? '(点击展开)' : '(点击折叠)'}</font>`;
        if (goon) {
            _status[config] ??= [];
            let item = target.nextSibling;
            while (item && ['(点击折叠)', '(点击展开)', '更多', '隐藏此模式', '删除此扩展',].every(i => !item.innerHTML.includes(i))) {
                item.hide();
                _status[config].add(item);
                item = item.nextSibling;
            }
        } else {
            for (const item of _status[config]) item.show();
            delete _status[config];
        }
    };
    /**
     * 使 DOM 元素支持自定义拖拽功能
     * @description 为指定的 DOM 元素添加拖拽交互能力，支持鼠标和触摸事件，
     *              并可通过 localStorage 持久化保存元素位置，下次加载时自动恢复
     * @param {HTMLElement} element - 需要添加拖拽功能的 DOM 元素
     * @param {Object} [defaultPosition={}] - 默认位置配置对象，支持 left/right/top/bottom 属性
     * @param {string} [storageKey='TAF_ruleSkills_position'] - localStorage 存储键名，用于保存位置信息
     * @returns {void}
     * 
     * @example
     * // 为元素添加拖拽功能，使用默认存储键
     * setGame.makeDiyDraggable(document.getElementById('myElement'));
     * 
     * @example
     * // 为元素添加拖拽功能，指定默认位置和自定义存储键
     * setGame.makeDiyDraggable(
     *     document.getElementById('myElement'),
     *     { left: 100, top: 50 },
     *     'custom_position_key'
     * );
     * 
     * @note 定位方式说明：
     * 1. 水平定位：优先使用 left，若未设置则使用 right
     * 2. 垂直定位：优先使用 top，若未设置则使用 bottom
     * 3. 拖拽时会保持初始使用的定位方式（left/right, top/bottom）
     * 
     * @note 事件支持：
     * 1. 鼠标事件：mousedown、mousemove、mouseup（仅左键触发）
     * 2. 触摸事件：touchstart、touchmove、touchend（仅单指触摸）
     * 3. 拖拽时元素 zIndex 提升至 1000，结束后恢复
     * 
     * @note 注意事项：
     * 1. 元素会自动设置 position: absolute、cursor: move、userSelect: none
     * 2. 位置信息保存为相对于视口的像素值
     * 3. 触摸事件会阻止默认行为以防止页面滚动
     * 4. 多指触摸不会触发拖拽
     * 5. 存储键名应唯一，避免不同元素位置数据冲突
     */
    makeDiyDraggable(element, defaultPosition = {}, storageKey = 'TAF_ruleSkills_position') {
        element.style.position = 'absolute';
        element.style.cursor = 'move';
        element.style.userSelect = 'none';
        element.style.pointerEvents = 'auto';

        const setAxis = (pos, main, cross, clearOpposite) => {
            if (pos.hasOwnProperty(main)) {
                element.style[main] = pos[main] + 'px';
                if (clearOpposite) element.style[cross] = 'auto';
            } else if (pos.hasOwnProperty(cross)) {
                element.style[cross] = pos[cross] + 'px';
                if (clearOpposite) element.style[main] = 'auto';
            }
        };

        const savedPosition = localStorage.getItem(storageKey);
        if (savedPosition) {
            const pos = JSON.parse(savedPosition);
            setAxis(pos, 'left', 'right', true);
            setAxis(pos, 'top', 'bottom', true);
        } else {
            setAxis(defaultPosition, 'left', 'right', false);
            setAxis(defaultPosition, 'top', 'bottom', false);
        }

        const getZoom = () => {
            const z = (typeof get !== 'undefined' && get && typeof get.menuZoom === 'function') ? get.menuZoom() : 1;
            return z > 0 ? z : 1;
        };

        let isDragging = false;
        let startX, startY;
        let startLeft, startTop, startRight, startBottom;
        let useLeftDrag, useTopDrag;

        const startDrag = (clientX, clientY) => {
            isDragging = true;
            startX = clientX;
            startY = clientY;
            const computedStyle = window.getComputedStyle(element);
            useLeftDrag = computedStyle.left !== 'auto';
            useTopDrag = computedStyle.top !== 'auto';
            if (useLeftDrag) {
                startLeft = parseInt(computedStyle.left) || 0;
            } else {
                startRight = parseInt(computedStyle.right) || 0;
            }
            if (useTopDrag) {
                startTop = parseInt(computedStyle.top) || 0;
            } else {
                startBottom = parseInt(computedStyle.bottom) || 0;
            }
            element.style.zIndex = '1000';
        };

        const handleMove = (clientX, clientY) => {
            if (!isDragging) return;
            const zoom = getZoom();
            const deltaX = (clientX - startX) / zoom;
            const deltaY = (clientY - startY) / zoom;
            if (useLeftDrag) {
                element.style.left = (startLeft + deltaX) + 'px';
            } else {
                element.style.right = (startRight - deltaX) + 'px';
            }
            if (useTopDrag) {
                element.style.top = (startTop + deltaY) + 'px';
            } else {
                element.style.bottom = (startBottom - deltaY) + 'px';
            }
        };

        const handleEnd = () => {
            if (!isDragging) return;
            isDragging = false;
            element.style.zIndex = '';
            const offsetParent = element.offsetParent || element.parentElement;
            const pw = offsetParent ? offsetParent.clientWidth : 0;
            const ph = offsetParent ? offsetParent.clientHeight : 0;
            const saveData = {};
            if (useLeftDrag) {
                saveData.left = element.offsetLeft;
            } else {
                saveData.right = pw - element.offsetLeft - element.offsetWidth;
            }
            if (useTopDrag) {
                saveData.top = element.offsetTop;
            } else {
                saveData.bottom = ph - element.offsetTop - element.offsetHeight;
            }
            localStorage.setItem(storageKey, JSON.stringify(saveData));
        };

        element.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;
            startDrag(e.clientX, e.clientY);
            e.preventDefault();
        });
        document.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
        document.addEventListener('mouseup', handleEnd);

        element.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) return;
            e.preventDefault();
            e.stopPropagation();
            startDrag(e.touches[0].clientX, e.touches[0].clientY);
        });
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) return;
            if (isDragging) e.preventDefault();
            handleMove(e.touches[0].clientX, e.touches[0].clientY);
        });
        document.addEventListener('touchend', handleEnd);
    };
    /**更新UI按钮，避免重复添加*/
    yzlhKeepUIControls(){
        game.broadcastAll((ui)=>{
            const seenKeys = new Set();
            const keepControls = [];
            for(let i = 0; i < ui.controls.length; i++) {
                const control = ui.controls[i];
                const key = control ? (control.className + '|' + (control.textContent || '').trim()) : ('null_' + i);
                if(seenKeys.has(key)) {
                    if(control && control.parentNode) {
                        control.parentNode.removeChild(control);
                    }
                } else {
                    seenKeys.add(key);
                    keepControls.push(control);
                }
            }
            ui.controls.length = 0;
            ui.controls.push(...keepControls);
            ui.update();
        },ui);
    };
    async yzlhUpdateVirtualCardBegin(){
        /**@type {GameEvent} */
        const event = _status.event;
        if(!event || get.itemtype(event) !== "event") return undefined;
        /**@type {Player} */
        const player = event.player;
        if(!player || get.itemtype(player) !== "player") return undefined;
        const skill = event.skill;
        if(!skill || typeof skill !== 'string' || !lib.skill[skill]) return player;
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null).concat(lib.skill.global));
        if(!allSkills || !Array.isArray(allSkills) || allSkills.length === 0) return player;
        if(!allSkills.includes(skill)) return player;
        const info = get.info(skill);
        if(!('ui' in info) || typeof info.ui !== 'object' || info.ui === null) return player;
        /**@type {Function | undefined} */
        const control = info.ui.controlBegin;
        game.broadcastAll(async (args, extLib, extFunction, extGame, lib, game, ui, get, ai, _status) => {
            const controlFn = args[0];
            if (controlFn && typeof controlFn === "function") {
                await controlFn(args[1], args[2], args[3]);
            } else {
                for(const skill of args[4]) {
                    const info = get.info(skill);
                    if(!('ui' in info) || typeof info.ui !== 'object' || info.ui === null) continue;
                    if(!info.ui.controlEnd || typeof info.ui.controlEnd !== 'function') continue;
                    await info.ui.controlEnd(args[1], args[2], skill);
                }
            }
            extGame.yzlhKeepUIControls();
        }, [control, event, player, skill, allSkills], extLib, extFunction, extGame, lib, game, ui, get, ai, _status);
        return player;
    };
    async yzlhUpdateVirtualCardEnd(){
        /**@type {GameEvent} */
        const event = _status.event;
        if(!event || get.itemtype(event) !== "event") return undefined;
        /**@type {Player} */
        const player = event.player;
        if(!player || get.itemtype(player) !== "player") return undefined;
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null).concat(lib.skill.global));
        if(!allSkills || !Array.isArray(allSkills) || allSkills.length === 0) return player;
        const goon = allSkills.some((skill) => {
            const info = get.info(skill);
            if(!('ui' in info) || typeof info.ui !== 'object' || info.ui === null) return false;
            const control = info.ui.controlEnd;
            return typeof control === 'function';
        });
        if(!goon) return player;
        const getBool = ()=>{
            const skill = event.skill;
            if(!skill || typeof skill !== 'string' || !lib.skill[skill]) return false;
            return allSkills.includes(skill);
        };
        const bool = getBool();
        game.broadcastAll(async (args, extLib, extFunction, extGame, lib, game, ui, get, ai, _status) => {
            const clearFunc = async () => {
                for(const skill of args[3]) {
                    const info = get.info(skill);
                    if(!('ui' in info) || typeof info.ui !== 'object' || info.ui === null) continue;
                    if(!info.ui.controlEnd || typeof info.ui.controlEnd !== 'function') continue;
                    await info.ui.controlEnd(args[1], args[2], skill);
                }
            };
            const boolFn = args[0];
            if(!boolFn) {
                await clearFunc();
            } else {
                for(let i = 0; i < ui.controls.length; i++) {
                    const control = ui.controls[i];
                    const originallastChild = control?.lastChild;
                    if(originallastChild) {
                        const originalOnClick = originallastChild.onclick;
                        originallastChild.onclick = async function (...args) {
                            await clearFunc();
                            if (typeof originalOnClick === 'function') {
                                originalOnClick.apply(this, args);
                            }
                        };
                    }
                }
            }
            extGame.yzlhKeepUIControls();
        }, [bool, event, player, allSkills], extLib, extFunction, extGame, lib, game, ui, get, ai, _status);
        return player;
    };
    /**
     * 检查谋个技能是否是技能
     * @param {string} skill 
     * @example
     */
    checkisSkill(skill) {
        if(!skill || typeof skill !== 'string') return false;
        return skill in lib.skill && typeof lib.skill[skill] === 'object' && lib.skill[skill] !== null;
    };
    get skillRegex_number() {
        return  /(\d+|[一-十百千万亿]|X|x|Y|y|V|v|L|l|C|c|D|d|M|m|I|i)/;
    };
    get skillRegex_viewAs() {
        return  /视为使用/;
    };
    get skillRegex_return_string() {
        return  ["zeroplayer", "zerotarget", "zeroplayertarget"].map(s => new RegExp('return["\'`]' + s + '["\'`]'));
    };
    get skillRegex_return_array() {
        return  /return\[[^\]]+\]/;
    };
    get skillRegex_return_any() {
        return  /return(?!true\b|false\b)[+\-\da-zA-Z_]/;
    };
    /**
     * 检查谋个技能是否含有特定标签或者是否属于特定分类
     * @description 检查的技能若没有翻译，则寻找其源技能；若源技能没有翻译则直接返回false；必须有设定好翻译的技能。其他技能不在考虑范围。
     * @param {string} skill 
     * @param {string | null | undefined | boolean} type 
     * @param {Player} player 
     * @example 
     * game.checkSkillHasType('miaoxian', 'viewAs')
     * game.checkSkillHasType('yiji', 'effect')
     * game.checkSkillHasType('clanxumin', '宗族技')
     */
    checkSkillHasType(skill, type = true, player) {
        if(!extGame.checkisSkill(skill)) return false;
        const originalSkill = skill;
        const hasPlayer = player && get.itemtype(player) === 'player';
        const originalname = get.translation(skill,"skill");
        const originalinfo = hasPlayer ? get.skillInfoTranslation(skill, player) : lib.translate[skill + "_info"];
        const nameInvalid = !originalname || typeof originalname !== 'string' || originalname.length === 0;
        const infoInvalid = !originalinfo || typeof originalinfo !== 'string' || originalinfo.length === 0;
        if(nameInvalid) skill = get.sourceSkillFor(skill);
        if(infoInvalid) skill = get.sourceSkillFor(skill);
        if(!extGame.checkisSkill(skill)) return false;
        const translated = !nameInvalid && !infoInvalid;
        /**@type {string[]} */
        let getExpandSkills = null;
        let name, info;
        if(!translated) {
            getExpandSkills = game.expandSkills([skill]);
            if(!getExpandSkills || getExpandSkills.length === 0 || !getExpandSkills.includes(originalSkill)) return false;
            name = get.translation(skill,"skill");
            info = hasPlayer ? get.skillInfoTranslation(skill, player) : lib.translate[skill + "_info"];
            if(!name || typeof name !== 'string' || name.length === 0) return false;
            if(!info || typeof info !== 'string' || info.length === 0) return false;
        } else {
            name = originalname;
            info = originalinfo;
        }
        if(!type || typeof type !== 'string') type = 'all';
        switch(type) {
            case 'all':
                return true;
            case 'locked':
            case '锁定技':
                return get.is.locked(skill, player) === true;
            case 'unlocked':
            case '非锁定技':
                return get.is.locked(skill, player) === false;
            case 'type': //是否含有标签
            case '标签':
                return get.skillCategoriesOf(skill, player).length > 0;
            case 'zhuanhuanji': 
            case '转换技': 
                return (getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => get.is.zhuanhuanji(s, player));
            case 'unzhuanhuanji': 
            case '非转换技':
                return !(getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => get.is.zhuanhuanji(s, player));
            case 'sznLingyuSkill': 
            case '领域技':
                return (getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => {
                    return get.skillCategoriesOf(s, player).includes('领域技') || extGame.checkIsSznLingyuSkill(s, player);
                });
            case 'unsznLingyuSkill': 
            case '非领域技':
                return !(getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => {
                    return get.skillCategoriesOf(s, player).includes('领域技') || extGame.checkIsSznLingyuSkill(s, player);
                });
            case 'number': //技能翻译含有数字或单个字母大小写，比如X  或x  Y或y
            case '数字':
                return this.skillRegex_number.test(info);
            case 'viewAs': //转化类技能，视为技？比如可将一张谋些牌当作某张牌使用或打出
            case '转化类':
            case '视为类':
            case '转化技': 
            case '视为技':
                return (getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => {
                    const skillInfo = get.info(s);
                    if(skillInfo.viewAs) return true;
                    if(skillInfo.chooseButton) {
                        const backup = skillInfo.chooseButton.backup;
                        if(backup && typeof backup === 'function') {
                            const funcToCheck = extGame.expandFunction(backup);
                            if(funcToCheck.includes(',viewAs:') || funcToCheck.includes(',viewAs(')) return true;
                        }
                    }
                    const sourceSkill = get.sourceSkillFor(s);
                    const srcInfo = hasPlayer ? get.skillInfoTranslation(sourceSkill, player) : lib.translate[sourceSkill + "_info"];
                    if(srcInfo && typeof srcInfo === 'string' && srcInfo.length > 0) {
                        if(this.skillRegex_viewAs.test(srcInfo)) return true;
                    }
                    return false;
                });
            case 'effect': //有ai收益函数的技能
            case '收益':
                return (getExpandSkills || (getExpandSkills = game.expandSkills([skill]))).some(s => {
                    const skillInfo = get.info(s);
                    if(!skillInfo.ai) return false;
                    const effect1 = skillInfo?.ai?.effect?.player;
                    const effect2 = skillInfo?.ai?.effect?.player_use;
                    const effect3 = skillInfo?.ai?.effect?.target;
                    const effect4 = skillInfo?.ai?.effect?.target_use;
                    const list = [effect1, effect2, effect3, effect4];
                    return list.some(effect => {
                        if(effect && typeof effect === 'function') {
                            const funcToCheck = extGame.expandFunction(effect);
                            const hasReturnString = this.skillRegex_return_string.some(re => re.test(funcToCheck));
                            const hasReturnArray = this.skillRegex_return_array.test(funcToCheck);
                            const hasReturnAny = this.skillRegex_return_any.test(funcToCheck);
                            if (hasReturnString || hasReturnArray || hasReturnAny) return true;
                        }
                        return false;
                    });
                });
            default:
                const Categories = get.skillCategoriesOf(skill, player);
                if(Categories.includes(type)) return true;
                const skillInfo = get.info(skill);
                const skilltype = skillInfo[type];
                if(skilltype) {
                    if(typeof skilltype === 'boolean' && skilltype === true) return true;
                    if(typeof skilltype === 'function') {
                        const typeResult = skilltype(skill, player);
                        if(typeResult && typeof typeResult === 'boolean' && typeResult === true) return true;
                    }
                }
                return false;
        }
    };
    get yzlhSkillBlackList() {
        const blackList = ['你死亡','跳过','领域','摸至'];
        const str = '武将牌';
        const list = ['更改','改为','替换','更换','变成','换成','改成','变更','转换','切换'];
        for(const item of list) {
            const strs1 = item + str, strs2 = str + item;
            blackList.push(strs1, strs2);
        }
        return blackList;
    };
    get yzlhSkillBanList() {
        const banlist1 = [
            "主公技","限定技","觉醒技",'隐匿技','势力技',
            "使命技","阵法技","主将技","副将技","君主技",
            "Charlotte","变身技","威主技"
        ];
        const banlist2 = ["绝恒技","将灵技","势力转换技"];
        return banlist1.concat(banlist2);
    };
    /**
     * @param {string} text - 需要检查的文本
     * @param {string | Card | VCard |Player} skill 
     * @param {Player} [player] - 目标视角
     * @param {boolean} [checkSkillTips = true] - 是否检查技能描述中的所有悬浮提示。
     * @param {string} translate - 描述文本
     */
    #yzlhTranslationHas(text, skill, player = get.player(), checkSkillTips, translate) {
        if(translate.includes(text)) return true;
        const oltranslate = get.plainText(translate);
        if(oltranslate.includes(text)) return true;
        if(checkSkillTips) {
            const poptips = extSkillTips.getPoptipIds(skill, player);
            if(!poptips.length) return false;
            const checkEd = new Set();
            const checkPoptips = (id) => {
                if(checkEd.has(id)) return false;
                checkEd.add(id);
                const tip1 = extSkillTips.getInfo(id);
                const tip2 = lib.poptip.getInfo(id);
                const list = [...new Set([tip1, tip2])];
                const ollist = [...new Set([get.plainText(tip1), get.plainText(tip2)])];
                if(list.concat(ollist).some(tip => tip.includes(text))) return true;
                const poptips2 = extSkillTips.getPoptipIds(id, player);
                if(!poptips2.length) return false;
                return poptips2.some(item => checkPoptips(item));
            };
            return poptips.some(id => checkPoptips(id));
        }
        return false;
    };
    /**
     * 检查技能描述是否包含指定文本。
     * @param {string} text - 需要检查的文本
     * @param {string} skill - 技能id
     * @param {Player} [player] - 目标视角
     * @param {boolean} [checkSkillTips = true] - 是否检查技能描述中的所有悬浮提示。
     * @example
     * game.checkSkillInfoTranslationHas('你死亡了','songwei2')
     * game.checkSkillInfoTranslationHas('前置条件：伤害来源', 'TAF_hulao_xiuluo')
     */
    checkSkillInfoTranslationHas(text, skill, player = get.player(), checkSkillTips = true) {
        if(!extGame.checkisSkill(skill)) return false;
        const sourceSkill = get.sourceSkillFor(skill);
        /**@type {string[]} */
        const expandSkills = game.expandSkills([sourceSkill]);
        let translate = get.skillInfoTranslation(skill, player, false);
        if((typeof translate !== 'string' || !translate.length) && sourceSkill !== skill && expandSkills.includes(skill) ) {
            translate = get.skillInfoTranslation(sourceSkill, player, false);
        }
        return this.#yzlhTranslationHas(text, skill, player, checkSkillTips, translate);
    };
    #yzlhFilterSkills = /* @__PURE__ */ new Map();//缓存检查过的技能筛选结果
    /**
     * 银竹离火技能筛选规则
     * @param {string} skill - 技能id
     * @param {Player} [player] - 目标视角
     * @example 
     * game.yzlhFilterSkills('eu_jiquan')
     * game.yzlhFilterSkills('songwei2')
     * game.yzlhFilterSkills('TAF_boss_xuangong')
     * game.yzlhFilterSkills('TAFyuhuo', game.me)
     * game.#yzlhFilterSkills
     */
    yzlhFilterSkills(skill, player = get.player()){
        const hasPlayer = get.itemtype(player) === 'player';
        const getID = (hasPlayer && typeof player.playerid === 'string') ? player.playerid : `yzlhFilterSkills`;
        let cache = this.#yzlhFilterSkills.get(getID);
        if(!cache){
            cache = { pass: new Set(), fail: new Set() };
            this.#yzlhFilterSkills.set(getID, cache);
        }
        if(cache.pass.has(skill)){
            if(!hasPlayer) return true;
            const allSkills = game.expandSkills(player.getSkills(null,null,false));
            if(allSkills.includes(skill)){
                cache.pass.delete(skill);
                cache.fail.add(skill);
                return false;
            }
            return true;
        }
        if(!hasPlayer && cache.fail.has(skill)) return false;
        const bool = (() => {
            if(!extGame.checkisSkill(skill)) return false;
            const sourceSkill = get.sourceSkillFor(skill);
            /**@type {string[]} */
            const expandSkills = game.expandSkills([sourceSkill]);
            /**@type {string[]} */
            let checkSkills = game.expandSkills([skill]);
            let translate = get.skillInfoTranslation(skill, player, false);
            if((typeof translate !== 'string' || !translate.length) && sourceSkill !== skill && expandSkills.includes(skill)){
                translate = get.skillInfoTranslation(sourceSkill, player, false);
                checkSkills = expandSkills;
            }
            if(typeof translate !== 'string' || !translate.length) return false;
            if(extGame.yzlhSkillBlackList.some(str => this.#yzlhTranslationHas(str, skill, player, true, translate))) return false;
            if(extGame.yzlhSkillBanList.some(str => checkSkills.some(s => get.skillCategoriesOf(s, player).includes(str)))) return false;
            if(!hasPlayer) return true;
            const allSkills = game.expandSkills(player.getSkills(null,null,false));
            const allSkillsSet = new Set(allSkills);
            let hasTaggedSkill = false;
            for(const s2 of allSkills){
                if(this.#yzlhHasSkillTag(s2)){
                    hasTaggedSkill = true;
                    break;
                }
            }
            if(checkSkills.some(s => {
                if(extGame.checkIsDiyTagSkill(s)) return true;
                if(extGame.checkIsSznLingyuSkill(s, player)) return true;
                if(allSkillsSet.has(s)) return true;
                if(hasTaggedSkill && this.#yzlhHasSkillTag(s)) return true;
                return false;
            })) return false;
            return true;
        })();
        if(bool){
            cache.fail.delete(skill);
            cache.pass.add(skill);
        } else {
            cache.pass.delete(skill);
            cache.fail.add(skill);
        }
        return bool;
    };
    #yzlhHasSkillTag(skill) {
        if(!extGame.checkisSkill(skill)) return false;
        const info = get.info(skill);
        return 'ai' in info && typeof info['ai'] === 'object' && ('noh' in info['ai'] || 'nogain' in info['ai']);
    };
    #yzlhCharacterSkills = /* @__PURE__ */ new Map();//缓存所有武将的所有相关技能
    /**
     * 获取指定武将ID的武将牌上的所有相关技能
     * @param {string} name 
     * @param {boolean} [checkSkillTips] 默认true，是否包含检查悬浮提示
     * @returns {string []}
     * @example
     * game.getYzlhCharacterSkills('TAF_boss_shenlvbu2');
     * game.getYzlhCharacterSkills('TAF_boss_yangjian');
     */
    getYzlhCharacterSkills(name, player = get.player(), checkSkillTips = true) {
        if(!name || typeof name !== 'string') return [];
        if(this.#yzlhCharacterSkills.has(name)) return [...this.#yzlhCharacterSkills.get(name)];
        const info = get.character(name) || {};
        const skills = info.skills || [];
        const getSkills = new Set();
        const addSkill = (skill) => {
            if(getSkills.has(skill)) return false;
            if(!extGame.checkisSkill(skill)) return false;
            const translate = get.skillInfoTranslation(skill, player, false);
            if(typeof translate !== 'string' || !translate.length) return false;
            getSkills.add(skill);
            const derivation = get.info(skill)?.derivation;
            if(typeof derivation === 'string') {
                addSkill(derivation)
            } else if(Array.isArray(derivation) && derivation.length) {
                for(const s of derivation) addSkill(s);
            }
            return true;
        };
        const checkEd = new Set();
        const addSkill2 = (skill) => {
            const popTipSkills = extSkillTips.getPoptipIds(skill, player);
            for(const id of popTipSkills) {
                if(checkEd.has(id)) continue;
                checkEd.add(id);
                addSkill(id);
                addSkill2(id);
            }
        };
        for(const skill of skills) {
            if(!addSkill(skill)) continue;
            if(!checkSkillTips) continue;
            addSkill2(skill);
        }
        this.#yzlhCharacterSkills.set(name, [...getSkills]);
        return [...getSkills];
    };
    #yzlhAllCharacterSkills = /* @__PURE__ */ new Set();//缓存全扩武将牌上的相关技能
    /**
     * 获取全扩武将牌上的相关技能
     * @param {Player} [player] 
     * @returns {string[]}
     * @param {boolean} [checkSkillTips] 默认true，是否包含检查悬浮提示
     * @example
     * game.getYzlhStockSkills();//
     * game.getYzlhStockSkills(false).filter(i => game.yzlhFilterSkills(i, false))
     */
    getYzlhStockSkills(player = get.player(), checkSkillTips = true){
        const getSkills = new Set();
        if(this.#yzlhAllCharacterSkills.size) return [...this.#yzlhAllCharacterSkills];
        let characters = _status[`yzlhAllCharacters`]
        if(!characters || Array.isArray(characters) || !characters.length) {
            characters = Object.keys(lib.character);
        }
        for(const name of characters) {
            const skills = extGame.getYzlhCharacterSkills(name, player, checkSkillTips);
            for(const skill of skills) getSkills.add(skill);
        }
        return [...getSkills];
    };
    /**
     * 判断是否是势力转换技
     * @param {string} skill 
     * @param {Player} player 
     */
    checkisChangeGroupSkill(skill, player){
        if(!extGame.checkisSkill(skill)) return false;
        const info = get.info(skill);
        const changeGroup = info.changeGroup;
        if (!changeGroup || !Array.isArray(changeGroup)) return false;
        const list = [... new Set(changeGroup)];
        if(list.length < 2) return false;
        return list.every(group => typeof group === 'string' && group.length > 0);
    };
    /**
     * 为武将添加势力转换技
     * @param {Player} player 
     * @param {string} skill 
     */
    async changeGroupSkill(player, skill) {
        let result = [];
        if(!extGame.checkisChangeGroupSkill(skill, player)) return result;
        if(!('changeGroupSkill' in player.storage)) player.storage.changeGroupSkill = {};
        if(!player.storage.changeGroupSkill[skill]) player.storage.changeGroupSkill[skill] = [];
        const info = get.info(skill);
        /**@type {string[]} */
        const changeGroup = info.changeGroup;
        game.broadcastAll(async function(player, skill, changeGroup) {
            const first = changeGroup[0];
            if (game.phaseNumber > 0 || game.roundNumber > 0) {//中途加入本技能
                player.logSkill(skill);
                const group = player.group;
                if(group !== first) await player.changeGroup(first);
                await player.draw();
            } else {
                const skillName1 = skill + '_changeGroup';
                if (!lib.skill[skillName1]) lib.skill[skillName1] = {};
                lib.skill[skillName1] = {
                    trigger: { player:["enterGame"], global:["phaseBefore"] },
                    firstDo: true,
                    superCharlotte: true,
                    charlotte: true,
                    silent: true,
                    priority: Infinity,
                    direct: true,
                    filter:function (event, player) {
                        if (!player.hasSkill(skill)) return false;
                        return (event.name !== 'phase' || game.phaseNumber === 0);
                    },
                    async content(event, trigger, player) {
                        player.logSkill(skill);
                        const group = player.group;
                        if(group !== first) await player.changeGroup(first);
                        await player.draw();
                        await player.removeSkill(event.name);
                    },
                };
                await player.addSkill(skillName1);
                player.storage.changeGroupSkill[skill].push(skillName1);
            }
            const skillName2 = skill + '_dieGroup';
            if (!lib.skill[skillName2]) lib.skill[skillName2] = {};
            lib.skill[skillName2] = {
                trigger: { player:["die"] },
                firstDo: true,
                superCharlotte: true,
                charlotte: true,
                silent: true,
                priority: Infinity,
                forceDie: true,
                direct: true,
                async content(event, trigger, player) {
                    player.chat('尘归尘，土归土，人归人，天归天。');
                    const group = player.group;
                    if(group !== first) await player.changeGroup(first);
                    const sameGroups = game.players.filter(p => p.group === group && p.isIn() && p !== player);
                    if(sameGroups.length > 0) {
                        const prompt = extFunction.setColor(`〖${get.skillTranslation(skill, player)}〗:是否令场上相同势力的角色各摸一张牌？`);
                        const result = await player.chooseBool(prompt).set('ai', () => {
                            const firends = sameGroups.filter(p => get.attitude(player, p) >= 2);
                            const enemys = sameGroups.filter(p => get.attitude(player, p) < 2);
                            return firends.length >= enemys.length;
                        }).forResult();
                        if(result.bool) {
                            player.logSkill(skill,sameGroups,'fire');
                            sameGroups.forEach(p => p.draw());
                        }
                    }
                    await player.removeSkill(event.name);
                },
            };
            await player.addSkill(skillName2);
            player.storage.changeGroupSkill[skill].push(skillName2);
        }, player, skill, changeGroup);
        return player.storage.changeGroupSkill[skill];
    };
    /**
     * 为武将添加势力转换技
     * @param {Player} player 
     * @param {string} skill 
     */
    async removeGroupSkill(player, skill) {
        let result = [];
        if(!extGame.checkisChangeGroupSkill(skill, player)) return result;
        game.broadcastAll(async function(player, skill, result) {
            const skills = [skill + '_changeGroup', skill + '_dieGroup'];
            for (const skill of skills) {
                if (player.hasSkill(skill,null,null,false)) {
                    await player.removeSkill(skill);
                    result.push(skill);
                }
            }
            if(player.storage.changeGroupSkill) {
                delete player.storage.changeGroupSkill[skill];
            }
            if(player.storage.changeGroupSkill && Object.keys(player.storage.changeGroupSkill).length === 0) {
                delete player.storage.changeGroupSkill;
            }
        }, player, skill, result);
        return result;
    };
    /**
     * 将卡牌添加到当前玩家的手牌区域 - 不触发卡牌移动事件
     * 仅用于特殊情况，中途修改卡牌效果的情况下使用
     * @param {Card[] | Card} cards 
     * @param {Player} player 
     * @example 
     * game.appendChildCards(game.me.next.getCards('h'), game.me);
     */
    appendChildCards(cards, player) {
        if (get.itemtype(cards) == "card") cards = [cards];
        if (get.itemtype(cards) == "cards") cards = cards;
        cards = cards.filter(card => get.itemtype(card) === "card");
        if (!cards || !Array.isArray(cards) || cards.length === 0) return [];
        if (!player || get.itemtype(player) !== "player") return [];
        game.broadcastAll(function (player, cards) {
            /**@type {Player[]} */
            const targets = [];
            for (const card of cards) {
                const owner = get.owner(card);
                if (owner && get.itemtype(owner) === "player" && !targets.includes(owner) && owner !== player) {
                    targets.push(owner);
                }
            }
            const node = player.node;
            const fragment = document.createDocumentFragment();
            for (const card of cards) {
                fragment.appendChild(card);
            }
            node.handcards1.appendChild(fragment);
            if (targets.length) {
                for (const target of targets) {
                    target.directgains(target.getCards("hs"), null);
                    target.update();
                }
            }
            player.directgains(player.getCards("hs"), null);
            game.updateRoundNumber();
            game.delayx();
            player.update();
            ui.clear();
        },player, cards);
        return cards;
    };
    /**
     * 检查一张卡牌是否具有judge函数
     * @param {Card | VCard | object | string} card 
     */
    checkCardHasJudgeFunc(card){
        if(!card) return false;
        if (typeof card == "string") card = { name: card, isCard: true };
        const cardInfo = card.viewAs ? lib.card[card.viewAs] : get.info(card,false);
        if (!cardInfo || !cardInfo?.judge || typeof cardInfo.judge !== 'function') return false;
        return true;
    };
    /**
     * 安全比较两个卡牌属性值是否相等。
     * 先过滤相同引用与函数，再对非原始类型属性使用带 try/catch 保护的 JSON.stringify，
     * 避免属性（如 storage）挂载带循环引用的 GameEvent / GameEventManager 时抛出 TypeError。
     * @param {*} value1
     * @param {*} value2
     * @returns {boolean} 相等返回 true
     */
    _safeCompareProperty(value1, value2) {
        if(value1 === value2) return true;
        if(typeof value1 === 'function' && typeof value2 === 'function') return true;
        if(['string', 'number', 'boolean'].includes(typeof value2)) {
            return value1 === value2;
        }
        let str1, str2;
        try {
            str1 = JSON.stringify(value1);
        } catch(e) {
            str1 = '__circular__';
        }
        try {
            str2 = JSON.stringify(value2);
        } catch(e) {
            str2 = '__circular__';
        }
        return str1 === str2;
    };
    /**
     * 检查事件中的卡牌或卡牌对象，是否是实体卡牌
     * @param {Card | VCard | GameEvent | Object} evt 
     * @example
     * game.checkIsScard(game.me.getCards('h')[0]);
     */
    checkIsScard(evt) {
        if(!evt || evt == null || typeof evt !== 'object') return false;
        let card;
        if(get.itemtype(evt) == "card") {
            return true;
        } else if(get.itemtype(evt) == 'vcard') {
            card = evt;
        } else if(get.itemtype(evt) == 'event') {
            const evtCard = evt.card;
            if(evtCard) {
                card = evtCard;
            }
        } else {
            if(('name' in evt) && typeof evt.name === 'string' && lib.card[evt.name]) {
                card = evt;
            }
        }
        if(!card || typeof card !== 'object' || Object.keys(card).length === 0) return false;
        if("cards" in card && Array.isArray(card.cards) && card.cards.length === 1) {
            const getCard = card.cards[0];
            if(get.itemtype(getCard) !== "card") return false;
            const list = ['name','number','suit','color','type','subtype','nature'];
            if(list.some(item => {
                const func = get[item];
                if(!func || typeof func !== 'function') return false;
                if(item === 'type') return func(card, null, false) !== func(getCard, null, false);
                return func(card, false) !== func(getCard, false);
            })) return false;
            let isSame = true;
            for(const item in card) {
                if(item in getCard) {
                    if(!this._safeCompareProperty(card[item], getCard[item])) {
                        isSame = false;
                        break;
                    }
                }
            }
            return isSame;
        }
        return false;
    };
    /**
     * 检查事件中的卡牌或卡牌对象，是否是虚拟牌
     * @param {Card | VCard | GameEvent} evt 
     */
    checkIsVcard(evt) {
        if(!evt || evt == null || typeof evt !== 'object') return false;
        let card;
        if(get.itemtype(evt) == "card") {
            return false;
        } else if(get.itemtype(evt) == 'vcard') {
            card = evt;
        } else if(get.itemtype(evt) == 'event') {
            const evtCard = evt.card;
            if(evtCard) {
                card = evtCard;
            }
        } else {
            if(('name' in evt) && typeof evt.name === 'string' && lib.card[evt.name]) {
                card = evt;
            }
        }
        if(!card || typeof card !== 'object' || Object.keys(card).length === 0) return false;
        return !("cards" in card) || !Array.isArray(card.cards) || card.cards.length === 0;
    };
    /**
     * 检查事件中的卡牌或卡牌对象，是否是转化牌
     * @param {Card | VCard | GameEvent | Object} evt 
     * @example 
     * game.checkIsViewAs(game.me.getCards('h')[0]);
     */
    checkIsViewAs(evt) {
        if(!evt || evt == null || typeof evt !== 'object') return false;
        let card;
        if(get.itemtype(evt) == "card") {
            return false;
        } else if(get.itemtype(evt) == 'vcard') {
            card = evt;
        } else if(get.itemtype(evt) == 'event') {
            const evtCard = evt.card;
            if(evtCard) {
                card = evtCard;
            }
        } else {
            if(('name' in evt) && typeof evt.name === 'string' && lib.card[evt.name]) {
                card = evt;
            }
        }
        if(!card || typeof card !== 'object' || Object.keys(card).length === 0) return false;
        if("cards" in card && Array.isArray(card.cards) && card.cards.length > 0) {
            if(card.cards.length > 1) return true;
            const getCard = card.cards[0];
            if(get.itemtype(getCard) !== "card") return true;
            const list = ['name','number','suit','color','type','subtype','nature'];
            if(list.some(item => {
                const func = get[item];
                if(!func || typeof func !== 'function') return false;
                if(item === 'type') return func(card, null, false) !== func(getCard, null, false);
                return func(card, false) !== func(getCard, false);
            })) return true;
            let isDifferent = false;
            for(const item in card) {
                if(item in getCard) {
                    if(!this._safeCompareProperty(card[item], getCard[item])) {
                        isDifferent = true;
                        break;
                    }
                }
            }
            return isDifferent;
        }
        return false;
    };
    /**
     * 检查卡牌的牌面信息是否含有文本。
     * @param {string} text - 需要检查的文本
     * @param {string | Card | VCard} card - 需要检查的卡牌名或卡牌对象
     * @param {Player} [player] - 目标视角
     * @param {boolean} [checkSkillTips = true] - 是否检查技能描述中的所有悬浮提示。
     * @example
     * game.checkCardInfoTranslationHas('雷', 'TAF_yousijian');
     */
    checkCardInfoTranslationHas(text, card, player = get.player(), checkSkillTips = true){
        if(!text || typeof text !== "string") return false;
        if(!card) return false;
        let checkCard;
        if(typeof card === "string" && card in lib.card) {
            const getCard = { name: card, isCard: true };
            checkCard = get.autoViewAs(getCard, "unsure");
        } else if(typeof card === "object" && `name` in card && typeof card.name === "string" && card.name in lib.card) {
            const type = get.itemtype(card);
            if(type === "card" || type === "vcard") {
                checkCard = card;
            } else {
                const getCard = { name: card.name, isCard: true };
                for(const key in card) {
                    getCard[key] = card[key];
                }
                checkCard = get.autoViewAs(getCard, "unsure");
            }
        } else {
            return false;
        }
        const name = get.name(checkCard, player);
        let translate = "";
        const func = lib.card[name].cardPrompt;
        if(typeof func === "function") {
            const prompt = func(checkCard, player);
            if(typeof prompt === "string") translate = prompt;
        } else if(typeof func === "string") {
            translate = func;
        }
        if(!translate.length) translate = get.skillInfoTranslation(name, player, false);
        if(!translate.length) return false;
        return this.#yzlhTranslationHas(text, checkCard, player, checkSkillTips, translate);
    };
    /**
     * 检查卡牌的牌面信息是否含有‘杀’。
     * @param {string | Card | VCard} card 
     * @param {Player} [player] - 目标视角
     * @example
     * game.checkCardHasSha('tengjia');
     * game.checkCardHasSha('TAF_yousijian');
     * game.checkCardHasSha('TAF_zijinyi');
     */
    checkCardHasSha(card, player = get.player()){
        if(!card) return false;
        let checkCard;
        if(typeof card === "string" && card in lib.card) {
            const getCard = { name: card, isCard: true };
            checkCard = get.autoViewAs(getCard, "unsure");
        } else if(typeof card === "object" && `name` in card && typeof card.name === "string" && card.name in lib.card) {
            const type = get.itemtype(card);
            if(type === "card" || type === "vcard") {
                checkCard = card;
            } else {
                const getCard = { name: card.name, isCard: true };
                for(const key in card) {
                    getCard[key] = card[key];
                }
                checkCard = get.autoViewAs(getCard, "unsure");
            }
        } else {
            return false;
        }
        const list = ["杀", "sha"];
        const hasSha = (str) => {
            const str2 = get.plainText(str);
            const strs = [...new Set([str, str2])]
            return list.some(str => strs.some(text => text.includes(str)));
        }
        const name = get.name(checkCard, player);
        const fanyi = get.translation(name);
        const names = [...new Set([fanyi, name])];
        if(names.some(name => hasSha(name))) return true;
        return list.some(str => extGame.checkCardInfoTranslationHas(str, checkCard, player, true));
    };
    /**
     * 检查卡牌的牌面信息是否含有‘雷属性信息’。
     * @param {string | Card | VCard} card 
     * @param {Player} [player] - 目标视角
     * @example
     * game.checkCardHasThunder('shandian');
     * game.checkCardHasThunder('TAF_yousijian');
     * game.checkCardHasThunder('TAF_zijinyi');
     */
    checkCardHasThunder(card, player = get.player()){
        if(!card) return false;
        let checkCard;
        if(typeof card === "string" && card in lib.card) {
            const getCard = { name: card, isCard: true };
            checkCard = get.autoViewAs(getCard, "unsure");
        } else if(typeof card === "object" && `name` in card && typeof card.name === "string" && card.name in lib.card) {
            const type = get.itemtype(card);
            if(type === "card" || type === "vcard") {
                checkCard = card;
            } else {
                const getCard = { name: card.name, isCard: true };
                for(const key in card) {
                    getCard[key] = card[key];
                }
                checkCard = get.autoViewAs(getCard, "unsure");
            }
        } else {
            return false;
        }
        const list =['雷','电','⚡', `thunder`];
        const hasThunder = (str) => {
            const str2 = get.plainText(str);
            const strs = [...new Set([str, str2])]
            return list.some(str => strs.some(text => text.includes(str)));
        };
        const name = get.name(checkCard, player);
        const nature = get.nature(checkCard, player);
        const fanyi = get.translation(name);
        const fanyi2 = get.translation(nature);
        const names = [...new Set([name, nature, fanyi, fanyi2])].filter(name => typeof name === "string");
        if(names.some(name => hasThunder(name))) return true;
        return list.some(str => extGame.checkCardInfoTranslationHas(str, checkCard, player, true));
    };
    /**
     * 检查卡牌的牌面信息是否含有‘火属性信息’。
     * @param {string | Card | VCard} card 
     * @param {Player} [player] - 目标视角
     * @example
     * game.checkCardHasFire('TAF_yousijian');
     * game.checkCardHasFire('tengjia');
     * game.checkCardHasFire('huogong');
     */
    checkCardHasFire(card, player = get.player()){
        if(!card) return false;
        let checkCard;
        if(typeof card === "string" && card in lib.card) {
            const getCard = { name: card, isCard: true };
            checkCard = get.autoViewAs(getCard, "unsure");
        } else if(typeof card === "object" && `name` in card && typeof card.name === "string" && card.name in lib.card) {
            const type = get.itemtype(card);
            if(type === "card" || type === "vcard") {
                checkCard = card;
            } else {
                const getCard = { name: card.name, isCard: true };
                for(const key in card) {
                    getCard[key] = card[key];
                }
                checkCard = get.autoViewAs(getCard, "unsure");
            }
        } else {
            return false;
        }
        const list =['火','焰','炎','焱','🔥',"fire"];
        const hasThunder = (str) => {
            const str2 = get.plainText(str);
            const strs = [...new Set([str, str2])]
            return list.some(str => strs.some(text => text.includes(str)));
        };
        const name = get.name(checkCard, player);
        const nature = get.nature(checkCard, player);
        const fanyi = get.translation(name);
        const fanyi2 = get.translation(nature);
        const names = [...new Set([name, nature, fanyi, fanyi2])].filter(name => typeof name === "string");
        if(names.some(name => hasThunder(name))) return true;
        return list.some(str => extGame.checkCardInfoTranslationHas(str, checkCard, player, true));
    };
    /**
     * 检查某个技能是否是本扩展自定义标签的技能 - 比如绝恒技'smallfruitSkill'
     * @param {string} skill 
     */
    checkIsDiyTagSkill(skill) {
        if(!skill || typeof skill !== 'string' || !skill.length) return false;
        const info = get.info(skill);
        if(!info) return false;
        for(const item in info) {
            if(!item.endsWith("_charlotte")) continue;
            const vaule = info[item];
            if(Array.isArray(vaule)) {
                const suffix = "_charlotte";
                const start = item.slice(0, -suffix.length);
                if(start.length && start in info) return true;
            }
        }
        return false;
    };
    /**
     * 判断一张牌是否处于被禁用状态（读取引擎各禁卡表：单机当前模式、联机、对局内），与建牌堆时的禁卡过滤同源。
     * @param { string } name 卡牌id
     */
    checkIsBannedCard(name){
        if (typeof name !== "string" || !name) return false;
        if (Array.isArray(lib.config.bannedcards) && lib.config.bannedcards.includes(name)) return true;
        if (Array.isArray(lib.configOL?.bannedcards) && lib.configOL.bannedcards.includes(name)) return true;
        if (Array.isArray(game.bannedcards) && game.bannedcards.includes(name)) return true;
        return false;
    };
    /**
     * 检查玩家是否：有可用的《银竹离火》衍生卡
     * @param {Player} player 
     * @param {string} name 卡牌id
     */
    checkPlayerHasUsableyzlhCard(player, name){
        if(!player || get.itemtype(player) !== 'player') return false;
        if(!name || typeof name !== "string") return false;
        const bool = player.hasUsableCard(name);
        if(typeof bool !== 'boolean' || !bool) return false;
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null));
        const bool2 = allSkills.some(skill => {
            const info = get.info(skill);
            if(!info || !info.yzlhViewAs) return false;
            const result = info.yzlhViewAs;
            if(typeof result === 'string') {
                return result === name;
            } else if(Array.isArray(result)) {
                return result.includes(name);
            }
            return false;
        });
        if(bool2) return true;
        return !extGame.checkIsBannedCard(name);
    };
    /**
     * 检查技能是否是领域技
     * @param {string} skill 
     * @param {Player} player 
     */
    checkIsSznLingyuSkill(skill, player){
        if(!skill || typeof skill !== 'string' || !skill.length) {
            console.warn("孩子你输入的技能名不对！");
            return false;
        }
        const info = get.info(skill);
        if(!info || typeof info !== 'object' || info === null) {
            console.warn("孩子你输入的不是技能！");
            return false;
        }
        if(!('sznLingyuSkill' in info)) {
            return false;
        }
        const { sznLingyuSkill } = info;
        if(typeof sznLingyuSkill === 'function') {
            const result = sznLingyuSkill(skill, player);
            if(typeof result === 'number') {
                return true;
            } else if(typeof result === 'boolean') {
                return result;
            } else return false;
        } else if(typeof sznLingyuSkill === 'number') {
            return true;
        } else if(typeof sznLingyuSkill === 'boolean') {
            return sznLingyuSkill;
        } else return false;
    };
    /**
     * 不重复添加已使用或打出的过的应变卡牌至_status['yzlh_YingBianViewAs']
     * @param {VCard} card 
     */
    addUsedYingBianCard(card){
        if(!card || typeof card !== 'object' || card === null) return false;
        if(!(`name` in card) || !lib.card[card.name]) return false;
        const item = 'yzlh_YingBianViewAs';
        if(!card.storage || !(item in card.storage)) return false;
        if(typeof card.storage[item] == 'boolean' && card.storage[item]) {
            const name = get.name(card,false);
            const nature = get.nature(card,false);
            game.broadcastAll((_status2, item2) => {
                if(!(item2 in _status2) || !Array.isArray(_status2[item2])) {
                    _status2[item2] = [];
                }
            }, _status, item);
            const usedCards = _status[item];
            if(!usedCards.some(card => card.name === name && card.nature === nature)) {
                const usedCard = {
                    name: name, 
                    nature: nature, 
                    isCard: true, 
                    yzlh_YingBianViewAs: true,
                    sunqiantun: true
                };
                let getCard = get.autoViewAs(usedCard, "unsure");
                getCard.storage[item] = true;
                getCard.storage[`sunqiantun`] = true;
                _status[item].push(getCard);
                return true;
            }
            return false;
        }
        return false;
    };
    /**
     * 是否设置了谋些功能性的的技能标签
     * @param {'noTurnover'|'noLink'|'isLink'|'nofire'|'nothunder'|'noice'|'nonature'|'nodamage'|'noTrickDamage'|'noTrickTarget'|'noTrickPlayer'} tag 标签名
     * @param {Player} player 
     * @param {GameEvent} [evt] 事件对象 或者普通对象
     * @example
     * game.getPlayerSetTagResult('noTurnover', game.me);
     * game.getPlayerSetTagResult('noLink', game.me);
     * game.getPlayerSetTagResult('nofire', game.me);
     */
    getPlayerSetTagResult(tag, player, evt){
        const result = { bool: false, skill: undefined};
        if(!player || get.itemtype(player) !== 'player') return result;
        if(!tag || typeof tag !== 'string') return result;
        const skills = [];
        let getTrue = 0, getFalse = 0;
        /**@type {string[]} */
        const allSkills = game.expandSkills(player.getSkills(null));
        for(const skill of allSkills) {
            const info = get.info(skill);
            if(!info || !info.ai || !info.ai[tag]) continue;
            const item = info.ai[tag];
            if(typeof item === 'boolean') {
                skills.push(skill);
                let tagResult = false;
                if(evt && typeof evt === 'object' && evt !== null) {
                    tagResult = player.hasSkillTag(tag, null, evt);
                } else {
                    tagResult = player.hasSkillTag(tag, null, { skill, player });
                }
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
     * 检查技能是否需要播报日志
     * @param {string} skill 
     * @param {Player} player 
     */
    goonLogSkill(skill, player){
        if(!extGame.checkisSkill(skill)) return false;
        if(!player || get.itemtype(player) !== 'player') return false;
        const info = get.info(skill);
        let log = true;
        if(`popup` in info && typeof info.popup === 'boolean' && !info.popup) {
            log = false;
        }
        if(`silent` in info && typeof info.silent === 'boolean' && info.silent) {
            log = false;
        }
        if(!log) return false;
        const sourceSkill = get.sourceSkillFor(skill);
        game.broadcastAll((sourceSkill, player, extGame) => {
            player.logSkill(sourceSkill);
        }, sourceSkill, player, extGame);
        return true;
    };
    /**
     * 以玩家视角创建虚拟牌
     * @param {Card | VCard | string} card 
     * @param {Player} owner 
     * @returns {VCard | undefined} 转换后的虚拟牌；单参数传入VCard时直接返回原对象
     */
    #creatAutoViewAs(card, owner = get.player() || game.me){
        let card2 = undefined, modValue = undefined, modUseful = undefined;
        if (typeof card == "string" && lib.card[card]) {
            card = { name: card, cards: [], isCard: true };
            card2 = get.autoViewAs(card, card.cards, owner);
        } else if(typeof card === 'object' && card !== null && `name` in card && typeof card.name === 'string' && lib.card[card.name]) {
            if(card[`_modValue`] && typeof card[`_modValue`] === 'function') {
                modValue = card[`_modValue`];
            }
            if(card[`_modUseful`] && typeof card[`_modUseful`] === 'function') {
                modUseful = card[`_modUseful`];
            }
            if(get.itemtype(card) === 'card') {
                card2 = get.autoViewAs(card, [card], owner);
            } else {
                const cards = card.cards || [];
                card2 = get.autoViewAs(card, cards, owner); 
            }
        }
        if(card2 === undefined) return undefined;
        const items = [`name`,`number`,`nature`,`suit`];
        for(const item of items) {
            if(item in card2) card2[item] = get[item](card, owner);
        }
        if(typeof modValue === `function` && card2.name === card.name) {
            card2[`_modValue`] = modValue;
        }
        if(typeof modUseful === `function` && card2.name === card.name) {
            card2[`_modUseful`] = modUseful;
        }
        return card2;
    };
    /**
     * 以玩家视角创建虚拟牌
     * @param {Card | VCard | string} card 
     * @param {Player} owner 
     * @returns {VCard | undefined} 转换后的虚拟牌；单参数传入VCard时直接返回原对象
     */
    creatAutoViewAs(card, owner = get.player() || game.me){
        return this.#creatAutoViewAs(card, owner);
    };
    /**
     * player能否对target使用card
     * @param {Card | VCard | string} card 
     * @param {Player} player - 使用卡牌的玩家
     * @param {Player} target - 目标玩家
     * @param {boolean} distance - 是否考虑距离
     * @param {boolean} includecard - 是否受使用次数限制，可以填入用于检测的事件
     * @returns {boolean} 是否能使用
     */
    #yzlhcanUseCard(card, player, target,  distance = true,  includecard = true){
        if(!player || get.itemtype(player) !== 'player') return false;
        if(!target || get.itemtype(target) !== 'player') return false;
        const card2 = this.#creatAutoViewAs(card, player);
        if(card2 === undefined) return false;
        return player.canUse(card2, target, distance, includecard);
    };
    /**
     * player能否对target使用card
     * @param {Card | VCard | string} card 
     * @param {Player} player - 使用卡牌的玩家
     * @param {Player} target - 目标玩家
     * @param {boolean} distance - 是否考虑距离
     * @param {boolean} includecard - 是否受使用次数限制，可以填入用于检测的事件
     * @returns {boolean} 是否能使用
     */
    yzlhcanUseCard(card, player, target,  distance = true,  includecard = true){
        return this.#yzlhcanUseCard(card, player, target, distance, includecard);
    };
    #checkPlayerHasZhuge(player = get.player() || game.me){
        if(!player || get.itemtype(player) !== 'player') return false;
        const zhugeNames = [`zhuge`, `zc26_zhuge`, `real_zhuge`];
        const zhugeSkills = [`zhuge_skill`, `zc26_zhuge_skill`, `real_zhuge_skill`];
        if(zhugeSkills.some(skill => player.hasSkill(skill))) return true;
        return player.hasCards(`hs`, card => {
            const name = get.name(card, player);
            if(!zhugeNames.includes(name)) return false;
            return player.canEquip(card,true) && this.#yzlhcanUseCard(card, player, player);
        });
    };
    /**
     * 检查玩家是否装备了诸葛连弩或有诸葛连弩技能或有诸葛连弩牌牌
     * @param {Player} player 
     * @returns {boolean} 
     */
    checkPlayerHasZhuge(player = get.player() || game.me){
        return this.#checkPlayerHasZhuge(player);
    };
    /**
     * 获取一张卡牌的实际可使用次数
     * @param {Card | VCard | string} card 
     * @param {Player} player - 使用卡牌的玩家
     * @param {boolean} [distance = true] 是否考虑距离
     * @returns {number} 实际可使用次数
     * @example
     * game.getCardUsable(game.me.getCards(`h`)[1], game.me);
     * game.me.getCardUsable(game.me.getCards(`h`)[1]);
     */
    yzlhCardUsable(card, player, distance = true){
        if(!player || get.itemtype(player) !== 'player') return 0;
        const card2 = this.#creatAutoViewAs(card, player);
        if(card2 === undefined) return 0;
        const usable = player.getCardUsable(card2);
        const cardUsableTarget = (() => {//是否不考虑次数限制
            if(get.name(card2, player) === 'sha' && extGame.checkPlayerHasZhuge(player)) return true;
            if(usable === Infinity) return true;
            return game.hasPlayer2((target)=> game.checkMod(card2, player, target, false, "cardUsableTarget", player), true);
        })();
        const includecard = cardUsableTarget ? false : true;
        const bool = game.hasPlayer2((target)=> this.#yzlhcanUseCard(card, player, target, distance, includecard), true);
        if(!bool) return 0;
        if(usable === Infinity) return usable;
        if(cardUsableTarget) return Infinity;
        return usable;
    };
    /**
     * 获取玩家所有可使用的卡牌，按可使用次数分类组。
     * @param {...(Player | string | Card[] | (card:Card, player:Player) =>boolean)} args 
     * @returns {Object<number, Card[]>} 
     * @example
     * const usableMap = game.getPlayerUsableCardsMap(game.me);
     */
    getPlayerUsableCardsMap(...args){
        let player = get.player(), position = `h`, filterCard = null, cards = [];
        for(const arg of args) {
            if(typeof arg === 'string') {
                position = this.#getPosition(arg);
            } else if(typeof arg === 'function') {
                filterCard = arg;
            } else if(get.itemtype(arg) === 'player') {
                player = arg;
            } else if(Array.isArray(arg)) {
                const getCards = arg.filter(card => {
                    if(typeof card !== 'object' || card === null) return false;
                    if(get.itemtype(card) === 'card') return true;
                    return 'name' in card && typeof card.name === 'string' && lib.card[card.name];  
                });
                if(getCards.length) cards = getCards;
            }
        }
        if(!player || get.itemtype(player) !== 'player') return [];
        if(!cards.length) cards = player.getCards(position, card => {
            if(filterCard && typeof filterCard === 'function') return filterCard(card, player);
            return true;
        });
        if(!cards.length) return [];
        const usableMap = {};
        for(const card of cards) {
            const usable = extGame.yzlhCardUsable(card, player);
            if(!usableMap[usable]) usableMap[usable] = [];
            usableMap[usable].push(card);
        }
        return usableMap;
    };
};
CacheContext.inject(yzlhGame.prototype, [
    "yzlhcanUseCard","checkPlayerHasZhuge","yzlhCardUsable",
    "checkCardHasSha","checkCardHasThunder","checkCardHasFire",
    "checkIsDiyTagSkill",
]);
extFunction.bindClassToPrototype(yzlhGame, Game.prototype, 'game');
let extGame = new yzlhGame();
lib.arenaReady.push(() => {
    const item = 'yzlhAllCharacters';
    game.broadcastAll((extGame2, item2, lib2, _status2) => {
        if(!(item2 in _status2) || !Array.isArray(_status2[item2])) _status2[item2] = [];
        _status2[item2] = Object.keys(lib2.character);
        //extGame.getYzlhStockSkills();//取消开局缓存
    }, extGame, item, lib, _status);
});
export {
    yzlhGame,
    extGame,
};