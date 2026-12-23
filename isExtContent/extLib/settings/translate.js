import { lib, game, ui, get, ai, _status } from "../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard} from '../../../../../noname/library/element/index.js';
const translate = {
    fenghuo_Learning: "学习套",
    fenghuo_Learning_info: "牌局内：限定技，准备阶段你可以，选择一名其他角色，随机获得该角色身上一个技能。",
    fenghuo_sgyy: "三国演义",
    fenghuo_sgyy_info: "被动：进入下一层会额外增加一个事件房。",
    fenghuo_sj: "史记",
    fenghuo_sj_info: "被动：每次有新武将加入队伍，立刻获得50碎银。",
    fenghuo_lscq: "吕氏春秋",
    fenghuo_lscq_info: "被动：牌局内视为拥有技能【春秋】：锁定技，你使用锦囊牌造成的伤害 + 1。",
    fenghuo_zjdts: "张角的天书",
    fenghuo_zjdts_info: "被动：牌局内锁定技，你造成的雷电伤害翻倍,",
    fenghuo_zmdzyb: "张妈的作业本",
    fenghuo_zmdzyb_info: "锁定技，当你使用技能弃置你自己的牌时，若弃置的牌数不小于3，你获得弃置的牌。",
};
const dynamicTranslate = {
    fenghuo_Learning(player){
        const skills = player.getSkills(null, false, false);
        const LearningSkills = skills.filter(skill => {
            const key = lib.skill[skill]?.LearningSkill;
            return key && key === true;
        });
        const bool = LearningSkills.length >= 5;
        if(!bool) {
            return translate.fenghuo_Learning_info;
        }
        return "牌局内：限定技，准备阶段，你可以选择一名其他角色，获得该角色的所有技能。";
    },
};
export {
    translate,
    dynamicTranslate,
};