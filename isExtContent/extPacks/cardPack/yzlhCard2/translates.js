import { lib, game, ui, get, ai, _status } from '../../../../../../noname.js';
import { Card, Character, GameEvent, Player, VCard} from '../../../../../../noname/library/element/index.js';
import { extLib, extFunction, extGame, extGet } from'../../../main.js';
const { 
    setColor, delay, compareValue, compareOrder, compareUseful, 
    getCardSuitNum, getCardNameNum, setjudgesResult, getAliveNum, 
    getFriends, getEnemies,
} = extFunction;//银竹离火部分辅助函数
const 武器牌 = {
    szn_bawangjingleigong: "霸王惊雷弓",
    szn_bawangjingleigong_info: "攻击范围+3，且〖杀〗无视防具。附加属性：无。",
    szn_bawangjingleigong_skill: "霸王惊雷弓",
    szn_bawangjingleigong_skill_info: "攻击范围+3，且〖杀〗无视防具。",
    szn_bowenlengyandao: "波纹冷焰刀",
    szn_bowenlengyandao_info: "你造成的大于1点的伤害，再加随机1-2点伤害(每回合限2次)。附加属性：无。",
    szn_bowenlengyandao_skill: "波纹冷焰刀",
    szn_bowenlengyandao_skill_info: "你造成的大于1点的伤害，再加随机1-2点伤害(每回合限2次)。",
};
const 防具牌 = {
    szn_yupeinichang: "羽帔霓裳",
    szn_yupeinichang_info: "伤害类锦囊牌对你无效(每回合限1次)。附加属性：无。",
    szn_yupeinichang_skill: "羽帔霓裳",
    szn_yupeinichang_skill_info: "伤害类锦囊牌对你无效(每回合限1次)。",

    szn_jinyinshikui: "锦银狮盔",
    szn_jinyinshikui_info: "受到大于1点的伤害-1(每回合限3次)。附加属性：无。",
    szn_jinyinshikui_skill: "锦银狮盔",
    szn_jinyinshikui_skill_info: "受到大于1点的伤害-1(每回合限3次)。",
};
const 宝物牌 = {
    szn_tongtianfalu: "通天法纂",
    szn_tongtianfalu_info: "初始手牌+4(游戏中途获得时，改为摸四张牌)。附加属性：无。",
    szn_tongtianfalu_skill: "通天法纂",
    szn_tongtianfalu_skill_info: "初始手牌+4(游戏中途获得时，改为摸四张牌)。",

    szn_danxinhanqing: "丹心汗青",
    szn_danxinhanqing_info: "手牌上限+4。附加属性：无。",
    szn_danxinhanqing_skill: "丹心汗青",
    szn_danxinhanqing_skill_info: "手牌上限+4。=",
};
const 虚拟牌 = {
    szn_equip:"装备",
    szn_equip1:"将灵武器",
    szn_equip2:"将灵防具",
    szn_equip3:"将灵宝物",
};
const otherTranslates = await extLib.getSznJLCardsOtherTranslates();
const translates = {
    ...武器牌,
    ...防具牌,
    ...宝物牌,
    ...虚拟牌,
    ...otherTranslates,
};
const getSznJLCardsInfo = await extLib.getSznJLCardsInfo();
for (const name in getSznJLCardsInfo) {
    if(translates[name + "_info"]) {
        translates[name + "_info"] = getSznJLCardsInfo[name];
    }
}
/**统一修改本扩展翻译的样式*/
const setTranslateStyle = (translates) => {
    for (const key in translates) {
        if (key.endsWith("_info") && typeof translates[key] === "string") {
            translates[key] = extFunction.setColor(translates[key]);
        }
    }
    return translates;
};
setTranslateStyle(translates);
export { 
    translates as default
};