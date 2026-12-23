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
        `《扩展前言》：本扩展最大的Boss：${extLib.yzlhSkillTips("TAF_smallfruit")}` + 
        `<li>特殊设定介绍：<br>` + 
        `　1.规则类：${extLib.yzlhSkillTips("rule_dyingNum")}、${extLib.yzlhSkillTips("rule_CardTurnedOver")}、${extLib.yzlhSkillTips("rule_gainSkill")}` + '。<br>' + 
        `　2.标签类：${extLib.yzlhSkillTips("fettersSkill")}、${extLib.yzlhSkillTips("changeGroupSkill")}、${extLib.yzlhSkillTips("shenyinSkill")}、${extLib.yzlhSkillTips("rule_smallfruitSkill")}` + '。<br>' + 
        `　3.光环类：${extLib.yzlhSkillTips("TAFshenwangjingtu")}、${extLib.yzlhSkillTips("yj_tianxuanxinglinGH")}、${extLib.yzlhSkillTips("water_xscw")}` + '。<br>' +  
        `　4.基本牌：${extLib.yzlhSkillTips("TAF_leishan")}、${extLib.yzlhSkillTips("TAF_huoshan")}、${extLib.yzlhSkillTips("TAF_bingshan")}` + '。<br>' +  
        `　5.锦囊牌：${extLib.yzlhSkillTips("TAF_pofuchenzhou")}、${extLib.yzlhSkillTips("TAF_jinghuashuiyue")}、${extLib.yzlhSkillTips("TAF_suijiyingbian")}、${extLib.yzlhSkillTips("TAF_chuqibuyi")}、${extLib.yzlhSkillTips("thundertenwintenlose")}` + '。<br>' +  
        `　6.装备牌：${extLib.yzlhSkillTips("TAF_yousijian")}、${extLib.yzlhSkillTips("TAF_zijinyi")}、${extLib.yzlhSkillTips("TAF_sanjianliangrendao")}、${extLib.yzlhSkillTips("TAF_zhanyaojian")}、${extLib.yzlhSkillTips("TAF_kaishanfu")}、${extLib.yzlhSkillTips("TAF_xuanbing")}、${extLib.yzlhSkillTips("TAF_jinshangtianhua")}等` + '。<br>' +  
        `　7.阵法牌：${extLib.yzlhSkillTips("TAF_bamenjinsuo")}、${extLib.yzlhSkillTips("TAF_daozhuanqiankun")}` + '。<br>' +  
        `　8.功法牌：${extLib.yzlhSkillTips("TAF_wuleijue")}、${extLib.yzlhSkillTips("TAF_wanjianjue")}、${extLib.yzlhSkillTips("TAF_lunhuizhiyao")}` + '。<br>' +  
        `　9.召唤牌：${extLib.yzlhSkillTips("TAF_Character_xiaotianquan")}` + '。<br>' +  
        `　10.Boss：${extLib.yzlhSkillTips("TAF_boss_shenlvbu1")}、${extLib.yzlhSkillTips("TAF_boss_shenguigaoda")}、${extLib.yzlhSkillTips("TAF_boss_sunwukong")}、${extLib.yzlhSkillTips("TAF_boss_yangjian")}` + '。<br>' +  
        `　11.其他：①神庞统：${extLib.yzlhSkillTips("rule_xuanyu")}；②将灵赵襄：${extLib.yzlhSkillTips("rule_fuhan")}` + '。<br>' + 
        `　`
    ),
    神话再临: style(`·${extLib.yzlhSkillTips("TAF_shen_tongyu_shadow")}第二形态已隐藏。`),
 };
export {
    sort_one,
    sortTranslate_one,
    characterSortInfo,
};