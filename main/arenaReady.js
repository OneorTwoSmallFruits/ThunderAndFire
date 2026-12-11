import { lib, game, ui, get, ai, _status } from '../../../noname.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../isExtContent/main.js';
export async function arenaReady() {
    //----------------------------------------------------------------------------------------------------------------//
    extGame.TAFset_Background_Musics();
    extGame.TAFset_Background_Pictures();
    //----------------------------------------------------------------------------------------------------------------//
    await extLib.createControls();
    await extLib.yzlhAddRuleSkils();
    await extLib.yzlhNewProxy();
    /**  @param {string} skilltag - 需要新增的技能标签名 */
    const addSkilltag = async (skilltag, addSkill = true, removeSkill = true, tempBanSkill = true, disableSkill = true, awakenSkill = true, skillBlocker = true) =>{
        /**  @param {string} skilltag - 需要新增的技能标签名  @returns {Array} - 包含技能信息对象的数组 */
        const updateTagSkills = (skilltag) => {
            let result = [], sourceSkilllist = [];
            const noname_getTagSkills = () => {
                const getTagSkills = Object.keys(lib.skill).filter(skill => {
                    const info = get.info(skill);
                    const skilltype = info?.[skilltag];//技能标签
                    if (!info || !skilltype) return false;
                    return (typeof skilltype === 'boolean') || typeof skilltype === 'function';//这里仅仅检查是否为布尔值或者函数
                });
                return getTagSkills;
            };
            const getTagSkills = noname_getTagSkills();
            if (getTagSkills.length > 0) {
                const str = skilltag + '_charlotte';
                const getAddNames = (skill) => {
                    const addNames = [];
                    const allcharlottes = Object.keys(lib.character);
                    for(const name of allcharlottes) {
                        const info = lib.character[name] || get.character(name);
                        if(info && info.skills && Array.isArray(info.skills)) {
                            if(info.skills.includes(skill)){
                                addNames.push(name);
                            }
                        }
                    }
                    return [...new Set(addNames)]
                };
                for (const skill of getTagSkills) {
                    const info = lib.skill[skill];
                    const addNames = getAddNames(skill);
                    if(!lib.skill[skill][str]) lib.skill[skill][str] = [];
                    const oldNames = lib.skill[skill][str];
                    const newNames = [...new Set([...addNames,...oldNames])];
                    lib.skill[skill][str] = newNames;
                    const getGroupSkills = [];
                    const group = info.group;
                    if(group) {
                        if(typeof group === 'string') {
                            getGroupSkills.push(group);
                        } else if(Array.isArray(group)) {
                            getGroupSkills.push(...group);
                        }
                    }
                    const subSkill = info.subSkill;
                    if(subSkill && typeof subSkill === 'object') {
                        for(const sub in subSkill) {
                            const subSkillName = skill + '_' + sub;
                            if(getGroupSkills.includes(subSkillName)) {
                                const subInfo = subSkill[sub];
                                if(!subInfo[skilltag]) lib.skill[skill].subSkill[sub][skilltag] = lib.skill[skill][skilltag];
                                if(!subInfo[str]) lib.skill[skill].subSkill[sub][str] = [];
                                const oldNames = lib.skill[skill].subSkill[sub][str];
                                const newNames = [...new Set([...addNames,...oldNames])];
                                lib.skill[skill].subSkill[sub][str] = newNames;
                            }
                        }
                    }
                    if(!sourceSkilllist.includes(skill)) {
                        sourceSkilllist.push(skill);
                        result.push(get.info(skill));
                    }
                }
            }
            return result;
        };
        const updateTagResult = updateTagSkills(skilltag);
        const newfuncName = skilltag + "getTagSkills";
        if(!game[newfuncName]) game[newfuncName] = () => {};
        /**
         * 前置条件：无名杀在init时创建玩家实例，再注册并添加技能的；
         * 1.如果拦截addSkill等方法时：需要检索skilltag + '_charlotte'属性列表中，是否有该玩家的id，如果没有则进行拦截防止被不属于列表内的玩家获取。
         * 2.如果是防止：移除、ban、disable、封印，则需检索skilltag + '_charlotte'属性列表中，如果有该玩家的id，则进行拦截防止被移除、被ban、被disable、被封印。
         * @param {Array} argumentsList - 传入的参数列表，技能列表
         * @param {Player} thisArg - 调用本函数的玩家实例
         * @param {boolean} isaddSkill - 是否代理拦截添加技能相关。
         * @returns {string[]} - 返回需要拦截的拥有"skilltag"标签的技能列表
         */
        game[newfuncName] = (argumentsList, thisArg, isaddSkill = false) => {
            if(get.itemtype(thisArg) !== "player") return [];
            const skillList = [];
            for (let i = 0; i < argumentsList.length; i++) {
                if(typeof argumentsList[i] === "string") {
                    skillList.push(argumentsList[i]);
                } else if(Array.isArray(argumentsList[i]) && argumentsList[i].every(item => typeof item === "string")) {
                    skillList.push(...argumentsList[i]);
                }
            }
            /**适配多将的情况 */
            let names = [];
            for(let i = 0; i < 6; i++) {
                const name = i === 0 ? thisArg.name : thisArg[`name${i}`];
                if(name && typeof name === 'string') {
                    if(names.includes(name)) continue;
                    names.push(name);
                }
            }
            return skillList.filter(arg => {
                const info = get.info(arg);
                const skilltype = info?.[skilltag];//技能标签
                /**@type {string[]} */
                const charlottelist = info?.[skilltag + '_charlotte'];//技能标签拥有者列表；
                if (!info || !skilltype || !charlottelist) return false;
                const isBool1 = () => {
                    if(typeof skilltype === 'boolean' && skilltype === true) return true;
                    if(typeof skilltype === 'function') {
                        const result = skilltype(arg, thisArg);
                        if(typeof result === 'boolean' && result === true) return true;
                    }
                    return false;
                };
                const isBool2 = Array.isArray(charlottelist) && (!isaddSkill ? charlottelist.some(name => names.includes(name)) : !charlottelist.some(name => names.includes(name)));
                return isBool1() && isBool2;
            });
        };
        if(addSkill) {
            const addSkillnewName = skilltag + "addSkill";
            if(!lib[addSkillnewName]) lib[addSkillnewName] = lib.element.player.addSkill;
            lib.element.player.addSkill = new Proxy(lib[addSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getTagSkill = game[newfuncName](argumentsList, thisArg, true);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList = argumentsList.filter(arg => !getTagSkill.includes(arg));

                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
            const addTempSkillnewName = skilltag + "addTempSkill";
            if(!lib[addTempSkillnewName]) lib[addTempSkillnewName] = lib.element.player.addTempSkill;
            lib.element.player.addTempSkill = new Proxy(lib[addTempSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getTagSkill = game[newfuncName](argumentsList, thisArg, true);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList = argumentsList.filter(arg => !getTagSkill.includes(arg));
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
            const addTempSkillsnewName = skilltag + "addTempSkills";
            if(!lib[addTempSkillsnewName]) lib[addTempSkillsnewName] = lib.element.player.addTempSkills;
            lib.element.player.addTempSkills = new Proxy(lib[addTempSkillsnewName], {
                apply(target, thisArg, argumentsList) {
                    const getSkills = [];
                    if(Array.isArray(argumentsList[0])) getSkills.push(...argumentsList[0]);
                    if(typeof argumentsList[0] === 'string') getSkills.push(argumentsList[0]);
                    const getTagSkill = game[newfuncName](getSkills, thisArg, true);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList[0] = Array.isArray(argumentsList[0]) ? argumentsList[0].filter(arg => !getTagSkill.includes(arg)) : null;
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
            const addAdditionalSkillnewName = skilltag + "addAdditionalSkill";
            if(!lib[addAdditionalSkillnewName]) lib[addAdditionalSkillnewName] = lib.element.player.addAdditionalSkill;
            lib.element.player.addAdditionalSkill = new Proxy(lib[addAdditionalSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getSkills = [];
                    if(Array.isArray(argumentsList[1])) getSkills.push(...argumentsList[1]);
                    if(typeof argumentsList[1] === 'string') getSkills.push(argumentsList[1]);
                    const getTagSkill = game[newfuncName](getSkills, thisArg, true);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList[1] = Array.isArray(argumentsList[1]) ? argumentsList[1].filter(arg => !getTagSkill.includes(arg)) : null;
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
        };
        if(removeSkill) {
            const removeSkillnewName = skilltag + "removeSkill";
            if(!lib[removeSkillnewName]) lib[removeSkillnewName] = lib.element.player.removeSkill;
            lib.element.player.removeSkill = new Proxy(lib[removeSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getTagSkill = game[newfuncName](argumentsList, thisArg, false);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList = argumentsList.filter(arg => !getTagSkill.includes(arg));
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
        };
        if(tempBanSkill) {
            const tempBanSkillnewName = skilltag + "tempBanSkill";
            if(!lib[tempBanSkillnewName]) lib[tempBanSkillnewName] = lib.element.player.tempBanSkill;
            lib.element.player.tempBanSkill = new Proxy(lib[tempBanSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getTagSkill = game[newfuncName](argumentsList, thisArg, false);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList = argumentsList.filter(arg => !getTagSkill.includes(arg));
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
        };
        if(disableSkill) {
            const disableSkillnewName = skilltag + "disableSkill";
            if(!lib[disableSkillnewName]) lib[disableSkillnewName] = lib.element.player.disableSkill;
            lib.element.player.disableSkill = new Proxy(lib[disableSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getSkills = [];
                    if(Array.isArray(argumentsList[1])) getSkills.push(...argumentsList[1]);
                    if(typeof argumentsList[1] === 'string') getSkills.push(argumentsList[1]);
                    const getTagSkill = game[newfuncName](getSkills, thisArg, false);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList[1] = Array.isArray(argumentsList[1]) ? argumentsList[1].filter(arg => !getTagSkill.includes(arg)) : null;
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
        };
        if(awakenSkill) {
            const awakenSkillnewName = skilltag + "awakenSkill";
            if(!lib[awakenSkillnewName]) lib[awakenSkillnewName] = lib.element.player.awakenSkill;
            lib.element.player.awakenSkill = new Proxy(lib[awakenSkillnewName], {
                apply(target, thisArg, argumentsList) {
                    const getTagSkill = game[newfuncName](argumentsList, thisArg, false);
                    if(getTagSkill.length > 0) {
                        //更新参数：
                        argumentsList = argumentsList.filter(arg => !getTagSkill.includes(arg));
                    }
                    const result = Reflect.apply(target, thisArg, argumentsList);
                    return result;
                },
            });
        };//本体这个觉醒技、限定技专属令技能失效，函数内部调用的是“disableSkill”；如果disable已被代理，按逻辑来讲，其实这个不代理也行。
        if(skillBlocker) {
            async function noname_skillBlocker() {
                let skillBlockers = [];
                const allSkills = [...new Set(Object.keys(lib.skill).concat(lib.skill.global))];
                /**   @param {Object} info  @param {string} skillid  */
                const newProxy = (info, skillid)  => {
                    let setresult = [];
                    const skillBlocker = info.skillBlocker;
                    if (skillBlocker && typeof skillBlocker === 'function') {
                        const originalSkillBlocker = skilltag + skillid;
                        if (!lib[originalSkillBlocker]) lib[originalSkillBlocker] = info.skillBlocker;
                        info.skillBlocker = new Proxy(lib[originalSkillBlocker], {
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
                                const getTagSkill = game[newfuncName]([skill], player, false);
                                if(getTagSkill.length > 0) {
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
                        return [lib[originalSkillBlocker], info.skillBlocker, info.intro];
                    }
                    return setresult;
                };
                for (const skill of allSkills) {
                    const info = get.info(skill);
                    if(!info) continue;
                    const skillBlocker = info.skillBlocker;
                    if (skillBlocker && typeof skillBlocker === 'function') {
                        if(!skillBlockers.includes(skill)) skillBlockers.push(skill);
                        const result = newProxy(lib.skill[skill], skill);
                    }
                    const subSkill = info.subSkill;
                    if(subSkill && typeof subSkill === 'object') {
                        const subSkills = Object.keys(subSkill);
                        for(const s of subSkills) {
                            const subSkillBlocker = get.info(skill).subSkill[s].skillBlocker;
                            if (subSkillBlocker && typeof subSkillBlocker === 'function') {
                                let subSkillName = skill + '_' + s;
                                if(!skillBlockers.includes(subSkillName)) skillBlockers.push(subSkillName);
                                const result = newProxy(lib.skill[skill].subSkill[s], subSkillName);
                            }
                        }
                    }

                }
                return skillBlockers;
            };
            const skillBlockers = await noname_skillBlocker();
        };
        return updateTagResult;
    };
    await addSkilltag('smallfruitSkill');//异构Boss的绝恒技标签。
    //----------------------------------------------------------------------------------------------------------------//
    console.log('《银竹离火》yzlhLib 初始化完成：', lib.ThunderAndFire);
    console.log('《银竹离火》您现在所在的模式为：', get.translation(get.mode()));
};