import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevelMap} yzlhLevelMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhStorage} yzlhStorage */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhMengjunMap} yzlhMengjunMap */
/** @typedef {import('../../../extLib/settings/extConfig.js').yzlhLevel} yzlhLevel */
export const modeGet = {
    /**  两个阵营的AI态度值！*/
    rawAttitude(from, to) {//阵营之间态度值
        if (!from) return 0;
        if (!to) return 0;
        if (from.side == to.side) return 100;
        return -100;
    },
    /**
     * 可根据详细筛选条件获取对应的所有武将名称
     * 无参时是神祇阵营角色的主要来源
     * @param  {...any} args 
     * @returns {string[]}
     */
    yzlhMode_packsCharacter(...args) {
        const result = new Set();
        for(const packName in lib.characterPack) {
            if(!lib.characterPack.hasOwnProperty(packName)) continue;
            if(args.length) {
                const 翻译 = get.translation(packName +'_character_config')
                        .replace(/<[^>]*>/g, '').replace(/[\p{P}\p{S}\s]/gu, '');
                if(typeof args[2] === 'string' && 翻译 !== args[2]) continue;
            }
            const map = lib.characterPack[packName];
            if(typeof map !== 'object') continue;
            for(const name in map) {
                if(!map.hasOwnProperty(name)) continue;
                const bool = lib.filter.characterDisabled(name);
                if(bool) continue;
                const bool2 = lib.filter.characterDisabled2(name);
                if (bool2) continue;
                if(args.length > 0) {
                    const list = extGet.expandCharacterInfo(name);
                    const list2 = [args[0],args[1],args[3]].filter(item => item !== true);
                    if(list2.length) {
                        const RougeSearch = ['未击败','已击败'];
                        if(list2.some(item => RougeSearch.includes(item))) {
                            const getALLpassedShenqis = modeGet.yzlhMode_levelMap_passed();
                            if(list2.includes('未击败')) {
                                if(getALLpassedShenqis.includes(name)) continue;
                                result.add(name);
                            } else if(list2.includes('已击败')) {
                                if(!getALLpassedShenqis.includes(name)) continue;
                                result.add(name);
                            }
                        } else {
                            if(!list2.every(item => list.includes(item))) continue;
                            result.add(name);
                        }
                    } else {
                        result.add(name);
                    }
                } else {
                    result.add(name);
                }
            }
        }
        return [...result];
    },
    /**获取所有武将的势力中文名称数组*/
    yzlhMode_countGroup() {
        const groups = new Set();
        for(const packName in lib.characterPack) {
            if(!lib.characterPack.hasOwnProperty(packName)) continue;
            const map = lib.characterPack[packName];
            if(typeof map !== 'object') continue;
            for(const name in map) {
                if(!map.hasOwnProperty(name)) continue;
                const bool = lib.filter.characterDisabled(name);
                if(bool) continue;
                const bool2 = lib.filter.characterDisabled2(name);
                if (bool2) continue;
                const group = map[name].group;
                if(!groups.has(group)) groups.add(group);
            }
        }
        const sortedGroups = [...groups].sort((a, b) => lib.sort.group(a, b));
        return sortedGroups.map(group => get.translation(group));
    },
    /**获取所有武将包中文名称数组 */
    /**
     * 
     * @returns {string[]}
     * @example
     * get.yzlhMode_countPackName();
     */
    yzlhMode_countPackName() {
        const packNames = new Set();
        for(const packName in lib.characterPack) {
            if(!lib.characterPack.hasOwnProperty(packName)) continue;
            const map = lib.characterPack[packName];
            if(typeof map !== 'object') continue;
            let hasCharacter = false;
            for(const name in map) {
                if(!map.hasOwnProperty(name)) continue;
                const bool = lib.filter.characterDisabled(name);
                if(bool) continue;
                const bool2 = lib.filter.characterDisabled2(name);
                if (bool2) continue;
                hasCharacter = true;
                break;
            }
            if(!hasCharacter) continue;
            packNames.add(packName);
        }
        return [...packNames].map(name =>{ 
            const packName = get.translation(name+'_character_config');
            if(!packName) return '';
            const cleanName = packName
                .replace(/<[^>]*>/g, '')  // 去除所有HTML标签
                .replace(/[\p{P}\p{S}\s]/gu, '');  // 去除标点、特殊符号和空格
            return cleanName;
        }).filter(name => name !== '');
    },
    /**
     * 获取肉鸽模式储存信息
     * @returns {yzlhLevel}
     * @example
     * get.yzlhMode_level();
     */
    yzlhMode_level() {
        const levelConfig = {};
        if(!lib.config.mode_config["yzlhMode"]) return levelConfig;
        return lib.config.mode_config["yzlhMode"].yzlhMode_level;
    },
    /**
     * 获取模式名称
     * @example
     * get.yzlhMode_levelName();
     */
    yzlhMode_levelName() {
        let levelConfig = modeGet.yzlhMode_level();
        const mode = get.mode();
        if(!mode || mode !== 'yzlhMode') return undefined;
        if(!levelConfig || typeof levelConfig !== 'object' || Object.keys(levelConfig).length === 0) return undefined;
        return levelConfig.name;
    },
    /**
     * 获取肉鸽模式关卡角色映射表
     * @param {'passed'|'now'|'failed'} arg 
     * @returns {yzlhLevelMap['passed'] | yzlhLevelMap['now'] | yzlhLevelMap['failed']}
     * @example
     * get.yzlhMode_levelMap('passed');
     * get.yzlhMode_levelMap('now');
     * get.yzlhMode_levelMap('failed');
     */
    yzlhMode_levelMap(arg = 'now') {
        const levelConfig = modeGet.yzlhMode_level();
        const mode = get.mode();
        if(!mode || mode !== 'yzlhMode') return {};
        if(!levelConfig || typeof levelConfig !== 'object' || Object.keys(levelConfig).length === 0) return {};
        const levelMap = levelConfig.levelMap;
        if(!levelMap || typeof levelMap !== 'object' || Object.keys(levelMap).length === 0) return {};
        if(typeof arg === 'string' && arg in levelMap) {
            return levelMap[arg];
        }
        return {};
    },
    /**
     * 获取肉鸽模式：从已通过的关卡中，获取最后num关的神祇阵营角色角色；或者获取全部已击败的神祇阵营角色
     * @param {number} [num] 
     * @returns {string[]}
     * @example
     * get.yzlhMode_levelMap_passed();
     */
    yzlhMode_levelMap_passed(num) {
        const result = [];
        const passed = modeGet.yzlhMode_levelMap('passed');
        if(!passed || typeof passed !== 'object' || Object.keys(passed).length === 0) return result;
        const allList = Object.keys(passed);
        if(num && typeof num === 'number' && num > 0) {
            let count = num;
            for(let i = allList.length - 1; i >= 0; i--) {
                const key = allList[i];
                const shenqis = passed[key]
                if(shenqis && Array.isArray(shenqis) && shenqis.length > 0) {
                    count --;
                    result.push(...shenqis);
                }
                if(count === 0) break;
            }
        } else {
            for(let i = allList.length - 1; i >= 0; i--) {
                const key = allList[i];
                const shenqis = passed[key]
                if(shenqis && Array.isArray(shenqis) && shenqis.length > 0) {
                    result.push(...shenqis);
                }
            }
        }
        return [...new Set(result)];
    },
    /**
     * 获取肉鸽模式未击败的神祇阵营的全部角色ID列表(已随机打乱顺序)
     * @returns {string[]}
     * @example
     * get.yzlhMode_RemainingShenqis();
     */
    yzlhMode_RemainingShenqis(){
        const getALLpassedShenqis = modeGet.yzlhMode_levelMap_passed();
        const allCharacters = modeGet.yzlhMode_packsCharacter().filter(name => !getALLpassedShenqis.includes(name));
        return extFunction.fyShuffle(allCharacters);
    },
    /**
     * 获取上次游戏时，未通关的角色列表或最新关的角色列表，再度过滤禁将机制
     * @returns {string[]}
     * @example
     * get.yzlhMode_levelMap_now();
     */
    yzlhMode_levelMap_now() {
        let result = [];
        const lastShenqi = modeGet.yzlhMode_levelMap('now');
        if(!lastShenqi || typeof lastShenqi !== 'object' || Object.keys(lastShenqi).length === 0) return result;
        for(const key in lastShenqi) {
            if(!lastShenqi.hasOwnProperty(key)) continue;
            const shenqis = lastShenqi[key];
            if(shenqis && Array.isArray(shenqis) && shenqis.length > 0) {
                result.push(...shenqis);
            }
        }
        result = result.filter(name => {
            const bool = lib.filter.characterDisabled(name);
            if(bool) return false;
            const bool2 = lib.filter.characterDisabled2(name);
            if (bool2) return false;
            return true;
        });
        const enResult = [...new Set(result)];
        if(enResult.length < 5) {
            const remaining = modeGet.yzlhMode_RemainingShenqis();
            for(const name of remaining) {
                if(enResult.length >= 5) break;
                if(!enResult.includes(name)) {
                    enResult.push(name);
                }
            }
        }
        return enResult;
    },
    /**
     * 获取三位盟军角色储存信息映射表，或谋个盟军角色储存信息映射表
     * @param {'mengjun_1'|'mengjun_2'|'mengjun_3'|Player} arg 
     * @returns {yzlhStorage}
     * @example
     * get.yzlhMode_storage('mengjun_1');
     * get.yzlhMode_storage('mengjun_2');
     * get.yzlhMode_storage('mengjun_3');
     * get.yzlhMode_storage(game.me);
     */
    yzlhMode_storage(arg) {
        const levelConfig = modeGet.yzlhMode_level();
        const mode = get.mode();
        if(!mode || mode !== 'yzlhMode') return {};
        if(!levelConfig || typeof levelConfig !== 'object' || Object.keys(levelConfig).length === 0) return {};
        const storage = levelConfig.storage;
        if(!storage || typeof storage !== 'object' || Object.keys(storage).length === 0) return {};
        const isMengjun = get.itemtype(arg) === 'player' && arg.side && arg.side == 'TAF_mengjun';
        if(isMengjun) {
            const id = arg.playerid;
            if(id && typeof id === 'string' && id.length > 0) {
                for(const key in storage) {
                    if(!storage.hasOwnProperty(key)) continue;
                    const mengjunMap = storage[key];
                    if(mengjunMap.playerid && typeof mengjunMap.playerid === 'string' && mengjunMap.playerid === id) {
                        return mengjunMap;
                    }
                }
                return {};
            } else {
                return {};
            }
        } else if(typeof arg === 'string' && arg in storage) {
            return storage[arg];
        }
        return {};
    },
    /**
     * 获取上次游玩时的盟军角色ID列表
     * @returns {string[]}
     * @example
     * get.yzlhMode_lastNames();
     */
    yzlhMode_lastNames(){
        const list = [];
        const initlist = ['sunce','sunshangxiang','sunquan'];
        const levelConfig = modeGet.yzlhMode_level();
        const mode = get.mode();
        if(!mode || mode !== 'yzlhMode') return initlist;
        if(!levelConfig || typeof levelConfig !== 'object' || Object.keys(levelConfig).length === 0) return initlist;
        const storage = levelConfig.storage;
        if(!storage || typeof storage !== 'object' || Object.keys(storage).length === 0) return initlist;
        for(const key in storage) {
            if(!storage.hasOwnProperty(key)) continue;
            const mengjunMap = storage[key];
            if(mengjunMap.name && typeof mengjunMap.name === 'string' && mengjunMap.name.length > 0) {
                list.push(mengjunMap.name);
            }
        }
        if(list.length) {
            return list;
        } else {
            return initlist;
        }
    },
    /**
     * 获取所有盟军阵营角色列表
     * @param {boolean} hasDead - 是否包含阵亡角色
     * @returns {Player[]}
     * @example
     * modeGet.yzlhMode_mengjuns()
     * get.yzlhMode_mengjuns();
     */
    yzlhMode_mengjuns(hasDead = false) {
        const players = !hasDead ?  game.players : game.players.concat(game.dead);
        return players.filter(o => o.side && o.side == 'TAF_mengjun').sort((a,b) => {
            return parseInt(a.dataset.position) - parseInt(b.dataset.position)
        })
    },
    /**
     * 获取盟军阵营当前拥有的所有技能列表
     * @returns {string[]}
     * @example
     * get.yzlhMode_mengjunSkills();
     */
    yzlhMode_mengjunSkills(){
        const list = [];
        const mengjuns = modeGet.yzlhMode_mengjuns(true);
        for(const mengjun of mengjuns) {
            const skills = mengjun.countSkills(null,false,false);
            list.push(...skills);
        }
        return list;
    },
    /**
     * 一个非常非常非常合理更新玩家奖励技能的储存信息
     * @param {Player} arg 
     * @example
     * get.yzlhMode_UpdateRewardSkills(game.me);
     */
    yzlhMode_UpdateRewardSkills(arg){
        const mengjuns = modeGet.yzlhMode_mengjuns(true);
        const alloriginalSkills = [];
        const alloriginalNames = [];
        for(const mengjun of mengjuns) {
            /**@type {string[]} */
            const originalSkills = get.character(mengjun.name).skills;
            alloriginalSkills.push(...originalSkills);
            alloriginalNames.push(mengjun.name)
        }
        const storage = modeGet.yzlhMode_storage(arg);
        const characterMap = storage.characterMap;
        const RewardSkills = [];
        for(const name in characterMap) {
            if(!characterMap.hasOwnProperty(name)) continue;
            if(alloriginalNames.includes(name)) {
                delete storage.characterMap[name];
                continue;
            }
            const getSkills = characterMap[name];
            if(Array.isArray(getSkills)&& getSkills.length) {
                const canAdd = getSkills.filter(skill => !alloriginalSkills.includes(skill))
                if(!canAdd.length) {
                    delete storage.characterMap[name];
                    continue;
                } else {
                    storage.characterMap[name] = canAdd;
                    RewardSkills.push(...canAdd);
                }
            } else {
                delete storage.characterMap[name];
                continue;
            }
        }
        game.saveConfig('yzlhMode_level', lib.config.mode_config["yzlhMode"].yzlhMode_level, 'yzlhMode');
        _status.yzlhMode_level = lib.config.mode_config["yzlhMode"].yzlhMode_level;
        return [...new Set(RewardSkills)];
    },
    /**
     * 获取所有盟军阵营当前的奖励技能
     * @returns {string[]}
     * @example
     * get.yzlhMode_mengjunRewardSkills();
     */
    yzlhMode_mengjunRewardSkills(){
        const list = [];
        const mengjuns = modeGet.yzlhMode_mengjuns(true);
        for(const mengjun of mengjuns) {
            const RewardSkills = modeGet. yzlhMode_UpdateRewardSkills(mengjun);
            list.push(...RewardSkills)
        }
        return [...new Set(list)];
    },
    /**
     * 获取所有神祇阵营角色列表
     * @param {boolean} hasDead - 是否包含阵亡角色
     * @returns {Player[]}
     * @example
     * get.yzlhMode_shenqis().forEach(i => i.die());测试
     * modeGet.yzlhMode_shenqis()
     * get.yzlhMode_shenqis();
     */
    yzlhMode_shenqis(hasDead = false){
        const players = !hasDead ?  game.players : game.players.concat(game.dead);
        return players.filter(o => o.side && o.side == 'TAF_shenqi').sort((a,b) => {
            return parseInt(a.dataset.position) - parseInt(b.dataset.position)
        })
    },
    /**
     * 获取模式配置项规则技设置
     * @param {'rule_01'|'rule_02'|'rule_03'|'rule_04'|'rule_05'|'rule_06'|'rule_07'|'yzlhMode_CardPack'} arg 
     * @example
     * get.yzlhMode_SkillConfig('rule_06');
     */
    yzlhMode_SkillConfig(arg){
        const config = lib.config.mode_config["yzlhMode"];
        if(["rule_01","rule_02","rule_03","rule_04"].includes(arg)){
            if(!config) return 0;
            if(!config[arg]) return 0;
            const num = Number(config[arg]);
            if(isNaN(num)) return 0;
            return num * 10;
        } else if(["rule_05","rule_07"].includes(arg)){
            if(!config) return false;
            if(!config[arg]) return false;
            const result = config[arg];
            if(!result || typeof result !== 'boolean') return false;
            return result;
        } else if(["rule_06","yzlhMode_CardPack"].includes(arg)){
            if(!config) return 3;
            if(!config[arg]) return 3;
            const num = Number(config[arg]);
            if(isNaN(num)) return 3;
            return num;
        } else {
            return undefined;
        }
    },
};