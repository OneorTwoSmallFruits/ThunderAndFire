import { lib, game, ui, get, ai, _status } from "../../../../noname.js";
import { Game } from "../../../../noname/game/index.js";
import { Card, Character, GameEvent, Player, VCard, Content } from '../../../../noname/library/element/index.js';
import { extLib, extFunction } from "../main.js";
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
        const voices = extLib.myExtVoices;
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
        let useLeft = defaultPosition.hasOwnProperty('left') || !defaultPosition.hasOwnProperty('right');
        let useTop = defaultPosition.hasOwnProperty('top') || !defaultPosition.hasOwnProperty('bottom');
        element.style.position = 'absolute';
        element.style.cursor = 'move';
        element.style.userSelect = 'none';
        element.style.pointerEvents = 'auto';
        // 从本地存储中恢复之前的位置（如果有的话）
        const savedPosition = localStorage.getItem(storageKey);
        if (savedPosition) {
            const pos = JSON.parse(savedPosition);
            // 根据保存的位置信息设置对应样式
            if (pos.hasOwnProperty('left')) {
                element.style.left = pos.left + 'px';
                element.style.right = 'auto';
            } else if (pos.hasOwnProperty('right')) {
                element.style.right = pos.right + 'px';
                element.style.left = 'auto';
            }
            
            if (pos.hasOwnProperty('top')) {
                element.style.top = pos.top + 'px';
                element.style.bottom = 'auto';
            } else if (pos.hasOwnProperty('bottom')) {
                element.style.bottom = pos.bottom + 'px';
                element.style.top = 'auto';
            }
        } else {
            // 使用传入的默认位置
            if (defaultPosition.hasOwnProperty('left')) {
                element.style.left = defaultPosition.left + 'px';
            } else if (defaultPosition.hasOwnProperty('right')) {
                element.style.right = defaultPosition.right + 'px';
            }
            
            if (defaultPosition.hasOwnProperty('top')) {
                element.style.top = defaultPosition.top + 'px';
            } else if (defaultPosition.hasOwnProperty('bottom')) {
                element.style.bottom = defaultPosition.bottom + 'px';
            }
        }
        // 拖拽相关变量
        let isDragging = false;
        let startX, startY;
        let startLeft, startTop, startRight, startBottom;
        let useLeftDrag, useTopDrag; // 拖拽时使用的定位方式

        // 统一的移动处理函数
        function handleMove(clientX, clientY) {
            if (isDragging) {
                const deltaX = clientX - startX;
                const deltaY = clientY - startY;
                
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
            }
        }

        // 统一的结束处理函数
        function handleEnd() {
            if (isDragging) {
                isDragging = false;
                element.style.zIndex = '';
                
                // 保存当前位置到本地存储
                const rect = element.getBoundingClientRect();
                const parentRect = element.parentElement.getBoundingClientRect();
                const saveData = {};
                
                if (useLeftDrag) {
                    saveData.left = rect.left;
                } else {
                    saveData.right = parentRect.width - rect.right;
                }
                
                if (useTopDrag) {
                    saveData.top = rect.top;
                } else {
                    saveData.bottom = parentRect.height - rect.bottom;
                }
                
                localStorage.setItem(storageKey, JSON.stringify(saveData));
            }
        }

        // 鼠标事件处理
        element.addEventListener('mousedown', (e) => {
            // 只有在左键点击时才触发拖动
            if (e.button !== 0) return;
            
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            
            // 获取当前使用的定位方式
            const computedStyle = window.getComputedStyle(element);
            useLeftDrag = computedStyle.left !== 'auto';
            useTopDrag = computedStyle.top !== 'auto';
            
            // 获取起始位置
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
            e.preventDefault();
        });

        document.addEventListener('mousemove', (e) => {
            handleMove(e.clientX, e.clientY);
        });

        document.addEventListener('mouseup', () => {
            handleEnd();
        });

        // 触摸事件处理（支持移动设备）
        element.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) return; // 只处理单指触摸
            
            // 优化触摸事件处理顺序，先阻止默认行为再设置状态
            e.preventDefault();
            e.stopPropagation();
            
            isDragging = true;
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            
            // 获取当前使用的定位方式
            const computedStyle = window.getComputedStyle(element);
            useLeftDrag = computedStyle.left !== 'auto';
            useTopDrag = computedStyle.top !== 'auto';
            
            // 获取起始位置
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
        });

        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) return; // 只处理单指触摸
            if (isDragging) {
                e.preventDefault(); // 防止页面滚动
            }
            handleMove(e.touches[0].clientX, e.touches[0].clientY);
        });

        document.addEventListener('touchend', () => {
            handleEnd();
        });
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
     * 获取所有武将牌的技能。
     * @param {boolean} [derivation=false] 
     * @returns {string[]}
     * @example
     * game.getYzlhStockSkills();
     */
    getYzlhStockSkills(derivation = false){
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
     * 检查谋个技能是否是技能
     * @param {string} skill 
     * @example
     * game.checkisSkill('mod_revive')
     * game.checkisSkill('fengyin')
     * game.checkisSkill('feiying')
     * game.checkisSkill('_disSkill_ThunderAndFire')
     */
    checkisSkill(skill) {
        if(!skill || typeof skill !== 'string') return false;
        /**@type {Object} */
        const skillInfo = get.info(skill);
        if(!skillInfo || typeof skillInfo !== 'object' || Object.keys(skillInfo).length === 0) return false;
        /**@type {string[]} */
        const getExpandSkills = game.expandSkills([skill]);
        const toCheck = (skill) => {
            const skillInfo = get.info(skill);
            let hasTrigger_Enable = false;
            for(const key in skillInfo) {
                if(!skillInfo.hasOwnProperty(key)) continue;
                const value = skillInfo[key];
                if(key === 'mod' && typeof value === 'object') {
                    const filterlist = ['aiValue','aiUseful','aiOrder'];
                    const compareNum = 'returnnum'.length;
                    for(const key in value) {
                        if(!value.hasOwnProperty(key)) continue;
                        if(filterlist.includes(key)) continue;
                        const func = value[key];
                        if(typeof func === 'function') {
                            const funcToCheck = extGame.expandFunction(func);
                            if(funcToCheck.length > compareNum) return true;
                        }
                    }
                }
                if(key === 'init') {
                    if(typeof value === 'function') {
                        const compareNum = 'p.draw()'.length;
                        const tocheck = extGame.expandFunction(value);
                        if(tocheck.length > compareNum) return true;
                    }
                }
                if(key === 'enable') {
                    if(typeof value === 'string') hasTrigger_Enable = true;
                    if(Array.isArray(value) && value.length && value.every(item => typeof item === 'string')) hasTrigger_Enable = true;
                    if(hasTrigger_Enable) continue;
                }
                if(key === 'trigger' && typeof value === 'object' && Object.keys(value).length) {
                    const list = ['player', 'target','source','global'];
                    if(list.some(key => {
                        const item = value[key];
                        if(!item) return false;
                        return (typeof item === 'string') || (Array.isArray(item) && item.length && item.every(i => typeof i === 'string'));
                    })) {
                        hasTrigger_Enable = true;
                    }
                    if(hasTrigger_Enable) continue;
                }
            }
            if(hasTrigger_Enable) {
                const viewAs = skillInfo.viewAs;
                if(viewAs) return true;
                const content = skillInfo.content, precontent = skillInfo.precontent;
                const contentlist = [content, precontent];
                if(contentlist.some(content => {
                    if(content && typeof content === 'function') {
                        const compareNum = 'p.draw()'.length;
                        const tocheck = extGame.expandFunction(content);
                        if(tocheck.length > compareNum) return true;
                    }
                    return false;
                })) {
                    return true;
                }
                const chooseButton = skillInfo.chooseButton;
                if(chooseButton && typeof chooseButton === 'object' && Object.keys(chooseButton).length) {
                    const backup = skillInfo.chooseButton.backup;
                    if(backup && typeof backup === 'function') {
                        const compareNum = 'precontent(event,trigger,player)'.length;
                        const tocheck = extGame.expandFunction(backup);
                        if(tocheck.length > compareNum) return true;
                    }
                }
            }
            return false;
        };
        for(const skill of getExpandSkills) {
            if(toCheck(skill)) return true;
        }
        return false;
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
        if(!skill || typeof skill !== 'string') return false;
        const hasPlayer = player && get.itemtype(player) === 'player';
        const originalname = get.translation(skill,"skill");
        const originalinfo = hasPlayer ? get.skillInfoTranslation(skill, player) : lib.translate[skill + "_info"];
        if(!originalname || typeof originalname !== 'string' || originalname.length === 0) skill = get.sourceSkillFor(skill);
        if(!originalinfo || typeof originalinfo !== 'string' || originalinfo.length === 0) skill = get.sourceSkillFor(skill);

        if(!skill || typeof skill !== 'string') return false;
        const name = get.translation(skill,"skill");
        const info = hasPlayer ? get.skillInfoTranslation(skill, player) : lib.translate[skill + "_info"];
        if(!name || typeof name !== 'string' || name.length === 0) return false;
        if(!info || typeof info !== 'string' || info.length === 0) return false;

        if(!extGame.checkisSkill(skill)) return false;

        /**@type {string[]} */
        const getExpandSkills = game.expandSkills([skill]);
        if(!getExpandSkills || getExpandSkills.length === 0) return false;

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
                return getExpandSkills.some(skill => get.is.zhuanhuanji(skill, player));
            case 'unzhuanhuanji': 
            case '非转换技':
                return !getExpandSkills.some(skill => get.is.zhuanhuanji(skill, player));
            case 'sznLingyuSkill': 
            case '领域技':
                return getExpandSkills.some(skill => {
                    return get.skillCategoriesOf(skill, player).includes('领域技') || extGame.checkIsSznLingyuSkill(skill, player);
                });
            case 'unsznLingyuSkill': 
            case '非领域技':
                return !getExpandSkills.some(skill => {
                    return get.skillCategoriesOf(skill, player).includes('领域技') || extGame.checkIsSznLingyuSkill(skill, player);
                });
            case 'number': //技能翻译含有数字或单个字母大小写，比如X  或x  Y或y
            case '数字':
                const DIGIT_REGEX = /(\d+|[一-十百千万亿]|X|x|Y|y|V|v|L|l|C|c|D|d|M|m|I|i)/;
                return DIGIT_REGEX.test(info);
            case 'viewAs': //转化类技能，视为技？比如可将一张谋些牌当作某张牌使用或打出
            case '转化类':
            case '视为类':
            case '转化技': 
            case '视为技':
                return getExpandSkills.some(skill => {
                    if(!extGame.checkisSkill(skill)) return false;
                    const skillInfo = get.info(skill);
                    if(skillInfo.viewAs) return true;
                    if(skillInfo.chooseButton) {
                        const backup = skillInfo.chooseButton.backup;
                        if(backup && typeof backup === 'function') {
                            const funcToCheck = extGame.expandFunction(backup);
                            if(funcToCheck.includes(',viewAs:') || funcToCheck.includes(',viewAs(')) return true;
                        }
                    }
                    const sourceSkill = get.sourceSkillFor(skill);
                    const info = hasPlayer ? get.skillInfoTranslation(sourceSkill, player) : lib.translate[sourceSkill + "_info"];
                    if(info && typeof info === 'string' && info.length > 0) {
                        if(/视为使用/.test(info)) return true;
                    }
                    return false;
                });
            case 'effect': //有ai收益函数的技能
            case '收益':
                return getExpandSkills.some(skill => {
                    if(!extGame.checkisSkill(skill)) return false;
                    const skillInfo = get.info(skill);
                    if(!skillInfo.ai) return false;
                    const effect1 = skillInfo?.ai?.effect?.player;
                    const effect2 = skillInfo?.ai?.effect?.target;
                    const list = [effect1, effect2];
                    for(const effect of list) {
                        if(effect && typeof effect === 'function') {
                            const funcToCheck = extGame.expandFunction(effect);
                            const hasReturnArrayOrNum = /return(\[|\d|[a-zA-Z_])/.test(funcToCheck);
                            if (hasReturnArrayOrNum) return true;
                        }
                    }
                    return false;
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
    /**
     * 判断是否是势力转换技
     * @param {string} skill 
     * @param {Player} player 
     */
    checkisChangeGroupSkill(skill, player){
        if(!skill || typeof skill !== 'string') return false;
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
                trigger: { player:["dieBefore"] },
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
     * 技能过滤
     * @param  {...(string|Player|string[])} args 
     * @example
     * game.yzlhFilterSkills('eu_jiquan')
     * game.yzlhFilterSkills('TAF_boss_xuangong')
     * game.yzlhFilterSkills('TAF_boss_juejing', game.me)
     */
    yzlhFilterSkills(...args){
        let skill = undefined, player = get.player(), blackSkills = [];
        for(const arg of args) {
            if(typeof arg === 'string') {
                skill = arg;
            } else if(get.itemtype(arg) === 'player') {
                player = arg;
            } else if(Array.isArray(arg) && arg.length > 0) {
                blackSkills = arg.filter(s => {
                    if(typeof s !== 'string') return false;
                    const info = get.info(s);
                    return info && typeof info === 'object' && info !== null;
                });
            }
        }
        if(!skill || typeof skill !=='string') return false;
        const info = get.info(skill);
        if(!info || typeof info !== 'object' || info === null) return false;
        let skills = [];
        const sourceSkill = get.sourceSkillFor(skill);
        /**@type {string[]} */
        const expandSkills = game.expandSkills([sourceSkill]);
        if(expandSkills.includes(skill)) {
            skills = expandSkills;
        } else {
            skills = [skill];
        }
        if(skills.some(s => blackSkills.includes(s))) return false;
        const ishasPlayer = get.itemtype(player) === 'player';
        if(ishasPlayer) {
            /**@type {string[]} */
            const allSkills = game.expandSkills(player.getSkills(null,null,false));
            if(skills.some(s => {
                if(allSkills.includes(s)) return true;
                const info = get.info(s);
                if('ai' in info && typeof info['ai'] === 'object' && ('noh' in info['ai'] || 'nogain' in info['ai'])) {
                    return allSkills.some(s2 => {
                        const info2 = get.info(s2);
                        return 'ai' in info2 && typeof info2['ai'] === 'object' && ('noh' in info2['ai'] || 'nogain' in info2['ai']);
                    });
                }
                return false;
            })) return false;
        }
        const blackList = ['你死亡','跳过','领域','摸至'];
        const str = '武将牌';
        const list = ['更改','改为','替换','更换','变成','换成','改成','变更','转换','切换'];
        for(const item of list) {
            const strs1 = item + str, strs2 = str + item;
            blackList.push(strs1, strs2);
        }
        const hasBlack = (text) => {
            if(!text || typeof text !== "string") return false;
            if(blackList.some(str => text.includes(str))) return true;
            const text1 = get.plainText(text);
            if(blackList.some(str => text1.includes(str))) return true;
            const checkPoptips = (str, visited = new Set()) => {
                const poptips = extFunction.getPoptips(str,player);
                for(const item of poptips) {
                    if(visited.has(item)) continue;
                    visited.add(item);
                    const text2 = lib.poptip.getInfo(item);
                    if(!text2 || typeof text2 !== "string") continue;
                    if(blackList.some(s => text2.includes(s))) return true;
                    const text3 = get.plainText(text2);
                    if(blackList.some(s => text3.includes(s))) return true;
                    if(checkPoptips(text2, visited)) return true;
                }
                return false;
            };
            return checkPoptips(text);
        };
        if(skills.some(s => {
            if(extGame.checkIsDiyTagSkill(s)) return true;
            if(extGame.checkIsSznLingyuSkill(s, player)) return true;
            const banlist1 = [
                "主公技","限定技","觉醒技",'隐匿技','势力技',
                "使命技","阵法技","主将技","副将技","君主技",
                "Charlotte","变身技"
            ];
            const banlist2 = ['将灵技','势力转换技'];
            const banlist = banlist1.concat(banlist2);
            const categories = get.skillCategoriesOf(s, player);
            if(categories.some(c => banlist.includes(c))) return true;
            const translation = get.skillInfoTranslation(s, player, true);
            if(hasBlack(translation)) return true;
            const translation2 = get.translation(s + '_info');
            if(hasBlack(translation2)) return true;
            return false;
        })) return false;
        return true;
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
     * 检查事件中的卡牌或卡牌对象，是否是实体卡牌
     * @param {Card | VCard | GameEvent | Object} evt 
     * @example
     * game.checkIsScard(game.me.getCards('h')[0]);
     */
    checkIsScard(evt) {
        if(!evt || evt == null) return false;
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
                    const value1 = card[item];
                    const value2 = getCard[item];
                    if(['string', 'number', 'boolean'].includes(typeof value2)) {
                        if(value1 !== value2) {
                            isSame = false;
                            break;
                        }
                    } else {
                        if(JSON.stringify(value1) !== JSON.stringify(value2)) {
                            isSame = false;
                            break;
                        }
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
        if(!evt || evt == null) return false;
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
        if(!evt || evt == null) return false;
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
                    const value1 = card[item];
                    const value2 = getCard[item];
                    if(['string', 'number', 'boolean'].includes(typeof value2)) {
                        if(value1 !== value2) {
                            isDifferent = true;
                            break;
                        }
                    } else {
                        if(JSON.stringify(value1) !== JSON.stringify(value2)) {
                            isDifferent = true;
                            break;
                        }
                    }
                }
            }
            return isDifferent;
        }
        return false;
    };
    /**
     * 检查卡牌的牌面信息是否含有‘杀’。
     * @param {string | Card | VCard} card 
     * @param {Player | false} player 
     * @example
     * game.checkCardHasSha('tengjia');
     * game.checkCardHasSha('TAF_yousijian');
     * game.checkCardHasSha('TAF_zijinyi');
     */
    checkCardHasSha(card, player){
        let checkCard;
        if(get.itemtype(card) === "card") {
            checkCard = card;
        } else if(get.itemtype(card) === 'vcard') {
            checkCard = card;
        } else {
            if(typeof card === 'string' && lib.card[card]) {
                checkCard = get.autoViewAs({ name: card , isCard: true }, "unsure");
            } else if(typeof card == 'object' && 'name' in card && typeof card.name === 'string' && lib.card[card.name]) {
                checkCard = get.autoViewAs(card, "unsure");
            }
        }
        if(!checkCard) return false;
        const name1 = get.name(checkCard, false);
        const name2 = get.name(checkCard, player);
        const names = [...new Set([name1, name2])];
        const hasSha = (text) => {
            if(!text || typeof text !== "string") return false;
            if(text.includes("杀")) return true;
            const text1 = get.plainText(text);
            if(text1.includes("杀")) return true;
            const checkPoptips = (str, visited = new Set()) => {
                const poptips = extFunction.getPoptips(str, player);
                for(const item of poptips) {
                    if(visited.has(item)) continue;
                    visited.add(item);
                    const text2 = lib.poptip.getInfo(item);
                    if(!text2 || typeof text2 !== "string") continue;
                    if(text2.includes("杀")) return true;
                    const text3 = get.plainText(text2);
                    if(text3.includes("杀")) return true;
                    if(checkPoptips(text2, visited)) return true;
                }
                return false;
            };
            return checkPoptips(text);
        };
        return names.some(name => {
            if(!name || typeof name !== "string") return false;
            if(name.includes("杀") || name === 'sha') return true;
            const fanyi = get.translation(name);
            if(hasSha(fanyi)) return true;
            const info1 = get.skillInfoTranslation(name, player , true);
            if(hasSha(info1)) return true;
            const info2 = get.translation(name + '_info');
            if(hasSha(info2)) return true;
            const func = lib.card[name].cardPrompt;
            if(typeof func === 'function') {
                const prompt = func(checkCard, player);
                if(hasSha(prompt)) return true;
            } else if(typeof func === 'string') {
                if(hasSha(func)) return true;
            }
            return false;
        });
    };
    /**
     * 检查卡牌的牌面信息是否含有‘雷属性信息’。
     * @param {string | Card | VCard} card 
     * @param {Player | false} player 
     * @example
     * game.checkCardHasThunder('shandian');
     * game.checkCardHasThunder('TAF_yousijian');
     * game.checkCardHasThunder('TAF_zijinyi');
     */
    checkCardHasThunder(card, player){
        let checkCard;
        if(get.itemtype(card) === "card") {
            checkCard = card;
        } else if(get.itemtype(card) === 'vcard') {
            checkCard = card;
        } else {
            if(typeof card === 'string' && lib.card[card]) {
                checkCard = get.autoViewAs({ name: card , isCard: true }, "unsure");
            } else if(typeof card == 'object' && 'name' in card && typeof card.name === 'string' && lib.card[card.name]) {
                checkCard = get.autoViewAs(card, "unsure");
            }
        }
        if(!checkCard) return false;
        const nature1 = get.nature(card, false);
        if (nature1 && nature1 === "thunder") return true;
        const nature2 = get.nature(card, player);
        if (nature2 && nature2 === "thunder") return true;

        const name1 = get.name(checkCard, false);
        const name2 = get.name(checkCard, player);
        const names = [...new Set([name1, name2])];
        const hasThunder = (text) => {
            const list =['雷','电','⚡'];
            if(!text || typeof text !== "string") return false;
            if(list.some(str => text.includes(str))) return true;
            const text1 = get.plainText(text);
            if(list.some(str => text1.includes(str))) return true;
            const checkPoptips = (str, visited = new Set()) => {
                const poptips = extFunction.getPoptips(str, player);
                for(const item of poptips) {
                    if(visited.has(item)) continue;
                    visited.add(item);
                    const text2 = lib.poptip.getInfo(item);
                    if(!text2 || typeof text2 !== "string") continue;
                    if(list.some(str => text2.includes(str))) return true;
                    const text3 = get.plainText(text2);
                    if(list.some(s => text3.includes(s))) return true;
                    if(checkPoptips(text2, visited)) return true;
                }
                return false;
            };
            return checkPoptips(text);
        };
        return names.some(name => {
            if(!name || typeof name !== "string") return false;
            const fanyi = get.translation(name);
            if(hasThunder(fanyi)) return true;
            const info1 = get.skillInfoTranslation(name, player , true);
            if(hasThunder(info1)) return true;
            const info2 = get.translation(name + '_info');
            if(hasThunder(info2)) return true;
            const func = lib.card[name].cardPrompt;
            if(typeof func === 'function') {
                const prompt = func(checkCard, player);
                if(hasThunder(prompt)) return true;
            } else if(typeof func === 'string') {
                if(hasThunder(func)) return true;
            }
            return false;
        });
    };
    /**
     * 检查卡牌的牌面信息是否含有‘火属性信息’。
     * @param {string | Card | VCard} card 
     * @param {Player | false} player 
     * @example
     * game.checkCardHasFire('shandian');
     * game.checkCardHasFire('tengjia');
     * game.checkCardHasFire('huogong');
     */
    checkCardHasFire(card, player){
        let checkCard;
        if(get.itemtype(card) === "card") {
            checkCard = card;
        } else if(get.itemtype(card) === 'vcard') {
            checkCard = card;
        } else {
            if(typeof card === 'string' && lib.card[card]) {
                checkCard = get.autoViewAs({ name: card , isCard: true }, "unsure");
            } else if(typeof card == 'object' && 'name' in card && typeof card.name === 'string' && lib.card[card.name]) {
                checkCard = get.autoViewAs(card, "unsure");
            }
        }
        if(!checkCard) return false;
        const nature1 = get.nature(card, false);
        if (nature1 && nature1 === "fire") return true;
        const nature2 = get.nature(card, player);
        if (nature2 && nature2 === "fire") return true;

        const name1 = get.name(checkCard, false);
        const name2 = get.name(checkCard, player);
        const names = [...new Set([name1, name2])];
        const hasFire = (text) => {
            const list =['火','焰','炎','焱','🔥'];
            if(!text || typeof text !== "string") return false;
            if(list.some(str => text.includes(str))) return true;
            const text1 = get.plainText(text);
            if(list.some(str => text1.includes(str))) return true;
            const checkPoptips = (str, visited = new Set()) => {
                const poptips = extFunction.getPoptips(str, player);
                for(const item of poptips) {
                    if(visited.has(item)) continue;
                    visited.add(item);
                    const text2 = lib.poptip.getInfo(item);
                    if(!text2 || typeof text2 !== "string") continue;
                    if(list.some(str => text2.includes(str))) return true;
                    const text3 = get.plainText(text2);
                    if(list.some(s => text3.includes(s))) return true;
                    if(checkPoptips(text2, visited)) return true;
                }
                return false;
            };
            return checkPoptips(text);
        };
        return names.some(name => {
            if(!name || typeof name !== "string") return false;
            const fanyi = get.translation(name);
            if(hasFire(fanyi)) return true;
            const info1 = get.skillInfoTranslation(name, player , true);
            if(hasFire(info1)) return true;
            const info2 = get.translation(name + '_info');
            if(hasFire(info2)) return true;
            const func = lib.card[name].cardPrompt;
            if(typeof func === 'function') {
                const prompt = func(checkCard, player);
                if(hasFire(prompt)) return true;
            } else if(typeof func === 'string') {
                if(hasFire(func)) return true;
            }
            return false;
        });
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
};
extFunction.bindClassToPrototype(yzlhGame, Game.prototype, 'game');
let extGame = new yzlhGame();
export {
    yzlhGame,
    extGame,
};