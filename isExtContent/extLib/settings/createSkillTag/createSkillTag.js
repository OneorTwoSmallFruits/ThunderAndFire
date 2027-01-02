import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard, Button,  Client, Content, Control, Dialog,  NodeWS} from '../../../../../../noname/library/element/index.js';
const nonameDiyTagFirstWrapped = Symbol("nonameDiyTag_first_wrapped");
const nonameDiyTagLastWrapped = Symbol("nonameDiyTag_last_wrapped");
const _skillTagsMap = /* @__PURE__ */ new Map([
    ["ceshiTag", new Set([`fruit_one`, `fruit_two`, `fruit_three`])],//测试标签
]);
class createSkillTag {
    #inited = false;
    #nonameDiyTagMap = _skillTagsMap;
    #nonameFirstWeakMap = new WeakMap();
    #nonameLastWeakMap = new WeakMap();
    #cacheCharacters = new Map();
    #skillBlockers = new Map();//缓存技能拦截器 name -> true
    #skillBlockerSyncTimer = null;
    #skillMapWrapped = false;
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
    get firstWeakMap(){
        return this.#nonameFirstWeakMap;
    };
    get lastWeakMap(){
        return this.#nonameLastWeakMap;
    };
    get firstWrappedSymbol(){
        return nonameDiyTagFirstWrapped;
    };
    get lastWrappedSymbol(){
        return nonameDiyTagLastWrapped;
    };
    /**
     * 在 obj[prop] 的最外层包一层：始终保证 afterFn 在所有已有逻辑之后执行。
     * 兼容 target 为 原生函数 / 别人的 new Proxy / 别人的闭包包装，
     * 不判断也不修改别人的执行内容。
     * @param {Object} obj
     * @param {string} prop - 要包的属性名
     * @param {(player:Player, args:any[], result:any)=> any } afterFn - 始终最后执行的回调；返回非 undefined 时覆盖原返回值
     * @returns {boolean} 是否成功包装
     */
    #wrapLast(obj, prop, afterFn) {
        const current = obj[prop];
        if (typeof current !== "function") return false;
        if (current[nonameDiyTagLastWrapped]) return false;
        const original = current;
        const self = this;
        const wrapped = new Proxy(original, {
            apply(target, thisArg, args) {
                let result = Reflect.apply(target, thisArg, args);
                try {
                    const override = afterFn.call(self, thisArg, args, result);
                    if (override !== undefined) result = override;
                } catch (e) {
                    console.warn(`nonameDiyTag标签后置回调出错`, e);
                    self.#unwrapLast(obj, prop);
                }
                return result;
            },
            get(target, p, receiver) {
                if (p === nonameDiyTagLastWrapped) return true;
                if (p === nonameDiyTagFirstWrapped) return undefined; // 不透传，防止标记穿透误判
                return Reflect.get(target, p, receiver);
            },
        });
        this.#nonameLastWeakMap.set(wrapped, { obj, prop, original });
        obj[prop] = wrapped;
        return true;
    };
    /**
     * 还原：剥掉我包的最外层，别人的包装层完整保留
     * @param {object} obj
     * @param {string} prop
     */
    #unwrapLast(obj, prop) {
        const current = obj[prop];
        if (current && current[nonameDiyTagLastWrapped] && this.#nonameLastWeakMap.has(current)) {
            const { original } = this.#nonameLastWeakMap.get(current);
            this.#nonameLastWeakMap.delete(current);
            obj[prop] = original;
        }
    };
    /**
     * 在 obj[prop] 调用原函数【之前】用 filterFn 过滤参数，再把过滤后的参数传给原函数。
     * 用于"拦截防止标签技能被移除/禁用/封印"等场景——必须前置，后置来不及。
     * 兼容 target 为 原生函数 / 别人的 new Proxy / 别人的闭包包装。
     * @param {object} obj
     * @param {string} prop
     * @param {(player:Player, args:any[]) => any[]} filterFn - 接收 player 和原 args，返回过滤后的 args 数组
     * @returns {boolean} 是否成功包装
     */
    #wrapFirst(obj, prop, filterFn) {
        const current = obj[prop];
        if (typeof current !== "function") return false;
        if (current[nonameDiyTagFirstWrapped]) return false;
        const original = current;
        const self = this;
        const wrapped = new Proxy(original, {
            apply(target, thisArg, args) {
                let newArgs = args;
                try {
                    const filtered = filterFn.call(self, thisArg, [...args]);
                    if (Array.isArray(filtered)) newArgs = filtered;
                } catch (e) {
                    console.warn(`nonameDiyTag标签前置过滤出错`, e);
                    self.#unwrapFirst(obj, prop);
                }
                return Reflect.apply(target, thisArg, newArgs);
            },
            get(target, p, receiver) {
                if (p === nonameDiyTagFirstWrapped) return true;
                if (p === nonameDiyTagLastWrapped) return undefined;
                return Reflect.get(target, p, receiver);
            },
        });
        this.#nonameFirstWeakMap.set(wrapped, { obj, prop, original });
        obj[prop] = wrapped;
        return true;
    };
    /**
     * 还原（前置版）：剥掉我包的最外层，别人的包装层完整保留。与 #unwrapLast 颗粒度一致。
     * @param {object} obj
     * @param {string} prop
     */
    #unwrapFirst(obj, prop) {
        const current = obj[prop];
        if (current && current[nonameDiyTagFirstWrapped] && this.#nonameFirstWeakMap.has(current)) {
            const { original } = this.#nonameFirstWeakMap.get(current);
            this.#nonameFirstWeakMap.delete(current);
            obj[prop] = original;
        }
    };
    /**
     * 扫描 lib.skill 中所有带 skillBlocker 的技能（含子技能 skill_sub），返回 name -> {obj, prop} 定位表
     * 子技能名格式为 `${skill}_${sub}`，与本体对 subSkill 的命名约定一致
     */
    #collectSkillBlockerMap(){
        const map = new Map();
        for(const skill of Object.keys(lib.skill)){
            const info = lib.skill[skill];
            if(!info || typeof info !== `object`) continue;
            if(typeof info.skillBlocker === `function`) map.set(skill, { obj: info, prop: `skillBlocker` });
            const subSkill = info.subSkill;
            if(subSkill && typeof subSkill === `object`){
                for(const sub in subSkill){
                    const item = subSkill[sub];
                    if(item && typeof item === `object` && typeof item.skillBlocker === `function`){
                        map.set(`${skill}_${sub}`, { obj: item, prop: `skillBlocker` });
                    }
                }
            }
        }
        return map;
    };
    /**
     * 被查的 skill 是否为【任意已注册 tag 下、对该玩家生效】的标签技能
     */
    #isAnyEnabledTagSkill(skill, player){
        for(const tag of this.#nonameDiyTagMap.keys()){
            if(this.#checkIsEnableTagSkill(skill, player, tag)) return true;
        }
        return false;
    };
    /**
     * skillBlocker 后置回调：若原结果为 true 且被查的是生效标签技能，返回 false（保护其不被封印）；
     * 其余情况原样返回原结果。
     * 与 #wrapLast 的覆盖约定兼容：原结果必为 boolean，不会是 undefined 哨兵，故返回原结果等价于不覆盖。
     * @param {any[]} args - 原 skillBlocker 的参数（从中提取被查 skill 与目标 player）
     * @param {any} result - 原 skillBlocker 的返回值
     * @returns {boolean}
     */
    #skillBlockerAfter(args, result){
        let skill, player;
        for(const a of args){
            if(get.itemtype(a) === `player`) player = a;
            else if(typeof a === `string` && !skill) skill = a;
        }
        if(result === true && skill && player && this.#isAnyEnabledTagSkill(skill, player)) return false;
        return result;
    };
    /**
     * 比对当前实际拥有 skillBlocker 的技能与缓存：数量不一致或名字对不上时，
     * 对新增的补包装、消失的移出缓存
     */
    #syncSkillBlockers(){
        const current = this.#collectSkillBlockerMap();
        for(const [name, loc] of current){
            if(!this.#skillBlockers.has(name)){
                this.#wrapLast(loc.obj, loc.prop, (thisArg, args, result) => this.#skillBlockerAfter(args, result));
                this.#skillBlockers.set(name, true);
            }
        }
        for(const name of [...this.#skillBlockers.keys()]){
            if(!current.has(name)) this.#skillBlockers.delete(name);
        }
    };
    /**
     * debounce 触发同步，避免 lib.skill 批量写入时反复全量扫描
     */
    #scheduleSkillBlockerSync(){
        if(this.#skillBlockerSyncTimer) return;
        this.#skillBlockerSyncTimer = setTimeout(() => {
            this.#skillBlockerSyncTimer = null;
            try { this.#syncSkillBlockers(); } catch(e){ console.warn(`nonameDiyTag skillBlocker 同步出错`, e); }
        }, 0);
    };
    /**
     * 全局实时监听 lib.skill 的写入/删除，一旦变化即重新比对补包装
     * 幂等：已代理则跳过；lib.skill 不可写时降级（仍保留首次全量同步）
     */
    #installSkillBlockerListener(){
        if(this.#skillMapWrapped) return;
        const target = lib.skill;
        const self = this;
        const proxy = new Proxy(target, {
            set(t, p, v, r){
                const ok = Reflect.set(t, p, v, r);
                self.#scheduleSkillBlockerSync();
                return ok;
            },
            defineProperty(t, p, desc){
                const ok = Reflect.defineProperty(t, p, desc);
                self.#scheduleSkillBlockerSync();
                return ok;
            },
            deleteProperty(t, p){
                const ok = Reflect.deleteProperty(t, p);
                self.#scheduleSkillBlockerSync();
                return ok;
            },
        });
        try {
            lib.skill = proxy;
            this.#skillMapWrapped = true;
        } catch(e){
            console.warn(`nonameDiyTag 无法代理 lib.skill，skillBlocker 实时监听降级`, e);
        }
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
    /**
     * 注册并更新标签技能数据 - 第一步执行
     * @param {string} tag - 自定义标签名
     */
    #updateTagSkills(tag){
        for(const skill of this.nonameSkills){
            const info = get.info(skill);
            const skilltag = info?.[tag];
            if(typeof skilltag !== `boolean` && typeof skilltag !== `function`) continue;
            const tag2 = `${tag}_charlotte`;
            if(!(tag2 in info) || !Array.isArray(info[tag2])) info[tag2] = [];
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
    /**
     * 
     * 获取玩家原型参数中的技能
     * @param {string} tag - 自定义标签名
     * @param {Player} player - 调用本函数的实例
     * @param {any[]} args - 调用本函数的参数列表
     * @param {boolean} isAddSkill - 是否是addSkill方法
     * @returns {string[]} 技能名数组
     * @description 
     * 前置条件：无名杀在init时创建玩家实例，再注册并添加技能的；
     * 1.如果拦截addSkill等方法时：需要检索skilltag + '_charlotte'属性列表中，是否有该玩家的id，如果没有则进行拦截防止被不属于列表内的玩家获取。
     * 2.如果是防止：remove、ban、disable、blocker，等方法时，则需检索skilltag + '_charlotte'属性列表中，如果有该玩家的id，则进行拦截防止被移除、被ban、被disable、被封印等。
     */
    #getArgsSkills(tag, player, args = [], isAddSkill = false){
        if(!player || get.itemtype(player) !== `player`) return [];
        const names = this.#getPlayerNames(player);
        if(!names.length) return [];
        /**@type {Set<string>} */
        const getSkills = new Set();
        for(const arg of args){
            if(typeof arg === `string` && this.#checkIsDiyTagSkill(arg, tag)) {
                getSkills.add(arg);
            } else if(Array.isArray(arg)) {
                for(const skill of arg) {
                    if(typeof skill === `string` && this.#checkIsDiyTagSkill(skill, tag)) {
                        getSkills.add(skill);
                    }
                }
            }
        }
        if(!getSkills.size) return [];
        return [...getSkills].filter(skill => {
            if(!isAddSkill) {
                return this.#isTagEnabled(skill, player, tag) && this.#isPlayerInTagList(skill, player, tag);
            } else {
                return this.#isTagEnabled(skill, player, tag) && !this.#isPlayerInTagList(skill, player, tag);
            }
        });
    };
    /**
     * 汇总所有已注册 tag 下，本次 args 中应当被拦截（保护）的技能集合
     * 遍历所有 tag 而非闭包捕获单个 tag，保证多 tag 共存 + 后注册的 tag 也能生效
     * @param {Player} player
     * @param {any[]} args
     * @param {boolean} isAddSkill - 是否是addSkill方法
     * @returns {Set<string>}
     */
    #blockedSkillsForPlayer(player, args, isAddSkill = false) {
        const blocked = new Set();
        for (const tag of this.#nonameDiyTagMap.keys()) {
            const skills = this.#getArgsSkills(tag, player, args, isAddSkill);
            for (const s of skills) blocked.add(s);
        }
        return blocked;
    };
    /**
     * 从 args 中剔除被拦截（需保护）的技能。
     * 核心原则：被拦的 string 参数替换为该函数专属的 no-op 哨兵值，【保留槽位不删除】，
     * 防止后续参数前移错位；array 参数只过滤内部元素（集合移除元素不会错位）。
     * @param {string} name - 方法名
     * @param {any[]} args - 方法参数
     * @param {Set<string>} blocked - 被拦截的技能集合
     * @returns {any[]} 过滤后的参数
     */
    #filterArgsByBlocked(name, args, blocked) {
        if (!blocked.size) return args;
        const cleanArr = (arr) => arr.filter(s => !blocked.has(s));
        const cleanOne = (v, sentinel) => {
            if (typeof v === `string`) return blocked.has(v) ? sentinel : v;
            if (Array.isArray(v)) return cleanArr(v);
            return v;
        };
        const filterAt = (idx, sentinel) => {
            const next = args.slice();
            next[idx] = cleanOne(next[idx], sentinel);
            return next;
        };
        switch (name) {
            case `addSkill`:
            case `awakenSkill`:
                return filterAt(0, undefined);
            case `addTempSkill`:
            case `addTempSkills`:
            case `tempBanSkill`:
                return filterAt(0, []);
            case `disableSkill`:
                return filterAt(1, undefined);
            case `addAdditionalSkill`:
            case `addAdditionalSkills`:
                return filterAt(1, []);
            case `$removeAdditionalSkills`:
                return filterAt(1, ``);
            default:
                return args.map(a => cleanOne(a, undefined));
        }
    };
    /**
     * 判断技能是否可在当前事件中发动。
     *
     * @param { GameEvent } event - 当前事件
     * @param { Player } player - 技能所属角色
     * @param { string } skill - 技能名称
     * @returns { boolean }
     */
    #copyfilterEnable(event, player, skill){
        const info = get.info(skill);
        if (!info) {
            console.error(new ReferenceError("缺少info的技能:", skill));
            return false;
        }
        if (!game.expandSkills(player.getSkills(false).concat(lib.skill.global)).includes(skill)) {
            if (player.hasSkillTag("nomingzhi", false, null, true)) {
                return false;
            }
            if (get.mode() !== "guozhan") {
                return false;
            }
            if (info.noHidden) {
                return false;
            }
        }
        const checkEnable = (enable) => {
            if (typeof enable === "function") {
                return enable(event);
            }
            if (Array.isArray(enable)) {
                return enable.some((i) => checkEnable(i));
            }
            if (enable === "phaseUse") {
                return event.type === "phase";
            }
            if (typeof enable === "string") {
                return enable === event.name;
            }
            return false;
        };
        if (!checkEnable(info.enable)) {
            return false;
        }
        if (info.filter && !info.filter(event, player)) {
            return false;
        }
        if (info.viewAs && typeof info.viewAs !== "function") {
            if (info.viewAsFilter && info.viewAsFilter(player) === false) {
                return false;
            }
            if (event.filterCard && !event.filterCard(get.autoViewAs(info.viewAs, "unsure"), player, event)) {
                return false;
            }
        }
        if (info.usable !== void 0) {
            let num = info.usable;
            if (typeof num === "function") {
                num = info.usable(skill, player);
            }
            if (typeof num === "number" && get.skillCount(skill, player) >= num) {
                return false;
            }
        }
        if (info.chooseButton && _status.event.noButton) {
            return false;
        }
        if (info.round && info.round - (game.roundNumber - player.storage[skill + "_roundcount"]) > 0) {
            return false;
        }
        for (const item in player.storage) {
            if (!item.startsWith("temp_ban_")) {
                continue;
            }
            if (player.storage[item] !== true) {
                continue;
            }
            const skillName = item.slice(9);
            if (!lib.skill[skillName]) {
                continue;
            }
            const skills2 = game.expandSkills([skillName]);
            if (skills2.includes(skill)) {
                return false;
            }
        }
        return true;
    };
    /**
     * 判断技能是否可响应指定事件。
     *
     * @param { GameEvent } event - 待响应的事件
     * @param { Player } player - 技能所属角色
     * @param { string } triggerName - 触发时机名称
     * @param { string } skill - 技能名称
     * @param { any } [indexedData] - 触发时附带的索引数据
     * @returns { boolean }
     */
    #copyfilterTrigger(event, player, triggerName, skill, indexedData){
        if (player._hookTrigger && player._hookTrigger.some((i) => {
            const info2 = lib.skill[i].hookTrigger;
            return info2 && info2.block && info2.block(event, player, triggerName, skill);
        })) {
            return false;
        }
        const info = get.info(skill);
        if (!info) {
            console.error(new ReferenceError("缺少info的技能:", skill));
            return false;
        }
        if (!game.expandSkills(player.getSkills("invisible").concat(lib.skill.global)).includes(skill)) {
            return false;
        }
        if (!game.expandSkills(player.getSkills(false).concat(lib.skill.global)).includes(skill)) {
            if (get.mode() !== "guozhan") {
                return false;
            }
            if (info.noHidden) {
                return false;
            }
        }
        if (!info.forceDie && player.isDead()) {
            return false;
        }
        if (!info.forceOut && (player.isOut() || player.removed)) {
            return false;
        }
        if (!info.trigger) {
            return false;
        }
        if (!Object.keys(info.trigger).some((role) => {
            if (role !== "global" && player !== event[role]) {
                return false;
            }
            const list = [];
            if (typeof info.trigger[role] === "string") {
                list.add(info.trigger[role]);
            } else if (Array.isArray(info.trigger[role])) {
                list.addArray(info.trigger[role]);
            }
            if (list.includes(triggerName)) {
                return true;
            }
            const map = lib.relatedTrigger, names = Object.keys(map);
            for (const trigger of list.slice()) {
                for (const name2 of names) {
                    if (trigger.startsWith(name2)) {
                        list.addArray(map[name2].map((i) => i + trigger.slice(name2.length)));
                    }
                }
            }
            return list.includes(triggerName);
        })) {
            return false;
        }
        if (info.filter && !info.filter(event, player, triggerName, indexedData)) {
            return false;
        }
        if (event._notrigger.includes(player) && !lib.skill.global.includes(skill)) {
            return false;
        }
        if (info.usable !== void 0) {
            let num = info.usable;
            if (typeof num === "function") {
                num = info.usable(skill, player);
            }
            if (typeof num === "number" && (player.getStat("triggerSkill")[skill] ?? 0) >= num) {
                return false;
            }
        }
        if (info.round && info.round - (game.roundNumber - player.storage[skill + "_roundcount"]) > 0) {
            return false;
        }
        for (const item in player.storage) {
            if (!item.startsWith("temp_ban_") || player.storage[item] !== true) {
                continue;
            }
            const skillName = item.slice(9);
            if (!lib.skill[skillName]) {
                continue;
            }
            const skills2 = game.expandSkills([skillName]);
            if (skills2.includes(skill)) {
                return false;
            }
        }
        return true;
    };
    /**
     * 注册自定义标签技能
     * @param {string} tag - 自定义标签名
     * @example
     * game.me.addSkill(`fengyin`)
     * game.me.addSkill(`fruit_two`)
     * game.me.addTempSkill(`fruit_two`)
     * game.me.awakenSkill(`fruit_two`)
     * game.me.tempBanSkill(`fruit_two`)
     * game.me.removeSkill(`fruit_two`)
     * game.me.$removeAdditionalSkills(`fruit_two`)
     */
    addSkilltag(tag){
        this.#updateTagSkills(tag); // 注册并更新标签技能数据 - 第一步执行
        const needWraps_add = [`addSkill`, `addTempSkill`, `addTempSkills`, `addAdditionalSkill`, `addAdditionalSkills`];//获取
        const needWraps_remove = [`removeSkill`, `disableSkill`, `tempBanSkill`, `awakenSkill`, `$removeAdditionalSkills`];//失效或失去
        const needWraps_change = [`changeSkills`];//获取与失去并存的事件
        const needWraps = needWraps_add.concat(needWraps_remove, needWraps_change);
        for(const name of needWraps){
            this.#wrapFirst(lib.element.Player.prototype, name, (player, args) => {
                this.#scheduleSkillBlockerSync(); // 兜底：子技能定义变化无法经 lib.skill 代理监听，借玩家技能操作触发一次比对
                if(name === `changeSkills`) {
                    const [addSkill, removeSkill, ...rest] = args;
                    const blockedAdd = this.#blockedSkillsForPlayer(player, [addSkill], true);
                    const blockedRemove = this.#blockedSkillsForPlayer(player, [removeSkill], false);
                    const newAdd = Array.isArray(addSkill) ? addSkill.filter(s => !blockedAdd.has(s)) : addSkill;
                    const newRemove = Array.isArray(removeSkill) ? removeSkill.filter(s => !blockedRemove.has(s)) : removeSkill;
                    return [newAdd, newRemove, ...rest];
                } else {
                    const isAddSkill = needWraps_add.includes(name);
                    const blocked = this.#blockedSkillsForPlayer(player, args, isAddSkill);
                    return this.#filterArgsByBlocked(name, args, blocked);
                }
            });
        }
        this.#installSkillBlockerListener(); // 全局实时监听 lib.skill 变化
        this.#syncSkillBlockers(); // 首次全量包装当前已有的 skillBlocker
        const filterFuncs = [`filterTrigger`,`filterEnable`];
        for(const name of filterFuncs){
            this.#wrapLast(lib.filter, name, (tatget, args, result) => {
                if(result === true) return result;
                const [event, player, ...rest] = args;
                const skill = name === `filterTrigger` ? rest[1] : rest[0];
                if(get.itemtype(player) !== `player` || !skill || !get.info(skill)) return result;
                if(this.#isAnyEnabledTagSkill(skill, player)){//用copy源码兜底。防止源码被改写
                    return name === `filterTrigger`
                        ? this.#copyfilterTrigger(...args)
                        : this.#copyfilterEnable(...args);
                }
                return result;
            });
        }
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
    #isPlayerInTagList(skill, player, tag) {
        const info = get.info(skill);
        const list = info?.[`${tag}_charlotte`];
        if(!Array.isArray(list)) return false;
        const names = this.#getPlayerNames(player);
        return list.some(name => names.includes(name));
    };
    #isTagEnabled(skill, player, tag) {
        const info = get.info(skill);
        const result = info?.[tag];
        if(typeof result === `boolean`) return result;
        if(typeof result === `function`) {
            const r = result(skill, player);
            if(typeof r === `boolean`) return r;
        }
        return false;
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
        return this.#isPlayerInTagList(skill, player, tag) && this.#isTagEnabled(skill, player, tag);
    };
    /**
     * 检查技能是否为失效的自定义标签技能
     * @param {string} skill - 技能名
     * @param {Player} player 
     * @param {string} tag - 自定义标签名
     * @returns {boolean}
     * @description 调试正确
     */
    #checkIsDisableTagSkill(skill, player, tag){
        if(!this.#checkIsDiyTagSkill(skill, tag)) return false;
        if(!player || get.itemtype(player) !== `player`) return false;
        return !this.#isPlayerInTagList(skill, player, tag) || !this.#isTagEnabled(skill, player, tag);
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
            if(isenable) {
                if(this.#checkIsEnableTagSkill(skill, player, tag)) result.push(skill);
            } else {
                if(this.#checkIsDisableTagSkill(skill, player, tag)) result.push(skill);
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