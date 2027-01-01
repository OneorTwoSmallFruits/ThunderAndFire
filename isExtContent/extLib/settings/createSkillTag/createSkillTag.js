import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Button,  Client, Content, Control, Dialog,  NodeWS} from '../../../../../../noname/library/element/index.js';
const _skillTagsMap = /* @__PURE__ */ new Map([
    ["ceshiTag", new Set([`fruit_one`, `fruit_two`, `fruit_three`])],//测试标签
]);
class createSkillTag {
    #inited = false;
    #nonameDiyTagMap = _skillTagsMap;
    #cacheCharacters = new Map();
    storage = {};
    get nonameSkills(){
        return Object.keys(lib.skill);
    };
    get characters(){
        return Object.keys(lib.character);
    };
    get nonameDiyTags(){
        return [...this.#nonameDiyTagMap.keys()];
    };
    init() {
        if (this.#inited) return;
        this.#inited = true;
    };
    /**
     * 获取角色的技能
     * @param {string} name 
     * @returns {string[]}
     */
    #getCharacterSkills(name){
        if(this.#cacheCharacters.has(name)) return this.#cacheCharacters.get(name);
        if(!this.characters.includes(name)) return [];
        const info = get.character(name) || lib.character[name];
        if(!info) return [];
        const skills = [... new Set(info.skills || [])];
        this.#cacheCharacters.set(name, skills);
        return skills;
    };
    #updateTagSkills(tag){
        for(const skill of this.nonameSkills){
            const info = get.info(skill);
            const skilltag = info?.[tag];
            if(typeof skilltag !== `boolean` && typeof skilltag !== `function`) continue;
            const tag2 = `${tag}_charlotte`;
            if(!tag2 in info || !Array.isArray(info[tag2])) info[tag2] = [];
            for(const name of this.characters){
                const skills = this.#getCharacterSkills(name);
                if(skills.includes(skill) && !info[tag2].includes(name)) info[tag2].push(name);
            }
            if(this.#nonameDiyTagMap.has(tag)) {
                this.#nonameDiyTagMap.get(tag).add(skill);
            } else {
                this.#nonameDiyTagMap.set(tag, new Set([skill]));
            }
        }
    };
    /**
     * 获取适配多将的玩家名称
     * @param {Player} player 
     * @returns {string[]}
     */
    #getPlayerNames(player){
        if(!player || get.itemtype(player) !== `player`) return [];
        const names = new Set();
        for(let i = 0; i < 6; i++) {
            const name = i === 0 ? player.name : player[`name${i}`];
            if(name && typeof name === 'string') names.add(name);
        }
        return [...names];
    };
    addSkilltag(tag){
        this.#updateTagSkills(tag);
    };
    /**--------------分界线以上是自定标签应用项；以下为局内辅助函数相关 */
    /**
     * 检查技能是否为自定义标签技能
     * @param {string} skill - 技能名
     * @param {string} tag - 自定义标签名
     * @returns {boolean}
     * @description 调试正确
     */
    #checkIsDiyTagSkill(skill, tag){
        return this.#nonameDiyTagMap.has(tag) && this.#nonameDiyTagMap.get(tag).has(skill);
    };
    /**
     * 检查技能是否为生效的自定义标签技能
     * @param {string} skill - 技能名
     * @param {Player} player 
     * @param {string} tag - 自定义标签名
     * @returns {boolean}
     * @description 调试正确
     */
    #checkIsEnableTagSkill(skill, player, tag){
        if(!this.#checkIsDiyTagSkill(skill, tag)) return false;
        if(!player || get.itemtype(player) !== `player`) return false;
        const names = this.#getPlayerNames(player);
        if(!names.length) return false;
        const info = get.info(skill);
        if(!info[`${tag}_charlotte`] || !Array.isArray(info[`${tag}_charlotte`])) {
            info[`${tag}_charlotte`] = [];//兜底初始化
            return false;
        }
        /**@type {string[]} list */
        const list = info[`${tag}_charlotte`];
        const bool1 = list.some(name => names.includes(name));
        if(!bool1) return false;
        const result = info[tag];
        if(typeof result === `boolean`) return result;
        if(typeof result === `function`) {
            const result2 = result(skill, player);
            if(typeof result2 === `boolean`) return result2;
        }
        return false;
    };
    /**
     * 获取目标角色拥有的自定义标签的技能
     * @param {string} tag - 自定义标签名
     * @param {Player} player 
     * @param {boolean} isenable - 是否处于生效状态
     * @returns {string[]} skills - 返回一个字符串数组，包含玩家拥有的自定义标签的技能
     * @description 调试正确
     */
    #getDiyTagSkills(tag, player, isenable = true){
        if(!this.#nonameDiyTagMap.has(tag)) return [];
        if(!player || get.itemtype(player) !== `player`) return [];
        /**@type {string[]} skills */
        const skills = player.getSkills(null,null,false).slice();
        if(!skills.length) return [];
        const result = [];
        for(const skill of skills) {
            if(!this.#checkIsDiyTagSkill(skill, tag)) continue;
            if(isenable) {
                if(this.#checkIsEnableTagSkill(skill, player, tag)) result.push(skill);
            } else {
                if(!this.#checkIsEnableTagSkill(skill, player, tag)) result.push(skill);
            }
        }
        return result;
    };
    /**
     * 确保 info[tag] 已包装成按玩家隔离的调度器（changeDiyTagSkill / addDiyTag 共用）
     * 调度器被调用时优先查 this.storage 中该玩家的覆盖值，否则回退到原始判断
     */
    #ensureTagWrapped(info, skill, tag){
        const originalKey = `${tag}__original`;
        const wrappedKey = `${tag}__wrapped`;
        if(info[wrappedKey]) return;
        const original = info[tag];
        info[originalKey] = original;
        info[tag] = (skill2, player2) => {
            if(player2 && get.itemtype(player2) === `player`) {
                const k = `${skill2}_${tag}_${player2.playerid}`;
                if(k in this.storage) return this.storage[k];
            }
            if(typeof original === `function`) return original(skill2, player2);
            return original;
        };
        info[wrappedKey] = true;
    };
    /**
     * 移除某玩家的覆盖，让调度器回退到原始判断
     */
    #removePlayerOverride(skill, player, tag){
        if(!player || get.itemtype(player) !== `player`) return;
        delete this.storage[`${skill}_${tag}_${player.playerid}`];
    };
    /**
     * 【广播回调入口】在各端应用 changeDiyTagSkill 的状态修改
     * 由 changeDiyTagSkill 通过 game.broadcastAll 调用，确保各端 storage 一致
     * @param {string} skill
     * @param {Player} player
     * @param {string} tag
     * @param {boolean} isenable
     */
    _applyChangeDiyTagSkill(skill, player, tag, isenable){
        const info = get.info(skill);
        if(!info) return;
        this.#ensureTagWrapped(info, skill, tag);
        this.storage[`${skill}_${tag}_${player.playerid}`] = isenable;
    };
    /**
     * 【广播回调入口】在各端应用 addDiyTag 的临时添加
     * @param {string} skill
     * @param {Player} player
     * @param {string} tag
     * @param {string[]} addedNames - 本次新增的角色名（原本就有的不在其中）
     * @param {boolean} addedToMap - 是否由本次操作加入 #nonameDiyTagMap
     */
    _applyAddDiyTag(skill, player, tag, addedNames, addedToMap){
        const info = get.info(skill);
        if(!info) return;
        if(!Array.isArray(info[`${tag}_charlotte`])) info[`${tag}_charlotte`] = [];
        const charlotte = info[`${tag}_charlotte`];
        for(const name of addedNames) {
            if(!charlotte.includes(name)) charlotte.push(name);
        }
        this.#ensureTagWrapped(info, skill, tag);
        this.storage[`${skill}_${tag}_${player.playerid}`] = true;
        if(addedToMap) {
            const tagSet = this.#nonameDiyTagMap.get(tag);
            if(tagSet) tagSet.add(skill);
        }
    };
    /**
     * 【广播回调入口】在各端应用 addDiyTag 的恢复（restore 触发）
     * 仅移除本次临时添加的角色名（原本就有的保留）；若该技能本就不是标签技能且无人再用，则全局清理
     * @param {string} skill
     * @param {Player} player
     * @param {string} tag
     * @param {string[]} addedNames
     * @param {boolean} wasOriginallyTagSkill - 添加前该技能是否已是标签技能
     * @param {boolean} addedToMap
     */
    _applyRestoreDiyTag(skill, player, tag, addedNames, wasOriginallyTagSkill, addedToMap){
        const info = get.info(skill);
        if(!info) return;
        const charlotte = info[`${tag}_charlotte`];
        if(Array.isArray(charlotte)) {
            for(const name of addedNames) {
                const idx = charlotte.indexOf(name);
                if(idx !== -1) charlotte.splice(idx, 1);
            }
        }
        this.#removePlayerOverride(skill, player, tag);
        if(!wasOriginallyTagSkill) {
            const prefix = `${skill}_${tag}_`;
            const stillUsed = Object.keys(this.storage).some(k => k.startsWith(prefix));
            const hasOwners = Array.isArray(charlotte) && charlotte.length > 0;
            if(!stillUsed && !hasOwners) {
                delete info[tag];
                delete info[`${tag}__original`];
                delete info[`${tag}__wrapped`];
                delete info[`${tag}_charlotte`];
                if(addedToMap) {
                    const tagSet = this.#nonameDiyTagMap.get(tag);
                    if(tagSet) tagSet.delete(skill);
                }
            }
        }
    };
    /**
     * 永久性改变目标角色的自定义标签技能状态
     * @param {string} skill - 技能名
     * @param {Player} player - 玩家
     * @param {string} tag - 自定义标签名
     * @param {boolean} isenable - 令自定义标签生效还是失效
     * @description 调试正确 -  用于武将变更或者AI换将，临时调用。要及时恢复。
     * @example
     * lib.extSkillTag.changeDiyTagSkill('fruit_one', game.me, 'ceshiTag', false);
     * lib.extSkillTag.changeDiyTagSkill('fruit_two', game.me, 'ceshiTag', false);
     * lib.extSkillTag.#getDiyTagSkills('ceshiTag', game.me, false);
     * lib.extSkillTag.#getDiyTagSkills('ceshiTag', game.me, true);
     */
    changeDiyTagSkill(skill, player, tag, isenable = true){
        const current = this.#checkIsEnableTagSkill(skill, player, tag);
        const result = { bool:false, from:current, to:isenable };
        if(!this.#checkIsDiyTagSkill(skill, tag)) return result;
        if(!player || get.itemtype(player) !== `player`) return result;
        if(isenable && current) return result;
        if(!isenable && !current) return result;
        game.broadcastAll(function(skill, player, tag, isenable){
            lib.extSkillTag._applyChangeDiyTagSkill(skill, player, tag, isenable);
        }, skill, player, tag, isenable);
        result.bool = true;
        return result;
    };
    /**
     * 暂时给某个技能添加自定义标签生效状态，并对目标玩家生效
     * 颗粒度与 changeDiyTagSkill 对齐：按 player.playerid 隔离，通过调度器写入 this.storage
     * @param {string} skill - 技能名
     * @param {Player} player - 玩家
     * @param {string} tag - 自定义标签名  必须是已注册的自定义标签名
     * @param {(skill:string, player:Player, tag:string, restore:()=>void)=>void} callback - 回调函数，可用于什么时候消失或者移除或者失效，比如`player.when`；restore 会移除本次临时添加的角色名（原本就有的保留）并清除生效覆盖
     * @returns {boolean} 返回一个布尔值，表示是否成功添加
     * @description 调试正确
     * @example
     * lib.extSkillTag.addDiyTag('mbranshang', game.me, 'ceshiTag');
     */
    addDiyTag(skill, player, tag, callback = null){
        if(!this.#nonameDiyTagMap.has(tag)) return false;
        if(!player || get.itemtype(player) !== `player`) return false;
        const names = this.#getPlayerNames(player);
        if(!names.length) return false;
        const info = get.info(skill);
        if(!info) return false;
        const charlotte = info[`${tag}_charlotte`] || [];
        const addedNames = names.filter(name => !charlotte.includes(name));
        const wasOriginallyTagSkill = typeof info[tag] === `boolean` || typeof info[tag] === `function`;
        const tagSet = this.#nonameDiyTagMap.get(tag);
        const addedToMap = !tagSet || !tagSet.has(skill);
        game.broadcastAll(function(skill, player, tag, addedNames, addedToMap){
            lib.extSkillTag._applyAddDiyTag(skill, player, tag, addedNames, addedToMap);
        }, skill, player, tag, addedNames, addedToMap);
        if(callback && typeof callback === `function`) {
            const restore = () => {
                game.broadcastAll(function(skill, player, tag, addedNames, wasOriginallyTagSkill, addedToMap){
                    lib.extSkillTag._applyRestoreDiyTag(skill, player, tag, addedNames, wasOriginallyTagSkill, addedToMap);
                }, skill, player, tag, addedNames, wasOriginallyTagSkill, addedToMap);
            };
            callback(skill, player, tag, restore);
        }
        return true;
    };
};
let extSkillTag = new createSkillTag();
lib.extSkillTag = extSkillTag;
lib.arenaReady.push(async () => {
    lib.extSkillTag.addSkilltag('ceshiTag');
});
export {
    createSkillTag,
    extSkillTag,
};