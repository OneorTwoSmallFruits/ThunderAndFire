import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { 
    extLib, extFunction, extGame, extGet, extPlayer, extAI, extSkin, 
    extContent, myCopyFuncs, changeNewContent, extBasic
} from '../../../main.js';
import { modeGame } from './modeGame.js';
import { modeGet } from './modeGet.js';
/**
 * @type {Player}
 */
export const modePlayer = {
    async dieAfter() {
        const event = _status.event;
        const step1 = async () =>{
            const diePlayer = event.player;
            const source = event.source;
            if(!diePlayer || !source) return;
            if(!diePlayer.side || !source.side) return;
            if(diePlayer.side !== 'TAF_shenqi') return;
            if(source.side !== 'TAF_mengjun') return;
            const storage = modeGet.yzlhMode_storage(source);
            if(!storage || typeof storage !== 'object' || Object.keys(storage).length === 0) return;
            if(!storage.sourceDie.includes(diePlayer.name)) {
                storage.sourceDie.push(diePlayer.name);
            }
            await modeGame.yzlhMode_saveConfig();
            await source.yzlhMode_ChooseSixRewardSkills();
        };
        await step1();
        await modeGame.yzlhMode_checkResult();
    },
    /**
     * 肉鸽模式，根据配置项设定上限，移除奖励技能
     * @param {number} setting 
     * @returns 
     */
    async yzlhMode_remobeRewardSkills(setting = 3){
        const player = this;
        const side = player.side;
        if(!side || side !== "TAF_mengjun") return player;
        let setNum = 3;
        if(!setting || typeof setting !== 'number' || setting < 3) {
            setNum = 3;
        } else {
            setNum = setting;
        }
        const RewardSkills = modeGet.yzlhMode_UpdateRewardSkills(player);
        if(!RewardSkills || !Array.isArray(RewardSkills) || RewardSkills.length < setNum) return player;
        const storage = modeGet.yzlhMode_storage(player);
        const removeList = [];
        for(const name in storage.characterMap) {
            if(!storage.characterMap.hasOwnProperty(name)) continue;
            removeList.push(name);
        }
        let removeSkill = false;
        while(!removeSkill) {
            const prompt = extFunction.setColor("获取技能数已达到" + get.cnNumber(setNum) + "个，是否要先移除一个奖励技能？");
            const chooseButton = await player.chooseButton([prompt,
                [
                    removeList,
                    function (item, type, position, noclick, node) {
                        return modeGame.rewardsButton2(item, type, position, noclick, node);
                    },
                ],
                [1, 1],
            ]).set("selectButton", 1).set("ai", (button) => {
                return button.link = extFunction.randomGet(removeList);
            }).forResult();
            if (chooseButton.bool) {
                /**@type {string} */
                const name = chooseButton.links[0];
                const skills = get.character(name).skills.filter(skill =>{
                    return RewardSkills.includes(skill);
                });
                if(skills.length) {
                    const skilllists = [];
                    for(const skill of skills) {
                        const name = lib.translate[skill] || '无';
                        const info = lib.translate[skill + '_info'] || '无';
                        const str = extFunction.setColor("〖"+name+"〗：" + info + "。");
                        skilllists.push(str);
                    }
                    const randomIndex = Math.floor(Math.random() * skilllists.length);
                    const prompt2 = extFunction.setColor("是否要移除一个奖励技能？");
                    const result_choice = await player.chooseButton([prompt2,
                        [skilllists.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        return true;
                    }).set("selectButton", 1).set("ai",  (button) => {
                        return button.link === randomIndex;
                    }).forResult();
                    if (result_choice.bool) {
                        const skill = skills[result_choice.links[0]];
                        await player.removeSkill(skill);
                        const storage2 = modeGet.yzlhMode_storage(player);
                        storage2.characterMap[name] = storage2.characterMap[name].filter(i => i !== skill);
                        if(storage2.characterMap[name].length === 0) {
                            delete storage2.characterMap[name];
                        }
                        await modeGame.yzlhMode_saveConfig();
                        game.log(player, "移除了奖励技能：", '#g【' +  get.translation(skill) + '】');
                        removeSkill = true;
                    }
                }
            } else {
                removeSkill = true;
            }
        }
    },
    /**
     * 肉鸽模式：过五关奖励！
     * @returns 
     * @example
     * get.yzlhMode_shenqis().forEach(i => i.die());
     */
    async yzlhMode_ChooseFiveRewardSkills(){
        const player = this;
        const side = player.side;
        if(!side || side !== "TAF_mengjun") return player;
        let levelConfig = modeGet.yzlhMode_level();
        if(levelConfig.name !== '肉鸽模式') return player;
        const level = levelConfig.level;
        if(level < 5) return player;
        if(level % 5 !== 0) return player;
        const storage = modeGet.yzlhMode_storage(player);
        if(storage.base < 7) {
            storage.base ++;//获取记录基础奖励的次数
            await modeGame.yzlhMode_saveConfig();
            
        }
        const getlastFiveLevel = modeGet.yzlhMode_levelMap_passed(5);
        const list = getlastFiveLevel.filter(name => {
            const info = get.character(name);
            if(!info || !info.skills || !Array.isArray(info.skills) || info.skills.length === 0) return false;
            return info.skills.some(skill => {
                return modeGame.yzlhMode_filterSkill(skill, player);
            });
        });
        if(!list.length) return player;
        await player.yzlhMode_remobeRewardSkills(modeGet.yzlhMode_SkillConfig('rule_06'));
        const RewardSkills = modeGet.yzlhMode_UpdateRewardSkills(player);
        if(RewardSkills.length >= modeGet.yzlhMode_SkillConfig('rule_06')) return player;
        let addskill = false;
        while(!addskill) {
            const prompt = extFunction.setColor("〖过五关〗：请选择一名角色：");
            const chooseButton = await player.chooseButton([prompt,
                [
                    list,
                    function (item, type, position, noclick, node) {
                        return modeGame.rewardsButton(item, type, position, noclick, node);
                    },
                ],
                [1, 1],
            ]).set("selectButton", 1).set("ai", (button) => {
                return button.link = extFunction.randomGet(list);
            }).forResult();
            if (chooseButton.bool) {
                /**@type {string} */
                const name = chooseButton.links[0];
                const skills = get.character(name).skills.filter(skill =>{
                    return modeGame.yzlhMode_filterSkill(skill, player);
                });
                if(skills.length) {
                    const skilllists = [];
                    for(const skill of skills) {
                        const name = lib.translate[skill] || '无';
                        const info = lib.translate[skill + '_info'] || '无';
                        const str = extFunction.setColor("〖"+name+"〗：" + info + "。");
                        skilllists.push(str);
                    }
                    const randomIndex = Math.floor(Math.random() * skilllists.length);
                    const prompt2 = extFunction.setColor("〖过五关〗：请选择一个技能：");
                    const result_choice = await player.chooseButton([prompt2,
                        [skilllists.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        return true;
                    }).set("selectButton", 1).set("ai",  (button) => {
                        return button.link === randomIndex;
                    }).forResult();
                    if (result_choice.bool) {
                        const skill = skills[result_choice.links[0]];
                        await player.addSkill(skill);
                        if(!storage.characterMap[name]) storage.characterMap[name] = [];
                        if(!storage.characterMap[name].includes(skill)) {
                            storage.characterMap[name].push(skill);
                        }
                        await modeGame.yzlhMode_saveConfig();
                        game.log(player, "获得了奖励技能：", '#g【' +  get.translation(skill) + '】');
                        addskill = true;
                    }
                }
            } else {
                addskill = true;
            }
        }
    },
    /**
     * 肉鸽模式：斩六将奖励！
     * @returns 
     * @example
     * get.yzlhMode_shenqis().forEach(i => i.die());
     */
    async yzlhMode_ChooseSixRewardSkills(){
        const player = this;
        const side = player.side;
        if(!side || side !== "TAF_mengjun") return player;
        let levelConfig = modeGet.yzlhMode_level();
        if(levelConfig.name !== '肉鸽模式') return player;
        const storage = modeGet.yzlhMode_storage(player);
        const sourceDie = storage.sourceDie;
        if(!sourceDie.length || sourceDie.length < 6) return player;
        if(sourceDie.length % 6 !== 0) return player;
        const allList = storage.sourceDie.filter(name => {
            const info = get.character(name);
            if(!info || !info.skills || !Array.isArray(info.skills) || info.skills.length === 0) return false;
            return info.skills.some(skill => {
                return modeGame.yzlhMode_filterSkill(skill, player);
            });
        });
        if(!allList.length) return player;
        await player.yzlhMode_remobeRewardSkills(modeGet.yzlhMode_SkillConfig('rule_06'));
        const RewardSkills = modeGet.yzlhMode_UpdateRewardSkills(player);
        if(RewardSkills.length >= modeGet.yzlhMode_SkillConfig('rule_06')) return player;
        let list = allList.slice(-6);
        if(allList.length > 6) {
            const prompt = extFunction.setColor("〖斩六将〗：是否随机选择六名〖神祇阵营〗角色？");
            const getResult = await player.chooseBool("是否随机选择六名角色？").forResult();
            if(getResult.bool) {
                list = extFunction.randomGets(allList, 6);
            }
        }
        if(storage.base < 7) {
            storage.base ++;//获取记录基础奖励的次数
            await modeGame.yzlhMode_saveConfig();
        }
        let addskill = false;
        while(!addskill) {
            const prompt = extFunction.setColor("〖斩六将〗：请选择一名角色：");
            const chooseButton = await player.chooseButton([prompt,
                [
                    list,
                    function (item, type, position, noclick, node) {
                        return modeGame.rewardsButton(item, type, position, noclick, node);
                    },
                ],
                [1, 1],
            ]).set("selectButton", 1).set("ai", (button) => {
                return button.link = extFunction.randomGet(list);
            }).forResult();
            if (chooseButton.bool) {
                /**@type {string} */
                const name = chooseButton.links[0];
                const skills = get.character(name).skills.filter(skill =>{
                    return modeGame.yzlhMode_filterSkill(skill, player);
                });
                if(skills.length) {
                    const skilllists = [];
                    for(const skill of skills) {
                        const name = lib.translate[skill] || '无';
                        const info = lib.translate[skill + '_info'] || '无';
                        const str = extFunction.setColor("〖"+name+"〗：" + info + "。");
                        skilllists.push(str);
                    }
                    const randomIndex = Math.floor(Math.random() * skilllists.length);
                    const prompt2 = extFunction.setColor("〖斩六将〗：请选择一个技能：");
                    const result_choice = await player.chooseButton([prompt2,
                        [skilllists.map((item, i) => {return [i, item];}),"textbutton",],
                    ]).set("filterButton", function (button) {
                        return true;
                    }).set("selectButton", 1).set("ai",  (button) => {
                        return button.link === randomIndex;
                    }).forResult();
                    if (result_choice.bool) {
                        const skill = skills[result_choice.links[0]];
                        await player.addSkill(skill);
                        if(!storage.characterMap[name]) storage.characterMap[name] = [];
                        if(!storage.characterMap[name].includes(skill)) {
                            storage.characterMap[name].push(skill);
                        }
                        await modeGame.yzlhMode_saveConfig();
                        game.log(player, "获得了奖励技能：", '#g【' +  get.translation(skill) + '】');
                        addskill = true;
                    }
                }
            } else {
                addskill = true;
            }
        }
    },
};