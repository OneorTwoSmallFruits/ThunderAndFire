import { lib, game, ui, get, ai, _status } from "../../../../../../noname.js";
import { Card, Character, GameEvent, Player, VCard } from '../../../../../../noname/library/element/index.js';
export const 隐忍天弓 = {
    sun_simashi: [
        "sun_simashi",
        "simashi",
        "jin_simashi",
        "dc_simashi",
        "std_simashi",
        "tw_simashi",
        "jd_jin_simashi"
    ],
    sun_simayi: [
        "sun_simayi",
        "simayi",
        //"shen_simayi",
        "dm_simayi",
        "xin_simayi",
        "jin_simayi",
        "dc_sb_simayi",
        "junk_simayi",
        "re_simayi",
        "jsrg_simayi",
        "huan_simayi",
        "yy_simayi",
        "ps_simayi",
        "ps2068_simayi",
        "ps_jin_simayi"
    ],
    sun_simazhao: [
        "sun_simazhao",
        "simazhao",
        "jin_simazhao",
        "std_simazhao",
        "ns_simazhao",
        "jsrg_simazhao",
        "jin_jsrg_simazhao",
        "jd_jin_simazhao",
        "sp_simazhao"
    ],
    sun_zhangchunhua: [
        "sun_zhangchunhua",
        "ol_zhangchunhua",
        "star_zhangchunhua",
        "jin_zhangchunhua",
        "zhangchunhua",
        "re_zhangchunhua"
    ],
};
export const 鼎足三分 = {
    TAF_sf_caocao: [
        "TAF_sf_caocao",
        "caocao",
        //"shen_caocao",
        "sp_ol_caocao",
        "sb_caocao",
        "v_caocao",
        "old_caocao",
        "re_caocao",
        "sxrm_caocao",
        "dc_caocao",
        "ol_jsrg_caocao",
        "ns_caocao",
        "ns_caocaosp",
        "jsrg_caocao",
        "wxdl_caocao",
        "xy_caocao",
        "wn_caocao",
        "pe_jun_caocao",
        "ps_caocao",
        //"ca_shen_caocao",
        "jy_caocao",
        "jd_sb_caocao",
        "yj_caocao"
    ],
    TAF_sf_liubei: [
        "TAF_sf_liubei",
        "liubei",
        //"shen_liubei",
        "sp_ol_liubei",
        "sb_liubei",
        "v_liubei",
        "re_liubei",
        "sxrm_liubei",
        "dc_liubei",
        "junk_liubei",
        "jsrg_liubei",
        "xia_liubei",
        "pe_jun_liubei",
        "ps_liubei",
        //"ty_shen_liubei",
        "ty_liubei",
        "jd_sb_liubei",
        "sp_liubei",
        "jsp_liubei"
    ],
    TAF_sf_sunquan: [
        "TAF_sf_sunquan",
        //"TAF_shen_sunquan",
        "sunquan",
        //"shen_sunquan",
        "dm_sunquan",
        "o_sunquan",
        "sb_sunquan",
        "v_sunquan",
        "re_sunquan",
        "dc_sunquan",
        "pe_jun_sunquan",
        "ps_sunquan",
        "ty_sunquan",
        "jd_sb_sunquan"
    ],
    TAF_sf_zhangjiao: [
        "TAF_sf_zhangjiao",
        "junk_zhangjiao",
        "sp_zhangjiao",
        "sb_zhangjiao",
        //"shen_zhangjiao",
        "zhangjiao",
        "re_zhangjiao",
        "jsrg_zhangjiao",
        "pe_jun_zhangjiao",
        //"hm_shen_zhangjiao"
    ],
};
export const 星河皓月 = {
    moon_guojia: [
        "moon_guojia",
        "guojia",
        "ol_sb_guojia",
        //"shen_guojia",
        "sb_guojia",
        "yj_sb_guojia",
        "re_guojia",
        "jsrg_guojia",
        "ps1059_guojia",
        "ps2070_guojia"
    ],
    moon_simahui: [
        "moon_simahui",
        "simahui",
        "std_simahui"
    ],
    moon_zhouyu: [
        "moon_zhouyu",
        "zhouyu",
        //"shen_zhouyu",
        "mb_zhouyu",
        "sb_zhouyu",
        "dc_sb_zhouyu",
        "re_zhouyu",
        "sxrm_zhouyu",
        "yue_zhouyu",
        "jy_zhouyu",
        "jx_zhouyu",
        "ps1062_zhouyu",
        "ps2080_zhouyu"
    ],
    moon_zhugeliang: [
        "moon_zhugeliang",
        "TAF_qt_SEzhugeliang",
        "zhugeliang",
        //"shen_zhugeliang",
        "ol_sb_zhugeliang",
        "friend_zhugeliang",
        "sb_sp_zhugeliang",
        "wu_zhugeliang",
        "re_zhugeliang",
        "ol_le_zhugeliang",
        "you_zhugeliang",
        "ns_zhugeliang",
        "jsrg_zhugeliang",
        "tw_sb_sp_zhugeliang",
        "huan_zhugeliang",
        "zj_zhugeliang",
        "jy_zhugeliang",
        "jd_sb_sp_zhugeliang",
        "ps2066_zhugeliang",
        "ps_zhugeliang"
    ],
};
export const 惊世银竹 = {
    thunder_caochun: [
        "thunder_caochun",
        "sznjl_caochun",
        "caochun",
        "mb_caochun",
        "dc_caochun",
        "old_caochun"
    ],
    thunder_caopi: [
        "thunder_caopi",
        //"shen_caopi",
        "caopi",
        "sb_caopi",
        "v_caopi",
        "re_caopi",
        "sxrm_caopi",
        "huan_caopi",
        "tw_sb_caopi",
        "xia_caopi",
        "pe_jun_caopi",
        "ps_caopi"
    ],
    thunder_wangji: [
        "thunder_wangji",
        "wangji"
    ],
    thunder_wenyang: [
        "thunder_wenyang",
        "db_wenyang",
        "wenyang",
        "std_db_wenyang",
        "diy_wenyang",
        "jsrg_wenyang"
    ],
    thunder_zhonghui: [
        "thunder_zhonghui",
        "re_zhonghui",
        "zhonghui",
        "clan_zhonghui",
        //"shen_zhonghui",
        "old_zhonghui",
        "xin_zhonghui",
        "sp_zhonghui",
        "std_zhonghui",
        "zj_zhonghui",
        "yj_zhonghui",
        "pe_zhonghui"
    ],
};
export const 期期离火 = {
    fire_baosanniang: [
        "fire_baosanniang",
        "baosanniang",
        "re_baosanniang",
        "xin_baosanniang",
        "ol_baosanniang",
        "std_baosanniang"
    ],
    fire_guanyinping: [
        "fire_guanyinping",
        "guanyinping",
        "mb_guanyinping",
        "old_guanyinping",
        "sxrm_guanyinping",
        "drag_guanyinping",
        "ty_guanyinping"
    ],
    fire_jiangwei: [
        "fire_jiangwei",
        //"TAF_shen_jiangwei",
        "TAF_qt_SEjiangwei",
        "ol_sb_jiangwei",
        "sp_jiangwei",
        "jiangwei",
        //"mb_shen_jiangwei",
        "re_jiangwei",
        "sb_jiangwei",
        //"shen_jiangwei",
        "dc_sb_jiangwei",
        "ol_jiangwei",
        "ren_jiangwei",
        "jsrg_jiangwei",
        "huan_jiangwei",
        "zj_jiangwei",
        "jd_sb_jiangwei"
    ],
    fire_zhangxingcai: [
        "fire_zhangxingcai",
        "zhangxingcai",
        "v_zhangxingcai",
        "old_zhangxingcai"
    ],
    fire_zhaoxiang: [
        "fire_zhaoxiang",
        "sznjl_zhaoxiang",
        "zhaoxiang",
        "dc_zhaoxiang",
        "tw_zhaoxiang"
    ],
};
export const 欲雨临泽 = {
    water_lukang: [
        "water_lukang",
        "lukang",
        "wu_lukang",
        "jsrg_lukang",
        "zj_lukang"
    ],
    water_luxun: [
        "water_luxun",
        "luxun",
        //"shen_luxun",
        "sb_luxun",
        "dc_sb_luxun",
        "wu_luxun",
        "re_luxun",
        "sxrm_luxun",
        "jsrg_luxun",
        "huan_luxun",
        "drag_luxun",
        "ty_luxun"
    ],
    water_sunce: [
        "water_sunce",
        "sp_sunce",
        "sunce",
        //"shen_sunce",
        "sb_sunce",
        "v_sunce",
        "re_sunce",
        "dc_sunce",
        "jsrg_sunce",
        "pe_jun_sunce"
    ],
    water_sunhanhua: [
        "water_sunhanhua",
        "sunhanhua",
        "dc_sunhanhua",
        "scl_sunhanhua"
    ],
    water_sunshangxiang: [
        "water_sunshangxiang",
        "sunshangxiang",
        "sp_sunshangxiang",
        "star_sunshangxiang",
        "sb_sunshangxiang",
        "v_sunshangxiang",
        "re_sunshangxiang",
        "jsrg_sunshangxiang",
        "jd_sb_sunshangxiang"
    ],
};
export const 惊鸿玉蝶 = {
    ice_caoying: [
        "ice_caoying",
        "sznjl_caoying",
        "caoying",
        "scl_caoying"
    ],
    ice_diaochan: [
        "ice_diaochan",
        "diaochan",
        "dm_diaochan",
        "sp_diaochan",
        "sb_diaochan",
        "re_diaochan",
        "yue_diaochan",
        //"shen_diaochan"
    ],
    ice_lvlingqi: [
        "ice_lvlingqi",
        "ol_lvlingqi",
        "std_lvlingqi",
        "lvlingqi",
        "shinin_lvlingqi",
        "awaken_shinin_lvlingqi"
    ],
    ice_zhangning: [
        "ice_zhangning",
        "TAF_qt_SEzhangning",
        "zhangning",
        "ns_zhangning",
        "tw_zhangning"
    ],
    ice_zhangqiying: [
        "ice_zhangqiying",
        "sznjl_zhangqiying",
        "zhangqiying",
        "y_dc_zhangqiying"
    ],
};
export const 神话再临 = {
    TAF_shen_jiangtaixu: [
        "TAF_shen_jiangtaixu"
    ],
    TAF_shen_jiangwei: [
        "TAF_shen_jiangwei",
        "mb_shen_jiangwei",
        "shen_jiangwei",
    ],
    TAF_shen_pangtong: [
        "TAF_shen_pangtong",
        "shen_pangtong",
    ],
    TAF_shen_sunquan: [
        "TAF_shen_sunquan",
        "shen_sunquan",
    ],
    TAF_shen_tongyu: [
        "TAF_shen_tongyu",
    ],
    TAF_shen_zhaoyun: [
        "TAF_shen_zhaoyun",
        "shen_zhaoyun",
        "old_shen_zhaoyun",
    ],
};
export const 魔渊现世 = {
    TAF_mo_zhaoyun: [
        "TAF_mo_zhaoyun",
        "TAF_shen_zhaoyun",
        "shen_zhaoyun",
        "old_shen_zhaoyun",
    ],
};
const characterReplace_one = {
    ...隐忍天弓, ...鼎足三分, ...星河皓月, ...惊世银竹, 
    ...期期离火, ...欲雨临泽, ...惊鸿玉蝶, ...神话再临, ...魔渊现世,
};
/**
        let getcharacters = extGet.yzlhCharacters('all');
        const result = {}, usedNames = [];
        for(const namex of getcharacters) {
            let getNamex = lib.translate[namex];
            if(!getNamex || typeof getNamex !== "string") continue;
            const prefixx = lib.translate[namex + '_prefix'];
            if(prefixx && typeof prefixx === 'string') getNamex = getNamex.replace(prefixx, '');
            for(const name in lib.character) {
                let getName = lib.translate[name];
                if(!getName || typeof getName !== "string") continue;
                const prefix = lib.translate[name + '_prefix'];
                if(prefix && typeof prefix === 'string') getName = getName.replace(prefix, '');
                if(getName === getNamex) {
                    if(!result[namex]) result[namex] = [];
                    if(!result[namex].includes(name)) result[namex].push(name);
                    if(!usedNames.includes(namex)) usedNames.push(namex);
                }
            }
        }
        const unusedNames = getcharacters.filter(name => !usedNames.includes(name));
        for(const namex in result) {
            if(!lib.characterReplace[namex]) lib.characterReplace[namex] = [];
            const list = result[namex];
            const otherNames = list.filter(name => name !== namex);
            const addlist = [namex, ...otherNames];
            lib.characterReplace[namex] = [...new Set(addlist)];
        }
 */
export default characterReplace_one;