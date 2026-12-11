import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
import { extFunction } from'../../../main.js';
const 隐忍天弓 = {
    sun_simayi: "隐忍天弓",
    sun_zhangchunhua: "宣穆皇后",
    sun_simashi: "唯几成务",
    sun_simazhao: "吾心昭昭",
};
const 鼎足三分 = {
    TAF_sf_caocao: "扫清六合·席卷八荒",
    TAF_sf_liubei: "炎汉百载",
    TAF_sf_sunquan: "制衡天下",
    TAF_sf_zhangjiao: "末世的起首",
};
const 星河皓月 = {
    moon_zhouyu: "奠定三分",
    moon_zhugeliang: "鞠躬尽瘁",
    moon_guojia: "以身证道",
    moon_simahui: "水镜先生：by_绘声03",
};
const 惊世银竹 = {
    thunder_caopi: "霸业的继承者",
    thunder_wenyang: "万将披靡",
    thunder_caochun: "虎豹骁骑",
    thunder_wangji: "奇兵胜敌",
    thunder_zhonghui: "约据蜀地",
};
const 期期离火 = {
    fire_jiangwei: "钟姜何为",
    fire_zhaoxiang: "凤魄龙魂",
    fire_guanyinping: "虎啸凤鸣",
    fire_zhangxingcai: "敬哀皇后",
    fire_baosanniang: "平南之巾帼",
};
const 欲雨临泽 = {
    water_sunce: "魂牵江东",
    water_luxun: "绽火连营",
    water_lukang: "社稷之瑰宝&&克构者",
    water_sunshangxiang: "巽荷绽情",
    water_sunhanhua: "挣绽的青莲",
};
const 惊鸿玉蝶 = {
    ice_zhangqiying: "禳祷西东：by_想去远方",
    ice_lvlingqi: "无双虓姬：by_迭",
    ice_diaochan: "绝世的舞姬",
    ice_zhangning: "大贤后人",
    ice_caoying: "凤鸣都督",
};
const 神话再临 = {
    TAF_shen_diaochan: "倾世的妖颜：by_白露为霜",
    TAF_shen_jiangwei: "燃魂孤忠",
    TAF_shen_sunquan: "天发神谶",
    TAF_shen_tongyu: "天启星魂：by_想去远方",
    TAF_shen_tongyu_shadow: "天启星魂：by_想去远方",
    TAF_shen_jiangtaixu: "正气浩荡：by_白露为霜",
    TAF_shen_pangtong: "丹血浴火：by_白露为霜",
    TAF_shen_zhaoyun: "神威如龙",
};
const 魔渊现世 = {
    TAF_mo_guanyu: "九州伏刀下：by_白露为霜",
    TAF_mo_zhangfei: "虎威巡三界：by_白露为霜",
    TAF_mo_zhaoyun: "神龙镇忘川：by_白露为霜",
    TAF_mo_huangzhong: "魔弓镇四煞：by_白露为霜",
    TAF_mo_machao: "怒嗥震龙庭：by_白露为霜",

    TAF_mo_yujin: "善渡的仁王：by_白露为霜",
    TAF_mo_zhangliao: "休武开疆：by_白露为霜",
    TAF_mo_zhanghe: "不坠青云：by_白露为霜",
    TAF_mo_xuhuang: "护龙安国：by_白露为霜",
    TAF_mo_yuejin: "三曜同契：by_白露为霜",
    
    TAF_mo_lvbu: "虎牢霸主",
    TAF_mo_sunshangxiang: "幽枭美姬",
};
const characterTitle_original = {
    ...隐忍天弓, ...鼎足三分, ...星河皓月, ...惊世银竹, 
    ...期期离火, ...欲雨临泽, ...惊鸿玉蝶, ...神话再临, ...魔渊现世,
};
const characterTitle_one = extFunction.setCharacterTitleStyle(characterTitle_original);
export default characterTitle_one;