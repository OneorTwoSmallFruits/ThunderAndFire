import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../noname/library/element/index.js';
/** @typedef {import('./extConfig.js').Skill} extSkill */
/** @type {Object<string, extSkill>}*/
const skill = {
    _disSkill_ThunderAndFire:{//本扩展禁用技能小零食，这样可以除去AI的影响
        async init(player, skill) {
            if(!player.disSkillsMap) player.disSkillsMap = {};
            player.addSkillBlocker(skill);
        },
        async onremove(player, skill) {
            player.disSkillsMap = {};
            player.removeSkillBlocker(skill);
        },
        superCharlotte:true,
        charlotte:true,
        skillBlocker:function (skill, player) {
            const disSkillsMap = player.disSkillsMap;
            if(!disSkillsMap || typeof disSkillsMap !== 'object') return false;
            return Object.keys(player.disSkillsMap).includes(skill);
        },
    },
    fenghuo_zmdzyb: {//学习套1
        audio: false,        
        trigger: {
            global:["discardAfter"],
        },
        skillname: "张妈的作业本",
        skillinfo: "锁定技，当你使用技能弃置你自己的牌时，若弃置的牌数不小于3，你获得弃置的牌。",
        LearningSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.LearningSkill) return ['学习套'];
            return [];
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if (!player.hasSkill('fenghuo_Learning')) player.addSkill('fenghuo_Learning');//添加学习套装技能
            if(!player.checkSKilldiscard) player.checkSKilldiscard =  function(event){
                const cards = event.cards;
                if(!cards ||!cards.length || cards.length < 3) return false;
                const evt1 = event.getParent(1);
                if (evt1 && evt1.name == "useSkill" && evt1.player == player) return true;
                const evt2 = event.getParent(2);
                if (evt2 && evt2.name && evt2.player == player) {
                    const isSKill = lib.skill[evt2.name];
                    const info = get.info(evt2.name);
                    return isSKill && info;
                }
                return false;
            }
        },
        filter(event, player) {
            const cards = event.cards;
            if(!cards ||!cards.length || cards.length < 3) return false;
        },
        async content(event, trigger, player) {
            await player.gain(trigger.cards,'gain2');
        },
        "_priority": 0,
    },
    fenghuo_zjdts: {//学习套2
        audio: false,        
        trigger: {
            source:["damageBegin4"],
        },
        skillname: "张角的天书",
        skillinfo: "被动：牌局内锁定技，你造成的雷电伤害翻倍,",
        LearningSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.LearningSkill) return ['学习套'];
            return [];
        },
        locked(skill, player) {
            if (!player || !player.fenghuo_zjdts) return false;
            return true;
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if (!player.hasSkill('fenghuo_Learning')) player.addSkill('fenghuo_Learning');//添加学习套装技能
            if (!player.fenghuo_zjdts) player.fenghuo_zjdts = true;
        },
        filter(event, player) {
            return event.num && event.num > 0 && event.hasNature('thunder');
        },
        async content(event, trigger, player) {
            trigger.num *= 2;
        },
        "_priority": 0,
    },
    fenghuo_lscq: {//学习套3
        audio: false,        
        trigger: {
            source:["damageBegin4"],
        },
        skillname: "吕氏春秋",
        skillinfo: "被动：牌局内视为拥有技能【春秋】：锁定技，你使用锦囊牌造成的伤害 + 1。",
        LearningSkill: true,
        categories(skill, player) {
            if (!player.hasSkill('fenghuo_Learning')) player.addSkill('fenghuo_Learning');//添加学习套装技能
            if (lib.skill[skill]?.LearningSkill) return ['学习套'];
            return [];
        },
        locked(skill, player) {
            if (!player || !player.fenghuo_lscq) return false;
            return true;
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if (!player.fenghuo_lscq) player.fenghuo_lscq = true;
        },
        filter(event, player) {
            if (!player.fenghuo_lscq) return false;
            const key1 = event.card && get.type2(event.card) && get.type2(event.card) == 'trick';
            const key2 = event.source && event.source === player;
            const key3 = event.num && event.num > 0;
            return key1 && key2 && key3;
        },
        async content(event, trigger, player) {
            trigger.num++;
        },
        "_priority": 0,
    },
    fenghuo_sj: {//学习套4
        audio: false,        
        skillname: "史记",
        skillinfo: "被动：每次有新武将加入队伍，立刻获得50碎银。",
        LearningSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.LearningSkill) return ['学习套'];
            return [];
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if (!player.hasSkill('fenghuo_Learning')) player.addSkill('fenghuo_Learning');//添加学习套装技能
        },
        "_priority": 0,
    },
    fenghuo_sgyy: {//学习套5
        audio: false,        
        skillname: "三国演义",
        skillinfo: "被动：进入下一层会额外增加一个事件房。",
        LearningSkill: true,
        categories(skill, player) {
            if (lib.skill[skill]?.LearningSkill) return ['学习套'];
            return [];
        },
        firstDo: true,
        charlotte: true,
        popup: false,
        nopop: true,
        silent: true,
        forced:true,
        async init(player, skill) {
            if (!player.hasSkill('fenghuo_Learning')) player.addSkill('fenghuo_Learning');//添加学习套装技能
        },
        "_priority": 0,
    },
    fenghuo_Learning: {//学习套装技能
        audio: false,
        mark: true,
        intro: {
            content: "limited",
        },
        trigger: {
            player:["phaseZhunbeiBegin"],
        },
        skillname: "学习套",
        skillinfo1: "牌局内：限定技，准备阶段你可以，选择一名其他角色，随机获得该角色身上一个技能。",
        skillinfo2: "牌局内：限定技，准备阶段，你可以选择一名其他角色，获得该角色的所有技能。",
        LearningSkill: false,//套装技能不应有任何标签
        limited: true,
        skillAnimation: "epic",
        animationColor: "thunder",
        charlotte: true,
        async init(player, skill) {
            player.storage[skill] = false;
            if (!player.checkLearning) player.checkLearning = function(){
                const targets = game.filterPlayer(o => {
                    const key1 = o.isAlive() && o != player;
                    const skills = o.getSkills(null, false, false).filter(skill => {
                        const info = get.info(skill);
                        const name = lib.translate[skill];
                        const skillinfo = lib.translate[skill + '_info'];
                        return info && name && skillinfo;
                    });
                    return key1 && skills.length > 0;
                });
                return targets;
            };
            if (!player.checkLearningSkills) player.checkLearningSkills = function(){
                const skills = player.getSkills(null, false, false);
                const LearningSkills = skills.filter(skill => {
                    const key = lib.skill[skill]?.LearningSkill;
                    return key && key === true;
                });
                return LearningSkills;
            };
        },
        check(event, player) {
            return player.checkLearning().length > 0;
        },
        filter(event, player) {
            return player.checkLearning().length > 0 && player.checkLearningSkills().length >= 2;
        },
        async content(event, trigger, player) {
            player.awakenSkill(event.name);
            let prompt;
            const LearningSkills = player.checkLearningSkills();
            let targets = player.checkLearning();
            if (!targets || targets.length == 0) return;
            const targetsTT = targets.map(o => get.translation(o)).join('、');
            if (LearningSkills.length >= 2 && LearningSkills.length < 5) {
                prompt = '请从' + targetsTT + '中选择一名角色，随机获得其一技能。';
            } else if (LearningSkills.length >= 5) {
                prompt = '请从' + targetsTT + '中选择一名角色，获得其所有技能。';
            } else {
                return;
            }
            const hasSkillInfo = (skill) => {
                return get.info(skill) && lib.translate[skill] && lib.translate[skill + '_info'];
            };
            const result = await player.chooseTarget(prompt, 1, function (card, player, target) {
                return targets.includes(target);
            }).set('ai', function (target) {
                const sorted = targets.sort((a, b) => {
                    const askills = a.getSkills(null, false, false).filter(hasSkillInfo);
                    const bskills = b.getSkills(null, false, false).filter(hasSkillInfo);
                    return bskills.length - askills.length;
                });
                return target == sorted[0];
            }).set('forced', true).forResult();
            if (result.bool) {
                player.line(result.targets[0], 'thunder');
                const skillLists = result.targets[0].getSkills(null, false, false).filter(hasSkillInfo);
                if (LearningSkills.length >= 2 && LearningSkills.length < 5) {
                    const skill = skillLists[Math.floor(Math.random() * skillLists.length)];
                    await player.addSkill(skill);
                    game.log(player, '获得技能', skill);
                } else if (LearningSkills.length >= 5) {
                    let getSkill = [];
                    for (let i = 0; i < skillLists.length; i++) {
                        const skill = skillLists[i];
                        await player.addSkill(skill);
                        getSkill.push(skill);
                    }
                    const 翻译 = getSkill.map(skill => lib.translate[skill]).join('、');
                    game.log(player, '获得技能了：', 翻译);
                }
            }
        },
        "_priority": 0,
    },
};
export {
    skill as default
};