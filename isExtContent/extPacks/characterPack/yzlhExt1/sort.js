import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction } from'../../../main.js';
import character_one from "./character.js";
import {
    隐忍天弓, 鼎足三分, 星河皓月, 惊世银竹, 
    期期离火, 欲雨临泽, 惊鸿玉蝶, 神话再临, 魔渊现世,
} from "./character.js";
const sort_one = {
    TAF_sun : Object.keys(隐忍天弓),
    TAF_sf : Object.keys(鼎足三分),
    TAF_moon : Object.keys(星河皓月),
    TAF_wei : Object.keys(惊世银竹),
    TAF_shu : Object.keys(期期离火),
    TAF_wu : Object.keys(欲雨临泽),
    TAF_qun : Object.keys(惊鸿玉蝶),
    TAF_shen : Object.keys(神话再临),
    TAF_mo : Object.keys(魔渊现世),
};
const sortTranslate_one = {
    TAF_sun:'<font color="#EE9A00"><b>隐忍天弓</b></font>',
    TAF_sf:'<font color="#EE9A00"><b>鼎足三分</b></font>',
    TAF_moon:'<font color="#EE9A00"><b>星河皓月</b></font>',
    TAF_wei:'<font color="#0088CC"><b>惊世银竹</b></font>',
    TAF_shu:'<font color="#FF2400"><b>期期离火</b></font>',
    TAF_wu:'<font color="#48D1CC"><b>欲雨临泽</b></font>',
    TAF_qun:'<font color="#AFEEEE"><b>惊鸿玉蝶</b></font>',
    TAF_shen:'<font color="#EE9A00"><b>神话再临</b></font>',
    TAF_mo:'<font color="#EE9A00"><b>魔渊现世</b></font>',
};
function style(str) {
    return '<span style="font-family: yuanli; font-size: smaller">' + str + '</span>';
}
const characterSortInfo = { 
    前言: style(
        '扩展前言：' + 
        '<li>特殊设定介绍：<br>' + 
        '　1.标签：' + extLib.yzlhSkillTips("fettersSkill") + '、' + extLib.yzlhSkillTips("changeGroupSkill") + '、' + extLib.yzlhSkillTips("shenyinSkill") + '；2.光环：' + extLib.yzlhSkillTips("TAFshenwangjingtu") + '、' + extLib.yzlhSkillTips("yj_tianxuanxinglinGH") + '、' + extLib.yzlhSkillTips("water_xscw") + '。' + '；3.规则：' + extLib.yzlhSkillTips("TAF_dyingNum") + '。' + 
        '<li>特殊武将释义：<br>' + 
        '　1.玉蝶张琪瑛：'+ extLib.yzlhSkillTips("icefaluTricks") + '；2.本扩获取技能：' + extLib.yzlhSkillTips("gainSkill_rule") + '；3.神庞统：' + extLib.yzlhSkillTips("xuanyu_rule") + '；4.将灵赵襄：' + extLib.yzlhSkillTips("fuhan_rule") + '。<br>'+ 
        '　'
    ),
    神话再临: style('·〖神瞳羽〗第二形态已隐藏。详情请使用《全能搜索》扩展搜索并查看其详细设定。'),
 };
export {
    sort_one,
    sortTranslate_one,
    characterSortInfo,
};