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
            const changeSkillTips = (result) =>{
                if(!result || !result.bool) return;
                const pack = result?.info?.pack;
                if(!pack) return;
                const translate = pack.translate;
                if(!translate) return;
                for(const name in translate) {
                    if(name.endsWith('_info')) {
                        const skillName = name.replace('_info','');
                        if(lib.skill[skillName] || lib.card[skillName]) {
                            lib.translate[name] = translate[name].replace(
                                /<noname-poptip poptip = ([^>]+)><\/noname-poptip>/g,
                                (match, id) => extLib.yzlhSkillTips(id)
                            );
                        }
                    } else {
                        if(lib.skill[name] && lib.skill[name].derivation) {
                            if(name === 'waterjiaoman') {
                                lib.skill[name].derivation = ["waterjiaoman_FAQ"];
                            } else {
                                lib.skill[name].derivation = [];
                            }
                        }
                        if(lib.dynamicTranslate[name]){
                            const originalFunc = lib.dynamicTranslate[name];
                            lib.dynamicTranslate[name] = new Proxy(originalFunc, {
                                apply(target, thisArg, argumentsList) {
                                    const result = Reflect.apply(target, thisArg, argumentsList);
                                    if(typeof result === 'string') {
                                        return result.replace(
                                            /<noname-poptip poptip = ([^>]+)><\/noname-poptip>/g,
                                            (match, id) => extLib.yzlhSkillTips(id)
                                        );
                                    } else {
                                        return result;
                                    }
                                }
                            });
                        }
                    }
                }
            };
            const getResult1 = extGet.yzlhPackInfo('银竹离火','character');
            const getResult2 = extGet.yzlhPackInfo('六合归元','character');
            const getResult3 = extGet.yzlhPackInfo('银竹离火',"card");
            const getResult4 = extGet.yzlhPackInfo('将灵装备',"card");
            const getResult5 = extGet.yzlhPackInfo('银竹离火',"mode");
            const list = [getResult1, getResult2, getResult3, getResult4, getResult5];
            for(const item of list) {
                changeSkillTips(item);
            }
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