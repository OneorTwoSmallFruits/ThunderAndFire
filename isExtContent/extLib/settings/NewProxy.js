import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin } from "../../main.js";
const NewProxy = {
    async addTAFextArgs() {//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_playerinit']) {
                extLib.storage['_ThunderAndFire_playerinit'] = lib.element.Player.prototype.init
                lib.element.Player.prototype.init = new Proxy(extLib.storage['_ThunderAndFire_playerinit'], {
                    apply(target, thisArg, argumentsList) {
                        const result = Reflect.apply(target, thisArg, argumentsList);
                        if(thisArg && get.itemtype(thisArg) == "player") thisArg.addTAFextArgs();
                        return result;
                    }
                });
            }
            if(!extLib.storage['_ThunderAndFire_getStockSkills']) {
                extLib.storage['_ThunderAndFire_getStockSkills'] = lib.element.Player.prototype.getStockSkills
                //game.me.getStockSkills();
                lib.element.Player.prototype.getStockSkills = new Proxy(extLib.storage['_ThunderAndFire_getStockSkills'], {
                    apply(target, thisArg, argumentsList) {
                        const result = Reflect.apply(target, thisArg, argumentsList);
                        return result.filter(skill => {
                            const info = get.info(skill);
                            if(info && info.jianglingSkill) return false;
                            return true;
                        });
                    }
                });
            }

        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    /** 添加技能标签['disSkillAfter']*/
    async createDisSkillAfter() {//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status) {
            //game.me.awakenSkill('TAFliemo');
            //game.me.addSkill('fengyin');
            //game.me.removeSkill('TAFliemo');
            //game.me.removeSkill(['TAFliemo', 'waterhunzi']);
            const funclist = [ 'addSkillBlocker','disableSkill','removeSkill'];
            for(const name of funclist) {
                if(!lib.element.Player.prototype[name] || typeof lib.element.Player.prototype[name] !== 'function') continue;
                const item = '_ThunderAndFire_disSkillAfter_' + name;
                if(!extLib.storage[item]) extLib.storage[item] = lib.element.Player.prototype[name];
                lib.element.Player.prototype[name] = new Proxy(extLib.storage[item], {
                    apply(target, thisArg, argumentsList) {
                        if(thisArg && get.itemtype(thisArg) === 'player') {
                            const skills = thisArg.getSkills(null);
                            const result = Reflect.apply(target, thisArg, argumentsList);
                            const endSkills = thisArg.getSkills(null);
                            const disSkills = skills.filter(skill => !endSkills.includes(skill));
                            if(name === 'removeSkill') {
                                let removeEd = [];
                                if(result !== void 0) {
                                    if(typeof result === 'string' && skills.includes(result)) {
                                        removeEd = [result];
                                    } else if(Array.isArray(result)) {
                                        removeEd = result.filter(skill => typeof skill === 'string' && skills.includes(skill));
                                    }
                                }
                                if(removeEd.length) {
                                    for(const skill of removeEd) {
                                        /**@type {string[]} */
                                        const allSkills = game.expandSkills([skill]);
                                        for(const s of allSkills) {
                                            const info = get.info(s);
                                            if(info.disSkillAfter && typeof info.disSkillAfter === 'function') {
                                                info.disSkillAfter(s,thisArg);
                                            }
                                        }
                                    }
                                }
                            } else {
                                if(disSkills.length) {
                                    for(const skill of disSkills) {
                                        if(thisArg.getSkills(null,null,false).includes(skill)) {
                                            /**@type {string[]} */
                                            const allSkills = game.expandSkills([skill]);
                                            for(const s of allSkills) {
                                                const info = get.info(s);
                                                if(info.disSkillAfter && typeof info.disSkillAfter === 'function') {
                                                    info.disSkillAfter(s,thisArg);
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                            return result;
                        } else {
                            return Reflect.apply(target, thisArg, argumentsList);
                        }
                    }
                });
            }
        }, extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status);
    },
    /** 你的手牌可对谁可见，其他玩家的手牌是否对你可见的 设定*/
    async addGainShownTag() {//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_shownCard']) extLib.storage['_ThunderAndFire_shownCard'] = get.is.shownCard;
            get.is.shownCard = new Proxy(extLib.storage['_ThunderAndFire_shownCard'], {
                apply(target, thisArg, argumentsList) {
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    if(typeof result === "boolean" && result) return result;
                    const card = argumentsList[0];
                    if(get.itemtype(card) !== "card") return result;
                    const owner = get.owner(card);
                    if(!owner || get.itemtype(owner) !== "player") return result;
                    /**@type {Player[]} */
                    const targets = game.players.concat(game.dead).filter(o => o !== owner && get.itemtype(o) == "player");
                    /**@param {Player} target  @returns {string[]} */
                    const expandSkills = (target) => game.expandSkills(target.getSkills(null));
                    const ownerSkills = expandSkills(owner);
                    /**@param {Player} target  */
                    const canbShownTarget = (target) => {
                        return ownerSkills.some(skill => {
                            const info = get.info(skill);
                            if(!info || !info.ai || !info.ai['shownTargetCard'] || typeof info.ai['shownTargetCard'] !== 'function') return false;
                            const result = info.ai['shownTargetCard'](card, owner, target, skill);
                            return typeof result === "boolean" && result === true;
                        });
                    };
                    /**@param {Player} target  */
                    const canbShownPlayer = (target) => {
                        const targetSkills = expandSkills(target);
                        return targetSkills.some(skill => {
                            const info = get.info(skill);
                            if(!info || !info.ai || !info.ai['shownPlayerCard'] || typeof info.ai['shownPlayerCard'] !== 'function') return false;
                            const result = info.ai['shownPlayerCard'](card, target, owner, skill);
                            return typeof result === "boolean" && result === true;
                        });
                    };
                    for(const target of targets) {
                        if(canbShownTarget(target) && target.isUnderControl(true)) return true;
                        if(canbShownPlayer(target) && target.isUnderControl(true)) return true;
                    }
                    return result;
                }
            });
        }, extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status);
    },
    /** 添加本扩展部分武将虚拟卡牌技能按钮的监听*/
    async updateVirtualCard() {//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            const keepControls = () => {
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
            };
            lib.hooks["checkBegin"].push(async function updateVirtualCard() {
                const event = _status.event;
                if(event && get.itemtype(event) === "event") {
                    /**@type {Player} */
                    const player = event.player;
                    if(player && get.itemtype(player) === "player" && event.skill && typeof event.skill === "string") {
                        const skillinfo = get.info(event.skill) || {};
                        const allSkills = player.getSkills(null, null, true).concat(["TAF_suijiyingbian_viewAs"]);
                        if(skillinfo && allSkills.includes(event.skill)) {
                            const hooksCheckBegin = skillinfo.hooksCheckBegin;
                            if(hooksCheckBegin && typeof hooksCheckBegin === "function") {
                                await hooksCheckBegin(event, player, event.skill);
                            }
                        } else {
                            for(const skill of allSkills) {
                                const hooksCheckEnd = get.info(skill)?.hooksCheckEnd;
                                if(hooksCheckEnd && typeof hooksCheckEnd === "function") {
                                    await hooksCheckEnd(event, player, skill);
                                }
                            }
                        }
                    }
                }
                game.broadcastAll(keepControls);
            });
            lib.hooks["checkEnd"].push(async function updateVirtualCard() {
                const event = _status.event;
                if(event && get.itemtype(event) === "event") {
                    /**@type {Player} */
                    const player = event.player;
                    if(player && get.itemtype(player) === "player") {
                        const allSkills = player.getSkills(null, null, true).concat(["TAF_suijiyingbian_viewAs"]);
                        const getBool = ()=>{
                            const bool = event.skill && typeof event.skill === 'string' && get.info(event.skill);
                            if(bool) {
                                return allSkills.includes(event.skill);
                            }
                            return false;
                        };
                        const clearFunc = async () => {
                            for(const skill of allSkills) {
                                const hooksCheckEnd = get.info(skill)?.hooksCheckEnd;
                                if(hooksCheckEnd && typeof hooksCheckEnd === "function") {
                                    await hooksCheckEnd(event, player, skill);
                                }
                            }
                        };
                        const bool = getBool();
                        if(!bool) {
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
                    }
                }
                game.broadcastAll(keepControls);
            });
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    /** 自定义濒死临界值的核心拦截监听内容：*/
    async setDyingNumRule() {//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_isDying']) extLib.storage['_ThunderAndFire_isDying'] = lib.element.Player.prototype.isDying;
            lib.element.Player.prototype.isDying = new Proxy(extLib.storage['_ThunderAndFire_isDying'], {
                apply(target, thisArg, argumentsList) {
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    if(thisArg && get.itemtype(thisArg) === 'player') {
                        const player = thisArg;
                        const dyingNum = player.getDyingNum();
                        return _status.dying.includes(player) && player.hp <= dyingNum && player.isAlive();
                    } else {
                        return result;
                    }
                }
            });
            if(!extLib.storage['_ThunderAndFire_dying']) extLib.storage['_ThunderAndFire_dying'] = lib.element.Player.prototype.dying;
            lib.element.Player.prototype.dying = new Proxy(extLib.storage['_ThunderAndFire_dying'], {
                apply(target, thisArg, argumentsList) {
                    if(thisArg && get.itemtype(thisArg) === 'player') {
                        const player = thisArg;
                        const reason = argumentsList[0];
                        const dyingNum = player.getDyingNum();
                        if (player.nodying || player.hp > dyingNum || player.isDying()) {
                            return;
                        }
                        let next = game.createEvent("dying");
                        next.player = player;
                        next.reason = reason;
                        if (reason && reason.source) {
                            next.source = reason.source;
                        }
                        next.setContent("dying");
                        next.filterStop = function() {
                            if (this.player.hp > dyingNum || this.nodying) {
                                delete this.filterStop;
                                return true;
                            }
                        };
                        return next;
                    } else {
                        return Reflect.apply(target, thisArg, argumentsList);
                    }
                }
            });
            const createDyingNumRule = () =>{
                const result = [];
                const funclist = [
                    'addSkill','removeSkill',
                    'addSkillBlocker','removeSkillBlocker',
                    'enableSkill','disableSkill',
                    //'tempBanSkill'//这是什么小零食啊喂
                ];
                const orgainalPlayer = lib.element.Player.prototype;
                for(const item of funclist) {
                    if(!orgainalPlayer[item] || typeof orgainalPlayer[item] !== 'function') continue;
                    const createName = "_ThunderAndFire_DyingNum_" + item;
                    if(!extLib.storage[createName]) extLib.storage[createName] = lib.element.Player.prototype[item];
                    lib.element.Player.prototype[item] = new Proxy(extLib.storage[createName], {
                        apply(target, thisArg, argumentsList) {
                            const result = Reflect.apply(target, thisArg, argumentsList);
                            if(get.itemtype(thisArg) === "player") {
                                const evt = _status.event;
                                if(evt && get.itemtype(evt) ==='event') {
                                    let next = game.createEvent("changeDyingNum_ext");
                                    next.player = thisArg;
                                    next.type = item;
                                    next.reason = _status.event;
                                    _status.event.next.remove(next);
                                    _status.event.after.unshift(next);
                                    next.setContent(async function (event, trigger, player) {
                                        const dyingNum = player.getDyingNum();
                                        if(dyingNum && typeof dyingNum === "number" && dyingNum !== 0) {
                                            player.markSkill('_ThunderAndFire_updateDyingNumMark');
                                            const checkGoDying = () => {
                                                if (player.nodying || player.hp > dyingNum || player.isDying()) return false;
                                                return true;
                                            };
                                            if(checkGoDying()) await player.dying(event.reason);
                                        } else {
                                            player.unmarkSkill('_ThunderAndFire_updateDyingNumMark');
                                        }
                                    });
                                }
                            }
                            return result;
                        }
                    });
                    result.push(item);
                }
                return result;
            };
            const result = createDyingNumRule();
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    /**代理两个filter 雷闪相关设定 以及银竹离火SE孙鲁班水桶效应规则*/
    async setExtSkillBlockerRule(){//联机BUG已测
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            const newProxy = (info, skillid)  => {
                if(!info.skillBlocker) return [];
                const originalSkillBlocker = '_extSkill_blocker_' + skillid;
                if(!extLib.storage[originalSkillBlocker]) extLib.storage[originalSkillBlocker] = info.skillBlocker;
                info.skillBlocker = new Proxy(extLib.storage[originalSkillBlocker], {
                    apply(target, thisArg, argumentsList) {
                        let result = Reflect.apply(target, thisArg, argumentsList);
                        let skill, player;
                        for (let i = 0; i < argumentsList.length; i++) {
                            if(get.itemtype(argumentsList[i]) === "player") {
                                player = argumentsList[i];
                            } else if(typeof argumentsList[i] === "string") {
                                skill = argumentsList[i];
                            }
                        }
                        if (!player || !skill) return result;
                        if(player._extSkillBlockers && player._extSkillBlockers.includes(skill)) {
                            if (result === true) result = false;
                        }
                        return result;
                    }
                });
                const intro = info.intro;
                if (intro) {
                    const originalContent = intro.content;
                    if (originalContent && typeof originalContent === 'function') {
                        intro.content = function (...args) {
                            const argumentsList = Array.from(args);
                            let player;
                            for (let i = 0; i < argumentsList.length; i++) {
                                if(get.itemtype(argumentsList[i]) === "player") {
                                    player = argumentsList[i];
                                }
                            }
                            if (!player) return originalContent.apply(this, args);
                            const dislist = player.getSkills(null, false, false).filter(item => {
                                return info.skillBlocker(item, player);
                            });
                            if(dislist.length) return "已失效技能：" + get.translation(dislist);
                            return "无失效技能";
                        }
                    }
                }
                return [extLib.storage[originalSkillBlocker], info.skillBlocker, info.intro];
            };
            let skillBlockers = [];
            const allSkills = [...new Set(Object.keys(lib.skill).concat(lib.skill.global))];
            for(const skill of allSkills) {
                const info = get.info(skill);
                if(!info) continue;
                const skillBlocker = info.skillBlocker;
                if (skillBlocker && typeof skillBlocker === 'function') {
                    if(!skillBlockers.includes(skill)) skillBlockers.push(skill);
                    const result = newProxy(lib.skill[skill], skill);
                }
                const subSkill = info.subSkill;
                if(subSkill && typeof subSkill === 'object') {
                    for(const sub in subSkill) {
                        const item = subSkill[sub];
                        if(typeof item !== 'object') continue;
                        if(item.skillBlocker && typeof item.skillBlocker === 'function') {
                            const subSkillName = skill + '_' + sub;
                            if(!skillBlockers.includes(subSkillName)) skillBlockers.push(subSkillName);
                            const result = newProxy(lib.skill[skill].subSkill[sub], subSkillName);
                        }
                    }
                }
            }
            if(!extLib.storage['_ThunderAndFire_filterTrigger']) extLib.storage['_ThunderAndFire_filterTrigger'] = lib.filter.filterTrigger;
            lib.filter.filterTrigger = new Proxy(extLib.storage['_ThunderAndFire_filterTrigger'], {
                apply(target, thisArg, argumentsList) {
                    let player;
                    for (let i = 0; i < argumentsList.length; i++) {
                        const arg = argumentsList[i];
                        if(get.itemtype(arg) === "player") {
                            player = arg;
                            break;
                        }
                    }
                    if(player) {
                        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin) {
                            player.changeExtSkillBlockers();
                        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin);
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                }
            });
            if(!extLib.storage['_ThunderAndFire_filterEnable']) extLib.storage['_ThunderAndFire_filterEnable'] = lib.filter.filterEnable;
            lib.filter.filterEnable = new Proxy(extLib.storage['_ThunderAndFire_filterEnable'], {
                apply(target, thisArg, argumentsList) {
                    let player;
                    for (let i = 0; i < argumentsList.length; i++) {
                        const arg = argumentsList[i];
                        if(get.itemtype(arg) === "player") {
                            player = arg;
                            break;
                        }
                    }
                    if(player) {
                        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin) {
                            player.changeExtSkillBlockers();
                        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin);
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                }
            });
            if(!extLib.storage['_ThunderAndFire_waterjiaoman']) extLib.storage['_ThunderAndFire_waterjiaoman'] = lib.element.Player.prototype.removeSkill;
            lib.element.Player.prototype.removeSkill = new Proxy(extLib.storage['_ThunderAndFire_waterjiaoman'], {
                apply(target, thisArg, argumentsList) {
                    if(thisArg.hasSkill('waterjiaoman')){
                        const skills = [];
                        for (let i = 0; i < argumentsList.length; i++) {
                            if(typeof argumentsList[i] === "string") {
                                skills.push(argumentsList[i]);
                            } else if(Array.isArray(argumentsList[i]) && argumentsList[i].every(item => typeof item === "string")) {
                                skills.push(...argumentsList[i]);
                            }
                        }
                        const ownedSkills = thisArg.countSkills();
                        const setSkills = ["waterzenhui","waterxieming","waterfuxiong","waterzhanqing"];
                        const getSetSkills = skills.filter(skill => ownedSkills.includes(skill) && setSkills.includes(skill));
                        const otherSkills = skills.filter(skill => ownedSkills.includes(skill) && !setSkills.includes(skill));
                        if (getSetSkills.length) {
                            const next = game.createEvent('removeSkill_diy');
                            next.player = thisArg;
                            next.num = getSetSkills.length;
                            next.removeSkill_diy = getSetSkills;
                            next.setContent(async function (event, trigger, player) {
                                const getSetSkills = event.removeSkill_diy;
                                player.logSkill('waterjiaoman');
                                for (const skill of getSetSkills) {
                                    const markNum = player.countMark('waterjiaoman');
                                    switch (skill) {
                                        case "waterzenhui":
                                            if (markNum > 15) {
                                                const num = markNum - 15;
                                                player.removeMark('waterjiaoman', num);
                                            }
                                            const lists1 = ["waterxieming","waterfuxiong","waterzhanqing"];
                                            for (const list of lists1) {
                                                if (player.hasSkill(list,null,null,false)) await player.removeSkill(list);
                                            }
                                            break;
                                        case "waterxieming":
                                            if (markNum > 20) {
                                                const num = markNum - 20;
                                                player.removeMark('waterjiaoman', num);
                                            }
                                            const lists2 = ["waterfuxiong","waterzhanqing"];
                                            for (const list of lists2) {
                                                if (player.hasSkill(list,null,null,false)) await player.removeSkill(list);
                                            }
                                            break;
                                        case "waterfuxiong":
                                            if (markNum > 50) {
                                                const num = markNum - 50;
                                                player.removeMark('waterjiaoman', num);
                                            }
                                            if (player.hasSkill("waterzhanqing",null,null,false)) await player.removeSkill("waterzhanqing");
                                            break;
                                        case "waterzhanqing":
                                            if (markNum > 75) {
                                                const num = markNum - 75;
                                                player.removeMark('waterjiaoman', num);
                                            }
                                            break;
                                        default:
                                            break;
                                    }
                                }
                            });
                        } else if (otherSkills.length && thisArg.hasSkill('waterjiaoman')) {
                            const { updateMark } = get.info('waterjiaoman');
                            thisArg.logSkill('waterjiaoman');
                            updateMark(thisArg, 15 * otherSkills.length);
                        }
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                },
            });
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    //-------------以下为扩展配置项相关
    async setThunderAndFire_characterDisabled(){//3.1　武将AI禁选设置
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_characterDisabled']) extLib.storage['_ThunderAndFire_characterDisabled'] = lib.filter.characterDisabled;
            const allNames = extGet.yzlhCharacters(false);
            const setDisabled = extGet.yzlhCharacters(['雾山五行','异构Boss','将灵专属','测试专属','镜花水月'],false);
            lib.filter.characterDisabled = new Proxy(extLib.storage['_ThunderAndFire_characterDisabled'], {
                apply: function (target, thisArg, argumentsList) {
                    const lists = argumentsList;
                    if (Array.isArray(lists)) {
                        if(lists.some(item => setDisabled.includes(item))) return true;
                        const configValue = game.getExtensionConfig("银竹离火", "TAFset_characterDisabled");
                        if(configValue && lists.some(item => allNames.includes(item)))  return true;
                        return Reflect.apply(target, thisArg, argumentsList);
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                },
            });
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_prefix(){//3.2　武将前缀设置
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            const prefixStyles = {
                "#EE9A00": ["天弓", "皓月"],
                "#0088CC": ["银竹"],
                "#FF2400": ["离火"],
                "#48D1CC": ["临泽"],
                "#AFEEEE": ["玉蝶"],
                "#28e3ce": ["MJ"],
                "#ee9ac7": ["轩辕", "容成", "申屠", "闻人", "公仪", "五行", "SE","蝶","喵"],
                "#000000": ["归元","测试","爆料","EX","灵"],
            };
            for (const color in prefixStyles) {
                const texts = prefixStyles[color];
                for (const txt of texts) {
                    const nature = color === "#EE9A00" ? "#000000" : 
                                color === "#0088CC" || color === "#FF2400" || color === "#AFEEEE" ? "#000000" :
                                color === "#48D1CC" ? "#000000" :
                                color === "#ee9ac7" ? "#000000" : "#EE9A00";
                    const nameLength = txt.length;
                    lib.namePrefix.set(txt, { 
                        getSpan: () => {
                            const span = document.createElement("span"), style = span.style;
                            style.writingMode = style.webkitWritingMode = "horizontal-tb";
                            style.fontFamily = "KaiTi, '楷体', STKaiti, sans-serif";
                            style.transform = "scaleY(1)";
                            style.fontSize = nameLength > 1 ? (/^[a-zA-Z]+$/.test(txt) ? "12px" : (/^[\u4e00-\u9fa5]+$/.test(txt) ? "10px" : "11px")) : "15px";
                            style.color = color;
                            style.textShadow = "-1px -1px 0 " + nature + ", 1px -1px 0 " + nature + ", -1px 1px 0 " + nature + ", 1px 1px 0 " + nature;
                            style.fontWeight = "bold";
                            style.letterSpacing = nameLength > 1 ? "-0.5px" : "0";
                            span.textContent = txt;
                            return span.outerHTML;
                        },
                    });
                }
            }
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_gifs(){//3.3　武将局内动态背景
        game.broadcastAll(function(HTMLDivElement, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            HTMLDivElement.prototype.ThunderAndFireGifSet = function (bg = '', pos = {}, time = 10000, func = null) {
                const that = this;
                game.broadcastAll(function (that) {
                    const img = document.createElement('div');
                    img.style.backgroundImage = `url(${bg}?${Math.random()})`;
                    img.style.backgroundSize = 'cover';
                    Object.assign(img.style, pos);
                    that.appendChild(img);
                    setTimeout(function () {
                        if (func) {
                            func(img);
                        } else {
                            img.remove();
                        }
                    }, time);
                }, that);
            };
        }, HTMLDivElement, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_skillTips(){//3.6　武将技能悬浮显示丨自动重启
        const config = game.getExtensionConfig("银竹离火", "TAFset_SkillsTips");
        if(!config) return;
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status) {
            //规则标签
            const 濒死临界值 = extLib.yzlhSkillTips('TAF_dyingNum');
            const 阵法规则 = extLib.yzlhSkillTips('TAF_Card_zhenfa_rule');
            const 入魔 = extLib.yzlhSkillTips('olrumo');
            const 技能 = extLib.yzlhSkillTips('boss_gainSkill_rule');
            //司马懿
            const 魏 = extLib.yzlhSkillTips('sunquanmou_wei');
            const 蜀 = extLib.yzlhSkillTips('sunquanmou_shu');
            const 吴 = extLib.yzlhSkillTips('sunquanmou_wu');
            const 雄奕 = extLib.yzlhSkillTips('sunxiongyi_gai');
            //司马昭
            const 随机应变 = extLib.yzlhSkillTips('TAF_suijiyingbian');
            //曹操、孙权、刘备、张角
            const 飞影 = extLib.yzlhSkillTips('thunderfeiying_gai');
            const 的卢 = extLib.yzlhSkillTips('firedilu_gai');
            const 玉龙 = extLib.yzlhSkillTips('wateryulong_gai');
            const 策电 = extLib.yzlhSkillTips('icecedian_gai');
            const 结义 = extLib.yzlhSkillTips('firejieying_jieyi');
            const 权道 = extLib.yzlhSkillTips('waterquanshu_quandao');
            //郭嘉
            const 十胜十败 = extLib.yzlhSkillTips('thundertenwintenlose');
            const 论势 = extLib.yzlhSkillTips('thunderlunshi_gai');
            const 遗计 = extLib.yzlhSkillTips('thunderyiji');
            //诸葛亮
            const 转阵 = extLib.yzlhSkillTips('starszhuanzhen_x');
            const 四象技 = extLib.yzlhSkillTips('四象技', `<li>四象技<li>〖玄武〗:${get.translation('starsxuanwu_info')}<li>〖青龙〗:${get.translation('starsqinglong_info')}<li>〖朱雀〗:${get.translation('starszhuque_info')}；<li>〖白虎〗:${get.translation('starsbaihu_info')}`);
            //周瑜
            const 琴音 = extLib.yzlhSkillTips('moon_qingyin',false);
            const 棋势 = extLib.yzlhSkillTips('moon_qishi');
            const 书笔 = extLib.yzlhSkillTips('moon_shubi',false);
            const 画意 = extLib.yzlhSkillTips('moon_huayi');
            //曹纯
            const 攻伐 = extLib.yzlhSkillTips('thundershanjia_gongfa');
            const 御守 = extLib.yzlhSkillTips('thundershanjia_yushou');
            //鲍三娘
            const 镇武使用 = extLib.yzlhSkillTips('firezhenwux');
            const 镇南X = extLib.yzlhSkillTips('firezhennanx');
            //赵襄
            const 龙魂 = extLib.yzlhSkillTips('TAFlonghun');
            const 绝骑 = extLib.yzlhSkillTips('firejueqi');
            const 翼弓 = extLib.yzlhSkillTips('fireyigong');
            //姜维
            const 燃己 = extLib.yzlhSkillTips('fireranji');
            //孙策
            const 英魂 = extLib.yzlhSkillTips('wateryinghun');
            //孙尚香
            const 淑任使用 = extLib.yzlhSkillTips('watershurenx');
            const 飒然X = extLib.yzlhSkillTips('watersaranx');
            //貂蝉
            const 贪 = extLib.yzlhSkillTips('tanbuffx');
            const 嗔 = extLib.yzlhSkillTips('chenbuffx');
            const 痴 = extLib.yzlhSkillTips('chibuffx');
            const 戾 = extLib.yzlhSkillTips('libuffx');
            const 疑 = extLib.yzlhSkillTips('yibuffx');
            //张琪瑛
            const 法箓 = extLib.yzlhSkillTips('icefaluxx');
            const 法箓锦囊 = extLib.yzlhSkillTips('icefaluTricks');
            //曹婴
            const 归心 = extLib.yzlhSkillTips('icelingren_guixin');
            const 行殇 = extLib.yzlhSkillTips('icelingren_xingshang');
            //神姜维
            const 孤悬弃置 = extLib.yzlhSkillTips('fireguxuanDis');
            const 星阵 = extLib.yzlhSkillTips('firejwxz');
            const 回天 = extLib.yzlhSkillTips('firejwhtx');
            //神姜太虚
            const 神王净土 = extLib.yzlhSkillTips('TAFshenwangjingtu');
            //魔赵云
            const 危疆 = extLib.yzlhSkillTips('TAFweijiang');
            const 绝驰 = extLib.yzlhSkillTips('TAFjuechi');
            //SE孙鲁班
            const 谮毁 = extLib.yzlhSkillTips('waterzenhui');
            const 挟名 = extLib.yzlhSkillTips('waterxieming');
            const 赴凶 = extLib.yzlhSkillTips('waterfuxiong');
            const 斩情 = extLib.yzlhSkillTips('waterzhanqing');
            //SE姜维
            const 九伐 = extLib.yzlhSkillTips('firejiufa');
            const 挑衅 = extLib.yzlhSkillTips('firetiaoxin');
            //BOSS神吕布
            const 神锋 = extLib.yzlhSkillTips('TAF_shenfeng');
            const 烈杵 = extLib.yzlhSkillTips('TAF_liechu');
            const 伏魔 = extLib.yzlhSkillTips('TAF_fumo');
            const 金刚 = extLib.yzlhSkillTips('TAF_jingang');
            const 神戟 = extLib.yzlhSkillTips('TAF_shenji');
            //BOSS神鬼高达
            const 旋风 = extLib.yzlhSkillTips('TAF_boss_xuanfeng');
            const 完杀 = extLib.yzlhSkillTips('TAF_boss_wansha');
            const 强袭 = extLib.yzlhSkillTips('TAF_boss_qiangxi');
            const 铁骑 = extLib.yzlhSkillTips('TAF_boss_tieji');
            //八门金锁
            const 惊门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_jing');
            const 开门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_kai');
            const 休门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_xiu');
            const 生门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_sheng');
            const 伤门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_shang');
            const 杜门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_du');
            const 景门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_jingX');
            const 死门 = extLib.yzlhSkillTips('TAF_bamenjinsuo_si');
            const yzlhSkillTips = {
                //司马懿
                sunquanmou: `锁定技：<br>　　初始手牌上限为一，每拥有一个势力标记加一；回合结束后摸一张牌。对应的势力标记为：「${魏}丨${蜀}丨${吴}」，并拥有独立的效果。`,
                sunpingling: `${get.poptip('changeGroupSkill')}「魏丨晋」：<br>　　每轮限一次，当一名角色进入濒死状态时，你将依次获得「${魏}丨${蜀}丨${吴}」标记，并回复一点体力摸当前已拥有「势力标记数」张牌；当获得全部势力标记时：增加一点体力值上限、势力调整至「晋」、修改「${雄奕}」。`,
                //司马昭
                sunzhaoxin: `锁定技：<br>　　你的红桃手牌始终对其他角色可见，且视为拥有「应变」效果；当一名角色使用或打出一张〖${随机应变}〗时，于此回合内：你区域内同此牌的花色均视为红桃，且其他角色计算与你的距离时增加一。`,
                //曹操、孙权、刘备、张角
                thunderhujia: `主公技：<br>　　①每轮限一次，当你进入濒死状态时，你可以对一名其他魏势力角色造成一点伤害，其并将区域内牌数调整至其体力值上限，然后你回复体力至一点；②修改〖${飞影}〗。`,
                firejieying: `主公技：<br>　　①游戏进场时/当一名角色回合开始或结束时，若场上存在未拥有〖${结义}〗的其他蜀势力角色，使其获得〖${结义}〗；②修改〖${的卢}〗、〖昭仁〗界改为神。`,
                waterquanshu: `主公技：<br>　　①游戏进场时/当一名角色回合开始或结束时，若场上存在未拥有〖${权道}〗的其他吴势力角色，使其获得〖${权道}〗；②修改〖${玉龙}〗。`,
                icehuangtian: `主公技：<br>　　①你延时锦囊卡的判定效果反转；当一名角色判定牌生效前，你可随机观看场上每名角色至多一张手牌，然后打出其中一张代替之，并随机摸一张点数2-9之间的牌；②修改〖${策电}〗。`,
                //郭嘉
                thunderqizuo: `锁定技：<br>　　游戏进场/每轮游戏开始时，将十张〖${十胜十败}〗加入牌堆/将一张〖${十胜十败}〗置入判定区；每当一张〖${十胜十败}〗进入弃牌堆时，摸一张牌；区域内牌的点数不大于十，且场上玩家手牌区域的〖${十胜十败}〗始终对你可见，手牌上限 + 场上判定区牌总数至多为四。`,
                thunderlunshi: `　　当一名其他角色判定生效后，若判定结果为非〖${十胜十败}〗生效结果，则你判定一次〖${十胜十败}〗效果：若判定失败，则可令至多场上魏势力人数名角色各摸你已损失体力值数张牌(至少为一至多为五)；你于本局游戏发动三次本技能后获得〖${遗计}〗，并修改〖${论势}〗。`,
                thunderjiding: `限定技：<br>　　当你即将死亡时，你可以选择一名其他角色，令其增加一点体力值上限，回复一点体力，并获得你区域内全部牌，最后获得〖${遗计}〗。`,
                //诸葛亮
                starszhuanzhen: `持恒技：<br>　　每当缺失完整两仪后/每当缺失完整四象后/每当八阵数缺七的倍数后「整局游戏不重复」，你可以选择失去/回复/失去一点体力，重新「${转阵}」。`,
                starssixiang: `　　当一名其他角色受到伤害时，若其「${四象技}」小于贰，你可令其随机获得一张四象牌并移除一象，其获得对应「${四象技}}」直到其下个回合结束；若场上存在其他蜀势力角色或首次脱离濒死状态后，将其他角色改为角色。`,
                //周瑜
                moonyingzi: `锁定技：<br>　　当你获得卡牌后，若获得的卡牌中对照原手牌中相同花色牌无「${琴音}丨${棋势}丨${书笔}丨${画意}」对应标签，将获得的卡牌中第一张添加之；你的标签牌不计入手牌上限。`,
                moonyingmou: `　　当你失去卡牌后，若失去的卡牌中含有「${琴音}丨${棋势}丨${书笔}丨${画意}」对应标签，每回合每项限「体力值：奇数:贰丨偶数:壹」次，你执行对应标签项。`,
                //曹纯
                thundershanjia: `锁定技、转换技：<br>　　游戏登场/回合结束时，武将牌翻面(正为阳/反为阴)，阳：解除横置获得〖${攻伐}〗，每轮限两次，立即进入你的回合；阴：进入横置获得〖${御守}〗，每轮限两次，受到一点无来源的⚡伤害。`,
                //鲍三娘
                firezhenwu:`　　当你不以此法受到或造成一点伤害后，可随机亮出牌堆中至多三张牌，然后选择「${镇武使用}」其中至多一张牌。若以此法令一名角色进入濒死状态，此技能失效至该回合结束。`,
                firezhennan:`　　每轮限一次，当一名角色进入濒死状态时，你可回复一点体力或摸一张牌，然后该回合结束后立即进入你的回合：〖镇南〗的回合内获得牌均添加「镇南」标签，并可将「镇南」牌当作任意伤害牌使用或打出(每种牌名限一次，无距离限制且无视防具)；该回合结束时，你回复${镇南X}点体力，无法回复体力时改为摸剩余点数张牌。`,
                //赵襄
                firefengpo: `　　当你使用基本牌指定目标后或成为基本牌的目标后，获得一枚「凤魄」标记；你可以弃置一枚「凤魄」标记来发动〖${龙魂}〗。`,
                firehunyou: `锁定技：<br>　　①额定摸牌数量为3；你的手牌上限+2；计算与其他角色距离时-1；<br>　　②出牌阶段开始时，若你的「凤魄」标记数不小于五，则弃置所有「凤魄」标记并回复一点体力摸两张牌，然后获得〖${绝骑}〗〖${翼弓}〗直到本回合结束。`,
                //姜维
                firelinyan: `${get.poptip('changeGroupSkill')}「蜀丨群」：<br>　　当一张或多张「非伤害」标签牌进入弃牌堆时，若有未记录的牌名则记录之，每当记录大于等于「叁」的一个倍数时，你可选择一个未选择过的记录牌名获得一张同名牌并展示之，若如此做执行以下可执行项：<br>　　①若此牌点数小于记录数，你回复一点体力；<br>　　②令一名其他角色交予你一张牌，若此牌点数小于展示牌点数，则对其造成一点🔥伤害，否则其摸一张牌；<br>　　③当记录数量大于等于「玖」时：势力切换至「群」、获得〖${燃己}〗、本技能失效至脱离濒死状态后反向执行此项，并重置〖麟焱〗。`,
                //孙策
                waterhunzi: `锁定技，${濒死临界值}始终为-4；无初始手牌及摸牌阶段且手牌上限始终为0，计算与其他角色距离时-1；你可将牌堆顶/底的至多${extLib.yzlhSkillTips('waterhunzi_xx')}/${extLib.yzlhSkillTips('waterhunzi_yy')}张如手牌般使用或打出。`,
                waterhunyou: `每回合首次体力值变化后，你可将牌堆底至多${extLib.yzlhSkillTips('waterhunzi_xx')}张牌以任意顺序置于牌堆顶，然后可选择一其他名角色对其发动〖${extLib.yzlhSkillTips('wateryinghun')}〗；最后交换本技能、〖${extLib.yzlhSkillTips('waterhunzi')}〗及〖${extLib.yzlhSkillTips('wateryinghun')}〗技能描述中的“${extLib.yzlhSkillTips('waterhunzi_xx')}”与“${extLib.yzlhSkillTips('waterhunzi_yy')}”。`,
                wateryinghun:`出牌阶段限一次，若你已受伤则你可选择一名其他角色令其执行一项：①其摸${extLib.yzlhSkillTips('waterhunzi_xx')}张牌；②其弃${extLib.yzlhSkillTips('waterhunzi_yy')}张牌。若该角色因此摸牌/弃牌后，区域内牌数多于七张，则其受到一点🔥/❄️伤害。`,
                //孙尚香
                watershuren:`　　出牌阶段限一次，你可废除一个装备栏，并随机亮出牌堆至多三张牌：你选择其中一张牌「${淑任使用}」，并可选择一名其他角色获得其中一张牌。若此装备栏有牌则此技能视为未发动过并恢复1点体力，若以此法令一名角色进入濒死状态，此技能失效至该回合结束。`,
                watersaran:`　　计算与其他角色的距离时-${飒然X}；你受到或造成一点伤害后，从牌堆或弃牌堆中随机使用一张装备牌，若有废除的装备栏可先选择一个装备栏恢复；回合结束时，摸${飒然X}张牌。`,
                //貂蝉
                icelijian: `　　当一名其他角色第奇数/偶数次造成伤害后，若此时为其回合内，每回合每项限三次：①你可交予其一张手牌，若其该回合再次造成伤害后，其摸此牌名字数张牌，你摸此牌花色序数张牌；②你可令其从「${贪}丨${嗔}丨${痴}丨${戾}丨${疑}」技能中随机获得未拥有的一个技能，直到其下个回合结束(每名角色至多拥有三个)。`,
                icebiyue: `锁定技：<br>　　你的手牌上限 + 场上群势力人数；回合开始/回合结束时，摸场上拥有debuff角色数/摸场上「${贪}丨${嗔}丨${痴}丨${戾}丨${疑}」技能数张牌。`,
                //张琪瑛
                icefalu: `转换技：<br>　　每轮每种花色限一次，你可将一张牌当作任意一张〖${法箓锦囊}〗使用或打出，并随机观看牌堆中不同颜色至多各两张牌：阳，将红/黑色牌以任意顺序置于牌堆顶/底；阴，将黑/红色牌以任意顺序置于牌堆顶/底。以此法放置的牌称为「${法箓}」，然后〖${法箓锦囊}〗进入下一循环组。`,
                //曹婴
                icelingren: `${get.poptip('changeGroupSkill')}「群丨魏」：<br>　　当你使用带有「伤害」标签的牌指定目标后，你可以猜测其中的一个目标的手牌中是否有「基本牌丨锦囊牌丨装备牌」，若猜中的项目数：≥1：你摸一张牌，此牌对该角色的伤害+1；≥2：你摸一张牌，并获得〖${归心}〗，直到你的下回合开始；≥3：你摸一张牌，并获得〖${行殇}〗并将势力转换至「魏」直到你的下回合开始。然后本技能失效至该回合结束。`,
                //神姜维
                fireguxuan: `　　你的手牌上限始终为已损失体力值数；当你成为其他角色使用锦囊牌的目标后，你可弃置自身每个区域至多一张牌，然后选择「${孤悬弃置}」场上其他角色对应区域一张牌。`,
                firexingzhen: `　　场上其他所有玩家若有手牌，则手牌中的〖${星阵}〗牌不少于一张，且〖${星阵}〗牌始终对你可见；你的回合外/内，你可如手牌般使用或打出〖${星阵}〗牌中的基本牌/锦囊牌，然后此牌来源摸一张牌。`,
                firehuitian: `　　每轮游戏开始时，或每回合结束时，若有角色于本回进入过濒死状态，你须执行至多「${回天}」个可执行项：1.对一名其他角色造成X点火焰伤害；2.摸一张牌回复X点体力；3.体力上限+X，并获得一个额外的回合。`,
                //神姜太虚
                TAFjingtu: `持恒技，战场技：<br>　　任意一名角色每轮前四次使用牌结算后，你摸一张牌称为〖净土〗，至多拥有四张〖净土〗牌，超过则随机调整至四张：①若此时士气值小于〖拾叁〗，则增加一点士气值；②当士气值达到全场势力数的一半时(向上取整)，进入「${神王净土}」状态。`,
                //魔赵云
                TAFqingqu: `限定技，每个准备阶段，本局游戏若你进入过濒死状态，你可摸张一牌，并将体力值回复至上限，然后获得技能〖${危疆}〗〖${绝驰}〗。`,
                //魔吕布
                TAFjuemou: `锁定技，当你使用非〖${extLib.yzlhSkillTips('juedou')}〗的普通锦囊牌指定目标时，若其中有其他角色，改为对这些目标使用〖${extLib.yzlhSkillTips('TAFjuemouSha')}〗。`,
                //
                //SE孙鲁班
                waterjiaoman: `锁定技：<br>　　①登场时获得15点权欲值；当你获得卡牌及失去装备后，或当一名角色失去技能后，或当一名角色受到非实体卡牌伤害后：获得对应「10/15/20」点「权欲」值(上限为99)。②若「权欲」值不小于25/50/75/99，你视为拥有对应技能〖${谮毁}〗〖${挟名}〗〖${赴凶}〗〖${斩情}〗；③你的手牌上限 + 武将牌上的技能数。`,
                //SE姜维
                firexianzhi: `　　其他角色回合结束时，若你本回合未发动过〖${九伐}〗，你可摸两张牌并与其依次对对方发动〖${挑衅}〗。`,
                //BOSS神吕布
                TAF_hulao_xiuluo: `绝恒技，①登场时，从〖${神锋}〗〖${烈杵}〗〖${伏魔}〗〖${金刚}〗中随机获得一个技能；②体力值首次降至〖初始体力值〗的三分之二及以下后，随机获得剩余未获得的一个技能，当前事件结算完毕后，立即进入你的回合；③体力值首次降至〖初始体力值〗的三分之一及以下后，获得〖${神戟}〗，当前事件结算完毕后，立即进入你的回合。`,
                //BOSS神鬼高达
                TAF_boss_jiwu:'绝恒技，出牌阶段，可弃置一张本回合未以此法弃置过的花色牌，然后获得对应技能直到本回合结束：♦：〖'+旋风+'〗；♣：〖'+完杀+'〗；♥：〖'+强袭+'〗；♠：〖'+铁骑+'〗。',
                //BOSS孙悟空
                TAF_boss_bianhua:`绝恒技，${extFunction.setColor(`回合开始前/阶段开始前/回合结束前，出牌阶段限一次：你从含有对应阶段信息/回合信息，且不同势力至多一名武将中(每72般变化前不重复)，`)}随机选择随机获得一名武将的全部${技能}直到下个变化开始前；若以此法进行了72般变化后，你横置全场所有角色并受到三点无来源的⚡伤害。`,
                //BOSS杨戬
                TAF_boss_xuangong:`绝恒技，${濒死临界值}始终为-8；体力值/手牌上限始终为9/5，无摸牌阶段且手牌数无法超过5张，并可将牌堆顶/底的至多2/2张如手牌般使用或打出。${extLib.yzlhSkillTips('boss_xuangongxy')}，随机使用一位武将牌上的同时机${技能}。`,
                TAF_boss_yjshenwu:`绝恒技，其他角色回合结束后，你获得一个额外回合：〖神武〗回合的出牌阶段开始时，随机装备一张${extLib.yzlhSkillTips('yjshenwu_equips')}并替换原装备，然后可选择使用一张${extLib.yzlhSkillTips('yjshenwu_gongfa')}牌。`,
                TAF_boss_yjshenzhi:`绝恒技，任意一名其他角色，每累计造成9点伤害后/每轮首次脱离濒死状态后，若其未被神犬〖${extLib.yzlhSkillTips('yjshenzhi_xiaotian')}〗暂时咬定，则你可召唤之并咬定该角色。`,
                //八门金锁
                TAF_bamenjinsuo: `　　遵循「${阵法规则}」，出牌阶段，对场上至多八名角色使用(以使用者座次开始依次结算)，为生效角色每人分配一张八门阵法效果牌：「${惊门}丨${开门}丨${休门}丨${生门}丨${伤门}丨${杜门}丨${景门}丨${死门}」。`,
            };
            for(const name in yzlhSkillTips) {
                lib.translate[name + '_info'] = yzlhSkillTips[name];
                if(!lib.skill[name]) continue;
                if(!lib.skill[name].derivation) continue;
                if(name === 'waterjiaoman') {
                    lib.skill[name].derivation = ["waterjiaoman_FAQ"];
                } else {
                    lib.skill[name].derivation = [];
                }
            }
            //lib.skill['TAFqingqu'].derivation = [];
        }, extLib, extFunction, extGame, extGet, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_rank(){//武将稀有度设置 - 已取消配置项设置
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            const setlegend = extGet.yzlhCharacters([
                '隐忍天弓', '鼎足三分','星河皓月', '神话再临', '魔渊现世',
                '六合归元', '爆料体验','异构Boss', '将灵专属',
                '测试专属',
            ]);
            const setepic = extGet.yzlhCharacters(false).filter(x => !setlegend.includes(x));
            const rarityGroups = {
                junk: [],// 垃圾
                rare: [],// 稀有
                epic: [...setepic],// 史诗
                legend: [...setlegend],// 传说
            };
            for (const rarity in rarityGroups) {
                if (rarityGroups.hasOwnProperty(rarity)) {
                    lib.rank.rarity[rarity].addArray(rarityGroups[rarity]);
                }
            }
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_trySkillAudio(){//技能语音
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_trySkillAudio']) extLib.storage['_ThunderAndFire_trySkillAudio'] = game.trySkillAudio;
            game.trySkillAudio = new Proxy(extLib.storage['_ThunderAndFire_trySkillAudio'], {
                apply(target, thisArg, argumentsList) {
                    let player;
                    for (let i = 0; i < argumentsList.length; i++) {
                        const arg = argumentsList[i];
                        if(get.itemtype(arg) === "player") {
                            player = arg;
                            break;
                        }
                    }
                    if(player) {
                        const skill = argumentsList[0];
                        if(skill && typeof skill === 'string') {
                            if(extGet.yzlhSkills('将灵').includes(skill)) {
                                const fanyi = get.translation(argumentsList[0]);
                                player.$fullscreenpop(fanyi, 'fire');
                            }
                            const { audioList, textList } = player.getYzlhSkinAudio(skill);
                            const boo11 = audioList && Array.isArray(audioList) && audioList.length > 0;
                            const bool2 = textList && Array.isArray(textList) && textList.length > 0;
                            if(boo11 && bool2) {
                                const newtrySkillAudio = (skill, player, directaudio, nobroadcast, skillInfo, args, audioList2, textList2) => {
                                    if (!nobroadcast) game.broadcast(newtrySkillAudio, skill, player, directaudio, nobroadcast, skillInfo, args, audioList2, textList2);
                                    if (!lib.config.background_speak) return;
                                    const info = skillInfo || lib.skill[skill];
                                    if (!info) return;
                                    if (info.direct && !directaudio) return;
                                    if (lib.skill.global.includes(skill) && !info.forceaudio) return;
                                    const audioList = [];
                                    const randomIndex = Math.floor(Math.random() * audioList2.length);
                                    audioList.push(audioList2[randomIndex]);
                                    const taici = textList2[randomIndex];
                                    if(taici && typeof taici === 'string') player.chatVoices_taf(taici);
                                    return game.tryAudio({ audioList });
                                };
                                return newtrySkillAudio(...argumentsList, audioList, textList);
                            }
                            return Reflect.apply(target, thisArg, argumentsList);
                        }
                        return Reflect.apply(target, thisArg, argumentsList);
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                }
            });
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    async setThunderAndFire_tryDieAudio(){//阵亡语音
        game.broadcastAll(function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
            if(!extLib.storage['_ThunderAndFire_tryDieAudio']) extLib.storage['_ThunderAndFire_tryDieAudio'] = game.tryDieAudio;
            game.tryDieAudio = new Proxy(extLib.storage['_ThunderAndFire_tryDieAudio'], {
                apply(target, thisArg, argumentsList) {
                    let player;
                    for (let i = 0; i < argumentsList.length; i++) {
                        const arg = argumentsList[i];
                        if(get.itemtype(arg) === "player") {
                            player = arg;
                            break;
                        }
                    }
                    if(player) {
                        const { audioList, textList } = player.getYzlhSkinAudio('die');
                        const boo11 = audioList && Array.isArray(audioList) && audioList.length > 0;
                        const bool2 = textList && Array.isArray(textList) && textList.length > 0;
                        if(boo11 && bool2) {
                            const newtryDieAudio = (player, audioList2, textList2) => {
                                game.broadcast(newtryDieAudio, player, audioList2, textList2);
                                if (!lib.config.background_speak) return;
                                const audioList = [];
                                const randomIndex = Math.floor(Math.random() * audioList2.length);
                                audioList.push(audioList2[randomIndex]);
                                const taici = textList2[randomIndex];
                                if(taici && typeof taici === 'string') player.chatVoices_taf(taici);
                                return game.tryAudio({ audioList });
                            };
                            return newtryDieAudio(...argumentsList, audioList, textList);
                        }
                        return Reflect.apply(target, thisArg, argumentsList);
                    }
                    return Reflect.apply(target, thisArg, argumentsList);
                }
            });
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
    /**如你所见*/
    async setting(){
        game.broadcastAll(async function(extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status) {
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
            const step1 = async () => {//1.统计无名杀所有卡牌的tag标签、卡牌id
                const names = new Set(), tags = new Set(), allViewAs = [];
                const allViewAsByName = new Map();
                const allCardPacks = lib.cardPack;//所有卡牌包
                for(const packName in allCardPacks) {
                    if(!allCardPacks.hasOwnProperty(packName)) continue;
                    if(packName === 'zhanfa') continue;
                    /**@type {string[]} */
                    const cardNames = allCardPacks[packName];
                    if(!Array.isArray(cardNames) || !cardNames.length) continue;
                    for(const name of cardNames) {
                        const info = lib.card[name];
                        if(!info || typeof info !== 'object' || Object.keys(info).length === 0) continue;
                        if(names.has(name)) continue;
                        const fanyi = lib.translate[name];
                        const fanyi_info = lib.translate[name + "_info"];
                        if(!fanyi || typeof fanyi !== 'string' || fanyi.length === 0) continue;
                        if(!fanyi_info || typeof fanyi_info !== 'string'|| fanyi_info.length === 0) continue;
                        names.add(name);//添加牌名
                        const natures = getNatures(info);
                        const nameGroup = [];
                        if(natures.length) {
                            const list = name === 'sha' ? natures.concat([undefined]) : natures;
                            for(const nature of list) {
                                const Vcard = { name: name, nature: nature, isCard: true };
                                const card = get.autoViewAs(Vcard, "unsure");
                                allViewAs.push(card);
                                nameGroup.push(card);
                            }
                        } else {
                            const Vcard = { name: name, nature: undefined, isCard: true };
                            const card = get.autoViewAs(Vcard, "unsure");
                            allViewAs.push(card);
                            nameGroup.push(card);
                        }
                        if(nameGroup.length) allViewAsByName.set(name, nameGroup);
                        if(info.ai && info.ai.tag) {//统计tag标签
                            const tagMap = info.ai.tag;
                            if(typeof tagMap !== 'object') continue;
                            for(const tag in tagMap) {
                                if(!tagMap.hasOwnProperty(tag)) continue;
                                if(tags.has(tag)) continue;
                                let value = tagMap[tag];
                                if(typeof value === 'number') {
                                    tags.add(tag);
                                } else if(typeof value === 'function') {
                                    tags.add(tag);
                                }
                            }
                        }
                    }
                }
                if(!extLib.countMap) extLib.countMap = {};
                extLib.countMap['cardTags'] = [...tags];
                extLib.countMap['cardNames'] = [...names];
                extLib.countMap['allViewAs'] = [...allViewAs];
                extLib.countMap['allViewAsByName'] = allViewAsByName;
            };
            const step2 = async () => {//2.为扩展卡牌 雷闪、冰闪、火闪 加入本体新增的设定map映射列表中
                const damagelists = lib.respondMap?.damage;
                if (damagelists) {
                    const cardslist = ['TAF_leishan', 'TAF_huoshan', 'TAF_bingshan']
                    lib.respondMap?.damage.push(...cardslist);//本体新增2025年7月9日
                }
            };
            const step3 = async () => {//3.提前创建viewAsToUse事件函数内部传参技能的翻译
                const translateViewAsToUse = async () =>{
                    async function noname_viewAsToUse() {
                        const getViewAsToUse = Object.keys(lib.skill).filter(skill => {
                            const fanyi1 = lib.translate[skill];
                            const fanyi2 = lib.translate[skill + "_info"];
                            return typeof fanyi1 === 'string' && typeof fanyi2 === 'string';
                        });
                        return getViewAsToUse;
                    };
                    const getViewAsToUse = await noname_viewAsToUse();
                    if (getViewAsToUse.length > 0) {
                        for (const skill of getViewAsToUse) {
                            const newName = skill + "viewAsToUse";
                            const newInfo = newName + "_info";
                            const newNametag = newName + "_tag";
                            if (!lib.translate[newName]) lib.translate[newName] = lib.translate[skill];
                            if (!lib.translate[newInfo]) lib.translate[newInfo] = lib.translate[skill + "_info"];
                            const fanyi = lib.translate[skill];
                            if (!lib.translate[newNametag]) lib.translate[newNametag] = `<font color= #EE9A00>${fanyi}</font>`;
                        }
                    }
                    const translateMap = {
                        viewAsToUse:`虚拟牌`,
                        viewAsToUse_info:`虚拟牌`,
                        viewAsToUse_tag:`<font color= #EE9A00>虚拟牌</font>`,
                        cardPile_tag:`<font color= #EE9A00>牌堆</font>`,
                        cp_top_tag:`<font color= #EE9A00>顶</font>`,
                        cp_bottom_tag:`<font color= #EE9A00>底</font>`,
                        discardPile_tag:`<font color= #EE9A00>弃牌堆</font>`,
                        dp_top_tag:`<font color= #EE9A00>弃顶</font>`,
                        dp_bottom_tag:`<font color= #EE9A00>弃底</font>`,
                    };
                    for (const key in translateMap) {
                        if (!lib.translate[key]) lib.translate[key] = translateMap[key];
                    }
                };
                await translateViewAsToUse();
            };
            const step4 = async () => {//4.统计所有武将包ID及翻译、所有卡牌包ID及翻译
                const CharacterNames = lib?.config?.defaultcharacters || [];
                extLib.countCharacterPackMap.defaultPackNames = CharacterNames;
                const CharacterTranslate = {};
                for(const name of CharacterNames) {
                    const value = name + '_character_config';
                    const fanyi = lib.translate[value];
                    if(fanyi && typeof fanyi == 'string') {
                        CharacterTranslate[name] = fanyi.replace(/<[^>]+>/g, '');
                    }
                }
                extLib.countCharacterPackMap.defaultPackTranslate = CharacterTranslate;
                const allCharacterPacks = lib.characterPack;//所有武将包
                extLib.countCharacterPackMap.allPackNames = Object.keys(allCharacterPacks);
                const allCharacterPacktranslate = {};
                for(const name in allCharacterPacks) {
                    const value = name + '_character_config';
                    const fanyi = lib.translate[value];
                    if(fanyi && typeof fanyi == 'string') {
                        allCharacterPacktranslate[name] = fanyi.replace(/<[^>]+>/g, '');
                    }
                }
                extLib.countCharacterPackMap.allPackTranslate = allCharacterPacktranslate;
                //-------------------------------------------------------------------------------
                const CardNames = lib?.config?.defaultcards || [];
                extLib.countCardPackMap.defaultPackNames = CardNames;
                const CardTranslate = {};
                for(const name of CardNames) {
                    const value = name + '_card_config';
                    const fanyi = lib.translate[value];
                    if(fanyi && typeof fanyi == 'string') {
                        CardTranslate[name] = fanyi.replace(/<[^>]+>/g, '');
                    }
                }
                extLib.countCardPackMap.defaultPackTranslate = CardTranslate;
                const allCardPacks = lib.cardPack;//所有卡牌包
                extLib.countCardPackMap.allPackNames = Object.keys(allCardPacks);
                const allCardPacktranslate = {};
                for(const name in allCardPacks) {
                    const value = name + '_card_config';
                    const fanyi = lib.translate[value];
                    if(fanyi && typeof fanyi == 'string') {
                        allCardPacktranslate[name] = fanyi.replace(/<[^>]+>/g, '');
                    }
                }
                extLib.countCardPackMap.allPackTranslate = allCardPacktranslate;
            };
            const step5 = async () => {

            };
            const step6 = async () => {

            };
            const step7 = async () => {

            };
            const step8 = async () => {

            };
            await step1();
            await step2();
            await step3();
            await step4();
            await step5();
            await step6();
            await step7();
        }, extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, lib, game, ui, get, ai, _status);
    },
};
export {
    NewProxy as default
};