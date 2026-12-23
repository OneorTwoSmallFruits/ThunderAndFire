import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extFunction } from'../../../main.js';
const 群友专属 = {
    TAF_qt_SEpangdegong: "德懿举世：by_白露为霜",
    TAF_qt_SEliuche: "孝武秋风客：by_有何不敢",
    TAF_qt_SEliubei: "乱世的枭雄：by_桜小路露娜",
    TAF_qt_SEjiangwei: "炎志灼心：by_祭月零",
    TAF_qt_SEduyu: "文成武德：by_绘声03",
    TAF_qt_SEzhangjian: "壹零伍长寿仙翁：by_白露为霜",
    TAF_qt_SEzhangning: "大贤后人：by_迭",
    TAF_qt_SEmaojie: "清公素履：by_迭",
    TAF_qt_SEsunluban: "嗷呜呜……：by_迭",
    TAF_qt_zhoushuren: "二十世纪东亚文化地图上占最大领土的作家：by_贪吃的胡萝卜",
    TAF_qt_SEjiaxu: "晦谋独善：by_夜啼林夕",
    TAF_qt_SEzhugeliang: "躬耕南阳：by_落梦萧萧",
    TAF_qt_SElinxi: "我负责逗喵，那你呢：by_夜啼林夕",
    TAF_qt_xujie: "太师文贞：by_数学家",
};
const 六合归元 = { 
    yj_baiyuekui: "六合归元：by_牢云",
    yj_wangxuanfu: "紫府少阳君：by_白露为霜",
};
const 镜花水月 = { 
    xjz_yan: "by_小镜子",
    xjz_jing: "by_小镜子",
    xjz_mojing: "by_小镜子",
};
const 爆料体验 = {
    TAF_bl_tiemuzhen: "成吉思汗",
    TAF_qt_yangjian: "清源妙道真君",
    TAF_qt_sunwukong: "变化万千：by_夕雾",
    TAF_qt_shenguigaoda: "远古传说",
    TAF_bl_Wulvmeng: "士别三日当刮目相待",
    TAF_bl_OLnanhualaoxian: "仙人指路",
    TAF_bl_Wuhuangfusong: "志定雪霜",
    TAF_bl_shenhuangzhong: "挽弓射月",
    TAF_bl_shenjiaxu: "晦谋独善",
};
const 雾山五行 = { 
    TAF_wx_wenren_yixuan: "阴阳双子",
    TAF_wx_shentu_ziye: "水无常形",
    TAF_wx_shentu_yaya: "春江水暖鸭先知",
};
const 异构Boss = { 
    TAF_boss_shenlvbu1: "虎牢霸主",
    TAF_boss_shenlvbu2: "修罗之怒",
    TAF_boss_shenguigaoda: "远古传说",
    TAF_boss_sunwukong: "齐天大圣：by_夕雾",
    TAF_boss_yangjian: "清源妙道真君",
    TAF_boss_xiaotianquan: "吞日神君",
};
const 将灵专属 = {
    sznjl_shencaocao: "将灵专属",
    sznjl_shenguanyu: "将灵专属", 
    sznjl_shenluxun: "将灵专属",
    sznjl_shenlvmeng: "将灵专属",
    sznjl_shenzhaoyun: "将灵专属",
    sznjl_shenzhouyu: "将灵专属",
    sznjl_caochun: "将灵专属",
    sznjl_caoying: "将灵专属",
    sznjl_guansuo: "将灵专属",
    sznjl_huaman: "将灵专属",
    sznjl_zhaoxiang: "将灵专属",
    sznjl_zhugeguo: "将灵专属",
    sznjl_zhouyi: "将灵专属",
    sznjl_nianshou: "将灵专属",
    sznjl_lingju: "将灵专属",
    sznjl_simayiyi: "将灵专属",
    sznjl_xiaosha: "将灵专属",
    sznjl_xiaoshan: "将灵专属",
    sznjl_zhangqiying: "将灵专属",
    sznjl_wuliuqi: "将灵专属",
};
const 测试专属 = {
    TAF_cs_ceshi: "测试专属",
};
const characterTitle_original = {
    ...群友专属, ...六合归元, ...镜花水月, ...爆料体验, 
    ...雾山五行, ...异构Boss, ...将灵专属, ...测试专属, 
};
const characterTitle_two = extFunction.setCharacterTitleStyle(characterTitle_original);
export default characterTitle_two;