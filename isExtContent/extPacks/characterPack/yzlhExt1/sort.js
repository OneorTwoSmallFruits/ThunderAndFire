import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extFunction } from'../../../main.js';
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
const 羁绊技 = get.yzlhSkillTips('羁绊技', '<li>羁绊技<li>规则介绍：玩家释放此技能时，场上对应的羁绊角色均执行本技能增益效果。<li>目前本扩展仅限，钟会与姜维。');
const 势力转换技 = get.yzlhSkillTips('势力转换技', '<li>势力转换技<li>规则介绍：游戏登场后，切换至初始势力并摸一张牌；角色阵亡前切换至初始势力，然后可选择是否令场上相同势力的角色各摸一张牌。<li>详见具体武将：如本扩展张春华。');
const 神隐技 = get.yzlhSkillTips('神隐技', '<li>神隐技<li>规则介绍：你/其他角色无法使用手牌指定其他角色/你为目标；直到达成以下任意一个条件解除此状态(回复一点体力并摸一张牌)：①游戏开始后：不足三名角色，或全部玩家均为处于「神隐」状态；②至少有三名角色体力值发生变化后；③存活的玩家每人至少弃置过四张牌后。<li>目前仅本扩展武将〖王玄甫〗的〖道尊〗技能带有此标签。');
const 法箓锦囊 = get.yzlhSkillTips('法箓锦囊', '<li>法箓锦囊<li>　「标准丨军争丨国战丨应变丨用间丨忠胆丨逐鹿」卡牌库中普通锦囊牌，整体为循环列表，每四种牌名为一循环小组，不足则重置并进入下一整体循环。<li>详见具体武将：惊鸿玉蝶武将分栏中：玉蝶张琪瑛。');
const 神王净土 = get.yzlhSkillTips('神王净土', '<li>神王净土<li>状态技：<br>　一名其他角色使用基本或任意普通锦囊牌指定单一目标时，可消耗两点士气值并弃置一张〖净土〗牌，将此牌效果改为「你本回合未使用过且本轮未以此法选择过」的牌，若如此做，你可成为此牌目标；若士气值为0，或有人因此而进入濒死状态(清空所有士气值)，退出此状态。<li>武将〖姜太虚〗的〖净土〗技能专属。');
const 天璇星临 = get.yzlhSkillTips('天璇星临', '<li>天璇星临<li>规则介绍：光环技：体力值为场上唯一最大或最小的角色的回合结束时，其进行一次「天劫」，并增加一点体力上限(至多四点)，然后场上所有〖王玄甫〗各摸两张牌。「天劫」：展示手牌中所有〖闪〗并受到等量点雷电伤害；直到你失去〖道尊〗，本光环效果失效。<li>武将〖王玄甫〗的〖道尊〗技能专属。');
const 向死存吴 = get.yzlhSkillTips('向死存吴', '<li>向死存吴<li>规则介绍：光环技：每回合当有装备牌首次进入弃牌堆后，你可弃置任意张牌并随机获得等量+1张牌，且获得牌中至少有一张牌面信息含有「杀」的牌(若有)。<li>武将〖SE孙鲁班〗的〖骄曼〗技能的衍生技〖斩情〗技能专属。');
const 络殊技能池 = get.yzlhSkillTips('络殊技能池', '<li>络殊技能池<li>技能池介绍：〖乱武〗〖间书〗〖拥嫡〗〖兴衰〗〖焚城〗〖奇谋〗〖雄异〗〖凶算〗〖造王〗〖纷殕〗<li>复刻的武将〖蝶贾诩〗的〖络殊〗技能专属。');
const 纷殕 = get.yzlhSkillTips('纷殕', '<li>纷殕<li>技能池介绍：限定技：每轮开始时，你可以令所有角色选择两项：1.翻面；2.摸两张牌；3.于本轮获得技能〖鸩毒〗。<li>此技能在复刻的武将〖蝶贾诩〗的〖络殊技能池〗中，为其专属限定技。');
const 玄羽武将池 = get.yzlhSkillTips('玄羽武将池', '<li>玄羽武将池<li>武将池介绍：从游戏外将四张势力各不相同的武将牌置于你的武将牌旁，称为「玄羽」牌，为避免不必要的BUG，将池为：仅限无名杀本体的所有武将包，但排除〖标准〗〖神话〗〖联动卡〗〖怀旧〗〖四象封印〗〖Diy〗〖Key〗等七个分包。且能选择并获得的技能，排除的技能标签有：主公技,限定技,觉醒技,隐匿技,势力技,使命技,阵法技,主将技,副将技,君主技,Charlotte,威主技。');
const 扶汉武将池 = get.yzlhSkillTips('扶汉武将池', '<li>扶汉武将池<li>武将池介绍：将池为无名杀本体中的〖界限突破〗〖璀璨星河〗〖系列专属〗〖新一将成名〗〖OL专属〗〖群英荟萃〗〖限定专属〗七个分包中的所有蜀国武将。且能选择并获得的技能，排除的技能标签有：主公技,限定技,觉醒技,隐匿技,势力技,使命技,阵法技,主将技,副将技,君主技,Charlotte,威主技。');
const 濒死临界值 = get.yzlhSkillTips('濒死临界值', '<li>濒死临界值<li>　通常濒死临界值默认为0，当「体力值/体力值上限」变化后，若小于等于濒死临界值时，一般「进入濒死状态/直接死亡」。<li>　本扩展「扩展此设定并遵循规则」如下：<li>　1.设定有濒死临界值的技能，受到「封印丨失效丨移除」的直接影响，不受「使用次数限制丨禁用」的影响；<li>　2.若玩家存在多个有濒死临界值设定的技能，濒死临界值取「所有设定值的下限」。<li>　3.当设定有濒死临界值的技能被「封印丨失效丨移除」后，会立即合法判断玩家是否满足进入濒死状态的条件，若满足，则玩家立即进入濒死求桃状态。<li>　4.本扩展设定有更改玩家濒死临界值的事件：player.changeDyingNum(num)，传参num的上限至多maxHp - 1。');
function style(str) {
    return '<span style="font-family: yuanli; font-size: smaller">' + str + '</span>';
}
const characterSortInfo = { 
    前言: style(
        '扩展前言：' + 
        '<li>特殊设定介绍：<br>' + 
        '　1.标签：' + 羁绊技 + '、' + 势力转换技 + '、' + 神隐技 + '；2.光环：' + 神王净土 + '、' + 天璇星临 + '、' + 向死存吴 + '。' + '；3.规则：' + 濒死临界值 + '。' + 
        '<li>特殊武将释义：<br>' + 
        '　1.玉蝶张琪瑛：' + 法箓锦囊 + '；'+ '2.蝶贾诩：' + 络殊技能池 + '、' + 纷殕 + '；3.神庞统：' + 玄羽武将池 + '；'+ '4.将灵赵襄：' + 扶汉武将池 + '。<br>'+ 
        '　'
    ),
    神话再临: style('·〖神瞳羽〗第二形态已隐藏。详情请使用《全能搜索》扩展搜索并查看其详细设定。'),
 };
export {
    sort_one,
    sortTranslate_one,
    characterSortInfo,
};